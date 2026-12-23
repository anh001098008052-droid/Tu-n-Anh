/* HIỆU ỨNG QUÁI: hệ nguyên tố, xuất hiện, báo trước đòn, đòn riêng theo hệ, trúng đòn, trạng thái (cháy, đóng băng, choáng), tan biến. Bọc quanh các hàm trong game.js, không đổi luật chơi cũ. */
const EL = { la: ['#a6f06a', '#ffe28a'], lua: ['#ff8a2c', '#ffd23f'], bang: ['#a8ecff', '#ffffff'], nuoc: ['#5fc8ff', '#d8f6ff'], doc: ['#c78aff', '#8dff9a'], set: ['#ffe45a', '#8fd0ff'], da: ['#e0b070', '#fff0c8'], toi: ['#b06aff', '#ff7ad8'] };
const MOBE = { oc: 'la', tho: 'la', nam: 'doc', doi: 'bang', cua: 'nuoc', ech: 'nuoc', ruoi: 'doc', bao: 'doc', reu: 'da', heo: 'da', than: 'lua', bo: 'lua', hoheo: 'lua', daH: 'lua', bocap: 'da', drone: 'set', linh: 'set', bot2: 'set', ca: 'nuoc', sua: 'set', cuaB: 'nuoc', caD: 'nuoc', sua2: 'set', maytho: 'bang', sao2: 'set', bongV: 'toi', soi: 'bang', bong: 'bang', hon: 'bang', daB: 'bang', hon2: 'toi', soi2: 'toi', daV: 'toi', mat: 'toi' };
const BOSE = { cuachua: 'nuoc', namvuong: 'doc', golem: 'lua', kenken: 'set', bangde: 'bang', hacdieu: 'toi', longvuong: 'nuoc', voanh: 'toi', thosan: 'set' };
const elOf = f => EL[f.el || (f.el = (f.boss ? BOSE : MOBE)[f.id] || 'da')], onCam = f => Math.abs(f.x - camS.x) < 620;
/* hạt đặc trưng của từng hệ */
function elBit(e, x, y, n = 1, k = 1) {
  const [a, b] = EL[e]; for (let i = 0; i < n; i++) { const c = Math.random() < .6 ? a : b;
    if (e === 'lua') part(x + rnd(-16, 16) * k, y + rnd(-8, 14) * k, { vx: rnd(-.4, .4), vy: rnd(1.2, 3) * k, life: rnd(.4, .9), size: rnd(.08, .2) * k, c, k: 2.4, z: .2, sway: 1.5 });
    else if (e === 'bang') part(x + rnd(-20, 20) * k, y + rnd(0, 26) * k, { vx: rnd(-.6, .6), vy: rnd(-1.1, -.2), life: rnd(.7, 1.3), size: rnd(.07, .15) * k, c, k: 1.8, z: .2, sway: 1.8 });
    else if (e === 'nuoc') part(x + rnd(-18, 18) * k, y + rnd(-6, 14) * k, { vx: rnd(-.5, .5), vy: rnd(.6, 2) * k, life: rnd(.4, .8), size: rnd(.08, .17) * k, c, k: 1.5, z: .2 });
    else if (e === 'doc') part(x + rnd(-20, 20) * k, y + rnd(4, 26) * k, { vx: rnd(-.4, .4), vy: rnd(.2, .8), life: rnd(.8, 1.5), size: rnd(.1, .26) * k, c, k: 1.2, z: .2, sway: 1.4 });
    else if (e === 'set') spark(x + rnd(-18, 18) * k, y + rnd(-14, 18) * k, c, 1, 8 * k, { g: 0 });
    else if (e === 'toi') part(x + rnd(-18, 18) * k, y + rnd(-10, 18) * k, { vx: rnd(-1, 1), vy: rnd(.6, 1.6), life: rnd(.5, 1.1), size: rnd(.12, .3) * k, c, k: 1.1, z: -.2, sway: 2 });
    else if (e === 'la') part(x + rnd(-18, 18) * k, y + rnd(4, 26) * k, { vx: rnd(-.8, .8), vy: rnd(-.5, .8), life: rnd(.7, 1.2), size: rnd(.07, .15) * k, c, k: 1.5, z: .2, sway: 2 });
    else part(x + rnd(-18, 18) * k, y + rnd(-4, 6), { vx: rnd(-1.4, 1.4), vy: rnd(.5, 1.6) * k, g: 5, life: rnd(.4, .7), size: rnd(.1, .22) * k, c, k: .8, solid: .4, z: .2 }); }
}
/* cú nổ nhỏ theo hệ, dùng khi đòn chạm đất hoặc chạm người */
function elHit(e, x, y, r) {
  const [a, b] = EL[e], g = gnd(x); E.flash(x, y, a, r * .9, .2); E.wave(x, g + 4, a, r, .4, 1); elBit(e, x, y, 14, r / 60);
  if (e === 'lua') { E.wave(x, y, b, r * .8, .3); for (let i = 0; i < 6; i++) after(i * .12, () => elBit('lua', x + rnd(-r, r) * .5, g + 4, 2, 1.4)); }
  if (e === 'bang') { E.spikes(x - 16, g, 1, a, 2, '#bfeaff'); E.spikes(x + 16, g, -1, a, 2, '#bfeaff'); }
  if (e === 'set' || e === 'toi') { E.zap(x + rnd(-40, 40), y + 260, x, g + 6, e === 'set' ? '#ffffff' : a, 5, .22); E.zap(x + rnd(-30, 30), y + 260, x, g + 6, b, 8, .26); }
  if (e === 'nuoc') for (let i = 0; i < 12; i++) part(x + rnd(-r, r) * .4, g + 6, { vx: rnd(-3, 3), vy: rnd(3, 7), g: 14, life: .7, size: rnd(.1, .24), c: pick([a, b]), k: 1.4 });
  if (e === 'da' || e === 'la') { E.crack(x, a, r * .8, .8); E.debris(x, 4, r * .6, '#8a6a4a'); }
  if (e === 'doc') for (let i = 0; i < 5; i++) after(i * .14, () => elBit('doc', x + rnd(-r, r) * .5, g + 6, 3, 1.7));
}

