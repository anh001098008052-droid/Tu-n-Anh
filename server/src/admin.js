/* Quản trị: đăng nhập hai bước, 5 vai trò, mọi thay đổi đều ghi nhật ký trong cùng giao dịch với thay đổi đó. */
import { tx } from './db.js';
import { hashPass, checkPass, id, token, sha, seal, unseal, newTotp, totpCheck, same } from './crypto.js';
import { need } from './errors.js';
import { mail, strong } from './auth.js';
import * as eco from './economy.js';
import * as shop from './shop.js';

export const ROLES = { owner: 'Chủ dự án', admin: 'Quản trị viên', gm: 'Game Master', support: 'Hỗ trợ khách hàng', readonly: 'Chỉ xem' };
/* quyền → vai trò được phép */
const CAN = {
  read: ['owner', 'admin', 'gm', 'support', 'readonly'],
  email: ['owner', 'admin', 'support'],            // xem email đầy đủ của người chơi
  lock: ['owner', 'admin', 'gm'],
  item: ['owner', 'admin', 'gm'],
  money: ['owner', 'admin', 'gm'],                 // gm có hạn mức, xem GM_MAX
  session: ['owner', 'admin', 'support'],          // buộc đăng xuất
  order: ['owner', 'admin', 'support', 'readonly'],
  refund: ['owner', 'admin'],
  product: ['owner', 'admin'],
  audit: ['owner', 'admin', 'readonly'],
  staff: ['owner'],                                // chỉ chủ dự án quản lý nhân sự
};
const GM_MAX = { vang: 1e6, ngoc: 200, da: 500, tinh: 100 }, GM_RAR = 4;
export const perms = role => Object.keys(CAN).filter(k => CAN[k].includes(role));
export const allow = (s, p) => need(CAN[p]?.includes(s.role), 403, 'quyen', `Vai trò ${ROLES[s.role]} không có quyền này.`);
const why = r => { const s = String(r || '').trim(); need(s.length >= 5 && s.length <= 300, 400, 'ly_do', 'Cần ghi lý do từ 5 ký tự.'); return s; };

/* ---- Nhật ký nối chuỗi băm ---- */
const line = r => sha([r.prev, r.at, r.actor_id, r.actor, r.role, r.action, r.target ?? '', r.reason ?? '', r.detail ?? ''].join('\u001f'));
export function audit(db, s, action, target = null, reason = null, detail = null) {
  const r = { prev: db.prepare('SELECT hash FROM audit ORDER BY id DESC LIMIT 1').get()?.hash || '0'.repeat(64), at: Date.now(), actor_id: s.id, actor: s.name, role: s.role, action, target, reason, detail: detail && JSON.stringify(detail) }; r.hash = line(r);
  db.prepare('INSERT INTO audit (at,actor_id,actor,role,action,target,reason,detail,prev,hash) VALUES (?,?,?,?,?,?,?,?,?,?)').run(r.at, r.actor_id, r.actor, r.role, r.action, r.target, r.reason, r.detail, r.prev, r.hash);
}
export function auditCheck(db) { let prev = '0'.repeat(64), n = 0; for (const r of db.prepare('SELECT * FROM audit ORDER BY id').all()) { if (r.prev !== prev || r.hash !== line(r)) return { ok: false, at: r.id }; prev = r.hash; n++; } return { ok: true, n, last: prev }; }

