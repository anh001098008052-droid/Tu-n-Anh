/* HÌNH RIÊNG CHO TỪNG CHIÊU: rồng cuốn trong lốc, sóng xoắn hai dải, khiên có vảy và bảy sao, vành lửa, vành gió lá, cây sét.
   Chỉ thêm hình, không đổi sát thương, hồi chiêu hay luật chơi. Mỗi hình tự dọn khi hết đời; máy yếu (đồ họa Thấp) bớt nửa số lớp. */
const HCV = {
  /* thân rồng: vảy xếp lớp, bụng sáng, gai lưng. Đuôi ở trái, cổ ở phải */
  than(x, c, w, h) {
    const toi = shade2(c, -.55), sang = shade2(c, .5), m = h * .3, b = h * .86; const g = x.createLinearGradient(0, m, 0, b); g.addColorStop(0, shade2(c, -.3)); g.addColorStop(.45, c); g.addColorStop(.7, sang); g.addColorStop(1, '#fff3cf');
    x.fillStyle = toi; for (let i = 0; i < 26; i++) { const X = i * w / 26; x.beginPath(); x.moveTo(X, m + 6); x.quadraticCurveTo(X + 4, 6, X - 10, 1); x.quadraticCurveTo(X + 26, 8, X + w / 26 + 4, m + 6); x.fill(); } x.fillStyle = '#ffcf5a'; for (let i = 0; i < 26; i++) { const X = i * w / 26 + 4; x.beginPath(); x.moveTo(X, m + 4); x.quadraticCurveTo(X + 5, 12, X - 6, 8); x.quadraticCurveTo(X + 20, 14, X + w / 26 - 6, m + 4); x.fill(); }
    x.fillStyle = toi; x.fillRect(0, m - 3, w, b - m + 8); x.fillStyle = g; x.fillRect(0, m + 2, w, b - m - 2); x.lineWidth = 2.6; x.strokeStyle = toi; for (let r = 0; r < 3; r++) for (let i = -1; i < 44; i++) { const s = w / 44, X = i * s + (r % 2) * s / 2, Y = m + 4 + r * h * .13; x.globalAlpha = .75; x.beginPath(); x.arc(X + s / 2, Y, s * .56, .1, Math.PI - .1); x.stroke(); x.globalAlpha = .4; x.fillStyle = sang; x.beginPath(); x.arc(X + s / 2, Y + 2, s * .28, 0, Math.PI); x.fill(); } x.globalAlpha = .6; x.lineWidth = 2; for (let i = 0; i < 60; i++) { x.beginPath(); x.moveTo(i * w / 60, b - h * .16); x.lineTo(i * w / 60 - 5, b); x.stroke(); } x.globalAlpha = 1;
  },
  /* đầu rồng nhìn nghiêng, quay sang phải, há miệng */
  dau(x, c) {
    const toi = shade2(c, -.6), sang = shade2(c, .45); x.lineJoin = x.lineCap = 'round'; const ve = (d, f, l = 7) => { const p = new Path2D(d); if (l) { x.lineWidth = l; x.strokeStyle = toi; x.stroke(p); } x.fillStyle = f; x.fill(p); };
    /* bờm bay về sau */ for (const [d, f] of [['M112 70C70 40 34 44 6 22C24 62 44 78 84 92Z', '#ff9a3c'], ['M104 96C62 84 26 92 0 78C22 112 52 122 92 120Z', '#ffcf5a'], ['M104 126C70 132 40 150 12 146C40 172 76 168 112 150Z', '#ff9a3c'], ['M118 150C96 172 72 190 50 192C84 208 116 196 138 168Z', '#ffcf5a']]) ve(d, f, 6);
    /* sừng */ ve('M126 66C112 40 88 24 62 14C78 6 118 14 148 54Z', '#fff0c0'); ve('M100 34C94 18 84 8 72 0C92 2 108 12 116 30Z', '#fff0c0', 5);
    /* hàm dưới */ ve('M120 148C150 176 196 184 236 168C226 160 206 158 194 150L150 134Z', c); ve('M150 140C170 156 196 162 214 160C200 146 180 140 160 134Z', '#8e1420', 0);
    /* sọ và mõm */ ve('M96 92C104 58 146 46 176 62C196 72 214 80 238 82C254 84 256 104 246 114C228 126 196 126 172 128C156 146 128 156 108 146C92 134 90 112 96 92Z', c); ve('M112 80C128 60 156 56 176 68C194 78 214 86 234 88C214 96 184 96 164 90C146 84 126 82 112 80Z', sang, 0);
    /* răng */ x.fillStyle = '#fffbe8'; for (const [a, b, h] of [[240, 113, 15], [222, 121, 12], [204, 124, 11], [188, 126, 9]]) { x.beginPath(); x.moveTo(a - 6, b); x.lineTo(a + 3, b); x.lineTo(a - 3, b + h); x.fill(); } for (const [a, b, h] of [[218, 162, 13], [200, 156, 10]]) { x.beginPath(); x.moveTo(a - 5, b); x.lineTo(a + 5, b); x.lineTo(a + 1, b - h); x.fill(); }
    /* mắt, lỗ mũi, râu */ ve('M148 88C158 76 178 78 186 92C172 100 156 100 148 88Z', '#fff8c8', 5); x.fillStyle = '#d3160c'; x.beginPath(); x.ellipse(170, 89, 6, 8, 0, 0, TAU); x.fill(); x.lineWidth = 8; x.strokeStyle = toi; x.beginPath(); x.moveTo(140, 80); x.quadraticCurveTo(162, 66, 190, 82); x.stroke(); x.fillStyle = toi; x.beginPath(); x.ellipse(236, 94, 5, 4, .4, 0, TAU); x.fill(); x.strokeStyle = '#ffe39a'; x.lineWidth = 6; x.beginPath(); x.moveTo(230, 108); x.bezierCurveTo(214, 150, 170, 210, 120, 214); x.stroke();
  },
  /* mặt khiên: vảy sáu cạnh, sáng ở mép, rỗng ở giữa để thấy người */
  khien(x, c) {
    x.save(); x.beginPath(); x.arc(128, 128, 122, 0, TAU); x.clip(); const R = 25; for (let r = -1; r < 8; r++) for (let q = -1; q < 8; q++) { const X = q * R * 1.732 + (r % 2 ? R * .866 : 0), Y = r * R * 1.5, d = Math.hypot(X - 128, Y - 128) / 122; if (d > 1.15) continue; x.globalAlpha = clamp(.08 + d ** 2.4 * .9, 0, 1); x.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; x.lineTo(X + Math.cos(a) * R * .93, Y + Math.sin(a) * R * .93); } x.closePath(); const g = x.createLinearGradient(X, Y - R, X, Y + R); g.addColorStop(0, shade2(c, .55)); g.addColorStop(1, shade2(c, -.25)); x.fillStyle = g; x.globalAlpha *= .55; x.fill(); x.globalAlpha = Math.min(1, x.globalAlpha * 2.2); x.lineWidth = 2.4; x.strokeStyle = shade2(c, .75); x.stroke(); } x.restore();
    x.globalAlpha = 1; x.lineWidth = 6; x.strokeStyle = shade2(c, .4); x.beginPath(); x.arc(128, 128, 122, 0, TAU); x.stroke(); x.lineWidth = 2; x.strokeStyle = '#ffffff'; x.beginPath(); x.arc(128, 128, 120, 0, TAU); x.stroke(); x.fillStyle = '#ffffff70'; x.beginPath(); x.ellipse(82, 66, 34, 14, -.7, 0, TAU); x.fill();
  },
  sao(x, c) { x.translate(128, 128); const s = (r, f) => { x.fillStyle = f; x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, q = i % 2 ? r * .2 : i % 4 ? r * .5 : r; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.fill(); }; s(124, shade2(c, -.35)); s(108, shade2(c, .35)); s(70, '#ffffff'); },
  /* vành lửa và vành gió: dải ngang lặp được */
  lua(x, c, w, h) { const N = 11; for (const [f, k, a, b] of [[shade2(c, -.3), 1, .85, 1], [c, .74, .95, .7], ['#ffd045', .46, .95, .42]]) for (const D of [-w, 0, w]) for (let i = 0; i < N; i++) { const s = w / N, X = D + (i + .5) * s + Math.sin(i * 5.1) * s * .2, H = h * k * (.5 + .5 * Math.abs(Math.sin(i * 2.4 + 1))), u = Math.sin(i * 3.7) * s * .5, W = s * .62 * b, g = x.createLinearGradient(0, h, 0, h - H); g.addColorStop(0, f); g.addColorStop(.55, f); g.addColorStop(1, f + '00'); x.fillStyle = g; x.globalAlpha = a; x.beginPath(); x.moveTo(X - W, h); x.bezierCurveTo(X - W * 1.1, h - H * .45, X + u - W * .3, h - H * .55, X + u, h - H); x.bezierCurveTo(X + u + W * .1, h - H * .6, X + W * 1.2, h - H * .4, X + W, h); x.fill(); } },
  gio(x, c, w, h) { x.lineCap = 'round'; for (let i = 0; i < 16; i++) { const Y = h * (.12 + .8 * ((i * 7) % 16) / 16), X = (i * 211) % w, L = w * (.16 + .12 * (i % 3)); for (const D of [0, -w]) { const g = x.createLinearGradient(X + D, 0, X + D + L, 0); g.addColorStop(0, shade2(c, .3) + '00'); g.addColorStop(1, i % 3 ? shade2(c, .4) : '#ffffff'); x.strokeStyle = g; x.lineWidth = 2 + i % 4 * 1.6; x.globalAlpha = .85; x.beginPath(); x.moveTo(X + D, Y); x.quadraticCurveTo(X + D + L * .5, Y - 7, X + D + L, Y); x.stroke(); } } x.globalAlpha = 1; for (let i = 0; i < 9; i++) { x.save(); x.translate((i + .5) * w / 9, h * (.25 + .5 * ((i * 5) % 9) / 9)); x.rotate(i * 1.3); x.fillStyle = shade2(c, -.4); x.beginPath(); x.ellipse(0, 0, 19, 9, 0, 0, TAU); x.fill(); x.fillStyle = i % 3 ? c : '#f6e36a'; x.beginPath(); x.ellipse(-1, -1, 15, 6, 0, 0, TAU); x.fill(); x.restore(); } }
};
const hcTex = (n, c, w = 256, h = 256) => { const t = texOf('sxhc' + n + c, () => { const v = cvOf(w, h); HCV[n](v.getContext('2d'), c, w, h); return v; }); return t; };
const hcMat = (t, k = 1.15) => new T3.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: T3.DoubleSide, fog: false, color: new T3.Color(k, k, k) });
const hcTam = (n, c, r, k) => { const m = new T3.Mesh(gQuad, hcMat(hcTex(n, c), k)); m.scale.setScalar(r * S); m.frustumCulled = false; m.renderOrder = 6; return m; };

