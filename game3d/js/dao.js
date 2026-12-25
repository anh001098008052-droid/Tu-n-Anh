/* CÁC VÙNG ĐẤT MỚI: phần nối thêm của đảo chính và bảy đảo quanh biển. Tệp này chỉ lo hình đất, màu đất, hồ, dòng dung nham; cây và nhà nằm ở canh.js */
/* ngẫu nhiên riêng của phần mới: đổi ở đây không xê dịch cây, đá, nhà đã có */
let hatD = 90417; const rd = (a = 1, b) => { hatD = (hatD * 1664525 + 1013904223) >>> 0; const v = hatD / 4294967296; return b === undefined ? v * a : a + v * (b - a); };
const DAOM = [
  { k: 'tuyet', ten: 'Băng Sơn', x: -200, z: -1480, r: 350 }, { k: 'lua', ten: 'Hỏa Sơn', x: 1470, z: -560, r: 330 }, { k: 'cat', ten: 'Sa Mạc Cổ Mộ', x: -1290, z: 1060, r: 380 }, { k: 'dao', ten: 'Đảo Hoa Đào', x: -1600, z: -330, r: 330 },
  { k: 'thanh', ten: 'Kinh Thành', x: 1080, z: 1120, r: 400 }, { k: 'nam', ten: 'Rừng Nấm Sáng', x: 1000, z: -1480, r: 290 }, { k: 'sanho', ten: 'Vòng San Hô', x: 120, z: 1220, r: 190 }];
