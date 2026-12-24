/* THẦN HÓA: chỉ mở khi mặc đủ 16/16 món của MỘT bộ đồ thần. Nút Thần Giáng đổi thành Thần Hóa:
   mở màn bằng DIỆT THẾ (hút mọi quái trên bản đồ về một chỗ rồi một chiêu giết sạch, riêng boss chỉ mất máu), sau đó hóa thần 12 giây, đòn nào cũng nổ và trời đất đánh cùng, kết bằng Thần Giáng của bộ.
   Số liệu nằm hết ở THS. Boss chỉ bị kéo chậm, golem của Lò Rèn Cổ không bị kéo. */
const THS = { dai: 12, to: 1.34, danh: 2, chiu: .3, no: 1, troi: .9, nhip: .3, diet: 15, du: 5, trum: .32 };
const THG = {
  duong: ['Kim Ô Hóa Thân', 'Mưa mặt trời trút xuống, đất dưới chân bốc cháy.', '#2a0a06'], bang: ['Nguyệt Thần Hóa Thân', 'Bão gương băng quét cả vùng, quái bị giữ chậm.', '#061028'],
  loi: ['Lôi Thần Hóa Thân', 'Sét gọi tên từng con, không con nào trốn được.', '#100420'], long: ['Thanh Long Hóa Thân', 'Sóng thần và vuốt rồng dội khắp mặt đất, đánh trúng thì hồi máu.', '#03201c'],
};
const TH = { t: 0, k: null, e: 0, s: 1, n: 0, cd: 0, buoc: 0, bong: 0, hut: null, ket: 0 }, thDu = () => { const T = P && godTop(); return T && T[1] > 15 ? T[0] : null; };
const thMo = (k, n) => `<div class="uyg th16 ${n > 15 ? 'ok' : ''}" style="--a:${GODS[k].a}"><small>${n > 15 ? 'Đã mở: nút Thần Giáng thành Thần Hóa' : `Mặc đủ 16 món của bộ này mới mở, còn thiếu ${16 - n}`}</small><b>Diệt Thế, Thần Hóa</b><p><b class="in">Diệt Thế:</b> hút mọi quái trên bản đồ về một chỗ rồi giết sạch bằng một chiêu. Boss mất khoảng 30% máu.</p><p><b class="in">${THG[k][0]}:</b> hóa thần khổng lồ ${THS.dai} giây, sát thương gấp đôi, chỉ chịu ${THS.chiu * 100}% đòn đánh, đòn nào cũng nổ lan. ${THG[k][1]}</p><p><b class="in">Đòn kết:</b> ${UYG[k][0]}.</p></div>`;

