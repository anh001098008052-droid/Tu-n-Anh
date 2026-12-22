/* CƯỜNG HÓA THEO Ô, DUNG HỢP, TẨY LUYỆN, PHÂN GIẢI, BỘ TRANG BỊ. Số liệu nằm ở enhcfg.js. */
const enhNew = () => Object.fromEntries(Object.keys(SLOTS).map(k => [k, [0, 0]]));
const enhFix = e => Object.fromEntries(Object.keys(SLOTS).map(k => { const v = Array.isArray(e?.[k]) ? e[k] : [0, 0]; return [k, [clamp(Math.floor(+v[0] || 0), 0, ENH.max), clamp(+v[1] || 0, 0, 100)]]; }));
/* Chuyển từ hệ cũ (cấp nằm trên từng món) sang hệ theo ô. Bản lưu cũ được chép riêng trước khi đổi,
   cấp cũ trên món đồ vẫn giữ nguyên trong dữ liệu. Ô nhận cấp cao nhất từng có, đá đã dùng cho các món khác được trả lại. */
function enhMigrate(s) {
  if (s.enh) return; const L = [...Object.values(s.eq && typeof s.eq === 'object' ? s.eq : {}), ...(Array.isArray(s.bag) ? s.bag : [])].filter(g => g && SLOTS[g.slot] && +g.plus > 0); s.enh = enhNew(); if (!L.length) return;
  const k = 'thattinh.saoluu.' + (s.slot | 0) + '.truoc30'; const raw = { ...s }; delete raw.enh; if (!store.get(k)) store.set(k, JSON.stringify(raw));
  let da = 0; const st = p => { let n = 0; for (let i = 0; i < p; i++) n += 1 + Math.floor(i * 1.3); return n; }; for (const q in SLOTS) { const G = L.filter(g => g.slot === q).map(g => clamp(Math.floor(+g.plus), 0, PLUS_MAX)).sort((a, b) => b - a); if (!G.length) continue; s.enh[q] = [G[0], 0]; for (const p of G.slice(1)) da += st(p); }
  s.it = s.it && typeof s.it === 'object' ? s.it : {}; s.it.da = (+s.it.da || 0) + da; s.mig = { da, lv: Object.fromEntries(Object.entries(s.enh).filter(e => e[1][0]).map(([a, b]) => [a, b[0]])) };
}
const enhLv = k => P?.enh?.[k]?.[0] || 0, enhPity = k => P?.enh?.[k]?.[1] || 0;
const enhMul = (k, lv) => { if (SLOTS[k][2] === 'crit') return 1 + (Math.min(lv, ENH.critCap) * ENH.critGain + Math.max(0, lv - ENH.critCap) * ENH.critGain * .35) / 100; let s = 0; for (let i = 0; i < lv; i++) s += ENH.gain[i]; return 1 + s / 100; };
const enhSt = lv => { let i = 0; ENH.st.forEach((s, j) => { if (lv >= s.lv) i = j; }); return i; };
const bestPlus = () => Math.max(0, ...Object.values(P.enh).map(e => e[0]), ...Object.values(P.eq).concat(P.bag).map(g => g?.plus || 0));
const pickSlot = () => { let r = Math.random() * Object.values(SLOT_W).reduce((a, b) => a + b); for (const k in SLOT_W) if ((r -= SLOT_W[k]) < 0) return k; return 'ao'; };
/* số lần thử trung bình, có tính bảo hiểm */
function enhExp(lv, pity = 0) { const [r, , , , g] = ENH.row[lv]; let q = 1, e = 0; while (pity < 100 && q > 1e-6) { e += q; q *= 1 - r / 100; pity += g; } return e + q; }
const enhCan = k => { const lv = enhLv(k); if (lv >= ENH.max || !P.eq[k]) return false; const [, g, d, t] = ENH.row[lv]; return P.gold >= g && P.it.da >= d && P.it.tinh >= t; };
/* kết quả được chốt và lưu ngay tại đây, phần diễn hoạt chỉ trình bày lại */
function enhTry(k) {
  if (!enhCan(k)) return null; const e = P.enh[k], lv = e[0], [r, g, d, t, p] = ENH.row[lv]; P.gold -= g; P.it.da -= d; P.it.tinh -= t; const sure = e[1] >= 100, ok = sure || Math.random() * 100 < r;
  if (ok) { e[0]++; e[1] = 0; } else e[1] = Math.min(100, e[1] + p); P.elog.push([k, lv, +ok, Date.now(), +sure]); if (P.elog.length > 60) P.elog.shift(); return { ok, sure, k, lv, to: e[0], g, d, t };
}
function enhQuick(k, to, lim) { const R = { n: 0, ok: 0, g: 0, d: 0, t: 0, from: enhLv(k), why: 'dat' }; while (enhLv(k) < to) { const c = ENH.row[enhLv(k)]; if (R.d + c[2] > lim) { R.why = 'han'; break; } const r = enhTry(k); if (!r) { R.why = 'het'; break; } R.n++; R.ok += r.ok; R.g += r.g; R.d += r.d; R.t += r.t; } R.to = enhLv(k); return R; }
/* lực chiến gộp để so sánh nhanh */
const cpOf = o => Math.round(o.dmg * (1 + o.crit / 100) * 4 + o.hp * .6 + o.def * 6 + o.ki * .25);
const calcAt = (k, lv) => { const e = P.enh[k], o = e[0]; e[0] = lv; const r = calc(); e[0] = o; return r; };
/* ---------- Dung hợp, tẩy luyện, phân giải ---------- */
const mats = g => P.bag.filter(x => x !== g && x.slot === g.slot && x.rar === g.rar && !x.lk && !inSet(x)).sort((a, b) => a.tier - b.tier);
const fuseNeed = g => ENH.fuse[g.rar], canFuse = g => g.rar < RARE.length - 1 && mats(g).length >= 2 && P.it.tinh >= fuseNeed(g);
function doFuse(g) { if (!canFuse(g)) return false; const M = mats(g).slice(0, 2); P.it.tinh -= fuseNeed(g); P.bag = P.bag.filter(x => !M.includes(x)); g.tier = Math.max(g.tier, ...M.map(x => x.tier)); g.rar++; const n = rollOp(g.tier, g.rar); for (const k in g.op) n[k] = Math.max(n[k] || 0, g.op[k]); g.op = n; return true; }
const rollOp = (t, r) => { const op = {}, ks = Object.keys(OPTS); for (let i = 0; i < Math.min(5, r); i++) { const k = pick(ks); op[k] = (op[k] || 0) + Math.round(rnd(3, 6) + t * .5 + r * 1.5); } return op; };
const canRe = g => g.rar > 0 && P.it.tinh >= ENH.reroll[g.rar]; function doRe(g) { if (!canRe(g)) return false; P.it.tinh -= ENH.reroll[g.rar]; g.op = rollOp(g.tier, g.rar); return true; }
const salvOf = g => { const [d, t] = ENH.salv[g.rar]; return [d + Math.floor(g.tier / 2), t]; };
function doSalv(L) { let d = 0, t = 0; for (const g of L) { const s = salvOf(g); d += s[0]; t += s[1]; } P.bag = P.bag.filter(g => !L.includes(g)); P.it.da += d; P.it.tinh += t; return [d, t]; }
/* ---------- Bộ trang bị ---------- */
const SETS = [['pve', 'Đi săn'], ['pvp', 'Võ Đài'], ['boss', 'Boss'], ['thu', 'Phòng thủ'], ['toc', 'Tốc độ'], ['gom', 'Thu thập']];
const setsFix = s => Object.fromEntries(SETS.filter(([k]) => s?.[k] && typeof s[k] === 'object').map(([k]) => [k, Object.fromEntries(Object.keys(SLOTS).filter(q => +s[k][q]).map(q => [q, Math.floor(+s[k][q])]))]));
const inSet = g => Object.values(P.sets).some(s => s[g.slot] === g.id);
function setSave(k) { P.sets[k] = Object.fromEntries(Object.entries(P.eq).filter(e => e[1]).map(([q, g]) => [q, g.id])); }
function setWear(k) { const s = P.sets[k]; if (!s) return 0; let n = 0, miss = 0; for (const q in s) { if (P.eq[q]?.id === s[q]) continue; const g = P.bag.find(x => x.id === s[q]); if (g) { wear(g); n++; } else miss++; } recalc(); refreshModel(); return [n, miss]; }
/* kho diện mạo: bậc kiếm từng cầm, chọn hiển thị riêng, không đổi chỉ số */
const seeVk = () => { const g = P.eq.vk; if (g) P.col |= 1 << g.tier; }, lookVk = () => { const t = P.evis.vk; return t != null && P.col >> t & 1 ? t : P.eq.vk?.tier ?? null; }, lookSt = () => { const m = enhSt(enhLv('vk')), v = P.evis.st; return v != null ? Math.min(v, m) : m; };
