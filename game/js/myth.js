/* THẦN THOẠI KÍCH HOẠT. Mặc món phẩm chất Thần Thoại trở lên thì đánh trúng sẽ tích Thần Khí;
   đầy thì đồ tự kích hoạt. Càng nhiều món, càng mở nhiều quyền năng. Sửa số ở bảng MYB. */
const MYR = 5, MYB = { time: 8, need: 100, hit: 1.7, per: .08, gap: .13 };
const MYL = [
  [1, 'Thần Quang', 'Khi kích hoạt: tăng sát thương, hồi 15% HP và KI.'],
  [3, 'Thần Binh', 'Các món Thần Thoại bay quanh người và tự lao vào quái.'],
  [5, 'Thần Giáng', 'Thần tướng hiện ra sau lưng, giáng ba đòn khắp màn hình, tặng 4 giây khiên.'],
];
const myOn = () => P ? Object.keys(SLOTS).filter(k => P.eq[k]?.rar >= MYR) : [], myUp = n => .14 + Math.min(.26, n * .02);
const MY = { t: 0, n: 0, L: [], it: [], au: null, hit: 0, w: 1, c: '#ff5a6e', c2: '#ffd0a0', ep: 0 };
const myCol = L => { const r = Math.max(MYR, ...L.map(k => P.eq[k].rar)); return [RARE[r][1], RARE[r][3]]; };
const itemTex = g => texOf(`my${g.slot}${g.tier}${g.rar}${g.th || ''}`, () => g.th ? godCv(g.slot, g.th) : GA.cv(g.slot, g.tier, g.rar)), itemSpr = (g, r) => { const m = new T3.Mesh(gQuad, new T3.MeshBasicMaterial({ map: itemTex(g), transparent: true, depthWrite: false, fog: false, side: T3.DoubleSide })), h = new T3.Mesh(gQuad, addMat(starTex(), RARE[g.rar][1])); h.scale.setScalar(2.1); h.position.z = -.02; m.add(h); m.scale.setScalar(r * S); m.renderOrder = 7; h.renderOrder = 6; return m; };

/* thẻ chạy ngang màn hình: chân dung, tên đòn, các món đang kích hoạt */
const myD = document.createElement('div'); myD.id = 'myth'; myD.setAttribute('aria-hidden', 'true'); document.body.append(myD);
function myCard(h, s, L, c, d) { myD.innerHTML = `<div style="--c:${c};--e:${d}"><img class="f" src="${$('faceImg').src}" alt=""><section><b>${h}</b><p>${s}</p></section><ul>${L.slice(0, 8).map(k => `<li>${icG(P.eq[k])}</li>`).join('')}</ul></div>`; myD.className = ''; void myD.offsetWidth; myD.className = 'on'; }

