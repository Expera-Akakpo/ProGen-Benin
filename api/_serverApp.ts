import express, { Request, Response, NextFunction } from 'express';
import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import crypto from 'node:crypto';

dotenv.config();

const app = express();
app.set('trust proxy', 1);

// PostgreSQL Pool for Neon
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.warn('[ProGen Bénin] DATABASE_URL environment variable is not set.');
}

const isLocalDb = Boolean(
  databaseUrl && (databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1'))
);

const pool = new pg.Pool({
  connectionString: databaseUrl || undefined,
  ssl: isLocalDb ? false : { rejectUnauthorized: false },
  max: process.env.VERCEL ? 5 : 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

// Signing secret derived from SESSION_SECRET or DATABASE_URL for stateless serverless consistency
const signingSeed = process.env.SESSION_SECRET || process.env.DATABASE_URL || '';
const TOKEN_SECRET = signingSeed
  ? crypto.createHmac('sha256', signingSeed).update('progen-admin-session-v1').digest('hex')
  : crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 heures

// Guard all /api routes with a clear diagnostic if DATABASE_URL is missing and ensure schema is initialized
app.use('/api', async (_req: Request, res: Response, next: NextFunction) => {
  if (!process.env.DATABASE_URL) {
    return res.status(503).json({
      status: 'error',
      connected: false,
      error:
        "La variable d'environnement DATABASE_URL n'est pas configurée sur le serveur.",
    });
  }
  try {
    await ensureDatabaseSchema();
  } catch {
    // Non-fatal: individual routes report real DB status
  }
  next();
});

// Raw binary upload parser must run before express.json on /api/upload
app.use(
  '/api/upload',
  express.raw({
    type: '*/*',
    limit: '52mb',
  })
);

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// ----------------------------------------------------------------------------
// HELPERS: Formatting, Crypto Auth, Rate Limiting, Media Mapping
// ----------------------------------------------------------------------------
function formatSize(bytes?: number | string | null): string {
  const b = Number(bytes || 0);
  if (b <= 0) return '0 Ko';
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(0)} Ko`;
  return `${(b / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`;
}

const PROJECT_CATEGORY_LABELS: Record<string, string> = {
  education: 'Éducation & Appui',
  stem: 'Filles & STEM',
  numerique: 'Compétences numériques',
  entrepreneuriat: 'Entrepreneuriat',
  inclusion: 'Inclusion & Handicap',
  communaute: 'Solidarité Communautaire',
};

function mapMediaRow(m: any) {
  return {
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
  };
}

function resolveCoverFromPayload(
  providedCover: string | undefined,
  media: any[] | undefined
): string {
  if (Array.isArray(media) && media.length > 0) {
    const coverItem = media.find(
      (m) => m.mediaCategory === 'principale' && m.type === 'image' && m.url
    );
    if (coverItem?.url) {
      return coverItem.url;
    }
    const firstImage = media.find((m) => m.type === 'image' && m.url);
    if (!providedCover && firstImage?.url) {
      return firstImage.url;
    }
  }
  return providedCover || '';
}

function mapProjectRow(p: any, pMedia: any[]) {
  const category = p.category || 'education';
  const resolvedCover =
    pMedia.find((m) => m.mediaCategory === 'principale' && m.type === 'image' && m.url)?.url ||
    p.cover_image ||
    pMedia.find((m) => m.type === 'image' && m.url)?.url ||
    '';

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
    category,
    categoryLabel: p.category_label || PROJECT_CATEGORY_LABELS[category] || 'Éducation',
    date: p.date ? new Date(p.date).toISOString().slice(0, 10) : '',
    displayDate:
      p.display_date ||
      (p.date
        ? new Date(p.date).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
        : 'En cours'),
    coverImage: resolvedCover,
    media: pMedia,
  };
}

function mapNewsRow(n: any, nMedia: any[]) {
  const resolvedCover =
    nMedia.find((m) => m.mediaCategory === 'principale' && m.type === 'image' && m.url)?.url ||
    n.cover_image ||
    nMedia.find((m) => m.type === 'image' && m.url)?.url ||
    '';

  const statusMap: Record<string, string> = {
    publie: 'en-cours',
    archive: 'termine',
    brouillon: 'a-venir',
  };

  return {
    id: n.id,
    slug: n.slug,
    title: n.title,
    excerpt: n.excerpt || '',
    content: n.content || '',
    category: n.category || 'Terrain',
    status: statusMap[n.status] || 'en-cours',
    date: n.date ? new Date(n.date).toISOString().slice(0, 10) : '',
    displayDate:
      n.display_date ||
      (n.date
        ? new Date(n.date).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })
        : ''),
    coverImage: resolvedCover,
    readingTime: n.reading_time || '3 min',
    media: nMedia,
  };
}

function mapPartnerTypeEnum(category?: string): string {
  const lower = (category || '').toLowerCase();
  if (lower.includes('tech')) return 'technique';
  if (lower.includes('financ')) return 'financier';
  if (lower.includes('instit')) return 'institutionnel';
  return 'autre';
}

function mapMediaRole(m: any): string {
  if (m.mediaCategory === 'principale') return 'cover';
  if (m.mediaCategory === 'document' || m.type === 'document') return 'document';
  if (m.mediaCategory === 'video' || m.type === 'video') return 'video';
  return 'gallery';
}

// Password hashing & timing-safe verification (Node scrypt)
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function timingSafeTextMatch(a: string, b: string): boolean {
  const da = crypto.createHash('sha256').update(a).digest();
  const db = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(da, db);
}

interface AdminClaims {
  sub: string;
  email: string;
  name: string;
  role: string;
  iat: number;
  exp: number;
}

function signAdminToken(admin: { id: string; email: string; name: string; role: string }): string {
  const now = Date.now();
  const payload: AdminClaims = {
    sub: admin.id,
    email: admin.email,
    name: admin.name,
    role: admin.role,
    iat: now,
    exp: now + TOKEN_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payloadB64).digest('base64url');
  return `${payloadB64}.${sig}`;
}

function verifyAdminToken(token: string): AdminClaims | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const claims = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as AdminClaims;
    if (!claims || typeof claims.exp !== 'number' || claims.exp <= Date.now()) {
      return null;
    }
    return claims;
  } catch {
    return null;
  }
}

interface AuthenticatedRequest extends Request {
  admin?: AdminClaims;
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return res.status(401).json({ error: 'Authentification administrateur requise.' });
  }

  const claims = verifyAdminToken(match[1].trim());
  if (!claims) {
    return res.status(401).json({ error: 'Session expirée ou invalide. Veuillez vous reconnecter.' });
  }

  req.admin = claims;
  next();
}

// Simple in-memory rate limiter for auth endpoints (15 requests / 15 min per IP)
const authAttempts = new Map<string, { count: number; resetAt: number }>();
function rateLimitAuth(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const entry = authAttempts.get(ip);

  if (!entry || entry.resetAt <= now) {
    authAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return next();
  }

  if (entry.count >= 15) {
    return res.status(429).json({
      error: 'Trop de tentatives de connexion. Veuillez patienter quelques minutes.',
    });
  }

  entry.count += 1;
  next();
}

// Allowed upload extensions & MIME types (strict allowlist; SVG explicitly excluded)
const ALLOWED_UPLOAD_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.mp4',
  '.webm',
  '.pdf',
  '.doc',
  '.docx',
  '.xlsx',
]);

const CANONICAL_MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

const ALLOWED_UPLOAD_MIMES = new Set(Object.values(CANONICAL_MIME_BY_EXT));

function verifyMagicBytes(ext: string, buf: Buffer): boolean {
  if (buf.length < 4) return false;
  if (ext === '.jpg' || ext === '.jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === '.png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (ext === '.webp') {
    return (
      buf.length >= 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  if (ext === '.pdf') {
    return buf.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  return true;
}

// ----------------------------------------------------------------------------
// STARTUP DATABASE MIGRATION (Idempotent)
// ----------------------------------------------------------------------------
let schemaReadyPromise: Promise<void> | null = null;

export function ensureDatabaseSchema(): Promise<void> {
  if (!process.env.DATABASE_URL) {
    return Promise.resolve();
  }
  if (!schemaReadyPromise) {
    schemaReadyPromise = runSchemaMigration().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

async function runSchemaMigration() {
  try {
    await pool.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto;`);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS uploaded_files (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        filename TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        size_bytes BIGINT NOT NULL,
        data BYTEA NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    await pool.query(`
      ALTER TABLE projects ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'education';
      ALTER TABLE projects ADD COLUMN IF NOT EXISTS category_label TEXT DEFAULT 'Éducation';
      ALTER TABLE projects ADD COLUMN IF NOT EXISTS display_date TEXT;
      ALTER TABLE news ADD COLUMN IF NOT EXISTS display_date TEXT;
      ALTER TABLE news ADD COLUMN IF NOT EXISTS reading_time TEXT DEFAULT '3 min';
      ALTER TABLE partners ADD COLUMN IF NOT EXISTS acronym TEXT;
      ALTER TABLE partners ADD COLUMN IF NOT EXISTS location TEXT DEFAULT 'Bénin';
      ALTER TABLE partners ADD COLUMN IF NOT EXISTS category_label TEXT;
    `);

    // Synchronise l'administrateur défini dans les variables d'environnement vers la table admin_users
    const envEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const envPassword = (process.env.ADMIN_PASSWORD || '').replace(/[\r\n]+$/, '');
    if (envEmail && envPassword) {
      const passwordHash = hashPassword(envPassword);
      const existing = await pool.query(
        'SELECT id FROM admin_users WHERE LOWER(email) = $1 LIMIT 1;',
        [envEmail]
      );
      if (existing.rows.length > 0) {
        await pool.query(
          'UPDATE admin_users SET email = $1, password_hash = $2 WHERE id = $3;',
          [envEmail, passwordHash, existing.rows[0].id]
        );
      } else {
        await pool.query(
          `INSERT INTO admin_users (email, password_hash, name, role)
           VALUES ($1, $2, 'Administrateur ProGen Bénin', 'admin');`,
          [envEmail, passwordHash]
        );
      }
    }
  } catch (err) {
    console.error('[ProGen Bénin] Schema migration warning:', err);
  }
}

async function verifyDbUserPassword(password: string, storedHash: string): Promise<boolean> {
  const cleanHash = (storedHash || '').trim();
  if (!cleanHash) return false;
  try {
    if (cleanHash.includes(':')) {
      return verifyPassword(password, cleanHash);
    }
    if (cleanHash.startsWith('$')) {
      const res = await pool.query('SELECT (crypt($1, $2) = $2) AS matched;', [
        password,
        cleanHash,
      ]);
      return Boolean(res.rows[0]?.matched);
    }
  } catch (err) {
    console.error('[ProGen Bénin] Password verification warning:', err);
  }
  return false;
}

// ----------------------------------------------------------------------------
// AUTHENTICATION ROUTES
// ----------------------------------------------------------------------------
app.get('/api/auth/status', async (_req: Request, res: Response) => {
  try {
    const envEmail = (process.env.ADMIN_EMAIL || '').trim();
    const envPassword = (process.env.ADMIN_PASSWORD || '').replace(/[\r\n]+$/, '');
    const envConfigured = Boolean(envEmail && envPassword);

    const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM admin_users');
    const dbAdminCount = Number(countRes.rows[0]?.cnt || 0);

    res.json({
      hasAdmin: envConfigured || dbAdminCount > 0,
      envConfigured,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', rateLimitAuth, async (req: Request, res: Response) => {
  try {
    const email = String(req.body?.email || '')
      .trim()
      .toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis.' });
    }

    const envEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const envPassword = (process.env.ADMIN_PASSWORD || '').replace(/[\r\n]+$/, '');

    // 1. Les variables d'environnement ADMIN_EMAIL / ADMIN_PASSWORD priment toujours
    if (
      envEmail &&
      envPassword &&
      timingSafeTextMatch(email, envEmail) &&
      timingSafeTextMatch(password, envPassword)
    ) {
      let admin = {
        id: 'env-admin',
        email: envEmail,
        name: 'Administrateur ProGen Bénin',
        role: 'admin',
      };

      try {
        const existing = await pool.query(
          'SELECT id, email, name, role FROM admin_users WHERE LOWER(TRIM(email)) = $1 LIMIT 1;',
          [envEmail]
        );
        if (existing.rows.length > 0) {
          const row = existing.rows[0];
          admin = {
            id: row.id,
            email: row.email,
            name: row.name || admin.name,
            role: row.role || 'admin',
          };
          await pool.query('UPDATE admin_users SET last_login = NOW() WHERE id = $1;', [row.id]);
        } else {
          const passwordHash = hashPassword(envPassword);
          const inserted = await pool.query(
            `INSERT INTO admin_users (email, password_hash, name, role, last_login)
             VALUES ($1, $2, $3, 'admin', NOW())
             RETURNING id, email, name, role;`,
            [envEmail, passwordHash, admin.name]
          );
          if (inserted.rows[0]) {
            admin = {
              id: inserted.rows[0].id,
              email: inserted.rows[0].email,
              name: inserted.rows[0].name || admin.name,
              role: inserted.rows[0].role || 'admin',
            };
          }
        }
      } catch {
        // Fallback stateless admin token si la table n'est pas encore prête
      }

      const token = signAdminToken(admin);
      return res.json({ token, admin });
    }

    // 2. Sinon vérification contre les comptes enregistrés dans Neon (admin_users)
    const dbRes = await pool.query(
      'SELECT id, email, password_hash, name, role FROM admin_users WHERE LOWER(TRIM(email)) = $1 LIMIT 1;',
      [email]
    );

    if (dbRes.rows.length > 0) {
      const user = dbRes.rows[0];
      const matched = await verifyDbUserPassword(password, user.password_hash);
      if (!matched) {
        return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
      }

      await pool.query('UPDATE admin_users SET last_login = NOW() WHERE id = $1;', [user.id]);

      const admin = {
        id: user.id,
        email: user.email,
        name: user.name || 'Administrateur',
        role: user.role || 'admin',
      };
      const token = signAdminToken(admin);
      return res.json({ token, admin });
    }

    if (!envEmail || !envPassword) {
      const countRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM admin_users');
      if (Number(countRes.rows[0]?.cnt || 0) === 0) {
        return res.status(401).json({
          error:
            "Aucun administrateur configuré. Définissez ADMIN_EMAIL et ADMIN_PASSWORD dans les variables d'environnement ou ajoutez un compte dans admin_users.",
        });
      }
    }

    return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/me', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  res.json({
    admin: {
      id: req.admin!.sub,
      email: req.admin!.email,
      name: req.admin!.name,
      role: req.admin!.role,
    },
  });
});

// ----------------------------------------------------------------------------
// MEDIA UPLOAD & FILE SERVING ROUTES (Stored in Neon PostgreSQL)
// ----------------------------------------------------------------------------
app.post('/api/upload', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const rawBody = req.body;
    if (!Buffer.isBuffer(rawBody) || rawBody.length === 0) {
      return res.status(400).json({ error: 'Aucun contenu de fichier reçu.' });
    }

    const maxBytes = 50 * 1024 * 1024;
    if (rawBody.length > maxBytes) {
      return res.status(413).json({ error: 'Le fichier dépasse la taille maximale de 50 Mo.' });
    }

    const headerFileName = String(req.headers['x-file-name'] || 'fichier');
    let decodedName = headerFileName;
    try {
      decodedName = decodeURIComponent(headerFileName);
    } catch {
      decodedName = headerFileName;
    }

    const baseName = path.basename(decodedName).replace(/[^a-zA-Z0-9._-]/g, '_');
    const ext = path.extname(baseName).toLowerCase();

    if (!ext || !ALLOWED_UPLOAD_EXTENSIONS.has(ext)) {
      return res.status(400).json({
        error:
          'Format de fichier non autorisé. Formats acceptés : JPG, PNG, WEBP, MP4, WEBM, PDF, DOC, DOCX, XLSX.',
      });
    }

    const rawMime = String(req.headers['content-type'] || '')
      .split(';')[0]
      .trim()
      .toLowerCase();

    // Reject explicitly dangerous MIME types even if extension matches
    if (
      rawMime &&
      rawMime !== 'application/octet-stream' &&
      !ALLOWED_UPLOAD_MIMES.has(rawMime)
    ) {
      return res.status(400).json({
        error: `Type MIME non autorisé (${rawMime}).`,
      });
    }

    if (!verifyMagicBytes(ext, rawBody)) {
      return res.status(400).json({
        error: 'Le contenu du fichier ne correspond pas au format déclaré.',
      });
    }

    const canonicalMime = CANONICAL_MIME_BY_EXT[ext] || 'application/octet-stream';
    const safeName = baseName.slice(0, 140) || `fichier${ext}`;

    const result = await pool.query(
      `INSERT INTO uploaded_files (filename, mime_type, size_bytes, data)
       VALUES ($1, $2, $3, $4)
       RETURNING id, filename, mime_type, size_bytes, created_at;`,
      [safeName, canonicalMime, rawBody.length, rawBody]
    );

    const row = result.rows[0];
    const url = `/api/files/${row.id}/${encodeURIComponent(row.filename)}`;

    res.status(201).json({
      id: row.id,
      name: row.filename,
      size: Number(row.size_bytes),
      formattedSize: formatSize(row.size_bytes),
      mimeType: row.mime_type,
      url,
      uploadedAt: row.created_at,
    });
  } catch (err: any) {
    console.error('[ProGen Bénin] Upload error:', err);
    res.status(500).json({ error: 'Erreur serveur lors de l enregistrement du fichier.' });
  }
});

app.get('/api/files/:id/:filename?', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      return res.status(400).json({ error: 'Identifiant de fichier invalide.' });
    }

    const result = await pool.query(
      'SELECT filename, mime_type, size_bytes, data FROM uploaded_files WHERE id = $1 LIMIT 1;',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Fichier introuvable.' });
    }

    const file = result.rows[0];
    const isDownload = req.query.download === '1';
    const isInlineFriendly =
      file.mime_type.startsWith('image/') ||
      file.mime_type.startsWith('video/') ||
      file.mime_type === 'application/pdf';

    const dispositionType = isDownload || !isInlineFriendly ? 'attachment' : 'inline';
    const safeDownloadName = String(file.filename || 'fichier').replace(/["\r\n]/g, '_');

    res.setHeader('Content-Type', file.mime_type || 'application/octet-stream');
    res.setHeader('Content-Length', String(file.size_bytes));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader(
      'Content-Disposition',
      `${dispositionType}; filename="${safeDownloadName}"`
    );

    res.send(file.data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ----------------------------------------------------------------------------
// PUBLIC & PROTECTED API ROUTES
// ----------------------------------------------------------------------------

// 1. Health & Public DB Status
app.get('/api/health', async (_req: Request, res: Response) => {
  const start = Date.now();
  try {
    const result = await pool.query('SELECT NOW() as now, current_database() as db');
    const latencyMs = Date.now() - start;

    const tablesCount = await pool.query(`
      SELECT 
        (SELECT count(*) FROM projects) as projects_count,
        (SELECT count(*) FROM news) as news_count,
        (SELECT count(*) FROM partners) as partners_count,
        (SELECT count(*) FROM media) as media_count;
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

// 4. Projects (Public read, Admin write)
app.get('/api/projects', async (_req: Request, res: Response) => {
  try {
    const projectsRes = await pool.query(`
      SELECT * FROM projects ORDER BY date DESC NULLS LAST, created_at DESC;
    `);

    const mediaRes = await pool.query(`
      SELECT * FROM media WHERE project_id IS NOT NULL ORDER BY display_order ASC, uploaded_at DESC;
    `);

    const mediaByProject = new Map<string, any[]>();
    for (const m of mediaRes.rows) {
      if (!mediaByProject.has(m.project_id)) {
        mediaByProject.set(m.project_id, []);
      }
      mediaByProject.get(m.project_id)!.push(mapMediaRow(m));
    }

    const projects = projectsRes.rows.map((p) =>
      mapProjectRow(p, mediaByProject.get(p.id) || [])
    );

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

    const mediaRes = await pool.query(
      'SELECT * FROM media WHERE project_id = $1 ORDER BY display_order ASC, uploaded_at DESC',
      [p.id]
    );
    const media = mediaRes.rows.map(mapMediaRow);

    res.json(mapProjectRow(p, media));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/projects', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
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
      category,
      categoryLabel,
      date,
      displayDate,
      coverImage,
      media,
    } = req.body;

    const cleanSlug = String(slug || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');

    if (!cleanSlug || !String(title || '').trim()) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Le titre et le slug du projet sont obligatoires.' });
    }

    const existing = await client.query('SELECT id FROM projects WHERE slug = $1', [cleanSlug]);
    if (existing.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        error: `Un projet utilise déjà l'identifiant « ${cleanSlug} ».`,
      });
    }

    const finalCategory = category || 'education';
    const finalCategoryLabel =
      categoryLabel || PROJECT_CATEGORY_LABELS[finalCategory] || 'Éducation';
    const finalCover = resolveCoverFromPayload(coverImage, media);
    const parsedDate =
      date && /^\d{4}-\d{2}-\d{2}$/.test(String(date))
        ? String(date)
        : new Date().toISOString().slice(0, 10);

    const projRes = await client.query(
      `INSERT INTO projects (
         slug, title, summary, description, objectives, results, zones,
         beneficiaries, partners, status, category, category_label, date, display_date, cover_image
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
       RETURNING *;`,
      [
        cleanSlug,
        String(title).trim(),
        summary || '',
        description || '',
        Array.isArray(objectives) ? objectives : [],
        Array.isArray(results) ? results : [],
        Array.isArray(zones) ? zones : [],
        beneficiaries || '',
        Array.isArray(partners) ? partners : [],
        status || 'en-cours',
        finalCategory,
        finalCategoryLabel,
        parsedDate,
        displayDate || 'En cours',
        finalCover,
      ]
    );

    const newProject = projRes.rows[0];
    const insertedMedia: any[] = [];

    if (media && Array.isArray(media)) {
      for (let i = 0; i < media.length; i++) {
        const m = media[i];
        const mRes = await client.query(
          `INSERT INTO media (project_id, name, type, role, url, caption, size_bytes, mime_type, display_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           RETURNING *;`,
          [
            newProject.id,
            m.name || 'fichier',
            m.type || 'image',
            mapMediaRole(m),
            m.url || '',
            m.caption || '',
            Number(m.size || 0),
            m.mimeType || 'application/octet-stream',
            i,
          ]
        );
        insertedMedia.push(mapMediaRow(mRes.rows[0]));
      }
    }

    await client.query('COMMIT');
    res.status(201).json(mapProjectRow(newProject, insertedMedia));
  } catch (err: any) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.put('/api/projects/:slug', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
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
      category,
      categoryLabel,
      date,
      displayDate,
      coverImage,
      media,
    } = req.body;

    const finalCover =
      media !== undefined ? resolveCoverFromPayload(coverImage, media) : coverImage;
    const finalCategoryLabel =
      categoryLabel || (category ? PROJECT_CATEGORY_LABELS[category] : undefined);
    const parsedDate =
      date && /^\d{4}-\d{2}-\d{2}$/.test(String(date)) ? String(date) : undefined;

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
           category = COALESCE($10, category),
           category_label = COALESCE($11, category_label),
           date = COALESCE($12, date),
           display_date = COALESCE($13, display_date),
           cover_image = COALESCE($14, cover_image)
       WHERE slug = $15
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
        category,
        finalCategoryLabel,
        parsedDate,
        displayDate,
        finalCover,
        slug,
      ]
    );

    if (projRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Projet introuvable' });
    }

    const updatedProject = projRes.rows[0];
    let resultingMedia: any[] = [];

    if (media && Array.isArray(media)) {
      await client.query('DELETE FROM media WHERE project_id = $1', [updatedProject.id]);
      for (let i = 0; i < media.length; i++) {
        const m = media[i];
        const mRes = await client.query(
          `INSERT INTO media (project_id, name, type, role, url, caption, size_bytes, mime_type, display_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           RETURNING *;`,
          [
            updatedProject.id,
            m.name || 'fichier',
            m.type || 'image',
            mapMediaRole(m),
            m.url || '',
            m.caption || '',
            Number(m.size || 0),
            m.mimeType || 'application/octet-stream',
            i,
          ]
        );
        resultingMedia.push(mapMediaRow(mRes.rows[0]));
      }
    } else {
      const existingMedia = await client.query(
        'SELECT * FROM media WHERE project_id = $1 ORDER BY display_order ASC',
        [updatedProject.id]
      );
      resultingMedia = existingMedia.rows.map(mapMediaRow);
    }

    await client.query('COMMIT');
    res.json(mapProjectRow(updatedProject, resultingMedia));
  } catch (err: any) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.delete('/api/projects/:slug', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { slug } = req.params;
    const delRes = await pool.query('DELETE FROM projects WHERE slug = $1 RETURNING id;', [slug]);
    if (delRes.rows.length === 0) {
      return res.status(404).json({ error: 'Projet introuvable' });
    }
    res.json({ message: 'Projet supprimé avec succès' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 5. News (Public read, Admin write)
app.get('/api/news', async (_req: Request, res: Response) => {
  try {
    const newsRes = await pool.query(
      'SELECT * FROM news ORDER BY date DESC NULLS LAST, created_at DESC;'
    );
    const mediaRes = await pool.query(
      'SELECT * FROM media WHERE news_id IS NOT NULL ORDER BY display_order ASC, uploaded_at DESC;'
    );

    const mediaByNews = new Map<string, any[]>();
    for (const m of mediaRes.rows) {
      if (!mediaByNews.has(m.news_id)) {
        mediaByNews.set(m.news_id, []);
      }
      mediaByNews.get(m.news_id)!.push(mapMediaRow(m));
    }

    const newsList = newsRes.rows.map((n) => mapNewsRow(n, mediaByNews.get(n.id) || []));

    res.json(newsList);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

function mapNewsStatusToEnum(status?: string): string {
  if (status === 'termine') return 'archive';
  if (status === 'a-venir') return 'brouillon';
  return 'publie';
}

app.post('/api/news', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const {
      slug,
      title,
      excerpt,
      content,
      category,
      status,
      date,
      displayDate,
      readingTime,
      coverImage,
      media,
    } = req.body;

    const cleanSlug = String(slug || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '');

    if (!cleanSlug || !String(title || '').trim()) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: "Le titre et le slug de l'article sont obligatoires." });
    }

    const existing = await client.query('SELECT id FROM news WHERE slug = $1', [cleanSlug]);
    if (existing.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        error: `Une actualité utilise déjà l'identifiant « ${cleanSlug} ».`,
      });
    }

    const finalCover = resolveCoverFromPayload(coverImage, media);
    const parsedDate =
      date && /^\d{4}-\d{2}-\d{2}$/.test(String(date))
        ? String(date)
        : new Date().toISOString().slice(0, 10);

    const newsRes = await client.query(
      `INSERT INTO news (slug, title, excerpt, content, category, status, date, display_date, reading_time, cover_image)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *;`,
      [
        cleanSlug,
        String(title).trim(),
        excerpt || '',
        content || '',
        category || 'Terrain',
        mapNewsStatusToEnum(status),
        parsedDate,
        displayDate || null,
        readingTime || '3 min',
        finalCover,
      ]
    );

    const newNews = newsRes.rows[0];
    const insertedMedia: any[] = [];

    if (media && Array.isArray(media)) {
      for (let i = 0; i < media.length; i++) {
        const m = media[i];
        const mRes = await client.query(
          `INSERT INTO media (news_id, name, type, role, url, caption, size_bytes, mime_type, display_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           RETURNING *;`,
          [
            newNews.id,
            m.name || 'fichier',
            m.type || 'image',
            mapMediaRole(m),
            m.url || '',
            m.caption || '',
            Number(m.size || 0),
            m.mimeType || 'application/octet-stream',
            i,
          ]
        );
        insertedMedia.push(mapMediaRow(mRes.rows[0]));
      }
    }

    await client.query('COMMIT');
    res.status(201).json(mapNewsRow(newNews, insertedMedia));
  } catch (err: any) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.put('/api/news/:slug', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { slug } = req.params;
    const {
      title,
      excerpt,
      content,
      category,
      status,
      date,
      displayDate,
      readingTime,
      coverImage,
      media,
    } = req.body;

    const finalCover =
      media !== undefined ? resolveCoverFromPayload(coverImage, media) : coverImage;
    const parsedDate =
      date && /^\d{4}-\d{2}-\d{2}$/.test(String(date)) ? String(date) : undefined;

    const newsRes = await client.query(
      `UPDATE news
       SET title = COALESCE($1, title),
           excerpt = COALESCE($2, excerpt),
           content = COALESCE($3, content),
           category = COALESCE($4, category),
           status = COALESCE($5, status),
           date = COALESCE($6, date),
           display_date = COALESCE($7, display_date),
           reading_time = COALESCE($8, reading_time),
           cover_image = COALESCE($9, cover_image)
       WHERE slug = $10
       RETURNING *;`,
      [
        title,
        excerpt,
        content,
        category,
        status ? mapNewsStatusToEnum(status) : undefined,
        parsedDate,
        displayDate,
        readingTime,
        finalCover,
        slug,
      ]
    );

    if (newsRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Actualité introuvable' });
    }

    const updated = newsRes.rows[0];
    let resultingMedia: any[] = [];

    if (media && Array.isArray(media)) {
      await client.query('DELETE FROM media WHERE news_id = $1', [updated.id]);
      for (let i = 0; i < media.length; i++) {
        const m = media[i];
        const mRes = await client.query(
          `INSERT INTO media (news_id, name, type, role, url, caption, size_bytes, mime_type, display_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           RETURNING *;`,
          [
            updated.id,
            m.name || 'fichier',
            m.type || 'image',
            mapMediaRole(m),
            m.url || '',
            m.caption || '',
            Number(m.size || 0),
            m.mimeType || 'application/octet-stream',
            i,
          ]
        );
        resultingMedia.push(mapMediaRow(mRes.rows[0]));
      }
    } else {
      const existingMedia = await client.query(
        'SELECT * FROM media WHERE news_id = $1 ORDER BY display_order ASC',
        [updated.id]
      );
      resultingMedia = existingMedia.rows.map(mapMediaRow);
    }

    await client.query('COMMIT');
    res.json(mapNewsRow(updated, resultingMedia));
  } catch (err: any) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.delete('/api/news/:slug', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { slug } = req.params;
    const delRes = await pool.query('DELETE FROM news WHERE slug = $1 RETURNING id;', [slug]);
    if (delRes.rows.length === 0) {
      return res.status(404).json({ error: 'Actualité introuvable' });
    }
    res.json({ message: 'Actualité supprimée avec succès' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Partners (Public read, Admin write)
app.get('/api/partners', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT * FROM partners ORDER BY display_order ASC, name ASC;'
    );
    res.json(
      result.rows.map((p) => ({
        id: p.id,
        name: p.name,
        acronym: p.acronym || '',
        location: p.location || 'Bénin',
        logoUrl: p.logo_url,
        websiteUrl: p.website_url || '',
        description: p.description || '',
        category: p.category_label || p.type || 'Institutionnel',
        order: p.display_order,
      }))
    );
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/partners', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, acronym, location, logoUrl, websiteUrl, description, category, order } =
      req.body;
    if (!String(name || '').trim()) {
      return res.status(400).json({ error: 'Le nom du partenaire est obligatoire.' });
    }

    const resInsert = await pool.query(
      `INSERT INTO partners (name, acronym, location, logo_url, website_url, description, type, category_label, display_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *;`,
      [
        String(name).trim(),
        acronym || null,
        location || 'Bénin',
        logoUrl || null,
        websiteUrl || null,
        description || null,
        mapPartnerTypeEnum(category),
        category || 'Institutionnel',
        Number(order || 0),
      ]
    );
    const p = resInsert.rows[0];
    res.status(201).json({
      id: p.id,
      name: p.name,
      acronym: p.acronym || '',
      location: p.location || 'Bénin',
      logoUrl: p.logo_url,
      websiteUrl: p.website_url || '',
      description: p.description || '',
      category: p.category_label || p.type || 'Institutionnel',
      order: p.display_order,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/partners/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, acronym, location, logoUrl, websiteUrl, description, category, order } =
      req.body;
    const resUpdate = await pool.query(
      `UPDATE partners
       SET name = COALESCE($1, name),
           acronym = COALESCE($2, acronym),
           location = COALESCE($3, location),
           logo_url = COALESCE($4, logo_url),
           website_url = COALESCE($5, website_url),
           description = COALESCE($6, description),
           type = COALESCE($7, type),
           category_label = COALESCE($8, category_label),
           display_order = COALESCE($9, display_order)
       WHERE id = $10
       RETURNING *;`,
      [
        name,
        acronym,
        location,
        logoUrl,
        websiteUrl,
        description,
        category ? mapPartnerTypeEnum(category) : undefined,
        category,
        order,
        id,
      ]
    );
    if (resUpdate.rows.length === 0) {
      return res.status(404).json({ error: 'Partenaire introuvable' });
    }
    const p = resUpdate.rows[0];
    res.json({
      id: p.id,
      name: p.name,
      acronym: p.acronym || '',
      location: p.location || 'Bénin',
      logoUrl: p.logo_url,
      websiteUrl: p.website_url || '',
      description: p.description || '',
      category: p.category_label || p.type || 'Institutionnel',
      order: p.display_order,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/partners/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const delRes = await pool.query('DELETE FROM partners WHERE id = $1 RETURNING id;', [id]);
    if (delRes.rows.length === 0) {
      return res.status(404).json({ error: 'Partenaire introuvable' });
    }
    res.json({ message: 'Partenaire supprimé avec succès' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 7. Donations (Public POST promise, Admin GET list)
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

    if (!email || !String(email).includes('@')) {
      return res.status(400).json({ error: 'Adresse email valide requise.' });
    }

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

app.get('/api/donations', requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await pool.query('SELECT * FROM donations ORDER BY created_at DESC LIMIT 100;');
    res.json(result.rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 8. Contact Form (Public POST, Admin GET list)
app.post('/api/contact', async (req: Request, res: Response) => {
  try {
    const { name, email, phone, subject, message, newsletter_optin } = req.body;
    if (!name || !email || !message) {
      return res
        .status(400)
        .json({ error: 'Les champs Nom, Email et Message sont obligatoires.' });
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

app.get('/api/contact', requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 100;'
    );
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

// 10. Dynamic XML Sitemap for SEO (Public)
function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

app.get('/sitemap.xml', async (req: Request, res: Response) => {
  const host = req.get('host') || '';
  const baseUrl =
    process.env.APP_URL?.replace(/\/+$/, '') ||
    (host.includes('progenbenin.org')
      ? `https://${host}`
      : host
      ? `${req.protocol}://${host}`
      : 'https://progenbenin.org');

  const staticPaths: Array<{
    path: string;
    lastmod?: string;
    changefreq: string;
    priority: string;
  }> = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/actualites', changefreq: 'weekly', priority: '0.9' },
    { path: '/projets', changefreq: 'weekly', priority: '0.9' },
    { path: '/a-propos', changefreq: 'monthly', priority: '0.8' },
    { path: '/soutenir', changefreq: 'monthly', priority: '0.8' },
    { path: '/partenaires', changefreq: 'monthly', priority: '0.7' },
    { path: '/contacts', changefreq: 'monthly', priority: '0.7' },
  ];

  const dynamicEntries: Array<{ path: string; lastmod?: string; changefreq: string; priority: string }> = [];

  if (process.env.DATABASE_URL) {
    try {
      const [projRes, newsRes] = await Promise.all([
        pool.query('SELECT slug, updated_at, date FROM projects ORDER BY date DESC NULLS LAST;'),
        pool.query('SELECT slug, updated_at, date FROM news ORDER BY date DESC NULLS LAST;'),
      ]);

      for (const p of projRes.rows) {
        if (!p.slug) continue;
        const d = p.updated_at || p.date;
        dynamicEntries.push({
          path: `/projets/${encodeURIComponent(p.slug)}`,
          lastmod: d ? new Date(d).toISOString().slice(0, 10) : undefined,
          changefreq: 'monthly',
          priority: '0.8',
        });
      }

      for (const n of newsRes.rows) {
        if (!n.slug) continue;
        const d = n.updated_at || n.date;
        dynamicEntries.push({
          path: `/actualites/${encodeURIComponent(n.slug)}`,
          lastmod: d ? new Date(d).toISOString().slice(0, 10) : undefined,
          changefreq: 'monthly',
          priority: '0.7',
        });
      }
    } catch {
      // Fallback to static URLs if database is temporarily unreachable
    }
  }

  const urlsXml = [...staticPaths, ...dynamicEntries]
    .map((entry) => {
      const loc = escapeXml(`${baseUrl}${entry.path}`);
      const lastmodTag = 'lastmod' in entry && entry.lastmod ? `\n    <lastmod>${escapeXml(entry.lastmod)}</lastmod>` : '';
      return `  <url>\n    <loc>${loc}</loc>${lastmodTag}\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.status(200).send(xml);
});

export { app, pool };

