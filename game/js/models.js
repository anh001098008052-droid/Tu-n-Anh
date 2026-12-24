/* MÔ HÌNH 3D: nhân vật, quái, vật phẩm, rồng. Tất cả dựng bằng code, không dùng ảnh ngoài. */
function skinMesh(geo, mat, outline = true) {
  const m = new T3.Mesh(geo, mat); m.castShadow = true; if (outline) { const o = new T3.Mesh(geo, lineMat); m.add(o); m.line = o; } return m;
}
function hairParts(M, L) {
  const c = L.hairC, h2 = shade2(c, .1), acc = L.belt || '#ffb52e', put = (r, h, b, p, rot, f = .7, cc = c) => M.add(spike(r, h, b, 8, f), cc, p, rot, 1, L.hairK || 1, L.hairK ? undefined : h2);
  const shell = (s = 1.07, y = .05, z = -.05) => M.add(sph(20), c, [0, y + .055, z - .045], [0, 0, 0], [.33 * s, .32 * s, .33 * s], L.hairK || 1);
  const band = cc => M.add(tor(.335, .035), cc, [0, .1, 0], [Math.PI / 2 - .12, 0, 0], [1, 1, 1.2]);
  switch (L.hair) {
    case 'tousle': shell(1.12, .07, -.05);
      [[-.2, .27, .17, 2.45, .5, .3], [-.05, .3, .2, 2.35, .12, .3], [.11, .3, .19, 2.4, -.3, .33], [.24, .24, .13, 2.55, -.7, .3]].forEach(([x, y, z, rx, rz, h]) => put(.12, h, .03, [x, y, z], [rx, 0, rz], .7));
      [[.02, .24, .02, -.1, -.12, .44], [-.15, .22, -.02, -.25, .55, .42], [.17, .22, -.02, -.25, -.6, .42], [-.08, .2, -.14, -.75, .25, .46], [.12, .18, -.16, -.8, -.3, .46], [-.24, .08, -.1, -.7, 1.15, .36], [.24, .08, -.1, -.7, -1.15, .36], [-.12, .02, -.22, -1.5, .4, .38], [.12, .02, -.22, -1.5, -.4, .38], [0, -.1, -.2, -2.1, 0, .32]].forEach(([x, y, z, rx, rz, h]) => put(.17, h, -.08, [x, y, z], [rx, 0, rz], .85));
      band(acc); put(.05, .38, -.1, [.06, .08, -.36], [-2.0, 0, -.2], .3, acc); put(.05, .32, -.1, [-.04, .08, -.36], [-2.3, 0, .2], .3, acc); break;
    case 'leaf': shell(1.09, .06, -.05);
      for (let i = 0; i < 9; i++) { const a = (i - 4) / 4; put(.17, .6 - Math.abs(a) * .12, -.2, [a * .22, .2 - Math.abs(a) * .1, -.06], [-.8 - Math.abs(a) * .45, 0, -a * .95], .45, i % 2 ? c : shade2(c, -.18)); }
      for (let i = 0; i < 5; i++) { const a = (i - 2) / 2; put(.15, .46, -.1, [a * .18, .02, -.18], [-1.6, 0, -a * .6], .45, i % 2 ? shade2(c, -.18) : c); }
      [-1.2, -.4, .4, 1.2].forEach(a => put(.11, .28, .02, [a * .15, .3, .16], [2.35, 0, -a * .45], .5));
      M.add(sph(10), '#ff8fc0', [.2, .3, .14], [0, 0, 0], .06, 1.2); for (let i = 0; i < 5; i++) M.add(sph(8), '#fff2f8', [.2 + Math.cos(i * 1.257) * .075, .3 + Math.sin(i * 1.257) * .075, .12], [0, 0, 0], [.05, .05, .03]); break;
    case 'flame': shell(1.1, .06, -.04);
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, q = .16; put(.16, .4 + .14 * (i % 2), -.1, [Math.sin(a) * q, .19, Math.cos(a) * q - .05], [Math.cos(a) * .5 - .15, 0, -Math.sin(a) * .5], .9, i % 2 ? c : shade2(c, .1)); }
      put(.2, .72, -.18, [0, .24, -.05], [-.12, 0, .05], .9, shade2(c, .14)); [-1, 0, 1].forEach(a => put(.1, .24, .02, [a * .15, .29, .18], [2.35, 0, -a * .4], .6)); [-1, 1].forEach(a => put(.09, .3, 0, [a * .3, .05, .02], [2.9, 0, 0], .5)); break;
    case 'long': shell(1.09, .06, -.06); M.add(cap(.25, .42), c, [0, -.2, -.17], [.12, 0, 0], [1.1, 1, .6], L.hairK || 1);
      [-1, 1].forEach(s => { M.add(cap(.07, .34), c, [s * .29, -.12, .08], [0, 0, s * .08], [1, 1, .8]); put(.13, .3, .04, [s * .1, .3, .16], [2.5, 0, -s * .7], .5); }); break;
    case 'bun': shell(1.06, .06, -.08); M.add(sph(12), c, [0, .42, -.05], [0, 0, 0], [.15, .13, .15]); M.add(cyl(.02, .02, .42), acc, [0, .42, -.05], [0, 0, 1.4]); break;
    case 'band': shell(1.06, .05, -.08); band('#c62f3a'); for (let i = 0; i < 6; i++) put(.09, .2, 0, [(i - 2.5) * .1, .3, -.02], [-.2, 0, -(i - 2.5) * .25]); break;
    case 'cap': shell(1.04, .02, -.06); M.add(cyl(.4, .33, .16, 20), L.top, [0, .24, -.01]); M.add(cyl(.42, .42, .04, 20), shade2(L.top, .2), [0, .33, -.01]); M.add(cyl(.36, .37, .03, 20), INK, [0, .15, .1], [.2, 0, 0]); M.add(sph(8), '#ffd23f', [0, .25, .37], [0, 0, 0], [.07, .07, .03], 1.3); break;
    case 'crown': shell(1.07, .05, -.07); M.add(cap(.22, .35), c, [0, -.18, -.18], [.1, 0, 0], [1.2, 1, .6]); M.add(tor(.31, .04), L.belt, [0, .2, 0], [Math.PI / 2, 0, 0], 1, 1.1); for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; M.add(spike(.06, i % 2 ? .22 : .36, 0, 6), L.belt, [Math.sin(a) * .31, .2, Math.cos(a) * .31], [Math.cos(a) * .15, 0, -Math.sin(a) * .15], 1, 1.25); } break;
    case 'helm': M.add(sph(18), c, [0, .06, -.03], [0, 0, 0], [.38, .36, .38]); M.add(box(.5, .1, .1), '#8ff0ff', [0, .06, .32], [0, 0, 0], 1, 1.8); M.add(spike(.07, .4, -.1), '#ffb52e', [0, .36, -.05], [-.4, 0, 0]); break;
    case 'nonla': shell(1.04, .02, -.06); M.add(new T3.ConeGeometry(.6, .4, 26), '#f3dc9a', [0, .36, 0], [.06, 0, 0]); M.add(tor(.59, .018, 26), '#b88a4a', [0, .17, 0], [Math.PI / 2 + .06, 0, 0]); M.add(tor(.4, .01, 26), '#d8b870', [0, .3, 0], [Math.PI / 2 + .06, 0, 0]); break;
    case 'noel': shell(1.02, .02, -.06); M.add(tor(.31, .085), '#ffffff', [0, .2, 0], [Math.PI / 2 - .1, 0, 0]); M.add(spike(.31, .55, -.3, 12), '#d8323c', [0, .2, 0], [-.1, 0, 0]); M.add(sph(10), '#ffffff', [0, .72, -.33], [0, 0, 0], .1); break;
    case 'lan': M.add(sph(18), c, [0, .1, -.06], [0, 0, 0], [.42, .38, .4]); M.add(tor(.36, .07), '#fff', [0, .02, .06], [.15, 0, 0]); [-1, 1].forEach(s => { M.add(sph(12), '#fff', [s * .17, .36, .24], [0, 0, 0], .1); M.add(sph(10), INK, [s * .17, .37, .32], [0, 0, 0], .05); M.add(spike(.1, .3, .05), '#ffd23f', [s * .34, .3, 0], [0, 0, -s * .7]); }); M.add(spike(.06, .3, .1), '#ffd23f', [0, .42, .12], [.2, 0, 0], 1, 1.4); M.add(sph(10), '#ffd23f', [0, .26, .38], [0, 0, 0], .07, 1.3); break;
  }
}
const shade2 = (h, k) => { const c = new T3.Color(h), t = new T3.Color(k < 0 ? '#000' : '#fff'); return '#' + c.lerp(t, Math.abs(k)).getHexString(); };

