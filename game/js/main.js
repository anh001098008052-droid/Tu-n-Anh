/* KHỞI ĐỘNG: vòng lặp vẽ, phím bấm, cảm ứng, cảnh mở đầu. */
let mode = 'title', titleScene = null, titlePick = null, last = 0, fpsA = 60;
function applyOpt(q) { A.sfx = OPT.sfx; A.mus = OPT.mus; if (q) { const re = P1 && G.q !== Math.min(2, OPT.q); setQuality(OPT.q); lineMat.needsUpdate = true; if (re) scene.traverse(o => { if (o.material && !o.material.isShaderMaterial) [].concat(o.material).forEach(m => m.needsUpdate = true); }); warm(); } $('fps').hidden = !OPT.fps; tuneOpt(); }

/* ---------- Cảnh mở đầu ---------- */
function showTitle() {
  mode = 'title'; UI.sc = null; $('scene').hidden = $('card').hidden = true; document.body.classList.remove('cine'); $('hud').hidden = true; $('win').hidden = $('dlg').hidden = true; $('win').innerHTML = $('dlg').innerHTML = ''; UI.modal = null; $('ov').getContext('2d').clearRect(0, 0, 9999, 9999);
  if (P1) { epoch++; endFx(); P1 = null; P = null; } titleScene?.off(); buildWorld(ART.on ? 'lam1' : 'hu1', 1); const hs = Object.keys(RACES).map((k, i) => { const h = makeHero(RACES[k].look); scene.add(h.root); return { k, h, i }; }), dr = makeDragon(); dr.root.position.set(30, 6.5, -17); dr.root.scale.setScalar(.95); scene.add(dr.root); dr.root.updateMatrixWorld();
  titleScene = { hs, dr, t: 0, off() { hs.forEach(x => x.h.dispose()); dr.dispose(); titleScene = null; } }; sanh(titleScene); showSlots();
}
function endFx() { noTat(); foes.forEach(f => { f.fxA?.off(); f.aur?.off(); f.aur = null; f.m.dispose(); }); foes = []; shots.forEach(s => scene.remove(s.f.mesh)); shots = []; drops.forEach(d => scene.remove(d.m)); drops = []; timers = []; texts = []; FX.slice().forEach(killFx); FX.length = 0; donVet(); W.npcs.forEach(n => n.m?.dispose()); W.npcs = []; pet?.m.dispose(); pet = null; deTan(); if (P1) { P1.auraFx?.off(); P1.m.dispose(); } if (mountM) { scene.remove(mountM); mountM = null; } if (spr) { spr.b.off(); spr = null; } }
function titleStep(dt) {
  const T = titleScene; T.t += dt; G.time += dt; uTime.value = G.time; const as = innerWidth / innerHeight, tall = as < .85, x0 = 1200 * S, half = Math.tan(cam.fov * Math.PI / 360), D = tall ? 13.5 : 11.5;
  /* máy quay nhìn ngang: chỉ dời khung để chừa chỗ cho tên game và ô nhân vật. Lúc chọn tộc thì ba người dạt sang bên trống */
  const tao = !!document.querySelector('#title .mk'), y = gnd(1200) * S, lech = tall ? 0 : tao ? .56 : -.3, chan = tall ? tao ? -.12 : .22 : tao ? .62 : .4, kk = Math.min(1, dt * 5); T.lx = T.lx == null ? lech : T.lx + (lech - T.lx) * kk; T.ly = T.ly == null ? chan : T.ly + (chan - T.ly) * kk;
  const cx = x0 + T.lx * half * D * as, cy = y + T.ly * half * D; cam.position.set(cx + Math.sin(T.t * .25) * .22, cy, D); cam.lookAt(cx + Math.sin(T.t * .25) * .1, cy, 0); sky.position.copy(cam.position); const zr = -13; T.dr.root.position.set(cx + (x0 - cx) * (D - zr) / D + (tall ? 0 : .6), cy + half * (D - zr) * (tall ? .28 : .22) - 2.4, zr); T.dr.root.scale.setScalar(tall ? .6 : .9); T.dr.tick(G.time); T.dr.root.updateMatrixWorld(); T.buoc?.(x0, y, half, D, as, tall, tao);
  T.hs.forEach(({ k, h, i }) => { const X = 1200 + (i - 1) * (tall ? 46 : 62), on = titlePick === k; h.dir = i === 2 ? -1 : 1; h.root.position.set(X * S, y, i === 1 ? .6 : -.2); h.pose({ state: 'idle', t: G.time + i, atk: 1, sp: 60, front: 1, cast: null }, dt); if (on && h.pick !== 1) { h.pick = 1; h.emo = { k: { lam: 'vay', luc: 'mua', xich: 'khoe' }[k], t: 0 }; cry(k === 'xich' ? 'big' : 'vui', k, .3); } else if (!on) h.pick = 0; if (on && Math.random() < .6) part(X + rnd(-20, 20), gnd(X) + rnd(0, 20), { vy: rnd(2, 5), life: .5, size: .18, c: RACES[k].up.aura, z: rnd(-.3, .8) }); });
  rtLight.position.set(x0 - 7, y + 14, 14); rtLight.target.position.set(x0, y, 0); pMat.uniforms.h.value = R3.domElement.height / 2 / half; ambient(dt, 1200, gnd(1200)); stepFx(dt); stepParts(dt); const u = grade.uniforms; u.flash.value = u.hurt.value = u.ab.value = 0; scene.fog.near = 22; scene.fog.far = 105;
}
function startGame(s, first) { titleScene?.off(); $('title').innerHTML = ''; titlePick = null; P = s; P1 = null; pet = null; mode = 'play'; UI.modal = null; UI.lastF = ''; $('hud').hidden = false; roamT = 90; enterMap(P.map); P1.hp = ST.hp; P1.ki = ST.ki; UI.hud(1); const hi = () => setTimeout(() => P && mode === 'play' && UI.daily(), 1200); if (P.q === 0 && !P.cn.p0 && OPT.cut) UI.film('p0', () => { hi(); first?.(); }); else { hi(); first?.(); } if (P.mig) setTimeout(() => P && toast('Cường hóa nay theo ô trang bị, cấp cũ được giữ. Xem ở lò rèn.', 'good'), 3600); if (CFG.thongBao) setTimeout(() => P && toast(CFG.thongBao, 'good'), 2600); try { window.claude?.hot?.snapshot(() => ({ slot: mode === 'play' ? P.slot : null })); } catch { } }