/* ---------- Rồng ---------- p(t) trả về [x, y, z] của đầu; thân là chính đường đầu đã đi qua, trễ dần về đuôi */
function hcRong(c, T, p, o = {}) {
  const n = G.q > 0 ? 46 : 26, g = new T3.Group(), geo = stripGeo(n), than = new T3.Mesh(geo, hcMat(hcTex('than', c, 1024, 96), o.k || 1.25)), dau = hcTam('dau', c, o.dau || 40, 1.3), dai = o.dai || .55, W1 = o.w || 17, P2 = Array.from({ length: n }, () => [0, 0]), Z = new Float32Array(n), e0 = epoch; than.geoOwn = 1; than.frustumCulled = false; than.renderOrder = 5; dau.renderOrder = 7; g.add(than, dau);
  return fx(g, T, (k, f, dt) => {
    if (epoch !== e0) { f.t = 99; return; } const t = f.t; for (let i = 0; i < n; i++) { const q = p(Math.max(0, t - dai * (1 - i / (n - 1)))); P2[i][0] = q[0]; P2[i][1] = q[1]; Z[i] = q[2] || 0; }
    setStrip(geo, P2, u => W1 * Math.min(1, u * 2.6 + .04) * (u > .93 ? .86 : 1)); const a = geo.attributes.position.array; for (let i = 0; i < n; i++) { a[i * 6 + 2] = a[i * 6 + 5] = Z[i]; }
    const h = p(t), b = p(t + .03), A = Math.atan2(b[1] - h[1], b[0] - h[0]), tr = Math.abs(A) > Math.PI / 2; dau.position.set(h[0] * S, h[1] * S, (h[2] || 0) + .06); dau.rotation.z = A; dau.scale.set((o.dau || 40) * S, (o.dau || 40) * S * (tr ? -1 : 1), 1);
    /* bụng luôn quay xuống khi rồng đổi chiều */ const uv = geo.attributes.uv.array, l = tr ? 1 : 0; if (uv[1] !== l) { for (let i = 0; i < n; i++) { uv[i * 4 + 1] = l; uv[i * 4 + 3] = 1 - l; } geo.attributes.uv.needsUpdate = true; }
    than.material.opacity = dau.material.opacity = Math.min(1, k * 14, (1 - k) * 5); if (dt && Math.random() < dt * 40) spark(h[0], h[1], c, 2, 9, { g: 0 });
  });
}

