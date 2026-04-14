import { randomUUID } from 'crypto';

let db = null;

async function getDb() {
  if (db) return db;

  if (process.env.DATABASE_URL) {
    // Production: use pg.Pool
    const { default: pg } = await import('pg');
    const { Pool } = pg;

    let connStr = process.env.DATABASE_URL;
    // Strip sslmode param so we can pass ssl option manually
    connStr = connStr.replace(/[?&]sslmode=[^&]*/g, '').replace(/\?$/, '').replace(/&$/, '');

    const pool = new Pool({
      connectionString: connStr,
      ssl: { rejectUnauthorized: false }
    });

    db = {
      query: (text, params) => pool.query(text, params),
      end: () => pool.end()
    };
  } else {
    // Local dev: use PGlite
    const { PGlite } = await import('@electric-sql/pglite');
    const client = new PGlite('/tmp/pglite-data');

    db = {
      query: async (text, params) => {
        const result = await client.query(text, params);
        return { rows: result.rows };
      },
      end: async () => {}
    };
  }

  return db;
}

export async function query(text, params) {
  const instance = await getDb();
  return instance.query(text, params);
}

export async function initDB() {
  console.log('[db] Initialising database schema…');

  await query(`
    CREATE TABLE IF NOT EXISTS holdings (
      id TEXT PRIMARY KEY,
      symbol TEXT NOT NULL,
      name TEXT NOT NULL,
      industry TEXT NOT NULL,
      qty INTEGER NOT NULL,
      avg_buy_price NUMERIC NOT NULL,
      ltp NUMERIC NOT NULL,
      current_value NUMERIC NOT NULL,
      pnl NUMERIC NOT NULL,
      pnl_percent NUMERIC NOT NULL,
      pe NUMERIC,
      pb NUMERIC,
      valuation_status TEXT DEFAULT 'FAIRLY_VALUED',
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS sync_history (
      id TEXT PRIMARY KEY,
      synced_at TIMESTAMP DEFAULT NOW(),
      holdings_count INTEGER,
      status TEXT
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS analysis_results (
      id TEXT PRIMARY KEY,
      holding_id TEXT NOT NULL,
      symbol TEXT NOT NULL,
      name TEXT NOT NULL,
      industry TEXT NOT NULL,
      pe NUMERIC,
      pb NUMERIC,
      industry_pe_min NUMERIC,
      industry_pe_max NUMERIC,
      industry_pb_min NUMERIC,
      industry_pb_max NUMERIC,
      pe_status TEXT,
      pb_status TEXT,
      overall_status TEXT,
      analysed_at TIMESTAMP DEFAULT NOW()
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS alerts (
      id TEXT PRIMARY KEY,
      symbol TEXT NOT NULL,
      name TEXT NOT NULL,
      alert_type TEXT NOT NULL,
      reason TEXT NOT NULL,
      suggested_action TEXT NOT NULL,
      severity TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  console.log('[db] Schema ready.');
}
