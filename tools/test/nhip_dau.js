/* Nhiệm vụ "Khởi động" (hạ 5 quái) với hồ sơ mới tinh, đi từ cổng bản đồ. Người thử chỉ đấm J, không né, ăn Hạt Linh khi máu dưới 35% (HAT=0 thì không ăn).
   Cùng một dãy hạt ngẫu nhiên cho mọi hệ số. node tools/test/nhip_dau.js [hệ số, mặc định 1.8] [số lượt, mặc định 60] */
const { chromium } = require('playwright'), path = require('path'), HS = +process.argv[2] || 1.8, N = +process.argv[3] || 60;
(async () => {
  setTimeout(() => { console.log('QUÁ GIỜ'); process.exit(1); }, 85000); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 320, height: 200 } }), er = []; p.on('pageerror', e => er.push(e.message));
  await p.goto('file://' + path.resolve(process.env.GAME || path.join(__dirname, '../../game')) + '/index.html'); await p.waitForFunction(() => typeof titleScene !== 'undefined' && titleScene, null, { timeout: 50000 });
  const R = await p.evaluate(([HS, N, HAT]) => {
    OPT.q = 0; OPT.cut = 0; window.requestAnimationFrame = () => 0; UI.daily = () => { }; UI.fade = f => f(); UI.dead = () => { }; TRAU.dau = HS; const out = [], i2 = QI.a2;
    for (let v = 0; v < N; v++) {
      let z = 7919 * (v + 1); Math.random = () => { z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      const s = newSave('lam', 'Đo', 2); s.cn.p0 = 1; s.q = i2; startGame(s); recalc(); P1.hp = ST.hp; UI.modal = null; enterMap('lam1'); UI.modal = null; P.auto = false; let t = 0, D = 0, H = 0, lo = 1;
      for (; t < 90 && P.qp < 5 && P.q === i2; t += .04) {
        if (P1.dead) { D++; t += 3; P1.dead = 0; P1.hp = ST.hp; } if (UI.modal) UI.modal = null; if (HAT && P1.hp < ST.hp * .35 && P.it.hat > 0) { const n = P.it.hat; useItem('hat'); H += n - P.it.hat; }
        const f = foes.filter(f => !f.dead).sort((a, b) => Math.abs(a.x - P1.x) - Math.abs(b.x - P1.x))[0]; if (f) { const d = f.x - P1.x; keys.left = d < -46; keys.right = d > 46; keys.atk = Math.abs(d) < 60; } update(.04); lo = Math.min(lo, Math.max(0, P1.hp) / ST.hp);
      } keys.left = keys.right = keys.atk = 0; out.push([t, D, H, lo, P.qp >= 5 || P.q > i2]);
    } return out;
  }, [HS, N, process.env.HAT !== '0']); const q = (i, k) => R.map(r => r[i]).sort((a, b) => a - b)[Math.min(N - 1, Math.floor(N * k))], tb = i => (R.reduce((a, r) => a + r[i], 0) / N).toFixed(2);
  console.log(`${process.env.HAT === '0' ? 'không ăn hạt, ' : ''}hệ số ${HS}: ${N} lượt, xong ${R.filter(r => r[4]).length}; thời gian giữa ${q(0, .5).toFixed(1)}s, 90% dưới ${q(0, .9).toFixed(1)}s; lượt có chết ${R.filter(r => r[1]).length}, tổng số lần chết ${R.reduce((a, r) => a + r[1], 0)}; Hạt Linh trung bình ${tb(2)}, nhiều nhất ${q(2, 1)}; máu thấp nhất (giữa) ${(q(3, .5) * 100).toFixed(0)}%`, er[0] || ''); process.exit(0);
})();
