/* TRANH VẼ: nhân vật, quái, phông nền và mặt đất dạng tranh 2D. Ảnh nằm trong thư mục art/ (dạng .js để mở file trực tiếp vẫn chạy).
   Muốn thay hình: thay ảnh trong art/, giữ nguyên tên. */
const ART = { on: 1, img: {}, tex: {}, wait: [], bg: {}, tr: 0 };
function artAdd(n, u) { const i = new Image(); ART.img[n] = i; const p = new Promise(r => { i.onload = r; i.onerror = r; }); i.src = u; (ART.p || (ART.p = {}))[n] = p; if (n[0] !== 'b') ART.wait.push(p); }
const artReady = () => Promise.all(ART.wait);
/* ô ảnh nhân vật: 4 cột, mỗi ô 512x460, chân sát đáy. Vị trí mặt trong từng ô */
const HC = 512, HR = 460, HEADS = { lam: [[284, 217], [312, 218], [327, 217], [292, 243], [284, 233], [206, 210], [274, 237], [298, 186], [315, 223], [298, 192], [332, 221], [299, 197], [277, 196], [273, 203], [320, 363], [339, 366]], luc: [[284, 215], [313, 216], [325, 217], [296, 243], [289, 222], [208, 202], [277, 229], [299, 182]], xich: [[303, 215], [322, 216], [332, 221], [296, 242], [299, 230], [214, 201], [287, 229], [303, 183]] };
const cvOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const hsv = (r, g, b) => { const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; let h = 0; if (d) h = M === r ? (g - b) / d % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, M ? d / M : 0, M / 255]; };
/* như hsv nhưng ghi vào một chỗ dùng chung, không tạo mảng cho từng điểm ảnh */
const HSV = new Float64Array(3), hsvN = (r, g, b) => { const M = r > g ? r > b ? r : b : g > b ? g : b, m = r < g ? r < b ? r : b : g < b ? g : b, d = M - m; let h = 0; if (d) h = M === r ? (g - b) / d % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; HSV[0] = (h * 60 + 360) % 360; HSV[1] = M ? d / M : 0; HSV[2] = M / 255; };
const hex3 = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };

