/* Ví, sổ cái, vật phẩm, cường hóa. Máy người chơi chỉ gửi "tôi muốn làm gì", kết quả do máy chủ quyết. */
import { tx } from './db.js';
import { id, roll100 } from './crypto.js';
import { need } from './errors.js';
import { ENH, isSlot } from './gamecfg.js';

export const CURS = ['vang', 'ngoc', 'da', 'tinh'];
export const wallet = (db, a) => { const w = Object.fromEntries(CURS.map(c => [c, 0])); for (const r of db.prepare('SELECT cur,balance FROM wallets WHERE account_id=?').all(a)) w[r.cur] = r.balance; return w; };

export function move(db, a, cur, delta, reason, ref, actor) {
  need(CURS.includes(cur), 400, 'tien', 'Loại tiền không có.'); need(Number.isSafeInteger(delta) && delta !== 0, 400, 'so', 'Số lượng phải là số nguyên khác 0.');
  return tx(db, () => {
    const now = db.prepare('SELECT balance FROM wallets WHERE account_id=? AND cur=?').get(a, cur)?.balance || 0, after = now + delta;
    need(after >= 0, 409, 'khong_du', 'Không đủ ' + { vang: 'vàng', ngoc: 'hồng ngọc', da: 'đá cường hóa', tinh: 'tinh hoa' }[cur] + '.'); need(Number.isSafeInteger(after), 400, 'so', 'Số dư vượt giới hạn.');
    db.prepare('INSERT INTO wallets VALUES (?,?,?) ON CONFLICT (account_id,cur) DO UPDATE SET balance=excluded.balance').run(a, cur, after);
    db.prepare('INSERT INTO ledger (account_id,cur,delta,after,reason,ref,actor,at) VALUES (?,?,?,?,?,?,?,?)').run(a, cur, delta, after, reason, ref || null, actor, Date.now()); return after;
  });
}
/* so số dư với sổ cái, trả về các dòng lệch */
export const reconcile = db => db.prepare('SELECT w.account_id, w.cur, w.balance, COALESCE((SELECT SUM(delta) FROM ledger l WHERE l.account_id=w.account_id AND l.cur=w.cur),0) AS sum FROM wallets w').all().filter(r => r.balance !== r.sum);

export const items = (db, a) => db.prepare('SELECT id,slot,tier,rar,source,created_at FROM items WHERE account_id=? AND removed_at IS NULL ORDER BY created_at DESC').all(a);
export function giveItem(db, a, { slot, tier, rar }, source) {
  need(isSlot(slot), 400, 'o', 'Ô trang bị không có.'); need(Number.isInteger(tier) && tier >= 0 && tier <= 11, 400, 'bac', 'Bậc từ 0 đến 11.'); need(Number.isInteger(rar) && rar >= 0 && rar <= 9, 400, 'pham', 'Phẩm chất từ 0 đến 9.');
  const i = id('vp'); db.prepare('INSERT INTO items (id,account_id,slot,tier,rar,source,created_at) VALUES (?,?,?,?,?,?,?)').run(i, a, slot, tier, rar, source, Date.now()); return i;
}
export const slots = (db, a) => db.prepare('SELECT slot,level,pity,item_id FROM slots WHERE account_id=?').all(a);
export function equip(db, a, itemId) {
  return tx(db, () => { const it = need(db.prepare('SELECT * FROM items WHERE id=? AND account_id=? AND removed_at IS NULL').get(String(itemId || ''), a), 404, 'vat_pham', 'Không có món này trong túi.');
    db.prepare('INSERT INTO slots (account_id,slot,item_id) VALUES (?,?,?) ON CONFLICT (account_id,slot) DO UPDATE SET item_id=excluded.item_id').run(a, it.slot, it.id); return slots(db, a); });
}
/* gửi lại cùng mã idem thì trả đúng kết quả cũ, không trừ tiền hai lần */
export function enhance(db, a, slot, idem, roll = roll100) {
  need(isSlot(slot), 400, 'o', 'Ô trang bị không có.'); need(/^[\w-]{8,64}$/.test(idem || ''), 400, 'idem', 'Thiếu mã yêu cầu.');
  return tx(db, () => {
    const old = db.prepare('SELECT * FROM enhance_log WHERE account_id=? AND idem=?').get(a, idem);
    if (old) { need(old.slot === slot, 409, 'idem', 'Mã yêu cầu đã dùng cho ô khác.'); return { ok: !!old.ok, sure: !!old.sure, from: old.level, to: old.level + old.ok, again: true, wallet: wallet(db, a) }; }
    const s = db.prepare('SELECT * FROM slots WHERE account_id=? AND slot=?').get(a, slot); need(s?.item_id, 409, 'trong', 'Ô này chưa mặc đồ.'); need(s.level < ENH.max, 409, 'toi_da', 'Đã đạt cấp cao nhất.');
    const [rate, vang, da, tinh, gain] = ENH.row[s.level], ref = `${slot}+${s.level}`; move(db, a, 'vang', -vang, 'cuong_hoa', ref, 'he_thong'); if (da) move(db, a, 'da', -da, 'cuong_hoa', ref, 'he_thong'); if (tinh) move(db, a, 'tinh', -tinh, 'cuong_hoa', ref, 'he_thong');
    const sure = s.pity >= 100, r = roll(), ok = sure || r < rate; db.prepare('UPDATE slots SET level=?, pity=? WHERE account_id=? AND slot=?').run(s.level + +ok, ok ? 0 : Math.min(100, s.pity + gain), a, slot);
    db.prepare('INSERT INTO enhance_log (account_id,slot,level,rate,roll,sure,ok,idem,at) VALUES (?,?,?,?,?,?,?,?,?)').run(a, slot, s.level, rate, r, +sure, +ok, idem, Date.now());
    return { ok, sure, from: s.level, to: s.level + +ok, pity: ok ? 0 : Math.min(100, s.pity + gain), wallet: wallet(db, a) };
  });
}

/* ---- Bản lưu đám mây ---- giữ 10 bản gần nhất mỗi ô, máy cũ không ghi đè bản mới hơn */
export function putSave(db, a, slot, rev, data) {
  need([0, 1, 2].includes(slot), 400, 'o', 'Ô lưu từ 0 đến 2.'); need(data && typeof data === 'object' && !Array.isArray(data), 400, 'du_lieu', 'Bản lưu chưa đúng.'); const s = JSON.stringify(data); need(s.length <= 400000, 413, 'lon', 'Bản lưu quá lớn.');
  return tx(db, () => { const cur = db.prepare('SELECT MAX(rev) r FROM saves WHERE account_id=? AND slot=?').get(a, slot).r || 0; need(rev === cur, 409, 'cu', 'Bản trên máy chủ mới hơn. Hãy tải về trước.');
    db.prepare('INSERT INTO saves VALUES (?,?,?,?,?)').run(a, slot, cur + 1, s, Date.now()); db.prepare('DELETE FROM saves WHERE account_id=? AND slot=? AND rev<=?').run(a, slot, cur - 9); return { rev: cur + 1 }; });
}
export const getSaves = (db, a) => db.prepare('SELECT s.slot,s.rev,s.at,s.data FROM saves s WHERE s.account_id=? AND s.rev=(SELECT MAX(rev) FROM saves x WHERE x.account_id=s.account_id AND x.slot=s.slot)').all(a).map(r => ({ ...r, data: JSON.parse(r.data) }));
