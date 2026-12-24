/* BOSS NHIỀU GIAI ĐOẠN: mọi boss có 4 giai đoạn, thanh giáp, trạng thái vỡ giáp và điểm yếu.
   Khối dung nham (Lò Rèn Sống, Thạch Nham Vương) là con rối có khớp với bộ chiêu riêng.
   Đòn chớp VÀNG thì đỡ được: bấm đánh đúng lúc. Đòn báo ĐỎ thì phải né. */
BOSSES.thachvuong = { n: 'Thạch Nham Vương', kind: 'golem', c1: '#4a4440', c2: '#ff9a3c', s: 3, col: '#ffa040' };
BOSSA.thachvuong = ['golemL', 1.75]; mobKey[['golem', '#4a4440', '#ff9a3c'].join('')] = BOSSA.thachvuong; BOSE.thachvuong = 'lua';
const isGol = f => f.id === 'golem' || f.id === 'thachvuong';
const PHASE = { golem: ['', 'Lõi Nóng Chảy', 'Mắt Dung Nham', 'Cuồng Nộ'], thachvuong: ['', 'Lõi Nóng Chảy', 'Mắt Dung Nham', 'Cuồng Nộ'] }, PH0 = ['', 'Dồn Ép', 'Phẫn Nộ', 'Tử Chiến'];

