/* Kiểm sổ cái và chuỗi nhật ký. Ghi lại giá trị cuối ở nơi khác để phát hiện cả trường hợp cắt đuôi nhật ký. */
import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { reconcile } from '../src/economy.js';
import { auditCheck } from '../src/admin.js';
const db = openDb(loadConfig().db), a = auditCheck(db), L = reconcile(db); db.close(); console.log(JSON.stringify({ nhat_ky: a, so_cai_lech: L }, null, 2)); process.exitCode = a.ok && !L.length ? 0 : 1;
