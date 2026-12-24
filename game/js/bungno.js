/* BÙNG NỔ: thay bong bóng sáng cũ bằng vụ nổ có lớp lang: lóe trắng, cầu lửa cuộn khối, khói tối, đất đá văng, bụi lăn sát đất, vết cháy còn lại.
   Ba cỡ theo bán kính r truyền vào E.boom: nhỏ (dưới 100), vừa, lớn (từ 180). Không đổi sát thương, tầm đánh hay nhịp trận. */
const NO = { k: 0, kt: 9, im: 0, li: 0, x: 0, y: 0, gap: 0, n: 0, at: -1 };

/* ---------- Vân khói nướng sẵn: R khối phồng, G nhiễu mịn, B hướng sáng. Tính một lần lúc tải, khi vẽ chỉ còn tra ảnh ---------- */
const noTex = (() => {
  const N = 128, H = new Float32Array(N * N), F2 = new Float32Array(N * N), d = new Uint8Array(N * N * 4); let sd = 11; const rd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  for (const [c, w] of [[5, .56], [10, .29], [20, .15]]) { const q = Array.from({ length: c * c }, () => [rd(), rd()]); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x / N * c, Y = y / N * c, i = X | 0, j = Y | 0; let m = 9; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const o = q[(j + b + c) % c * c + (i + a + c) % c], e = (i + a + o[0] - X) ** 2 + (j + b + o[1] - Y) ** 2; if (e < m) m = e; } H[y * N + x] += w * Math.max(0, 1 - Math.sqrt(m) * 1.02); } }
  for (const [c, w] of [[4, .5], [8, .3], [16, .2]]) { const q = Array.from({ length: c * c }, rd), s = t => t * t * (3 - 2 * t); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = x / N * c, Y = y / N * c, i = X | 0, j = Y | 0, u = s(X - i), v = s(Y - j), g = (a, b) => q[(j + b) % c * c + (i + a) % c]; F2[y * N + x] += w * lerp(lerp(g(0, 0), g(1, 0), u), lerp(g(0, 1), g(1, 1), u), v); } }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, g = (a, b) => H[(y + b + N) % N * N + (x + a + N) % N], l = .5 + (g(2, -2) - g(-2, 2)) * 1.5; d.set([clamp(H[i], 0, 1) * 255, clamp(F2[i], 0, 1) * 255, clamp(l, 0, 1) * 255, 255], i * 4); }
  const t = new T3.DataTexture(d, N, N, T3.RGBAFormat); t.wrapS = t.wrapT = T3.RepeatWrapping; t.magFilter = T3.LinearFilter; t.minFilter = T3.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
})();

/* ---------- Bảng màu năm nấc: lõi trắng, sáng, chính, sẫm, khói. Nấc sáng lệch về vàng hoặc lam ngọc, nấc sẫm lệch về đỏ hoặc chàm nên không bị hồng bệch ---------- */
const NOC = {}, noCol = c => NOC[c] || (NOC[c] = (() => {
  const o = {}, q = new T3.Color(c); q.getHSL(o, T3.SRGBColorSpace); let { h, s } = o; if (o.l > .82 && h > .04 && h < .2) { h = .1; s = .9; } else if (s < .25 || o.l > .93) { h = .57; s = .55; } s = Math.max(.6, s);
  const am = h < .19 || h > .93, [a, b] = am ? [.048, -.035] : h < .45 ? [-.07, .06] : h < .7 ? [-.055, .045] : [.07, -.05], k = (H, x, l, m = 1) => new T3.Color().setHSL((H + 1) % 1, x, l, T3.SRGBColorSpace).multiplyScalar(m);
  if (am) h = h > .9 ? h - 1 + .02 : h; const hs = am ? Math.min(h + a, Math.max(.135, h)) : h + a; return [k(hs, 1, .93, 1.9), k(hs, 1, .62, 1.3), k(h, Math.max(.85, s), .5, 1.12), k(h + b, .8, .27), k(h + b, .24, .2)];
})());