/* ---------- Vòng lặp ---------- */
let sdt = .0167, debt = 0, dai = 0;
function frame(now) {
  requestAnimationFrame(frame); if (OPT.gh && now - last < 1000 / OPT.gh - 2) return; const ms = Math.min(400, now - last || 16), raw = Math.min(.1, ms / 1000); last = now;
  /* một khung dài lẻ loi là do nạp cảnh hay ẩn thẻ, bỏ qua; từ khung thứ ba liên tiếp là máy yếu thật, phải tính */
  dai = ms < 100 ? 0 : dai + 1; if (mode === 'play' && (!dai || dai > 2)) dynRes(ms);
  /* làm phẳng nhịp thời gian: chênh lệch nhỏ giữa các khung không làm chuyển động giật, phần lệch được trả dần */
  sdt += (raw - sdt) * (Math.abs(raw - sdt) > .012 ? .6 : .15); debt += raw - sdt; const fix = clamp(debt * .1, -.002, .002); debt = clamp(debt - fix, -.05, .05); const dt = clamp(sdt + fix, .001, .05);
  if (mode === 'cine' || CN) { cineStep(dt); drawFrame(); music(); } else if (mode === 'play') { update(dt); nhaXong(); dragon?.step(dt); camStep(dt); stepEnv(dt); drawFrame(); UI.overlay(); UI.hud(); music(); autoQ(!dai || dai > 2 ? ms / 1000 : 0); if ((saveT += dt) > 12) { saveT = 0; save(); } } else if (titleScene) { titleStep(dt); drawFrame(); }
}
/* tự chỉnh độ nét: xem 45 khung hình gần nhất, tụt dưới ~54 hình/giây thì vẽ thưa bớt, dư sức thì vẽ nét lên */
const FT = []; let rsT = 0, rsUp = 9, rsTry = 0, fpsT = 0, khoa = 0, khoaT = 0, khoaCho = 0, nhip = 0;
function dynRes(ms) {
  FT.push(ms); if (FT.length > 45) FT.shift(); rsT += ms / 1000; fpsT += ms; if (OPT.fps && fpsT > 400) { fpsT = 0; $('fps').textContent = Math.round(1000 * FT.length / FT.reduce((a, b) => a + b, 0)) + ' hình/giây'; }
  if (OPT.dr === 0 || UI.modal || rsT < 1.2 || FT.length < 45 && (FT.length < 12 || rsT < 2.5)) return;
  const L = [...FT].sort((a, b) => a - b), n = L.length, t = n * .09 | 0, M = L.slice(t, n - t), avg = M.reduce((a, b) => a + b, 0) / M.length, lock = avg > 30 && avg < 45 && L[n * .85 | 0] - L[n * .14 | 0] < 4, san = RS <= minRS() + .01;
  nhip = avg;
  if (avg > 18.6) {
    FT.length = 0; rsT = 0; if (khoa && avg < khoa * 1.15) return; if (khoa && G.time - khoaT < 6) khoaCho = G.time + 60; khoa = 0;
    /* đã vẽ thưa hết cỡ mà nhịp đứng yên quanh 30: có thể máy khóa nhịp (tiết kiệm pin). Thử vẽ nét lại, chậm đi thật thì hạ xuống và 60 giây sau mới thử nữa */
    if (lock && san && G.time > khoaCho) { khoa = avg; khoaT = G.time; setScale(1); return; }
    if (!san) { if (!rsTry++) rsUp = Math.min(45, Math.max(rsUp, 9) * 1.6); setScale(RS * (avg > 28 ? .8 : .9)); }
  } else if (avg < 17.4) { khoa = khoaCho = rsTry = qThoi = 0; if (L[n - 5] < 21 && rsT > rsUp && RS < maxRS() - .01) { setScale(RS * 1.12); FT.length = 0; rsT = 0; } }
}
/* Mức đồ họa tự động. Vẽ thưa hết cỡ vẫn chậm thì hạ mức. Hết nặng thì thử nâng lại, tới mức cao nhất đã dùng trong phiên.
   Mỗi lần thử đều đo: máy khóa nhịp mà hạ không nhanh hơn, hoặc nâng lên lại chậm đi, thì trả về mức trước. s: giây thật của khung. */
