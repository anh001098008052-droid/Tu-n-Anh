/* BIỂU CẢM CỦA QUÁI: đau, sợ, choáng, gục, giận. Mặt được vẽ lại ngay trên tranh gốc: xóa mắt miệng cũ bằng màu da xung quanh rồi vẽ mắt miệng mới.
   Mỗi loại quái một dải nhỏ chỉ chứa phần mặt, đổi mặt bằng một con số trong chất liệu nên không tốn thêm lần vẽ nào. */
/* e: mắt [x, y, rx, ry, nghiêng], m: miệng, b: chỗ xóa thêm (lông mày), t: kiểu mặt, k: màu nét, f: tranh gốc quay trái nên phải lật, n: tranh gốc không có mặt */
const MATQ = {
  snail2: { e: [[270, 186, 12, 15], [310, 180, 7, 13]], m: [297, 204, 9, 5] }, bunny: { e: [[312, 160, 16, 17], [385, 161, 8, 13]], m: [358, 206, 26, 25] },
  shroomP: { e: [[255, 190, 11, 13], [314, 189, 9, 14]], m: [291, 217, 20, 16] }, fairy: { e: [[106, 166, 8, 10], [131, 162, 8, 10]], m: [121, 183, 6, 4], n: 1 },
  crabR: { e: [[172, 131, 19, 25], [272, 139, 25, 29]], m: [192, 200, 20, 11], lid: 1 }, slimeG: { e: [[150, 120, 17, 22], [234, 122, 11, 18]], m: [202, 155, 21, 13] },
  golemM: { e: [[317, 93, 22, 13]], t: 'da', k: '#17141a' }, golemL: { e: [[320, 99, 19, 16]], t: 'da', k: '#ffb040' }, boar: { e: [[367, 138, 14, 13]], t: 'thu' },
  slimeL: { e: [[63, 196, 18, 10], [158, 201, 24, 13]], m: [97, 226, 23, 9], f: 1 }, spider: { e: [[200, 116, 27, 34]], t: 'may', k: '#ffc24a' }, droneW: { e: [[150, 167, 29, 30]], t: 'may', k: '#6fe0ff' },
  steel: { e: [[129, 55, 19, 9, .3]], t: 'may', k: '#6fd0ff' }, walker: { e: [[262, 106, 38, 43]], t: 'may', k: '#ffc93a' },
  puffer: { e: [[236, 82, 31, 33], [341, 67, 19, 29, -.2]], m: [316, 116, 27, 13], lid: 1 }, jelly: { e: [[205, 92, 11, 14], [268, 94, 9, 13]], m: [240, 116, 9, 5], n: 1 },
  wisp: { e: [[148, 149, 22, 22], [219, 153, 14, 20]], m: [188, 173, 13, 7], b: [[156, 113, 14, 8], [217, 119, 9, 6]] }, wolf: { e: [[309, 160, 28, 18, .3]], t: 'thu' }, icecub: { e: [[47, 165, 10, 14], [109, 167, 15, 16]], m: [70, 197, 18, 12], f: 1 },
};
const MATN = { dau: 0, so: 1, choang: 2, guc: 3, gian: 4, thuong: 5 }, MATC = 6;