/* ---------- Con rối khối dung nham ---------- */
const GP = {
  head: ['250,22 262,8 322,4 360,28 374,86 360,115 360,135 344,172 300,166 268,142 256,118 250,80', 264, 112],
  armF: ['296,168 322,164 352,160 354,204 374,220 394,258 392,312 390,352 358,394 308,388 294,336 308,318 276,288 282,250 300,232', 330, 186],
  up: ['64,110 78,128 98,160 106,190 100,208 60,214 28,204 12,182 24,156', 92, 150],
  fore: ['28,196 52,218 74,202 106,196 126,200 142,226 152,262 146,276 168,276 188,300 194,322 178,336 184,356 160,378 120,384 74,356 60,348 60,322 34,310 8,228', 70, 205],
  ball: ['66,110 74,84 92,66 146,56 170,72 184,104 182,130 170,160 148,164 96,160 74,126', 122, 112],
  legN: ['60,346 122,382 158,376 154,396 172,410 184,436 150,449 40,447 28,418 40,376', 108, 350],
  legF: ['206,334 232,316 262,274 272,288 286,336 280,372 286,398 312,424 278,434 172,428 176,396 186,352', 236, 306],
  torso: ['136,56 150,40 182,34 214,14 252,20 268,50 290,150 322,168 322,196 288,244 264,276 232,312 206,336 150,330 96,300 78,150 80,90 110,64', 196, 300],
};
const gPoly = (x, s) => { x.beginPath(); s.split(' ').forEach((p, i) => { const [a, b] = p.split(','); i ? x.lineTo(+a, +b) : x.moveTo(+a, +b); }); x.closePath(); };
function golCut(im, id) {
  const [p] = GP[id], P2 = p.split(' ').map(q => q.split(',').map(Number)), xs = P2.map(q => q[0]), ys = P2.map(q => q[1]), M = 4, x0 = Math.min(...xs) - M, y0 = Math.min(...ys) - M - (id === 'legN' ? 50 : 0), w = Math.max(...xs) - x0 + M, h = Math.max(...ys) - y0 + M, Z = 1.5, c = document.createElement('canvas'), k = c.getContext('2d'); c.width = w * Z; c.height = h * Z; k.scale(Z, Z); k.translate(-x0, -y0);
  /* phần bị tay che trong tranh gốc: đắp đá tối để khi tay vung không lộ lỗ */
  const rock = (d, a = '#3a3336', b = '#17131a') => { k.save(); d(); const g = k.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, a); g.addColorStop(1, b); k.fillStyle = g; k.fill(); k.strokeStyle = '#0c090d'; k.lineWidth = 5; k.lineJoin = 'round'; k.stroke(); k.clip(); k.lineWidth = 3; for (let i = 0; i < 9; i++) { const X = x0 + (i * 61 % w), Y = y0 + (i * 97 % h); k.strokeStyle = i % 3 ? '#0f0b10' : '#ff6a1e'; k.lineWidth = i % 3 ? 3 : 2.4; k.beginPath(); k.moveTo(X, Y); k.lineTo(X + 22, Y + 16); k.lineTo(X + 18, Y + 42); k.lineTo(X + 44, Y + 58); k.stroke(); } k.restore(); };
  if (id === 'torso') rock(() => gPoly(k, p)); if (id === 'legN') rock(() => { k.beginPath(); k.ellipse(104, 346, 46, 48, 0, 0, 7); });
  const t = document.createElement('canvas'), q = t.getContext('2d'); t.width = c.width; t.height = c.height; q.scale(Z, Z); q.translate(-x0, -y0); q.save(); gPoly(q, p); q.clip(); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0); q.restore(); q.globalCompositeOperation = 'destination-out'; if (id === 'torso') for (const o of ['head', 'up', 'fore', 'ball']) { gPoly(q, GP[o][0]); q.fill(); } if (id === 'legN') { gPoly(q, GP.fore[0]); q.fill(); }
  k.setTransform(1, 0, 0, 1, 0, 0); k.drawImage(t, 0, 0); c.box = [x0, y0, w, h]; return c;
}
function golMat(tex, sh) { const m = paintMat(tex); Object.assign(m.uniforms, { uTime, heat: { value: .3 }, hc: { value: col('#ff7a1e') }, sh: { value: sh } }); m.vertexShader = 'varying vec2 u;varying vec2 w;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xy;gl_Position=projectionMatrix*viewMatrix*p;}'; m.fragmentShader = `uniform sampler2D map;uniform float uFlash,uRimK,a,uTime,heat,sh;uniform vec3 uRim,uTint,hc;uniform vec2 px;varying vec2 u;varying vec2 w;${NOISE}void main(){vec4 t=texture2D(map,u);if(t.a<.02)discard;float l=smoothstep(.16,.5,t.r-t.b),e=t.a*(1.-texture2D(map,u+vec2(-2.,7.)*px).a),f=vn(w*2.2+vec2(0.,-uTime*.7))*.7+vn(w*6.-uTime*.5)*.3;vec3 r=(t.rgb*1.25+vec3(.03,.025,.04)*t.a)*sh*uTint,c=r+vec3(.5,.42,.36)*e*sh;c=mix(c,t.rgb*.55+hc*(.55+f*1.5)*(.55+heat*1.5),l);c+=hc*heat*.16*smoothstep(.5,.95,f)*t.a;c+=uRim*max(0.,uRimK-.5)*e*.6;c=mix(c,vec3(1.25,1.15,1.)*t.a,uFlash*.5);gl_FragColor=vec4(c,t.a)*a;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`; return m; }
function golRig(h) {
  const im = ART.img.m_golemL, k = h / 446, O = card(texOf('m_golemL', () => hueCv('m_golemL')), .01, .01, h * .95), M = [], N = {}; O.mesh.visible = false; O.body.remove(O.mesh); const heat = { value: .3 }, hc = { value: col('#ff7a1e') }, own = [];
  const X = v => (v - 196) * k, Y = v => (444 - v) * k, mk = (id, par, ro, sh = 1) => { const c = texOf('gol_' + id, () => golCut(im, id)), [x0, y0, w, hh] = c.image.box, [, px, py] = GP[id], g = new T3.Group(), G2 = new T3.PlaneGeometry(w * k, hh * k); G2.translate((x0 + w / 2 - px) * k, -(y0 + hh / 2 - py) * k, 0); const m = golMat(c, sh); m.uniforms.heat = heat; m.uniforms.hc = hc; for (const u of ['uFlash', 'uRim', 'uRimK', 'uTint', 'a']) m.uniforms[u] = O.mat.uniforms[u]; const s = new T3.Mesh(G2, m); s.renderOrder = ro; g.add(s); own.push(G2, m); const p0 = par ? GP[par] : null; g.position.set(p0 ? (px - p0[1]) * k : X(px), p0 ? -(py - p0[2]) * k : Y(py), 0); (par ? N[par] : O.body).add(g); g.hx = g.position.x; g.hy = g.position.y; N[id] = g; return g; };
  mk('legF', 0, .92, .7); mk('legN', 0, .98); mk('torso', 0, 1); mk('armF', 'torso', .9, .68); mk('head', 'torso', 1.04); mk('up', 'torso', 1.08); mk('fore', 'up', 1.1); mk('ball', 'torso', 1.14);
  const core = quad('#fff0a0', 7, 2.6); core.position.set((238 - 196) * k, (300 - 206) * k, .02); core.renderOrder = 1.06; N.torso.add(core); own.push(core.material); const eye = quad('#ffd23f', 7, 2.2); eye.renderOrder = 1.2; eye.position.set((318 - 264) * k, (112 - 100) * k, .02); eye.scale.setScalar(.2); N.head.add(eye); own.push(eye.material);
  const cur = { t: 0, hd: 0, u: 0, f: 0, af: 0, lN: 0, lF: 0, y: 0, x: 0, lift: 0 }, tg = {}; let wk = 0; O.gol = 1; O.heat = heat; O.hc = hc; O.parts = N;
  O.eyeAt = () => { const v = new T3.Vector3(); eye.getWorldPosition(v); return [v.x / S, v.y / S]; };
  O.pose = (s, dt) => {
    const t = s.t, a = s.a, q = a ? a.t : 0, e = v => v * v * (3 - 2 * v), sg = (a0, b0) => e(clamp((q - a0) / (b0 - a0), 0, 1)), br = Math.sin(t * 1.9); let sp = 11; Object.assign(tg, { t: br * .015, hd: -br * .03, u: .05 + br * .03, f: .05, af: -.05 - br * .03, lN: 0, lF: 0, y: br * .012, x: 0, lift: 0 }); core.visible = s.brk > 0; core.scale.setScalar(.42 + .08 * Math.sin(t * 9)); eye.visible = !(s.brk > 0); eye.scale.setScalar(a?.k === 'beam' ? .8 + .2 * Math.sin(t * 40) : .34 + .03 * br);
    if (s.moving) { wk += dt * Math.min(7, Math.abs(s.vx) * .045); const w = Math.sin(wk), c = Math.cos(wk); tg.lN = w * .3; tg.lF = -w * .3; tg.u = -w * .3; tg.f = .1; tg.af = w * .28; tg.y = Math.abs(c) * .05; tg.t = .05 + c * .03; if (Math.sign(w) !== O.wS) { O.wS = Math.sign(w); O.onStep?.(); } }
    if (a) switch (a.k) {
      case 'punch': sp = q < a.w ? 9 : 34; if (q < a.w) { const z = sg(0, a.w); tg.u = -1.15 * z; tg.f = -.5 * z; tg.t = .13 * z; tg.x = -.14 * z; tg.hd = -.1 * z; } else if (q < a.w + .32) { tg.u = 1.55; tg.f = .15; tg.t = -.26; tg.x = .34; tg.lN = -.3; tg.lF = .2; } break;
      case 'slam': sp = q < a.w ? 10 : 36; if (q < a.w) { const z = sg(0, a.w); tg.u = 2.7 * z; tg.af = 2.3 * z; tg.f = .3 * z; tg.t = .2 * z; tg.hd = .22 * z; tg.y = .06 * z; } else if (q < a.w + .5) { tg.u = .85; tg.af = .8; tg.f = 0; tg.t = -.42; tg.hd = -.2; tg.y = -.12; tg.lN = -.2; tg.lF = .25; } break;
      case 'stomp': sp = q < a.w ? 10 : 34; if (q < a.w) { const z = sg(0, a.w); tg.lF = .75 * z; tg.lift = .3 * z; tg.t = .1 * z; tg.u = .5 * z; tg.af = .6 * z; } else if (q < a.w + .35) { tg.y = -.08; tg.t = -.12; tg.u = -.3; } break;
      case 'throw': sp = q < a.w ? 9 : 30; if (q < a.w) { const z = sg(0, a.w); tg.u = 2.5 * z; tg.f = .5 * z; tg.t = .18 * z; tg.hd = .1; } else if (q < a.w + .35) { tg.u = 1.1; tg.f = .1; tg.t = -.25; tg.x = .15; } break;
      case 'rush': sp = 14; if (q < a.w) { tg.t = -.1; tg.lF = -.35; tg.u = -.7; tg.x = -.12; tg.hd = -.15; } else { wk += dt * 15; const w = Math.sin(wk); tg.t = -.34; tg.hd = -.12; tg.lN = w * .7; tg.lF = -w * .7; tg.u = -.9; tg.f = -.3; tg.af = -.8; tg.y = Math.abs(Math.cos(wk)) * .12; if (Math.sign(w) !== O.wS) { O.wS = Math.sign(w); O.onStep?.(); } } break;
      case 'jump': sp = 14; if (q < a.w) { tg.y = -.2; tg.t = -.2; tg.u = -.8; tg.af = -.7; } else { tg.lN = -.35; tg.lF = .5; tg.u = 2.5; tg.af = 2.2; tg.t = .12; } break;
      case 'beam': sp = 8; tg.t = .06; tg.u = -.45; tg.f = -.2; tg.af = -.4; tg.hd = q < a.w ? .1 : a.hd || 0; break;
      case 'roar': { sp = 16; const z = sg(0, .3) * (1 - sg(1, 1.4)); tg.u = 1.7 * z; tg.f = .8 * z; tg.af = 1.9 * z; tg.t = .2 * z + Math.sin(t * 46) * .02 * z; tg.hd = .4 * z + Math.sin(t * 53) * .03 * z; tg.y = .05 * z; break; }
      case 'rain': sp = 10; tg.u = 2.6; tg.af = 2.4; tg.f = .3; tg.t = .1 + Math.sin(t * 30) * .015; tg.hd = .35; break;
    }
    if (s.brk > 0) { sp = 9; Object.assign(tg, { y: -.24, t: -.3 + Math.sin(t * 3) * .02, hd: -.36, u: .35, f: -.1, af: .4, lN: .55, lF: -.45, x: 0, lift: 0 }); } if (s.dead) { sp = 7; Object.assign(tg, { y: -.4, t: -.9, hd: -.5, u: 1.1, f: -.3, af: 1, lN: .6, lF: -.6 }); } if (s.hurt > 0 && !a) { tg.t += .06; tg.hd += .1; }
    const z = 1 - Math.exp(-sp * dt); for (const i in cur) cur[i] += (tg[i] - cur[i]) * z; const j = N; j.torso.rotation.z = cur.t; j.torso.position.y = j.torso.hy + cur.y; j.torso.position.x = j.torso.hx + cur.x; j.head.rotation.z = cur.hd; j.up.rotation.z = cur.u; j.fore.rotation.z = cur.f; j.ball.rotation.z = cur.u * .22; j.ball.position.y = j.ball.hy + Math.max(0, cur.u) * .05; j.armF.rotation.z = cur.af; j.legN.rotation.z = cur.lN; j.legF.rotation.z = cur.lF; j.legF.position.y = j.legF.hy + cur.lift + Math.max(0, cur.lF) * .1 + Math.min(0, cur.y) * .3; j.legN.position.y = j.legN.hy + Math.max(0, cur.lN) * .1 + Math.min(0, cur.y) * .3; j.legN.position.x = j.legN.hx + cur.x * .25; O.body.scale.x = O.turn(dt); O.foot(.1);
  };
  const d0 = O.dispose; O.dispose = () => { own.forEach(o => o.dispose()); d0(); }; return O;
}

