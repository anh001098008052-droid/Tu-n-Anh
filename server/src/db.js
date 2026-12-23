import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './config.js';

export function openDb(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000;');
  migrate(db);
  return db;
}

/* chạy lần lượt các tệp db/NNN_*.sql chưa áp dụng, mỗi tệp trong một giao dịch */
export function migrate(db) {
  db.exec('CREATE TABLE IF NOT EXISTS schema_version (n INTEGER PRIMARY KEY, file TEXT NOT NULL, at INTEGER NOT NULL)');
  const done = new Set(db.prepare('SELECT n FROM schema_version').all().map(r => r.n));
  for (const f of fs.readdirSync(path.join(ROOT, 'db')).filter(f => /^\d{3}_.*\.sql$/.test(f)).sort()) {
    const n = +f.slice(0, 3); if (done.has(n)) continue;
    tx(db, () => { db.exec(fs.readFileSync(path.join(ROOT, 'db', f), 'utf8')); db.prepare('INSERT INTO schema_version VALUES (?,?,?)').run(n, f, Date.now()); });
  }
}

/* mọi thay đổi tiền tệ, vật phẩm đi qua đây: lỗi giữa chừng thì hoàn tác hết */
export function tx(db, fn) {
  if (db.isTransaction) return fn();
  db.exec('BEGIN IMMEDIATE');
  try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; }
}
