/* Vụ nổ mới: không đổi sát thương, không rò rỉ tấm vẽ, khung lóe có giới hạn và tắt được. [GAME=<bản gộp>] node tools/test/bung_no.js */
const { chromium } = require('playwright'), path = require('path'); (async () => {
  setTimeout(() => { console.log('QUÁ GIỜ'); process.exit(1); }, 80000); const G0 = path.resolve(process.env.GAME || path.join(__dirname, '../../game')), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 320, height: 200 } }), er = []; p.on('pageerror', e => er.push(e.message));
  await p.goto('file://' + G0 + '/index.html'); await p.waitForFunction(() => typeof titleScene !== 'undefined' && titleScene || typeof P !== 'undefined' && P && P1, null, { timeout: 60000 });
  const R = await p.evaluate(() => {
    window.requestAnimationFrame = () => 0; UI.daily = () => {}; UI.fade = f => f(); UI.dead = () => {}; const o = [], ok = (n, v, x) => o.push([!!v, n, x ?? '']); if (!P) { const s = newSave('xich', 'Thu', 0); s.cn.p0 = 1; s.sm = 9e7; s.map = 'xich1'; startGame(s); } UI.modal = null; P.auto = false; OPT.shake = 2; OPT.fla = 1;
    const st = (n, h = 1 / 60) => { for (let i = 0; i < n; i++) { P1.hp = ST.hp; P1.inv = 1; if (UI.modal) UI.modal = null; update(h); camStep(h); } }, sach = () => { foes.forEach(f => f.m.dispose()); foes.length = 0; }, song = () => NOP.filter(m => m.parent).length; sach(); st(200); sach();
    /* chỉ là hình: E.boom và E.hit không đụng máu quái, máu người */
    const f = spawnMob('heo', P1.x + 120, 1); f.max = f.hp = 1e9; f.stun = 99; const h = f.hp, m = P1.hp; for (const r of [60, 140, 220, 330]) E.boom(f.x, f.y + 20, '#ff7a1e', r); E.hit(f.x, f.y, '#ffffff', 1); ok('vụ nổ chỉ là hình, không trừ máu', f.hp === h && P1.hp === m);
    ok('có dựng lớp nổ', song() > 15, song() + ' tấm'); st(260); ok('tan hết sau 4 giây', song() === 0, song() + ' tấm còn'); ok('đất đá nằm yên rồi ẩn', !noDa.visible);
    /* nổ dồn dập */
    let cao = 0; for (let i = 0; i < 60; i++) { E.boom(P1.x + rnd(-300, 300), gnd(P1.x) + 20, '#46b4ff', rnd(60, 330)); st(1); cao = Math.max(cao, song()); } ok('60 vụ nổ liên tiếp không vượt 64 tấm', cao <= 64 && NOP.length <= 64, 'nhiều nhất ' + cao); st(260); ok('kho trả lại đủ', song() === 0);
    /* khung hai màu */
    let n = 0, w = 0, dai = 0, d = 0; NO.gap = 0; NO.im = 0; for (let i = 0; i < 600; i++) { if (i % 20 === 0) E.boom(P1.x, gnd(P1.x) + 20, '#ff7a1e', 220); st(1); const v = grade.uniforms.ng.value.w; if (v && !w) n++; d = v ? d + 1 : 0; dai = Math.max(dai, d); w = v; } ok('10 giây nổ liên tục, khung lóe không quá 5 lần', n > 0 && n <= 5, n + ' lần'); ok('mỗi lần không quá 0,1 giây', dai <= 6, dai + ' khung');
    st(300); NO.gap = 0; OPT.fla = 0; E.boom(P1.x, gnd(P1.x) + 20, '#ff7a1e', 220); let z = 0; for (let i = 0; i < 20; i++) { st(1); z += grade.uniforms.ng.value.w; } ok('tắt Lóe sáng thì không còn khung lóe', z === 0); OPT.fla = 1; st(200); OPT.shake = 0; NO.k = 0; E.boom(P1.x, gnd(P1.x) + 20, '#ff7a1e', 220); ok('tắt Rung thì máy quay không giật', NO.k === 0); OPT.shake = 2;
    /* hạ boss: nổ dây chuyền rồi sang bản đồ khác giữa chừng */
    st(200); sach(); const q = spawnMob('heo', P1.x + 120, 1); q.boss = 1; hitFoe(q, 1e12, {}); st(12); const e = epoch; enterMap(P.map); UI.modal = null; ok('đổi bản đồ giữa lúc nổ thì dọn sạch', epoch !== e && song() === 0, song() + ' tấm'); st(120); ok('không nổ sót sang bản đồ mới', song() === 0, song() + ' tấm');
    /* mức Thấp */
    OPT.q = 0; applyOpt(1); E.boom(P1.x, gnd(P1.x) + 20, '#8fdc4e', 220); const t = song(); ok('mức Thấp vẽ ít lớp hơn', t > 0 && t <= 12, t + ' tấm'); st(200); return o;
  });
  let x = 0; for (const [v, n, d] of R) { if (!v) x++; console.log(v ? 'đạt ' : 'HỎNG', n, d === '' ? '' : `[${d}]`); } console.log(`${R.length - x}/${R.length} đạt`, er.length ? 'LỖI TRANG ' + er[0] : 'không lỗi trang'); process.exit(x || er.length ? 1 : 0);
})();