/* ---------- Giáp, giai đoạn, vỡ giáp (dùng cho mọi boss) ---------- */
const spawnBoss0 = spawnBoss; spawnBoss = function (id, x, tier, o = {}) {
  const f = spawnBoss0(id, x, tier, o); f.ph = 1; f.arM = f.ar = isGol(f) ? 70 : 60; f.brk = 0; f.ex = 6; f.zones = [];
  if (isGol(f) && ART.on && ART.img.m_golemL) { f.m.dispose(); f.m = golRig(1.75); f.m.root.scale.setScalar(f.scale); scene.add(f.m.root); f.m.onStep = () => { if (Math.abs(f.x - P1.x) < 620) { E.dust(f.x - f.dir * 20, gnd(f.x), 5, 4); shake(.09); sfx('hit'); } }; }
  return f;
};
const nearCam = f => Math.abs(f.x - P1.x) < 620;
function armor(f, v) {
  if (f.dead || f.brk > 0 || f.inP > 0 || !f.arM) return; f.ar -= v; f.arT = 3; if (f.ar > 0) return; f.ar = 0; f.brk = 4.2; f.stun = Math.max(f.stun, 4.2); f.act = null; f.cast = null; f.dash = null; const y = f.y + f.h * .55; sfx('brk'); slowT = Math.max(slowT, .16); shake(.5); E.boom(f.x, y, '#ffe6a0', 150); E.wave(f.x, y, '#ffffff', 220, .45); E.debris(f.x, 16, 90, '#5a4c4a'); spark(f.x, y, '#ffe9a8', 40, 17); say(f.x, f.y + f.h + 40, 'Vỡ giáp!', '#ffe45a', 1); for (let i = 0; i < 10; i++) part(f.x + rnd(-40, 40), y + rnd(-30, 40), { vx: rnd(-5, 5), vy: rnd(2, 8), g: 15, life: .9, size: rnd(.12, .3), c: '#6b5a55', solid: .8 });
}
const PHN = f => (PHASE[f.id] || PH0)[f.ph - 1];
function phaseUp(f, n) {
  f.ph = n; f.inP = isGol(f) ? 1.4 : .7; f.act = isGol(f) ? { k: 'roar', t: 0, w: 0, L: 1.4 } : f.act; f.stun = 0; f.brk = 0; f.ar = f.arM; f.cd = 1.7; const [a, b] = elOf(f), y = f.y + f.h / 2; sfx('roar'); sfx('form'); UI.banner(`Giai đoạn ${n}: ${PHN(f)}`); E.wave(f.x, y, a, 340, .8); E.wave(f.x, f.y + 6, b, 300, .7, 1); E.pillar(f.x, f.y, a, 60, 1); E.crack(f.x, a, 160, 2.4); shake(.6); if (Math.abs(P1.x - f.x) < 190 && !P1.dead) { P1.vx = (Math.sign(P1.x - f.x) || 1) * 420; P1.vy = Math.max(P1.vy, 160); }
  if (f.m.gol) { const H = [[.3, '#ff7a1e'], [.55, '#ff8a1e'], [.9, '#ffb040'], [1.35, '#ff4a5a']][n - 1]; f.heatT = H[0]; f.m.hc.value.set(H[1]); }
}
const hitFoe2 = hitFoe; hitFoe = function (f, d, o = {}) {
  if (f.dead || !f.boss || !f.arM) return hitFoe2(f, d, o); if (f.inP > 0) d *= .4; const face = (P1.x - f.x) * f.dir > 0, weak = f.brk > 0 && !o.pet && (face || P1.y - f.y > 24); d *= f.brk > 0 ? weak ? 1.5 : 1.2 : .94; hitFoe2(f, d, o);
  if (f.dead) return; if (weak && Math.random() < .5) { say(f.x + rnd(-30, 30), f.y + f.h * .6, 'Điểm yếu!', '#ffe45a'); spark(f.x + f.dir * f.r * .4, f.y + f.h * .5, '#fff0a0', 8, 12); } armor(f, o.pet ? .3 : o.heavy ? 6 : (o.kb || 90) > 180 ? 4 : 1.3); if (o.pet) return; const n = f.hp < f.max * .25 ? 4 : f.hp < f.max * .5 ? 3 : f.hp < f.max * .75 ? 2 : 1; if (n > f.ph && f.max > 0) phaseUp(f, n);
};
const foeBase1 = foeBase; foeBase = function (f, dt) {
  if (f.boss && !f.dead) { f.inP = (f.inP || 0) - dt; f.arT = (f.arT || 0) - dt; if (f.brk > 0) { f.brk -= dt; if (f.brk <= 0) { f.ar = f.arM; f.stun = 0; f.cd = .7; E.wave(f.x, f.y + f.h / 2, elOf(f)[0], 120, .4); } } else if (f.arT <= 0) f.ar = Math.min(f.arM, f.ar + dt * 5); if (!isGol(f) && !f.brk > 0 && f.ph > 1 && f.stun <= 0 && f.tier >= 1 && bossSee(f) && !P1.dead && !UI.modal && (f.ex -= dt) <= 0) { f.ex = [0, 0, 8, 7, 5.5][f.ph]; hazard(f); } }
  return foeBase1(f, dt);
};
/* chiêu thêm theo giai đoạn cho các boss khác: ba ô nổ đuổi theo người, sau đó thêm vòng đạn */
function hazard(f) {
  const [a, b] = elOf(f); for (let i = 0; i < f.ph; i++) after(i * .34, () => { if (f.dead || f.brk > 0) return; const x = clamp(P1.x + P1.vx * .25, 50, W.map.w - 50), g = gnd(x); warn(x, g, 66, .75); E.circle(x, g + 3, a, 60, .8, { flat: 1 }); after(.75, () => { if (f.dead) return; elHit(f.el, x, g + 18, 70); E.pillar(x, g, a, 26, .45); sfx('boom'); if (!P1.dead && Math.abs(P1.x - x) < 58 && P1.y - g < 90) hitMe(f.dmg * .6, Math.sign(P1.x - x) || 1); }); });
  if (f.ph > 2) after(.5, () => { if (!f.dead && !(f.brk > 0)) for (let i = 0; i < 6; i++) { const w = i / 6 * TAU + .3; shoot({ foe: 1, x: f.x, y: f.y + f.h * .5, vx: Math.cos(w) * 210, vy: Math.sin(w) * 210, r: 9, dmg: f.dmg * .35, life: 1.7, c: b }); } });
}

