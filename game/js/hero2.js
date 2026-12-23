/* BA TỘC, BA CHẤT: vũ khí, thế đứng, dáng chạy, chuỗi 6 đòn, phụ kiện và áo choàng riêng; đồ đang mặc hiện lên người; động tác vui.
   Kênh động tác xem ở rig.js. Góc lưỡi: 0 dựng đứng, dương nghiêng ra trước, PI chúc xuống. */
const HRO = {
  lam: { n: 'Kiếm', sx: 1, a: [1, 1, 1], w: { sx: 1, sy: 1, y: 0 }, grip: 0 },
  luc: { n: 'Thương', sx: .97, a: [.98, .88, .93], w: { sx: .8, sy: .56, y: .86 }, grip: 74 },
  xich: { n: 'Đại Đao', sx: 1.04, a: [1.09, 1.24, 1.12], w: { sx: 1.75, sy: 1.14, y: .02 }, grip: -26 },
};
/* độ dày thân, tay, chân từng tộc, tính sẵn một lần */
const thick = {}; const rigThick = b => thick[b] || (thick[b] = (() => { const [t, a, g] = HRO[b].a, k = i => i === 0 ? t : i === 1 ? 1 : i < 8 ? a : g, L = [RIG.l0, RIG.l1].map(q => q.slice()); for (let i = 0; i < RIG.n; i++) { L[0][i * 2 + 1] *= k(RIG.b0[i]); L[1][i * 2 + 1] *= k(RIG.b1[i]); } return L; })());

