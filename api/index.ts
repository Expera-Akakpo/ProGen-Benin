import type { IncomingMessage, ServerResponse } from 'node:http';
import { app, ensureDatabaseSchema } from '../serverApp';

export const config = {
  api: {
    bodyParser: false,
  },
};

let schemaReadyPromise: Promise<void> | null = null;

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    const url = req.url || '';
    const reqAny = req as any;

    // Si Vercel a déjà pré-parsé req.body sur une route JSON, éviter que express.json() n'attende le flux
    if (!url.startsWith('/api/upload') && reqAny.body !== undefined && reqAny._body === undefined) {
      reqAny._body = true;
    }

    if (!schemaReadyPromise) {
      schemaReadyPromise = ensureDatabaseSchema().catch((err) => {
        schemaReadyPromise = null;
        throw err;
      });
    }
    await schemaReadyPromise;

    return app(reqAny, res as any);
  } catch (err: any) {
    console.error('[ProGen Bénin] Vercel handler error:', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(
        JSON.stringify({
          error: err?.message || 'Erreur interne du serveur API.',
        })
      );
    }
  }
}
