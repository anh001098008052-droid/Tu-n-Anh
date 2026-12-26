/* MƯỜI HỆ: trạng thái riêng, tương khắc, phản ứng khi hai hệ gặp nhau, thuần thục theo số lần đánh trúng. Mỗi hệ thêm hai chiêu mà tộc nào cũng học được. */
const HE = {
  kim: { n: 'Kim', c: '#ffd45a', c2: '#fff7d6', k: 'moc', fx: 'Phá Giáp', d: 'Quái nhận thêm 12% sát thương trong 4 giây.' },
  moc: { n: 'Mộc', c: '#8fdc4e', c2: '#ffb7d2', k: 'tho', fx: 'Hút Nhựa', d: 'Đánh trúng hồi 1% máu cho bạn.' },
  thuy: { n: 'Thủy', c: '#46b4ff', c2: '#dff8ff', k: 'hoa', fx: 'Thấm Ướt', d: 'Quái đi chậm lại một nửa trong 3 giây.' },
  hoa: { n: 'Hỏa', c: '#ff7430', c2: '#ffe07a', k: 'kim', fx: 'Thiêu Đốt', d: 'Quái cháy thêm 2 giây.' },
  tho: { n: 'Thổ', c: '#d99a52', c2: '#ffe9c0', k: 'thuy', fx: 'Chấn Động', d: '30% khả năng làm choáng nửa giây.' },
  loi: { n: 'Lôi', c: '#b184ff', c2: '#fff49a', k: 'bang', fx: 'Lan Điện', d: 'Sét nhảy sang một quái đứng gần, gây 25% đòn.' },
  phong: { n: 'Phong', c: '#66e3c0', c2: '#efffee', k: 'loi', fx: 'Thổi Bay', d: 'Hất quái lùi xa và mất đà.' },
  bang: { n: 'Băng', c: '#9fe4ff', c2: '#ffffff', k: 'phong', fx: 'Tê Cóng', d: 'Trúng 4 đòn băng thì đóng băng 1,3 giây.' },
  quang: { n: 'Quang', c: '#ffe98a', c2: '#ffffff', k: 'am', fx: 'Lóa Mắt', d: 'Quái đánh yếu đi 30% trong 4 giây.' },
  am: { n: 'Ám', c: '#a765ff', c2: '#ff8ae0', k: 'quang', fx: 'Dấu Nguyền', d: 'Sau 2 giây dấu nguyền nổ, gây thêm 30% đòn.' },
};
const HK = Object.keys(HE), heWeak = k => HK.find(j => HE[j].k === k);
/* hai hệ gặp nhau trên cùng một quái */
const HRX = {
  'hoa+phong': ['Bão Lửa', '#ff8a3c', .7, 150], 'bang+hoa': ['Tan Chảy', '#ffc2a0', 1.1, 0], 'loi+thuy': ['Cảm Điện', '#c9b0ff', .6, 170], 'bang+thuy': ['Đông Cứng', '#c4f0ff', .4, 0],
  'hoa+moc': ['Bùng Cháy', '#ffb03c', .8, 90], 'moc+thuy': ['Nảy Mầm', '#a8f07a', .4, 0], 'kim+loi': ['Dẫn Sét', '#ffe27a', .8, 0], 'phong+tho': ['Bão Cát', '#e8c07a', .6, 160],
  'kim+tho': ['Vỡ Giáp', '#ffcf7a', .9, 0], 'am+quang': ['Nhật Thực', '#ff9af0', 1.4, 130], 'hoa+loi': ['Quá Tải', '#ff7ac0', .8, 120], 'bang+loi': ['Siêu Dẫn', '#a8c8ff', .7, 110],
};
const HRK = (a, b) => [a, b].sort().join('+');
/* hệ của chiêu có sẵn, theo số thứ tự */
const HSK = { lam: [0, 'thuy', 'quang', 'quang', 0, 'phong', 'phong', 'am', 'kim', 'am', 'thuy', 'quang'], luc: [0, 'phong', 'moc', 'moc', 0, 'tho', 'moc', 'thuy', 'moc', 'phong', 'moc', 'moc'], xich: [0, 'hoa', 'hoa', 'hoa', 0, 'loi', 'bang', 'hoa', 'hoa', 'hoa', 'loi', 'tho'] };
const HE0 = { lam: 'thuy', luc: 'moc', xich: 'hoa' };
/* hai chiêu của từng hệ: [tên, hệ số, tầm, mô tả] */
const HSKN = {
  kim: [['Kim Chung Giáng', 4.8, 400, 'Chuông vàng khổng lồ úp xuống, ngân ba hồi chấn động.'], ['Vạn Binh Trận', 9.4, 460, 'Mưa binh khí cắm thành hàng rồi cùng phát nổ.']],
  moc: [['Bách Hoa Vũ', 4.7, 400, 'Cơn lốc cánh hoa cuốn về trước, cắt liên tục.'], ['Cổ Thụ Hộ Thần', 8.4, 340, 'Cây thần mọc lên, đập rễ xuống đất và hồi máu cho bạn.']],
  thuy: [['Thủy Ngục', 4.6, 360, 'Nhốt tối đa 6 quái trong bong bóng nước rồi bóp vỡ.'], ['Giao Long Xuất Hải', 9.6, 460, 'Rồng nước vọt khỏi mặt đất, uốn lượn rồi lao xuống.']],
  hoa: [['Phượng Hoàng Lửa', 4.9, 440, 'Phượng hoàng lửa bay xuyên cả màn, để lại vệt cháy.'], ['Hỏa Sơn Phún', 9.6, 400, 'Núi lửa trồi lên, phun đá nóng xuống khắp vùng.']],
  tho: [['Thạch Trụ Trận', 4.7, 400, 'Bảy cột đá khắc chữ dựng lên liên tiếp về phía trước.'], ['Thái Sơn Áp Đỉnh', 10.2, 420, 'Cả ngọn núi rơi xuống đầu quái.']],
  loi: [['Lôi Cầu', 4.8, 380, 'Quả cầu sét trôi chậm, giật mọi quái ở gần.'], ['Cửu Thiên Huyền Lôi', 9.6, 460, 'Mây đen kéo tới, chín đạo thiên lôi giáng xuống.']],
  phong: [['Phong Nhận Loạn', 4.8, 400, 'Mười lưỡi gió chém chéo qua mục tiêu.'], ['Thiên Nhãn Cuồng Phong', 9, 400, 'Mắt bão mở ra, hút quái vào giữa rồi xé nát.']],
  bang: [['Băng Phong Thiên Lý', 4.5, 380, 'Tinh thể băng mọc lan ra hai phía, đóng băng quái.'], ['Tuyết Liên Hoa', 9.4, 400, 'Sen băng nở rộ rồi vỡ thành mười hai mảnh sắc.']],
  quang: [['Nhật Luân', 4.8, 420, 'Bánh xe mặt trời bay đi rồi quay về, cắt hai lượt.'], ['Thánh Quang Trụ', 9.3, 440, 'Các cột sáng quét qua màn rồi tụ lại một điểm.']],
  am: [['Quỷ Thủ', 4.7, 360, 'Bàn tay bóng tối trồi lên, tóm quái kéo về một chỗ.'], ['Nguyệt Thực Trảm', 10, 460, 'Trăng đen che trời, lưỡi hái khổng lồ chém ba nhát.']],
};
const HSM = [1200, 3e5];
for (const r in SKILLS) { SKILLS[r].forEach((s, i) => { s.e = HSK[r][i] || null; }); HK.forEach(k => HSKN[k].forEach(([n, mul, range, d], j) => SKILLS[r].push({ n, t: k + (j + 1), mul, ki: j ? .32 : .16, cd: j ? 26 : 11, sm: HSM[j], range, c: HE[k].c, d, e: k, he: 1 }))); }
Object.assign(SKILLS.lam[0], { n: 'Tinh Vân Kiếm', d: 'Kiếm pháp sáu nhát, nhanh và liền mạch. Đòn đánh mang hệ chính của bạn.' });
Object.assign(SKILLS.luc[0], { n: 'Thanh Mộc Thương', d: 'Thương pháp sáu nhịp, tầm xa nhất. Đòn đánh mang hệ chính của bạn.' });
Object.assign(SKILLS.xich[0], { n: 'Liệt Địa Đao', d: 'Đại đao sáu nhát, nặng và rộng. Đòn đánh mang hệ chính của bạn.' });
{ const c0 = F.skillCost; F.skillCost = (i, lv) => i < 12 ? c0(i, lv) : Math.round((i % 2 ? 6e5 : 5000) * 3.2 ** lv); }