/* ---------- Đòn ---------- n: thứ tự trong chuỗi 6, a: tiến độ, u: lực đánh, w: lấy đà. Trả về [góc lưỡi, vòng xoay người, hai tay] */
const spinK = (a, s = .1, e = .5) => qs(clamp((a - s) / (e - s), 0, 1));
function heroMove(b, n, a, u, w, o, gnd1) {
  const arm = (x, y) => { o[4] = x; o[5] = y; }, foot = (x1, x2, f1 = 0, f2 = 0) => { if (!gnd1) return; o[8] = x1; o[9] = 0; o[10] = f1; o[11] = x2; o[12] = f2; o[13] = 0; o[14] = 0; o[16] = lerp(-.6, .5, u); }, body = (x, y, l, h = -l * .35) => { o[0] = x; if (gnd1) o[1] = y; o[2] = l; o[3] = h; }, hop = Math.sin(clamp((a - .02) / .5, 0, 1) * Math.PI); o[17] = 0;
  if (b === 'lam') {
    if (n === 4) { const s = spinK(a, .06, .46); arm(lerp(.5, 1.5, u), .08); body(u * 20, 112 - u * 10, .1 + u * .12); foot(-46, 46); return [1.5 + (1 - u) * .5, s, 0]; }
    if (n === 5) { arm(lerp(-.7 - w * .5, .95, u), lerp(.9, .1, u)); body(u * 26 - w * 8, 110 - u * 28, .16 + u * .34); foot(-72 * u - 34 * (1 - u), 30 + u * 34, -u * .5); return [lerp(3.7 + w * .4, 1.75, u), 0, 0]; }
    if (n === 0) { arm(lerp(3 + w * .3, .75, u), lerp(.5, .1, u)); body(u * 24, 118 - u * 22, lerp(-.28, .52, u)); if (gnd1) { o[1] += hop * 52; foot(-40, 40); o[1] = 118 - u * 22 + hop * 52; o[9] = hop * 62; o[12] = hop * 74; o[10] = -hop * .6; } return [lerp(-.9 - w * .6, 2.45, u), 0, 0]; }
    return null;
  }
  if (b === 'luc') {
    o[6] = .8; o[7] = 1;
    if (n === 1) { arm(lerp(-.75 - w * .4, 1.18, u), lerp(1.75, .22, u)); body(u * 30 - w * 10, 112 - u * 12, -w * .1 + u * .22); foot(lerp(-40, -78, u), lerp(26, 62, u), -u * .5); return [1.57, 0, 1]; }
    if (n === 2) { arm(lerp(-.2, 1.7, u), lerp(.7, .3, u)); body(u * 12, 108 + u * 10, .22 - u * .3); foot(-48, 34); return [lerp(2.75 + w * .3, .75, u), 0, 1]; }
    if (n === 3) { const s = spinK(a, .02, .55); arm(1.35, .35); body(u * 22, 116, .06 + u * .1); foot(-44, 40); return [1.57 + s * TAU, 0, 0]; }
    if (n === 4) { const k = Math.abs(Math.sin(clamp((a - .06) / .5, 0, 1) * Math.PI * 2)); arm(lerp(-.6, 1.2, k), lerp(1.7, .2, k)); body(14 + k * 18, 108, .1 + k * .14); foot(-58, 52, -.3); return [1.5 + k * .1, 0, 1]; }
    if (n === 5) { const s = spinK(a, .04, .5); arm(1.2, .2); body(8, 96, .24); foot(-52, 56); return [1.85, s, 0]; }
    arm(lerp(2.9, 1.1, u), lerp(.4, .2, u)); body(u * 26, 118 - u * 18, lerp(-.3, .42, u)); if (gnd1) { foot(-44, 44); o[1] = 118 - u * 18 + hop * 74; o[9] = hop * 92; o[12] = hop * 96; o[10] = -hop; } return [lerp(-.8 - w * .5, 2.1, u), 0, 1];
  }
  if (n === 1) { arm(lerp(2.2 + w * .5, 1.25, u), lerp(1.2, .1, u)); body(u * 18 - w * 12, 108 - u * 8, -w * .26 + u * .4); foot(lerp(-50, -72, u), lerp(34, 58, u), -u * .4); return [lerp(-1.1 - w * .5, 1.95, u), 0, 1]; }
  if (n === 2) { arm(lerp(-.4, 2.5, u), lerp(.4, .2, u)); body(u * 6 - w * 6, 98 + u * 26, .4 - u * .62); foot(-56, 44); return [lerp(3.3 + w * .3, .1, u), 0, 1]; }
  if (n === 3) { arm(lerp(3.1, .7, u), lerp(.6, .1, u)); body(u * 26 - w * 8, 124 - u * 36, lerp(-.34, .62, u)); foot(-60, 60); return [lerp(-1.3 - w * .5, 1.9, u), 0, 1]; }
  if (n === 4) { arm(-.4, 2.45); o[6] = lerp(-.7 - w * .5, 1.5, u); o[7] = lerp(1.9, .04, u); body(u * 32 - w * 12, 108 - u * 12, -w * .1 + u * .34); foot(-80 * u - 40 * (1 - u), 60 * u + 20, -u * .5); return [-1.1, 0, 0]; }
  if (n === 5) { const s = spinK(a, .02, .56); arm(1.45, .05); body(10, 102, .16); foot(-56, 56); return [1.62, s * 2, 0]; }
  arm(lerp(3.2, .6, u), lerp(.5, .1, u)); body(u * 28, 116 - u * 32, lerp(-.42, .68, u)); if (gnd1) { foot(-56, 56); o[1] = 116 - u * 32 + hop * 66; o[9] = hop * 72; o[12] = hop * 84; o[10] = -hop * .7; } return [lerp(-1.7 - w * .4, 2.05, u), 0, 1];
}
/* ---------- Đứng, chạy, nhảy ---------- */
function heroStand(b, st, o, T, br, idle, run, ph, sp, front) {
  if (b === 'lam') return null; const arm = (x, y) => { o[4] = x; o[5] = y; };
  if (b === 'luc') {
    if (st === 'idle') { const k = front ? 1 : qs(clamp((idle - .5) * 2.2, 0, 1)); if (k < 1) { o[1] -= (1 - k) * 4; arm(lerp(-.35, -.42, k), lerp(1.2, .5, k)); o[6] = lerp(.95, -.25, k); o[7] = lerp(.9, 1.55, k); return [lerp(1.35, -.1, k), 0, k < .3, k > .6]; } o[1] = 125 + br * 1.4; o[2] = -.05 + br * .012; arm(-.42 + br * .02, .5); o[6] = .12 + br * .03; o[7] = .5; o[8] = -24; o[11] = 16; return [-.1 + br * .008, 0, 0, 1]; }
    if (st === 'run') { o[1] += 5 * run; o[2] *= .72; arm(-.32 + Math.sin(ph * TAU) * .14, .55); return [1.78 + Math.sin(ph * TAU * 2) * .05, 0, 0]; }
    if (st === 'jump') return [2.2, 0, 0]; if (st === 'fly') { if (sp > 90) { arm(-.5, .2); return [1.45, 0, 0]; } return [1.1, 0, 0]; } if (st === 'dash') { arm(-.4, .3); return [1.6, 0, 0]; } return null;
  }
  if (st === 'idle') { const k = front ? 1 : qs(clamp(idle * 2.4, 0, 1)); o[1] = lerp(106, 121, k) + br * 2.4; o[2] = -.1 + br * .03; o[3] = .08; o[8] = lerp(-66, -38, k); o[11] = lerp(48, 30, k); o[16] = -.6; arm(-.34 + br * .03, 2.45); o[6] = front ? -.2 : .35 + br * .05; o[7] = front ? 1.7 : 1.1; return [-1.05 + br * .02, 0, 0, 1]; }
  if (st === 'run') { o[2] += .12 * run; o[1] -= 5 * run; arm(-.3, 2.45); return [-1.05 + Math.sin(ph * TAU * 2) * .07, 0, 0, 1]; }
  if (st === 'jump') { arm(-.2, 2.4); return [-1.1, 0, 0, 1]; } if (st === 'fly') { arm(-.4, .2); return [4.5, 0, 0]; } if (st === 'dash') { arm(-.7, .2); return [4.4, 0, 0]; } return null;
}
/* ---------- Động tác vui ---------- [tên, dài mấy giây, mặt] */
const EMO = { vay: ['Vẫy tay', 2.4, 3], cuoi: ['Cười lớn', 2.2, 3], khoe: ['Khoe dáng', 2.4, 5], nhay: ['Nhảy múa', 4.2, 3], ngoi: ['Ngồi nghỉ', 9e9, 0], mua: ['Múa vũ khí', 2, 0], thang: ['Ăn mừng', 2.2, 3] };
function heroEmo(b, k, t, o, wa) {
  const D = EMO[k][1], e = Math.min(1, t * 6), s = Math.sin; let W = null, sp = 0; o[17] = 0;
  if (k === 'vay') { o[6] = 1.85 + s(t * 11) * .1; o[7] = .7 + s(t * 11 + .6) * .35; o[15] = 2; o[2] = -.06; o[3] = .06 + s(t * 5.5) * .05; o[1] = 122 + Math.abs(s(t * 5.5)) * 3; }
  else if (k === 'cuoi') { const j = Math.abs(s(t * 13)); o[2] = -.24 + j * .05; o[3] = -.24 + j * .08; o[1] = 116 + j * 6; o[6] = .1; o[7] = 1.8; o[8] = -40; o[11] = 34; }
  else if (k === 'khoe') { const j = s(Math.min(1, t * 3) * 1.57); o[2] = -.12 * j; o[6] = 1.5 * j; o[7] = 2.1 + s(t * 7) * .1; o[1] = 114; o[8] = -58; o[11] = 46; o[7] = 1.95 + s(t * 7) * .12; }
  else if (k === 'nhay') { const p = t * 7.2, q = s(p); o[0] = q * 14; o[1] = 112 + Math.abs(Math.cos(p)) * 13; o[2] = q * .16; o[3] = -q * .22; o[4] = 1.6 + q * 1.1; o[5] = 1; o[6] = 1.6 - q * 1.1; o[7] = 1; o[8] = -34; o[9] = Math.max(0, q) * 26; o[11] = 30; o[12] = Math.max(0, -q) * 26; W = b === 'luc' ? t * 9 : .2 + q * .7; sp = t > 2 && t < 2.6 ? qs((t - 2) / .6) : 0; }
  else if (k === 'ngoi') { o[0] = -8; o[1] = 44 + s(t * 2) * 1.4; o[2] = -.16 + s(t * 2) * .012; o[3] = .1 + s(t * .7) * .06; o[8] = 58; o[9] = 0; o[10] = .5; o[11] = 86; o[12] = 0; o[13] = .55; o[16] = 1; o[4] = -.55; o[5] = .12; o[6] = .5; o[7] = .7; W = b === 'luc' ? 1.62 : b === 'xich' ? 4.6 : 4.55; }
  else if (k === 'mua') { o[4] = 1.5 + s(t * 5) * .5; o[5] = .4; o[6] = -.3; o[7] = 1.6; W = t < 1.5 ? wa + TAU * 3 * qs(clamp(t / 1.5, 0, 1)) : wa; }
  else if (k === 'thang') { const j = Math.abs(s(t * 6)) * (t < 1.2 ? 1 : 0); o[1] = 120 + j * 34; o[9] = j * 34; o[12] = j * 40; o[4] = 2.95; o[5] = .1; o[6] = 2.5 - j * .3; o[7] = .4; o[2] = -.1; o[3] = -.14; o[8] = -30; o[11] = 26; W = b === 'luc' ? 1.57 + t * 8 : .05; if (t > 1.2 && b === 'luc') W = .1; }
  return [W, sp, e, t > D];
}