/* ---------- Nhân vật người ---------- */
function makeHero(L, rim) {
  const mat = toonMat(rim || '#ffffff'), root = new T3.Group(), J = {}, geos = [];
  const joint = (n, par, p, M) => { const g = new T3.Group(); g.position.set(...p); if (M) { const geo = M.merge(); geos.push(geo); g.mesh = skinMesh(geo, mat); g.add(g.mesh); } par.add(g); J[n] = g; return g; };
  const top2 = shade2(L.top, -.25), body = new T3.Group(); root.add(body); J.body = body;
  /* hông + thân */
  const hip = joint('hip', body, [0, .54, 0], new Mold().add(sph(14), L.pants, [0, 0, 0], [0, 0, 0], [.2, .15, .155]));
  let M = new Mold().add(lathe([[0, 0], [.17, .01], [.175, .1], [.21, .24], [.235, .36], [.18, .45], [.075, .49], [0, .5]], 18), L.top, [0, 0, 0], [0, 0, 0], [1, 1, .74], 1);
  M.add(tor(.175, .035), L.belt, [0, .035, 0], [Math.PI / 2, 0, 0], [1, .78, 1.1]).add(sph(10), shade2(L.belt, .3), [.03, .035, .15], [0, 0, 0], [.05, .045, .03]);
  M.add(spike(.05, .26, .02, 6, .4), L.belt, [.08, .04, .15], [2.9, 0, .25]).add(spike(.045, .2, .02, 6, .4), L.belt, [.02, .04, .15], [2.9, 0, -.12]);
  /* vạt áo chéo */
  M.add(cap(.028, .36), top2, [.045, .27, .155], [-.14, 0, .5]).add(cap(.028, .2), top2, [-.075, .36, .15], [-.2, 0, -.6]);
  if (L.scarf) { M.add(tor(.13, .065), L.scarf, [0, .455, .01], [Math.PI / 2 + .15, 0, 0], [1.05, .9, 1]); }
  if (L.plate) { M.add(sph(14), L.plate, [0, .29, .03], [0, 0, 0], [.225, .15, .165]); [-1, 1].forEach(s => M.add(sph(12), L.plate, [s * .27, .4, 0], [0, 0, s * -.35], [.13, .085, .135])); M.add(sph(8), L.belt, [0, .3, .19], [0, 0, 0], [.045, .045, .03], 1.6); }
  const chest = joint('chest', hip, [0, .04, 0], M);
  /* đầu */
  M = new Mold().add(sph(20), L.skin, [0, 0, 0], [0, 0, 0], [.325, .305, .305]).add(sph(12), L.skin, [0, -.17, .07], [0, 0, 0], [.2, .14, .19]).add(cyl(.075, .08, .14), L.skin, [0, -.3, -.02]);
  [-1, 1].forEach(s => {
    M.add(sph(10), L.skin, [s * .32, -.03, 0], [0, 0, 0], [.055, .085, .06]);
    if (L.hair !== 'helm') {
      M.add(sph(14), '#ffffff', [s * .125, -.035, .262], [0, s * .32, 0], [.08, .092, .042]).add(sph(12), L.eye || (L.hairK ? '#1fb5c8' : '#3a2418'), [s * .12, -.035, .292], [0, s * .28, 0], [.06, .083, .025]).add(sph(8), INK, [s * .12, -.03, .309], [0, s * .28, 0], [.033, .05, .015]).add(cap(.017, .115), INK, [s * .128, .056, .288], [0, s * .35, Math.PI / 2 - s * .06]).add(sph(8), '#ffffff', [s * .12 + .02, .008, .322], [0, 0, 0], [.02, .025, .01], 1.5);
      M.add(cap(.02, .1), L.hairK ? shade2(L.hairC, -.1) : shade2(L.hairC === '#ffffff' ? '#aaa' : L.hairC, -.2), [s * .13, .125, .28], [0, s * .3, Math.PI / 2 + s * (L.angry ? .5 : .24)]);
    }
    if (L.horn) M.add(spike(.075, .3, -.06, 9), L.horn, [s * .2, .22, .1], [.35, 0, -s * .75], 1, L.horn[1] === 'f' && L.horn[3] === '4' ? 1.5 : 1);
  });
  M.add(sph(8), '#a83a3a', [.012, -.165, .262], [0, 0, 0], [.05, .017, .02]);
  if (L.beard) M.add(spike(.17, L.staff && L.beard !== '#22202c' ? .5 : .3, -.04, 10, .5), L.beard, [0, -.14, .17], [3.0, 0, 0]).add(cap(.03, .1), L.beard, [-.065, -.12, .275], [0, 0, 1.3]).add(cap(.03, .1), L.beard, [.065, -.12, .275], [0, 0, -1.3]);
  if (L.mask) M.add(sph(16), L.mask, [0, -.15, .05], [0, 0, 0], [.28, .15, .27]);
  hairParts(M, L);
  const head = joint('head', chest, [0, .74, 0], M);
  /* tay, chân */
  [['L', 1], ['R', -1]].forEach(([k, s]) => {
    let sl = new Mold().add(cap(.075, .15), L.top, [0, -.09, 0]).add(sph(10), top2, [0, -.18, 0], [0, 0, 0], [.088, .035, .088]);
    const a = joint('a' + k, chest, [s * .245, .37, 0], sl);
    joint('e' + k, a, [0, -.2, 0], new Mold().add(cap(.056, .12), L.skin, [0, -.07, 0]).add(cyl(.074, .066, .1), L.boot, [0, -.12, 0]).add(sph(12), L.glove || L.skin, [0, -.215, 0], [0, 0, 0], [.08, .085, .085]).add(sph(8), L.glove || L.skin, [-s * .05, -.2, .05], [0, 0, 0], .035));
    const l = joint('l' + k, hip, [s * .105, -.04, 0], new Mold().add(cap(.098, .13), L.pants, [0, -.1, 0]));
    joint('k' + k, l, [0, -.23, 0], new Mold().add(cap(.09, .1), L.pants, [0, -.05, 0], [0, 0, 0], [1, 1, 1]).add(cyl(.095, .085, .1), L.boot, [0, -.15, 0]).add(tor(.093, .02), L.belt, [0, -.1, 0], [Math.PI / 2, 0, 0]).add(sph(12), L.boot, [0, -.215, .045], [0, 0, 0], [.092, .062, .145]).add(box(.17, .03, .28, .01), INK, [0, -.26, .045]));
  });
  if (L.staff) J.eR.add(skinMesh(new Mold().add(cyl(.025, .03, 1.15), L.staff, [0, -.2, .02], [.0, 0, 0]).add(L.staff === '#8d9ab0' ? box(.34, .18, .18, .03) : sph(10), L.staff === '#8d9ab0' ? '#5f6b80' : '#7dffb0', [0, .42, .02], [0, 0, 0], L.staff === '#8d9ab0' ? 1 : .09, L.staff === '#8d9ab0' ? 1 : 1.7).merge(), mat));
  /* vải: áo choàng, đuôi khăn */
  const cloths = [];
  const cloth = (w, h, c, p, par) => { const g = new T3.PlaneGeometry(w, h, 3, 8); g.translate(0, -h / 2, 0); const m = new T3.Mesh(g, new T3.MeshLambertMaterial({ color: c, side: T3.DoubleSide })); m.position.set(...p); m.castShadow = true; m.base = g.attributes.position.array.slice(); m.h = h; par.add(m); cloths.push(m); };
  if (L.cape) cloth(.46, .82, L.cape, [0, .43, -.15], chest);
  if (L.scarf) { cloth(.12, .62, L.scarf, [.05, .47, -.13], chest); cloth(.1, .48, L.scarf, [-.05, .46, -.13], chest); }
  const cur = {}; for (const k in J) cur[k] = [0, 0, 0];
  const H = { root, J, mat, cur, L, yaw: 1.1, dir: 1, dispose() { geos.forEach(g => g.dispose()); mat.dispose(); cloths.forEach(c => { c.geometry.dispose(); c.material.dispose(); }); root.parent?.remove(root); } };
  /* s: {state, t, atk(0..1), combo, sp, vy, cast, front} */
  H.pose = (s, dt) => {
    const T = {}, t = s.t, set = (k, x = 0, y = 0, z = 0) => T[k] = [x, y, z]; let bx = 0, by = 0, rate = 16;
    set('aL', .1, 0, .22 + Math.sin(t * 2) * .03); set('aR', .1, 0, -.22 - Math.sin(t * 2) * .03); set('eL', -.45); set('eR', -.45); set('head', Math.sin(t * 2 + 1) * .03); set('chest', .03); by = Math.sin(t * 2) * .008;
    if (s.state === 'run') { const p = t * 11, k = Math.sin(p), c = Math.cos(p); set('lL', -k * .95); set('lR', k * .95); set('kL', Math.max(0, c) * 1.25 + .15); set('kR', Math.max(0, -c) * 1.25 + .15); set('aL', k * .95, 0, .15); set('aR', -k * .95, 0, -.15); set('eL', -1.25); set('eR', -1.25); set('chest', .22, k * .16); set('head', -.14); by = Math.abs(c) * .055; rate = 26; }
    else if (s.state === 'jump') { set('lL', -1.0); set('kL', 1.35); set('lR', -.2); set('kR', .8); set('aL', -.5, 0, .9); set('aR', .5, 0, -.9); set('chest', s.vy > 0 ? .12 : -.05); }
    else if (s.state === 'fly') { const f = clamp(Math.abs(s.sp) / 260, 0, 1); bx = f * 1.05; set('lL', .15 + f * .15); set('lR', -.55 + f * .6); set('kL', .3); set('kR', 1.1 - f * .8); set('aL', f * .75 - .1, 0, .5 - f * .2); set('aR', f * .75 - .1, 0, -.5 + f * .2); set('head', -f * .75); by = Math.sin(t * 3) * .04; }
    else if (s.state === 'hurt') { set('chest', -.45); set('head', .35); set('aL', -.7, 0, .7); set('aR', -.7, 0, -.7); set('lL', -.5); set('kL', .7); rate = 28; }
    else if (s.state === 'dead') { bx = -1.5; by = -.36; set('aL', 0, 0, 1.3); set('aR', 0, 0, -1.3); set('lL', 0, 0, .25); set('lR', 0, 0, -.2); rate = 9; }
    if (s.atk < 1 && s.state !== 'dead') {
      const a = s.atk, e = a < .45 ? 1 - (1 - a / .45) ** 3 : 1 - (a - .45) / .55; rate = 34;
      if (s.combo % 3 === 2) { set('lR', -1.75 * e, 0, 0); set('kR', .5 * (1 - e)); set('lL', .15 * e); set('chest', -.3 * e, .3 * e); set('aL', .5, 0, .8); set('aR', .5, 0, -.8); bx = -.12 * e; }
      else { const q = s.combo % 2 ? 'L' : 'R', o = q === 'L' ? 'R' : 'L', z = q === 'L' ? 1 : -1; set('a' + q, -1.6 * e, -z * .25 * e, 0); set('e' + q, -1.5 * (1 - e)); set('a' + o, .5 * e, 0, -z * .3); set('e' + o, -1.8); set('chest', .16 * e, -z * .55 * e); set('head', -.1, z * .45 * e); if (s.state === 'idle') { set('lL', -.45 * e); set('kL', .35 * e); set('lR', .45 * e); set('kR', .15); } }
    }
    if (s.cast === 'beam') { set('aL', -1.5, -.32, 0); set('aR', -1.5, .32, 0); set('eL', -.12); set('eR', -.12); set('chest', -.12); set('lL', -.5); set('kL', .55); set('lR', .45); set('kR', .2); rate = 30; }
    else if (s.cast === 'up') { set('aL', -2.95, 0, .25); set('aR', -2.95, 0, -.25); set('eL', -.1); set('eR', -.1); set('chest', -.16); set('head', -.3); }
    else if ((s.cast === 'charge' || s.cast === 'form')) { set('aL', .35, 0, .6); set('aR', .35, 0, -.6); set('eL', -1.5); set('eR', -1.5); set('lL', -.35, 0, .2); set('kL', .5); set('lR', -.35, 0, -.2); set('kR', .5); set('chest', .1); by = -.04 + Math.sin(t * 40) * .008; }
    const k = 1 - Math.exp(-rate * dt);
    for (const n in J) { if (n === 'body') continue; const a = cur[n], b = T[n] || [0, 0, 0]; for (let i = 0; i < 3; i++) a[i] += (b[i] - a[i]) * k; J[n].rotation.set(...a); }
    const B = cur.body; B[0] += (bx - B[0]) * k; B[1] += (by - B[1]) * k; body.rotation.x = B[0]; const fl = Math.max(0, B[0]); body.position.y = B[1] + .54 * (1 - Math.cos(fl)) ; body.position.z = -.54 * Math.sin(fl);
    const want = s.front ? H.dir * .25 : H.dir * (s.atk < 1 || s.cast === 'beam' ? 1.28 : .88); H.yaw += (want - H.yaw) * (1 - Math.exp(-14 * dt)); root.rotation.y = H.yaw;
    const wind = clamp(Math.abs(s.sp) / 260 + (s.cast ? .5 : 0), 0, 1.2);
    for (const c of cloths) { const p = c.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const v = -c.base[i * 3 + 1] / c.h, x = c.base[i * 3], w = Math.sin(t * 6 - v * 4 + x * 4) * .07 * v * (1 + wind); p.setXYZ(i, x * (1 + v * .35), c.base[i * 3 + 1] * (1 - wind * .3) + wind * v * v * .3, -v * v * (.12 + wind * .5) - .03 * v + w); } p.needsUpdate = true; c.geometry.computeVertexNormals(); }
  };
  return H;
}

