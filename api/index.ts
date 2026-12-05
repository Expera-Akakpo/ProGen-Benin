import { app, ensureDatabaseSchema } from './_serverApp.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

let schemaReadyPromise: Promise<void> | null = null;

export default async function handler(req: any, res: any) {
  try {
    const url = req?.url || '';

    // Si Vercel a déjà pré-parsé req.body sur une route JSON, éviter que express.json() n'attende le flux
    if (!url.startsWith('/api/upload') && req?.body !== undefined && req?._body === undefined) {
      req._body = true;
    }

    if (!schemaReadyPromise) {
      schemaReadyPromise = ensureDatabaseSchema().catch((err) => {
        schemaReadyPromise = null;
        throw err;
      });
    }
    await schemaReadyPromise;

    return app(req, res);
  } catch (err: any) {
    console.error('[ProGen Bénin] Vercel handler error:', err);
    if (res && !res.headersSent) {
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
