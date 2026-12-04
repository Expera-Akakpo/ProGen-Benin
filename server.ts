import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { app, ensureDatabaseSchema } from './serverApp';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  await ensureDatabaseSchema();

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[ProGen Bénin] Server running at http://0.0.0.0:${PORT} (Neon DB connected)`);
  });
}

export { app, ensureDatabaseSchema };

if (!process.env.VERCEL) {
  startServer();
}