/* ---------- Quái ---------- mỗi dáng trả về các khối; bộ phận động gắn tên */
const eyes = (M, x, y, z, r, c = INK, w = 1) => [-1, 1].forEach(s => { if (w) M.add(sph(12), '#ffffff', [s * x, y, z], [0, 0, 0], [r, r * 1.15, r * .5]); M.add(sph(10), c, [s * x * .95, y, z + r * .4], [0, 0, 0], [r * .55, r * .75, r * .3], c === INK ? 1 : 2); M.add(sph(6), '#ffffff', [s * x * .95 + r * .2, y + r * .3, z + r * .68], [0, 0, 0], r * .2, 1.5); });
const MOB_G = {
  fish(a, b) { const M = new Mold().add(sph(18), a, [0, 0, 0], [0, 0, 0], [.27, .29, .36]).add(sph(16), b, [0, -.09, .03], [0, 0, 0], [.23, .21, .32]).add(sph(10), shade2(a, -.3), [0, -.06, .36], [0, 0, 0], [.09, .05, .04]); eyes(M, .14, .07, .27, .085, '#22202c'); for (let i = 0; i < 9; i++) { const t = i * 2.4, y = .22 - i * .03; M.add(spike(.035, .16), b, [Math.cos(t) * .2, y, Math.sin(t) * .2 - .05], [Math.sin(t) * .8, 0, -Math.cos(t) * .8]); } M.add(cap(.015, .22), shade2(a, -.2), [0, .36, .12], [.5, 0, 0]).add(sph(10), b, [0, .46, .2], [0, 0, 0], .055, 2.6); const w = s => new Mold().add(sph(10), shade2(a, .15), [s * .1, 0, -.02], [0, 0, s * .4], [.15, .04, .1]); return { body: M, wL: [w(1), [.24, -.02, 0]], wR: [w(-1), [-.24, -.02, 0]], tail: [new Mold().add(sph(10), shade2(a, .15), [0, .08, -.14], [.7, 0, 0], [.035, .18, .11]).add(sph(10), shade2(a, .15), [0, -.08, -.14], [-.7, 0, 0], [.035, .18, .11]), [0, 0, -.32]] }; },
  jelly(a, b) { const M = new Mold().add(lathe([[0, 0], [.2, -.02], [.33, -.05], [.35, .02], [.29, .19], [.16, .31], [0, .34]], 18), a, [0, 0, 0], [0, 0, 0], 1, 1.25, shade2(a, .45)); for (let i = 0; i < 10; i++) M.add(sph(8), b, [Math.cos(i * .628) * .33, -.05, Math.sin(i * .628) * .33], [0, 0, 0], .05, 1.8); M.add(sph(10), b, [0, .16, .1], [0, 0, 0], [.13, .1, .1], 1.7); eyes(M, .11, .06, .29, .075, '#22202c'); const T = new Mold(); for (let i = 0; i < 6; i++) { const t = i * 1.047; for (let k = 0; k < 4; k++) T.add(cap(.03 - k * .004, .08, 6), k % 2 ? b : a, [Math.cos(t) * (.18 + k * .012), -.08 - k * .1, Math.sin(t) * (.18 + k * .012)], [0, 0, k % 2 ? .3 : -.3], 1, 1.4); } return { body: M, tail: [T, [0, 0, 0]] }; },
  slime(a, b) { const M = new Mold().add(lathe([[0, 0], [.42, .02], [.46, .16], [.38, .4], [.2, .58], [0, .64]], 20), a, [0, 0, 0], [0, 0, 0], 1, 1, shade2(a, .35)); M.add(sph(8), '#fff', [-.17, .44, .24], [0, 0, .5], [.07, .04, .03], 1.3); eyes(M, .15, .27, .37, .09); M.add(sph(8), b, [0, .13, .42], [0, 0, 0], [.09, .035, .03]); [-1, 1].forEach(s => M.add(sph(8), b, [s * .25, .5, -.05], [0, 0, 0], .08)); return { body: M }; },
  puff(a, b) { const M = new Mold(), R = rng(3); M.add(sph(16), a, [0, .4, 0], [0, 0, 0], .33); for (let i = 0; i < 26; i++) { const y = 1 - i / 13, r = Math.sqrt(1 - y * y), t = i * 2.4; M.add(sph(8), i % 4 ? a : shade2(a, -.06), [Math.cos(t) * r * .3, .4 + y * .28, Math.sin(t) * r * .3 - .04], [0, 0, 0], .11 + R() * .04); } M.add(sph(14), shade2(b, .55), [0, .36, .22], [0, 0, 0], [.21, .18, .16]); eyes(M, .1, .4, .36, .065); M.add(sph(6), b, [0, .33, .39], [0, 0, 0], .03); [-1, 1].forEach(s => { M.add(cap(.06, .26), a, [s * .13, .84, -.05], [-.15, 0, -s * .3], [1, 1, .6]); M.add(cap(.03, .2), b, [s * .135, .84, -.012], [-.15, 0, -s * .3], [1, 1, .4]); M.add(sph(10), a, [s * .15, .06, .1], [0, 0, 0], [.1, .07, .16]); }); return { body: M }; },
  shroom(a, b) { const M = new Mold().add(lathe([[0, 0], [.2, 0], [.24, .1], [.17, .34], [.16, .5]], 14), b).add(lathe([[0, .42], [.4, .4], [.5, .46], [.46, .62], [.3, .82], [0, .9]], 20), a, [0, 0, 0], [0, 0, 0], 1, 1, shade2(a, .25)).add(lathe([[.16, .41], [.46, .44]], 20), shade2(b, -.12)); [[0, .8, .24, .1], [.3, .66, .2, .08], [-.28, .68, .22, .09], [.1, .58, .43, .06], [-.4, .58, -.05, .08], [.38, .6, -.12, .08], [0, .86, -.12, .09]].forEach(([x, y, z, r]) => M.add(sph(8), b, [x, y, z], [0, 0, 0], [r, r * .6, r])); eyes(M, .08, .25, .185, .05); [-1, 1].forEach(s => M.add(sph(8), a, [s * .11, .03, .05], [0, 0, 0], [.09, .06, .13])); return { body: M }; },
  bat(a, b) { const M = new Mold().add(sph(16), a, [0, 0, 0], [0, 0, 0], [.27, .26, .25]).add(sph(12), shade2(a, .4), [0, -.08, .1], [0, 0, 0], [.18, .16, .17]); eyes(M, .1, .05, .22, .08, b); [-1, 1].forEach(s => { M.add(spike(.09, .27, .02), a, [s * .15, .17, 0], [0, 0, -s * .4]); M.add(spike(.02, .07), '#fff', [s * .05, -.07, .25], [Math.PI, 0, 0]); }); const w = s => { const W = new Mold(); [0, 1, 2].forEach(i => W.add(spike(.15, .62 - i * .1, 0, 8, .16), i ? shade2(a, -.15) : a, [0, .06 - i * .05, -.02], [0, 0, -s * (1.15 + i * .42)])); W.add(cap(.025, .5), b, [s * .28, .12, 0], [0, 0, -s * 1.2], 1, 1.3); return W; }; return { body: M, wL: [w(1), [.18, 0, 0]], wR: [w(-1), [-.18, 0, 0]] }; },
  crab(a, b) { const M = new Mold().add(sph(18), a, [0, .27, 0], [0, 0, 0], [.46, .23, .36]).add(sph(16), shade2(a, .3), [0, .2, .03], [0, 0, 0], [.42, .15, .35]); [[0, .44, -.05, .36, 0], [-.24, .4, -.1, .27, .5], [.24, .4, -.1, .27, -.5]].forEach(([x, y, z, h, r]) => M.add(new T3.ConeGeometry(.1, h, 5), b, [x, y + h * .3, z], [-.25, 0, r], 1, 1.25)); [-1, 1].forEach(s => { M.add(cyl(.03, .03, .16), a, [s * .13, .48, .22]); M.add(sph(10), '#fff', [s * .13, .57, .23], [0, 0, 0], .075); M.add(sph(8), INK, [s * .13, .57, .285], [0, 0, 0], .042); for (let i = 0; i < 3; i++) M.add(cap(.035, .26), shade2(a, -.2), [s * (.42 + i * .02), .12, .15 - i * .18], [0, 0, s * .8]); }); const c = s => new Mold().add(cap(.06, .14), a, [s * .1, 0, .05], [0, 0, s * 1.2]).add(sph(12), a, [s * .22, .04, .16], [0, 0, 0], [.16, .13, .18]).add(spike(.09, .27, .06), b, [s * .17, .08, .26], [1.3, 0, 0], 1).add(spike(.07, .22, -.04), b, [s * .27, .0, .27], [1.6, 0, 0], 1); return { body: M, wL: [c(1), [.38, .25, .12]], wR: [c(-1), [-.38, .25, .12]] }; },
  snail(a, b) { const M = new Mold().add(cap(.15, .5), shade2(b, .3), [0, .13, .05], [Math.PI / 2, 0, 0], [1.2, 1, .8]).add(sph(12), shade2(b, .3), [0, .32, .36], [0, 0, 0], [.17, .2, .16]); for (let i = 0; i < 26; i++) { const t = i / 26, an = t * 11, r = .3 * (1 - t * .85); M.add(sph(10), i % 3 ? a : shade2(a, -.15), [(i % 2 ? 1 : -1) * .015, .43 + Math.sin(an) * r, -.1 + Math.cos(an) * r], [0, 0, 0], [.2 * (1 - t * .3), .15 * (1 - t * .5), .15 * (1 - t * .5)]); } M.add(sph(16), a, [0, .42, -.1], [0, 0, 0], [.17, .34, .34]); eyes(M, .07, .34, .5, .05); [-1, 1].forEach(s => { M.add(cap(.02, .16), b, [s * .08, .54, .38], [.2, 0, -s * .3]); M.add(sph(8), '#ffd23f', [s * .115, .65, .4], [0, 0, 0], .045, 1.3); }); return { body: M }; },
  boar(a, b) { const M = new Mold().add(sph(18), a, [0, .4, -.05], [0, 0, 0], [.31, .3, .45]).add(sph(14), shade2(a, .12), [0, .37, .36], [0, 0, 0], [.23, .22, .22]).add(cyl(.1, .12, .12), shade2(a, .4), [0, .32, .56], [Math.PI / 2, 0, 0]); eyes(M, .12, .46, .5, .05); [-1, 1].forEach(s => { M.add(spike(.05, .24, .1), '#fff6dc', [s * .14, .27, .5], [.5, 0, -s * .5]); M.add(spike(.08, .17), a, [s * .17, .53, .28], [0, 0, -s * .6]); M.add(sph(6), INK, [s * .04, .32, .625], [0, 0, 0], .02); }); for (let i = 0; i < 6; i++) M.add(spike(.09, .3 - Math.abs(i - 2) * .03, -.08), b, [0, .62 - i * .02, .25 - i * .13], [-.5, 0, 0], 1, 1.1); const lg = () => new Mold().add(cap(.08, .12), shade2(a, -.2), [0, -.1, 0]).add(cyl(.08, .085, .07), INK, [0, -.2, 0]); return { body: M, l1: [lg(), [.17, .24, .22]], l2: [lg(), [-.17, .24, .22]], l3: [lg(), [.17, .24, -.27]], l4: [lg(), [-.17, .24, -.27]] }; },
  wolf(a, b) { const M = new Mold().add(cap(.2, .4), a, [0, .5, -.08], [Math.PI / 2, 0, 0], [1, 1, 1.05]).add(sph(14), b, [0, .55, .16], [0, 0, 0], [.27, .28, .24]).add(sph(16), a, [0, .74, .36], [0, 0, 0], [.22, .2, .21]).add(cap(.085, .14), shade2(a, .3), [0, .68, .56], [Math.PI / 2, 0, 0]).add(sph(8), INK, [0, .72, .7], [0, 0, 0], .04); eyes(M, .1, .78, .53, .05, b); [-1, 1].forEach(s => M.add(spike(.08, .26), a, [s * .13, .87, .32], [-.1, 0, -s * .25])); for (let i = 0; i < 7; i++) M.add(spike(.1, .26, -.1), b, [(i % 2 ? .08 : -.08), .72 - i * .01, .16 - i * .09], [-.9, 0, 0]); M.add(spike(.14, .52, .15, 10), b, [0, .55, -.38], [-1.15, 0, 0]); const lg = () => new Mold().add(cap(.075, .24), a, [0, -.17, 0]).add(sph(8), b, [0, -.33, .04], [0, 0, 0], [.08, .06, .11]); return { body: M, l1: [lg(), [.13, .38, .2]], l2: [lg(), [-.13, .38, .2]], l3: [lg(), [.13, .38, -.28]], l4: [lg(), [-.13, .38, -.28]] }; },
  golem(a, b) { const M = new Mold().add(rock(4), a, [0, .55, 0], [0, 0, 0], [.42, .38, .34]).add(rock(9), shade2(a, .12), [0, .95, .06], [0, .5, 0], [.25, .21, .22]).add(box(.3, .05, .06, .02), b, [0, .95, .255], [0, 0, 0], 1, 2).add(sph(10), b, [0, .56, .3], [0, 0, 0], [.09, .09, .06], 2.2); [[.12, .74, .27, .7], [-.15, .4, .28, -.6], [.24, .45, .24, .3]].forEach(([x, y, z, r]) => M.add(cap(.018, .16), b, [x, y, z], [0, 0, r], 1, 1.8)); const arm = s => new Mold().add(rock(6), a, [0, 0, 0], [0, 0, 0], .19).add(cyl(.09, .1, .26, 7), shade2(a, -.2), [0, -.2, 0]).add(rock(5 + s), shade2(a, .08), [0, -.42, .02], [0, 0, 0], .19), lg = () => new Mold().add(rock(8), shade2(a, -.12), [0, -.1, 0], [0, 0, 0], [.16, .2, .18]); return { body: M, wL: [arm(1), [.47, .72, 0]], wR: [arm(2), [-.47, .72, 0]], l1: [lg(), [.18, .22, 0]], l2: [lg(), [-.18, .22, 0]] }; },
  drone(a, b) { const M = new Mold().add(sph(18), a, [0, 0, 0], [0, 0, 0], .28).add(tor(.29, .045), shade2(a, -.35), [0, 0, 0], [Math.PI / 2, 0, 0]).add(sph(16), INK, [0, 0, .13], [0, 0, 0], [.19, .19, .18]).add(sph(14), b, [0, 0, .24], [0, 0, 0], [.11, .11, .08], 2.6).add(sph(6), '#fff', [.04, .05, .31], [0, 0, 0], .025, 2).add(cyl(.015, .015, .2), shade2(a, -.3), [0, .34, 0]).add(sph(8), b, [0, .46, 0], [0, 0, 0], .04, 2.2); const w = s => new Mold().add(box(.26, .05, .16, .02), a, [s * .2, .03, -.02], [0, 0, s * .3]).add(tor(.13, .025), shade2(a, -.3), [s * .38, .1, -.02], [Math.PI / 2, 0, 0]).add(cyl(.11, .11, .01), b, [s * .38, .1, -.02], [0, 0, 0], 1, 1.2); return { body: M, wL: [w(1), [.2, 0, 0]], wR: [w(-1), [-.2, 0, 0]] }; },
  bot(a, b) { const M = new Mold().add(box(.5, .46, .36, .08), a, [0, .56, 0]).add(box(.42, .1, .04, .02), shade2(a, -.35), [0, .46, .18]).add(sph(10), b, [.12, .65, .18], [0, 0, 0], [.05, .05, .03], 2).add(box(.38, .28, .32, .08), shade2(a, .2), [0, .96, .02]).add(box(.3, .09, .05, .03), b, [0, .97, .18], [0, 0, 0], 1, 2.4).add(cyl(.015, .015, .16), INK, [.13, 1.16, 0]).add(sph(8), b, [.13, 1.26, 0], [0, 0, 0], .04, 2); [-1, 1].forEach(s => M.add(cyl(.05, .07, .16), shade2(a, -.35), [s * .13, .86, -.2], [.3, 0, 0])); const arm = () => new Mold().add(sph(12), b, [0, 0, 0], [0, 0, 0], .11).add(cap(.06, .18), shade2(a, -.25), [0, -.18, 0]).add(box(.17, .2, .2, .05), a, [0, -.38, .02]), lg = () => new Mold().add(cap(.07, .1), shade2(a, -.35), [0, -.08, 0]).add(box(.2, .12, .3, .04), a, [0, -.24, .04]); return { body: M, wL: [arm(), [.34, .7, 0]], wR: [arm(), [-.34, .7, 0]], l1: [lg(), [.14, .32, 0]], l2: [lg(), [-.14, .32, 0]] }; },
  wisp(a, b) { const M = new Mold().add(spike(.3, .95, -.2, 14), a, [0, .3, 0], [Math.PI, 0, 0], 1, 1.3).add(sph(18), a, [0, .12, 0], [0, 0, 0], [.32, .3, .3], 1.2).add(sph(14), INK, [0, .1, .13], [0, 0, 0], [.22, .19, .19]); [-1, 1].forEach(s => { M.add(sph(10), b, [s * .09, .12, .3], [0, 0, s * .4], [.05, .075, .03], 2.4); M.add(spike(.1, .34, -.12), a, [s * .2, .28, -.02], [-.2, 0, -s * .6], 1, 1.4); }); const w = s => new Mold().add(sph(10), a, [s * .1, -.05, .1], [0, 0, 0], [.1, .08, .1], 1.4).add(spike(.03, .1), b, [s * .12, -.05, .18], [1.4, 0, 0], 1, 1.4); return { body: M, wL: [w(1), [.36, 0, 0]], wR: [w(-1), [-.36, 0, 0]] }; },
};
function makeMob(kind, a, b) {
  const defs = memo('mob' + kind + a + b, () => { const d = MOB_G[kind](a, b), o = {}; for (const k in d) o[k] = Array.isArray(d[k]) ? [d[k][0].merge(), d[k][1]] : [d[k].merge(), [0, 0, 0]]; return o; });
  const mat = toonMat(shade2(b, .3)), root = new T3.Group(), body = new T3.Group(), J = {}; root.add(body);
  for (const k in defs) { const g = new T3.Group(); g.position.set(...defs[k][1]); g.add(skinMesh(defs[k][0], mat)); body.add(g); J[k] = g; }
  const O = { root, mat, J, dir: 1, yaw: 0, dispose() { mat.dispose(); root.parent?.remove(root); } }, off = Math.random() * 9;
  O.pose = (s, dt) => {
    const t = s.t + off, w = Math.sin(t * 9), hop = kind === 'slime' || kind === 'puff' || kind === 'shroom', a = s.atk < 1 ? Math.sin(s.atk * Math.PI) : 0; let y = 0, sx = 1, sy = 1;
    if (s.fly) y = Math.sin(t * 2.6) * .08;
    else if (hop && s.moving) { const h = Math.abs(Math.sin(t * 5)); y = h * .28; sy = .88 + h * .2; sx = 1.1 - h * .14; } else { sy = 1 + Math.sin(t * 2.6) * .03; sx = 1 - Math.sin(t * 2.6) * .02; }
    body.position.set(0, y, a * .35); body.scale.set(sx, sy, sx); body.rotation.x = a * .35 - (s.hurt > 0 ? .35 : 0); body.rotation.z = s.stun > 0 ? Math.sin(t * 14) * .1 : 0;
    const f = kind === 'bat' ? Math.sin(t * 16) * .75 : 0;
    if (J.tail) { if (kind === 'fish') J.tail.rotation.y = Math.sin(t * 9) * .55; else { const p = Math.sin(t * 3); J.body.scale.set(1 + p * .08, 1 - p * .1, 1 + p * .08); J.tail.scale.y = 1 + p * .18; J.tail.rotation.x = Math.sin(t * 2) * .15; } }
    if (J.wL) { if (kind === 'bat') { J.wL.rotation.z = f; J.wR.rotation.z = -f; } else if (kind === 'golem' || kind === 'bot') { const m = s.moving ? w * .5 : 0; J.wL.rotation.x = m - a * 2.2; J.wR.rotation.x = -m - a * 2.2; } else { J.wL.rotation.y = -a * .7 + Math.sin(t * 3) * .1; J.wR.rotation.y = a * .7 - Math.sin(t * 3) * .1; } }
    if (J.l1) { const m = s.moving ? w * .7 : 0; J.l1.rotation.x = m; J.l2.rotation.x = -m; if (J.l3) { J.l3.rotation.x = -m; J.l4.rotation.x = m; } }
    O.yaw += (O.dir * 1.0 - O.yaw) * (1 - Math.exp(-9 * dt)); root.rotation.y = O.yaw;
  };
  return O;
}