/* ---------- Bộ não khối dung nham ---------- */
const GA2 = [['punch', 'stomp', 'throw'], ['punch', 'slam', 'throw', 'rush', 'geyser'], ['slam', 'rush', 'beam', 'geyser', 'punch'], ['jump', 'beam', 'rain', 'rush', 'slam', 'geyser']];
const gold = f => { E.flash(f.x + f.dir * f.r * .8, f.y + f.h * .5, '#ffe45a', 90, .22); spark(f.x + f.dir * f.r * .8, f.y + f.h * .5, '#ffe45a', 16, 12); say(P1.x, P1.y + 92, 'Đỡ!', '#ffe45a', 1); sfx('up'); };
const lava = (f, x, r, T) => { const g = gnd(x), m = quad('#ff6a1e', 3, 1.6); m.position.set(x * S, g * S + .04, .05); m.rotation.x = -1.25; m.scale.setScalar(r * S); let h = 0; fx(m, T, (k, o, dt) => { m.material.uniforms.a.value = Math.min(1, k * 12, (1 - k) * 5) * .9; if (Math.random() < dt * 22) part(x + rnd(-r, r) * .8, g + 4, { vx: 0, vy: rnd(1.5, 4), life: .7, size: rnd(.1, .3), c: '#ff9a3c', k: 1.8 }); if ((h -= dt) <= 0 && !P1.dead && Math.abs(P1.x - x) < r * .85 && P1.y - g < 26) { h = .6; hitMe(f.dmg * .22, 0); } }); };
const smash = (f, x, r, d, o = {}) => { const g = gnd(x); E.boom(x, g + 12, '#ff6a10', r * .8); E.wave(x, g + 5, '#ffcf7a', r * 1.6, .5, 1); E.crack(x, '#ff7a1e', r * 1.1, 2.2); E.debris(x, 12, r * .8, '#4a4040'); E.dust(x, g, 10, 6); shake(.5); sfx('boom'); if (Math.abs(P1.x - x) < r && P1.y - gnd(P1.x) < (o.hh || 60)) hitMe(d, Math.sign(P1.x - x) || f.dir, { big: 1, par: o.par, f }); if (pet && !pet.dead && Math.abs(pet.x - x) < r) hitPet(f.dmg * .7); };
/* sóng đất chạy trên mặt đất, nhảy qua được */
const quake = (f, x0, d, v = 330, L = 520) => { let x = x0, n = 0, h = 0; const m = quad('#ff8a3c', 7, .01); fx(m, L / v, (k, o, dt) => { x += d * v * dt; if (x < 40 || x > W.map.w - 40) { o.t = 99; return; } const g = gnd(x); m.position.set(x * S, g * S, 0); if ((n -= v * dt) <= 0) { n = 34; E.debris(x, 3, 22, '#5a4c44'); E.pillar(x, g, '#ff8a3c', 9, .3, 74); E.crack(x, '#ff7a1e', 26, .9); } if (!h && Math.abs(P1.x - x) < 24 && P1.y - g < 34) { h = 1; hitMe(f.dmg * .7, d, { big: 1 }); } }); };
function upGol(f, dt) {
  if (foeBase(f, dt)) { f.m.pose({ t: f.t, dead: 1 }, dt); return; } const see = bossSee(f), ph = f.ph, rg = [1, 1.12, 1.25, 1.45][ph - 1], dx = P1.x - f.x, ad = Math.abs(dx), m = f.m; let want = 0; m.heat.value += (((f.heatT ?? .3) + (f.act && f.act.t < f.act.w ? .5 : 0)) * (f.brk > 0 ? .5 : 1) - m.heat.value) * Math.min(1, dt * 6);
  if (nearCam(f) && Math.random() < dt * (5 + ph * 5)) part(f.x + rnd(-50, 50), f.y + rnd(10, f.h), { vx: rnd(-.4, .4), vy: rnd(1, 2.6), life: rnd(.6, 1.2), size: rnd(.06, .16), c: '#ffb04a', k: 2.2 });
  const a = f.act; if (a && f.stun <= 0) {
    a.t += dt; const hit = a.t >= a.w && !a.h; if (hit) a.h = 1; if (a.par && !a.gl && a.t > a.w - .3) { a.gl = 1; gold(f); }
    if (a.k === 'punch') { if (hit) { E.slash(f.x + f.dir * 70, f.y + 60, f.dir, '#ffb04a', 120); f.x = clamp(f.x + f.dir * 22, 100, W.map.w - 100); smash(f, f.x + f.dir * 92, 92, f.dmg, { par: 1, hh: 100 }); } }
    else if (a.k === 'slam') { if (hit) { smash(f, f.x + f.dir * 84, 140, f.dmg * 1.25); if (ph > 1) { quake(f, f.x + f.dir * 150, f.dir); if (ph > 2) lava(f, f.x + f.dir * 84, 90, 5); } } }
    else if (a.k === 'stomp') { if (hit) { smash(f, f.x + f.dir * 30, 80, f.dmg * .8); quake(f, f.x + 60, 1); quake(f, f.x - 60, -1); } }
    else if (a.k === 'throw') { if (hit) for (let i = 0; i < (ph > 1 ? 3 : 1); i++) { const tx = clamp(P1.x + (i - (ph > 1 ? 1 : 0)) * 110, 40, W.map.w - 40), x0 = f.x + f.dir * 40, y0 = f.y + f.h + 20, T = .72 + i * .08, b = golRock(), gy = gnd(tx); warn(tx, gy, 62, T); fx(b, T, (k, o, d2) => { b.position.set(lerp(x0, tx, k) * S, (lerp(y0, gy + 14, k) + Math.sin(k * Math.PI) * 90) * S, .2); b.rotation.z += d2 * 7; if (Math.random() < .6) part(lerp(x0, tx, k), lerp(y0, gy, k) + Math.sin(k * Math.PI) * 90, { life: .4, size: .22, c: '#ff8a3c', k: 1.4 }); }); after(T, () => { if (!f.dead) smash(f, tx, 66, f.dmg * .75); }); } }
    else if (a.k === 'rush') { if (a.t < a.w) f.dir = Math.sign(dx) || f.dir; else { f.x = clamp(f.x + f.dir * 400 * rg * dt, 100, W.map.w - 100); if (!a.c && Math.abs(P1.x - f.x) < f.r + 34 && P1.y - f.y < f.h * .8) { a.c = 1; hitMe(f.dmg * 1.1, f.dir, { big: 1, par: 1, f }); } if (Math.random() < .5) E.dust(f.x - f.dir * 30, gnd(f.x), 3, 4); } }
    else if (a.k === 'jump') { if (a.t < a.w) { a.x = f.x; a.tx = clamp(P1.x, 120, W.map.w - 120); if (!a.wn && a.t > a.w - .05) { a.wn = 1; warn(a.tx, gnd(a.tx), 170, .85); } } else { const k = clamp((a.t - a.w) / .8, 0, 1); f.x = lerp(a.x, a.tx, k); f.y = gnd(f.x) + Math.sin(k * Math.PI) * 230; if (k >= 1 && !a.l) { a.l = 1; f.y = gnd(f.x); smash(f, f.x, 175, f.dmg * 1.35); quake(f, f.x + 120, 1); quake(f, f.x - 120, -1); lava(f, f.x, 120, 5); a.L = a.t + .45; } } }
    else if (a.k === 'geyser') { if (hit) for (let i = 0; i < 2 + ph; i++) after(i * .28, () => { if (f.dead || f.brk > 0) return; const x = clamp(P1.x + P1.vx * .3, 50, W.map.w - 50), g = gnd(x); warn(x, g, 56, .7); after(.7, () => { if (f.dead) return; E.pillar(x, g, '#ff7a1e', 46, .7, 300); E.crack(x, '#ff7a1e', 60, 1.6); E.debris(x, 7, 40, '#4a4040'); sfx('boom'); shake(.16); if (Math.abs(P1.x - x) < 50 && P1.y - g < 210) hitMe(f.dmg * .7, Math.sign(P1.x - x) || 1, { big: 1 }); }); }); }
    else if (a.k === 'rain') { if (hit) for (let i = 0; i < 9; i++) after(i * .2, () => { if (f.dead || f.brk > 0) return; const x = clamp(P1.x + rnd(-190, 190), 40, W.map.w - 40), g = gnd(x), b = golRock(); warn(x, g, 54, .8); fx(b, .8, (k, o, d2) => { b.position.set((x + (1 - k) * 90) * S, (g + (1 - k * k) * 480) * S, .2); b.rotation.z += d2 * 9; part(b.position.x / S, b.position.y / S, { life: .35, size: .3, c: '#ff7a2e', k: 1.6 }); }); after(.8, () => { if (!f.dead) { E.boom(x, g + 10, '#ff6a10', 54); sfx('boom'); shake(.12); if (Math.abs(P1.x - x) < 52 && P1.y - g < 70) hitMe(f.dmg * .6, 0); } }); }); }
    else if (a.k === 'beam') { if (a.t < a.w) { f.dir = Math.sign(dx) || f.dir; a.r = clamp(ad + 200, 260, 460); } else golBeam(f, a, dt); }
    if (a.t >= a.L) f.act = null;
  } else if (see && f.stun <= 0) {
    f.dir = Math.sign(dx) || 1; if (ad > f.r + 60) want = f.dir * 74 * rg; if (f.cd <= 0) {
      const L = GA2[ph - 1].filter(k => k !== f.la && !(ad > 210 && /punch|stomp|slam/.test(k)) && !(ad < 90 && /rush|throw/.test(k))), k = pick(L.length ? L : ['punch']), w = { punch: .62, slam: .85, stomp: .7, throw: .75, rush: .6, jump: .45, geyser: .5, rain: .6, beam: .9 }[k] / (ph > 3 ? 1.15 : 1), T = { punch: .5, slam: .75, stomp: .5, throw: .5, rush: .85, jump: 2, geyser: .7, rain: 1.9, beam: 1.7 }[k]; f.la = k; f.act = { k, t: 0, w, L: w + T, par: k === 'punch' || k === 'rush' }; f.cd = w + T + 1.5 / rg; f.atk = 0; if (k === 'punch') warn(f.x + f.dir * 110, gnd(f.x), 92, w); if (k === 'slam') warn(f.x + f.dir * 84, gnd(f.x), 140, w); if (k === 'stomp') warn(f.x, gnd(f.x), 90, w); if (k === 'beam') { E.circle(f.x + f.dir * 40, f.y + f.h * .8, '#ff8a3c', 40, w, { dir: f.dir }); sfx('charge'); }
      if (k === 'rain' || k === 'geyser') sfx('roar'); }
  }
  if (!(f.act?.k === 'jump' && f.act.t > f.act.w)) { f.vx += (want - f.vx) * Math.min(1, dt * 5); f.x = clamp(f.x + f.vx * dt, 100, W.map.w - 100); f.y = gnd(f.x); } m.dir = f.dir; m.pose({ t: f.t, moving: Math.abs(f.vx) > 12 && !f.act, vx: f.vx, a: f.act?.k === 'geyser' ? { ...f.act, k: 'stomp' } : f.act, brk: f.brk, hurt: f.hurt }, dt); m.root.position.set(f.x * S, f.y * S, -.2);
}
const golRock = () => { const m = quad('#ffffff', 7, 1); m.material.dispose(); m.material = golMat(texOf('gol_rock', () => { const c = golCut(ART.img.m_golemL, 'ball'); return c; }), 1); m.material.uniforms.heat.value = 1; m.scale.set(.52, .47, 1); return m; };
/* tia mắt quét từ gần ra xa: nhảy hoặc bay qua */
function golBeam(f, a, dt) {
  const k = clamp((a.t - a.w) / 1.2, 0, 1); if (!a.m) { a.m = new T3.Group(); const o = new T3.Mesh(stripGeo(2), energyMat('#ff5a2e', 1, 1.6)), i = new T3.Mesh(stripGeo(2), energyMat('#fff3c0', 1, 2.4)); o.frustumCulled = i.frustumCulled = false; o.renderOrder = 3; i.renderOrder = 3.1; a.m.add(o, i); fx(a.m, 1.25, () => { if (f.act !== a) a.m.visible = false; }); sfx('beam'); } const [ex, ey] = f.m.eyeAt(), x = clamp(f.x + f.dir * (90 + k * (a.r - 90)), 10, W.map.w - 10), g = gnd(x); a.hd = -.55 + k * .4; for (const [m, w] of [[a.m.children[0], 17 + Math.sin(f.t * 60) * 3], [a.m.children[1], 6]]) setStrip(m.geometry, [[ex, ey], [x, g + 4]], () => w); spark(x, g + 6, '#ffc46b', 3, 10); if (Math.random() < .5) E.crack(x, '#ff7a1e', 24, 1.4); shake(.05); if ((a.z = (a.z || 0) - dt) <= 0) { a.z = .32; if (f.ph > 3) lava(f, x, 40, 3); }
  if (!a.c) { const t = clamp((P1.x - ex) / (x - ex || 1), 0, 1.05), by = lerp(ey, g + 4, t); if ((P1.x - f.x) * f.dir > 20 && t <= 1.04 && by > P1.y - 6 && by < P1.y + 70) { a.c = 1; hitMe(f.dmg * 1.1, f.dir, { big: 1 }); } }
}
const upGiant0 = upGiant; upGiant = function (f, dt) { return f.m.gol ? upGol(f, dt) : upGiant0(f, dt); };

