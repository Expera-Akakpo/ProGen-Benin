import type { IncomingMessage, ServerResponse } from 'node:http';
import { app, ensureDatabaseSchema } from '../server';

export const config = {
  api: {
    bodyParser: false,
  },
};

let schemaReadyPromise: Promise<void> | null = null;

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (!schemaReadyPromise) {
    schemaReadyPromise = ensureDatabaseSchema().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  await schemaReadyPromise;
  return app(req as any, res as any);
}