/* ---------- Một chương trình vẽ cho mọi lớp. 0 cầu lửa, 1 bụi khói, 2 sao va chạm, 3 vết cháy, 4 tia, 5 lõi trắng, 6 vòng xung kích ---------- */
const NOF = `uniform sampler2D nt;uniform float t,sd,a;uniform int mode;uniform vec3 c0,c1,c2,c3,sm;varying vec2 u;
float hh(float n){return fract(sin(n*12.9898+sd*78.233)*43758.5453);}float B(float h,float x){return smoothstep(x-.035,x+.035,h);}
void main(){vec2 p=u*2.-1.;float r=length(p),g=atan(p.y,p.x),w=0.;vec3 q=c0;
if(mode<2){float R=mode==0?.26+.66*(1.-pow(1.-min(1.,t*1.2),4.)):.5+.42*(1.-pow(1.-t,3.));vec2 d=p/R,e0=p/max(r,.001);
  vec4 A=texture2D(nt,d*.19+sd-vec2(0.,t*.08)),C=texture2D(nt,d*.42+sd*1.7-e0*t*.1);float n=A.r*.6+C.r*.4,e=1.-r/R+(n-.5)*.75,l=A.b*.62+C.b*.38;
  float ds=smoothstep(mode==0?.36:.3,1.,t)*.95;w=smoothstep(0.,.04,e)*smoothstep(ds-.03,ds+.05,n*.8+min(e,.5)*.3+.02);
  q=mix(sm*.55,sm*1.35,B(l,.46));q=mix(q,sm*2.5,B(l,.58));
  if(mode==0){float h=min(e,.75)*.95+(n-.5)*.9+.78-t*2.35;q=mix(q,c3*(.7+l*.7),B(h,.08));q=mix(q,c2,B(h,.32));q=mix(q,c1,B(h,.58));q=mix(q,c0,B(h,.86));}else w*=.9;}
else if(mode==2){float N=11.,k=g*N/6.28318+sd*9.,i=mod(floor(k),N),f=1.-abs(fract(k)-.5)*2.,L=mix(.3,.42+.56*hh(i+1.),pow(f,1.7)),e=r/L;w=smoothstep(1.,.94,e);q=mix(c2,c1,smoothstep(.95,.86,e));q=mix(q,c0,smoothstep(.78,.7,e));}
else if(mode==3){vec4 A=texture2D(nt,p*.3+sd);float n=A.g,cr=smoothstep(.3,.12,A.r)*smoothstep(1.,.3,r)*(1.-t);w=smoothstep(.95,.35,r+(n-.5)*.7)*.72;q=mix(sm*.45,c2*1.5,cr);q=mix(q,c1*1.4,cr*cr*(1.-t));w=max(w,cr*.9);}
else if(mode==4){float N=26.,k=g*N/6.28318+sd*5.,i=mod(floor(k),N),f=1.-abs(fract(k)-.5)*2.,L=.35+.65*hh(i+3.);w=smoothstep(1.-.75*(1.-r/L),1.,f)*step(r,L)*smoothstep(.1,.3,r)*step(.3,hh(i+9.));q=mix(c1,c0,smoothstep(.5,.15,r));}
else if(mode==5){float R=.9+.08*(texture2D(nt,vec2(g*.16,sd)).g-.5);w=smoothstep(R,R-.03,r);q=mix(c0,c1,smoothstep(R-.26,R-.1,r));q=mix(q,c2,smoothstep(R-.09,R-.02,r));}
else{float n=texture2D(nt,vec2(g*.32,sd+t*.2)).g,W=.13*(1.-t)+.012;w=smoothstep(.97,.95,r)*smoothstep(.97-W-n*W,.97-W*.4,r);q=mix(c1,c0,smoothstep(.97-W*.6,.96,r));}
w*=a;gl_FragColor=vec4(q*w,w);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
const noMat = () => new T3.ShaderMaterial({ transparent: true, depthWrite: false, side: T3.DoubleSide, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, uniforms: { nt: { value: noTex }, t: { value: 0 }, sd: { value: 0 }, a: { value: 1 }, mode: { value: 0 }, c0: { value: null }, c1: { value: null }, c2: { value: null }, c3: { value: null }, sm: { value: null } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: NOF });
/* kho tấm vẽ dùng lại: không tạo rác giữa trận, và chặn trên số lớp chồng nhau */
const NOP = []; function noTam(mode, C) {
  let m = NOP.find(q => !q.parent); if (!m) { if (NOP.length >= 64) return null; m = new T3.Mesh(gQuad, noMat()); m.keep = 1; m.frustumCulled = false; NOP.push(m); }
  const u = m.material.uniforms; u.mode.value = mode; u.t.value = 0; u.a.value = 1; u.sd.value = rnd(1); [u.c0.value, u.c1.value, u.c2.value, u.c3.value, u.sm.value] = C; m.rotation.set(0, 0, 0); m.renderOrder = 0; m.material.polygonOffset = false; m.visible = true; return m;
}
const noTrong = () => 64 - NOP.reduce((n, m) => n + (m.parent ? 1 : 0), 0);
/* o: z, ro thứ tự vẽ, T đời sống, vx/vy trôi (đơn vị game), d trễ, a(k) độ đậm, s(k) co giãn, sy ép dẹt, rot */
function noLop(mode, C, x, y, r, o = {}) {
  const m = noTam(mode, C); if (!m) return; const u = m.material.uniforms, T = o.T || .6, D = o.d || 0; m.renderOrder = o.ro ?? 7; m.rotation.z = o.rot ?? (mode === 0 || mode === 1 ? rnd(-.5, .5) : rnd(TAU));
  fx(m, T + D, (_, f) => { const k = (f.t - D) / T; m.visible = k >= 0; if (k < 0) return; const e = 1 - (1 - Math.min(1, k)) ** 3, s = Math.max(.001, r * S * (o.s ? o.s(k) : 1)); u.t.value = Math.min(1, k); u.a.value = o.a ? o.a(k) : 1; m.position.set((x + (o.vx || 0) * e) * S, (y + (o.vy || 0) * e) * S, o.z ?? .3); m.scale.set(s, s * (o.sy || 1), 1); });
  return m;
}

/* ---------- Đất đá văng: một lệnh vẽ cho cả kho ---------- */
const NDN = 72, NDA = new Array(NDN).fill(null), noDa = new T3.InstancedMesh(rock(4), new T3.MeshLambertMaterial({ flatShading: true }), NDN), nM = new T3.Matrix4(), nQ = new T3.Quaternion(), nE = new T3.Euler(), nP = new V3(), nS = new V3(); let ndI = 0, ndSong = 0;
noDa.frustumCulled = false; noDa.visible = false; { const z = new T3.Matrix4().makeScale(0, 0, 0), c = new T3.Color('#fff'); for (let i = 0; i < NDN; i++) { noDa.setMatrixAt(i, z); noDa.setColorAt(i, c); } } scene.add(noDa);
function noVang(x, y, n, r, C, dat) { n = Math.ceil(n * Math.min(1.2, G.hat ?? 1)); for (let i = 0; i < n; i++) { const a = rnd(.35, Math.PI - .35), v = r * S * rnd(1.8, 4.2); NDA[ndI] = { x: x * S + Math.cos(a) * r * S * .15, y: y * S + .1, z: rnd(-.35, .5), vx: Math.cos(a) * v * 1.15, vy: Math.sin(a) * v + 3, l: rnd(.8, 1.35), s: rnd(.05, .13) * clamp(r / 130, .7, 1.7), a: rnd(6), w: rnd(-14, 14), h: Math.random() < .5 ? C[1] : null, C, n: 0 }; noDa.setColorAt(ndI, dat); ndI = (ndI + 1) % NDN; } ndSong = 1; noDa.visible = true; noDa.instanceColor.needsUpdate = true; }
function noBuocDa(dt) {
  if (!ndSong) return; ndSong = 0; for (let i = 0; i < NDN; i++) {
    const p = NDA[i]; if (!p) continue; p.l -= dt; if (p.l <= 0) { NDA[i] = null; noDa.setMatrixAt(i, nM.makeScale(0, 0, 0)); continue; } ndSong = 1; p.vy -= 24 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; const g = gnd(p.x / S) * S + p.s * .6;
    if (p.y < g && p.vy < 0) { p.y = g; p.vy *= -.32; p.vx *= .5; p.w *= .4; if (!p.n++) E.dust(p.x / S, p.y / S, 1, 1.2); }
    if (p.h && !p.n && Math.random() < dt * 34 * (G.hat ?? 1)) part(p.x / S, p.y / S, { z: p.z, life: rnd(.12, .3), size: p.s * rnd(1.2, 2.6), col: p.h, vy: rnd(-.3, .8), vx: rnd(-.4, .4) }); const q = p.s * Math.min(1, p.l * 5); nM.compose(nP.set(p.x, p.y, p.z), nQ.setFromEuler(nE.set(p.a, p.a * .7, p.a * .4)), nS.set(q * 1.2, q, q)); noDa.setMatrixAt(i, nM);
  } noDa.instanceMatrix.needsUpdate = true; if (!ndSong) noDa.visible = false;
}
const stepFxN = stepFx; stepFx = function (dt) { stepFxN(dt); noBuocDa(dt); };

/* ---------- Máy quay giật và khung va chạm ---------- */
/* giật tới rồi nảy về; tôn trọng mục Rung màn hình */
function noGiat(k) { k *= [0, .55, 1][OPT.shake]; if (k > NO.k * Math.exp(-NO.kt * 7)) { NO.k = k; NO.kt = 0; } }
/* vạch tốc độ quanh rìa, và 0,07 giây hai màu cho đòn lớn. Tối đa một lần mỗi 2,5 giây; tắt hẳn khi tắt Lóe sáng */
function noKhung(x, y, C, li, im) { NO.x = x; NO.y = y; NO.li = Math.max(NO.li, li); if (im && OPT.fla && NO.gap <= 0) { NO.im = .07; NO.gap = 2.5; NO.c = C; } }
{ const p0 = initGfx; initGfx = function (cv) { p0(cv); const m = grade.material, u = m.uniforms; u.ng = { value: new T3.Vector4(0, 0, 0, 0) }; u.nc = { value: new V3(1, 1, 1) }; const a = 'varying vec2 u0;', b = 'q=mix(q,vec3(1.),flash);', s = m.fragmentShader; if (!s.includes(a) || !s.includes(b)) return;
  m.fragmentShader = s.replace(a, a + 'uniform vec4 ng;uniform vec3 nc;').replace(b, b + `if(ng.z>.004){vec2 e=(u0-ng.xy)*vec2(asp,1.);float l=length(e),k=atan(e.y,e.x)*30.558,i=mod(floor(k),192.),f=abs(fract(k)-.5)*2.,s=hh(vec2(i,floor(tm*22.))),o=max(0.,l-.34-s*.55);q=mix(q,nc*.35+.75,step(f,o*1.5)*step(.45,hh(vec2(i,3.)))*ng.z);}if(ng.w>.5){float z=dot(q,vec3(.3,.59,.11));float l=length((u0-ng.xy)*vec2(asp,1.)),y=z+exp(-l*l*22.)*.55;vec3 dk=mix(vec3(dot(nc,vec3(.33))),nc,.45);q=mix(dk*.03,mix(dk*.2,vec3(1.,.98,.94),smoothstep(1.02,1.05,y)),smoothstep(.5,.54,y));}`); m.needsUpdate = true; }; }
/* rời trận giữa lúc khung hai màu đang bật: camStep không chạy ở sảnh nên phải tắt tại đây */
function noTat() { NO.li = NO.im = NO.k = 0; const n = grade.uniforms.ng?.value; if (n) n.z = n.w = 0; }
const camStepN = camStep; camStep = function (dt) {
  camStepN(dt); NO.gap -= dt; NO.kt += dt; NO.im -= dt; NO.li = Math.max(0, NO.li - dt * 3.4); const k = NO.k * Math.exp(-NO.kt * 6.5), n = grade.uniforms.ng?.value; if (k > .004 && !(typeof FG !== 'undefined' && FG.on)) { cam.position.z -= k * 1.5 * Math.cos(NO.kt * 21); cam.rotateZ(k * .022 * Math.sin(NO.kt * 34)); }
  if (n) { if (NO.li > 0 || NO.im > 0) { shV.set(NO.x * S, NO.y * S, 0).project(cam); n.set((shV.x + 1) / 2, (shV.y + 1) / 2, Math.min(.85, NO.li), NO.im > 0 && NO.c ? 1 : 0); const c = NO.c?.[2]; if (c) grade.uniforms.nc.value.set(c.r, c.g, c.b); } else n.z = n.w = 0; }
};

/* ---------- Vụ nổ ---------- */
const NOD = {}, noDat = () => { const c = W?.th?.gnd?.[1] || '#8a6a4a'; return NOD[c] || (NOD[c] = (() => { const q = new T3.Color(c), w = m => q.clone().multiplyScalar(m); return { da: w(.8), bui: [w(1), w(1), w(1), w(.4), q.clone().lerp(new T3.Color('#c9b8a4'), .35).multiplyScalar(.42)] }; })()); };
/* tối đa ba vụ nổ đầy đủ trong 0,1 giây; quá số đó thì chỉ vẽ lớp chính */
const noDem = () => { if (G.time - NO.at > .1) { NO.at = G.time; NO.n = 0; } return ++NO.n; };
E.boom = function (x, y, c, r = 150) {
  const C = noCol(c), g = gnd(x), D = noDat(), L = r >= 180 ? 2 : r >= 100 ? 1 : 0, n = noDem(), du = n <= 3 && noTrong() > 18, sat = y - g < r * .9, hq = G.q > 0, Y = sat ? Math.max(y, g + r * .34) : y;
  /* lóe: lõi trắng và tia, rất ngắn */
  noLop(5, C, x, Y, r * .54, { T: .13 + L * .025, z: .5, ro: 9, s: k => .45 + .75 * Math.sqrt(k), a: k => k < .55 ? 1 : 1 - (k - .55) / .45 }); if (du) noLop(4, C, x, Y, r * (1.7 + L * .3), { T: .2 + L * .05, z: .46, ro: 8, s: k => .5 + .5 * (1 - (1 - k) ** 3), a: k => 1 - k * k });
  /* cầu lửa: khối chính sau lưng nhân vật để vẫn thấy người và quái, vài khối nhỏ phía trước */
  noLop(0, C, x, Y, r * 1.08, { T: .6 + L * .13, z: -.22, ro: .4, vy: r * .16 });
  if (du) for (let i = 0, N = hq ? 3 + L * 2 : 2; i < N; i++) { const a = (i + rnd(.2, .8)) / N * Math.PI * (sat ? 1 : 2), q = r * rnd(.32, .52); const sau = i % 3 || r > 200; noLop(0, C, x + Math.cos(a) * r * .3, Y + Math.sin(a) * r * .22, q, { T: sau ? rnd(.42, .6) + L * .1 : .4, d: .03 + i * .018, vx: Math.cos(a) * r * rnd(.4, .72), vy: Math.sin(a) * r * rnd(.35, .7), z: sau ? -.16 - i * .01 : .24, ro: sau ? .5 : 7 }); }
  /* xung kích */
  noLop(6, C, x, Y, r * (1.45 + L * .15), { T: .3 + L * .06, z: .2, ro: 7, s: k => .2 + .8 * (1 - (1 - k) ** 3), a: k => (1 - k) * .9 }); shock(x, Y, r * 2.2, .03 + L * .012, .5);
  if (sat) {
    /* bụi cuộn sát đất hai bên */
    if (du && L) for (const s of [-1, 1]) for (let i = 0; i < (hq ? 1 + L : 1); i++) { const q = r * rnd(.24, .36), X = x + s * r * (.25 + i * .12); noLop(1, D.bui, X, g + q * .42, q, { T: .75 + i * .16 + L * .12, d: .05 + i * .05, vx: s * r * (1.05 - i * .28), vy: q * .25, sy: .74, z: -.12 - i * .02, ro: .6, s: k => .55 + .6 * k }); }
    /* vết cháy nằm lại trên đất */
    if (du && r > 60) { const m = noTam(3, C); if (m) { m.rotation.set(-Math.PI / 2, Math.atan2(gnd(x - 20) - gnd(x + 20), 40), 0, 'YXZ'); m.position.set(x * S, g * S + .05, .1); m.material.polygonOffset = true; m.material.polygonOffsetFactor = -8; m.material.polygonOffsetUnits = -280; m.renderOrder = 0; const u = m.material.uniforms; fx(m, 1.4 + L * .7, k => { m.scale.setScalar(r * .95 * S * Math.min(1, .5 + k * 9)); u.t.value = Math.min(1, k * 1.5); u.a.value = Math.min(1, (1 - k) * 2.5); }); } }
    noVang(x, g + 6, du ? [5, 10, 18][L] : 2, r, C, D.da);
  }
  /* tia lửa, tàn lửa bay chậm */
  spark(x, Y, c, du ? [16, 30, 48][L] : 6, 14 + L * 7, { life: 1.4, size: 1.4 }); const t0 = '#' + C[1].clone().multiplyScalar(1 / 1.3).getHexString(); for (let i = 0, N = Math.ceil((du ? [5, 12, 24][L] : 2) * (G.hat ?? 1)); i < N; i++) { const a = rnd(TAU), v = r * S * rnd(.4, 1.5); part(x + Math.cos(a) * r * .3, Y + Math.sin(a) * r * .25, { vx: Math.cos(a) * v, vy: Math.abs(Math.sin(a)) * v + 1, z: rnd(-.3, .5), life: rnd(.7, 1.5), size: rnd(.06, .13), c: t0, k: 2.6, drag: 1.6, g: -.6, sway: 2.2 }); }
  light(x, Y, c, 90 + L * 60, .45 + L * .15); shake([.2, .35, .62][L]); if (n < 2 || L > 1) noGiat([.12, .32, .8][L]);
  if (L > 1) { noKhung(x, Y, C, .9, r >= 200); hitStop(.06); sfx('noto'); if (sat && hq && du) noCot(x, g, r, C); } else if (L && n < 2) noKhung(x, Y, C, .35);
};
/* cột khói lửa cho đòn lớn nhất */
function noCot(x, g, r, C) { for (let i = 0; i < 4; i++) noLop(0, C, x + rnd(-8, 8), g + r * (.55 + i * .12), r * (.3 + i * .07), { T: .62 + i * .06, d: .08 + i * .05, vy: r * (.3 + i * .32), z: -.3 - i * .01, ro: .3 }); }

/* ---------- Đòn thường: sao va chạm nhọn, chí mạng to hơn; hạ quái thì vỡ tung ---------- */
let nhT = -1, nhN = 0; const hitN = E.hit; E.hit = function (x, y, c, big) {
  hitN.call(this, x, y, c, big); if (G.time !== nhT) { nhT = G.time; nhN = 0; } if (++nhN > 3) return; const C = noCol(c); noLop(2, C, x, y, big ? 104 : 60, { T: big ? .22 : .15, z: .48, ro: 9, s: k => .55 + .6 * (1 - (1 - k) ** 4), a: k => k < .6 ? 1 : 1 - (k - .6) / .4 });
  if (big) { noLop(4, C, x, y, 165, { T: .2, z: .46, ro: 8, s: k => .5 + .5 * k, a: k => 1 - k }); noGiat(.16); }
};
const hitFoeN = hitFoe; hitFoe = function (f, d, o = {}) { const c0 = f.dead, h = f.hp; hitFoeN(f, d, o); if (c0 || o.pet || !o.heavy || h <= f.hp || !onCam(f)) return; const x = f.x, y = f.y + f.h * .5; noLop(2, noCol(o.c || '#ffd23f'), x, y, 92, { T: .2, z: .47, ro: 9, s: k => .5 + .6 * Math.sqrt(k), a: k => 1 - k * k }); noGiat(.2); };
let nkT = -1, nkN = 0; const killFoeN = killFoe; killFoe = function (f) {
  const c0 = f.dead, b = f.boss, x = f.x, y = f.y + f.h / 2, r = f.r, h = f.h; killFoeN(f); if (c0 || !onCam(f)) return; const c = b ? f.c || '#ffb43a' : elOf(f)[0], C = noCol(c);
  if (!b) { if (G.time - nkT > .12) { nkT = G.time; nkN = 0; } if (++nkN > 4 || f.elite) return; const q = clamp(r * 2.6, 44, 92); noLop(0, C, x, y, q, { T: .5, z: -.1, ro: .5, vy: 10 }); noLop(2, C, x, y, q * .95, { T: .16, z: .48, ro: 9, s: k => .6 + .5 * k, a: k => 1 - k * k }); noVang(x, gnd(x) + 8, 4, q, C, C[2]); return; }
  /* boss: nổ dây chuyền rồi một vụ lớn */
  const e0 = epoch; for (let i = 0; i < 5; i++) after(.14 + i * .13, () => { if (epoch !== e0) return; E.boom(x + rnd(-1, 1) * r * 1.5, y + rnd(-.4, .5) * h, i % 2 ? '#ffb43a' : c, 78 + i * 7); sfx('boom'); }); after(.95, () => { if (epoch !== e0) return; NO.gap = 0; E.boom(x, y, c, 330); E.pillar(x, gnd(x), c, 60, .9, 460); });
};

/* ---------- Tiếng nổ: tiếng nứt sắc, trầm sâu, đuôi ầm và đá rơi ---------- */
SND.boom = () => { noise(.05, 6000, { to: 1200, v: .7, type: 'highpass' }); noise(.8, 1500, { to: 55, v: .9 }); tone(120, .6, { to: 30, v: .75, type: 'sine' }); };
SND.noto = () => { const t = A.ctx.currentTime; noise(.07, 7000, { to: 900, v: .9, type: 'highpass' }); noise(1.6, 1900, { to: 42, v: 1 }); tone(95, 1.3, { to: 23, v: .95, type: 'sine' }); tone(190, .22, { to: 40, v: .4, type: 'triangle' }); for (let i = 0; i < 5; i++) noise(.09, 900 + i * 160, { v: .14 - i * .02, type: 'bandpass', at: t + .42 + i * .11 }); };

/* biên dịch sẵn trước trận để cú nổ đầu tiên không khựng */
const warmN = warm; warm = function () { const m0 = keepers; warmN(); if (!m0) { const m = new T3.Mesh(new T3.PlaneGeometry(.001, .001), noMat()), u = m.material.uniforms; [u.c0.value, u.c1.value, u.c2.value, u.c3.value, u.sm.value] = noCol('#ff7a1e'); m.frustumCulled = false; keepers.add(m); } };