/* ---------- Đỡ đòn và né hoàn hảo ---------- */
let parT = 0, parC = 0; const parKey = () => { if (parC <= 0) { parT = .27; parC = .55; } };
addEventListener('keydown', e => { if (e.code === 'KeyJ' && !e.repeat) parKey(); }, true); addEventListener('pointerdown', e => { if (e.target.closest?.('[data-sk="0"]')) parKey(); }, true);
const hitMe2 = hitMe; hitMe = function (d, dir = 0, o = {}) {
  const c = P1; if (o.par && parT > 0 && !c.dead && !(c.inv > 0) && UI.modal !== 'scene') { parT = 0; parC = 0; const f = o.f, x = c.x + (Math.sign(f.x - c.x) || 1) * 26, y = c.y + 42; c.inv = Math.max(c.inv, .6); c.counter = 2.5; c.ki = Math.min(ST.ki, c.ki + ST.ki * .12); c.atk = 0; f.act = null; f.stun = Math.max(f.stun, 1.1); f.cd = 1.4; armor(f, 26); P.par = (P.par || 0) + 1; sfx('par'); slowT = Math.max(slowT, .12); shake(.35); E.flash(x, y, '#fff6c8', 130, .2); E.wave(x, y, '#ffe45a', 120, .35); spark(x, y, '#ffe45a', 34, 18); say(c.x, c.y + 92, 'Đỡ chuẩn!', '#ffe45a', 1); return; }
  const n = P.dodges; hitMe2(d, dir, o); if (P.dodges > n && o.big) { slowT = Math.max(slowT, .14); E.ghost(c, '#8fe6ff', .5); E.wave(c.x, c.y + 36, '#8fe6ff', 90, .35); }
};
const update3 = update; update = function (dt) { parT -= dt; parC -= dt; update3(dt); };

