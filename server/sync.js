import { emptyDoc, mergeDocs, sanitizeDoc } from '../src/lib/doc.js';
import { withTransaction } from './db.js';

const MAX_PROGRAMS = 50;
const PROGRAM_ID = /^[A-Za-z0-9_-]{1,80}$/;

/**
 * Cihazdan gelen değişiklikleri hesaptaki kayıtla birleştirir ve sonucu döner.
 * Hiçbir zaman üzerine yazmaz; aynı istek tekrar gelse de sonuç değişmez.
 */
export function syncUser(userId, body) {
  const incoming = Object.entries(body?.docs ?? {})
    .filter(([id]) => PROGRAM_ID.test(id))
    .slice(0, MAX_PROGRAMS)
    .sort(([a], [b]) => (a < b ? -1 : 1));
  const pref = body?.program;

  return withTransaction(async (db) => {
    for (const [programId, raw] of incoming) {
      const doc = sanitizeDoc(raw);
      // Satırı oluşturup kilitle: eşzamanlı iki cihaz sırayla birleşsin
      await db.query(
        `insert into program_doc (user_id, program_id, doc) values ($1, $2, $3)
         on conflict do nothing`,
        [userId, programId, emptyDoc()],
      );
      const { rows } = await db.query(
        'select doc from program_doc where user_id = $1 and program_id = $2 for update',
        [userId, programId],
      );
      await db.query(
        `update program_doc set doc = $3, updated_at = current_timestamp
         where user_id = $1 and program_id = $2`,
        [userId, programId, mergeDocs(sanitizeDoc(rows[0].doc), doc)],
      );
    }

    if (pref && PROGRAM_ID.test(pref.id) && Number.isSafeInteger(pref.t) && pref.t >= 0) {
      await db.query(
        `insert into user_program (user_id, program_id, t) values ($1, $2, $3)
         on conflict (user_id) do update set program_id = excluded.program_id, t = excluded.t
         where excluded.t > user_program.t`,
        [userId, pref.id, pref.t],
      );
    }

    const docs = await db.query('select program_id, doc from program_doc where user_id = $1', [userId]);
    const program = await db.query('select program_id, t from user_program where user_id = $1', [userId]);
    return {
      docs: Object.fromEntries(docs.rows.map((r) => [r.program_id, sanitizeDoc(r.doc)])),
      program: program.rows[0] ? { id: program.rows[0].program_id, t: Number(program.rows[0].t) } : null,
    };
  });
}
