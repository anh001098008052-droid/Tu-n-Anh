/* QUÁI TINH ANH: ba bậc, mười ấn (mỗi hệ một ấn). Ấn quyết định cách đánh, màu hào quang và hệ khắc.
   Thêm ấn mới: thêm một dòng vào EAF, viết đòn chủ động vào EACT nếu có. */
const EAF = {
  kim: ['Kim Cương', 'Các viên vàng quanh người là khiên. Mỗi đòn đánh vỡ một viên, vỡ hết thì nó choáng.'],
  moc: ['Hồi Sinh', 'Ba giây không bị bạn đánh là nó tự hồi máu. Đánh dồn, đừng bỏ dở.'],
  thuy: ['Phân Thân', 'Còn nửa máu thì tách ra hai bản nhỏ.'],
  hoa: ['Bạo Viêm', 'Gục rồi vẫn nổ sau một giây. Lùi khỏi vòng đỏ.'],
  tho: ['Địa Chấn', 'Nhảy lên dậm đất. Bay lên là né được.'],
  loi: ['Lôi Đình', 'Gọi ba tia sét đuổi theo bước chân. Chạy liên tục.'],
  phong: ['Dịch Chuyển', 'Biến mất rồi hiện ra sau lưng bạn.'],
  bang: ['Hàn Băng', 'Gai băng chạy dọc mặt đất. Bay lên là né được.'],
  quang: ['Thủ Lĩnh', 'Gọi thêm quân, quái đứng gần đánh mạnh hơn 30%.'],
  am: ['Hút Hồn', 'Đánh trúng bạn là nó hồi máu. Né đòn để cắt nguồn.'],
};
/* bậc: tên, màu, cỡ, máu, tiềm năng, đòn, khiên, nhịp chiêu (giây), phẩm chất rơi thấp nhất, cơ hội rơi đồ Thần Thoại */
const ERK = [null,
  ['Tinh Anh', '#ffd23f', 1.5, 6, 9, 1.6, 7, 4.8, 1, .006],
  ['Đại Tinh Anh', '#e08bff', 1.85, 14, 24, 1.85, 10, 3.9, 3, .04],
  ['Bá Chủ', '#ff6a5a', 2.35, 40, 70, 2.1, 14, 3.1, 4, .2],
];
const eliteP = () => P.q < 3 ? 0 : night > .5 ? .2 : .12;
wild = function (id, x, t) { return Math.random() < eliteP() ? mkElite(id, x, t, P.q >= 10 && Math.random() < .22 ? 2 : 1) : spawnMob(id, x, t); };
function mkElite(id, x, t, rk = 1, af) {
  const R = ERK[rk], f = spawnMob(id, x, t, { big: R[2], hp: R[3], hpx: R[4], elite: 1 }), K = Object.keys(EAF); f.rk = rk; f.dmg *= R[5]; f.n = R[0] + ' ' + f.n;
  f.af = af || Array.from({ length: rk }, () => K.splice(Math.random() * K.length | 0, 1)[0]); f.heE = f.af[0]; f.ec = rnd(1.2, 2.4); f.nh = 0; if (f.af.includes('kim')) f.sh = R[6];
  const u = f.m.mat.u; u.uRim.value.set(R[1]); u.uRimK.value = 1.5; const off = f.m.dispose.bind(f.m); f.m.dispose = () => { eOff(f); off(); }; return f;
}
const eHas = (f, k) => f.af?.includes(k);
function eOff(f) { if (f.aur) { f.aur.off(); f.aur = null; } if (!f.ea) return; f.ea.L.forEach(m => { scene.remove(m); m.material.dispose(); }); f.ea = null; }
/* phù ấn quay sau lưng, vương miện bậc, các viên khiên bay quanh */
const crownTex = rk => texOf('ecr' + rk, () => { const c = cvOf(128, 96), x = c.getContext('2d'), k = ERK[rk][1]; x.lineJoin = 'round'; x.shadowColor = k; x.shadowBlur = 12; const g = x.createLinearGradient(0, 14, 0, 84); g.addColorStop(0, '#fffbe6'); g.addColorStop(.45, k); g.addColorStop(1, '#5a2a10'); const p = new Path2D(rk === 1 ? 'M30 78L24 34L48 54L64 22L80 54L104 34L98 78Z' : rk === 2 ? 'M26 78L14 28L42 52L50 18L64 46L78 18L86 52L114 28L102 78Z' : 'M24 80L6 24L34 48L38 10L56 40L64 4L72 40L90 10L94 48L122 24L104 80Z'); x.lineWidth = 9; x.strokeStyle = '#1a0a1e'; x.stroke(p); x.shadowBlur = 0; x.fillStyle = g; x.fill(p); x.fillStyle = '#ffffffb0'; x.fillRect(32, 66, 64, 4); for (const X of rk === 1 ? [64] : rk === 2 ? [46, 82] : [40, 64, 88]) { x.beginPath(); x.arc(X, 60, 6, 0, TAU); x.fillStyle = '#ff4d7a'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = '#1a0a1e'; x.stroke(); } return c; });
function eArt(f, dt) {
  if (!f.ea) {
    const c = HE[f.af[0]].c, L = [], s = sxM('s_' + f.af[0], c, 118 * f.scale), cr = new T3.Mesh(gQuad, new T3.MeshBasicMaterial({ map: crownTex(f.rk), transparent: true, depthWrite: false, fog: false })); s.renderOrder = 0; cr.renderOrder = 6; cr.scale.set(.27 + f.rk * .07, (.27 + f.rk * .07) * .75, 1); scene.add(s, cr); L.push(s, cr);
    const G2 = []; for (let i = 0; i < (f.sh || 0); i++) { const m = new T3.Mesh(gQuad, addMat(starTex(), '#ffd45a')); m.scale.setScalar(.3); m.renderOrder = 6; scene.add(m); L.push(m); G2.push(m); } f.ea = { L, s, cr, g: G2, w: s.scale.x };
  }
  const e = f.ea, y = f.y + f.h * .5, g = f.grow || 0; e.s.position.set((f.x - f.dir * 6) * S, y * S, -.4); e.s.rotation.z += dt * .7; e.s.scale.setScalar(e.w * g * (1 + Math.sin(G.time * 3) * .03)); e.s.material.uniforms.a.value = .62; e.cr.position.set(f.x * S, (f.y + f.h + 52 + f.rk * 6 + Math.sin(G.time * 2.4) * 3) * S, .3);
  e.g.forEach((m, i) => { m.visible = i < f.sh; const w = G.time * 1.7 + i * TAU / Math.max(1, f.sh), r = f.r + 26; m.position.set((f.x + Math.cos(w) * r) * S, (y + Math.sin(w * 1) * 12) * S, Math.sin(w) * .6); });
}
/* đòn chủ động của từng ấn. Đòn nào cũng có vòng báo trước ít nhất nửa giây */
const eHurt = (f, x, r, h, k, big) => { if (!P1.dead && Math.abs(P1.x - x) < r && P1.y - gnd(P1.x) < h) hitMe(f.dmg * k, Math.sign(P1.x - x) || 1, big ? { big: 1 } : {}); if (pet && !pet.dead && Math.abs(pet.x - x) < r * .8) hitPet(f.dmg * k * .5); };
const EACT = {
  tho(f) { const tx = clamp(P1.x, 110, W.map.w - 110); warn(tx, gnd(tx), 130, .85); f.hop = { t: 0, x: f.x, tx }; sfx('jump'); },
  loi(f) { for (let i = 0; i < 2 + f.rk; i++) after(i * .42, () => { if (f.dead) return; const x = clamp(P1.x + P1.vx * .22, 40, W.map.w - 40), g = gnd(x); warn(x, g, 58, .6); after(.6, () => { if (f.dead) return; E.zap(x + rnd(-40, 40), g + 520, x, g, '#d8c0ff', 9, .28); E.flash(x, g + 16, '#c9a6ff', 80, .22); E.crack(x, '#b48cff', 60, .7); sfx('shot'); shake(.12); eHurt(f, x, 54, 300, .85); }); }); },
  phong(f) { E.flash(f.x, f.y + f.h / 2, '#a8ffe0', 80, .3); f.m.root.visible = false; if (f.ea) f.ea.L.forEach(m => m.visible = false); f.gone = .42; f.stun = Math.max(f.stun, .42); const x = clamp(P1.x - (P1.dir || 1) * (f.r + 40), 100, W.map.w - 100); warn(x, gnd(x), 74, .55); after(.42, () => { if (f.dead) return; f.x = x; f.gone = 0; f.m.root.visible = true; if (f.ea) f.ea.L.forEach(m => m.visible = true); f.dir = Math.sign(P1.x - x) || 1; f.cd = .5; E.flash(x, gnd(x) + f.h / 2, '#a8ffe0', 100, .3); E.slash(x + f.dir * f.r, gnd(x) + f.h / 2, f.dir, '#a8ffe0', f.r * 2.4); after(.12, () => !f.dead && eHurt(f, x + f.dir * 30, 86, 90, 1)); }); },
  bang(f) { const d = Math.sign(P1.x - f.x) || 1, x = f.x; f.dir = d; for (let i = 0; i < 3; i++) warn(x + d * (70 + i * 90), gnd(x + d * (70 + i * 90)), 46, .65); after(.65, () => { if (f.dead) return; E.spikes(x, gnd(x), d, '#a8ecff', 9, '#4f9fe0'); sfx('boom'); shake(.18); for (let i = 0; i < 3; i++) after(i * .09, () => { const X = x + d * (70 + i * 90); eHurt(f, X, 48, 56, .95); }); }); },
  quang(f) { const n = foes.filter(q => q.mom === f && !q.dead).length; E.circle(f.x, gnd(f.x) + 3, '#fff0a8', 150, 1, { flat: 1 }); E.wave(f.x, f.y + f.h / 2, '#ffe98a', 220, .6); sfx('level'); for (const q of foes) if (q !== f && !q.boss && !q.dead && !q.led && Math.abs(q.x - f.x) < 280) { q.led = 1; q.dmg *= 1.3; q.aggro = 6; E.flash(q.x, q.y + q.h, '#ffe98a', 50, .3); q.m.mat.u.uRim.value.set('#ffe98a'); q.m.mat.u.uRimK.value = 1; } if (n < 2) for (const d of [-1, 1].slice(n)) { const x = clamp(f.x + d * 90, 100, W.map.w - 100), q = spawnMob(f.id, x, f.tier, { big: .92, noRe: 1, mom: f, led: 1 }); q.aggro = 8; } },
};
function eStep(f, dt) {
  f.nh += dt; if (onCam(f)) eArt(f, dt); else if (f.ea) eOff(f);
  if (f.hop) { const h = f.hop; h.t += dt; const k = Math.min(1, h.t / .85); f.x = lerp(h.x, h.tx, k); f.y = gnd(f.x) + Math.sin(k * Math.PI) * 170; f.m.root.position.set(f.x * S, f.y * S, 0); if (k >= 1) { f.hop = null; E.boom(f.x, f.y + 8, '#e0b070', 130); E.crack(f.x, '#ffca7a', 130, 1.1); E.debris(f.x, 12, 110); E.wave(f.x, f.y + 6, '#ffca7a', 190, .5, 1); sfx('boom'); shake(.35); eHurt(f, f.x, 128, 40, 1.25, 1); } }
  if (eHas(f, 'moc') && f.nh > 3 && f.hp < f.max) { f.hp = Math.min(f.max, f.hp + f.max * .03 * dt); if (Math.random() < dt * 12) part(f.x + rnd(-f.r, f.r), f.y + rnd(0, f.h), { vy: 1.6, life: .7, size: .15, c: '#8dff9a', k: 2 }); }
  const see = f.aggro > 0 || Math.abs(P1.x - f.x) < 330; if (!see || P1.dead || UI.modal || f.stun > 0 || f.hop || demo.on) return;
  if (!f.met) { f.met = 1; const k = f.af.find(q => !P.ea[q]); if (f.rk > 1) { sfx('roar'); shake(.2); } if (k) { P.ea[k] = 1; toast(`Ấn ${EAF[k][0]}: ${EAF[k][1]}`, 'r4'); } }
  if ((f.ec -= dt) > 0) return; const L = f.af.filter(k => EACT[k]); f.ec = ERK[f.rk][7] * rnd(.9, 1.15); if (!L.length) return; f.ei = (f.ei || 0) + 1; f.atk = 0; f.aggro = Math.max(f.aggro, 4); EACT[L[f.ei % L.length]](f);
}
const upMobE = upMob; upMob = function (f, dt) { upMobE(f, dt); if (f.elite && f.af && !f.dead) eStep(f, dt); };
const hitFoeE = hitFoe; hitFoe = function (f, d, o = {}) {
  if (!f.af || f.dead) return hitFoeE(f, d, o); if (!o.pet) f.nh = 0; if (f.gone > 0) return;
  if (f.sh > 0 && !ADM.one) { f.sh--; E.ring(f.x, f.y + f.h / 2, '#ffe98a', f.r + 34, .22); hitFoeE(f, d * .2, o); if (!f.dead && f.sh <= 0) { f.stun = Math.max(f.stun, 3); E.wave(f.x, f.y + f.h / 2, '#ffe98a', 170, .5); burst(f.x, f.y + f.h / 2, '#ffd45a', 26, 9); sfx('brk'); shake(.3); say(f.x, f.y + f.h + 34, 'Vỡ khiên!', '#ffe98a', 1); } return; }
  hitFoeE(f, d, o); if (!f.dead && !f.dup && eHas(f, 'thuy') && f.hp < f.max * .5) { f.dup = 1; E.wave(f.x, f.y + f.h / 2, '#8fd8ff', 150, .5); say(f.x, f.y + f.h + 34, 'Phân thân!', '#8fd8ff', 1); for (const d of [-1, 1]) { const q = spawnMob(f.id, clamp(f.x + d * 80, 100, W.map.w - 100), f.tier, { big: 1.1, hp: 1.6, hpx: 2, noRe: 1, mom: f }); q.aggro = 8; q.dmg *= 1.2; q.heE = 'thuy'; } }
};
/* Hút Hồn: con đứng sát vừa ra đòn trúng thì hồi máu */
const hitMeE = hitMe; hitMe = function (d, dir, o) { const h = P1.hp; hitMeE(d, dir, o); if (P1.hp >= h) return; const f = foes.find(q => q.af && !q.dead && eHas(q, 'am') && Math.abs(q.x - P1.x) < 170 && q.hp < q.max); if (!f) return; f.hp = Math.min(f.max, f.hp + f.max * .1); E.zap(P1.x, P1.y + 40, f.x, f.y + f.h / 2, '#c04cff', 6, .3); say(f.x, f.y + f.h + 26, 'Hút hồn', '#d98bff'); };
const killFoeE = killFoe; killFoe = function (f) {
  if (f.dead || !f.af) return killFoeE(f); const { x, y, h, tier, rk, dmg } = f, R = ERK[rk], boom = eHas(f, 'hoa'); eOff(f); f.m.root.visible = true; killFoeE(f); const D = (k, d) => drop(x, y + h / 2, k, d);
  if (rk > 1) { D('gear', mkGear(pickSlot(), tier, R[8])); D('tinh', { v: rk * 2 - 1 }); D('ngoc', { v: rk * 2 }); D('da', { v: rk * 2 }); slowT = Math.max(slowT, .3); shake(.5); UI.banner('Hạ ' + R[0], R[1]); if (rk > 2) { D('star', { v: useStar() }); D('gear', mkGear(pickSlot(), tier, 3)); E.pillar(x, gnd(x), R[1], 60, 1.2); } }
  if (Math.random() < R[9] * Math.min(3, CFG.drop)) { D('gear', mkGear(pickSlot(), tier, MYR)); E.pillar(x, gnd(x), RARE[MYR][1], 40, 1.6); sfx('myth'); toast('Một món Thần Thoại vừa rơi ra!', 'r' + MYR); }
  if (boom) { const g = gnd(x); warn(x, g, 140, 1); after(1, () => { E.boom(x, g + 20, '#ff7a2a', 170); E.wave(x, g + 6, '#ffb060', 220, .5, 1); E.debris(x, 10, 120, '#5a3020'); sfx('boom'); shake(.4); if (!P1.dead && Math.abs(P1.x - x) < 136 && P1.y - g < 110) hitMe(dmg * 1.2, Math.sign(P1.x - x) || 1, { big: 1 }); }); }
};
/* mỗi khu săn có sẵn ít nhất một con; lâu lâu Bá Chủ ghé qua */
let lordT = 80; const enterMapE = enterMap; enterMap = function (id, from) { enterMapE(id, from); if (W.map.mobs && P.q >= 3 && !tower && !foes.some(f => f.af)) { const f = mkElite(pick(W.map.mobs), W.map.w * rnd(.45, .8), W.map.tier, P.q >= 10 && Math.random() < .3 ? 2 : 1); f.noRe = 1; } lordT = Math.max(lordT, 25); };
function lordStep(dt) {
  if (mode !== 'play' || !W.map.mobs || tower || arena || P.q < 8 || UI.modal || P1.dead || P1.boss || demo.on || (lordT -= dt) > 0) return; lordT = rnd(200, 290); if (foes.some(f => f.rk === 3 && !f.dead)) return;
  const d = P1.x < W.map.w * .5 ? 1 : -1, x = clamp(P1.x + d * rnd(520, 760), 200, W.map.w - 200), f = mkElite(pick(W.map.mobs), x, W.map.tier + .2, 3); f.noRe = 1; sfx('roar'); shake(.35); UI.banner('Bá Chủ xuất hiện', ERK[3][1]); toast(`${f.n} ở phía ${d > 0 ? 'bên phải' : 'bên trái'}. Hạ nó dễ rơi đồ Thần Thoại.`, 'r5'); if (P.pet) radio([['ni', pick(['Sư phụ, con kia to gấp đôi con bình thường. Con đứng sau sư phụ nhé.', 'Nó đội vương miện kìa. Ai bầu nó thế ạ?', 'Con đếm rồi, nó có ba cái ấn. Mình có hai người.'])]]);
}
