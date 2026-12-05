import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { app, ensureDatabaseSchema } from './api/_serverApp.js';

dotenv.config();

function resolvePort(): number {
  const portFlagIndex = process.argv.indexOf('--port');
  if (portFlagIndex !== -1 && process.argv[portFlagIndex + 1]) {
    const cliPort = Number(process.argv[portFlagIndex + 1]);
    if (Number.isInteger(cliPort) && cliPort > 0) {
      return cliPort;
    }
  }
  return Number(process.env.PORT) || 3000;
}

const PORT = resolvePort();
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  // Run database schema check in the background so port 3000 binds immediately
  void ensureDatabaseSchema().catch((err) => {
    console.error('[ProGen Bénin] Background schema check error:', err);
  });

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

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[ProGen Bénin] Server running at http://0.0.0.0:${PORT}`);
  });

  server.on('error', (err) => {
    console.error(`[ProGen Bénin] Server listen error on port ${PORT}:`, err);
    process.exit(1);
  });
}

export { app, ensureDatabaseSchema };

if (!process.env.VERCEL) {
  startServer();
}
