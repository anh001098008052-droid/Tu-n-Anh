/* TÍNH CÁCH: tiếng hô đúng lúc, bước chân, câu nói, nét mặt theo tình thế, vòng biểu cảm, đòn tụ lực. */
for (const [k, v] of [['gi', 1], ['nc', 1]]) if (OPT[k] === undefined) OPT[k] = v;
/* ---------- Câu nói ---------- */
const BARK = {
  lam: { danh: ['Lên nào!', 'Để mình thử chiêu này xem sao.', 'Từ từ, mình đếm tới ba nhé. Ba!'], ha: ['Gọn gàng.', 'Ghi vào sổ, thêm một con.', 'Chiêu này dùng được đấy.'], yeu: ['Khoan, hơi đau rồi.', 'Phải ăn Hạt Linh thôi.', 'Chưa xong đâu nhé!'], boss: ['Thắng thật rồi! Có ai thấy không?', 'Chân mình còn run đây này.'], len: ['Thấy khác hẳn luôn!', 'Mình vừa mạnh lên thì phải.'], ranh: ['Đứng đây ngắm trời cũng thích.', 'Không biết ngôi sao kế tiếp ở đâu nhỉ.', 'Kính này của ông nội mình đấy.'], do: ['Ồ, món này xịn!', 'Hôm nay hên ghê.'], than: ['Ui da!'] },
  luc: { danh: ['Xin lỗi trước nhé.', 'Đứng yên thì đỡ đau hơn.', 'Thương dài lắm, coi chừng.'], ha: ['Ngủ ngon.', 'Rễ cây sẽ lo phần còn lại.', 'Xong. Khẽ thôi.'], yeu: ['Lá rụng hơi nhiều rồi.', 'Mình cần nghỉ một chút.', 'Bình tĩnh. Thở đều.'], boss: ['To xác mà thiếu kiên nhẫn.', 'Khu rừng thở phào rồi.'], len: ['Vừa nảy thêm một nhánh.', 'Lớn chậm mà chắc.'], ranh: ['Nghe thấy không? Cỏ đang nói chuyện.', 'Sừng mình sắp ra hoa rồi.', 'Đứng yên cũng là luyện tập.'], do: ['Quà của rừng à?', 'Cảm ơn nhé.'], than: ['Gãy cành mất!'] },
  xich: { danh: ['Tới đây!', 'Cho nếm mùi đại đao!', 'Một đứa thì ít quá!'], ha: ['Yếu xìu!', 'Đứa nào nữa?', 'Chưa kịp nóng người!'], yeu: ['Có chút xíu máu mà!', 'Đau thì mới tỉnh!', 'Giờ mới bực đây!'], boss: ['HA HA! Ai mạnh nhất nào?', 'Đánh xong đói quá!'], len: ['Nóng! Nóng cả người!', 'Mạnh nữa! Mạnh nữa!'], ranh: ['Chán. Có ai đánh nhau không?', 'Bụng kêu rồi đây.', 'Vác đao hoài mỏi vai ghê.'], do: ['Của ta!', 'Đồ ngon!'], than: ['Dám đánh ta à!'] },
};
let bkT = 0, bkL = '', bkE = null; const bkB = document.createElement('div'); bkB.id = 'bark'; bkB.setAttribute('aria-hidden', 'true'); document.body.append(bkB);
function bark(k, gap = 11, p = 1) { if (!OPT.nc || mode !== 'play' || UI.modal || !P1 || P1.dead || G.time < bkT || Math.random() > p) return 0; const L = BARK[P.race][k].filter(s => s !== bkL); bkL = L.length ? L[Math.random() * L.length | 0] : bkL; bkT = G.time + gap; bkE = G.time + 1.6 + bkL.length * .045; bkB.textContent = bkL; bkB.className = 'on ' + P.race; return 1; }
const _bv = new V3(); function barkPos() { if (!bkE) return; if (G.time > bkE || UI.modal || mode !== 'play' || !P1) { bkE = null; bkB.className = ''; return; } _bv.set(P1.x * S + P1.dir * .5, P1.y * S + 2.25, 0).project(cam); const w = bkB.offsetWidth / 2 + 8; bkB.style.transform = `translate(${clamp((_bv.x + 1) / 2 * innerWidth, w, innerWidth - w).toFixed(1)}px,${Math.max(70, (1 - _bv.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%,-100%)`; }