/* ---------- Trụ Đá Cổ ở Đồng Cỏ Lam: gọi boss mẫu, có thể đánh lại ---------- */
const ALT = { map: 'lam1', x: 1560 }; let altM = null;
function releaseAltar() {
  if (!altM) return;
  const { g, m, r } = altM;
  altM = null;
  g.removeFromParent();
  // gQuad and the ball texture are shared.
  m.material.dispose();
  r.material.dispose();
}
const clearBeforeAltar = clearWorld;
clearWorld = function (...args) {
  releaseAltar();
  return clearBeforeAltar.apply(this, args);
};
function altar() { const on = W.map?.id === ALT.map && !tower && !arena; if (!on || !ART.on || !ART.img?.m_golemL) return releaseAltar(); if (altM?.ep !== epoch) { releaseAltar(); const g = new T3.Group(), m = new T3.Mesh(gQuad, golMat(texOf('gol_ball', () => golCut(ART.img.m_golemL, 'ball')), .95)); m.scale.set(.62, .56, 1); m.position.y = .5; m.renderOrder = .5; const r = quad('#ffb04a', 6, 1.2); r.position.y = .06; r.rotation.x = -1.2; r.scale.setScalar(.9); g.add(m, r); g.position.set(ALT.x * S, gnd(ALT.x) * S, -.35); scene.add(g); altM = { g, m, r, ep: epoch }; } altM.m.material.uniforms.heat.value = .5 + .4 * Math.sin(G.time * 2); altM.m.position.y = .56 + Math.sin(G.time * 1.6) * .06; altM.r.rotation.z = G.time * .4; altM.g.visible = !foes.some(f => f.id === 'thachvuong' && !f.dead); if (altM.g.visible && !P1.near && !P1.dead && Math.abs(P1.x - ALT.x) < 55) P1.near = { alt: 1, x: ALT.x, n: 'Đánh thức Thạch Nham Vương' }; }
const upPlayer2 = upPlayer; upPlayer = function (dt) { upPlayer2(dt); altar(); };
const interact0 = interact; interact = function () { const n = P1?.near; if (!n?.alt) return interact0(); if (UI.modal) return; const x = clamp(ALT.x + 150, 200, W.map.w - 160); E.crack(x, '#ff7a1e', 150, 3); E.pillar(x, gnd(x), '#ff8a3c', 70, 1.2); E.debris(x, 20, 120, '#4a4040'); shake(.7); sfx('roar'); P1.near = null; const f = spawnBoss('thachvuong', x, Math.max(.6, UI.shopT() - .3)); f.aggro = 99; f.cd = 2; f.dmg = Math.min(f.dmg, ST.hp * .15 + ST.def); f.max = f.hp = Math.min(f.max, ST.dmg * 240); UI.banner('Thạch Nham Vương'); toast('Đòn chớp vàng: bấm đánh đúng lúc để đỡ. Đòn báo đỏ: lướt né.', 'good'); };
