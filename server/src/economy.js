/* Ví, sổ cái, vật phẩm, cường hóa. Máy người chơi chỉ gửi "tôi muốn làm gì", kết quả do máy chủ quyết. */
import { tx } from './db.js';
import { id, roll100 } from './crypto.js';
import { need, Bad } from './errors.js';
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

/* ---- Bản lưu đám mây ---- giữ 10 bản gần nhất mỗi ô, máy cũ không ghi đè bản mới hơn.
   Chỉ nhận hồ sơ chơi thật: hồ sơ thử (thu: 1, hoặc slot lạ như "forgePilot2") bị từ chối. */
const RACES = ['lam', 'luc', 'xich'], okSlot = v => need([0, 1, 2].includes(v), 400, 'o', 'Ô lưu từ 0 đến 2.') !== null && v;
const brief = r => { const d = JSON.parse(r.data); return { rev: r.rev, at: r.at, name: String(d.name || '').slice(0, 14), race: d.race, sm: +d.sm || 0, q: +d.q || 0 }; };
const last = (db, a, slot) => db.prepare('SELECT rev,at,data FROM saves WHERE account_id=? AND slot=? ORDER BY rev DESC LIMIT 1').get(a, slot);
function write(db, a, slot, rev, s) {
  const c = last(db, a, slot), cur = c?.rev || 0;
  if (c && rev === cur - 1 && c.data === s) return { rev: cur, again: true }; /* mất mạng sau khi máy chủ đã nhận: gửi lại không bị báo xung đột */
  if (rev !== cur) throw new Bad(409, 'cu', 'Bản trên máy chủ khác bản máy này đang giữ. Chọn bản muốn dùng.', { server: c ? brief(c) : { rev: 0 } });
  db.prepare('INSERT INTO saves VALUES (?,?,?,?,?)').run(a, slot, cur + 1, s, Date.now()); db.prepare('DELETE FROM saves WHERE account_id=? AND slot=? AND rev<=?').run(a, slot, cur - 9); return { rev: cur + 1 };
}
export function putSave(db, a, slot, rev, data) {
  okSlot(slot); need(data && typeof data === 'object' && !Array.isArray(data), 400, 'du_lieu', 'Bản lưu chưa đúng.');
  need(!data.thu && data.slot === slot, 422, 'ban_thu', 'Hồ sơ thử hoặc sai ô lưu, không đồng bộ lên máy chủ.'); need(RACES.includes(data.race), 400, 'du_lieu', 'Bản lưu chưa đúng.');
  const f = data.forgeBeatV1; need(f === undefined || (Number.isInteger(f) && f >= 0 && f <= 5), 400, 'du_lieu', 'Tiến trình nhiệm vụ lò rèn chưa đúng.');
  const s = JSON.stringify(data); need(s.length <= 400000, 413, 'lon', 'Bản lưu quá lớn.'); return tx(db, () => write(db, a, slot, rev, s));
}
export const saveHistory = (db, a, slot) => { okSlot(slot); return db.prepare('SELECT rev,at,data FROM saves WHERE account_id=? AND slot=? ORDER BY rev DESC').all(a, slot).map(brief); };
/* khôi phục = ghi bản cũ thành bản mới nhất, nên bản đang dùng vẫn còn trong lịch sử */
export function restoreSave(db, a, slot, rev, from) {
  okSlot(slot); return tx(db, () => { const o = need(Number.isInteger(from) && db.prepare('SELECT data FROM saves WHERE account_id=? AND slot=? AND rev=?').get(a, slot, from), 404, 'ban', 'Không còn bản lưu này.'); const r = write(db, a, slot, rev, o.data); return { ...r, data: JSON.parse(o.data) }; });
}
export const getSaves = (db, a) => db.prepare('SELECT s.slot,s.rev,s.at,s.data FROM saves s WHERE s.account_id=? AND s.rev=(SELECT MAX(rev) FROM saves x WHERE x.account_id=s.account_id AND x.slot=s.slot)').all(a).map(r => ({ ...r, data: JSON.parse(r.data) }));