let saveT = 0, slow = 0, qT = 0, qTop = 0, qThu = null, qCho = 25, qThoi = 0;
function qDoi(q) { OPT.q = q; qT = 0; slow = 0; nhip = 0; FT.length = 0; rsT = rsTry = khoaCho = 0; applyOpt(1); }
function autoQ(s) {
  if (!s || UI.modal) return; if (OPT.q >= 0 && !OPT.auto) { qThu = null; qTop = 0; return; }
  qT += s; qTop = Math.max(qTop, OPT.q); fpsA += (1 / s - fpsA) * Math.min(.5, s * 1.2);
  if (qThu) {
    if (qT < 6 || !nhip) return; const t = qThu, tot = t.len ? nhip <= Math.max(17.4, t.ms * 1.1) : nhip < t.ms * .9;
    if (!t.len && !tot && OPT.q > 0) return qDoi(OPT.q - 1); qThu = null;
    if (tot) { saveOpt(); if (t.len) qThoi = khoa ? 1 : 0; else toast('Đã giảm đồ họa để chạy mượt hơn'); } else { if (t.len) qCho = Math.min(600, qCho * 2); else qThoi = 1; qDoi(t.q); } return;
  }
  if (qT < 4) return; slow = fpsA < 38 && (khoa ? !qThoi : RS <= minRS() + .02) ? slow + s : 0;
  if (slow > 3 && G.q > 0) { if (khoa) { qThu = { q: OPT.q, ms: khoa }; qDoi(OPT.q - 1); } else { qDoi(Math.min(2, OPT.q) - 1); saveOpt(); toast('Đã giảm đồ họa để chạy mượt hơn'); } }
  else if (OPT.q < qTop && qT > (khoa ? qCho * 3 : qCho) && nhip && (nhip < 17.4 || khoa)) { qThu = { q: OPT.q, ms: nhip, len: 1 }; qDoi(OPT.q + 1); }
}