/* ---- Đăng nhập: mật khẩu, rồi mã 6 số ---- */
export async function createStaff(db, cfg, { email, name, role, password }, by) {
  need(ROLES[role], 400, 'vai_tro', 'Vai trò không có.'); const m = mail(email), n = String(name || '').trim().slice(0, 40); need(n.length >= 2, 400, 'ten', 'Tên cần từ 2 ký tự.');
  const pass = await hashPass(strong(password, 12), cfg.pepper), i = id('ns');
  return tx(db, () => { need(!db.prepare('SELECT 1 FROM staff WHERE email=?').get(m), 409, 'trung', 'Email này đã có trong danh sách nhân sự.'); need(role !== 'owner' || !by && !db.prepare("SELECT 1 FROM staff WHERE role='owner'").get(), 403, 'chu', 'Hệ thống chỉ có một chủ dự án.');
    db.prepare('INSERT INTO staff (id,email,name,role,pass,created_at) VALUES (?,?,?,?,?,?)').run(i, m, n, role, pass, Date.now()); audit(db, by || { id: 'he_thong', name: 'Dòng lệnh máy chủ', role: 'owner' }, 'nhan_su.tao', i, null, { role, name: n }); return i; });
}
/* bước 1: vé tạm 5 phút, giữ trong bộ nhớ, chưa có quyền gì */
export async function staffLogin1(db, cfg, tickets, b) {
  const m = mail(b.email), s = db.prepare('SELECT * FROM staff WHERE email=?').get(m), ok = await checkPass(String(b.password || '').slice(0, 200), s?.pass || await (globalThis.__ghostS ||= hashPass('khong-ton-tai', cfg.pepper)), cfg.pepper);
  need(s && ok && s.status === 'active', 401, 'sai', 'Email hoặc mật khẩu không đúng.');
  for (const [k, v] of tickets) if (v.exp < Date.now()) tickets.delete(k); const t = token(), v = { id: s.id, exp: Date.now() + 3e5, tries: 0 }; tickets.set(sha(t), v);
  if (s.totp_on) return { ticket: t, setup: false }; v.secret = newTotp(); /* lần đầu: bắt buộc gắn ứng dụng tạo mã trước khi vào */
  return { ticket: t, setup: true, secret: v.secret, uri: `otpauth://totp/${encodeURIComponent('ThatTinh:' + m)}?secret=${v.secret}&issuer=ThatTinh` };
}
export function staffLogin2(db, cfg, tickets, b, ttl = 8 * 36e5) {
  const k = sha(String(b.ticket || '')), v = tickets.get(k); need(v && v.exp > Date.now(), 401, 've', 'Phiên đăng nhập đã hết hạn. Nhập lại mật khẩu.');
  if (++v.tries > 5) { tickets.delete(k); need(0, 429, 'qua_lan', 'Nhập sai quá nhiều lần. Đăng nhập lại từ đầu.'); }
  return tx(db, () => { const s = db.prepare('SELECT * FROM staff WHERE id=?').get(v.id); need(s.status === 'active', 403, 'khoa', 'Tài khoản đã bị tắt.'); need(!v.secret || !s.totp_on, 409, 've', 'Tài khoản đã gắn mã ở nơi khác. Đăng nhập lại.');
    const step = totpCheck(v.secret || unseal(cfg.encKey, s.totp_enc), b.code, s.totp_step); need(step, 401, 'ma', 'Mã 6 số không đúng hoặc đã dùng.'); tickets.delete(k);
    db.prepare('UPDATE staff SET totp_step=?, totp_on=1, totp_enc=COALESCE(?,totp_enc) WHERE id=?').run(step, v.secret ? seal(cfg.encKey, v.secret) : null, s.id);
    const t = token(), csrf = token(), n = Date.now(); db.prepare('DELETE FROM staff_sessions WHERE expires_at<?').run(n); db.prepare('INSERT INTO staff_sessions VALUES (?,?,?,?,?)').run(sha(t), s.id, csrf, n, n + ttl); audit(db, s, v.secret ? 'dang_nhap.gan_ma' : 'dang_nhap'); return { token: t, csrf, staff: pub(s) }; });
}
const pub = s => ({ id: s.id, name: s.name, role: s.role, roleName: ROLES[s.role], perms: perms(s.role) });
export function staffOf(db, t, csrf, write) {
  const s = t && db.prepare('SELECT s.*, x.csrf FROM staff_sessions x JOIN staff s ON s.id=x.staff_id WHERE x.token_hash=? AND x.expires_at>?').get(sha(t), Date.now());
  need(s && s.status === 'active' && s.totp_on, 401, 'dang_nhap', 'Cần đăng nhập quản trị.'); if (write) need(same(s.csrf, csrf || ''), 403, 'csrf', 'Yêu cầu không hợp lệ. Tải lại trang.'); return s;
}
export const staffLogout = (db, t) => db.prepare('DELETE FROM staff_sessions WHERE token_hash=?').run(sha(t || ''));
export const me = s => ({ ...pub(s), csrf: s.csrf });