/* xuất hiện: vòng phép và cột sáng nhỏ */
const spawnMob0 = spawnMob; spawnMob = function (id, x, t, o) { const f = spawnMob0(id, x, t, o), [a] = elOf(f); if (onCam(f)) { E.circle(x, gnd(x) + 3, a, 46, .7, { flat: 1 }); E.pillar(x, gnd(x), a, 14, .5, 150); elBit(f.el, x, f.y + 14, 8, 1.3); } return f; };
/* sao xoay trên đầu lúc choáng, khối băng, lửa cháy, hào quang Tinh Anh và boss giận */
const foeBase0 = foeBase; foeBase = function (f, dt) {
  const [a, b] = elOf(f), on = onCam(f), u = f.m.mat.u; if (!f.dead && on) {
    if (Math.random() < dt * (f.boss ? 9 : f.elite ? 7 : 1.6)) elBit(f.el, f.x, f.y + f.h * .35, 1, f.boss ? 2.2 : f.elite ? 1.4 : 1);
    if (f.burn > 0) { f.burn -= dt; if (Math.random() < dt * 22) elBit('lua', f.x, f.y + f.h * .3, 1, 1.2); if ((f.burnT -= dt) <= 0) { f.burnT = .5; const d = Math.max(1, Math.round(f.burnD)); f.hp -= d; say(f.x + rnd(-12, 12), f.y + f.h + 6, fmt(d), '#ffa04a'); if (f.hp <= 0) killFoe(f); } }
    if (f.stun > .25 && !f.star) { f.star = 1; const g = new T3.Group(), S3 = [0, 1, 2].map(() => { const q = quad(f.ice > 0 ? '#bfefff' : '#ffe45a', 7, 2.2); q.scale.setScalar(9 * S * (f.boss ? 1.8 : 1)); g.add(q); return q; }); fx(g, 9, (k, o) => { if (f.dead || f.stun <= 0) { f.star = 0; o.t = 99; return; } S3.forEach((q, i) => { const w = G.time * 5 + i * TAU / 3; q.position.set((f.x + Math.cos(w) * f.r * .9) * S, (f.y + f.h + 16 + Math.sin(w) * 4) * S, Math.sin(w) * .3 + .2); }); }); }
    if (f.ice > 0) { f.ice -= dt; if (u.uTint) u.uTint.value.setRGB(.62, .9, 1.35); if (f.ice <= 0 || f.stun <= 0) { f.ice = 0; if (u.uTint) u.uTint.value.setRGB(1, 1, 1); spark(f.x, f.y + f.h / 2, '#d8f6ff', 16, 12); for (let i = 0; i < 8; i++) part(f.x + rnd(-14, 14), f.y + rnd(4, f.h), { vx: rnd(-3, 3), vy: rnd(1, 5), g: 12, life: .6, size: rnd(.1, .24), c: '#d8f6ff', solid: .5 }); } }
    if (f.elite && !f.af && !f.aur) f.aur = E.aura(f, '#ffd23f'); if (f.boss && !f.rage && f.hp < f.max * .4) { f.rage = 1; f.aur?.off(); f.aur = E.aura(f, a); E.boom(f.x, f.y + f.h / 2, a, 170); E.wave(f.x, f.y + 6, b, 260, .7, 1); E.pillar(f.x, f.y, a, 50, .9); shake(.5); sfx('roar'); say(f.x, f.y + f.h + 40, 'Nổi giận!', '#ff8a5c', 1); u.uRim?.value.set(a); if (u.uRimK) u.uRimK.value = 1.6; }
    f.aur?.tick(); if (f.boss && Math.abs(f.vx) > 30 && f.y - gnd(f.x) < 6 && (f.stp = (f.stp || 0) - dt) <= 0) { f.stp = .42; E.dust(f.x - f.dir * f.r * .5, f.y, 4, 3); shake(.06); }
  } else if (f.aur && !on) { f.aur.off(); f.aur = null; if (f.boss) f.rage = 0; }
  return foeBase0(f, dt);
};
/* trúng đòn: hạt theo hệ, thêm cháy hoặc đóng băng tùy chiêu */
const hitFoe0 = hitFoe; hitFoe = function (f, d, o = {}) { if (f.dead) return; const h = f.hp; hitFoe0(f, d, o); if (onCam(f)) elBit(elOf(f) && f.el, f.x, f.y + f.h / 2, f.boss ? 4 : 2, 1.2); if (o.burn && !f.dead) { f.burn = 2.1; f.burnT = f.burnT > 0 ? f.burnT : .5; f.burnD = Math.max(1, d * .05); } };
/* tan biến: vỡ hạt theo hệ, linh khí bay về người chơi */
const killFoe0 = killFoe; killFoe = function (f) {
  if (f.dead) return; const [a, b] = elOf(f), x = f.x, y = f.y + f.h / 2; f.aur?.off(); f.aur = null; killFoe0(f); if (!onCam(f)) return; elBit(f.el, x, y, f.boss ? 40 : 14, f.boss ? 2.6 : 1.5); E.wave(x, y, a, f.r * 3.4, .35); E.ring(x, y, b, f.r * 2.4, .3); if (f.elite) { E.boom(x, y, '#ffd23f', 110); E.pillar(x, gnd(x), '#ffd23f', 30, .7); }
  const n = f.boss ? 9 : f.elite ? 5 : 2; for (let i = 0; i < n; i++) after(.12 + i * .05, () => { const m = ball(a, 5, 2.6), tr = trail(a, 6, 10), w = rnd(TAU), r = rnd(30, 70), cx = x + Math.cos(w) * r, cy = y + 40 + Math.sin(w) * r; fx(m, .55, (k, o) => { const q = k * k, X = lerp(lerp(x, cx, Math.min(1, k * 2)), P1.x, q), Y = lerp(lerp(y, cy, Math.min(1, k * 2)), P1.y + 38, q); m.position.set(X * S, Y * S, .3); tr.add(X, Y); if (k > .94 && !o.e) { o.e = 1; tr.end(.15); E.flash(P1.x, P1.y + 38, a, 24, .12); } }); });
};
/* đòn thường có vệt vuốt; cứ ba đòn thì tung một đòn theo hệ, có vòng báo trước để né */
const upMob0 = upMob; upMob = function (f, dt) {
  const c0 = f.cd, [a, b] = elOf(f), ranged = f.kind === 'drone' || f.kind === 'wisp'; f.nA ??= 1;
  if (!f.dead && f.stun <= 0 && f.cd <= dt && f.nA % 3 === 0 && (f.tier >= .8 || f.elite) && !P1.dead && !UI.modal && f.aggro > 0 && Math.abs(P1.x - f.x) < (ranged ? 260 : 150) && Math.abs(P1.y - f.y) < 170) {
    f.nA++; f.cd = 2.9; f.atk = 0; f.dir = Math.sign(P1.x - f.x) || 1; const x = clamp(P1.x, 40, W.map.w - 40), r = f.elite ? 96 : 70, g = gnd(x); warn(x, g, r, .7); E.circle(x, g + 3, a, r, .8, { flat: 1 }); say(f.x, f.y + f.h + 20, '!', a, 1); spark(f.x, f.y + f.h / 2, a, 14, 10, { inn: 1, r: 60, g: 0 }); E.zap(f.x, f.y + f.h / 2, x, g + 8, b, 3, .3);
    after(.7, () => { if (f.dead || f.stun > 0) return; f.atk = 0; elHit(f.el, x, g + 18, r); sfx('boom'); shake(.14); if (!P1.dead && Math.abs(P1.x - x) < r * .85 && P1.y - g < 74) hitMe(f.dmg * 1.15, Math.sign(P1.x - x) || 1); if (pet && !pet.dead && Math.abs(pet.x - x) < r * .7) hitPet(f.dmg * .7); });
  }
  upMob0(f, dt); if (f.dead || !(f.cd > c0 + .5) || f.cd > 2.5) return; f.nA++;
  if (ranged) { E.circle(f.x, f.y, a, 24, .35, { dir: f.dir, follow: f, dx: f.dir * 18, dy: f.h * .45 }); after(.2, () => !f.dead && E.flash(f.x + f.dir * 18, f.y + 12, a, 40, .16)); }
  else { if (f.r > 14) E.dust(f.x - f.dir * 12, f.y, 2, 2); after(.2, () => { if (f.dead || f.stun > 0) return; const x = f.x + f.dir * (f.r + 14), y = f.y + f.h * .5; E.slash(x, y, f.dir, a, f.r * 1.7); elBit(f.el, x, y, 4, 1.2); }); }
};
/* bạn trúng đòn: tia va chạm theo hướng */
const hitMe0 = hitMe; hitMe = function (d, dir = 0, o) { const h = P1.hp; hitMe0(d, dir, o); if (P1.hp < h) { spark(P1.x - dir * 10, P1.y + 38, '#ff9a8a', 10, 13, dir ? { a: dir > 0 ? 0 : Math.PI, w: .7 } : {}); E.flash(P1.x - dir * 12, P1.y + 40, '#ff8a7a', 46, .14); } };