/* ---------- Vòng xoáy ---------- dùng lại vân khói của bungno.js */
const thXoay = C => new T3.ShaderMaterial({ transparent: true, depthWrite: false, side: T3.DoubleSide, blending: T3.CustomBlending, blendSrc: T3.OneFactor, blendDst: T3.OneMinusSrcAlphaFactor, uniforms: { nt: { value: noTex }, t: { value: 0 }, a: { value: 0 }, c0: { value: C[0] }, c1: { value: C[1] }, c2: { value: C[2] }, c3: { value: C[3] } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D nt;uniform float t,a;uniform vec3 c0,c1,c2,c3;varying vec2 u;void main(){vec2 p=u*2.-1.;float r=length(p),g=atan(p.y,p.x),s=g/6.28318+.42*log(max(r,.02))+t*.9;
  float n=texture2D(nt,vec2(s*2.,r*.5+t*.35)).r*.55+texture2D(nt,vec2(s*4.,r*.9+t*.6)).g*.45,b=.5+.5*sin(s*18.85),h=b*.5+n*.75-r*.25,e=smoothstep(1.,.62,r+(n-.5)*.35),l=smoothstep(.21,.17,r),v=smoothstep(.3,.2,r)*(1.-l);
  float w=e*smoothstep(.34,.5,h);vec3 q=mix(c3*.8,c2,smoothstep(.5,.55,h));q=mix(q,c1,smoothstep(.72,.76,h));q=mix(q,c0,smoothstep(.93,.96,h));q=mix(q,c1*1.2,v);w=max(w,max(v,l));q=mix(q,vec3(.012,.006,.02),l);w*=a;gl_FragColor=vec4(q*w,w);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` });
/* hút về (x, y) trong T giây; r: cỡ vòng xoáy */
function thHut(k, x, y, T, r) {
  const S0 = GODS[k], m = new T3.Mesh(gQuad, thXoay(noCol(S0.a))), u = m.material.uniforms; m.renderOrder = .5; m.frustumCulled = false; TH.hut = { x, y, t: T, T, r, e: epoch }; sfx('form'); sfx('noto'); let z = 0;
  fx(m, T + .12, (q, o, dt) => { const e = Math.min(1, q * 5) * (q > .9 ? (1 - q) * 10 : 1), s = r * S * (.25 + .75 * e) + .001; u.t.value += dt * (1 + q * 2.4); u.a.value = Math.min(1, q * 7); m.position.set(x * S, y * S, -.3); m.scale.set(s, s * .8, 1);
    if (Math.random() < dt * 70 * (G.hat ?? 1)) spark(x, y, pick([S0.a, '#ffffff']), 3, 18, { inn: 1, r: r * rnd(.7, 1.5), g: 0 }); if ((z -= dt) <= 0) { z = .16; shake(.12); const a = rnd(TAU); E.zap(x, y, x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .5, S0.a, 4, .15); } light(x, y, S0.a, 90, .1); });
}
function thKeo(dt) {
  const h = TH.hut; if (!h) return; h.t -= dt; if (h.e !== epoch || h.t <= 0) { TH.hut = null; return; } const k = 1 - Math.exp(-dt * (2.2 + 7 * (1 - h.t / h.T))); let i = 0;
  for (const f of foes) { if (f.dead || f.forge) continue; f.stun = Math.max(f.stun, f.boss ? .1 : .4); f.dash = null; if (f.boss) { f.x += clamp(h.x - f.x, -190 * dt, 190 * dt); continue; }
    const a = i++ * 2.4 + G.time * 7, d = Math.abs(f.x - h.x), q = Math.min(26, h.r * .16); f.x = clamp(lerp(f.x, h.x + Math.cos(a) * q, k), 60, W.map.w - 60); f.vx = 0; const g = gnd(f.x), up = Math.max(0, h.y - f.h / 2 + Math.sin(a) * q * .6 - g) * clamp(1.15 - d / 420, 0, 1); f.y = g + up; f.m.root.position.set(f.x * S, f.y * S, 0); f.m.root.rotation.z = up > 6 ? Math.sin(a) * .5 : 0; }
}

/* ---------- Trời đất đánh cùng ---------- mỗi nhịp một đòn vào một con quái trong tầm nhìn */
function thTroi(k) {
  const L = foes.filter(f => !f.dead && Math.abs(f.x - P1.x) < 520), f = L.length ? pick(L) : null, x = f ? f.x : P1.x + rnd(-380, 380), g = gnd(x), S0 = GODS[k], ep = epoch, danh = r => { if (ep !== epoch) return; foes.filter(q => !q.dead && Math.abs(q.x - x) < r + q.r && q.y - g < 170).forEach(q => { hitFoe(q, ST.dmg * THS.troi, uyO(k, 60)); if (k === 'bang' && !q.dead) q.stun = Math.max(q.stun, q.boss ? .08 : .5); }); if (k === 'long' && f) P1.hp = Math.min(ST.hp, P1.hp + ST.hp * .01); };
  if (k === 'duong') { const m = ltTam('qua', 512, 512, 1.6), a = 240, tr = trail('#ff8a1e', 18, 9); fx(m, .4, (q, o) => { const X = x - a * (1 - q), Y = g + 24 + 430 * (1 - q); m.position.set(X * S, Y * S, .2); m.scale.setScalar(74 * S); m.rotation.z -= .3; tr.add(X, Y); if (q > .94 && !o.e) { o.e = 1; tr.end(.2); E.boom(x, g + 26, '#ff7a1e', 98); E.pillar(x, g, '#ff5a1e', 22, .5, 260); shake(.16); sfx('hit'); danh(74); } }); }
  else if (k === 'bang') { for (let i = 0; i < 3; i++) { const X = x + (i - 1) * 34, m = ltTam('guong', 128, 256, 1.6); after(i * .05, () => fx(m, .26, (q, o) => { m.position.set((X - (1 - q) * 90) * S, (g + 40 + (1 - q * q) * 380) * S, .15); m.rotation.z = -.22; m.scale.set(.34, .9, 1); if (q > .92 && !o.e) { o.e = 1; E.spikes(X, g, i % 2 ? 1 : -1, S0.a, 2, '#bfeaff'); elBit('bang', X, g + 16, 5, 1.5); if (i === 1) { shake(.12); sfx('brk'); danh(78); } } })); } }
  else if (k === 'loi') { for (let i = 0; i < 2; i++) E.zap(x + rnd(-120, 120), g + 470, x, g + 6, i ? S0.a : '#ffffff', i ? 14 : 7, .26); if (f) E.flash(x, f.y + f.h / 2, S0.a, 80, .2); E.crack(x, '#b070ff', 90, .8); shake(.16); sfx('crit'); danh(76); }
  else { const d = Math.random() < .5 ? 1 : -1, m = ltTam('song', 256, 192, 1.6); fx(m, .5, (q, o) => { const X = x - d * 150 * (1 - q), e = Math.min(1, q * 5, (1 - q) * 5); m.position.set(X * S, (gnd(X) + 34 * e) * S, .12); m.scale.set(2.1 * d * e, 1.6 * e, 1); if (q > .5 && !o.e) { o.e = 1; for (let i = 0; i < 3; i++) E.slash(x + (i - 1) * 18, g + 44 - i * 12, d, S0.a, 110); elBit('nuoc', x, g + 34, 10, 1.8); shake(.14); sfx('swing'); danh(84); } }); }
}

/* ---------- Hóa thần ---------- */
function thanHoa(k) {
  if (!P1 || P1.dead || mode !== 'play') return false; const S0 = GODS[k], c = P1; Object.assign(TH, { t: THS.dai, k, e: epoch, n: 0, cd: 0, buoc: 0, bong: 0, nh: .9, ket: 0 }); UY.v = 0; UY.on = THS.dai + 3; c.hp = ST.hp; c.ki = ST.ki; c.inv = Math.max(c.inv || 0, 1.3); c.cast = 'up'; c.castT = 1; c.vx = 0;
  G.focus = 1.4; hitStop(.1); E.levelUp(c, S0.a); E.pillar(c.x, gnd(c.x), S0.a, 90, 1.3, 760); E.wave(c.x, c.y + 40, S0.a, 520, .7); noGiat(.8); noKhung(c.x, c.y + 40, noCol(S0.a), .7, 0);
  /* lãnh địa: trời tối lại, ấn khổng lồ xoay chậm sau lưng */
  const v = new T3.Mesh(gCard, new T3.MeshBasicMaterial({ color: THG[k][2], transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false })); v.renderOrder = .12; v.frustumCulled = false; v.scale.set(260, 260, 1); const ep = epoch, song = o => { if (ep !== epoch || !TH.k) { if (o.t < 98) o.t = 99; return false; } return true; };
  fx(v, 40, (q, o, dt) => { if (!song(o)) return; o.a = Math.min(.84, (o.a || 0) + dt * 1.6); v.position.set(camS.x * S, camS.y * S - 130, .5); v.material.opacity = o.a; });
  const a = new T3.Mesh(gUnit, paintMat(godHalo(k))); a.renderOrder = .2; a.frustumCulled = false; fx(a, 40, (q, o, dt) => { if (!song(o)) return; o.a = Math.min(1, (o.a || 0) + dt * 1.4); const s = 7.4 * (.6 + .4 * o.a) * (1 + Math.sin(G.time * 3) * .02); a.position.set(P1.x * S, P1.y * S + 1.9, -1.2); a.scale.set(s, s, 1); a.rotation.z += dt * .5; a.material.uniforms.a.value = o.a * .85; });
  dietThe(); after(4, () => { if (TH.k === k) UI.banner(THG[k][0], S0.a); }); return true;
}
/* Diệt Thế: gom hết rồi nổ */
function dietThe() {
  const k = TH.k, S0 = GODS[k], c = P1, X = clamp(foes.some(f => f.forge && !f.dead) ? uyTam() : c.x + (c.dir || 1) * 190, 160, Math.max(160, W.map.w - 160)), g = gnd(X), C = noCol(S0.a); TH.ket = 1; c.inv = Math.max(c.inv || 0, 3.4); c.cast = 'up'; c.castT = 1.6; c.vx = 0; G.focus = 2.4; UI.banner('Diệt Thế', S0.a); thHut(k, X, g + 130, 1.7, 330);
  for (let i = 0; i < 5; i++) after(.3 + i * .27, () => { if (TH.k === k) E.ring(X, g + 130, S0.a, 260 - i * 44, .3); });
  after(1.72, () => { if (TH.k !== k) return; G.flash = .7; shake(.9); hitStop(.16); slowT = Math.max(slowT, .35); sfx('boom'); sfx('noto'); noKhung(X, g + 130, C, 1, 1); noGiat(1.3); E.boom(X, g + 130, S0.a, 400); E.pillar(X, g, S0.a, 170, 1.3, 860); E.wave(X, g + 90, '#ffffff', 900, .7); E.crack(X, S0.a, 260, 1.6);
    for (const f of foes.slice()) if (!f.dead) { f.m.root.rotation.z = 0; hitFoe(f, f.forge ? ST.dmg * THS.diet : f.boss ? Math.max(ST.dmg * THS.diet, f.max * THS.trum) : Math.max(ST.dmg * THS.diet, f.max * 60), uyO(k, 260)); if (!f.boss && !f.dead) { f.hp = 0; killFoe(f); } }
    for (let i = 1; i < 9; i++) after(i * .11, () => { if (TH.k === k) { shake(.75 - i * .06); noGiat(.7 - i * .07); } });
    for (let i = 1; i < 7; i++) for (const d of [-1, 1]) after(i * .075, () => { const x = X + d * i * 120; if (x < 40 || x > W.map.w - 40) return; const y = gnd(x); if (i % 2) E.boom(x, y + 40, i % 3 ? S0.a : S0.b, 150 - i * 6); else uyNo(k, x, y + 30, 90); E.pillar(x, y, i % 2 ? S0.b : S0.a, 40, .7, 460); }); });
  after(2.3, () => { if (TH.k !== k) return; shake(.5); sfx('boom'); E.boom(X, g + 90, S0.b, 260); for (const f of foes.slice()) if (!f.dead) hitFoe(f, ST.dmg * THS.du, uyO(k, 200)); }); after(2.7, () => { if (TH.k === k) TH.ket = 0; });
}
function thHet() { if (!TH.k) return; TH.k = null; TH.t = 0; TH.ket = 0; TH.hut = null; UY.on = 0; for (const f of foes) if (f.m?.root) f.m.root.rotation.z = 0; if (P1 && !P1.dead) { E.ring(P1.x, P1.y + 40, '#ffffff', 120, .4); } uyK = ''; uyNut(); }

/* ---------- Nối vào trận ---------- */
const thanGiangTH = thanGiang; thanGiang = function () { if (TH.k) return false; const k = thDu(), c = P1; if (!k) return thanGiangTH(); if (UY.v < 100 || UY.on > 0 || !c || c.dead || mode !== 'play' || UI.modal || c.cast) return false; return thanHoa(k); };
const hitFoeTH = hitFoe; hitFoe = function (f, d, o = {}) {
  const on = TH.k && TH.e === epoch && !o.raw; if (on && !o.pet) d *= THS.danh; hitFoeTH(f, d, o); if (!on || o.pet || TH.cd > 0 || !P1 || P1.dead) return; TH.cd = .17; const k = TH.k, x = f.x, y = f.y + f.h / 2; TH.n++; if (TH.n % 3) uyNo(k, x, y, 78); else { E.boom(x, y, GODS[k].a, 120); shake(.2); } uyGan(x, y, 115).forEach(q => hitFoe(q, ST.dmg * THS.no, uyO(k, 110)));
};
const hitMeTH = hitMe; hitMe = function (d, dir, o) { return hitMeTH(TH.k && TH.e === epoch ? d * THS.chiu : d, dir, o); };
const updateTH = update; update = function (dt) {
  updateTH(dt); if (!P1?.m) return; if (TH.k && (TH.e !== epoch || P1.dead || mode !== 'play')) thHet(); /* nen: tỷ lệ nền do refreshModel đặt */ const to = TH.k ? THS.to : 1, nen = P1.m.nen || 1; if (TH.s !== to || P1.m.root.scale.x !== TH.s * nen) { TH.s = Math.abs(to - TH.s) < .004 ? to : lerp(TH.s, to, Math.min(1, dt * 5)); P1.m.root.scale.setScalar(TH.s * nen); } if (!TH.k || UI.modal) return;
  thKeo(dt); TH.cd -= dt; const k = TH.k, c = P1, S0 = GODS[k]; if (TH.ket) return; TH.t -= dt; if (TH.t <= 0) { thHet(); UY.v = 100; if (!thanGiangTH()) UY.v = 0; return; }
  if ((TH.nh -= dt) <= 0) { TH.nh = THS.nhip * (G.q === 0 ? 1.4 : 1); thTroi(k); } if ((TH.bong -= dt) <= 0 && Math.abs(c.vx) > 60) { TH.bong = .11; E.ghost(c, S0.a, .3); }
  if (c.on && Math.abs(c.vx) > 60 && (TH.buoc -= dt) <= 0) { TH.buoc = .26; const x = c.x; E.crack(x, S0.a, 60, .9); E.pillar(x, gnd(x), S0.b, 14, .4, 130); shake(.06); }
  if (Math.random() < dt * 26 * (G.hat ?? 1)) part(c.x + rnd(-60, 60), c.y + rnd(0, 110), { vy: rnd(1.5, 4), life: .8, size: rnd(.1, .26), c: Math.random() < .3 ? '#ffffff' : S0.a, k: 2 });
};
const uyNutTH = uyNut; uyNut = function () { uyNutTH(); const b = uyB.querySelector('b'), s = TH.k ? (TH.ket ? 'Diệt Thế' : `Thần Hóa ${Math.ceil(TH.t)}`) : thDu() ? 'Thần Hóa' : 'Thần Giáng'; if (b && b.textContent !== s) b.textContent = s; uyB.classList.toggle('hoa', !!TH.k); if (TH.k) uyB.style.setProperty('--p', TH.t / THS.dai * 100 + '%'); };