/* ---- Xem ---- */
const mask = e => e && e.replace(/^(.).*(@.*)$/, '$1•••$2');
export function overview(db) {
  const n = q => Object.values(db.prepare(q).get())[0], d = Date.now() - 864e5;
  return { nguoi_choi: n("SELECT COUNT(*) FROM accounts WHERE status<>'deleted'"), dang_khoa: n("SELECT COUNT(*) FROM accounts WHERE status='locked'"), moi_24h: db.prepare('SELECT COUNT(*) c FROM accounts WHERE created_at>?').get(d).c, don_sandbox: n("SELECT COUNT(*) FROM orders WHERE status='fulfilled'"), cuong_hoa_24h: db.prepare('SELECT COUNT(*) c FROM enhance_log WHERE at>?').get(d).c, lech_so_cai: eco.reconcile(db).length, nhat_ky: auditCheck(db).ok };
}
export function findPlayers(db, s, q) {
  const t = String(q || '').trim(), full = CAN.email.includes(s.role), like = `%${t.replace(/[%_\\]/g, m => '\\' + m)}%`;
  return db.prepare(`SELECT id,email,name,status,created_at FROM accounts WHERE (?='' OR id=? OR name LIKE ? ESCAPE '\\' ${full ? 'OR email=lower(?)' : 'OR 0=length(?)'}) ORDER BY created_at DESC LIMIT 50`).all(t, t, like, full ? t : 'x').map(r => ({ ...r, email: full ? r.email : mask(r.email) }));
}
const acc = (db, i) => need(db.prepare('SELECT * FROM accounts WHERE id=?').get(String(i || '')), 404, 'nguoi_choi', 'Không có người chơi này.');
export function playerView(db, s, i) { const a = acc(db, i); return { id: a.id, email: CAN.email.includes(s.role) ? a.email : mask(a.email), name: a.name, status: a.status, lock_reason: a.lock_reason, created_at: a.created_at, wallet: eco.wallet(db, a.id), items: eco.items(db, a.id), slots: eco.slots(db, a.id), owned: shop.owned(db, a.id), ledger: db.prepare('SELECT id,cur,delta,after,reason,ref,actor,at FROM ledger WHERE account_id=? ORDER BY id DESC LIMIT 50').all(a.id), orders: db.prepare('SELECT * FROM orders WHERE account_id=? ORDER BY created_at DESC LIMIT 30').all(a.id) }; }
export const auditList = (db, before) => db.prepare('SELECT * FROM audit WHERE id<? ORDER BY id DESC LIMIT 100').all(Number.isSafeInteger(before) && before > 0 ? before : Number.MAX_SAFE_INTEGER);
export const orderList = db => db.prepare('SELECT o.*, a.name, p.name AS ten FROM orders o JOIN accounts a ON a.id=o.account_id JOIN products p ON p.sku=o.sku ORDER BY o.created_at DESC LIMIT 100').all();
export const staffList = db => db.prepare('SELECT id,email,name,role,status,totp_on,created_at FROM staff ORDER BY created_at').all().map(r => ({ ...r, roleName: ROLES[r.role] }));