/* ---------- Đòn tụ lực ---------- giữ xuống + đánh trên mặt đất, thả ra để tung */
const CHG = { t1: .42, t2: 1.05 };
function chgStart() { const c = P1; if (c.chg != null || c.cast || c.dead || c.hurt > 0 || !c.on || c.cds[0] > .25 || P1.kd > 0) return false; c.chg = 0; c.chL = 0; c.cast = 'charge'; c.castT = .3; c.vx = 0; cry('tu'); return true; }
function chgStep(dt) {
  const c = P1; if (c.chg == null) return; if (c.dead || c.hurt > 0 || UI.modal || c.kd > 0) { c.chg = null; if (c.cast === 'charge') c.cast = null; return; } const sk = SKILLS[P.race][0], col1 = RACES[P.race].up.aura;
  c.chg += dt; c.cast = 'charge'; c.castT = .3; const L = c.chg > CHG.t2 ? 2 : c.chg > CHG.t1 ? 1 : 0; if (L > c.chL) { c.chL = L; sfx('tu' + L); E.ring(c.x, c.y + 6, L > 1 ? '#fff3c4' : col1, L > 1 ? 96 : 64, .35, 1); E.flash(c.x, c.y + 40, col1, 70 + L * 26, .22); if (L > 1) shake(.08); }
  if (Math.random() < dt * (24 + L * 26)) { const a = rnd(TAU), r = rnd(40, 90); part(c.x + Math.cos(a) * r, c.y + 38 + Math.sin(a) * r, { vx: -Math.cos(a) * r / 14, vy: -Math.sin(a) * r / 14, life: .38, size: .13 + L * .05, c: Math.random() < .4 ? '#ffffff' : L > 1 ? '#ffd86a' : col1, z: rnd(-.2, .4) }); }
  if (!keys.atk) chgGo();
}
function chgGo() {
  const c = P1, L = c.chL, sk = SKILLS[P.race][0], col1 = RACES[P.race].up.aura; c.chg = null; c.cast = null; c.castT = 0; c.combo = 5; if (!L) { c.cds[0] = 0; useSkill0(0); return; }
  c.combo = 6; c.atk = 0; c.cds[0] = .5; c.inv = Math.max(c.inv, .22); sfx('swing'); cry('big', P.race, .5); const pow = atkPow(0) * [0, 1.9, 3.6][L], d = c.dir, tx = clamp(c.x + d * (L > 1 ? 74 : 40), 30, W.map.w - 30); c.dash = { x: tx, y: Math.max(gnd(tx), c.y), t: .14 }; for (let k = 0; k < 3; k++) after(k * .035, () => E.ghost(c, col1, .3));
  after(.13, () => {
    if (c.dead) return; sfx('xa'); shake(.18 + L * .14); hitStop(.05 + L * .03); const X = c.x + d * 46, Y = c.y; E.flash(X, Y + 30, '#fff6d8', 90 + L * 40, .2); E.crack(X, sk.c, 60 + L * 34, .9); E.debris(X, 5 + L * 4, 60 + L * 30); E.wave(X, Y + 5, sk.c, 90 + L * 50, .42, 1);
    if (P.race === 'lam') { for (let i = 0; i < L; i++) after(i * .09, () => shoot({ x: c.x + d * 40, y: c.y + 40, vx: d * 760, vy: 0, r: 30, dmg: pow * .45, pierce: 5, life: .5, c: '#8fdcff', spiral: 1 })); E.slash(X, Y + 40, d, '#8fdcff', 90 + L * 20); }
    else if (P.race === 'luc') { for (let i = 0; i < 3 + L * 2; i++) after(i * .045, () => { const x = c.x + d * (40 + i * 40), g = gnd(x); E.pillar(x, g, '#7dffa0', 9, .4, 120); spark(x, g + 20, '#a6ec6a', 6, 9, { a: 1.57, w: .7 }); hitAround(x, g + 34, 46, pow * .3, { c: '#7dffa0', kb: 40, stun: L > 1 ? .7 : 0 }); }); }
    else { E.boom(X, Y + 24, '#ff7a2a', 90 + L * 40); for (let i = 0; i < L * 3; i++) after(i * .06, () => { const x = X + d * i * 34, g = gnd(x); E.pillar(x, g, '#ff8a3c', 12, .4, 90 + i * 14); }); }
    hitAround(X, Y + 30, 78 + L * 30, pow, { c: sk.c, dir: d, kb: 200 + L * 90, heavy: 1, stun: L > 1 ? .5 : 0 });
  });
}
/* ---------- Nối vào các việc có sẵn ---------- */
const useSkillA = useSkill; useSkill = function (i) {
  const c = P1; if (c?.chg != null) return false; if (i === 0 && !demo.on && !P.auto && keys.atk && (keys.down || stick.y < -.5) && c.on && !c.dead) { if (c.atk < .55) return false; return chgStart(); }
  const r = useSkillA(i); if (r && !demo.on) { c.fightT = G.time; if (c.idF == null || G.time - c.idF > 14) { bark('danh', 14, .5); } c.idF = G.time; if (i === 0) { const fin = c.combo % 3 === 0; if (fin) cry('big', P.race, .5); else if (Math.random() < .6) cry('atk'); } else cry(SKILLS[P.race][i].cd > 9 ? 'big' : 'atk', P.race, .6); } return r;
};
const hitMeA = hitMe; hitMe = function (d, dir, o) { const c = P1, h = c.hp; hitMeA(d, dir, o); if (c.hp >= h) return; if (c.dead) return cry('die', P.race, 2); const q = (h - c.hp) / ST.hp; if (q > .015) cry('hurt', P.race, .7); if (c.hp < ST.hp * .28) bark('yeu', 14); else if (q > .14) bark('than', 16, .6); };
const killFoeA = killFoe; killFoe = function (f) { const b = f.boss, e = f.elite; killFoeA(f); if (b) after(1.7, () => { if (P1.dead) return; bkT = 0; bark('boss', 16); cry(P.race === 'xich' ? 'cuoi' : 'vui', P.race, 1); emote('thang'); }); else bark('ha', 18, e ? 1 : .12); };
const pickupA = pickup; pickup = function (o) { pickupA(o); if (o.k === 'gear' && o.d.rar > 2) { bark('do', 20); P1.moodT = 1.6; } };
const dodgeA = dodge; dodge = function () { const c = P1, t = c.dodgeCd || 0; dodgeA(); if ((c.dodgeCd || 0) > t) cry('jump', P.race, .3); };
let onA = true, vyA = 0, lowT = 0; const updateA = update; update = function (dt) {
  updateA(dt); if (UI.pause || !P1?.m || !P) return; chgStep(dt); const c = P1, m = c.m;
  if (m.rig && !m.onStep) m.onStep = r => { if (c.on && !UI.modal) { stepS(r); /* bụi bật ra phía sau mỗi bước chạy */ if (r > .5) for (let i = 0; i < 3; i++) part(c.x - c.dir * rnd(4, 20), c.y + 4, { z: rnd(-.1, .5), vx: -c.dir * rnd(.6, 2.2), vy: rnd(.4, 1.5), life: rnd(.3, .55), size: rnd(.2, .42), c: '#fff1d6', k: .7, solid: .35, drag: 3 }); } }; if (c.on && !onA && vyA < -190) { sfx('land'); if (vyA < -420) E.dust(c.x, c.y, 6, 2); } if (!c.on && onA && c.vy > 200) cry('jump', P.race, .3); onA = c.on; vyA = c.vy;
  c.moodT = (c.moodT || 0) - dt; const fight = G.time - (c.fightT ?? -99) < 3.5; m.mood = c.moodT > 0 ? 3 : c.hp < ST.hp * .28 ? 4 : fight ? 0 : W.map.village && Math.floor(G.time / 5) % 3 === 0 ? 3 : 0;
  /* đứng lâu thì tự bày trò, lâu nữa thì ngồi */
  const still = c.on && Math.abs(c.vx) < 5 && c.atk >= 1 && !c.cast && !UI.modal && !c.dead && !fight && !P.auto && !(P.mount && !c.on); c.stT = still ? (c.stT || 0) + dt : 0; if (still && !m.emo) { if (c.stT > 34) emote('ngoi'); else if (c.stT > 9 && !(c.stN > c.stT)) { c.stN = c.stT + rnd(8, 12); emote({ lam: ['mua', 'vay'], luc: ['mua', 'cuoi'], xich: ['khoe', 'cuoi'] }[P.race][Math.random() * 2 | 0], 1); bark('ranh', 16, .7); } } if (!still) c.stN = 0;
  barkPos();
};
const gainExpA = gainExp; gainExp = function (n) { const r = realm(P.sm), got = gainExpA(n); if (realm(P.sm) > r) after(.6, () => { bkT = 0; bark('len', 14); cry('vui', P.race, 1); emote('thang'); }); return got; };