/* xóa một vùng bầu dục bằng cách nội suy màu quanh viền */
function xoaMat(x, w, h, q, o) {
  const [cx, cy, rx, ry, a = 0] = q, k = 1.38, X0 = Math.max(0, Math.floor(cx - rx * 1.6 - 2)), Y0 = Math.max(0, Math.floor(cy - ry * 1.6 - 2)), X1 = Math.min(w, Math.ceil(cx + rx * 1.6 + 2)), Y1 = Math.min(h, Math.ceil(cy + ry * 1.6 + 2)), D = x.getImageData(X0, Y0, X1 - X0, Y1 - Y0), d = D.data, W0 = X1 - X0, H0 = Y1 - Y0, ca = Math.cos(a), sa = Math.sin(a), P0 = [];
  for (let i = 0; i < 28; i++) for (const m of [k, k * 1.1]) { const t = i / 28 * TAU, u = Math.cos(t) * (rx + 2) * m, v = Math.sin(t) * (ry + 2) * m, X = Math.round(cx + u * ca - v * sa) - X0, Y = Math.round(cy + u * sa + v * ca) - Y0; if (X < 0 || Y < 0 || X >= W0 || Y >= H0) continue; const j = (Y * W0 + X) * 4; if (d[j + 3] > 235) P0.push([X, Y, d[j], d[j + 1], d[j + 2], d[j] * .3 + d[j + 1] * .59 + d[j + 2] * .11]); }
  if (!P0.length) return '#caa'; const L = P0.map(p => p[5]).sort((m, n) => m - n), md = L[L.length >> 1], S0 = P0.filter(p => Math.abs(p[5] - md) < 46), av = [0, 0, 0]; for (const p of S0) for (let j = 0; j < 3; j++) av[j] += p[j + 2] / S0.length;
  if (o !== 0) { for (let Y = 0; Y < H0; Y++) for (let X = 0; X < W0; X++) { const u0 = X + X0 - cx, v0 = Y + Y0 - cy, u = (u0 * ca + v0 * sa) / rx, v = (-u0 * sa + v0 * ca) / ry, r = Math.hypot(u, v), m = clamp((1.3 - r) / .16, 0, 1); if (!m) continue; let s = 0, R = 0, G2 = 0, B = 0; for (const p of S0) { const g = 1 / ((p[0] - X) ** 2 + (p[1] - Y) ** 2 + 6) ** 1.5; s += g; R += p[2] * g; G2 += p[3] * g; B += p[4] * g; } const j = (Y * W0 + X) * 4; d[j] = lerp(d[j], R / s, m); d[j + 1] = lerp(d[j + 1], G2 / s, m); d[j + 2] = lerp(d[j + 2], B / s, m); } x.putImageData(D, X0, Y0); }
  return `rgb(${av.map(Math.round)})`;
}
const toi2 = (c, k) => { const m = c.match(/\d+/g); return m && c[0] === 'r' ? `rgb(${m.slice(0, 3).map(v => Math.round(v * k))})` : c; };

