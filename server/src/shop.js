/* Cửa hàng ngoại hình. Thanh toán chỉ có Sandbox: không có tiền thật nào được thu. */
import { tx } from './db.js';
import { id, hmac, same } from './crypto.js';
import { need } from './errors.js';

export const products = (db, all) => db.prepare(`SELECT * FROM products ${all ? '' : 'WHERE active=1'} ORDER BY kind, price`).all();
export const owned = (db, a) => db.prepare('SELECT e.id,e.sku,p.name AS ten,e.source,e.granted_at,e.expires_at FROM entitlements e JOIN products p ON p.sku=e.sku WHERE e.account_id=? AND e.revoked_at IS NULL AND (e.expires_at IS NULL OR e.expires_at>?)').all(a, Date.now());
export function grant(db, a, sku, source) {
  const p = need(db.prepare('SELECT * FROM products WHERE sku=?').get(sku), 404, 'san_pham', 'Không có sản phẩm này.'), n = Date.now(); let from = n;
  if (p.days) from = Math.max(n, db.prepare('SELECT MAX(expires_at) m FROM entitlements WHERE account_id=? AND sku=? AND revoked_at IS NULL').get(a, sku).m || 0); /* mua thêm thì cộng dồn ngày */
  const e = id('sh'); db.prepare('INSERT INTO entitlements (id,account_id,sku,source,granted_at,expires_at) VALUES (?,?,?,?,?,?)').run(e, a, sku, source, n, p.days ? from + p.days * 864e5 : null); return e;
}
export function order(db, a, sku, idem) {
  need(/^[\w-]{8,64}$/.test(idem || ''), 400, 'idem', 'Thiếu mã yêu cầu.');
  return tx(db, () => {
    const old = db.prepare('SELECT * FROM orders WHERE account_id=? AND idem=?').get(a, idem); if (old) { need(old.sku === sku, 409, 'idem', 'Mã yêu cầu đã dùng cho món khác.'); return old; }
    const p = need(db.prepare('SELECT * FROM products WHERE sku=? AND active=1').get(String(sku || '')), 404, 'san_pham', 'Không có sản phẩm này.'); need(p.days || !owned(db, a).some(e => e.sku === p.sku), 409, 'da_co', 'Bạn đã có món này.');
    const o = id('dh'), n = Date.now(); /* giá luôn lấy từ máy chủ, không nhận giá từ máy người chơi */
    db.prepare("INSERT INTO orders VALUES (?,?,?,?,'sandbox','pending',?,?,?)").run(o, a, p.sku, p.price, idem, n, n); return db.prepare('SELECT * FROM orders WHERE id=?').get(o);
  });
}
/* chữ ký kiểu cổng thanh toán thật: thời điểm + nội dung thô */
export const signEvent = (secret, raw, t = Date.now()) => `t=${t},v1=${hmac(secret, `${t}.${raw}`)}`;
export function webhook(db, cfg, raw, sig) {
  const m = /^t=(\d{10,16}),v1=([0-9a-f]{64})$/.exec(sig || ''); need(m && Math.abs(Date.now() - +m[1]) < 3e5 && same(m[2], hmac(cfg.sandboxSecret, `${m[1]}.${raw}`)), 401, 'chu_ky', 'Chữ ký không hợp lệ.');
  let e; try { e = JSON.parse(raw); } catch { need(0, 400, 'json', 'Nội dung không đọc được.'); }
  return tx(db, () => {
    if (db.prepare('SELECT 1 FROM payment_events WHERE id=?').get(String(e.id))) return { ok: true, again: true };
    const o = need(db.prepare('SELECT * FROM orders WHERE id=?').get(String(e.order)), 404, 'don', 'Không có đơn này.'); need(e.amount === o.amount && e.currency === 'VND', 409, 'so_tien', 'Số tiền không khớp đơn.');
    db.prepare('INSERT INTO payment_events VALUES (?,?,?,?)').run(String(e.id), o.id, String(e.type), Date.now());
    if (e.type === 'paid' && o.status === 'pending') { grant(db, o.account_id, o.sku, o.id); db.prepare("UPDATE orders SET status='fulfilled', updated_at=? WHERE id=?").run(Date.now(), o.id); }
    if (e.type === 'cancelled' && o.status === 'pending') db.prepare("UPDATE orders SET status='cancelled', updated_at=? WHERE id=?").run(Date.now(), o.id); return { ok: true };
  });
}
export function refund(db, orderId) {
  return tx(db, () => { const o = need(db.prepare('SELECT * FROM orders WHERE id=?').get(orderId), 404, 'don', 'Không có đơn này.'); need(o.status === 'fulfilled', 409, 'trang_thai', 'Chỉ hoàn được đơn đã giao.');
    db.prepare("UPDATE orders SET status='refunded', updated_at=? WHERE id=?").run(Date.now(), o.id); db.prepare('UPDATE entitlements SET revoked_at=? WHERE source=?').run(Date.now(), o.id); return o; });
}
