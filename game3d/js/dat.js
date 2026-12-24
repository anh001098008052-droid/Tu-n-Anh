/* ĐẤT: hình đảo, các vùng, màu, lưới chia ô có hai mức chi tiết */
const RONG = 1500, NG = 480, BUOC = RONG / NG, NUA = RONG / 2, HO = 7.2; /* HO: mặt hồ */
const DIEM = { baiBien: [18, 352], haiDang: [292, 226], cong: [-150, 118], chua: [-292, -8], ho: [22, -18], thac: [88, -44], caoNguyen: [170, -84], dinh: [26, -276], dai: [-60, 226] };
/* đường mòn nối các nơi */
const DUONG = [[[18, 345], [10, 290], [-20, 250], [-60, 226], [-110, 170], [-150, 118], [-196, 70], [-240, 30], [-292, -8]], [[-20, 250], [60, 214], [140, 222], [220, 232], [292, 226]], [[-110, 170], [-60, 110], [-34, 60], [-40, 0], [-60, -70], [-58, -112]], [[60, 214], [120, 150], [196, 90], [246, 30], [262, -30], [234, -78], [180, -84]]];
const xaDuong = (x, z) => { let m = 1e9; for (const L of DUONG) for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [c, d] = L[i], u = c - a, v = d - b, t = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v), 0, 1); m = Math.min(m, Math.hypot(x - a - u * t, z - b - v * t)); } return m; };
const rungK = (x, z, h) => clamp(ss(-.04, .1, fbm(x * .017 + 11, z * .017, 3)) * ss(7, 12, h) + ss(-.14, -.02, fbm(x * .02, z * .02, 2)) * ss(24, 14, h) * ss(2, 5, h) * .7, 0, 1);
const vang = (x, z) => ss(210, 90, Math.hypot((x + 232) * .95, z - 34) + fbm(x * .012, z * .012, 3) * 60); /* thung lũng lá đỏ */
const nuiK = (x, z) => ss(255, 0, Math.hypot(x - 26, (z + 276) * 1.02));
function caoGoc(x, z) {
  const d = Math.hypot(x * .93, z), a = Math.atan2(z, x), R0 = 452 + 46 * Math.sin(a * 3 + 1) + 30 * Math.sin(a * 5 + 2.3) + fbm(x * .006, z * .006, 4) * 130, m = clamp((R0 - d) / 200, -1.2, 1);
  let h = m > 0 ? 1.2 + 15 * ss(0, 1, m) + m * 3 : m * 20 - .4; if (m > 0) { h += (fbm(x * .011 + 9, z * .011, 5) * 21 + fbm(x * .04, z * .04, 3) * 3.4) * ss(.1, .75, m); }
  /* núi */
  const n = nuiK(x, z); if (n > 0) h += n ** 2.1 * 205 * (.62 + .52 * ridge(x * .0095 + 3, z * .0095, 5)) + ridge(x * .02, z * .02, 4) * 26 * n * (1 - n * .4);
  /* cao nguyên vách đứng, phía đông có dốc thoải để đi lên */
  const cx = x - 170, cz = z + 84, cd = Math.hypot(cx, cz) + fbm(x * .03, z * .03, 3) * 16, ca = Math.atan2(cz, cx), dc = ss(.75, .25, Math.abs(ca - .1)), pk = ss(100 + dc * 62, 88 - dc * 40, cd); h = lerp(h, 58 + fbm(x * .03, z * .03, 3) * 5, pk * ss(.05, .3, m));
  /* thung lũng êm */
  const g = vang(x, z); h = lerp(h, 17 + fbm(x * .013, z * .013, 3) * 15 + (Math.hypot(x + 232, z - 34) > 100 ? 0 : -1), g * .85);
  /* lòng hồ */
  const hd = Math.hypot(x - 22, (z + 18) * 1.12) + fbm(x * .04, z * .04, 3) * 12; h = lerp(h, HO + 1.6, ss(92, 62, hd)); h = lerp(h, .5, ss(58, 34, hd));
  return h;
}
const SAN = [[...DIEM.haiDang, 15, 15], [...DIEM.cong, 15, null], [...DIEM.chua, 27, null], [...DIEM.dinh, 15, null], [...DIEM.caoNguyen, 32, 58], [...DIEM.dai, 30, null], [-216, 66, 9, null]];
const DH = new Float32Array((NG + 1) ** 2), DM = new Uint8Array((NG + 1) ** 2 * 4), DC = new Float32Array((NG + 1) ** 2 * 3);
/* cao độ tại một điểm, đúng theo mặt tam giác của lưới */
function cao(x, z) { const X = clamp((x + NUA) / BUOC, 0, NG - .001), Z = clamp((z + NUA) / BUOC, 0, NG - .001), i = X | 0, j = Z | 0, u = X - i, v = Z - j, k = j * (NG + 1) + i, a = DH[k], b = DH[k + 1], c = DH[k + NG + 1], d = DH[k + NG + 2]; return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); }
const phap = (x, z, o = new V3()) => { const e = 1.6; return o.set(cao(x - e, z) - cao(x + e, z), e * 2, cao(x, z - e) - cao(x, z + e)).normalize(); };
const mv = (x, z, c) => DM[((clamp(Math.round((z + NUA) / BUOC), 0, NG)) * (NG + 1) + clamp(Math.round((x + NUA) / BUOC), 0, NG)) * 4 + c] / 255;
let datTex; const dat = { o: [], g: new T.Group() };
function dungDat() {
  for (const s of SAN) if (s[3] === null) s[3] = Math.max(5, caoGoc(s[0], s[1]));
  for (let j = 0, k = 0; j <= NG; j++) for (let i = 0; i <= NG; i++, k++) { const x = i * BUOC - NUA, z = j * BUOC - NUA; let h = caoGoc(x, z); for (const [a, b, r, y] of SAN) { const d = Math.hypot(x - a, z - b); const k = a === DIEM.haiDang[0] ? 3.4 : 2; if (d < r * k) h = lerp(h, y, ss(r * k, r, d)); } DH[k] = h; }
  /* đường mòn: làm phẳng nhẹ */
  const DX = new Float32Array(DH.length), D2 = DH.slice(); for (let j = 1, k; j < NG; j++) for (let i = 1; i < NG; i++) { k = j * (NG + 1) + i; const x = i * BUOC - NUA, z = j * BUOC - NUA; DX[k] = Math.hypot(x + 60, z - 226) < 24 ? Math.min(xaDuong(x, z), Math.max(0, Math.hypot(x + 60, z - 226) - 14) * .7) : Math.abs(x) < 330 && z < 360 && z > -300 ? xaDuong(x, z) : 99; if (DX[k] < 7) { let s = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) s += DH[k + a + b * (NG + 1)]; D2[k] = lerp(DH[k], s / 9, ss(7, 2, DX[k])); } } DH.set(D2);
  const c = new T.Color(), co = s => new T.Color(s), S = { cat: co('#e8d3a0'), uot: co('#b99f6c'), co1: co('#7f9a3c'), co2: co('#587f30'), vg1: co('#d3a743'), vg2: co('#b67f2c'), da: co('#7f7a72'), da2: co('#5c5f66'), tuyet: co('#f2f6ff'), mon: co('#c2a06a'), day: co('#8a9a78'), rung: co('#3a5c28') };
  for (let j = 0, k = 0; j <= NG; j++) for (let i = 0; i <= NG; i++, k++) { const x = i * BUOC - NUA, z = j * BUOC - NUA, h = DH[k], l = DH[Math.max(0, k - 1)], r = DH[Math.min(DH.length - 1, k + 1)], u = DH[Math.max(0, k - NG - 1)], d = DH[Math.min(DH.length - 1, k + NG + 1)], ny = 1 / Math.hypot((r - l) / (2 * BUOC), 1, (d - u) / (2 * BUOC)), n1 = fbm(x * .02, z * .02, 3), n2 = fbm(x * .09 + 5, z * .09, 2), g = vang(x, z);
    c.copy(S.co1).lerp(S.co2, ss(-.2, .25, n1)); c.lerp(S.rung, ss(.1, .35, n2) * .4 + rungK(x, z, h) * .6); const v = c.clone().copy(S.vg1).lerp(S.vg2, ss(-.2, .3, n1 + n2 * .5)); c.lerp(v, g); const cat = ss(4.6 + n1 * 3, 2.6 + n1 * 3, h); c.lerp(S.cat, cat); c.lerp(S.uot, ss(.9, .1, h)); c.lerp(S.day, ss(-1, -7, h)); const ho = Math.hypot(x - 22, z + 18) < 84 ? ss(HO + .9, HO - .3, h) : 0; c.lerp(S.uot, ho);
    const m = DX[k] ? ss(4.6 + n2 * 4, 2.2 + n2 * 3, DX[k]) * (1 - cat) : 0; c.lerp(S.mon, m * .85); const dv = ss(.8, .64, ny + n2 * .1); c.lerp(n1 > 0 ? S.da : S.da2, dv); const nui = ss(62, 105, h + n1 * 40); c.lerp(S.da2, nui * .75); const ty = ss(112, 140, h + n1 * 46) * ss(.5, .74, ny); c.lerp(S.tuyet, ty);
    DC[k * 3] = c.r; DC[k * 3 + 1] = c.g; DC[k * 3 + 2] = c.b; const p = k * 4; DM[p] = clamp((h + 12) / 20, 0, 1) * 255; DM[p + 1] = clamp((1 - cat) * (1 - m) * (1 - dv) * (1 - nui) * (1 - ho) * ss(HO, HO + .1, Math.hypot(x - 22, z + 18) < 60 ? h : 99), 0, 1) * 255; DM[p + 2] = g * 255; DM[p + 3] = 255; }
  datTex = new T.DataTexture(DM, NG + 1, NG + 1); datTex.magFilter = datTex.minFilter = T.LinearFilter; datTex.needsUpdate = true;
}
/* vũng nước đọng ở chỗ phẳng: phẳng như gương, gợn theo hạt mưa */
const VUNGN = '#include <normal_fragment_maps>\nif(vung>.01){vec2 g=length(vViewPosition)<45.?gonMua(wP.xz)*uKK[6].z*.28:vec2(0.);normal=normalize(mix(normal,(viewMatrix*vec4(g.x,1.,g.y,0.)).xyz,vung));}', VUNGL = 'apTroi(diffuseColor.rgb,normal,1.,.9);diffuseColor.rgb*=1.-.45*vung;\n#include <lights_lambert_fragment>', VUNGO = 'outgoingLight+=bongUot(normal,.35+1.1*vung);\n#include <opaque_fragment>';
const datM = new T.MeshLambertMaterial({ vertexColors: true }); datM.onBeforeCompile = s => { s.uniforms.nh = { value: nhieuTex }; s.uniforms.uT = uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wP,wN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwP=position;wN=normal;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D nh;uniform float uT;varying vec3 wP,wN;float vung=0.;\n' + GONM).replace('#include <color_fragment>', `#include <color_fragment>
  {float st=smoothstep(.86,.7,wN.y);vec4 a=texture2D(nh,wP.xz*.11),b=texture2D(nh,wP.xz*.021),e=texture2D(nh,wP.xz*.47);float d=mix(.72,1.3,a.g*.5+e.b*.5)*mix(.86,1.16,b.r);
  if(st>.01){vec3 w=abs(wN);vec4 r=(texture2D(nh,wP.zy*vec2(.035,.13))*w.x+texture2D(nh,wP.xy*vec2(.035,.13))*w.z)/(w.x+w.z+.001);d=mix(d,mix(.5,1.5,r.g*.6+r.r*.4),st);}diffuseColor.rgb*=d;vung=smoothstep(.60,.70,texture2D(nh,wP.xz*.031).r*.62+texture2D(nh,wP.xz*.11+.4).r*.38)*smoothstep(.93,.985,abs(normalize(cross(dFdx(wP),dFdy(wP))).y))*smoothstep(.93,.985,wN.y)*smoothstep(210.,70.,distance(cameraPosition,wP))*uKK[6].x;}`).replace('#include <normal_fragment_maps>', VUNGN).replace('#include <lights_lambert_fragment>', VUNGL).replace('#include <opaque_fragment>', VUNGO); };
function luoiDat(oi, oj, n, b) { /* một ô n x n, bước b, có mép rủ xuống để che khe giữa hai mức */
  const s = n / b, w = s + 3, P = [], C = [], N = [], I = [], o = new V3(); for (let j = -1; j <= s + 1; j++) for (let i = -1; i <= s + 1; i++) { const e = i < 0 || j < 0 || i > s || j > s, a = oi + clamp(i, 0, s) * b, q = oj + clamp(j, 0, s) * b, k = q * (NG + 1) + a, x = a * BUOC - NUA, z = q * BUOC - NUA; P.push(x, DH[k] - (e ? 5 : 0), z); C.push(DC[k * 3], DC[k * 3 + 1], DC[k * 3 + 2]); phap(x, z, o); N.push(o.x, o.y, o.z); }
  for (let j = 0; j < w - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); g.computeBoundingSphere(); return g; }
function dungLuoi() { const n = 60, k = NG / n; for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const m = [1, 4].map(b => { const q = new T.Mesh(luoiDat(i * n, j * n, n, b), datM); q.receiveShadow = true; q.castShadow = b === 1; q.matrixAutoUpdate = false; dat.g.add(q); return q; }), s = m[0].geometry.boundingSphere; let ngap = 1; for (let b = 0; b <= n && ngap; b += 3) for (let a = 0; a <= n; a += 3) if (DH[(j * n + b) * (NG + 1) + i * n + a] > -9) { ngap = 0; break; } dat.o.push({ m, x: s.center.x, z: s.center.z, ngap }); } scene.add(dat.g); }
const chonDat = p => { for (const o of dat.o) { const g = Math.hypot(o.x - p.x, o.z - p.z) < M().xa * .9; o.m[0].visible = g && !o.ngap; o.m[1].visible = !g && !o.ngap; } };