/* vẽ một gương mặt lên tranh đã xóa. i: loại biểu cảm */
function veMat(x, M, i, da) {
  const K = M.k || '#2b1220', E2 = M.e, tb = E2.reduce((s, e) => s + e[0], 0) / E2.length; x.lineCap = x.lineJoin = 'round';
  const net = (d, w, c = K) => { x.strokeStyle = c; x.lineWidth = w; x.stroke(new Path2D(d)); }, dat = (e, f) => { x.save(); x.translate(e[0], e[1]); x.rotate(e[4] || 0); if (!M.lid && M.t !== 'may') x.scale(1.22, 1.22); f(e[2], e[3], E2.length > 1 ? (e[0] < tb ? 1 : -1) : 1); x.restore(); };
  const may = M.t === 'may', da2 = M.t === 'da';
  if (may) return E2.forEach(e => dat(e, (rx, ry, s) => { const R = Math.min(rx, ry), dep = rx > ry * 1.6, q = dep ? rx * .55 : rx * .62, z = dep ? ry * .62 : ry * .55, w = Math.max(3.2, R * .24), c = i === 0 ? '#ff5a4a' : i === 4 ? '#ff3a2a' : i === 3 ? '#8a8f9c' : M.k;
    x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, TAU); x.fillStyle = '#10131f'; x.fill(); x.lineWidth = R * .12; x.strokeStyle = '#2b3248'; x.stroke(); x.save(); x.clip(); x.shadowColor = c; x.shadowBlur = i === 3 ? 0 : R * .5;
    if (i === 0) { net(`M${-q * .8} ${-z}L${q * .8} 0L${-q * .8} ${z}`, w * 1.25, c); net(`M${-q * .8} ${-z}L${q * .8} 0L${-q * .8} ${z}`, w * .45, '#fff0e0'); } else if (i === 1) { x.fillStyle = c; x.beginPath(); x.arc(q * .1, 0, R * .26, 0, TAU); x.fill(); net(`M${-q} ${-z * 1.05}Q0 ${-z * 1.7} ${q} ${-z * .6}`, w * .6, c); }
    else if (i === 2) xoan(x, dep ? ry * .8 : R * .72, w * .8, c); else if (i === 3) net(`M${-q * .7} ${-z}L${q * .7} ${z}M${q * .7} ${-z}L${-q * .7} ${z}`, w, c); else { x.fillStyle = c; x.beginPath(); x.ellipse(0, z * .2, q, z, 0, 0, TAU); x.fill(); x.shadowBlur = 0; x.fillStyle = '#ffe0c0'; x.beginPath(); x.ellipse(q * .1, z * .3, q * .4, z * .45, 0, 0, TAU); x.fill(); x.fillStyle = '#10131f'; x.fill(new Path2D(`M${-rx * 1.2} ${-ry * 1.2}H${rx * 1.2}V${ry * .22}L${-rx * 1.2} ${-ry * .62}Z`)); } x.restore(); }));
  E2.forEach(e => dat(e, (rx, ry, s) => { const w = clamp(Math.min(rx, ry) * .32, 3, 8), q = rx * .85, z = ry * .62;
    if (M.lid && i !== 1 && i !== 4) { x.beginPath(); x.ellipse(0, 0, rx, ry, 0, 0, TAU); const g = x.createLinearGradient(0, -ry, 0, ry); g.addColorStop(0, da); g.addColorStop(1, toi2(da, .82)); x.fillStyle = g; x.fill(); }
    if (i === 0) { net(`M${-q * s} ${-z}L${q * s} ${z * .05}L${-q * s} ${z}`, w); if (!da2) net(`M${-q * s * .9} ${-ry * 1.25}Q0 ${-ry * 1.5} ${q * s * .7} ${-ry * .85}`, w * .7); else net(`M${-q * 1.2} ${-ry * 1.7}L${q} ${-ry * .9}`, w * 1.3); }
    else if (i === 1) { x.beginPath(); x.ellipse(0, 0, rx * .95, ry * 1.02, 0, 0, TAU); x.fillStyle = da2 && M.k[1] === 'f' ? '#ffcf70' : '#fff'; x.fill(); x.lineWidth = w * .55; x.strokeStyle = da2 ? '#1a0e10' : K; x.stroke(); x.beginPath(); x.ellipse(rx * .12, ry * .1, rx * .3, ry * .32, 0, 0, TAU); x.fillStyle = '#1c0c18'; x.fill(); net(`M${-q * s * 1.05} ${-ry * 1.02}L${q * s * .9} ${-ry * 1.5}`, w * .8);
      if (!da2) { const g = x.createLinearGradient(0, ry * .5, 0, ry * 2); g.addColorStop(0, '#e8fbff'); g.addColorStop(1, '#6fd0ff'); x.fillStyle = g; x.strokeStyle = '#2a7ab8'; x.lineWidth = 1.4; const t = new Path2D(`M${-rx * .5} ${ry * .75}C${-rx * .95} ${ry * 1.5} ${-rx * .75} ${ry * 2} ${-rx * .42} ${ry * 2}C${-rx * .05} ${ry * 2} ${-rx * .1} ${ry * 1.4} ${-rx * .5} ${ry * .75}Z`); x.fill(t); x.stroke(t); } }
    else if (i === 2) xoan(x, Math.min(rx, ry) * 1.02, w * .72, K);
    else if (i === 3) net(`M${-q * .75} ${-z}L${q * .75} ${z}M${q * .75} ${-z}L${-q * .75} ${z}`, w);
    else if (i === 4) { if (M.lid) { x.save(); x.beginPath(); x.ellipse(0, 0, rx * 1.12, ry * 1.12, 0, 0, TAU); x.clip(); x.fillStyle = da; x.fill(new Path2D(`M${-rx * 1.4} ${-ry * 1.4}H${rx * 1.4}V${s > 0 ? -ry * .02 : -ry * .75}L${-rx * 1.4} ${s > 0 ? -ry * .75 : -ry * .02}Z`)); x.restore(); } net(`M${-q * s * 1.2} ${-ry * 1.15}L${q * s * 1.15} ${-ry * (M.lid ? .2 : .5)}`, w * 1.25); }
    else { x.fillStyle = '#23102a'; x.beginPath(); x.ellipse(0, 0, rx * .8, ry * .85, 0, 0, TAU); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(rx * .18, -ry * .3, rx * .3, 0, TAU); x.fill(); } }));
  if (M.m) { const [mx, my, rx0, ry0] = M.m, r = clamp(Math.max(rx0, ry0 * 1.3) * 1.18, 10, 28), w = clamp(r * .2, 2.4, 5); x.save(); x.translate(mx, my);
    if (i === 0) { const p = new Path2D(`M${-r} ${r * .55}C${-r * 1.15} ${-r * .5} ${-r * .5} ${-r * .75} 0 ${-r * .55}C${r * .5} ${-r * .75} ${r * 1.15} ${-r * .5} ${r} ${r * .55}Q${r * .5} ${r * .2} 0 ${r * .5}Q${-r * .5} ${r * .2} ${-r} ${r * .55}Z`); x.fillStyle = '#7a1428'; x.fill(p); x.save(); x.clip(p); x.fillStyle = '#fff'; x.fillRect(-r, -r * .8, r * 2, r * .42); x.fillStyle = '#ff7a86'; x.beginPath(); x.ellipse(0, r * .5, r * .6, r * .36, 0, 0, TAU); x.fill(); x.restore(); x.strokeStyle = K; x.lineWidth = w; x.stroke(p); }
    else if (i === 1) net(`M${-r * .9} ${r * .2}q${r * .22} ${-r * .45} ${r * .45} 0t${r * .45} 0t${r * .45} 0t${r * .45} 0`, w);
    else if (i === 2) { x.fillStyle = '#7a1428'; x.beginPath(); x.ellipse(0, 0, r * .5, r * .42, 0, 0, TAU); x.fill(); x.strokeStyle = K; x.lineWidth = w * .9; x.stroke(); }
    else if (i === 3) { net(`M${-r * .8} 0Q0 ${-r * .35} ${r * .8} 0`, w); const p = new Path2D(`M${r * .05} ${-r * .14}V${r * .5}a${r * .27} ${r * .27} 0 0 0 ${r * .54} 0V${-r * .08}Z`); x.fillStyle = '#ff7a86'; x.fill(p); x.strokeStyle = K; x.lineWidth = w * .7; x.stroke(p); }
    else if (i === 4) { const p = new Path2D(`M${-r * .95} ${r * .42}Q0 ${-r * .75} ${r * .95} ${r * .42}Q0 ${r * .1} ${-r * .95} ${r * .42}Z`); x.fillStyle = '#fff'; x.fill(p); x.save(); x.clip(p); net(`M${-r * .5} ${-r}V${r}M0 ${-r}V${r}M${r * .5} ${-r}V${r}`, 1.6); x.restore(); x.strokeStyle = K; x.lineWidth = w; x.stroke(p); }
    else net(`M${-r * .5} ${-r * .1}Q0 ${r * .45} ${r * .5} ${-r * .1}`, w * .8); x.restore(); }
}
const xoan = (x, R, w, c) => { x.beginPath(); for (let t = 0; t <= 1.001; t += .025) { const a = t * TAU * 2.2, r = R * t; x[t ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } x.strokeStyle = c; x.lineWidth = w; x.stroke(); };

/* dải sáu gương mặt của một loại quái */
const MATV = 10; function daiMat(d) {
  const M = MATQ[d[0]], g = hueCv('m_' + d[0], d[2]), w = g.width, h = g.height, A = [...M.e, ...(M.m ? [[M.m[0], M.m[1], Math.max(9, M.m[2]) * 1.2, Math.max(9, M.m[2], M.m[3])]] : []), ...(M.b || [])]; let a = 1e4, b = 1e4, c = 0, e = 0;
  for (const q of A) { a = Math.min(a, q[0] - q[2] * 1.9 - 5); b = Math.min(b, q[1] - q[3] * 2.3 - 5); c = Math.max(c, q[0] + q[2] * 1.9 + 5); e = Math.max(e, q[1] + q[3] * 2.55 + 5); } a = Math.max(0, Math.floor(a)); b = Math.max(0, Math.floor(b)); c = Math.min(w, Math.ceil(c)); e = Math.min(h, Math.ceil(e));
  const W0 = c - a, H0 = e - b, V = MATV, CW = W0 + V * 2, CH = H0 + V * 2, o = cvOf(CW * MATC, CH), X = o.getContext('2d'), sach = cvOf(w, h), xs = sach.getContext('2d', { willReadFrequently: true }); xs.drawImage(g, 0, 0); const mau = M.n || M.t === 'may' ? '#ccc' : (() => { let q = ''; if (M.lid) q = xoaMat(xs, w, h, M.m); else for (const z of M.e) q = xoaMat(xs, w, h, z); if (M.m && !M.lid) xoaMat(xs, w, h, M.m); for (const z of M.b || []) xoaMat(xs, w, h, z); return q; })();
  for (let i = 0; i < MATC; i++) { const t = cvOf(w, h), x = t.getContext('2d'); x.drawImage(i === 4 && !M.n && M.t !== 'may' || i === 5 && !M.n ? g : sach, 0, 0); if (i === 4 && M.m && !M.n) { x.save(); x.beginPath(); x.ellipse(M.m[0], M.m[1], M.m[2] * 1.5, M.m[3] * 1.5, 0, 0, TAU); x.clip(); x.drawImage(sach, 0, 0); x.restore(); } if (i < 5 || M.n) veMat(x, M, i, mau); if (!M.t || M.t !== 'may') { x.globalCompositeOperation = 'destination-in'; x.drawImage(g, 0, 0); } X.drawImage(t, a - V, b - V, CW, CH, i * CW, 0, CW, CH); }
  o.o = [a / w, 1 - e / h, W0 / w, H0 / h]; o.q = [V / CW, V / CH, W0 / CW, H0 / CH]; return o;
}
/* gắn dải mặt vào chất liệu của tấm hình */
function ganMat(O, d) {
  const M = MATQ[d[0]]; if (!M || !O.mat.fragmentShader) return; const t = texOf('mat_' + d[0] + (d[2] || ''), () => daiMat(d)), c = t.cv, u = O.mat.uniforms; t.ref++; const D0 = O.dispose; let live = 1; O.dispose = () => { if (live) { live = 0; t.ref--; } D0(); };
  u.fm = { value: t }; u.fO = { value: new T3.Vector4(...c.o) }; u.fQ = { value: new T3.Vector4(...c.q) }; u.fI = { value: M.n ? 5 : -1 };
  O.mat.fragmentShader = O.mat.fragmentShader.replace('uniform sampler2D map;', 'uniform sampler2D map,fm;uniform vec4 fO,fQ;uniform float fI;').replace('vec3 q=t.rgb*uTint', `vec2 fw=(u-fO.xy)/fO.zw;vec2 fc=clamp(fw,0.,1.)*fQ.zw+fQ.xy;vec4 fg=texture2D(fm,vec2((fc.x+max(fI,0.))/${MATC}.,fc.y),-.45);if(fI>=0.&&fw.x>0.&&fw.x<1.&&fw.y>0.&&fw.y<1.)t=fg;vec3 q=t.rgb*uTint`); O.mat.needsUpdate = true;
  O.mat0 = M.n ? 5 : -1; O.matI = v => { u.fI.value = v === undefined || v < 0 ? O.mat0 : v; }; if (M.f) O.mesh.scale.x *= -1;
}
const makeMobBC = makeMob; makeMob = function (kind, a, b) { const O = makeMobBC(kind, a, b), d = ART.on && mobKey[kind + a + b]; if (d && !O.gol) ganMat(O, d); return O; };

/* chọn biểu cảm theo tình trạng, kèm cú giật mình khi trúng đòn */
const foeBaseBC = foeBase; foeBase = function (f, dt) {
  const O = f.m; if (f.hurt > 0 && !f.dead) { if (!(f.mdT > .3)) f.giat = 1; f.mdT = .55; } else f.mdT = (f.mdT || 0) - dt; f.giat = Math.max(0, (f.giat || 0) - dt * 4.5);
  if (O.matI) { const lo = f.hp < f.max * .3; O.matI(f.dead ? MATN.guc : f.stun > .1 ? MATN.choang : f.mdT > 0 ? MATN.dau : f.atk < .75 || f.dq ? MATN.gian : lo ? MATN.so : -1);
    if (lo && !f.dead && !f.boss && onCam(f) && Math.random() < dt * 2.2) part(f.x + f.dir * f.r * .4, f.y + f.h * .8, { vx: rnd(-1.6, 1.6), vy: rnd(1.2, 2.6), g: 9, life: .5, size: rnd(.07, .12), c: '#8fdcff', k: 1.4, z: .25 }); }
  const r = foeBaseBC(f, dt); if (!r && f.giat > 0 && O.body && !O.rig) O.giat = f.giat; return r;
};
const upMobBC = upMob; upMob = function (f, dt) { upMobBC(f, dt); const O = f.m, g = O.giat; if (g > 0 && O.matI) { O.body.position.x += Math.sin(g * 26) * .09 * g; O.body.scale.x *= 1 + .26 * g; O.body.scale.y *= 1 - .2 * g; } O.giat = 0; };
const upGiantBC = upGiant; upGiant = function (f, dt) { upGiantBC(f, dt); const O = f.m, g = O.giat; if (g > 0 && O.matI) { O.body.position.x += Math.sin(g * 26) * .06 * g; O.body.scale.y *= 1 - .07 * g; } O.giat = 0; };