/* ---------- Vành quanh người ---------- */
function hcVanh(o, T, n, c, H, R, v) {
  const N = 40, t = hcTex(n, c, 1024, 96).clone(); t.wrapS = T3.RepeatWrapping; t.repeat.x = n === 'lua' ? 2 : 1; t.needsUpdate = true; const geo = stripGeo(N + 1), m = new T3.Mesh(geo, hcMat(t, n === 'lua' ? .82 : 1.3)), a = geo.attributes.position.array, e0 = epoch; m.geoOwn = 1; m.frustumCulled = false; m.renderOrder = 5; if (n === 'lua') m.material.blending = T3.AdditiveBlending;
  return fx(m, T, (k, f, dt) => { if (epoch !== e0 || o.dead) { f.t = 99; } const s = Math.min(1, k * 14, (1 - k) * 10), r = R * s; for (let i = 0; i <= N; i++) { const w = i / N * TAU, X = o.x + Math.cos(w) * r, Y = o.y + 4 + Math.sin(w) * r * .2, h = H * s * (1 + .1 * Math.sin(w * 5 + G.time * 9)); a[i * 6] = X * S; a[i * 6 + 1] = (Y + h) * S; a[i * 6 + 3] = X * S; a[i * 6 + 4] = Y * S; a[i * 6 + 2] = a[i * 6 + 5] = -Math.sin(w) * .7; } geo.attributes.position.needsUpdate = true; t.offset.x -= dt * v; m.material.opacity = Math.min(1, s); if (f.t + dt >= T || f.t > 90) t.dispose(); });
}

