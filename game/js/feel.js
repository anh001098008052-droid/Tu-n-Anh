/* CẢM GIÁC ĐIỀU KHIỂN: đệm phím, khựng đòn, đòn lướt, đòn bổ từ trên không, nhảy đúp, ngã rồi bật dậy, rung màn hình tùy chọn.
   Bọc các hàm có sẵn, không đổi công thức sát thương gốc. */
let hitS = 0, hitSd = 0;
const shake0 = shake; shake = v => shake0(v * [0, .55, 1][OPT.shake]);
/* khựng vài phần trăm giây khi đòn chạm: càng nặng càng lâu, có giãn cách để không giật liên tục */
/* máy chậm: một khung đã dài bằng cả lần khựng, nên bỏ khựng nhẹ và rút ngắn khựng nặng, không để đứng hình */
function hitStop(t) { if (!OPT.stop || hitSd > 0) return; if (typeof nhip === 'number' && nhip > 21) { if (t < .06) return; t *= .5; } hitS = Math.max(hitS, t); hitSd = .16; }
const update0 = update; update = function (dt) { if (!UI.pause) { hitSd -= dt; if (hitS > 0) { hitS -= dt; dt *= .06; } } update0(dt); };
const hitFoe1 = hitFoe; hitFoe = function (f, d, o = {}) { const h = f.hp, dead = f.dead; hitFoe1(f, d, o); if (dead || o.pet || h <= f.hp) return; const q = (h - f.hp) / f.max; hitStop(f.dead ? .07 : o.heavy ? .075 : q > .25 ? .05 : .03); if (!f.dead && !f.boss) { f.sq = .22; } };

/* ---------- Đệm phím ---------- bấm sớm tối đa 0,28 giây vẫn ra chiêu ngay khi được phép */
const useSkill0 = useSkill; useSkill = function (i) {
  const c = P1; if (demo.on || P.auto) return useSkill0(i); if (c.kd > 0) return false; if (i === 0) { const r = dashAtk() || slam(); if (r) return true; }
  if (!c.dead && P.sk[i] && (c.cast || c.hurt > 0 || c.cds[i] > 0 && c.cds[i] < .3)) { c.buf = i; c.bufT = .28; return false; }
  const r = useSkill0(i); if (r) { c.buf = null; if (i === 0 && !c.on) c.vy = Math.max(c.vy, 70); } return r;
};
const frontFoes = (c, r, h, f) => foes.forEach(o => { if (!o.dead && (o.x - c.x) * c.dir > -o.r - 14 && Math.abs(o.x - c.x) - o.r < r && Math.abs(o.y + o.h / 2 - c.y - 34) < h + o.h / 2) f(o); });
/* đang lướt mà đánh: đá lao tới, đẩy lùi mạnh */
function dashAtk() {
  const c = P1; if (c.dead || c.cast || c.hurt > 0 || c.cds[0] > .2 || !(c.dodge > -.14) || c.dA > 0) return false; const sk = SKILLS[P.race][0], pow = atkPow(0) * 1.6; c.dA = .7; c.cds[0] = .45; c.atk = 0; c.combo = c.m.wp ? 3 : 4; sfx('swing');
  const tx = clamp(c.x + c.dir * 105, 30, W.map.w - 30); c.dash = { x: tx, y: Math.max(gnd(tx), c.y), t: .13 }; for (let k = 0; k < 3; k++) after(k * .04, () => E.ghost(c, sk.c, .28)); say(c.x, c.y + 84, 'Đá lao', sk.c);
  after(.09, () => { E.slash(c.x + c.dir * 22, c.y + 38, c.dir, sk.c, 74); E.wave(c.x + c.dir * 40, c.y + 36, sk.c, 90, .3); shake(.16); frontFoes(c, 110, 44, f => hitFoe(f, pow, { c: sk.c, dir: c.dir, kb: 260, heavy: 1 })); }); return true;
}
/* trên không, giữ xuống rồi đánh: bổ thẳng xuống đất */
function slam() {
  const c = P1; if (c.dead || c.cast || c.hurt > 0 || c.on || c.sl || !(keys.down || stick.y < -.5) || c.y - gnd(c.x) < 40) return false; const sk = SKILLS[P.race][0]; c.sl = 1; c.slY = c.y; c.vy = 120; c.atk = 0; c.combo = 3; c.inv = Math.max(c.inv, .25); sfx('swing'); E.flash(c.x, c.y + 36, sk.c, 60, .2); after(.09, () => { if (c.sl) c.vy = -880; }); return true;
}
const upPlayer0 = upPlayer; upPlayer = function (dt) {
  const c = P1; c.dA = (c.dA || 0) - dt; c.kdC = (c.kdC || 0) - dt; if (c.kd > 0) { c.kd -= dt; c.hurt = Math.max(c.hurt, .05); if (c.kd <= 0) c.hurt = 0; }
  if (c.buf != null && (c.bufT -= dt) <= 0) c.buf = null; if (c.buf != null && !UI.modal && !c.cast && c.hurt <= 0 && c.cds[c.buf] <= 0) { const i = c.buf; c.buf = null; useSkill(i); }
  if (c.sl && Math.random() < .7) E.ghost(c, SKILLS[P.race][0].c, .2); upPlayer0(dt); if (c.sl && (c.dead || c.hurt > 0)) c.sl = 0;
  if (c.sl && c.on) { c.sl = 0; const sk = SKILLS[P.race][0], k = 1.2 + Math.min(1, (c.slY - c.y) / 260) * .9, r = 96; c.atk = 1; c.cds[0] = .4; sfx('boom'); shake(.3); E.wave(c.x, c.y + 5, sk.c, r * 1.3, .4, 1); E.crack(c.x, sk.c, r, .9); E.debris(c.x, 8, r); E.dust(c.x, c.y, 9, 5); hitAround(c.x, c.y + 24, r, atkPow(0) * k, { c: sk.c, kb: 220, heavy: 1 }); }
};
/* trúng đòn quá nặng thì ngã; đang ngã bấm né để bật dậy ngay */
const hitMe1 = hitMe; hitMe = function (d, dir = 0, o) { const c = P1, h = c.hp; hitMe1(d, dir, o); if (c.dead || h - c.hp < ST.hp * .2 || c.kdC > 0 || c.cast || c.shield > 0) return; c.kd = .85; c.kdC = 9; c.hurt = .85; c.inv = Math.max(c.inv, 1.15); c.vx = (dir || -c.dir) * 300; c.vy = 190; c.on = false; c.dash = null; c.sl = 0; hitStop(.09); shake(.35); };
const dodge0 = dodge; dodge = function () { const c = P1; if (c.kd > 0) { if (c.kd > .6) return; c.kd = 0; c.hurt = 0; } dodge0(); };

/* hiệu ứng trang bị chạy sau khi nhân vật đã vào tư thế */
const update1 = update; update = function (dt) { update1(dt); if (P1?.m && !UI.pause) fxGear(P1); };