/* lưu: hệ chính và thuần thục. Bản lưu cũ được bù giá trị mặc định */
const heFix = s => { if (!HE[s.he]) s.he = HE0[s.race]; const x = s.hx && typeof s.hx === 'object' ? s.hx : {}; s.hx = Object.fromEntries(HK.map(k => [k, clamp(Math.floor(+x[k]) || 0, 0, 1e6)])); return s; };
const newSaveH = newSave; newSave = function (...a) { return heFix(newSaveH(...a)); }; const fixSaveH = fixSave; fixSave = function (s) { const r = fixSaveH(s); return r && heFix(r); };
const heLv = k => Math.min(10, Math.floor(Math.sqrt((P.hx?.[k] || 0) / 30))), heNext = k => { const l = heLv(k); return l > 9 ? null : [(P.hx[k] || 0) - l * l * 30, ((l + 1) ** 2 - l * l) * 30]; };
const heP = k => 1 + (k === P.he ? .15 : 0) + heLv(k) * .02;

/* ---------- Hệ của quái: chia lại cho đủ mười ---------- */
Object.assign(EL, { kim: ['#ffd45a', '#fff7d6'], phong: ['#8ff0d4', '#ffffff'], quang: ['#ffe98a', '#ffffff'] }); Object.assign(MOBE, { linh: 'kim', bot2: 'kim', ruoi: 'phong', maytho: 'phong', sao2: 'quang' });
const E2H = { la: 'moc', lua: 'hoa', bang: 'bang', nuoc: 'thuy', doc: 'moc', set: 'loi', da: 'tho', toi: 'am', kim: 'kim', phong: 'phong', quang: 'quang' }, heOf = f => { if (f.heE) return f.heE; elOf(f); return E2H[f.el]; };
const H2E = { kim: 'kim', moc: 'la', thuy: 'nuoc', hoa: 'lua', tho: 'da', loi: 'set', phong: 'phong', bang: 'bang', quang: 'quang', am: 'toi' };
const elBit0 = elBit; elBit = function (e, x, y, n = 1, k = 1) {
  if (e !== 'kim' && e !== 'phong' && e !== 'quang') return elBit0(e, x, y, n, k); const [a, b] = EL[e];
  for (let i = 0; i < n; i++) { const c = Math.random() < .6 ? a : b; if (e === 'kim') spark(x + rnd(-14, 14) * k, y + rnd(-8, 12) * k, c, 1, 9 * k, { g: 14 }); else if (e === 'phong') part(x + rnd(-22, 22) * k, y + rnd(-6, 20) * k, { vx: rnd(1, 3) * (Math.random() < .5 ? -1 : 1), vy: rnd(-.2, .9), life: rnd(.4, .8), size: rnd(.06, .13) * k, c, k: 1.5, z: .2, sway: 3 }); else part(x + rnd(-18, 18) * k, y + rnd(-6, 20) * k, { vx: 0, vy: rnd(.6, 1.6), life: rnd(.5, 1), size: rnd(.07, .16) * k, c, k: 2.4, z: .2 }); }
};

