/* Phim quyển hai: xem hết từng phim và bỏ qua giữa chừng, rồi kiểm tra người chơi được trả về đúng chỗ, không sót vật nào trong cảnh.
   Chạy: node tools/test/phim2.js [phim,phim]; GAME=<bản dựng> để thử bản khác */
const { chromium } = require('playwright'), path = require('path'), G = path.resolve(process.env.GAME || path.join(__dirname, '../../game')), L = (process.argv[2] || 'd_tru,d_lan,d_trang,d_bang,d_rong,d_den,d_nhat').split(',');
(async () => {
  setTimeout(() => { console.log('QUÁ GIỜ'); process.exit(1); }, 90000); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 320, height: 180 } }), er = []; p.on('pageerror', e => er.push(e.message)); p.on('console', m => /^phim /.test(m.text()) && er.push(m.text()));
  await p.goto('file://' + G + '/index.html'); await p.waitForFunction(() => typeof titleScene !== 'undefined' && (titleScene || typeof P !== 'undefined' && P), null, { timeout: 50000 });
  await p.evaluate(() => { OPT.q = 0; OPT.cut = 1; const s = newSave('lam', 'Thử', 0); s.cn.p0 = 1; s.q = QI.m2; s.sm = 5e9; startGame(s); UI.daily = () => { }; window.requestAnimationFrame = () => 0; UI.modal = null; enterMap('lam0'); P1.x = 500; }); let hong = 0;
  for (const f of L) for (const bo of [0, 1]) {
    const r = await p.evaluate(async ([f, bo]) => { let xong = 0; const x0 = P1.x, m0 = W.map.id, n0 = scene.children.length; UI.film(f, () => xong++); let t = 0; for (; t < 150 && CN; t += .1) { if (bo && t > 12) CN.skip(); cineStep(.1); for (let i = 0; i < 6; i++) await 0; if ((t * 10 | 0) % 20 === 0) await new Promise(r => setTimeout(r, 8)); } for (let i = 0; i < 9; i++) await 0; return { t, xong, cho: W.map.id === m0 && Math.abs(P1.x - x0) < 2, hien: P1.m.root.visible, du: scene.children.length - n0, md: UI.modal }; }, [f, bo]);
    const ok = r.xong === 1 && r.cho && r.hien && !r.md && r.du < 6; if (!ok) hong++; console.log(ok ? 'ĐẠT' : 'HỎNG', f, bo ? 'bỏ qua' : 'xem hết ' + r.t.toFixed(0) + ' giây', ok ? '' : JSON.stringify(r));
  }
  if (er.length) console.log('LỖI TRANG', [...new Set(er)].join(' | ')); process.exit(hong || er.length ? 1 : 0);
})();