/* ---------- Hình theo loại chiêu ---------- */
const HCF = {
  tornado(c, sk, d) { const x0 = c.x + d * 40, L = sk.range, T = 1.25, vx = t => clamp(x0 + d * L * (1 - (1 - Math.min(1, t / T)) ** 1.5), 30, W.map.w - 30); hcRong(sk.c, T + .75, t => { const h = Math.min(1, t / (T * .85)), w = t * 10.5, X = vx(t), bay = Math.max(0, t - T * .85); return [X + Math.cos(w) * d * (34 + 62 * h) * Math.max(.2, 1 - bay * 1.6), gnd(X) + 20 + 150 * h + bay * bay * 900, Math.sin(w) * .55]; }, { dai: .86, w: 25, dau: 60 }); },
  rush(c, sk, d) { const x0 = c.x, y0 = c.y + 36, x1 = clamp(x0 + d * sk.range, 30, W.map.w - 30); hcRong(sk.c, 1.15, t => { if (t < .24) { const w = t / .24 * TAU * 1.25; return [x0 - d * Math.cos(w) * 58 * (1 - t), y0 + Math.sin(w) * 34, Math.sin(w) * .5]; } const u = t - .24, k = u / .3, X = lerp(x0 + d * 10, x1, k), len = Math.max(0, k - 1); return [X, y0 + Math.sin(u * 17) * 20 + len * len * 70, .35]; }, { dai: .5, w: 24, dau: 58 }); },
  beam(c, sk, d) {
    after(.28, () => { if (c.dead) return; const L = sk.range + 12 * P.sk[1], T = .62, C = noCol(sk.c); noLop(4, C, c.x + d * 30, c.y + 37, 120, { T: .24, z: .45, ro: 8 }); shock(c.x + d * L * .6, c.y + 37, 300, .03, .5);
      for (let j = 0; j < (G.q > 0 ? 3 : 1); j++) { const n = 30, geo = stripGeo(n), m = new T3.Mesh(geo, energyMat(j === 1 ? '#ffffff' : sk.c, 11, j === 1 ? 1.5 : 2.3)); m.geoOwn = 1; m.frustumCulled = false; m.renderOrder = 7; const Q = Array.from({ length: n }, () => [0, 0]); fx(m, T, k => { const l = L * Math.min(1, k * 6), a = 25 * Math.min(1, k * 8) * (k > .72 ? (1 - k) / .28 : 1); for (let i = 0; i < n; i++) { const u = i / (n - 1); Q[i][0] = c.x + d * (22 + l * u); Q[i][1] = c.y + 37 + Math.sin(u * 13 - k * 30 + j * TAU / 3) * a * (.35 + .65 * u); } setStrip(geo, Q, u => 5.5 * (1 - u * .35)); m.material.uniforms.a.value = Math.min(1, (1 - k) * 4); }); }
      after(.16, () => { if (!c.dead) { noLop(6, C, c.x + d * L, c.y + 37, 105, { T: .4, z: .3 }); noLop(2, C, c.x + d * L, c.y + 37, 120, { T: .3, z: .48, ro: 9 }); } }); });
  },
  shield(c, sk) {
    const g = new T3.Group(), m = hcTam('khien', sk.c, 60, 1.2), sao = P.race === 'lam', N = sao ? 7 : 6, M = Array.from({ length: N }, () => hcTam(sao ? 'sao' : 'khien', sao ? '#ffe28a' : sk.c, sao ? 11 : 13, 1.5)); g.add(m, ...M); let h0 = c.hp, nh = 0; const e0 = epoch;
    fx(g, c.shield || sk.dur, (k, f, dt) => { if (c.shield <= 0 || epoch !== e0 || c.dead) { f.t = 99; g.visible = false; return; } if (c.hp < h0 - 1) { nh = 1; noLop(6, noCol(sk.c), c.x, c.y + 36, 92, { T: .28, z: .3 }); } h0 = c.hp; nh = Math.max(0, nh - dt * 3); const e = 1 - (1 - Math.min(1, f.t * 4)) ** 3, het = c.shield < 1.2 ? .55 + .45 * Math.sin(G.time * 22) : 1; g.position.set(c.x * S, (c.y + 36) * S, 0); m.position.z = .34; m.scale.setScalar(60 * S * e * (1 + nh * .1)); m.material.opacity = (.42 + nh * .55) * het;
      M.forEach((q, j) => { const w = G.time * 1.5 + j * TAU / N; q.position.set(Math.cos(w) * 70 * S * e, Math.sin(w) * 18 * S * e, Math.sin(w) * -.62); q.rotation.z = sao ? G.time * 1.2 : 0; q.material.opacity = het; }); });
  },
  orbit(c, sk) { const F = P.race === 'xich'; hcVanh(c, sk.dur, F ? 'lua' : 'gio', sk.c, F ? 50 : 62, F ? 112 : 104, F ? .35 : .9); if (!F && G.q > 0) hcVanh(c, sk.dur, 'gio', sk.c, 40, 78, -1.3); },
  /* cây sét: một nhát lớn từ trời xuống từng con, rồi điện còn bò quanh người nó */
  chain(c, sk) { const L = foes.filter(f => !f.dead && distTo(f) < sk.range).sort((a, b) => distTo(a) - distTo(b)).slice(0, sk.jumps), C = noCol(sk.c); L.forEach((f, k) => after(k * .07, () => { const x = f.x, y = f.y + f.h / 2, g = gnd(x); E.zap(x + rnd(-40, 40), y + 380, x, y, sk.c, 17, .34); E.zap(x + rnd(-14, 14), y + 380, x, y, '#ffffff', 7, .26); if (k < 3) noLop(4, C, x, y, 130, { T: .26, z: .46, ro: 8 }); noLop(6, C, x, g + 8, 96, { T: .34, z: .2, sy: .3, rot: 0 }); for (let q = 0; q < 5; q++) after(.12 + q * .11, () => { if (f.dead || epochHC !== epoch) return; const a = rnd(TAU), r = f.r + 14; E.zap(f.x + Math.cos(a) * r, f.y + f.h / 2 + Math.sin(a) * r, f.x + Math.cos(a + 1.9) * r, f.y + f.h / 2 + Math.sin(a + 1.9) * r, sk.c, 4, .14); }); })); },
  drain(c, sk) { hcVanh(c, 1.25, 'gio', sk.c, 78, 74, -2.2); }
};
let epochHC = 0;
{ const u0 = useSkill; useSkill = function (i) { const d0 = P1.dir, sk = SKILLS[P.race][i], ok = u0(i); if (ok && HCF[sk.t]) { epochHC = epoch; HCF[sk.t](P1, sk, P1.dir || d0); } return ok; }; }
/* Tia Xoắn: hai dải xoắn to quanh đạn. Đạn lửa và mầm: chạm là nổ thành cầu lửa nhỏ, không chỉ lóe */
{ const s0 = shoot; shoot = function (o) {
  const r = s0(o); if (o.spiral) { const T = [0, 1].map(k => trail(k ? '#ffffff' : o.c, k ? 6 : 10, 18, 2.4)); let xong = 0; fx(new T3.Group(), o.life + .1, (k, f) => { if (xong) return; if (!shots.includes(r) && f.t) { xong = 1; T.forEach(t => t.end(.3)); noLop(6, noCol(o.c), r.x, r.y, 90, { T: .32, z: .3 }); noLop(2, noCol(o.c), r.x, r.y, 96, { T: .24, z: .48, ro: 9 }); return; } const a = r.t * 26; T.forEach((t, j) => t.add(r.x, r.y + Math.sin(a + j * Math.PI) * 24)); }); }
  else if (o.fire) { let xong = 0; fx(new T3.Group(), o.life + .1, (k, f) => { if (xong || !f.t || shots.includes(r)) return; xong = 1; const C = noCol(o.c); if (noTrong() > 14) { noLop(0, C, r.x, r.y, 46, { T: .46, z: .2, ro: 7, vy: 8 }); noLop(2, C, r.x, r.y, 72, { T: .18, z: .48, ro: 9 }); } }); }
  return r;
}; }
/* sóng của người chơi dày gấp rưỡi: chỉ là hình, tầm trúng không đổi */
{ const b0 = E.beam; E.beam = function (o, d, L, c, w, ...a) { return b0.call(this, o, d, L, c, o === P1 ? w * 1.5 : w, ...a); }; }
