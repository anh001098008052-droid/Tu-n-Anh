// Đo độ "cứng" của nhân vật chính: quãng đường trung bình mỗi điểm lưới tự dịch chuyển (đã trừ di chuyển của cả người), và độ trượt bàn chân khi chạy.
// Cách chạy: GAME=<thư mục game> node tools/test/do_cung.js </dev/null
const { chromium } = require('playwright'), path = require('path'), G = path.resolve(process.env.GAME || path.join(__dirname, '../../game'));
(async () => {
  setTimeout(() => { console.log('QUÁ GIỜ'); process.exit(1); }, 70000);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 420, height: 260 } });
  p.on('pageerror', e => console.log('LỖI', e.message)); await p.goto('file://' + G + '/index.html'); await p.waitForFunction(() => typeof titleScene !== 'undefined' && titleScene, null, { timeout: 50000 });
  console.log(JSON.stringify(await p.evaluate(async () => {
    const s = newSave('lam', 'A', 0); s.cn.p0 = 1; s.map = 'xich3'; s.sm = 27440; s.st = { hp: 26, ki: 26, dmg: 26 }; s.sk = s.sk.map(() => 1); startGame(s); await new Promise(r => setTimeout(r, 1500)); window.requestAnimationFrame = () => 0; UI.modal = null;
    const st = () => { for (const f of foes) f.m.dispose(); foes = []; P1.hp = ST.hp; P1.ki = ST.ki; update(1 / 60); }, A = P1.m.mesh.geometry.attributes.position, R = {};
    const go = (n, k) => { let D = 0, still = 0, slip = 0, sn = 0, o = A.array.slice(), of = null; for (let i = 0; i < n; i++) { st(); const a = A.array; let d = 0; for (let j = 0; j < a.length; j += 3) d += Math.hypot(a[j] - o[j], a[j + 1] - o[j + 1]); d = d / (a.length / 3) * 1000 / 3.3; D += d; if (d < .25) still++; o = a.slice(); if (k) { const B = P1.m.B, w = [10, 13].map(q => [P1.m.root.position.x + B[q][0] * (HERO_H / HR), B[q][1]]); if (of) w.forEach((v, q) => { if (v[1] < 27 && of[q][1] < 27) { slip += Math.abs(v[0] - of[q][0]) / S; sn++; } }); of = w; } } return { doi: +(D / n).toFixed(2), dungIm: Math.round(still / n * 100) + '%', ...(k ? { truot: +(slip / Math.max(1, sn)).toFixed(2) } : {}) }; };
    P1.x = 900; go(90); R.dung = go(180); keys.right = 1; go(40); R.chay = go(90, 1); keys.right = 0; go(60); keys.atk = 1; go(27); R.danh = go(162); keys.atk = 0; go(30); R.thuThe = go(90); go(260); keys.up = 1; go(25); R.bay = go(70); keys.up = 0; return R;
  }))); process.exit(0);
})();