/* ---------- Đổi màu nhân vật ---------- c: áo, h: tóc, w: phần áo trắng, k: da */
/* các hàm tô ảnh viết dạng generator để chia ra nhiều khung hình; chayHet chạy một mạch khi cần ngay */
const chayHet = g => { for (;;) { const r = g.next(); if (r.done) return r.value; } };
const dye = (base, o) => chayHet(dyeG(base, o));
function* dyeG(base, o) {
  const im = ART.img['h_' + base], w = im.naturalWidth, h = im.naturalHeight, c = cvOf(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); if (!o) return c;
  const D = x.getImageData(0, 0, w, h), d = D.data, C = o.c && hex3(o.c), H = o.h && hex3(o.h), K = o.k && hex3(o.k), T = o.w && hex3(o.w), hv = [.36, .62, .9][['lam', 'luc', 'xich'].indexOf(base)], cv = [.95, .62, .8][['lam', 'luc', 'xich'].indexOf(base)];
  const put = (i, q, v) => { const g = v > 1 ? v - 1 : 0, m = Math.min(1, v); for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, q[j] * m + (255 - q[j] * m) * g); };
  for (let Y = 0; Y < h; Y++) { if (Y % 80 === 79) yield; for (let X = 0; X < w; X++) {
    const i = (Y * w + X) * 4; if (d[i + 3] < 8) continue; hsvN(d[i], d[i + 1], d[i + 2]); const a = HSV[0], s = HSV[1], v = HSV[2]; if (v < .07) continue;
    const f = (Y / HR | 0) * 4 + (X / HC | 0), hd = HEADS[base][f], dx = X % HC - hd[0], dy = Y % HR - hd[1], r = Math.sqrt((dx + 18) ** 2 + (dy + 34) ** 2), lie = f === 7 || f === 15;
    const cl = base === 'lam' ? a > 192 && a < 238 && s > .32 : base === 'luc' ? a > 75 && a < 175 && s > .25 : (a > 338 || a < 14) && s > .55, face = Math.abs(dx) < 48 && dy > -34 && dy < 36 && !lie;
    if (H && !face && r < 132 && (dy < 26 || lie) && (base === 'lam' ? v < .5 && s < .5 : base === 'luc' ? a > 50 && a < 175 : (a > 335 || a < 48 && s > .62))) { if (base !== 'lam' && dy > 22 && Math.abs(dx) < 70) continue; put(i, H, .22 + Math.pow(v / hv, .75) * .85); }
    else if (C && cl && !(face && base === 'lam' && r < 70)) put(i, C, .1 + v / cv * .95);
    else if (T && s < .2 && v > .55 && dy > 28) put(i, T, .1 + v * .9);
    else if (K && a > 6 && a < 40 && s > .1 && s < .62 && v > .5) put(i, K, .1 + v * .95);
  } }
  x.putImageData(D, 0, 0); return c;
}
/* xoay màu cả ảnh: quái cùng dáng khác loài. o: [độ xoay, độ tươi, độ sáng] */
function hueCv(n, o) {
  const im = ART.img[n], w = im.naturalWidth, h = im.naturalHeight, c = cvOf(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); if (!o) return c;
  const D = x.getImageData(0, 0, w, h), d = D.data, A = o[0] * Math.PI / 180, cs = Math.cos(A), sn = Math.sin(A), sa = o[1] ?? 1, va = o[2] ?? 1, L = [.3, .59, .11];
  const M = [L[0] + cs * (1 - L[0]) - sn * L[0], L[1] - cs * L[1] - sn * L[1], L[2] - cs * L[2] + sn * (1 - L[2]), L[0] - cs * L[0] + sn * .143, L[1] + cs * (1 - L[1]) + sn * .14, L[2] - cs * L[2] - sn * .283, L[0] - cs * L[0] - sn * (1 - L[0]), L[1] - cs * L[1] + sn * L[1], L[2] + cs * (1 - L[2]) + sn * L[2]];
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const r = d[i], g = d[i + 1], b = d[i + 2]; if (o[4]) { const [q, z] = hsv(r, g, b); if (q < 235 || q > 335 || z < .16) continue; } const l = r * .3 + g * .59 + b * .11; let q = [r * M[0] + g * M[1] + b * M[2], r * M[3] + g * M[4] + b * M[5], r * M[6] + g * M[7] + b * M[8]]; const t = o[3] && hex3(o[3]); for (let j = 0; j < 3; j++) { let z = (l + (q[j] - l) * sa) * va; if (t) z = z * (.35 + .65 * t[j] / 255); d[i + j] = z; } }
  /* o[5]: phần trên của ảnh (tính theo chiều cao) đổi tóc nâu thành tóc bạc, giữ nét viền và da */
  if (o[5]) { const src = x.createImageData(w, h); x.clearRect(0, 0, w, h); x.drawImage(im, 0, 0); src.data.set(x.getImageData(0, 0, w, h).data); const e = src.data; for (let i = 0; i < e.length; i += 4) { const Y = (i / 4 / w | 0) / h; if (!e[i + 3] || Y > o[5]) continue; const [a, s, v] = hsv(e[i], e[i + 1], e[i + 2]); if (a < 13 || a > 48 || s < .22 || Y > .385 && (i / 4 % w) > w * .43) continue; const k = Math.min(1, Math.max(0, (.66 - v) / .1)) * Math.min(1, Math.max(0, (v - .13) / .08)) * Math.min(1, (o[5] - Y) / .03); if (!k) continue; const g = Math.min(1, .5 + v * .85) * 255; d[i] = lerp(d[i], g * .95, k); d[i + 1] = lerp(d[i + 1], g * .96, k); d[i + 2] = lerp(d[i + 2], g * 1.02, k); } }
  x.putImageData(D, 0, 0); return c;
}
function texOf(key, make) {
  if (ART.tex[key]) return ART.tex[key]; const c = make(), t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.premultiplyAlpha = true; t.generateMipmaps = true; t.minFilter = T3.LinearMipmapLinearFilter; t.anisotropy = 8; t.cv = c; t.ref = 0; ART.tex[key] = t;
  /* tấm nhuộm không còn ai dùng: giữ 7 tấm mới nhất, bỏ phần còn lại để nhẹ bộ nhớ */
  if (key.includes('{')) { const free = Object.keys(ART.tex).filter(k => k.includes('{') && k !== key && !ART.tex[k].ref); while (free.length > 6) { const k = free.shift(); ART.tex[k].dispose(); delete ART.tex[k]; } }
  return t;
}

