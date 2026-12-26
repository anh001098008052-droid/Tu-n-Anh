/* Tạo tài khoản chủ dự án, chạy đúng một lần trên máy chủ. Mật khẩu nhập từ bàn phím, không hiện và không lưu ở đâu khác.
   Thêm --dat-lai-ma để gắn lại ứng dụng tạo mã khi mất điện thoại. */
import readline from 'node:readline';
import { loadConfig } from '../src/config.js';
import { openDb, tx } from '../src/db.js';
import { createStaff, audit } from '../src/admin.js';
const cfg = loadConfig(), db = openDb(cfg.db), rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: process.stdin.isTTY });
const lines = rl[Symbol.asyncIterator](), ask = async (q, hide) => { if (hide && process.stdin.isTTY) { process.stdout.write(q); rl._writeToOutput = () => { }; } else process.stdout.write(q); const v = (await lines.next()).value ?? ''; if (hide && process.stdin.isTTY) { rl._writeToOutput = s => process.stdout.write(s); process.stdout.write('\n'); } return v.trim(); };
try {
  const cur = db.prepare("SELECT * FROM staff WHERE role='owner'").get();
  if (process.argv.includes('--dat-lai-ma')) {
    if (!cur) throw new Error('Chưa có chủ dự án.'); if (await ask('Gõ email chủ dự án để xác nhận: ') !== cur.email) throw new Error('Email không khớp.');
    tx(db, () => { db.prepare('UPDATE staff SET totp_on=0,totp_enc=NULL,totp_step=0 WHERE id=?').run(cur.id); db.prepare('DELETE FROM staff_sessions WHERE staff_id=?').run(cur.id); audit(db, { id: 'he_thong', name: 'Dòng lệnh máy chủ', role: 'owner' }, 'chu.dat_lai_ma', cur.id); }); console.log('Đã đặt lại. Lần đăng nhập tới sẽ hiện mã mới để quét.');
  } else {
    if (cur) throw new Error('Đã có chủ dự án. Hệ thống chỉ cho phép một người.');
    const email = await ask('Email: '), name = await ask('Tên hiển thị: '), password = await ask('Mật khẩu (từ 12 ký tự): ', 1); if (await ask('Nhập lại mật khẩu: ', 1) !== password) throw new Error('Hai lần nhập không giống nhau.');
    await createStaff(db, cfg, { email, name, role: 'owner', password }); console.log('Đã tạo. Mở /admin/ để đăng nhập và gắn ứng dụng tạo mã.');
  }
} catch (e) { console.error(e.message); process.exitCode = 1; } finally { rl.close(); db.close(); }
