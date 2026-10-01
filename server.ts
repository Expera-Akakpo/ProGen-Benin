import express, { Request, Response } from 'express';
import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// PostgreSQL Pool for Neon
const databaseUrl =
  process.env.DATABASE_URL ||
  'postgresql://neondb_owner:npg_Z9A5WXdDqBVc@ep-little-block-b5morq05-pooler.c-7.us-east-2.aws.neon.tech/neondb?sslmode=require';

const pool = new pg.Pool({
  connectionString: databaseUrl,
  ssl: {
    rejectUnauthorized: false,
  },
  max: 10,
  idleTimeoutMillis: 30000,
});

app.use(express.json({ limit: '60mb' }));
app.use(express.urlencoded({ extended: true, limit: '60mb' }));

// Helper: format bytes
function formatSize(bytes?: number | string | null): string {
  const b = Number(bytes || 0);
  if (b <= 0) return '0 Ko';
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(0)} Ko`;
  return `${(b / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`;
}

// ----------------------------------------------------------------------------
// API ROUTES
// ----------------------------------------------------------------------------

// 1. Health & DB Status
app.get('/api/health', async (_req: Request, res: Response) => {
  const start = Date.now();
  try {
    const result = await pool.query('SELECT NOW() as now, current_database() as db');
    const latencyMs = Date.now() - start;

    // Count records
    const tablesCount = await pool.query(`
      SELECT 
        (SELECT count(*) FROM projects) as projects_count,
        (SELECT count(*) FROM news) as news_count,
        (SELECT count(*) FROM partners) as partners_count,
        (SELECT count(*) FROM media) as media_count,
        (SELECT count(*) FROM donations) as donations_count,
        (SELECT count(*) FROM contact_messages) as contacts_count;
    `);

    res.json({
      status: 'ok',
      connected: true,
      database: result.rows[0].db,
      serverTime: result.rows[0].now,
      latencyMs,
      counts: tablesCount.rows[0],
    });
  } catch (err: any) {
    res.status(500).json({
      status: 'error',
      connected: false,
      error: err.message,
    });
  }
});

// 2. Programs
app.get('/api/programs', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM programs ORDER BY display_order ASC, title ASC');
    res.json(result.rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Stats
app.get('/api/stats', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM stats ORDER BY display_order ASC');
    res.json(result.rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Projects (with media)
app.get('/api/projects', async (_req: Request, res: Response) => {
  try {
    const projectsRes = await pool.query(`
      SELECT * FROM projects ORDER BY date DESC, created_at DESC;
    `);

    const mediaRes = await pool.query(`
      SELECT * FROM media WHERE project_id IS NOT NULL ORDER BY display_order ASC, uploaded_at DESC;
    `);

    const mediaByProject = new Map<string, any[]>();
    for (const m of mediaRes.rows) {
      if (!mediaByProject.has(m.project_id)) {
        mediaByProject.set(m.project_id, []);
      }
      mediaByProject.get(m.project_id)!.push({
        id: m.id,
        name: m.name,
        size: Number(m.size_bytes || 0),
        formattedSize: formatSize(m.size_bytes),
        type: m.type,
        mimeType: m.mime_type || 'application/octet-stream',
        mediaCategory:
          m.role === 'cover'
            ? 'principale'
            : m.role === 'document'
            ? 'document'
            : m.role === 'video'
            ? 'video'
            : 'galerie',
        caption: m.caption || '',
        url: m.url,
        uploadedAt: m.uploaded_at,
      });
    }

    const projects = projectsRes.rows.map((p) => {
      const pMedia = mediaByProject.get(p.id) || [];
      return {
        id: p.id,
        slug: p.slug,
        title: p.title,
        summary: p.summary || '',
        description: p.description || '',
        objectives: p.objectives || [],
        results: p.results || [],
        zones: p.zones || [],
        beneficiaries: p.beneficiaries || '',
        partners: p.partners || [],
        status: p.status,
        category: 'education',
        categoryLabel: 'Éducation',
        date: p.date ? new Date(p.date).toISOString().slice(0, 10) : '',
        displayDate: p.date ? new Date(p.date).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }) : 'En cours',
        coverImage: p.cover_image || '',
        media: pMedia,
      };
    });

    res.json(projects);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/projects/:slug', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const projRes = await pool.query('SELECT * FROM projects WHERE slug = $1', [slug]);
    if (projRes.rows.length === 0) {
      return res.status(404).json({ error: 'Projet introuvable' });
    }
    const p = projRes.rows[0];

    const mediaRes = await pool.query('SELECT * FROM media WHERE project_id = $1 ORDER BY display_order ASC', [p.id]);
    const media = mediaRes.rows.map((m) => ({
      id: m.id,
      name: m.name,
      size: Number(m.size_bytes || 0),
      formattedSize: formatSize(m.size_bytes),
      type: m.type,
      mimeType: m.mime_type || 'application/octet-stream',
      mediaCategory:
        m.role === 'cover'
          ? 'principale'
          : m.role === 'document'
          ? 'document'
          : m.role === 'video'
          ? 'video'
          : 'galerie',
      caption: m.caption || '',
      url: m.url,
      uploadedAt: m.uploaded_at,
    }));

    res.json({
      ...p,
      media,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/projects', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const {
      slug,
      title,
      summary,
      description,
      objectives,
      results,
      zones,
      beneficiaries,
      partners,
      status,
      date,
      coverImage,
      media,
    } = req.body;

    const projRes = await client.query(
      `INSERT INTO projects (slug, title, summary, description, objectives, results, zones, beneficiaries, partners, status, date, cover_image)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *;`,
      [
        slug,
        title,
        summary || '',
        description || '',
        objectives || [],
        results || [],
        zones || [],
        beneficiaries || '',
        partners || [],
        status || 'en-cours',
        date || new Date().toISOString().slice(0, 10),
        coverImage || '',
      ]
    );

    const newProject = projRes.rows[0];

    if (media && Array.isArray(media)) {
      for (let i = 0; i < media.length; i++) {
        const m = media[i];
        await client.query(
          `INSERT INTO media (project_id, name, type, role, url, caption, size_bytes, mime_type, display_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9);`,
          [
            newProject.id,
            m.name || 'fichier',
            m.type || 'image',
            m.mediaCategory === 'principale' ? 'cover' : m.mediaCategory === 'document' ? 'document' : m.mediaCategory === 'video' ? 'video' : 'gallery',
            m.url || '',
            m.caption || '',
            m.size || 0,
            m.mimeType || 'application/octet-stream',
            i,
          ]
        );
      }
    }

    await client.query('COMMIT');
    res.status(201).json(newProject);
  } catch (err: any) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.put('/api/projects/:slug', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { slug } = req.params;
    const {
      title,
      summary,
      description,
      objectives,
      results,
      zones,
      beneficiaries,
      partners,
      status,
      date,
      coverImage,
      media,
    } = req.body;

    const projRes = await client.query(
      `UPDATE projects
       SET title = COALESCE($1, title),
           summary = COALESCE($2, summary),
           description = COALESCE($3, description),
           objectives = COALESCE($4, objectives),
           results = COALESCE($5, results),
           zones = COALESCE($6, zones),
           beneficiaries = COALESCE($7, beneficiaries),
           partners = COALESCE($8, partners),
           status = COALESCE($9, status),
           date = COALESCE($10, date),
           cover_image = COALESCE($11, cover_image)
       WHERE slug = $12
       RETURNING *;`,
      [
        title,
        summary,
        description,
        objectives,
        results,
        zones,
        beneficiaries,
        partners,
        status,
        date,
        coverImage,
        slug,
      ]
    );

    if (projRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Projet introuvable' });
    }

    const updatedProject = projRes.rows[0];

    // Replace media if provided
    if (media && Array.isArray(media)) {
      await client.query('DELETE FROM media WHERE project_id = $1', [updatedProject.id]);
      for (let i = 0; i < media.length; i++) {
        const m = media[i];
        await client.query(
          `INSERT INTO media (project_id, name, type, role, url, caption, size_bytes, mime_type, display_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9);`,
          [
            updatedProject.id,
            m.name || 'fichier',
            m.type || 'image',
            m.mediaCategory === 'principale' ? 'cover' : m.mediaCategory === 'document' ? 'document' : m.mediaCategory === 'video' ? 'video' : 'gallery',
            m.url || '',
            m.caption || '',
            m.size || 0,
            m.mimeType || 'application/octet-stream',
            i,
          ]
        );
      }
    }

    await client.query('COMMIT');
    res.json(updatedProject);
  } catch (err: any) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.delete('/api/projects/:slug', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    await pool.query('DELETE FROM projects WHERE slug = $1', [slug]);
    res.json({ message: 'Projet supprimé avec succès' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 5. News (with media)
app.get('/api/news', async (_req: Request, res: Response) => {
  try {
    const newsRes = await pool.query('SELECT * FROM news ORDER BY date DESC, created_at DESC;');
    const mediaRes = await pool.query('SELECT * FROM media WHERE news_id IS NOT NULL ORDER BY display_order ASC;');

    const mediaByNews = new Map<string, any[]>();
    for (const m of mediaRes.rows) {
      if (!mediaByNews.has(m.news_id)) {
        mediaByNews.set(m.news_id, []);
      }
      mediaByNews.get(m.news_id)!.push({
        id: m.id,
        name: m.name,
        size: Number(m.size_bytes || 0),
        formattedSize: formatSize(m.size_bytes),
        type: m.type,
        mimeType: m.mime_type || 'application/octet-stream',
        mediaCategory: m.role === 'document' ? 'document' : 'galerie',
        caption: m.caption || '',
        url: m.url,
        uploadedAt: m.uploaded_at,
      });
    }

    const newsList = newsRes.rows.map((n) => ({
      id: n.id,
      slug: n.slug,
      title: n.title,
      excerpt: n.excerpt || '',
      content: n.content || '',
      category: n.category || 'Terrain',
      status: n.status === 'publie' ? 'en-cours' : 'termine',
      date: n.date ? new Date(n.date).toISOString().slice(0, 10) : '',
      displayDate: n.date
        ? new Date(n.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
        : '',
      coverImage: n.cover_image || '',
      readingTime: '3 min',
      media: mediaByNews.get(n.id) || [],
    }));

    res.json(newsList);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/news', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { slug, title, excerpt, content, category, status, date, coverImage, media } = req.body;

    const newsRes = await client.query(
      `INSERT INTO news (slug, title, excerpt, content, category, status, date, cover_image)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *;`,
      [
        slug,
        title,
        excerpt || '',
        content || '',
        category || 'Terrain',
        status === 'termine' ? 'archive' : 'publie',
        date || new Date().toISOString().slice(0, 10),
        coverImage || '',
      ]
    );

    const newNews = newsRes.rows[0];

    if (media && Array.isArray(media)) {
      for (let i = 0; i < media.length; i++) {
        const m = media[i];
        await client.query(
          `INSERT INTO media (news_id, name, type, role, url, caption, size_bytes, mime_type, display_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9);`,
          [
            newNews.id,
            m.name || 'fichier',
            m.type || 'image',
            m.mediaCategory === 'document' ? 'document' : 'gallery',
            m.url || '',
            m.caption || '',
            m.size || 0,
            m.mimeType || 'application/octet-stream',
            i,
          ]
        );
      }
    }

    await client.query('COMMIT');
    res.status(201).json(newNews);
  } catch (err: any) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.put('/api/news/:slug', async (req: Request, res: Response) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { slug } = req.params;
    const { title, excerpt, content, category, status, date, coverImage, media } = req.body;

    const newsRes = await client.query(
      `UPDATE news
       SET title = COALESCE($1, title),
           excerpt = COALESCE($2, excerpt),
           content = COALESCE($3, content),
           category = COALESCE($4, category),
           status = COALESCE($5, status),
           date = COALESCE($6, date),
           cover_image = COALESCE($7, cover_image)
       WHERE slug = $8
       RETURNING *;`,
      [title, excerpt, content, category, status === 'termine' ? 'archive' : 'publie', date, coverImage, slug]
    );

    if (newsRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Actualité introuvable' });
    }

    const updated = newsRes.rows[0];

    if (media && Array.isArray(media)) {
      await client.query('DELETE FROM media WHERE news_id = $1', [updated.id]);
      for (let i = 0; i < media.length; i++) {
        const m = media[i];
        await client.query(
          `INSERT INTO media (news_id, name, type, role, url, caption, size_bytes, mime_type, display_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9);`,
          [
            updated.id,
            m.name || 'fichier',
            m.type || 'image',
            m.mediaCategory === 'document' ? 'document' : 'gallery',
            m.url || '',
            m.caption || '',
            m.size || 0,
            m.mimeType || 'application/octet-stream',
            i,
          ]
        );
      }
    }

    await client.query('COMMIT');
    res.json(updated);
  } catch (err: any) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.delete('/api/news/:slug', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    await pool.query('DELETE FROM news WHERE slug = $1', [slug]);
    res.json({ message: 'Actualité supprimée avec succès' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Partners
app.get('/api/partners', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM partners ORDER BY display_order ASC, name ASC;');
    res.json(
      result.rows.map((p) => ({
        id: p.id,
        name: p.name,
        logoUrl: p.logo_url,
        websiteUrl: p.website_url,
        description: p.description,
        category: p.type || 'Partenaire',
        order: p.display_order,
      }))
    );
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/partners', async (req: Request, res: Response) => {
  try {
    const { name, logoUrl, websiteUrl, description, category, order } = req.body;
    const resInsert = await pool.query(
      `INSERT INTO partners (name, logo_url, website_url, description, type, display_order)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *;`,
      [name, logoUrl || null, websiteUrl || null, description || null, category || 'autre', order || 0]
    );
    res.status(201).json(resInsert.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/partners/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { name, logoUrl, websiteUrl, description, category, order } = req.body;
    const resUpdate = await pool.query(
      `UPDATE partners
       SET name = COALESCE($1, name),
           logo_url = COALESCE($2, logo_url),
           website_url = COALESCE($3, website_url),
           description = COALESCE($4, description),
           type = COALESCE($5, type),
           display_order = COALESCE($6, display_order)
       WHERE id = $7
       RETURNING *;`,
      [name, logoUrl, websiteUrl, description, category, order, id]
    );
    res.json(resUpdate.rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/partners/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM partners WHERE id = $1', [id]);
    res.json({ message: 'Partenaire supprimé avec succès' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 7. Donations (Save promise)
app.post('/api/donations', async (req: Request, res: Response) => {
  try {
    const {
      donor_name,
      is_anonymous,
      email,
      phone,
      country,
      city,
      organization,
      donation_type,
      amount,
      currency,
      frequency,
      allocation,
      payment_method,
      in_kind_category,
      in_kind_description,
      in_kind_quantity,
      in_kind_condition,
      availability_date,
      delivery_method,
      message,
      consent_contact,
      newsletter_optin,
    } = req.body;

    const result = await pool.query(
      `INSERT INTO donations (
        donor_name, is_anonymous, email, phone, country, city, organization,
        donation_type, amount, currency, frequency, allocation, payment_method,
        in_kind_category, in_kind_description, in_kind_quantity, in_kind_condition,
        availability_date, delivery_method, message, consent_contact, newsletter_optin, status
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        $8, $9, $10, $11, $12, $13,
        $14, $15, $16, $17,
        $18, $19, $20, $21, $22, 'en_attente'
      ) RETURNING id, created_at, status;`,
      [
        donor_name || null,
        Boolean(is_anonymous),
        email,
        phone || null,
        country || null,
        city || null,
        organization || null,
        donation_type || 'financier',
        amount ? Number(amount) : null,
        currency || 'XOF',
        frequency || 'ponctuel',
        allocation || null,
        payment_method || null,
        in_kind_category || null,
        in_kind_description || null,
        in_kind_quantity || null,
        in_kind_condition || null,
        availability_date || null,
        delivery_method || null,
        message || null,
        Boolean(consent_contact),
        Boolean(newsletter_optin),
      ]
    );

    // If newsletter opted in, also add to newsletter
    if (newsletter_optin && email) {
      await pool.query(
        `INSERT INTO newsletter_subscribers (email, name, is_active)
         VALUES ($1, $2, true)
         ON CONFLICT (email) DO UPDATE SET is_active = true;`,
        [email, donor_name || null]
      );
    }

    res.status(201).json({
      success: true,
      donationId: result.rows[0].id,
      message: 'Votre promesse de don a été enregistrée avec succès dans la base ProGen Bénin.',
    });
  } catch (err: any) {
    console.error('Donation insert error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/donations', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM donations ORDER BY created_at DESC LIMIT 100;');
    res.json(result.rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 8. Contact Form
app.post('/api/contact', async (req: Request, res: Response) => {
  try {
    const { name, email, phone, subject, message, newsletter_optin } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Les champs Nom, Email et Message sont obligatoires.' });
    }

    const result = await pool.query(
      `INSERT INTO contact_messages (name, email, phone, subject, message, newsletter_optin, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'nouveau')
       RETURNING id, created_at;`,
      [name, email, phone || null, subject || null, message, Boolean(newsletter_optin)]
    );

    if (newsletter_optin && email) {
      await pool.query(
        `INSERT INTO newsletter_subscribers (email, name, is_active)
         VALUES ($1, $2, true)
         ON CONFLICT (email) DO UPDATE SET is_active = true;`,
        [email, name]
      );
    }

    res.status(201).json({
      success: true,
      id: result.rows[0].id,
      message: 'Votre message a bien été transmis aux équipes de ProGen Bénin.',
    });
  } catch (err: any) {
    console.error('Contact insert error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/contact', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 100;');
    res.json(result.rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 9. Newsletter
app.post('/api/newsletter', async (req: Request, res: Response) => {
  try {
    const { email, name } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Adresse email invalide' });
    }

    await pool.query(
      `INSERT INTO newsletter_subscribers (email, name, is_active)
       VALUES ($1, $2, true)
       ON CONFLICT (email) DO UPDATE SET is_active = true;`,
      [email.trim().toLowerCase(), name || null]
    );

    res.status(201).json({
      success: true,
      message: 'Inscription à la lettre d information confirmée.',
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------------------------------
// STATIC OR VITE MIDDLEWARE
// ----------------------------------------------------------------------------
async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist/index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[ProGen Bénin] Server running at http://0.0.0.0:${PORT} (Neon DB connected)`);
  });
}

startServer();