function mythGo() {
  const c = P1, L = myOn(), n = L.length; if (!n || MY.t > 0 || c.dead) return false; const [a, b] = myCol(L); Object.assign(MY, { t: MYB.time, n, L, c: a, c2: b, ep: epoch, slam: n >= 5 }); P.my.g = 0; P.my.n = (P.my.n || 0) + 1;
  c.inv = Math.max(c.inv, 1); c.hp = Math.min(ST.hp, c.hp + ST.hp * .15); c.ki = Math.min(ST.ki, c.ki + ST.ki * .15); slowT = Math.max(slowT, .45); G.flash = .45; shake(.45); sfx('myth'); sfx('form');
  const u = MYL.filter(m => n >= m[0]).at(-1); myCard('Thần Thoại kích hoạt', `${u[1]}: ${n} món cộng hưởng, sát thương +${Math.round(myUp(n) * 100)}%`, L, a, b);
  E.ultimate(c, a); E.circle(c.x, gnd(c.x) + 3, b, 150, 1.5, { flat: 1 }); E.pillar(c.x, gnd(c.x), a, 52, 1.1); E.wave(c.x, c.y + 36, a, 260, .6); E.wave(c.x, c.y + 5, b, 330, .8, 1); E.debris(c.x, 10, 120); heSeal(c, P.he || HE0[P.race], 1.8);
  for (let i = 0; i < 34; i++) { const w = rnd(TAU), r = rnd(90, 210); part(c.x + Math.cos(w) * r, c.y + 40 + Math.sin(w) * r * .8, { vx: -Math.cos(w) * r * .06, vy: -Math.sin(w) * r * .05, life: .55, size: rnd(.1, .26), c: i % 3 ? a : '#fff3d0', k: 2.4 }); }
  MY.au = E.aura(c, a); if (n >= 1) MY.it = L.map((k, i) => { const m = itemSpr(P.eq[k], 17); scene.add(m); return { m, k, i, d: 0, cd: .9 + i * .32 }; });
  if (P.my.n === 1 && P.pet) after(1.6, () => radio([['ni', 'Sư phụ ơi! Đồ của sư phụ tự bay lên kìa!'], ['ni', 'Con không đụng vào đâu nhé. Con thề.']]));
  if (MY.slam) after(.55, mythGod); return true;
}
/* thần tướng: bóng khổng lồ mang đúng dáng nhân vật, giáng ba đòn */
function mythGod() {
  const c = P1, m = makeHero(curLook()), a = MY.c, d = c.dir || 1; if (c.dead || epoch !== MY.ep) { m.dispose(); return; } P1.shL = 5; P1.shC = a; P1.shield = Math.max(P1.shield, 4); scene.add(m.root); m.dir = d; m.root.scale.setScalar(3.1); const x0 = c.x - d * 40, u = m.mat.u, ep = epoch; let sw = 1; u.uRim?.value.set(a); if (u.uRimK) u.uRimK.value = 3; if (u.uTint) u.uTint.value.setRGB(1.25, .95, .9);
  const halo = sxM('s_' + (P.he || HE0[P.race]), a, 420), hs = halo.scale.x; halo.renderOrder = -1; const g = new T3.Group(); g.add(halo); sfx('roar');
  fx(g, 2.3, (k, f, dt) => { if (ep !== epoch) { f.t = 99; return; } const al = Math.min(1, k * 7) * Math.min(1, (1 - k) * 5), y = gnd(x0) + 6 + (1 - Math.min(1, k * 6)) * 60; m.root.position.set(x0 * S, y * S, -1.5); sw = Math.min(1, sw + dt * 3); m.pose({ state: 'idle', t: G.time, atk: sw, combo: 2, cast: sw < 1 ? null : 'up', sp: 0, vy: 0, on: 1, front: 0 }, dt); m.root.traverse(q => { const v = q.material?.uniforms?.a; if (v && typeof v.value === 'number' && q.material !== shMat) v.value = al * .8; }); halo.position.set(x0 * S, (y + 150) * S, -2.2); halo.rotation.z += dt * .5; halo.scale.setScalar(hs * (.7 + .3 * Math.min(1, k * 6))); halo.material.uniforms.a.value = al * .8; if (k > .97 && !f.end) { f.end = 1; m.dispose(); } }, { });
  after(2.6, () => { if (m.root.parent) m.dispose(); });
  for (let i = 0; i < 3; i++) after(.5 + i * .42, () => { sw = 0; const T = foes.filter(f => !f.dead && Math.abs(f.x - P1.x) < 560).sort((p, q) => (q.boss || 0) - (p.boss || 0) || Math.abs(p.x - P1.x) - Math.abs(q.x - P1.x)).slice(0, 9), X = T[0]?.x ?? P1.x + d * (120 + i * 90), g0 = gnd(X); E.slash(X, g0 + 70, i % 2 ? -d : d, a, 210); E.pillar(X, g0, a, 46, .6); E.boom(X, g0 + 30, MY.c2, 150); E.crack(X, a, 170, 1.3); E.wave(X, g0 + 6, a, 300, .55, 1); G.flash = Math.max(G.flash, .22); shake(.5); sfx('boom'); for (const f of T) { E.flash(f.x, f.y + f.h / 2, a, 70, .2); hitFoe(f, ST.dmg * 4.2, { pet: 1, my: 1, c: a, kb: 160 }); } });
}
function mythEnd(q) { if (!MY.it.length && !MY.au) return; for (const o of MY.it) { if (!q) burst(P1.x + Math.cos(o.w || 0) * 60, P1.y + 44, MY.c, 5, 5); scene.remove(o.m); o.m.traverse(m => m.material?.dispose()); } MY.it = []; MY.au?.off(); MY.au = null; MY.t = 0; if (!q) { E.wave(P1.x, P1.y + 36, MY.c, 150, .5); sfx('up'); } }
function mythStep(dt) {
  if (MY.t > 0 || MY.it.length) {
    if (mode !== 'play' || P1.dead) return mythEnd(1); MY.t -= dt; if (MY.t <= 0) return mythEnd(); MY.au?.tick(); const c = P1, N = MY.it.length, in1 = Math.min(1, (MYB.time - MY.t) * 1.8), out = Math.min(1, MY.t * 2);
    if (Math.random() < dt * 26) part(c.x + rnd(-24, 24), c.y + rnd(0, 20), { z: rnd(-.2, .3), vy: rnd(1.4, 3), life: .7, size: rnd(.08, .2), c: Math.random() < .5 ? MY.c : '#fff0c8', k: 2.2 }); if (Math.abs(c.vx) > 60 && Math.random() < dt * 9) E.ghost(c, MY.c, .3);
    for (const o of MY.it) { o.cd -= dt; if (o.go > 0) { o.go -= dt; o.m.visible = false; continue; } o.m.visible = true; o.w = G.time * 1.9 + o.i * TAU / N; const r = (62 + Math.min(26, N * 2)) * (.3 + .7 * in1), h = (1 - in1) * 260; o.m.position.set((c.x + Math.cos(o.w) * r) * S, (c.y + 46 + Math.sin(o.w) * 17 + h) * S, Math.sin(o.w) * -.55); o.m.material.opacity = out; o.m.scale.setScalar(17 * S * (1 - Math.sin(o.w) * .16)); o.m.rotation.z = Math.sin(G.time * 2 + o.i) * .14; if (MY.n >= 3 && o.cd <= 0) mythShot(o); }
  } else if (P.my.g >= MYB.need && mode === 'play' && !UI.modal && !P1.dead && !P1.cast && !tower?.pick && foes.some(f => !f.dead && Math.abs(f.x - P1.x) < 480)) mythGo();
  if ((MY.w -= dt) <= 0 && mode === 'play' && !UI.modal && !P1.dead && !P1.boss) { MY.w = .5; const L = myOn().map(k => P.eq[k]).filter(g => !P.my.s.includes(g.id)); if (L.length) { L.slice(3).forEach(g => P.my.s.push(g.id)); MY.w = 2.3; mythWake(L[0]); } }
  myHud();
}
/* một món lao vào quái gần nhất rồi bay về */
function mythShot(o) {
  const f = foes.filter(q => !q.dead && Math.abs(q.x - P1.x) < 420 && Math.abs(q.y - P1.y) < 260).sort((a, b) => Math.abs(a.x - P1.x) - Math.abs(b.x - P1.x))[o.i % 2 && foes.length > 1 ? 1 : 0] || foes.find(q => !q.dead && Math.abs(q.x - P1.x) < 420); o.cd = 1.9 + rnd(.5); if (!f) return;
  const g = P.eq[o.k]; if (!g) return; const m = itemSpr(g, 19), x0 = o.m.position.x / S, y0 = o.m.position.y / S, tr = trail(MY.c, 9, 12), cx = (x0 + f.x) / 2 + rnd(-50, 50), cy = Math.max(y0, f.y) + rnd(70, 130), ep = epoch; o.go = .62; sfx('swing');
  fx(m, .34, (k, z) => { const q = k * k * (3 - 2 * k), tx = f.x, ty = f.y + f.h / 2, X = (1 - q) ** 2 * x0 + 2 * q * (1 - q) * cx + q * q * tx, Y = (1 - q) ** 2 * y0 + 2 * q * (1 - q) * cy + q * q * ty; m.position.set(X * S, Y * S, .5); m.rotation.z = -k * 14 * Math.sign(f.x - x0 || 1); tr.add(X, Y); if (k > .9 && !z.h) { z.h = 1; tr.end(.18); if (f.dead || ep !== epoch) return; E.slash(tx, ty, Math.sign(tx - x0) || 1, MY.c, 78); E.flash(tx, ty, '#fff0d8', 56, .16); hitFoe(f, ST.dmg * .85, { pet: 1, my: 1, c: MY.c, kb: 60 }); } });
}
/* thức tỉnh: lần đầu mặc một món Thần Thoại */
function mythWake(g) {
  const c = P1, [a, b] = [RARE[g.rar][1], RARE[g.rar][3]], n = myOn().length, m = MYL.find(q => q[0] === n), ep = epoch, x0 = c.x; P.my.s.push(g.id); if (P.my.s.length > 60) P.my.s.shift(); c.inv = Math.max(c.inv, 1.6); sfx('rare'); myCard(`${RARE[g.rar][0]} thức tỉnh`, gearName(g) + (m ? `. Mở ${m[1]}` : ''), [g.slot], a, b); if (m) after(1.4, () => toast(`${m[1]}: ${m[2]}`, 'r5'));
  const s = itemSpr(g, 30); E.circle(x0, gnd(x0) + 3, a, 100, 1.6, { flat: 1 }); E.pillar(x0, gnd(x0), a, 30, 1.7);
  fx(s, 1.7, k => { if (ep !== epoch) { s.visible = false; return; } const up = 1 - (1 - Math.min(1, k * 2.4)) ** 3, dn = Math.max(0, k - .78) / .22, y = c.y + 40 + up * 92 - dn * dn * 88; s.position.set(c.x * S, y * S, .6); s.scale.setScalar(30 * S * (.4 + .6 * up) * (1 - dn * .6)); s.rotation.y = up * TAU * 2; s.material.opacity = 1; }); after(1.62, () => { if (ep !== epoch) return; G.flash = .25; shake(.25); E.wave(c.x, c.y + 40, a, 180, .5); burst(c.x, c.y + 40, a, 26, 8); sfx('myth'); });
}
/* tích Thần Khí khi đánh trúng, tăng sát thương khi đang kích hoạt */
const hitFoe7 = hitFoe; hitFoe = function (f, d, o = {}) { if (o.pet || o.raw || f.dead) return hitFoe7(f, d, o); if (MY.t > 0) d *= 1 + myUp(MY.n); hitFoe7(f, d, o); if (MY.t <= 0 && G.time > MY.hit) { const n = myOn().length; if (n) { MY.hit = G.time + MYB.gap; P.my.g = Math.min(MYB.need, P.my.g + MYB.hit * (1 + n * MYB.per)); } } };