/* ---------- Bàn phím ---------- */
/* chạm rồi nhả gọn trong một khung hình vẫn phải tính là một lần bấm: nhả thật sau khi update() đã đọc phím */
const nhaCho = new Set(); let khungN = 0; const khungBam = {};
function bam(k) { keys[k] = 1; khungBam[k] = khungN; nhaCho.delete(k); }
function nha(k) { if (khungBam[k] === khungN) nhaCho.add(k); else keys[k] = 0; }
function nhaXong() { khungN++; for (const k of nhaCho) keys[k] = 0; nhaCho.clear(); }
const KM = { KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyJ: 'atk', Space: 'atk' };
addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA/.test(e.target.tagName)) return; if (UI.modal === 'scene' || UI.modal === 'card') { if (/^(KeyE|Space|Enter|Escape)$/.test(e.code) && !(e.target.tagName === 'BUTTON' && e.code !== 'KeyE' && e.code !== 'Escape')) { e.preventDefault(); if (!e.repeat) UI.modal === 'card' ? UI.cardEnd() : e.code === 'Escape' ? UI.scSkip() : UI.scNext(); } else if (/^Digit[12]$/.test(e.code) && UI.sc?.ask) UI.sc.pick(+e.code[5] - 1); return; } if (e.code === 'Escape') { if (UI.modal === 'win' || UI.modal === 'dlg' && !P1?.dead) UI.close(); else if (mode === 'play' && !UI.modal) UI.open('cd'); return; } if (mode !== 'play') return; audioOn(); if (UI.modal) { if (e.code === 'KeyE' && UI.modal === 'dlg' && !e.repeat) { UI.acts[0][1](); e.preventDefault(); } return; }
  if (KM[e.code]) { if (!e.repeat || !keys[KM[e.code]]) bam(KM[e.code]); e.preventDefault(); return; } if (e.repeat) return; if (/^Digit[1-5]$/.test(e.code)) useSkill(P.bo[P.bs][+e.code[5] - 1]); if (e.code === 'KeyQ') swapBo(); if (e.code === 'KeyR') useSkill(4); const o = { KeyC: 'nv', KeyB: 'tui', KeyM: 'map', KeyV: 'nvu', KeyN: 'kn', KeyT: 'tl' }[e.code]; if (o) UI.open(o); if (e.code === 'KeyE') interact(); if (e.code === 'KeyK') useItem('hat'); if (e.code === 'KeyF') toggleAuto(); if (/^Shift|KeyL$/.test(e.code)) dodge(); if (e.code === 'KeyG') fuse(); if (e.code === 'Tab') { e.preventDefault(); const L = foes.filter(f => !f.dead && Math.abs(f.x - P1.x) < 460).sort((a, b) => Math.abs(a.x - P1.x) - Math.abs(b.x - P1.x)); P1.target = L[(L.indexOf(P1.target) + 1) % L.length] || null; }
});
addEventListener('keyup', e => { if (KM[e.code]) nha(KM[e.code]); }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; stick.x = stick.y = 0; save(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); A.ctx?.suspend(); } else { last = performance.now(); A.ctx?.resume(); } });
function toggleAuto() { P.auto = !P.auto; const b = document.querySelector('.auto'); b.classList.toggle('on', P.auto); b.setAttribute('aria-pressed', P.auto); toast(P.auto ? 'Bật tự đánh' : 'Tắt tự đánh'); sfx('ui'); }

