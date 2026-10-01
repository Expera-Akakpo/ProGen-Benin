import pg from 'pg';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const connectionString =
  process.env.DATABASE_URL ||
  'postgresql://neondb_owner:npg_Z9A5WXdDqBVc@ep-little-block-b5morq05-pooler.c-7.us-east-2.aws.neon.tech/neondb?sslmode=require';

const pool = new pg.Pool({
  connectionString,
  ssl: {
    rejectUnauthorized: false,
  },
});

async function main() {
  console.log('Connecting to Neon PostgreSQL...');
  const client = await pool.connect();
  try {
    const res = await client.query('SELECT NOW() as current_time, version() as pg_version');
    console.log('Connected successfully!');
    console.log('PostgreSQL Time:', res.rows[0].current_time);
    console.log('Version:', res.rows[0].pg_version);

    // Read schema.sql
    const schemaPath = path.resolve(__dirname, '../schema.sql');
    if (fs.existsSync(schemaPath)) {
      console.log('Applying schema.sql to Neon database...');
      const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
      await client.query(schemaSql);
      console.log('schema.sql executed successfully!');

      // Check tables
      const tablesRes = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        ORDER BY table_name;
      `);
      console.log('Created tables:', tablesRes.rows.map((r) => r.table_name).join(', '));
    } else {
      console.warn('schema.sql not found at', schemaPath);
    }
  } catch (err) {
    console.error('Database migration error:', err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

main();