/* vòng Thần Khí quanh ảnh đại diện */
const myR = document.createElement('span'); myR.id = 'mygR'; let myK = ''; $('me').prepend(myR);
function myHud() { const n = myOn().length, on = MY.t > 0, v = Math.round(on ? MY.t / MYB.time * 100 : P.my.g), k = n + '|' + v + on; if (k === myK) return; myK = k; myR.hidden = !n; if (!n) return; const [a] = myCol(myOn()); myR.style.setProperty('--v', v + '%'); myR.style.setProperty('--c', a); myR.className = on ? 'on' : v > 99 ? 'full' : ''; myR.textContent = on ? Math.ceil(MY.t) : ''; }
/* bảng trong túi đồ */
function mythBox() { const L = myOn(), n = L.length; return `<div class="mybx ${n ? 'on' : ''}"><h4>Thần Thoại kích hoạt <span>${n} món đang mặc</span></h4>${n ? '' : '<p>Mặc món phẩm chất Thần Thoại trở lên để mở. Săn Đại Tinh Anh, Bá Chủ, hoặc dung hợp 3 món Huyền Thoại cùng ô ở lò rèn.</p>'}<ul>${MYL.map(([k, a, b]) => `<li class="${n >= k ? 'ok' : ''}"><i>${k}</i><div><b>${a}</b>${b}</div></li>`).join('')}</ul>${n ? `<p>Đánh trúng để đầy vòng sáng quanh ảnh đại diện, đầy thì tự kích hoạt ${MYB.time} giây, sát thương +${Math.round(myUp(n) * 100)}%.</p>` : ''}</div>`; }
const update8 = update; update = function (dt) { update8(dt); mythStep(dt); lordStep(dt); };
const enterMap8 = enterMap; enterMap = function (id, from) { const t = MY.t; enterMap8(id, from); if (t > 0) { MY.ep = epoch; } };
const gm8 = gm; gm = function (k) { if (k === 'myth') { const t = UI.shopT(); for (const s of ['vk', 'ao', 'quan', 'gang', 'giay']) { const g = mkGear(s, Math.max(t, P.eq[s]?.tier || 0), MYR); P.bag.push(g); wear(g); } P.my.g = MYB.need - 12; recalc(); refreshModel(); save(); toast('Đã mặc 5 món Thần Thoại. Đóng bảng để xem.', 'good'); return UI.refresh(); } if (k === 'lord') { UI.close(); lordT = 0; if (!W.map.mobs) toast('Ra khu săn quái để gặp Bá Chủ.'); return; } return gm8(k); };