/* ---- Thay đổi ---- mỗi hàm: kiểm quyền, đòi lý do, sửa và ghi nhật ký trong một giao dịch */
export const ACTS = {
  lock(db, s, b) { allow(s, 'lock'); const r = why(b.reason); return tx(db, () => { const a = acc(db, b.id); need(a.status === 'active', 409, 'tt', 'Tài khoản không ở trạng thái hoạt động.'); db.prepare("UPDATE accounts SET status='locked', lock_reason=? WHERE id=?").run(r, a.id); db.prepare('DELETE FROM sessions WHERE account_id=?').run(a.id); audit(db, s, 'nguoi_choi.khoa', a.id, r); }); },
  unlock(db, s, b) { allow(s, 'lock'); const r = why(b.reason); return tx(db, () => { const a = acc(db, b.id); need(a.status === 'locked', 409, 'tt', 'Tài khoản không bị khóa.'); db.prepare("UPDATE accounts SET status='active', lock_reason=NULL WHERE id=?").run(a.id); audit(db, s, 'nguoi_choi.mo_khoa', a.id, r); }); },
  kick(db, s, b) { allow(s, 'session'); const r = why(b.reason); return tx(db, () => { const a = acc(db, b.id), n = db.prepare('DELETE FROM sessions WHERE account_id=?').run(a.id).changes; audit(db, s, 'nguoi_choi.dang_xuat', a.id, r, { phien: Number(n) }); }); },
  money(db, s, b) { allow(s, 'money'); const r = why(b.reason), d = +b.delta; if (s.role === 'gm') need(Math.abs(d) <= (GM_MAX[b.cur] || 0), 403, 'han_muc', `Game Master chỉ được thay đổi tối đa ${(GM_MAX[b.cur] || 0).toLocaleString('vi')} mỗi lần.`); return tx(db, () => { const a = acc(db, b.id), after = eco.move(db, a.id, b.cur, d, 'quan_tri', r.slice(0, 80), s.id); audit(db, s, 'vi.dieu_chinh', a.id, r, { cur: b.cur, truoc: after - d, sau: after }); return { after }; }); },
  item(db, s, b) { allow(s, 'item'); const r = why(b.reason); if (s.role === 'gm') need(+b.rar <= GM_RAR, 403, 'han_muc', 'Game Master chỉ tặng được đồ tới phẩm chất Huyền Thoại.'); return tx(db, () => { const a = acc(db, b.id), i = eco.giveItem(db, a.id, { slot: b.slot, tier: +b.tier, rar: +b.rar }, 'quan_tri'); audit(db, s, 'vat_pham.tang', a.id, r, { i, slot: b.slot, tier: +b.tier, rar: +b.rar }); return { item: i }; }); },
  takeItem(db, s, b) { allow(s, 'item'); const r = why(b.reason); return tx(db, () => { const it = need(db.prepare('SELECT * FROM items WHERE id=? AND removed_at IS NULL').get(String(b.item || '')), 404, 'vat_pham', 'Không có món này.'); if (s.role === 'gm') need(it.rar <= GM_RAR, 403, 'han_muc', 'Game Master không thu hồi được đồ trên Huyền Thoại.'); db.prepare('UPDATE items SET removed_at=?, removed_why=? WHERE id=?').run(Date.now(), r, it.id); db.prepare('UPDATE slots SET item_id=NULL WHERE item_id=?').run(it.id); audit(db, s, 'vat_pham.thu_hoi', it.account_id, r, { i: it.id, slot: it.slot, tier: it.tier, rar: it.rar }); }); },
  refund(db, s, b) { allow(s, 'refund'); const r = why(b.reason); return tx(db, () => { const o = shop.refund(db, String(b.order || '')); audit(db, s, 'don.hoan', o.account_id, r, { don: o.id, sku: o.sku, amount: o.amount }); }); },
  product(db, s, b) { allow(s, 'product'); const r = why(b.reason); return tx(db, () => { const p = need(db.prepare('SELECT * FROM products WHERE sku=?').get(String(b.sku || '')), 404, 'san_pham', 'Không có sản phẩm này.'), price = +b.price; need(Number.isSafeInteger(price) && price >= 1000 && price <= 1e7, 400, 'gia', 'Giá từ 1.000 đến 10.000.000 đồng.'); db.prepare('UPDATE products SET price=?, active=? WHERE sku=?').run(price, b.active ? 1 : 0, p.sku); audit(db, s, 'san_pham.sua', p.sku, r, { gia: [p.price, price], ban: [p.active, b.active ? 1 : 0] }); }); },
  staffSet(db, s, b) { allow(s, 'staff'); const r = why(b.reason); return tx(db, () => { const t = need(db.prepare('SELECT * FROM staff WHERE id=?').get(String(b.id || '')), 404, 'nhan_su', 'Không có nhân sự này.'); need(t.role !== 'owner', 403, 'chu', 'Không đổi được tài khoản chủ dự án từ đây.'); need(ROLES[b.role] && b.role !== 'owner', 400, 'vai_tro', 'Vai trò không hợp lệ.'); need(['active', 'disabled'].includes(b.status), 400, 'tt', 'Trạng thái không hợp lệ.'); db.prepare('UPDATE staff SET role=?, status=? WHERE id=?').run(b.role, b.status, t.id); db.prepare('DELETE FROM staff_sessions WHERE staff_id=?').run(t.id); audit(db, s, 'nhan_su.sua', t.id, r, { vai_tro: [t.role, b.role], trang_thai: [t.status, b.status] }); }); },
  staffResetMfa(db, s, b) { allow(s, 'staff'); const r = why(b.reason); return tx(db, () => { const t = need(db.prepare('SELECT * FROM staff WHERE id=?').get(String(b.id || '')), 404, 'nhan_su', 'Không có nhân sự này.'); need(t.role !== 'owner', 403, 'chu', 'Mã của chủ dự án chỉ đặt lại được bằng lệnh trên máy chủ.'); db.prepare('UPDATE staff SET totp_on=0, totp_enc=NULL, totp_step=0 WHERE id=?').run(t.id); db.prepare('DELETE FROM staff_sessions WHERE staff_id=?').run(t.id); audit(db, s, 'nhan_su.dat_lai_ma', t.id, r); }); },
};
