/* Máu quái: người chơi đúng bậc và người mặc đủ đồ thần đều phải đánh vài đòn; đổi đồ rồi đánh thì tính lại; tháp, võ đài, Đấu Thần giữ thang máu riêng;
   nói trùng câu không làm dừng game. Chạy: node tools/test/mau_quai.js; GAME=<bản dựng> */
const { chromium } = require('playwright'), path = require('path'), G = path.resolve(process.env.GAME || path.join(__dirname, '../../game'));
(async () => {
  setTimeout(() => { console.log('QUÁ GIỜ'); process.exit(1); }, 85000); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 640, height: 360 } }), er = []; p.on('pageerror', e => er.push(e.message));
  await p.goto('file://' + G + '/index.html'); await p.waitForFunction(() => typeof titleScene !== 'undefined' && (titleScene || typeof P !== 'undefined' && P), null, { timeout: 50000 });
  const R = await p.evaluate(() => {
    OPT.q = 0; OPT.cut = 0; window.requestAnimationFrame = () => 0; UI.daily = () => { }; UI.fade = f => f(); const o = [], T = (n, ok, x = '') => o.push([ok ? 'ĐẠT' : 'HỎNG', n, x]);
    const choi = (n, t, th) => { const s = newSave('lam', 'Thử', 2); s.cn.p0 = 1; s.q = QI.m5; s.sm = 27440; s.st = { hp: n, ki: n, dmg: n }; startGame(s); for (const k of CORE) P.eq[k] = mkGear(k, t, 0); if (th) for (const k of GODP) P.eq[k] = mkGod(k, 'long', 11); recalc(); P1.hp = ST.hp; UI.modal = null; };
    const thuong = () => foes.find(f => !f.elite && !f.boss && !f.dead);
    choi(2, 0); enterMap('lam1'); let f = thuong(); T('người mới: 4 đến 8 lần sát thương', f.max / ST.dmg >= 4 && f.max / ST.dmg <= 8, (f.max / ST.dmg).toFixed(1)); T('lên chỉ số thì hạ nhanh hơn', (() => { const a = f.goc / ST.dmg; P.st.dmg = 4; recalc(); return f.goc / ST.dmg < a; })());
    choi(16, 2); enterMap('lam3'); f = thuong(); T('đúng bậc 2: ít nhất 7 lần sát thương', f.max / ST.dmg >= 6.9, (f.max / ST.dmg).toFixed(1));
    const cu = f.max; for (const k of GODP) P.eq[k] = mkGod(k, 'long', 11); recalc(); hitFoe(f, ST.dmg, { kb: 0 }); T('vừa mặc đồ thần: đòn đầu không hạ được', !f.dead && f.max > cu * 5, fmt(f.max)); const m1 = f.max; hitFoe(f, ST.dmg * .1, { kb: 0 }); T('đang đánh dở thì máu tối đa giữ nguyên', f.max === m1);
    { const q = foes.find(q => !q.elite && !q.boss && !q.dead && q.hp === q.max), h0 = q.hp; hitFoe(q, 100, { kb: 0 }); T('đòn đầu trừ đúng sát thương, không đổi máu tối đa', q.max === h0 && h0 - q.hp > 0 && h0 - q.hp < 400, fmt(h0 - q.hp)); }
    const tn = P.tn; hitFoe(f, 1e13, { kb: 0 }); T('hạ xong có thưởng', f.dead && P.tn > tn);
    { P.eq.gang = P.eq.gang || mkGear('gang', 2, 1); delete P.eq.gang.forgeRune; recalc(); const L = foes.filter(q => q.goc && !q.elite && !q.dead && q.hp === q.max), a = L[0], b = L[1]; a.goc = b.goc = 1; recalc(); hitFoe(a, ST.dmg * .5, { kb: 0 }); const h = a.hp, m = a.max, mb = b.max; P.eq.gang.forgeRune = 2; P.eq.gang.op.dmg = (P.eq.gang.op.dmg || 0) + 8; recalc(); T('đổi đồ giữa trận: quái đã mất máu giữ nguyên máu và máu tối đa', a.hp === h && a.max === m && h < m, fmt(h) + '/' + fmt(m)); T('quái chưa bị đánh thì tính lại theo đồ mới', b.max > mb && b.hp === b.max, fmt(mb) + ' → ' + fmt(b.max)); }
    let e = mkElite('oc', P1.x + 200, 2, 1); T('Tinh Anh dai hơn quái thường', e.max > m1 * 2, (e.max / ST.dmg).toFixed(0) + ' lần');
    const B = spawnBoss('cuachua', P1.x + 300, 2); T('boss không chết sau vài đòn khi mặc đồ thần', B.max / ST.dmg > 100, (B.max / ST.dmg).toFixed(0) + ' lần');
    const h = spawnBoss('golem', P1.x + 400, 2, { hp: 5000, max: 5000 }); T('boss đặt máu riêng không bị đổi', !h.goc && h.max === 5000); hitFoe(h, 1, { kb: 0 }); T('và vẫn vậy sau khi trúng đòn', h.max === 5000);
    enterMap('thap'); f = spawnMob('oc', 400, 2); T('Tháp Vô Tận giữ thang cũ', !f.goc && Math.abs(f.max - F.mobHp(2)) < 1); enterMap('vodai'); f = spawnMob('oc', 400, 2); T('Võ Đài giữ thang cũ', !f.goc);
    if (typeof dauVao === 'function') { dtAll = 1; dauVao('demtrang'); for (let i = 0; i < 40; i++) update(.04); const d = dtS.f; hitFoe(d, 1, { kb: 0 }); T('Đấu Thần giữ sức ngang người chơi', Math.abs(d.max / ST.dmg - 180) < 1, (d.max / ST.dmg).toFixed(0)); enterMap('lam1'); }
    UI.modal = null; P1.dead = 0; OPT.nc = 1; let loi = 0; try { for (let i = 0; i < 4; i++) { bkT = 0; bark('than', 0); } } catch (x) { loi = x.message; } T('nói trùng câu không dừng game', !loi, loi || ''); return o;
  });
  R.forEach(v => console.log(...v)); const h = R.filter(v => v[0] !== 'ĐẠT').length; console.log(h ? 'HỎNG ' + h : 'ĐẠT HẾT ' + R.length, er.length ? 'LỖI TRANG ' + [...new Set(er)].join(' | ') : 'không lỗi trang'); process.exit(h || er.length ? 1 : 0);
})();
