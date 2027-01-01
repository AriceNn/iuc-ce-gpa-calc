import { ensureSchema, getPool, isServerConfigured } from './db.js';

const HOUR = 60 * 60 * 1000;

/**
 * Her gün süresi geçmiş kayıtları siler. Uzun tatillerde kimse girmese bile
 * veritabanı her gün sorgu aldığı için hareketsiz sayılmaz.
 */
export async function runMaintenance(now = Date.now()) {
  if (!isServerConfigured()) return { skipped: true };
  await ensureSchema();
  const db = getPool();
  const expired = new Date(now);
  const sessions = await db.query('delete from "session" where "expiresAt" < $1', [expired]);
  const verifications = await db.query('delete from "verification" where "expiresAt" < $1', [expired]);
  const limits = await db.query('delete from "rateLimit" where "lastRequest" < $1', [now - HOUR]);
  return { sessions: sessions.rowCount, verifications: verifications.rowCount, limits: limits.rowCount };
}