/* ---------- Phụ kiện gắn khớp ---------- vẽ cùng nét mực với tranh gốc. pos theo tọa độ tranh. */
const HA = (() => {
  const { put, li, dk, ln, circ, el, gem } = GA, sh = (d, c, o) => (x => put(x, d, c, o)), T = c => c || '#d9a441';
  return {
    /* kính bay của Nhân Tộc */
    kinh: { b: 1, box: [212, 108, 404, 200], z: 1.004, hs: .35, d(x) { ln(x, 'M218 176C236 146 290 126 322 136C352 128 378 144 384 160', '#1a1420', 17); ln(x, 'M218 176C236 146 290 126 322 136C352 128 378 144 384 160', '#7a4a2c', 11.5); ln(x, 'M220 173C238 144 290 124 322 133', '#b67a48', 3, .8); for (const [X, Y, r, a] of [[305, 137, 21, -.16], [354, 142, 17, .2]]) { put(x, el(X, Y, r, r * .86, a), '#d8a53c', { w: 2.6, g: [X - r, Y - r, X + r, Y + r], m: 1 }); put(x, el(X, Y, r * .68, r * .56, a), '#3aa9f0', { w: 1.6, g: [X - r, Y - r, X + r * .6, Y + r] }); ln(x, `M${X - r * .4} ${Y + 2}L${X - 1} ${Y - r * .38}M${X - r * .05} ${Y + 5}L${X + r * .28} ${Y - r * .24}`, '#ffffff', 2.6, .85); } } },
    /* sừng gỗ đâm chồi của Mộc Tộc */
    sung: { b: 1, box: [212, 10, 372, 128], z: .96, hs: .5, d(x) { const w = '#8a5a34', br = (d, k) => { ln(x, d, '#1a1014', k + 5); ln(x, d, w, k); ln(x, d, li(w, .4), k * .3, .7); }; br('M322 112C326 84 344 66 346 38', 8); br('M336 76C348 70 356 62 360 48', 5.5); br('M276 114C268 84 246 70 240 34', 9.5); br('M262 82C250 78 236 78 224 66', 6.5); br('M249 58C258 48 262 40 262 26', 5.5); const lf = (X, Y, a, s, c = '#7ed957') => { x.save(); x.translate(X, Y); x.rotate(a); x.scale(s, s); put(x, 'M0 0C4 -12 16 -16 28 -12C24 0 12 8 0 0Z', c, { w: 2.2, g: [4, -14, 20, 4] }); ln(x, 'M2 -1L22 -9', dk(c, .45), 1.4, .7); x.restore(); }; lf(240, 36, -1.9, 1); lf(240, 34, -.7, .9, '#a6ec6a'); lf(224, 67, -2.6, .85); lf(262, 28, -.9, .85); lf(346, 40, -1.5, .85, '#a6ec6a'); lf(360, 49, -.6, .8); lf(250, 60, -2.5, .6, '#ffb7d0'); } },
    /* cặp sừng than hồng của Hỏa Tộc: chiếc xa sau tóc, chiếc gần trước tóc */
    than1: { b: 1, box: [330, 30, 420, 130], z: .96, hs: .4, d(x) { put(x, 'M350 122C352 92 366 66 398 44C394 74 390 96 374 126Z', '#5a2530', { w: 3, g: [354, 122, 398, 48] }); put(x, 'M376 76C382 64 388 54 398 44C396 60 394 70 390 82Z', '#ff9a3c', { w: 1, g: [380, 80, 398, 44] }); } },
    than2: { b: 1, box: [196, 50, 296, 170], z: 1.004, hs: .4, d(x) { put(x, 'M262 152C236 150 212 128 208 66C224 92 240 108 278 122C284 134 276 150 262 152Z', '#4a1f2b', { w: 3.2, g: [268, 150, 212, 76] }); ln(x, 'M250 146C254 136 258 128 264 118M234 134C238 126 242 118 246 108M221 116C224 110 227 104 229 96', '#1c0a12', 2.6, .7); put(x, 'M213 92C210 84 208 76 208 66C214 76 220 84 228 92C224 98 217 98 213 92Z', '#ffa43c', { w: 1, g: [208, 66, 224, 98] }); } },
    /* mũ: vành trán theo bậc, cao bậc thì có cánh rồi thành vương miện */
    mu: { b: 1, box: [208, 66, 416, 204], z: 1.006, hs: .2, d(x, t, c) { const A = 'M222 172C250 150 316 140 392 164L390 180C322 158 258 166 226 188Z'; if (t > 5) { for (const [X, h, l] of [[262, 40, 0], [306, 54, 3], [350, 42, 6]]) put(x, `M${X - 15} ${158 - l}L${X} ${158 - h - l}L${X + 15} ${157 - l + (X > 330 ? 6 : 0)}Z`, c, { w: 2.6, g: [X - 10, 100, X + 12, 160], m: 1 }); } if (t > 2) { const f = (a, l, k) => { x.save(); x.translate(238, 170); x.rotate(a); put(x, `M0 0C${l * .3} -11 ${l * .8} -11 ${l} 0C${l * .7} 7 ${l * .3} 9 0 0Z`, li(c, k), { w: 2.2, g: [0, -10, l, 8] }); x.restore(); }; f(-2.05, 58, .5); f(-2.4, 50, .38); f(-2.78, 40, .24); } put(x, A, c, { w: 3, g: [230, 150, 380, 186], m: 1 }); ln(x, 'M232 176C268 158 322 152 384 169', li(c, .7), 2, .8); gem(x, 340, 162, t > 5 ? 11 : 8.5, t > 5 ? '#ff4d6d' : t > 2 ? '#48c8ff' : '#8ce05a'); } },
    /* giáp vai theo tộc và bậc */
    vaiL: { b: 'v', box: [-42, -40, 40, 40], z: 1.012, d(x, t, c) { put(x, 'M-32 14C-36 -14 -14 -32 8 -28C28 -24 34 -4 28 14C10 22 -14 24 -32 14Z', c, { w: 3, g: [-24, -28, 24, 22], m: 1 }); if (t > 3) put(x, 'M-34 22C-30 10 24 8 30 20C20 34 -20 36 -34 22Z', dk(c, .12), { w: 2.6, g: [-24, 8, 24, 34], m: 1 }); if (t > 1) { x.save(); x.translate(-2, -5); x.scale(.95, .95); put(x, 'M0 -12L3.6 -4L12 -3L5.6 2.8L7.6 11L0 6.6L-7.6 11L-5.6 2.8L-12 -3L-3.6 -4Z', '#ffd86a', { w: 1.6, g: [-8, -10, 8, 10] }); x.restore(); } } },
    vaiM: { b: 'v', box: [-46, -44, 44, 44], z: 1.012, d(x, t, c) { const g = '#5fbf4a', f = (a, l, q) => { x.save(); x.translate(4, -12); x.rotate(a); put(x, `M0 0C${l * .25} -13 ${l * .75} -12 ${l} 2C${l * .7} 12 ${l * .25} 12 0 0Z`, q, { w: 2.6, g: [0, -10, l, 10] }); ln(x, `M4 0L${l * .84} 2`, dk(q, .4), 1.6, .7); x.restore(); }; f(2.75, 42, dk(g, .2)); f(2.25, 44, g); f(1.72, 42, li(g, .12)); f(1.15, 36, li(g, .24)); put(x, circ(4, -13, 9), c, { w: 2.2, g: [-4, -20, 12, -4], m: 1 }); if (t > 3) gem(x, 4, -13, 5.4, '#ffd86a'); } },
    vaiH: { b: 'v', box: [-54, -58, 48, 44], z: 1.012, d(x, t, c) { const q = '#5a2530'; for (const [X, Y, a, l] of [[-22, -16, -2.5, 28], [-4, -26, -1.8, 32], [16, -20, -1.05, 26]]) { x.save(); x.translate(X, Y); x.rotate(a); put(x, `M-2 -8L${l} 0L-2 8Z`, '#ff8a3c', { w: 2.4, g: [0, -6, l, 6] }); x.restore(); } put(x, 'M-38 16C-44 -16 -18 -34 6 -31C32 -28 40 -6 34 16C12 26 -18 28 -38 16Z', q, { w: 3.2, g: [-28, -30, 28, 24], m: 1 }); put(x, 'M-39 14C-20 24 14 24 35 13L35 21C14 33 -20 33 -39 22Z', c, { w: 2.4, g: [-30, 10, 30, 30], m: 1 }); if (t > 3) gem(x, -2, -6, 8, '#ffb03c'); } },
    khien: { b: 6, box: [-44, -48, 44, 50], z: .985, d(x, t, c) { put(x, 'M0 -42C16 -34 28 -32 38 -32C40 4 28 32 0 46C-28 32 -40 4 -38 -32C-28 -32 -16 -34 0 -42Z', c, { w: 3.2, g: [-30, -36, 30, 40], m: 1 }); put(x, 'M0 -30C11 -24 20 -23 27 -23C28 2 19 22 0 33C-19 22 -28 2 -27 -23C-20 -23 -11 -24 0 -30Z', dk(c, .35), { w: 1.8, g: [-20, -28, 20, 30] }); gem(x, 0, -1, t > 4 ? 11 : 8, t > 4 ? '#ffd23f' : '#6fd8ff'); } },
    canhc: { b: 'f', box: [-46, -34, 10, 18], z: .97, d(x, t, c) { for (const [a, l] of [[-2.35, 40], [-2.7, 34], [-3.05, 26]]) { x.save(); x.rotate(a); put(x, `M0 0C${l * .3} -8 ${l * .8} -8 ${l} 0C${l * .7} 6 ${l * .3} 6 0 0Z`, li(c, .45), { w: 1.8, g: [0, -8, l, 6] }); x.restore(); } } },
  };
})();
const haTex = (k, t, c) => texOf('ha' + k + (t ?? '') + (c || ''), () => { const [a, b, r, q] = HA[k].box, z = 1.6, v = cvOf((r - a) * z, (q - b) * z), x = v.getContext('2d'); x.scale(z, z); x.translate(-a, -b); HA[k].d(x, t ?? 0, c || '#d9a441'); return v; });
/* áo choàng: vải chạy vật lý, vẽ theo tộc */
const capeTex = b => texOf('ac' + b, () => {
  const v = cvOf(192, 320), x = v.getContext('2d'), { put, ln, li, dk } = GA; x.scale(1.92, 1.92);
  if (b === 'luc') { const lf = (X, Y, a, l, c) => { x.save(); x.translate(X, Y); x.rotate(a); put(x, `M0 0C${l * .2} -${l * .3} ${l * .8} -${l * .28} ${l} 0C${l * .8} ${l * .28} ${l * .2} ${l * .3} 0 0Z`, c, { w: 2.2, g: [0, -10, l, 12] }); ln(x, `M4 0L${l * .86} 0`, dk(c, .45), 1.6, .7); x.restore(); }; const C = ['#2f7d3c', '#3f9b48', '#5cb84f', '#79d058']; for (let r = 4; r >= 0; r--) { const Y = 6 + r * 26, w = 20 + r * 11, n = 3 + (r > 2); for (let i = 0; i < n; i++) lf(50 + (i / (n - 1) - .5) * w * 1.1, Y, 1.57 - (i / (n - 1) - .5) * .7, 46, C[(r + i) % 4]); } }
  else { const c = '#8c1f2c'; for (const [d, q] of [['M36 4L64 4C78 46 88 92 92 158L78 142L72 164L62 138L54 150C54 100 50 60 36 4Z', dk(c, .28)], ['M34 4L56 4C62 50 60 96 54 152L42 134L34 160L24 136L8 152C16 98 26 56 34 4Z', c]]) put(x, d, q, { w: 3, g: [30, 0, 70, 160] }); ln(x, 'M39 12C36 60 28 100 17 138M50 12C54 60 52 100 47 134M66 24C74 66 80 100 82 134', '#ffb03c', 2.6, .9); ln(x, 'M44 20C44 70 40 100 34 140', dk(c, .5), 1.8, .7); }
  return v;
});
const gUnit = new T3.PlaneGeometry(1, 1);
function heroGear(O, L, b) {
  const PX = HERO_H / HR, list = [], tex = [], mk = (k, t, c) => { const tx = haTex(k, t, c), H = HA[k], [a, q, r, s] = H.box, m = new T3.Mesh(gUnit, paintMat(tx)), g = new T3.Group(); tx.ref++; tex.push(tx); for (const u of ['uFlash', 'uTint', 'a']) m.material.uniforms[u] = O.mat.u[u]; m.frustumCulled = false; m.renderOrder = H.z; const hd = H.b === 1 ? .87 : 1; m.scale.set((r - a) * hd * PX, (s - q) * hd * PX, 1); if (H.b === 1) m.position.set(((a + r) / 2 - 291) * hd * PX, (238 - (q + s) / 2) * hd * PX, 0); else m.position.set((a + r) / 2 * PX, -(q + s) / 2 * PX, 0); g.add(m); O.body.add(g); list.push([g, H, m]); return g; };
  if (b === 'lam' && !L.mu) mk('kinh'); if (b === 'luc') mk('sung'); if (b === 'xich') { mk('than1'); mk('than2'); }
  if (L.mu) mk('mu', L.mu[0] > 5 ? 6 : L.mu[0] > 2 ? 3 : 0, TIER_C[L.mu[0]]); if (L.va) mk({ lam: 'vaiL', luc: 'vaiM', xich: 'vaiH' }[b], L.va[0], TIER_C[L.va[0]]); if (L.kh) mk('khien', L.kh[0], TIER_C[L.kh[0]]);
  let feet = null; if (L.gi && L.gi[0] > 4) { feet = [mk('canhc', 0, TIER_C[L.gi[0]]), mk('canhc', 0, TIER_C[L.gi[0]])]; feet[1].f = 1; }
  /* áo choàng */
  let cp = null; if (b !== 'lam') { const tx = capeTex(b), M = 9, g = new T3.BufferGeometry(), p = new Float32Array((M + 1) * 6), uv = [], ix = []; tx.ref++; tex.push(tx); for (let i = 0; i <= M; i++) { uv.push(0, 1 - i / M, 1, 1 - i / M); if (i < M) { const a = i * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } g.setAttribute('position', new T3.BufferAttribute(p, 3).setUsage(T3.DynamicDrawUsage)); g.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const m = new T3.Mesh(g, paintMat(tx)); m.material.side = T3.DoubleSide; for (const u of ['uFlash', 'uTint', 'a']) m.material.uniforms[u] = O.mat.u[u]; m.frustumCulled = false; m.renderOrder = .93; O.body.add(m); cp = { g, p, m, M, C: null, N: 7, t: rnd(9) }; }
  const at1 = b === 'luc' ? [258, 226] : [268, 306], LN = b === 'luc' ? 21 : 19, WD = b === 'luc' ? [20, 52] : [22, 50];
  return {
    step(B, S1, dt, d, sp, X, Y, wp, un, hx, hy, k0) {
      for (const [g, H] of list) { let q, r, x = 0, y = 0; if (H.b === 1) { q = B[1]; r = -Math.atan2(q[2], q[3]); x = hx * H.hs * .5; y = hy * H.hs * .5; } else if (H.b === 'v') { q = B[2]; r = -(-Math.atan2(q[2], -q[3])) * .42; } else if (H.b === 'f') { q = B[g.f ? 13 : 10]; r = Math.atan2(q[3], q[2]) * .8; x = -9; y = 6; } else { q = B[6]; r = Math.atan2(q[3], q[2]) * .35; x = q[2] * 24; y = q[3] * 24; } g.position.set((q[0] + x) * PX, (q[1] + y) * PX, 0); g.rotation.z = r; }
      if (!cp) return; const c = cp, a0 = wp(S1(at1)), L1 = LN * k0, h = Math.min(dt, .033) || .001; c.t += dt; if (!c.C || Math.hypot(c.C[0].x - a0[0], c.C[0].y - a0[1]) > 300) c.C = Array.from({ length: c.N }, (_, i) => ({ x: a0[0] - d * i * 5, y: a0[1] - i * L1, ox: a0[0] - d * i * 5, oy: a0[1] - i * L1 }));
      const P0 = c.C, fr = Math.exp(-4 * h); P0.forEach((p, i) => { if (!i) { p.x = p.ox = a0[0]; p.y = p.oy = a0[1]; return; } const vx = (p.x - p.ox) * fr, vy = (p.y - p.oy) * fr; p.ox = p.x; p.oy = p.y; p.x += vx + (-d * (190 + sp * 3.6) + Math.sin(c.t * 2.3 - i * .8) * 170) * h * h; p.y += vy + (-1500 + Math.min(900, sp * 3.4) + Math.sin(c.t * (4 + sp * .025) - i) * (150 + sp * 3)) * h * h; });
      for (let e = 0; e < 4; e++) for (let i = 1; i < c.N; i++) { const p = P0[i], o = P0[i - 1], ex = p.x - o.x, ey = p.y - o.y, l = Math.hypot(ex, ey) || 1, m = (l - L1) / l * (i === 1 ? 1 : .5); p.x -= ex * m; p.y -= ey * m; if (i > 1) { o.x += ex * m; o.y += ey * m; } const bx = (p.x - a0[0]) * d; if (bx > -2 - i * 2.4) p.x = a0[0] - d * (2 + i * 2.4); const fl = Y + 5; if (p.y < fl) p.y = fl; }
      for (let i = 0; i <= c.M; i++) { const f = i / c.M * (c.N - 1), j = Math.min(c.N - 2, f | 0), t = f - j, p = P0[j], n = P0[j + 1], q0 = P0[Math.max(0, j - 1)], q1 = P0[Math.min(c.N - 1, j + 2)], tx = lerp(n.x - q0.x, q1.x - p.x, t), ty = lerp(n.y - q0.y, q1.y - p.y, t), l = Math.hypot(tx, ty) || 1, w = lerp(WD[0], WD[1], Math.sqrt(i / c.M)) * k0, nx = -ty / l * w * d, ny = tx / l * w * d, X1 = lerp(p.x, n.x, t), Y1 = lerp(p.y, n.y, t); for (const e of [0, 1]) { const s = e ? 1 : -1, z = un([X1 + nx * s, Y1 + ny * s]), o = (i * 2 + e) * 3; c.p[o] = z[0] * PX; c.p[o + 1] = z[1] * PX; } } c.g.attributes.position.needsUpdate = true;
    },
    dispose() { tex.forEach(t => t.ref--); list.forEach(([, , m]) => m.material.dispose()); if (cp) { cp.g.dispose(); cp.m.material.dispose(); } },
  };
}
/* cán thương của Mộc Tộc */
const shaftTex = () => texOf('canthuong', () => { const v = cvOf(48, 640), x = v.getContext('2d'), { put, ln } = GA; x.scale(1.6, 1.6); put(x, 'M10 6L20 6L20 392L15 399L10 392Z', '#8a5a34', { w: 2.4, g: [8, 0, 22, 0] }); for (const Y of [120, 132, 144, 156, 168, 240, 252, 264]) ln(x, `M10 ${Y}L20 ${Y - 6}`, '#4ea64a', 4); for (const Y of [12, 384]) put(x, `M8 ${Y}H22V${Y + 9}H8Z`, '#e0b04a', { w: 1.8, g: [8, 0, 22, 0], m: 1 }); return v; });
