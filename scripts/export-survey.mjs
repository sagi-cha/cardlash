import { resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dataDir = process.env.DATA_DIR ?? resolve(process.cwd(), 'data');
const db = new DatabaseSync(resolve(dataDir, 'cardlash.db'));

const rows = db
  .prepare(
    `SELECT s.user_id AS userId, u.name AS name, u.email AS email,
            s.completed_at AS completedAt, s.skipped AS skipped,
            s.q1, s.q2, s.q3, s.q4, s.q5, s.q6, s.q7, s.q8, s.q9
     FROM user_survey s
     JOIN user u ON u.id = s.user_id
     ORDER BY s.completed_at DESC`,
  )
  .all();

console.log(JSON.stringify(rows, null, 2));
db.close();