/* ---------- Cảm ứng, chuột ---------- */
const setTouch = () => document.body.classList.add('touch'); if (matchMedia('(pointer:coarse)').matches) setTouch(); addEventListener('touchstart', setTouch, { once: true, passive: true });
$('mapb').addEventListener('click', () => mode === 'play' && !UI.modal && UI.open('map'));
$('skills').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); audioOn(); const d = b.dataset; if (d.sk) { if (d.sk === '0') { bam('atk'); b.setPointerCapture(e.pointerId); } else useSkill(+d.sk); } else if ('hat' in d) useItem('hat'); else if ('auto' in d) toggleAuto(); else if ('dodge' in d) dodge(); else if ('swap' in d) swapBo(); else if ('fuse' in d) fuse(); else if ('jump' in d) { bam('up'); b.setPointerCapture(e.pointerId); } });
for (const t of ['pointerup', 'pointercancel']) $('skills').addEventListener(t, e => { const d = e.target.closest('button')?.dataset; if (d?.sk === '0') nha('atk'); if (d && 'jump' in d) nha('up'); });
$('skills').addEventListener('keydown', e => { if (e.code === 'Enter') { const d = e.target.dataset; if (d.sk) useSkill(+d.sk); else if ('hat' in d) useItem('hat'); else if ('auto' in d) toggleAuto(); else if ('dodge' in d) dodge(); else if ('swap' in d) swapBo(); else if ('fuse' in d) fuse(); } });
{ const s = $('stick'), k = s.firstElementChild, mv = e => { const r = s.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = Math.abs(x) > .18 ? clamp(x * 1.5, -1, 1) : 0; stick.y = -y; k.style.transform = `translate(${x * R * .6}px,${y * R * .6}px)`; }; let on = 0; s.addEventListener('pointerdown', e => { on = 1; audioOn(); s.setPointerCapture(e.pointerId); mv(e); }); s.addEventListener('pointermove', e => on && mv(e)); for (const t of ['pointerup', 'pointercancel']) s.addEventListener(t, () => { on = 0; stick.x = stick.y = 0; k.style.transform = ''; }); }
$('cv').addEventListener('pointerdown', e => {
  if (mode !== 'play' || UI.modal) return; audioOn(); const v = new V3(), hit = (x, y, r) => { v.set(x * S, y * S, 0).project(cam); return Math.hypot((v.x + 1) / 2 * innerWidth - e.clientX, (1 - v.y) / 2 * innerHeight - e.clientY) < r; };
  for (const f of foes) if (!f.dead && hit(f.x, f.y + f.h / 2, f.boss ? 80 : 42)) { P1.target = f; if (!P.auto) useSkill(0); return; } for (const n of W.npcs) if (hit(n.x, 40 + (n.y || 0), 52)) { if (Math.abs(n.x - P1.x) < 130) UI.npc(n.k); else toast('Lại gần hơn để nói chuyện'); return; } for (const q of W.gates) if (hit(q.x, gnd(q.x) + 50, 56) && Math.abs(q.x - P1.x) < 130) return goGate(q);
});
$('act').addEventListener('click', interact); $('track').addEventListener('click', () => UI.open('nvu')); $('face').addEventListener('click', () => UI.open('nv')); $('win').addEventListener('pointerdown', e => { if (e.target.id === 'win') UI.close(); });
document.addEventListener('contextmenu', e => { if (!/INPUT|TEXTAREA/.test(e.target.tagName)) e.preventDefault(); });
addEventListener('resize', () => { if (R3) { FT.length = 0; setQuality(OPT.q); } });
/* kéo cửa sổ sang màn hình khác, hoặc phóng to trình duyệt: mật độ điểm ảnh đổi mà không có sự kiện resize */
(function dprW() { matchMedia(`(resolution:${devicePixelRatio}dppx)`).addEventListener('change', () => { if (R3) setQuality(OPT.q); dprW(); }, { once: true }); })();

/* ---------- Chạy ---------- */
function boot(d) {
  try {
    initGfx($('cv')); if (OPT.q < 0) { OPT.q = matchMedia('(pointer:coarse)').matches ? 1 : 2; OPT.auto = 1; } setQuality(OPT.q); applyOpt(0); warm();
    $('nav').innerHTML = NAV.filter(n => n[0] !== 'de').map(([k, n]) => `<button data-nav="${k}">${svg(k)}<span>${n}</span></button>`).join(''); $('icV').src = icon('vang'); $('icG').src = icon('ngoc');
    const s = d?.slot != null && loadSlot(d.slot); if (s) startGame(s); else showTitle(); requestAnimationFrame(t => { last = t; frame(t); setTimeout(() => $('load').classList.add('off'), 150); });
  } catch (e) { console.error(e); $('load').querySelector('p').textContent = 'Máy hoặc trình duyệt này không bật được WebGL 2. Hãy thử Chrome, Edge hoặc Safari bản mới.'; }
}
setTimeout(async () => { await Promise.race([artReady(), new Promise(r => setTimeout(r, 9000))]); if (!ART.img.h_lam?.naturalWidth) ART.on = 0; const h = window.claude?.hot; h?.ready ? h.ready(boot) : boot(h?.data); }, 30);
