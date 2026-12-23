import { hashPass, checkPass, id, token, sha } from './crypto.js';
import { need, Bad } from './errors.js';
import { tx } from './db.js';

const DAY = 864e5, MAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
export const TERMS = '2026-12-nhap';
export const mail = v => { const m = String(v || '').trim().toLowerCase(); need(MAIL.test(m) && m.length <= 200, 400, 'email', 'Email chưa đúng.'); return m; };
export const strong = (v, min = 10) => { need(typeof v === 'string' && v.length >= min && v.length <= 200, 400, 'mat_khau', `Mật khẩu cần từ ${min} ký tự.`); return v; };
/* mã giả để thời gian trả lời giống nhau dù email có tồn tại hay không */
let dummy; const ghost = p => dummy ||= hashPass('khong-ton-tai', p);

export async function register(db, cfg, b) {
  const email = mail(b.email), pw = strong(b.password), name = String(b.name || '').trim().slice(0, 14);
  need(name.length >= 2, 400, 'ten', 'Tên cần từ 2 ký tự.'); need(b.terms === true, 400, 'dieu_khoan', 'Cần đồng ý điều khoản và chính sách bảo mật.');
  const pass = await hashPass(pw, cfg.pepper);
  return tx(db, () => {
    need(!db.prepare('SELECT 1 FROM accounts WHERE email=?').get(email), 409, 'trung', 'Không tạo được tài khoản với email này.');
    const a = id('nc'); db.prepare('INSERT INTO accounts (id,email,name,pass,terms_ver,created_at) VALUES (?,?,?,?,?,?)').run(a, email, name, pass, TERMS, Date.now());
    return { id: a, token: openSession(db, a) };
  });
}
export async function login(db, cfg, b) {
  const a = db.prepare('SELECT * FROM accounts WHERE email=?').get(mail(b.email)), ok = await checkPass(String(b.password || '').slice(0, 200), a?.pass || await ghost(cfg.pepper), cfg.pepper);
  need(a && ok, 401, 'sai', 'Email hoặc mật khẩu không đúng.'); need(a.status === 'active', 403, 'khoa', 'Tài khoản đang bị khóa. Liên hệ hỗ trợ.');
  return { id: a.id, token: openSession(db, a.id) };
}
function openSession(db, acc) { const t = token(), n = Date.now(); db.prepare('DELETE FROM sessions WHERE expires_at<?').run(n); db.prepare('INSERT INTO sessions VALUES (?,?,?,?)').run(sha(t), acc, n, n + 30 * DAY); return t; }
export function player(db, t) {
  const a = t && db.prepare('SELECT a.* FROM sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=? AND s.expires_at>?').get(sha(t), Date.now());
  need(a, 401, 'dang_nhap', 'Cần đăng nhập.'); need(a.status === 'active', 403, 'khoa', 'Tài khoản đang bị khóa. Liên hệ hỗ trợ.'); return a;
}
export const logout = (db, t) => db.prepare('DELETE FROM sessions WHERE token_hash=?').run(sha(t || ''));
export async function changePass(db, cfg, a, b) {
  need(await checkPass(String(b.old || ''), a.pass, cfg.pepper), 401, 'sai', 'Mật khẩu cũ không đúng.'); const h = await hashPass(strong(b.password), cfg.pepper);
  tx(db, () => { db.prepare('UPDATE accounts SET pass=? WHERE id=?').run(h, a.id); db.prepare('DELETE FROM sessions WHERE account_id=?').run(a.id); }); return { token: openSession(db, a.id) };
}

/* ---- Quyền với dữ liệu cá nhân: xem, tải về, xóa ---- */
export function exportMe(db, a) {
  const all = q => db.prepare(q).all(a.id);
  return { tai_khoan: { id: a.id, email: a.email, ten: a.name, tao_luc: a.created_at, dieu_khoan: a.terms_ver }, vi: all('SELECT cur,balance FROM wallets WHERE account_id=?'), so_cai: all('SELECT cur,delta,after,reason,at FROM ledger WHERE account_id=? ORDER BY id'), vat_pham: all('SELECT id,slot,tier,rar,source,created_at,removed_at FROM items WHERE account_id=?'), don_hang: all('SELECT id,sku,amount,provider,status,created_at FROM orders WHERE account_id=?'), quyen_so_huu: all('SELECT sku,source,granted_at,expires_at,revoked_at FROM entitlements WHERE account_id=?'), ban_luu: all('SELECT slot,rev,at,data FROM saves WHERE account_id=?') };
}
export async function deleteMe(db, cfg, a, b) {
  need(await checkPass(String(b.password || ''), a.pass, cfg.pepper), 401, 'sai', 'Mật khẩu không đúng.');
  tx(db, () => { /* xóa thông tin nhận dạng và bản lưu; sổ cái, đơn hàng giữ lại không còn gắn tên */
    db.prepare("UPDATE accounts SET email=NULL,name='Đã xóa',pass='x',status='deleted' WHERE id=?").run(a.id); db.prepare('DELETE FROM sessions WHERE account_id=?').run(a.id); db.prepare('DELETE FROM saves WHERE account_id=?').run(a.id);
  }); return { ok: true };
}
export { Bad };
