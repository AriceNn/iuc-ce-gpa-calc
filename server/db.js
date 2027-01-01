import { attachDatabasePool } from '@vercel/functions';
import pg from 'pg';
import { SCHEMA } from './schema.js';

const connectionString = () => process.env.DATABASE_URL || process.env.POSTGRES_URL;

/** Veritabanı ya da gizli anahtar tanımlı değilse uygulama yalnızca cihazda çalışır. */
export const isServerConfigured = () =>
  Boolean(connectionString() && process.env.BETTER_AUTH_SECRET);

let pool;
export function getPool() {
  if (!pool) {
    pool = new pg.Pool({
      connectionString: connectionString(),
      max: 5,
      idleTimeoutMillis: 5000,
      // Uykudaki veritabanının uyanmasına yetecek süre
      connectionTimeoutMillis: 10000,
    });
    // Veritabanı uykuya geçince bağlantılar kopar; dinleyici olmazsa Node süreci düşer
    const logError = (err) => console.error('Veritabanı bağlantısı koptu:', err.message);
    pool.on('error', logError);
    pool.on('connect', (client) => client.on('error', logError));
    attachDatabasePool(pool);
  }
  return pool;
}

let ready;
/** Tabloları ilk istekte oluşturur; ayrı bir kurulum adımı gerekmez. */
export function ensureSchema() {
  ready ??= createSchema().catch((err) => {
    ready = undefined; // sonraki istekte yeniden dene
    throw err;
  });
  return ready;
}

async function createSchema() {
  const db = getPool();
  const { rows } = await db.query(`select to_regclass('program_doc') is not null as exists`);
  if (rows[0].exists) return;
  await withTransaction(async (client) => {
    // Aynı anda açılan iki fonksiyon tabloları birlikte oluşturmaya kalkmasın
    await client.query('select pg_advisory_xact_lock(727001)');
    await client.query(SCHEMA);
  });
}

export async function withTransaction(run) {
  const client = await getPool().connect();
  try {
    await client.query('begin');
    const result = await run(client);
    await client.query('commit');
    client.release();
    return result;
  } catch (err) {
    await client.query('rollback').catch(() => {});
    client.release(err);
    throw err;
  }
}