/* ---------- Vòng biểu cảm ---------- phím Z, hoặc chạm vào nhân vật */
function emote(k, soft) { const c = P1; if (!c?.m?.rig || c.dead || c.cast || !c.on || Math.abs(c.vx) > 30) return false; c.m.emo = { k, t: 0 }; if (!soft || k !== 'mua') { if (k === 'cuoi') cry('cuoi', P.race, 1); else if (k === 'vay' || k === 'nhay' || k === 'thang' && !soft) cry('vui', P.race, 1); else if (k === 'khoe') cry('big', P.race, 1); } if (k === 'mua') sfx('swing'); return true; }
const EMI = { vay: '<path d="M8 13V6a1.5 1.5 0 013 0v5V4a1.5 1.5 0 013 0v7V6a1.5 1.5 0 013 0v8c0 4-2 7-6 7s-5-2-7-6l-1-2c1-1 2-1 5 3M20 4l1.500-1.500M21 8h2"/>', cuoi: '<circle cx="12" cy="12" r="9"/><path d="M7 10q1.500-2 3 0M14 10q1.500-2 3 0M7 14h10q-1 5-5 5t-5-5z"/>', khoe: '<path d="M4 18c0-5 1-10 4-13l3 1-1 3c3 0 4 2 4 3 2-2 7-1 7 3 0 4-4 6-9 6-4 0-6-1-8-3z"/>', nhay: '<path d="M9 18V6l10-2v11"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="15.500" r="2.500"/>', ngoi: '<circle cx="9" cy="5" r="2.500"/><path d="M8 9l1 7h6l3 5M9 12h5M5 21h8"/>', mua: '<path d="M14 4h6v6L9 19l-4 1 1-4zM5 13l6 6M20 14a9 9 0 01-6 7"/>' };
const emB = document.createElement('div'); emB.id = 'emw'; emB.hidden = true; document.body.append(emB); emB.setAttribute('role', 'menu'); emB.setAttribute('aria-label', 'Biểu cảm');
function emoWheel(on) { if (!on) { emB.hidden = true; return; } if (mode !== 'play' || UI.modal || P1.dead) return; const v = new V3(P1.x * S, P1.y * S + 1, 0).project(cam), x = clamp((v.x + 1) / 2 * innerWidth, 130, innerWidth - 130), y = clamp((1 - v.y) / 2 * innerHeight, 150, innerHeight - 130), K = Object.keys(EMI); emB.innerHTML = K.map((k, i) => { const a = -Math.PI / 2 + i / K.length * TAU; return `<button role="menuitem" data-em="${k}" style="left:${Math.cos(a) * 88}px;top:${Math.sin(a) * 88}px"><svg viewBox="0 0 24 24" aria-hidden="true">${EMI[k]}</svg><span>${EMO[k][0]}</span></button>`; }).join(''); emB.style.left = x + 'px'; emB.style.top = y + 'px'; emB.hidden = false; }
emB.addEventListener('click', e => { const b = e.target.closest('[data-em]'); if (b) { audioOn(); if (!emote(b.dataset.em)) toast('Đứng yên trên mặt đất đã nhé'); } emoWheel(0); });
addEventListener('keydown', e => { if (e.repeat || mode !== 'play' || /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.code === 'KeyZ' && !UI.modal) emoWheel(emB.hidden); else if (!emB.hidden) emoWheel(0); });
$('cv').addEventListener('pointerdown', e => { if (!emB.hidden) return emoWheel(0); if (mode !== 'play' || UI.modal || !P1) return; const v = new V3(P1.x * S, P1.y * S + .95, 0).project(cam); if (Math.hypot((v.x + 1) / 2 * innerWidth - e.clientX, (1 - v.y) / 2 * innerHeight - e.clientY) < 38 && !foes.some(f => !f.dead && Math.abs(f.x - P1.x) < 90)) emoWheel(1); });