/* ---------- Tính đòn theo hệ ---------- */
let hzT = 0, hmT = 0; const heCol = {};
function heHit(o) { if (o.el) return o.el; if (o.pet || o.raw || !P) return null; const m = heCol[P.race] || (heCol[P.race] = Object.fromEntries(SKILLS[P.race].slice(1, 12).filter(s => s.e).map(s => [s.c, s.e]))); return m[o.c] || null; }
const heTell = f => f.tell = f.tell > G.time ? f.tell : 0;
const hitFoeH = hitFoe; hitFoe = function (f, d, o = {}) {
  const e = f.dead || o.raw ? null : heHit(o); if (!e || !d) return hitFoeH(f, d, o); const H = HE[e], w = heOf(f), k = H.k === w ? 1.25 : HE[w].k === e && w !== H.k ? .85 : 1, x = f.x, y = f.y + f.h * .55; d *= heP(e) * k * (f.arB > G.time ? 1.12 : 1); hitFoeH(f, d, o);
  if (onCam(f)) hitArt(e, x - Math.sign(x - P1.x) * f.r * .3, y, Math.min(74, 24 + f.r * .55)); if (k > 1 && !heTell(f)) { f.tell = G.time + 2.4; say(x, f.y + f.h + 30, 'Khắc hệ!', H.c); }
  if (P.hx) P.hx[e]++; if (f.dead) return hePass(f, e, d); heState(f, e, d); const m = f.hm; if (m && m.e !== e && m.t > G.time && !(f.rxT > G.time)) { const R = HRX[HRK(m.e, e)]; if (R) { f.hm = null; f.rxT = G.time + 1.6; return react(f, R, d, HRK(m.e, e)); } heMix(f, e, m); } f.hm = { e, t: G.time + 4.5 };
};
/* cặp hệ không có phản ứng riêng vẫn tính là hai màu chạm nhau khi đang làm nhiệm vụ */
function heMix(f, e, m) { if (curQ()?.t !== 'rx' || f.rxT > G.time) return; f.rxT = G.time + 1.6; E.flash(f.x, f.y + f.h / 2, HE[m.e].c, 100, .3); E.wave(f.x, f.y + f.h / 2, HE[e].c, 110, .4); say(f.x, f.y + f.h + 30, HE[m.e].n + ' chạm ' + HE[e].n, HE[e].c); ev('rx'); }
/* quái ngã ngay thì vết hệ nhảy sang con gần nhất; ngã khi đang mang hệ khác thì phản ứng nổ ở con đó */
function hePass(f, e, d) {
  let g = null, b = 280; for (const q of foes) { const k = Math.abs(q.x - f.x); if (q !== f && !q.dead && k < b) { b = k; g = q; } }
  const m = f.hm, R = m && m.e !== e && m.t > G.time && HRX[HRK(m.e, e)]; f.hm = null; if (!g) { if (R) { E.flash(f.x, f.y + f.h / 2, R[1], 120, .3); say(f.x, f.y + f.h + 30, R[0], R[1]); ev('rx'); } return; }
  if (onCam(f)) E.zap(f.x, f.y + f.h / 2, g.x, g.y + g.h / 2, HE[e].c, 4, .18); if (R && !(g.rxT > G.time)) { g.rxT = G.time + 1.6; return react(g, R, d * .5, HRK(m.e, e)); } if (m && m.e !== e && m.t > G.time && !R) heMix(f, e, m); if (!g.hm || g.hm.t < G.time) g.hm = { e, t: G.time + 4.5 };
}
function heState(f, e, d) {
  const B = f.boss, T = G.time;
  if (e === 'kim') f.arB = T + (B ? 2.5 : 4); else if (e === 'moc') { if (T - hmT > .35 && P1.hp < ST.hp && !P1.dead) { hmT = T; P1.hp = Math.min(ST.hp, P1.hp + ST.hp * .01); part(f.x, f.y + f.h / 2, { vx: (P1.x - f.x) * S * 2.4, vy: 1.5, life: .4, size: .18, c: '#b8ff8a', k: 2 }); } }
  else if (e === 'thuy') { f.sp0 ??= f.sp || 1; f.sp = f.sp0 * (B ? .8 : .5); f.wet = T + 3; } else if (e === 'hoa') { f.burnD = Math.max(f.burn > 0 ? f.burnD : 1, d * .05); f.burnT = f.burn > 0 ? f.burnT : .5; f.burn = 2.1; }
  else if (e === 'tho') { if (Math.random() < .3) f.stun = Math.max(f.stun, B ? .15 : .5); } else if (e === 'loi') { if (T - hzT > .3) { const g = foes.find(q => q !== f && !q.dead && Math.abs(q.x - f.x) < 170); if (g) { hzT = T; E.zap(f.x, f.y + f.h / 2, g.x, g.y + g.h / 2, '#d8c0ff', 5, .2); hitFoe(g, d * .25, { c: '#d8c0ff', raw: 1, kb: 0 }); } } }
  else if (e === 'phong') { if (!B) { f.vx = (Math.sign(f.x - P1.x) || 1) * 260; f.stun = Math.max(f.stun, .25); } } else if (e === 'bang') { f.frz = (f.frz || 0) + 1; if (f.frz >= (B ? 12 : 4)) { f.frz = 0; f.stun = Math.max(f.stun, B ? .5 : 1.3); f.ice = 1.3; } }
  else if (e === 'quang') { f.dm0 ??= f.dmg; f.dmg = f.dm0 * .7; f.bld = T + 4; } else if (e === 'am') { if (!f.cur) f.cur = { t: T + 2, d: 0 }; f.cur.d = Math.min(ST.dmg * 6, f.cur.d + d * .3); }
}
function react(f, [n, c, mul, R], d, key) {
  const x = f.x, y = f.y + f.h / 2, D = Math.min(d, ST.dmg * 5) * mul; say(x, f.y + f.h + 44, n + '!', c, 1); sfx('boom'); shake(.14); G.rx = (G.rx || 0) + 1; E.flash(x, y, '#ffffff', 90, .16); E.wave(x, y, c, 90 + R * .5, .4); reactArt(key, x, y, c);
  if (key === 'bang+thuy') { f.stun = Math.max(f.stun, f.boss ? .6 : 2); f.ice = f.boss ? .6 : 2; } if (key === 'moc+thuy') heal(ST.hp * .05); if (key === 'kim+tho' || key === 'bang+loi') f.arB = G.time + 6; if (key === 'phong+tho') foes.forEach(g => { if (!g.dead && Math.abs(g.x - x) < R) { g.dm0 ??= g.dmg; g.dmg = g.dm0 * .7; g.bld = G.time + 4; } });
  if (R) foes.slice().forEach(g => { if (!g.dead && Math.abs(g.x - x) < R + g.r && Math.abs(g.y - f.y) < R) hitFoe(g, g === f ? D : D * .6, { c, raw: 1, kb: key === 'hoa+loi' ? 260 : 60 }); }); else hitFoe(f, D, { c, raw: 1, kb: 60 });
}
const foeBaseH = foeBase; foeBase = function (f, dt) {
  const T = G.time; if (f.wet && f.wet < T) { f.sp = f.sp0; f.sp0 = undefined; f.wet = 0; } if (f.bld && f.bld < T) { f.dmg = f.dm0; f.dm0 = undefined; f.bld = 0; }
  if (!f.dead && onCam(f)) { if (f.wet && Math.random() < dt * 5) elBit('nuoc', f.x, f.y + f.h * .4, 1, .8); if (f.cur && Math.random() < dt * 14) part(f.x + rnd(-f.r, f.r), f.y + rnd(0, f.h), { vy: rnd(.6, 1.6), life: .6, size: .16, c: '#a765ff', k: 1, z: -.1 }); if (f.arB > T && Math.random() < dt * 5) spark(f.x, f.y + f.h / 2, '#ffd45a', 1, 7); }
  if (f.cur && f.cur.t < T) { const q = f.cur; f.cur = null; if (!f.dead) { E.flash(f.x, f.y + f.h / 2, '#a765ff', 80, .24); hitArt('am', f.x, f.y + f.h / 2, 92, 1); hitFoe(f, q.d, { c: '#c99aff', raw: 1, kb: 0 }); } }
  return foeBaseH(f, dt);
};
const gainExpH = gainExp; gainExp = function (n) { const sm = P.sm, t0 = toast; let k = 0; toast = function (s, c) { if (sm < HSM[0] || sm < HSM[1]) for (const q of HK) for (const [m] of HSKN[q]) if (s.includes(m)) { k++; return; } return t0(s, c); }; let got; try { got = gainExpH(n); } finally { toast = t0; } if (k) { UI.banner('Khai mở 10 hệ', '#ffe98a'); toast(`Học được ${k} chiêu hệ. Mở Kỹ năng (V), thẻ 10 Hệ để chọn.`, 'good'); } return got; };
/* cùng một chiêu hệ nào thì phù ấn hệ đó hiện sau lưng */
const useSkillH = useSkill; useSkill = function (i) { const r = useSkillH(i); if (r) { const s = SKILLS[P.race][i], e = s.e; if (e && s.cd > 2.5) heSeal(P1, e, s.cd > 14 ? 1.3 : 1); } return r; };