/* ---------- Rồng Mây ---------- */
function makeDragon() {
  const root = new T3.Group(), mat = toonMat('#fff3c0'), N = 110, c1 = '#1fae9a', c2 = '#ffd98a';
  mat.u.uRimK.value = 1.1;
  /* thân: một ống liền uốn theo đường bay, vảy và bụng vẽ bằng shader; bờm là dải gai chạy dọc sống lưng */
  const RN = 16, bp = new Float32Array((N + 1) * (RN + 1) * 3), bn = new Float32Array(bp.length), bu = [], bi = [], mp = new Float32Array(N * 2 * 9), mu = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= RN; j++) { bu.push(i / N, j / RN); if (i && j) { const a = i * (RN + 1) + j; bi.push(a, a - 1, a - RN - 1, a - 1, a - RN - 2, a - RN - 1); } }
  const bg = new T3.BufferGeometry(); bg.setAttribute('position', new T3.BufferAttribute(bp, 3)); bg.setAttribute('normal', new T3.BufferAttribute(bn, 3)); bg.setAttribute('uv', new T3.Float32BufferAttribute(bu, 2)); bg.setIndex(bi);
  const bm = new T3.ShaderMaterial({ side: T3.DoubleSide, vertexShader: 'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader: `varying vec2 u;varying vec3 n,v;void main(){vec3 N=normalize(n),V=normalize(v);if(dot(N,V)<0.)N=-N;float L=dot(N,normalize(vec3(-.45,.8,.55))),f=dot(N,V);
    float b=abs(u.y-.75)*2.;b=min(b,abs(u.y+.25)*2.);float belly=smoothstep(.36,.33,b);
    vec2 g=vec2(u.x*92.,u.y*16.);g.x+=mod(floor(g.y),2.)*.5;vec2 q=fract(g)-vec2(.0,.5);float r=length(q*vec2(1.,1.15));float sc=smoothstep(.62,.7,r)-smoothstep(.7,1.02,r)*.4;
    vec3 c=mix(vec3(.02,.36,.3),vec3(.05,.62,.46),step(.12,L));c=mix(c,vec3(.32,.88,.62),step(.68,L)*.8);c=mix(c,c*.52,sc*.7);
    float ln=smoothstep(.8,.95,fract(u.x*60.));vec3 w=mix(vec3(.78,.5,.2),vec3(1.,.84,.5),step(.0,L));w*=1.-ln*.38;c=mix(c,w,belly);c=mix(c,vec3(.85,.55,.12),smoothstep(.035,.015,abs(b-.36)));
    c+=vec3(.5,1.,.8)*pow(1.-f,2.5)*step(.35,L)*.35;c=mix(c,vec3(.01,.05,.07),smoothstep(.3,.17,f));gl_FragColor=vec4(c*.82,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
  const body = new T3.Mesh(bg, bm); body.frustumCulled = false; root.add(body);
  for (let i = 0; i < N * 2; i++) mu.push(0, 0, .5, 1, 1, 0); const mg = new T3.BufferGeometry(); mg.setAttribute('position', new T3.BufferAttribute(mp, 3)); mg.setAttribute('uv', new T3.Float32BufferAttribute(mu, 2));
  const mane = new T3.Mesh(mg, new T3.ShaderMaterial({ side: T3.DoubleSide, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){float e=min(u.x-u.y*.5,1.-u.y*.5-u.x);vec3 c=mix(vec3(.9,.2,.06),vec3(1.,.72,.16),step(.18,u.y));c=mix(c,vec3(1.,.94,.6),step(.62,u.y));c=mix(vec3(.2,.03,.02),c,smoothstep(.03,.07,e));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); mane.frustumCulled = false; root.add(mane);
  const ctr = Array.from({ length: N + 1 }, () => new V3()), T = new V3(), U = new V3(), B = new V3(), up = new V3(0, 1, 0), rad = i => { const u = i / N; return (i < 8 ? .5 + i * .025 : .7) * Math.max(.05, 1 - u ** 3 * .96); };
  const M = new Mold().add(sph(18), c1, [0, .1, 0], [0, 0, 0], [.75, .62, .8]).add(cap(.4, .7), c1, [0, -.05, .85], [Math.PI / 2, 0, 0], [1.1, 1, .7]).add(sph(12), shade2(c1, .2), [0, .14, 1.5], [0, 0, 0], [.42, .26, .3]).add(cap(.32, .6), c2, [0, -.42, .75], [Math.PI / 2 + .18, 0, 0], [1.05, 1, .5]).add(cap(.24, .5), '#8a1f3a', [0, -.24, .85], [Math.PI / 2, 0, 0], [1.1, 1, .5]);
  [-1, 1].forEach(s => {
    M.add(sph(12), '#ffffff', [s * .42, .4, .5], [0, 0, 0], [.17, .19, .2], 1.2).add(sph(10), '#ff3c3c', [s * .47, .4, .63], [0, 0, 0], [.09, .11, .1], 2.6).add(cap(.07, .3), '#ff6a3c', [s * .4, .62, .52], [1.3, 0, -s * .5]);
    M.add(spike(.13, 1.5, -.5, 9), '#fff0c0', [s * .33, .55, -.1], [-.75, 0, -s * .35], 1, 1.15).add(spike(.08, .55, -.1, 8), '#fff0c0', [s * .5, 1.1, -.65], [-.1, 0, -s * .8], 1, 1.15);
    for (let i = 0; i < 6; i++) M.add(spike(.2, 1.1 - i * .08, -.4, 8, .5), i % 2 ? '#ff6a3c' : '#ffb03c', [s * (.45 + (i % 2) * .1), .4 - i * .2, -.35], [-1.35, 0, -s * (.35 + i * .13)], 1, 1.15);
    M.add(sph(8), c2, [s * .19, .3, 1.68], [0, 0, 0], .12); for (let i = 0; i < 4; i++) M.add(spike(.05, .2), '#fff', [s * .3, -.12, .8 + i * .2], [Math.PI, 0, 0]);
  });
  const head = skinMesh(M.merge(), mat); root.add(head); head.scale.setScalar(1.6);
  const wh = [-1, 1].map(s => { const pts = Array.from({ length: 12 }, () => new V3()), l = new T3.Mesh(new T3.BufferGeometry(), new T3.MeshBasicMaterial({ color: col('#ffe9a0', 1.6) })); root.add(l); return { l, s, pts }; });
  const path = (u, t) => { const a = u * 7.5 - t * .55, r = 7.5 + Math.sin(u * 5 + t * .3) * 1.8; return new V3(Math.cos(a) * r, 5.5 - u * 9 + Math.sin(a * 1.7) * .9 + Math.sin(t * .8 - u * 6) * .5, Math.sin(a) * r * .55); };
  // Giữ lưới râu, chỉ cập nhật đỉnh khi rồng di chuyển.
  const center = new V3(), normal = new V3();
  function updateWhisker(w) {
    if (!w.curve) {
      w.curve = new T3.CatmullRomCurve3(w.pts);
      w.l.geometry.dispose();
      w.l.geometry = new T3.TubeGeometry(w.curve, 22, .05, 5);
      return;
    }
    w.curve.updateArcLengths();
    const frame = w.curve.computeFrenetFrames(22, false);
    const geo = w.l.geometry, { position, normal: normals } = geo.attributes;
    for (let i = 0; i <= 22; i++) {
      w.curve.getPointAt(i / 22, center);
      for (let j = 0; j <= 5; j++) {
        const a = j / 5 * Math.PI * 2, k = i * 6 + j;
        normal.copy(frame.normals[i]).multiplyScalar(-Math.cos(a))
          .addScaledVector(frame.binormals[i], Math.sin(a)).normalize();
        normals.setXYZ(k, normal.x, normal.y, normal.z);
        position.setXYZ(k, center.x + .05 * normal.x, center.y + .05 * normal.y, center.z + .05 * normal.z);
      }
    }
    position.needsUpdate = normals.needsUpdate = true;
    geo.boundingSphere = null;
  }
  let disposed = false;
  const hp = new V3(), hl = new V3();
  return {
    root, mat, tick(t) {
      const h = new V3(Math.sin(t * .5) * 1.2, 3.8 + Math.sin(t * .8) * .35, 4.2);
      for (let i = 0; i <= N; i++) { const u = i / N, p = ctr[i].copy(path(u, t)), hk = N * .19; if (i < hk) { const k = 1 - i / hk, e = k * k * (3 - 2 * k); p.lerp(h, e); if (i) p.y -= Math.sin(i / hk * Math.PI) * .8; } }
      for (let i = 0; i <= N; i++) {
        T.copy(ctr[Math.max(0, i - 1)]).sub(ctr[Math.min(N, i + 1)]).normalize(); B.crossVectors(T, up).normalize(); U.crossVectors(B, T).normalize(); const r = rad(i), c = ctr[i];
        for (let j = 0; j <= RN; j++) { const a = j / RN * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), k = (i * (RN + 1) + j) * 3; for (let d = 0; d < 3; d++) { const q = d === 0 ? 'x' : d === 1 ? 'y' : 'z', n = B[q] * x + U[q] * y; bn[k + d] = n; bp[k + d] = c[q] + n * r; } }
        if (i < N) for (let m = 0; m < 2; m++) { const k = (i * 2 + m) * 9, n = ctr[i + 1], f = m * .5, hgt = r * (.95 + .22 * Math.sin(t * 5 - i * .6)) * (m ? .8 : 1), bx = c.x + (n.x - c.x) * f, by = c.y + (n.y - c.y) * f, bz = c.z + (n.z - c.z) * f, w = .34 * Math.min(1, r * 1.4), o = r * .9; mp.set([bx + U.x * o + T.x * w, by + U.y * o + T.y * w, bz + U.z * o + T.z * w, bx + U.x * (o + hgt) - T.x * hgt * 1.1, by + U.y * (o + hgt) - T.y * hgt * 1.1, bz + U.z * (o + hgt) - T.z * hgt * 1.1, bx + U.x * o - T.x * w, by + U.y * o - T.y * w, bz + U.z * o - T.z * w], k); }
      }
      bg.attributes.position.needsUpdate = bg.attributes.normal.needsUpdate = mg.attributes.position.needsUpdate = true;
      head.position.copy(h).add(hp.set(0, .15, .5)); head.rotation.set(.12 + Math.sin(t) * .05, Math.sin(t * .5) * .25, Math.sin(t * .7) * .05);
      for (const w of wh) { w.pts.forEach((p, i) => { const v = i / 11; p.set(h.x + w.s * (.5 + v * 2.6), h.y + .1 - v * v * 1.6 + Math.sin(t * 2.4 - v * 5) * .4 * v, h.z + 2.3 - v * 1.2); }); updateWhisker(w); }
    }, dispose() {
      if (disposed) return;
      disposed = true;
      root.removeFromParent();
      bg.dispose(); mg.dispose(); head.geometry.dispose();
      bm.dispose(); mane.material.dispose(); mat.dispose();
      for (const w of wh) { w.l.geometry.dispose(); w.l.material.dispose(); }
    },
  };
}

/* ---------- Vật phẩm (dùng cho đồ rơi và biểu tượng) ---------- */
function itemGeo(id, tier = 0, rar = 0) {
  return memo(`it${id},${tier},${rar}`, () => {
    const M = new Mold(), c = TIER_C[tier] || '#fff', d = shade2(c, -.4), g = RARE[rar][1], a = rar > 1 ? g : shade2(c, .4), gk = rar > 1 ? 1.5 : 1;
    if (id === 'ao') { M.add(lathe([[0, -.42], [.3, -.42], [.3, -.1], [.42, .25], [.3, .42], [.14, .44]], 16), c, [0, 0, 0], [0, 0, 0], [1, 1, .6]); [-1, 1].forEach(s => M.add(cap(.13, .22), c, [s * .46, .12, 0], [0, 0, s * .5]).add(sph(10), a, [s * .4, .33, 0], [0, 0, 0], [.18, .11, .18], gk)); M.add(tor(.29, .05), d, [0, -.34, 0], [Math.PI / 2, 0, 0], [1, .65, 1]).add(sph(10), a, [0, .1, .23], [0, 0, 0], [.1, .12, .05], gk + .3).add(cap(.035, .4), d, [.1, .1, .2], [0, 0, .5]); }
    if (id === 'quan') { [-1, 1].forEach(s => M.add(cyl(.2, .15, .72), c, [s * .17, -.12, 0], [0, 0, s * .12]).add(tor(.15, .035), a, [s * .215, -.46, 0], [Math.PI / 2, 0, 0], 1, gk).add(box(.17, .18, .08), d, [s * .2, -.18, .15])); M.add(cyl(.33, .35, .2), c, [0, .28, 0], [0, 0, 0], [1, 1, .65]).add(tor(.33, .05), a, [0, .37, 0], [Math.PI / 2, 0, 0], [1, .65, 1], gk); }
    if (id === 'gang') { M.add(cyl(.2, .28, .36), c, [0, -.3, 0]).add(sph(16), c, [0, .06, 0], [0, 0, 0], [.27, .27, .22]).add(tor(.21, .05), a, [0, -.14, 0], [Math.PI / 2, 0, 0], 1, gk); [-1.5, -.5, .5, 1.5].forEach(i => M.add(cap(.066, .12), c, [i * .13, .3, .03], [.2, 0, -i * .05]).add(sph(8), a, [i * .13, .17, .19], [0, 0, 0], .055, gk)); M.add(cap(.07, .14), c, [.3, .08, .08], [0, 0, -.7]); }
    if (id === 'giay') { [-1, 1].forEach(s => M.add(cyl(.15, .14, .42), c, [s * .22, .08, -.08]).add(sph(12), c, [s * .22, -.18, .08], [0, 0, 0], [.16, .14, .3]).add(box(.3, .06, .56, .02), d, [s * .22, -.31, .06]).add(tor(.15, .04), a, [s * .22, .28, -.08], [Math.PI / 2, 0, 0], 1, gk)); }
    if (id === 'bua') { M.add(tor(.36, .035, 22, 4.2), d, [0, .16, 0], [0, 0, -.52]).add(new T3.OctahedronGeometry(.3), c, [0, -.24, 0], [0, 0, 0], [.85, 1.1, .5], 1.3).add(tor(.29, .04), a, [0, -.24, 0], [0, 0, 0], 1, gk); }
    if (id === 'hat') { M.add(sph(14), '#7ddc4a', [0, 0, 0], [0, 0, .5], [.3, .38, .26], 1.15, '#d8ff8a').add(cap(.02, .5), '#3c9a3a', [.03, 0, .25], [0, 0, .6]).add(spike(.1, .34, .06, 8, .4), '#3fae4a', [-.2, .28, 0], [0, 0, .3]).add(spike(.1, .28, .06, 8, .4), '#3fae4a', [-.18, .3, 0], [0, 0, 1.2]); }
    if (id === 'da') { M.add(new T3.OctahedronGeometry(.36), '#5fb8ff', [0, .02, 0], [0, .4, .1], [.8, 1.2, .8], 1.3).add(new T3.OctahedronGeometry(.2), '#a8e0ff', [.27, -.18, .1], [0, .2, -.4], [.8, 1.2, .8], 1.4).add(new T3.OctahedronGeometry(.17), '#3a90e8', [-.26, -.2, .06], [0, 0, .4], [.8, 1.2, .8], 1.3); }
    if (id === 'no') { M.add(lathe([[0, -.42], [.26, -.4], [.3, -.15], [.13, .14], [.12, .3], [.16, .34]], 16), '#d8323c', [0, 0, 0], [0, 0, 0], 1, 1.1, '#ff8a3c').add(cyl(.1, .1, .14), '#8a5a34', [0, .39, 0]).add(tor(.14, .035), '#ffd23f', [0, .1, 0], [Math.PI / 2, 0, 0], 1, 1.2).add(sph(8), '#ffd23f', [0, -.18, .27], [0, 0, 0], [.1, .1, .03], 1.3); }
    if (id === 'tri') { M.add(lathe([[0, -.28], [.2, -.28], [.36, .02], [.38, .16]], 18), '#f6f3ff').add(cyl(.35, .33, .03), '#8fd14a', [0, .1, 0], [0, 0, 0], 1, 1.3).add(tor(.12, .035), '#f6f3ff', [.38, -.04, 0], [0, 0, 0]).add(tor(.3, .02), '#4a68d8', [0, -.06, 0], [Math.PI / 2, 0, 0], 1.08); [-.12, .1].forEach(x => M.add(spike(.04, .3, .05), '#ffffff', [x, .22, 0], [0, 0, x * 2], 1, 1.4)); }
    if (id === 'vang') { [[0, -.2, 0], [.16, -.12, .05], [-.12, -.04, 0], [.05, .06, .03]].forEach((p, i) => M.add(cyl(.27, .27, .08, 20), i % 2 ? '#ffc52e' : '#ffd95a', p, [.3, 0, .1 * i], 1, 1.15)); M.add(cyl(.13, .13, .09, 4), '#e09a1a', [.05, .065, .03], [.3, .4, .3]); }
    if (id === 'ngoc') { M.add(new T3.OctahedronGeometry(.4, 0), '#ff5aa0', [0, 0, 0], [0, .5, 0], [.9, 1, .7], 1.4).add(tor(.3, .03, 4), '#ffc0dc', [0, .02, 0], [Math.PI / 2, 0, .78], [1, .8, 1], 1.3); }
    if (id[0] === '*') { const n = +id[1]; M.add(sph(22), STAR_C[n - 1], [0, 0, 0], [0, 0, 0], .4, 1.15); starPts(n).forEach(([x, y]) => { for (let k = 0; k < 5; k++) { const an = k * TAU / 5; M.add(spike(.035, .085, 0, 5, .5), '#fffbe0', [x, y, Math.sqrt(Math.max(.02, .165 - x * x - y * y))], [0, 0, an], 1, 2); } }); }
    if (id === 'may') { [[0, 0, 0, .36, '#ffffff'], [.38, -.04, 0, .27, '#ffc0dc'], [-.38, -.04, 0, .27, '#a8e4ff'], [.2, .08, .16, .24, '#fff0a8'], [-.2, .06, .17, .24, '#c8ffd0'], [.62, -.08, .02, .17, '#d8c0ff'], [-.62, -.08, .02, .17, '#ffd8a8']].forEach(([x, y, z, r, c]) => M.add(sph(14), c, [x, y, z], [0, 0, 0], [r, r * .62, r])); }
    if (id === 'sen') { M.add(cyl(.72, .5, .15, 20), '#1f8a4c', [0, -.03, 0], [0, 0, 0], [1, 1, .7], 1, '#4fc26a').add(tor(.68, .035, 24), '#7fd46a', [0, .04, 0], [Math.PI / 2, 0, 0], [1, .7, 1]); for (let i = 0; i < 6; i++) M.add(spike(.1, .34, .05, 8, .5), '#ff7ab4', [-.6, .02, 0], [.6, i * 1.05, 0], 1, 1.1, '#fff0f8'); }
    if (id === 'kiem') { M.add(box(1.25, .045, .2, .02), '#dff4ff', [.15, 0, 0], [0, 0, 0], 1, 1.25).add(new T3.ConeGeometry(.1, .3, 4), '#dff4ff', [.92, 0, 0], [0, 0, -1.57], [1, 1, .25], 1.25).add(box(.1, .09, .46, .03), '#ffd23f', [-.5, 0, 0], [0, 0, 0], 1, 1.3).add(cyl(.045, .045, .34, 8), '#8a2f3a', [-.7, 0, 0], [0, 0, 1.57]).add(sph(10), '#5fe0ff', [-.5, .05, 0], [0, 0, 0], .07, 2.2).add(sph(10), '#ffd23f', [-.9, 0, 0], [0, 0, 0], .07); }
    if (id === 'skin') M.add(lathe([[0, -.42], [.34, -.42], [.3, 0], [.4, .25], [.3, .42], [.14, .44]], 16), '#ff5aa0', [0, 0, 0], [0, 0, 0], [1, 1, .6]).add(sph(10), '#ffd23f', [0, .1, .25], [0, 0, 0], [.12, .12, .05], 1.6);
    return M.merge();
  });
}
const STAR_C = ['#ff5a5a', '#ff9a3c', '#ffd23f', '#5fd86a', '#4fc8f0', '#5a78f0', '#c060f0'];
const starPts = n => n === 1 ? [[0, 0]] : n === 2 ? [[-.1, .08], [.1, -.08]] : Array.from({ length: n }, (_, i) => n > 5 && !i ? [0, 0] : [Math.cos(i * TAU / (n > 5 ? n - 1 : n) + 1.57) * .19, Math.sin(i * TAU / (n > 5 ? n - 1 : n) + 1.57) * .19]);

/* ---------- Chụp mô hình thành ảnh ---------- */
let RI; const icCache = {};
function snap(obj, key, w = 128, h = w, camZ = 3, fov = 26, y = 0) {
  if (key && icCache[key]) return icCache[key];
  if (!RI) { RI = new T3.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); RI.toneMapping = T3.NeutralToneMapping; RI.toneMappingExposure = 1.0; }
  RI.setSize(w, h, false); const sc = new T3.Scene(), c = new T3.PerspectiveCamera(fov, w / h, .1, 50), l = new T3.DirectionalLight('#fff', 2.1); l.position.set(-2, 3, 4); sc.add(l, new T3.HemisphereLight('#dfe8ff', '#7a5a90', 1.35), obj); c.position.set(0, y + .12, camZ); c.lookAt(0, y, 0);
  const lw = lineMat.uniforms.w.value; lineMat.uniforms.w.value = .02; RI.render(sc, c); lineMat.uniforms.w.value = lw; const u = RI.domElement.toDataURL(); if (key) icCache[key] = u; return u;
}
const icMat = toonMat('#ffffff');
function icon(id, tier = 0, rar = 0) { const k = `${id}|${tier}|${rar}`; if (icCache[k]) return icCache[k]; const m = skinMesh(itemGeo(id, tier, rar), icMat); if (MOUNTS[id]) m.rotation.set(.6, -.75, .12); else m.rotation.set(.15, -.45, 0); return snap(m, k, 112); }
let faceHD = 0;
function portrait(L, key, full) { const hd = faceHD && !full, k = 'p' + key + (full ? 'F' : hd ? 'H' : ''); if (icCache[k]) return icCache[k]; const h = makeHero(L); h.dir = 1; for (let i = 0; i < 30; i++) h.pose({ state: 'idle', t: 1, atk: 1, sp: 0, front: 1 }, .1); h.root.rotation.y = .42; const u = full ? snap(h.root, k, 300, 420, 5.2, 23, .95) : hd ? snap(h.root, k, 420, 420, 3.1, 24, 1.27) : snap(h.root, k, 160, 160, 3.1, 24, 1.27); h.dispose(); return u; }
