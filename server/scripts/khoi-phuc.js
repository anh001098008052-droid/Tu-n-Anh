/* Khôi phục: tắt máy chủ trước, rồi node scripts/khoi-phuc.js <tệp .db> --dong-y. Dữ liệu hiện tại được đổi tên, không bị xóa. */
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { loadConfig } from '../src/config.js';
import { sha } from '../src/crypto.js';
import { openDb } from '../src/db.js';
import { reconcile } from '../src/economy.js';
import { auditCheck } from '../src/admin.js';
const cfg = loadConfig(), f = process.argv[2], stop = m => { console.error(m); process.exit(1); };
if (!f || !fs.existsSync(f)) stop('Cần đường dẫn tệp sao lưu.'); if (!process.argv.includes('--dong-y')) stop('Thêm --dong-y để xác nhận.');
if (!fs.existsSync(f + '.sha256') || fs.readFileSync(f + '.sha256', 'utf8').trim() !== sha(fs.readFileSync(f))) stop('Tệp sao lưu không khớp mã băm. Dừng.');
const t = new DatabaseSync(f, { readOnly: true }); if (t.prepare('PRAGMA integrity_check').get().integrity_check !== 'ok') stop('Tệp sao lưu hỏng.'); t.close();
if (fs.existsSync(cfg.db)) { const o = `${cfg.db}.truoc-khoi-phuc-${Date.now()}`; try { const d = new DatabaseSync(cfg.db); d.exec('PRAGMA wal_checkpoint(TRUNCATE); PRAGMA locking_mode=EXCLUSIVE; BEGIN EXCLUSIVE; COMMIT;'); d.close(); } catch { stop('Cơ sở dữ liệu đang được dùng. Tắt máy chủ trước.'); } fs.renameSync(cfg.db, o); for (const x of ['-wal', '-shm']) if (fs.existsSync(cfg.db + x)) fs.renameSync(cfg.db + x, o + x); console.log('Dữ liệu cũ giữ tại', o); }
fs.copyFileSync(f, cfg.db); const db = openDb(cfg.db), L = reconcile(db), a = auditCheck(db); db.close(); console.log(`Đã khôi phục. Sổ cái lệch: ${L.length}. Nhật ký: ${a.ok ? 'nguyên vẹn, ' + a.n + ' dòng' : 'đứt ở dòng ' + a.at}`);