/* ---------- Tra hình ---------- */
/* quái: ảnh, cao (đơn vị 3D), đổi màu */
const MOBA = {
  oc: ['snail2', 1.15], tho: ['bunny', 1.1], nam: ['shroomP', 1.2, [82, 1.25, 1.05, 0, 1]], doi: ['fairy', 1.1, [200, 1.3, .8]], cua: ['crabR', 1.05, [205, 1, 1.15]],
  ech: ['slimeG', .95], ruoi: ['fairy', 1.1, [-60, 1.2, 1]], bao: ['shroomP', 1.25], reu: ['golemM', 1.7], heo: ['boar', 1.25],
  than: ['slimeL', 1.05, [95, 1.7, .95]], bo: ['spider', 1.05, [-20, 1.4, .8]], hoheo: ['boar', 1.3, [-18, 1.9, .82]], daH: ['golemL', 1.75],
  bocap: ['spider', 1.1], drone: ['droneW', 1.05], linh: ['steel', 1.75], bot2: ['walker', 1.5],
  ca: ['puffer', 1.1, [130, 1.3, 1.05]], sua: ['jelly', 1.45, [110, 1.1, 1.05]], cuaB: ['crabR', 1.1], caD: ['puffer', 1.15, [-55, 1.5, .72]], sua2: ['jelly', 1.5, [0, 1.5, 1.05]],
  maytho: ['bunny', 1.15, [0, 1, 1, '#ffd8f0']], sao2: ['wisp', 1.25, [205, 1.5, 1.25]], bongV: ['wolf', 1.15, [60, 1.6, .42]],
  soi: ['wolf', 1.15], bong: ['icecub', 1.1], hon: ['wisp', 1.25], daB: ['golemM', 1.75, [110, 1.3, 1.25, '#cfe8ff']],
  hon2: ['wisp', 1.3, [72, 1.2, .85]], soi2: ['wolf', 1.2, [28, 1.8, .6]], daV: ['golemL', 1.8, [255, 1, 1.1]], mat: ['droneW', 1.1, [60, 2, .75]],
};
const BOSSA = { cuachua: ['crabR', 1.25, [205, 1.1, 1.15]], namvuong: ['shroomP', 1.45], golem: ['golemL', 1.75], thosan: ['ninja', 2.05] };
const NPCA = { truong: 'elder', shop: 'coman', ren: 'ninja', tai: 'karate', vu: 'havu', suong: ['coman', [190, 1, 1.12]], da: ['coman', [285, 1.1, .85]], oc: ['coman', [150, 1.2, 1.05]], lua: ['coman', [12, .85, 1.08, null, null, .5]], canh: ['elder', [-14, .75, 1.12]], an: ['coman', [335, 1.35, 1.06]] };
const lookKey = {}; for (const k in NPCA) if (NPCS[k]) NPCS[k].look.art = [].concat(NPCA[k])[0], NPCS[k].look.dye = Array.isArray(NPCA[k]) ? NPCA[k][1] : null; BOSSES.thosan.look.art = 'ninja'; for (const [k, h, c] of [['kenken', 'ken', '#7a2430'], ['bangde', 'bang', '#5a78d0'], ['hacdieu', 'hac', '#5a1f6a'], ['longvuong', 'long', '#1fa89a'], ['voanh', 'voanh', '#5a2aa8']]) for (const L of [BOSSES[k].look, NPCS[k]?.look]) if (L) { L.hat = h; L.cape = c; }
const mobKey = {}; for (const k in MOBS) mobKey[MOBS[k][1] + MOBS[k][2] + MOBS[k][3]] = MOBA[k]; for (const k in BOSSA) if (BOSSES[k].kind) mobKey[BOSSES[k].kind + BOSSES[k].c1 + BOSSES[k].c2] = BOSSA[k];
/* từ ngoại hình của nhân vật suy ra tấm tranh */
function artOf(L) {
  if (L.art) return { n: 'm_' + L.art, key: 'm_' + L.art + (L.dye || ''), make: () => hueCv('m_' + L.art, L.dye) };
  const b = L.hair === 'leaf' || L.hairC === '#2f8f4e' ? 'luc' : L.hair === 'flame' ? 'xich' : L.base || 'lam', R0 = RACES[b].look, o = {};
  if (L.top !== R0.top) { o.c = L.top; if (b !== 'xich') o.w = L.plate || shade2(L.pants === '#f4f1e8' ? L.top : L.pants, .25); } else if (L.plate && b !== 'xich') o.w = L.plate; if (L.hairC !== R0.hairC || L.hairK) o.h = L.hairC; if (L.skin !== R0.skin && !/^#[ef]/.test(L.skin)) o.k = L.skin; const any = Object.keys(o).length;
  return { b, key: b + JSON.stringify(o), make: () => dye(b, any ? o : null), gen: () => dyeG(b, any ? o : null) };
}
/* tô sẵn ảnh cho ngoại hình L, từng chút một; xong thì makeHero(L) dùng được ngay. Trả về tấm ảnh (đã giữ chỗ, nhớ ref-- khi dựng xong) */
function* toSan(L) { const A = artOf(L); let k, c; if (!A.gen) return null; if (A.b === 'lam') { const q = h3pal(L); k = 'h3{' + JSON.stringify(q) + '}'; if (!ART.tex[k]) c = yield* h3atlasG(q); } else { k = 'rig' + A.key; if (!ART.tex[k]) { const s = yield* A.gen(); yield; c = rigAtlas(A.b, s); } } const t = texOf(k, () => c); t.ref++; return t; }

/* ---------- Tấm hình đứng ---------- */
/* Quay người theo góc thật quanh trục đứng: vào chậm, giữa nhanh, ra chậm, khoảng 0,13 giây. O.qg: góc từ -1 (trái) đến 1 (phải) */
function xoayNguoi(O, dt, hep) { if (O.qg == null) O.qg = O.dir; O.qg = O.dir > 0 ? Math.min(1, O.qg + dt * 15) : Math.max(-1, O.qg - dt * 15); O.sx = Math.sin(O.qg * Math.PI / 2); const m = Math.sqrt(hep * hep + (1 - hep * hep) * O.sx * O.sx); return O.qg < 0 || !O.qg && O.dir < 0 ? -m : m; }
function paintMat(tex) {
  return new T3.ShaderMaterial({ transparent: true, depthWrite: false, side: T3.DoubleSide, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor,
    uniforms: { map: { value: tex }, rc: { value: new T3.Vector4(0, 0, 1, 1) }, uFlash: { value: 0 }, uRim: { value: col('#ffffff') }, uRimK: { value: 0 }, uTint: { value: new T3.Color(1, 1, 1) }, a: { value: 1 }, px: { value: new T3.Vector2(1 / tex.image.width, 1 / tex.image.height) } },
    vertexShader: 'varying vec2 u;uniform vec4 rc;void main(){u=rc.xy+uv*rc.zw;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D map;uniform float uFlash,uRimK,a;uniform vec3 uRim,uTint;uniform vec2 px;uniform vec4 rc;varying vec2 u;
    float al(vec2 o){vec2 q=clamp(u+o*px,rc.xy+px,rc.xy+rc.zw-px);return texture2D(map,q).a;}
    void main(){vec4 t=texture2D(map,u,-.45);vec3 q=t.rgb*uTint;q=mix(q,vec3(1.1)*t.a,uFlash);float w=0.;
    if(uRimK>.5){float g=0.;for(int i=0;i<8;i++){float z=float(i)*.785;vec2 d=vec2(cos(z),sin(z));g+=al(d*5.)+al(d*11.)*.6;}w=clamp(g/8.,0.,1.)*(1.-t.a)*min(1.,uRimK*.62);}
    gl_FragColor=vec4(q+uRim*w*1.25,t.a+w*.55)*a;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
}
const shTex = () => texOf('shadow', () => { const c = cvOf(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(12,6,30,.62)'); g.addColorStop(.55, 'rgba(12,6,30,.34)'); g.addColorStop(1, 'rgba(12,6,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; });
let shMat; const gFoot = new T3.PlaneGeometry(1, 1), gCard = (() => { const g = new T3.PlaneGeometry(1, 1); g.translate(0, .5, 0); return g; })();
function card(tex, w, h, shW) {
  tex.ref = (tex.ref || 0) + 1; let live = 1; const root = new T3.Group(), body = new T3.Group(), mat = paintMat(tex), m = new T3.Mesh(gCard, mat); m.scale.set(w, h, 1); m.position.y = -h * .012; body.add(m); root.add(body); m.renderOrder = 1; mat.u = mat.uniforms;
  if (!shMat) { shMat = paintMat(shTex()); shMat.uniforms.a.value = .85; } const s = new T3.Mesh(gFoot, shMat); s.scale.set(shW, shW * .24, 1); s.position.z = -.02; root.add(s);
  const O = { root, body, mesh: m, mat, J: {}, cur: {}, dir: 1, yaw: 1, sx: 0, dispose() { if (live) { live = 0; tex.ref--; } mat.dispose(); root.parent?.remove(root); },
    foot(ex = 0) { const x = root.position.x / S, y = root.position.y / S, g = Math.max(gnd(x), W.plats.length ? ground(x, y + 6, 0) : -999), k = root.scale.y || 1, d = Math.max(0, y - g); s.position.y = -(y - g) * S / k + .015; const f = clamp(1 - d / 320, .3, 1); s.scale.set(shW * f * (1 + ex), shW * .24 * f, 1); s.visible = d < 460; },
    turn(dt) { if (!O.sx) O.sx = O.dir; O.sx += (O.dir - O.sx) * (1 - Math.exp(-22 * dt)); const v = Math.abs(O.sx) < .12 ? .12 * Math.sign(O.sx || 1) : O.sx; return v; } };
  return O;
}

/* ---------- Nhân vật ---------- */
const HERO_H = 2.62, HERO_W = HERO_H * HC / HR;
const hero3 = makeHero, mob3 = makeMob, face3 = portrait;
makeHero = function (L, rim) {
  if (!ART.on) return hero3(L, rim); const A = artOf(L), t = texOf(A.key, A.make);
  if (A.n) return single(t, L, rim);
  const O = card(t, HERO_W, HERO_H, 1.25), rows = Math.round(t.image.height / HR), full = rows > 2, R = O.mat.uniforms.rc.value; if (rim) O.mat.uniforms.uRim.value.set(rim); O.L = L; let cf = -1, lean = 0, ox = 0, oy = 0, q = 1;
  const F = f => { if (f === cf) return; cf = f; R.set(f % 4 / 4, 1 - ((f / 4 | 0) + 1) / rows, .25, 1 / rows); }; F(0);
  O.pose = (s, dt) => {
    const t = s.t, sp = clamp(Math.abs(s.sp || 0) / 205, 0, 1.6); let f = 0, l = 0, x = 0, y = 0, sy = 1 + Math.sin(t * 2.6) * .012, rate = 18;
    if (s.state === 'run') { const i = Math.floor(t * 11) % 4; f = full ? 8 + i : [1, 3, 2, 3][i]; l = -.05; y = i % 2 ? .05 : 0; sy = i % 2 ? 1.012 : .99; }
    else if (s.state === 'jump') { f = 3; l = s.vy > 0 ? -.05 : .04; sy = s.vy > 0 ? 1.04 : .98; }
    else if (s.state === 'fly') { if (sp > .35) { f = full ? 14 : 1; l = full ? .06 : -.62; y = full ? .5 : .12; } else { f = 3; } y += Math.sin(t * 3) * .05; }
    else if (s.state === 'hurt') { f = 7; l = .1; x = -.1; }
    else if (s.state === 'dead') { if (full) f = 15; else { f = 7; l = 1.35; y = .42; x = .5; } rate = 8; }
    if (s.atk < 1 && s.state !== 'dead') { const a = s.atk, e = Math.sin(Math.min(1, a * 1.15) * Math.PI), c = s.combo % 3; f = c === 2 ? 5 : c === 1 ? full ? 12 : 4 : 4; x = e * .2; l = c === 1 && !full ? -.12 * e : -.04 * e; y = c === 1 && full ? e * .16 : 0; sy = 1; if (a < .12) f = 0; rate = 40; }
    if (s.cast === 'beam') { f = 6; l = 0; x = -.05 + Math.sin(t * 60) * .012; }
    else if (s.cast === 'up') { f = full ? 13 : 3; y = .06 + Math.sin(t * 5) * .03; sy = 1.02; }
    else if ((s.cast === 'charge' || s.cast === 'form')) { f = 0; x = Math.sin(t * 55) * .014; sy = .985; }
    if (s.front && !s.cast) { f = 0; l = 0; x = 0; y = 0; }
    F(f); const k = 1 - Math.exp(-rate * dt), d = O.dir; lean += (l - lean) * k; ox += (x - ox) * k; oy += (y - oy) * k; q += (sy - q) * k;
    const v = O.turn(dt); O.body.scale.set(v, q, 1); O.body.rotation.z = lean * d; O.body.position.set(ox * d, oy, 0); O.foot(s.state === 'dead' ? .35 : 0);
  }; return O;
};
/* nhân vật chỉ có một tư thế: thở, nghiêng, lao tới bằng cách bóp và nghiêng hình */
function single(t, L, rim) {
  const h = 2.12, O = card(t, h * t.image.width / t.image.height, h, 1.1); O.L = L; if (rim) O.mat.uniforms.uRim.value.set(rim); let ln = 0, ox = 0;
  O.pose = (s, dt) => { const b = Math.sin(s.t * 2.2), run = s.state === 'run' || s.state === 'fly', a = s.atk < 1 ? Math.sin(s.atk * Math.PI) : 0; let l = run ? -.12 : 0, x = a * .32, y = run ? Math.abs(Math.sin(s.t * 11)) * .09 : 0; if (a) l = -.22 * a; if (s.state === 'hurt') l = .18; if (s.state === 'dead') { l = 1.45; y = .3; } if (s.cast) l = .06; const k = 1 - Math.exp(-16 * dt); ln += (l - ln) * k; ox += (x - ox) * k; O.body.scale.set(O.turn(dt) * (1 - b * .006), 1 + b * .012, 1); O.body.rotation.z = ln * O.dir; O.body.position.set(ox * O.dir, y, 0); O.foot(); }; return O;
}

/* ---------- Quái ---------- */
makeMob = function (kind, a, b) {
  const d = ART.on && mobKey[kind + a + b]; if (!d) return mob3(kind, a, b);
  const t = texOf('m_' + d[0] + (d[2] || ''), () => hueCv('m_' + d[0], d[2])), h = d[1], O = card(t, h * t.image.width / t.image.height, h, h * t.image.width / t.image.height * .8), off = Math.random() * 9; let ln = 0;
  const soft = /slime|puff|shroom/.test(kind), leg = /wolf|boar|crab/.test(kind); O.mat.uniforms.uRim.value.set(shade2(b, .3));
  O.pose = (s, dt) => {
    const t = s.t + off, A = s.atk < 1 ? Math.sin(s.atk * Math.PI) : 0; let x = A * .38, y = 0, sx = 1, sy = 1, l = 0;
    if (s.fly) { y = Math.sin(t * 2.6) * .09; l = Math.sin(t * 1.9) * .07; if (kind === 'bat') { const f = Math.sin(t * 18); sx = 1 + f * .09; sy = 1 - f * .07; } if (kind === 'jelly') { const p = Math.sin(t * 3); sx = 1 + p * .06; sy = 1 - p * .08; } }
    else if (soft && s.moving) { const h = Math.abs(Math.sin(t * 5)); y = h * .32; sy = .86 + h * .22; sx = 1.12 - h * .17; }
    else if (leg && s.moving) { const g = Math.sin(t * 13); y = Math.abs(g) * .08; l = g * .05; sx = 1 + g * .03; }
    else if (s.moving) { const g = Math.sin(t * 7); y = Math.abs(g) * .05; l = g * .045; }
    else { const p = Math.sin(t * 2.6); sy = 1 + p * (soft ? .035 : .015); sx = 1 - p * (soft ? .025 : .008); }
    if (A) { l = -.24 * A; sx *= 1 + A * .1; sy *= 1 - A * .06; } if (s.hurt > 0) { l = .2; sx *= .92; sy *= 1.05; } if (s.stun > 0) l = Math.sin(t * 14) * .1;
    ln += (l - ln) * (1 - Math.exp(-20 * dt)); O.body.scale.set(O.turn(dt) * sx, sy, 1); O.body.rotation.z = ln * O.dir; O.body.position.set(x * O.dir, y, 0); O.foot();
  }; return O;
};

/* ---------- Ảnh chân dung ---------- */
portrait = function (L, key, full) {
  if (!ART.on) return face3(L, key, full); const A = artOf(L), k = 'pa' + A.key + (L.hat || '') + (full ? 'F' : faceHD ? 'H' : ''); if (icCache[k]) return icCache[k]; const src = texOf(A.key, A.make).cv, w = full ? 400 : faceHD ? 460 : 260, h = full ? 460 : faceHD ? 460 : 260, c = cvOf(w, h), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
  if (A.n) { const W0 = src.width, H0 = src.height; if (full) { const s = Math.min(w / W0, h / H0); x.drawImage(src, (w - W0 * s) / 2, h - H0 * s, W0 * s, H0 * s); } else if (faceHD) { const s = Math.min(w / W0, h / H0); x.drawImage(src, (w - W0 * s) / 2, h - H0 * s, W0 * s, H0 * s); } else { const z = H0 * .5, cx = W0 * (L.art === 'ninja' ? .52 : L.art === 'elder' ? .44 : .52); x.drawImage(src, cx - z / 2, 0, z, z, 0, 0, w, h); } }
  else { const [hx, hy] = HEADS[A.b][0], ht = (X, Y, z) => { if (!L.hat) return; x.save(); x.scale(w / z, w / z); x.translate(-X, -Y); HA['h_' + L.hat].d(x, 0); x.restore(); }; if (full) { x.drawImage(src, hx - 170, 118, 298, 342, 0, 0, 400, 460); ht(hx - 170, 118, 298); } else { const z = faceHD ? 330 : 188; if (faceHD) x.drawImage(src, hx - 210, Math.max(0, hy - 170), 400, 400, 0, 0, w, h); else x.drawImage(src, hx - z / 2 - 14, hy - z * .64, z, z, 0, 0, w, h); if (faceHD) ht(hx - 210, Math.max(0, hy - 170), 400); else ht(hx - z / 2 - 14, hy - z * .64, z); } }
  return icCache[k] = c.toDataURL();
};

/* ---------- Phông nền và mặt đất ---------- [phông, mặt đất, bục, đường chân trời, [xoay màu, tươi, sáng], ám màu, lật] */
const SCENE = {
  village_lam: ['m2', 'lat', 'co', .746], meadow: ['m1', 'co', 'co', .742], shroom: ['n5', 'nam', 'tim', .76], crystal: ['n4', 'tim', 'tim', .782, [-68, 1, .9]],
  village_luc: ['lang', 'dam', 'dam', .82], swamp: ['m4', 'dam', 'dam', .725], spore: ['n5', 'nam', 'tim', .76, [38, 1.05, 1.06], 0, 1], vines: ['n1', 'co', 'dam', .79, [12, 1.1, .86], '#d8ffd0'],
  village_xich: ['m3', 'da', 'da', .746], canyon: ['m3', 'da', 'da', .746, [6, 1.05, 1], 0, 1], lava: ['m3', 'da', 'da', .746, [-10, 1.1, .62], '#ffc4b4'], forge: ['n6', 'be', 'be', .769, [-22, 1.6, .62], '#ff9a70'],
  arena: ['m2', 'lat', 'co', .746, , , 1], reef: ['n2', 'cat', 'cat', .758], abyss: ['n2', 'cat', 'tim', .758, [22, 1.1, .55], '#a8b8ff', 1],
  desert: ['m3', 'da', 'da', .746, [14, .82, 1.12], '#fff0c8', 1], ruins: ['n6', 'be', 'be', .769], factory: ['n6', 'be', 'be', .769, [-8, 1.2, .72], '#ffc8a8', 1],
  snow: ['n3', 'tuyet', 'tuyet', .787], icelake: ['n3', 'tuyet', 'tuyet', .787, [22, 1.1, .92], '#e8d8ff', 1], icepal: ['n4', 'tuyet', 'tuyet', .782, [-66, .95, .95]],
  voidisle: ['n4', 'tim', 'tim', .782], voidruin: ['n4', 'tim', 'tim', .782, [-118, .9, .85], 0, 1], cloud: ['dong', 'tuyet', 'may', .82, [18, .5, 1.18], '#ffe6f6'], garden: ['n5', 'nam', 'tim', .76, [-28, 1, 1.05], '#ffe0ff'],
  rift: ['n4', 'tim', 'tim', .782, [14, 1.2, .62]], temple: ['n4', 'tim', 'tim', .782, [48, .95, .72], '#ffd8b0', 1],
};
/* mặt đất, bục cùng họ với phông thì đổi màu theo phông */
const KIN = { m1: 'co', m2: 'lat co', m3: 'da', m4: 'dam', n1: 'co dam', n2: 'cat tim', n3: 'tuyet', n4: 'tim', n5: 'nam tim', n6: 'be', lang: 'dam', dong: '' }, kin = (s, k) => KIN[s[0]].split(' ').includes(k) ? s[4] : null;
const GRD = { co: [.2293, 157, 565, 1], lat: [.2119, 151, 560, 1], da: [.242, 157, 600, 1], dam: [.2086, 163, 540, 1], cat: [.3182, 132, 390, 1.24], tuyet: [.313, 115, 480, 1.24], tim: [.2832, 113, 450, 1.24], nam: [.2443, 131, 440, 1.24], be: [.24, 125, 450, 1.24] };
const HM = `vec3 hue(vec3 c,vec3 g){float a=g.x*.01745,s=sin(a),k=cos(a);vec3 w=vec3(.577);c=c*k+cross(w,c)*s+w*dot(w,c)*(1.-k);float l=dot(c,vec3(.3,.59,.11));return max(vec3(0.),mix(vec3(l),c,g.y))*g.z;}`;
let back = null;
function initBack() {
  if (back) return; back = new T3.Mesh(new T3.PlaneGeometry(2, 2), new T3.ShaderMaterial({ depthTest: false, depthWrite: false,
    uniforms: { map: { value: null }, m2: { value: null }, mx: { value: 0 }, g: { value: new V3(0, 1, 1) }, tn: { value: col('#fff') }, of: { value: new T3.Vector2() }, sc: { value: new T3.Vector2(1, 1) }, hz: { value: .7 }, sy: { value: 0 }, nt: { value: 0 }, st: { value: 0 }, fx: { value: 0 }, uTime },
    vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader: `uniform sampler2D map;uniform vec3 g,tn;uniform vec2 of,sc;uniform float hz,sy,nt,st,uTime,fx;varying vec2 p;${NOISE}${HM}
    void main(){vec2 u=vec2(p.x*sc.x+of.x,(1.-hz)+(p.y-sy)*sc.y);float top=smoothstep(1.,1.5,u.y)*.85;vec2 w=u;if(w.y>.985)w.y=1.97-w.y;
    w.x+=(vn(vec2(u.x*22.,u.y*16.+uTime*.7))-.5)*.0016*smoothstep(.95,.6,u.y);if(fx>1.5)w+=vec2(sin(u.y*24.+uTime*1.3),cos(u.x*18.+uTime))*.0022;
    vec3 q=texture2D(map,vec2(w.x,clamp(w.y,.004,.985))).rgb;vec3 sky=texture2D(map,vec2(w.x*.02+.3,.93),7.).rgb;q=mix(q,sky,top);
    q=hue(q,g)*tn;q=mix(q,q*vec3(.2,.27,.56)+vec3(.004,.008,.03),nt);
    if(nt>.05){vec2 s=vec2(u.x*150.,u.y*75.),i=floor(s);float r=h21(i);q+=nt*step(.965,r)*smoothstep(.22,0.,length(fract(s)-.5))*smoothstep(hz>.0?.72:.7,1.,u.y)*.8*(.6+.4*sin(uTime*2.+r*80.));}
    q=mix(q,vec3(.03,.025,.09)+vec3(.12,.08,.24)*fbm(p*2.+uTime*.15),st*.88);
    gl_FragColor=vec4(q,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); back.frustumCulled = false; back.renderOrder = -100; scene.add(back);
}
function loadBg(n) { if (ART.bg[n]) return ART.bg[n]; return ART.bg[n] = new Promise(r => { const go = () => (ART.p?.['b_' + n] || Promise.resolve()).then(r); if (ART.img['b_' + n]) return go(); const s = document.createElement('script'); s.src = `art/b_${n}.js`; s.onload = go; s.onerror = () => { ART.bg[n] = null; r(); }; document.head.appendChild(s); }); }
function bgTex(n) { const k = 'b_' + n; if (ART.tex[k]) return ART.tex[k]; const t = new T3.Texture(ART.img[k]); t.colorSpace = T3.SRGBColorSpace; t.wrapS = T3.MirroredRepeatWrapping; t.generateMipmaps = true; t.minFilter = T3.LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true; /* giữ tối đa 4 phông trong bộ nhớ */ const old = Object.keys(ART.tex).filter(x => x.startsWith('b_')); if (old.length > 3) { ART.tex[old[0]].dispose(); delete ART.tex[old[0]]; } return ART.tex[k] = t; }
function setBack(th) {
  initBack(); const s = SCENE[th], u = back.material.uniforms; ART.sc = s; back.visible = false; sky.visible = true; const id = ART.tr = Math.random();
  loadBg(s[0]).then(() => { if (ART.tr !== id || !ART.img['b_' + s[0]]) return; u.map.value = bgTex(s[0]); u.g.value.set(...(s[4] || [0, 1, 1])); u.tn.value.set(s[5] || '#ffffff'); u.hz.value = s[3]; u.fx.value = /reef|abyss/.test(th) ? 2 : 1; back.visible = true; sky.visible = false; });
}
const _p = new V3();
/* đường chân đất trong tranh trùng với mặt đất thật; bay lên thì phông trôi chậm hơn mặt đất */
function stepBack() {
  if (!back?.visible) { if (back) sky.visible = true; return; } sky.visible = false; const u = back.material.uniforms, as = cam.aspect, im = u.map.value.image, pa = im.naturalWidth / im.naturalHeight, f = ART.sc[6] ? -1 : 1, play = mode === 'play', y0 = play ? camS.y * S : 0;
  cam.updateMatrixWorld(); const gy = _p.set(cam.position.x, 0, 0).project(cam).y, py = play ? _p.set(cam.position.x, y0, 0).project(cam).y : gy, hz = ART.sc[3], z = Math.max(.9, (1 - py) / (2 * hz) * 1.13); u.sc.value.set(as / pa / 2 / z * f, .5 / z); u.of.value.x = .5 + cam.position.x * .021 * f; u.sy.value = Math.min(gy, py) * .22 + py * .78; u.nt.value = night * .85; u.st.value = sky.material.uniforms.storm.value;
}
/* dải mặt đất theo độ cao thật của bản đồ */
function paintGround(g, wu) {
  const s = ART.sc, n = s[1], G0 = GRD[n], im = ART.img['g_' + n]; if (!im) return; const t = ART.tex['g_' + n] || (() => { const t = new T3.Texture(im); t.colorSpace = T3.SRGBColorSpace; t.wrapS = T3.MirroredRepeatWrapping; t.premultiplyAlpha = true; t.generateMipmaps = true; t.minFilter = T3.LinearMipmapLinearFilter; t.anisotropy = 16; t.needsUpdate = true; return ART.tex['g_' + n] = t; })();
  const px = 50, h = G0[1] * G0[3] / px, w = G0[2] * G0[3] / px, up = G0[0] * h, x0 = -26, x1 = wu + 26, N = Math.round((x1 - x0) * 3), v = [], uv = [], ix = [];
  for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N, y = gnd(x / S) * S + up; for (const [d, k] of [[0, 1], [h, 0], [h + 14, -14 / h]]) { v.push(x, y - d, 0); uv.push(x / w, k); } if (i) { const a = i * 3; for (const j of [0, 1]) ix.push(a - 3 + j, a - 2 + j, a + j, a + j, a - 2 + j, a + 1 + j); } }
  const geo = new T3.BufferGeometry(); geo.setAttribute('position', new T3.Float32BufferAttribute(v, 3)); geo.setAttribute('uv', new T3.Float32BufferAttribute(uv, 2)); geo.setIndex(ix);
  const mat = new T3.ShaderMaterial({ transparent: true, depthWrite: false, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, side: T3.DoubleSide, uniforms: { map: { value: t }, g: { value: new V3(...(kin(s, n) || [0, 1, 1])) }, tn: { value: col(s[5] || '#fff') }, nt: { value: 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D map;uniform vec3 g,tn;uniform float nt;varying vec2 u;${HM}void main(){float z=mod(max(.17-u.y,0.),.6),y=u.y<.17?.17+min(z,.6-z):u.y;vec4 t=texture2D(map,vec2(u.x,max(y,.008)),-.35);vec3 q=hue(t.rgb,g)*tn;q*=mix(1.,.24,smoothstep(.3,-.9,u.y));q=mix(q,q*vec3(.24,.32,.62),nt);gl_FragColor=vec4(q,t.a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  const m = own(new T3.Mesh(geo, mat)); m.position.z = -.25; m.renderOrder = -20; m.frustumCulled = false; g.add(m); W.tick.push(() => { mat.uniforms.nt.value = night * .85; });
}
function paintPlats(g) {
  const s = ART.sc, [pk, ph] = PDYE[s[2]] || [s[2]], k = 'p_' + pk, im = ART.img[k]; if (!im) return; const h4 = kin(s, s[2]), o = h4 ? [h4[0] + (ph?.[0] || 0), (h4[1] ?? 1) * (ph?.[1] || 1), (h4[2] ?? 1) * (ph?.[2] || 1)] : ph, t = texOf(k + (o || ''), () => hueCv(k, o)), c = col(s[5] || '#fff');
  W.plats.forEach((p, i) => { const mat = paintMat(t), m = own(new T3.Mesh(gCard, mat)), w = p.w * S * 1.12, h = w * t.image.height / t.image.width * .9; m.geometry = gCard.clone(); m.scale.set(w * (i % 2 ? -1 : 1), h, 1); m.position.set(p.x * S, p.y * S - h * (1 - PTOP[s[2]]), -.2); m.renderOrder = -10; mat.uniforms.uTint.value.copy(c); g.add(m); W.tick.push(() => { mat.uniforms.uTint.value.copy(c).lerp(col('#5a70b8'), night * .8); }); });
}
/* vị trí mặt trên của bục trong ảnh, tính từ trên xuống */
const PDYE = { tim: ['co', [188, 1.15, .88]], be: ['da', [4, .28, .72]], cat: ['da', [6, .62, 1.05]], may: ['tuyet', [28, .55, 1.12]], dam: ['co', [16, 1.05, .9]] };
const PTOP = { co: .34, da: .25, dam: .34, tuyet: .24, tim: .34, be: .25, cat: .25, may: .24 };