const DAOK = Object.fromEntries(DAOM.map(d => [d.k, d]));
/* vùng nối thêm của đảo chính: tâm và bán kính */
const VUNGM = { ruong: [-600, -120, 175], sen: [600, 70, 62], truc: [560, -270, 150], thong: [60, -600, 220] };
/* đất đảo chính lấn ra biển ở ba phía bắc, tây, đông; bờ nam có bến cá và hải đăng nên giữ nguyên */
const lanBo = a => { let d = Math.abs(a - 1.22); if (d > Math.PI) d = TAU - d; return ss(.88, 1.55, d) * 335; };
/* hồ: x, z, bán kính mặt nước, cao độ mặt nước */
const HOM = [{ x: 22, z: -18, r: 76, y: 7.2 }, { x: VUNGM.sen[0], z: VUNGM.sen[1], r: 66, y: 7 }, { x: DAOK.cat.x - 70, z: DAOK.cat.z + 60, r: 36, y: 6 }, { x: DAOK.nam.x + 20, z: DAOK.nam.z + 40, r: 44, y: 9 }];
/* cột đá vôi của Đảo Hoa Đào: x, z (so với tâm đảo), bán kính, cao */
const COTDA = [[-150, -90, 34, 92], [-96, -168, 26, 74], [-205, 14, 24, 66], [-130, 60, 17, 48], [128, -128, 36, 104], [196, -60, 22, 62], [168, 58, 29, 82], [84, 176, 23, 58], [-60, 190, 28, 76], [-250, -120, 18, 54], [262, 40, 19, 57], [236, 160, 24, 70], [-190, 168, 20, 60], [20, -262, 25, 72], [-20, 296, 18, 52], [-318, 60, 22, 63], [330, -110, 21, 66], [64, -196, 15, 44]];
/* dung nham: ba dòng từ miệng núi lửa ra biển */
const LAVA = { y: 104, r: 40, goc: [.5, 2.5, 4.55] }, gocLava = (i, d) => LAVA.goc[i] + .24 * Math.sin(d * .021 + i * 2.1) + .1 * Math.sin(d * .05 + i);
const xaLava = (u, v, d) => { let m = 99; const a = Math.atan2(v, u); for (let i = 0; i < 3; i++) { let e = Math.abs(a - gocLava(i, d)) % TAU; if (e > Math.PI) e = TAU - e; m = Math.min(m, e * d); } return m; };
/* phố trong kinh thành: nửa cạnh tường, trục đường chính (theo trục x và z, so với tâm đảo) */
const PHO = { n: 168, y: 13, dx: [-108, -56, 0, 56, 108], dz: [-92, -30, 34, 98] };
/* nền phẳng: x, z so với tâm đảo, bán kính, cao độ */
const SANM = { tuyet: [[104, 158, 40, 12], [-96, 150, 58, 8]], lua: [[-150, 196, 30, 9]], cat: [[96, -86, 62, 14], [-70, 60, 78, 7.6], [-14, -21, 15, 9.4], [-39, -45, 15, 9.8], [30, 20, 13, 11], [-62, -64, 24, 10]], dao: [[0, 14, 52, 11]], thanh: [], nam: [[-96, -40, 30, 17], [20, 40, 64, 10.4]], sanho: [] };
function caoDao(D, x, z) {
  const u = x - D.x, v = z - D.z, r = D.r, d = Math.hypot(u, v), a = Math.atan2(v, u), k = D.k, bo = r * (.8 + .09 * Math.sin(a * 3 + r) + .055 * Math.sin(a * 5 + r * 2)) + fbm(x * .0075, z * .0075, 4) * r * .34, m = clamp((bo - d) / (r * .42), -1.2, 1);
  if (k === 'sanho') { const w = fbm(x * .02, z * .02, 3) * 26, q = (d - 118 + w) / 25, cua = ss(.5, .22, Math.abs(((a - .9 + Math.PI * 3) % TAU) - Math.PI)); return lerp(d < 118 ? -3.2 + fbm(x * .05, z * .05, 3) * 3 : Math.max(-24.4, -3 - (d - 118) * .16), 4.4 + fbm(x * .03, z * .03, 3) * 3, Math.exp(-q * q) * (1 - cua * .95)); }
  if (m <= -1.19 && k !== 'dao') return -24.4;
  let h = m > 0 ? 1.2 + 11 * ss(0, 1, m) + m * 2 : m * 20 - .4; const t = ss(.05, .6, m), n1 = fbm(x * .011 + 9, z * .011, 5);
  if (k === 'tuyet') { h += n1 * 20 * t; const n = ss(215, 0, Math.hypot(u + 26, v + 62)); h += n ** 1.9 * 175 * (.55 + .6 * ridge(x * .0085 + 7, z * .0085, 5)) + ridge(x * .021, z * .021, 4) * 20 * n; const n2 = ss(120, 0, Math.hypot(u - 170, v + 40)); h += n2 ** 1.8 * 72 * (.6 + .6 * ridge(x * .012, z * .012, 4)); }
  else if (k === 'lua') { h += (n1 * 12 + ridge(x * .017, z * .017, 4) * 9) * t; const e = d + fbm(x * .02, z * .02, 3) * 22, q = ss(232, 44, e); h += q ** 1.7 * 128 + ridge(x * .024 + 4, z * .024, 4) * 15 * q * (1 - q * .6); if (e < 60) h = lerp(LAVA.y - 6, h, ss(34, 58, e)); const l = xaLava(u, v, Math.max(d, 8)); if (d < 78) h = lerp(h, Math.min(h, LAVA.y - 2.5), ss(17, 7, l)); else h -= ss(15, 4, l) * 5 * ss(.02, .2, m); }
  else if (k === 'cat') { const dg = 1 - Math.abs(ns(u * .0125 + v * .004 + fbm(x * .008, z * .008, 2) * 1.6, v * .006 + 3) * 1.7); h += t * (6 + dg ** 2.4 * 23 + ns(x * .035, z * .05) * 2.2 + n1 * 7); for (const [p, q, R, H] of [[-210, -120, 34, 42], [-150, -190, 26, 34], [210, 90, 30, 38], [170, 172, 22, 27]]) { const e = Math.hypot(u - p, v - q) + fbm(x * .035, z * .035, 3) * 16; if (e < R * 1.5) h = lerp(h, H + 8 + fbm(x * .05, z * .05, 2) * 4, ss(R * 1.12, R * .78, e)); } }
  else if (k === 'dao') { h += n1 * 15 * t; for (const [p, q, R, H] of COTDA) { const e = Math.hypot(u - p, v - q); if (e < R * 1.7) { const w = e + fbm(x * .045 + p, z * .045, 3) * R * .7; h = lerp(h, H * (.8 + .32 * ss(R * .8, 0, w)) + fbm(x * .06, z * .06, 3) * 7, ss(R * 1.04, R * .7, w)); } } }
  else if (k === 'thanh') { h += n1 * 14 * t; const e = Math.max(Math.abs(u), Math.abs(v)); h = lerp(h, PHO.y, ss(236, 186, e) * ss(330, 270, d)); /* gò hoàng cung */ h = lerp(h, PHO.y + 5, ss(66, 58, Math.abs(u)) * ss(48, 40, Math.abs(v + 128))); }
  else if (k === 'nam') { h += (n1 * 26 + 6 + ridge(x * .012 + 2, z * .012, 4) * 12) * t; }
  for (const [p, q, R, y] of SANM[k]) { const e = Math.hypot(u - p, v - q); if (e < R * 1.9) h = lerp(h, y, ss(R * 1.9, R, e)); }
  if (k === 'cat') h = lerp(h, 1.5, ss(40, 16, Math.hypot(u + 70, v - 60) + fbm(x * .04, z * .04, 2) * 9)); if (k === 'nam') h = lerp(h, 4.6, ss(50, 20, Math.hypot(u - 20, v - 40) + fbm(x * .04, z * .04, 2) * 12));
  return h;
}
/* phần nối thêm của đảo chính, gọi sau khi có hình đất gốc */
function caoNoi(x, z, h) {
  { const [a, b, r] = VUNGM.thong, d = Math.hypot((x - a) * .7, z - b); if (d < r * 1.5) h += ss(r * 1.5, r * .3, d) * (16 + 34 * ridge(x * .0085 + 5, z * .0085, 4)); }
  { const [a, b, r] = VUNGM.ruong, d = Math.hypot(x - a, (z - b) * .92) + fbm(x * .012, z * .012, 3) * 60; if (d < r * 1.25) { /* bậc thang: mỗi bậc cao 2,6 mét, mặt phẳng, bờ dốc */ const g = 8 + 34 * ss(r * 1.1, r * .1, d) + fbm(x * .01 + 4, z * .01, 2) * 9, t = g / 2.6, i = Math.floor(t), f = t - i; h = lerp(h, (i + ss(.74, .98, f)) * 2.6, ss(r * 1.25, r * .98, d)); } }
  { const [a, b, r] = VUNGM.sen, d = Math.hypot(x - a, (z - b) * 1.15) + fbm(x * .03, z * .03, 3) * 22; h = lerp(h, 8.3 + fbm(x * .02, z * .02, 2) * 2, ss(150, 74, d)); h = lerp(h, 3.4, ss(64, 40, d)); }
  return h;
}
/* ---- màu ---- p: [cỏ, vàng] trả về để trồng cỏ */
const MAUD = {}; const mD = s => MAUD[s] || (MAUD[s] = new T.Color(s));
function mauDao(D, x, z, h, ny, c, p) {
  const k = D.k, u = x - D.x, v = z - D.z, d = Math.hypot(u, v), n1 = fbm(x * .02, z * .02, 3), n2 = fbm(x * .09 + 5, z * .09, 2), cat = ss(4.4 + n1 * 3, 2.4 + n1 * 3, h), doc = ss(.82, .64, ny + n2 * .1); p[0] = 0; p[1] = 0; p[2] = 255;
  if (k === 'tuyet') { c.copy(mD('#e9f0fb')).lerp(mD('#c9d9ee'), ss(-.1, .3, n1)); c.lerp(mD('#9fb4c8'), cat * .8); const da = ss(.74, .56, ny + n2 * .16); c.lerp(mD(n1 > 0 ? '#5d6672' : '#7c8794'), da); const e = Math.hypot(u + 96, v - 150) + n2 * 10; c.lerp(mD('#7fc4e2'), ss(58, 50, e) * .92); c.lerp(mD('#dff4ff'), ss(58, 50, e) * ss(.12, .2, Math.abs(ns(x * .11, z * .11))) * .25); if (h > 60) c.lerp(mD('#8fd0ee'), ss(.3, .5, n2 + .2) * da * .7); }
  else if (k === 'lua') { c.copy(mD('#3a3230')).lerp(mD('#574741'), ss(-.2, .25, n1)); c.lerp(mD('#241f20'), doc * .8); c.lerp(mD('#7a4432'), ss(.12, .4, n2) * .45); c.lerp(mD('#2b2626'), cat * .9); const l = xaLava(u, v, Math.max(d, 8)); c.lerp(mD('#120d0d'), ss(16, 6, l) * .85); c.lerp(mD('#8a5a2c'), ss(.18, .34, n1) * ss(28, 70, h) * .35); p[0] = ss(.12, .28, n1) * ss(22, 10, h) * (1 - cat) * (1 - doc) * .5; p[1] = 1; }
  else if (k === 'cat') { c.copy(mD('#d8ab7b')).lerp(mD('#c18f5e'), ss(-.2, .3, n1)); c.lerp(mD('#e6c598'), ss(.05, .35, n2) * .5); c.lerp(mD('#a4694a'), ss(.80, .60, ny + n2 * .06)); if (h > 28) c.lerp(mD(((h * .32 + n1 * 2) % 1 + 1) % 1 > .5 ? '#b5683f' : '#d08a52'), .6); const e = Math.hypot(u + 70, v - 60) + n2 * 14, o = ss(66, 44, e); c.lerp(mD('#7f9340'), o * .85); c.lerp(mD('#8a7a4c'), ss(6.9, 6, h) * o); p[0] = o * ss(6.2, 6.8, h) * .9; const f = Math.hypot(u - 96, v + 86); c.lerp(mD('#b99a6c'), ss(64, 56, f) * .7); }
  else if (k === 'dao') { c.copy(mD('#86a34a')).lerp(mD('#5f8a3c'), ss(-.2, .25, n1)); c.lerp(mD('#efb7c4'), ss(.02, .22, fbm(x * .03 + 4, z * .03, 2)) * .38 * (1 - doc)); c.lerp(mD('#d9cfa8'), cat); const da = ss(.8, .6, ny + n2 * .1); c.lerp(mD(n2 > .04 ? '#a9a89c' : '#7f8078'), da); c.lerp(mD('#5b7a3c'), da * ss(.1, .3, n1 + n2 * .6) * .55); p[0] = (1 - cat) * (1 - da) * (Math.hypot(u, v - 14) < 26 ? 0 : 1); p[1] = .12; }
  else if (k === 'thanh') { c.copy(mD('#7f9a44')).lerp(mD('#5c8236'), ss(-.2, .25, n1)); c.lerp(mD('#e3cf9c'), cat); c.lerp(mD('#8b847a'), doc); const e = Math.max(Math.abs(u), Math.abs(v)), tr = ss(PHO.n + 6, PHO.n, e); let du = ss(50, 46, Math.abs(u)) * ss(36, 40, v) * ss(96, 92, v); for (const a of PHO.dx) du = Math.max(du, ss(a ? 7.5 : 11, a ? 5.5 : 9, Math.abs(u - a)) * ss(PHO.n + (a || v < 0 ? 0 : 70), PHO.n - 4, Math.abs(v))); for (const b of PHO.dz) du = Math.max(du, ss(7.5, 5.5, Math.abs(v - b)) * ss(PHO.n + (b === 34 ? 80 : 0), PHO.n - 4, Math.abs(u))); if (Math.abs(u) < 62 && Math.abs(v + 128) < 44) du = 1; c.lerp(mD('#a08a64'), tr * .55); c.lerp(mD((Math.floor(x / 3.1) + Math.floor(z / 3.1)) & 1 ? '#a69c8c' : '#b3aa9a'), du); p[0] = (1 - cat) * (1 - doc) * (1 - du) * (1 - tr * .7); p[1] = .15; }
  else if (k === 'nam') { c.copy(mD('#3f6b52')).lerp(mD('#2c5048'), ss(-.2, .25, n1)); c.lerp(mD('#5a6f8f'), ss(.1, .35, n2) * .4); c.lerp(mD('#8f9a92'), cat); c.lerp(mD('#4a4a5e'), doc); p[0] = (1 - cat) * (1 - doc) * ss(9, 9.6, Math.hypot(u - 20, v - 40) < 52 ? h : 99); }
  else { c.copy(mD('#f0e2bd')).lerp(mD('#dfcb9a'), ss(-.2, .3, n1)); c.lerp(mD('#7f9a4a'), ss(3.4, 4.4, h + n2 * 2) * .8); p[0] = ss(3.6, 4.4, h + n2 * 2) * .9; c.lerp(mD('#7fc9bd'), ss(.2, -1.6, h) * .6); }
  c.lerp(mD(k === 'lua' ? '#2a2424' : k === 'tuyet' ? '#8fa9b8' : '#b99f6c'), ss(.9, .1, h) * (k === 'sanho' ? .3 : .8)); c.lerp(mD(k === 'sanho' ? '#7fb8a8' : '#8a9a78'), ss(-1, -7, h));
}
/* màu phần nối thêm của đảo chính; trả hệ số cỏ */
function mauNoi(x, z, h, ny, c) { let g = 1; { const [a, b, r] = VUNGM.ruong, d = Math.hypot(x - a, (z - b) * .92) + fbm(x * .012, z * .012, 3) * 60, k = ss(r * 1.1, r * .95, d); if (k > 0 && h > 7) { const i = Math.floor(h / 2.6 + .3), q = ((Math.sin(i * 12.9 + Math.floor((x + z * .3) / 46) * 7.1) * 437) % 1 + 1) % 1, bo = ss(.95, .8, ny); c.lerp(mD(q < .34 ? '#d8b648' : q < .78 ? '#8db23e' : '#6f8f7c'), k * .85); c.lerp(mD('#5e6b34'), bo * k * .8); g = 1 - k * (q < .78 ? .1 : 1) * .9 - bo * k * .1; } } return g; }
const daoTai = (x, z, k = 1.15) => { for (const D of DAOM) if ((x - D.x) ** 2 + (z - D.z) ** 2 < (D.r * k) ** 2) return D; return null; };
const vungTai = (x, z) => { const D = daoTai(x, z, 1.05); if (D) return D.k; for (const k in VUNGM) { const [a, b, r] = VUNGM[k]; if (Math.hypot(x - a, z - b) < r * 1.3) return k; } return Math.hypot(x, z) < 900 ? 'chinh' : 'bien'; };
/* mặt nước tại một điểm: hồ nào phủ lên đó, không có thì là mực biển */
const nuocTai = (x, z) => { for (const o of HOM) if ((x - o.x) ** 2 + (z - o.z) ** 2 < o.r * o.r) return cao(x, z) < o.y ? o.y : 0; return 0; };
/* mặt dung nham: 0 là không có */
const lavaTai = (x, z) => { const D = DAOK.lua, u = x - D.x, v = z - D.z, d = Math.hypot(u, v); if (d > D.r) return 0; if (d < LAVA.r) return LAVA.y; const h = cao(x, z); return h > .3 && xaLava(u, v, d) < 6 ? h + 1.1 : 0; };
