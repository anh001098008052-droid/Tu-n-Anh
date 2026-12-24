/* node sanh_chinh.js <thư mục game> : màn hình chính phải có màu, tranh nền phải dọn sạch khi vào game và quay ra, chữ không tràn ô */
const { chromium } = require('playwright'), path = require('path'), dir = path.resolve(process.argv[2] || process.env.GAME || path.join(__dirname, '../../game'));
let sai = 0, n = 0; const kt = (t, d, x = '') => { n++; if (!d) sai++; console.log((d ? 'đạt  ' : 'HỎNG ') + t + (d ? '' : '  ' + x)); };
(async () => {
  setTimeout(() => { console.log('QUÁ GIỜ'); process.exit(1); }, 110000);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 844, height: 390 } }), loi = [];
  p.on('pageerror', e => loi.push(e.message)); await p.goto('file://' + dir + '/index.html'); await p.waitForFunction(() => typeof titleScene !== 'undefined' && titleScene || typeof P !== 'undefined' && P && P1, null, { timeout: 60000 });
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; $('load').hidden = true; UI.fade = f => f(); if (!titleScene) showTitle(); });
  const mau = () => p.evaluate(() => { for (let i = 0; i < 20; i++) titleStep(1 / 60); drawFrame(); const g = R3.domElement, c = document.createElement('canvas'); c.width = 80; c.height = 40; const x = c.getContext('2d'); x.drawImage(g, 0, 0, 80, 40); const d = x.getImageData(0, 0, 80, 40).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]); return s / 3200; });
  let m = await mau(); kt('màn hình chính có màu, không bị đen trắng', m > 25, 'độ màu ' + m.toFixed(1));
  const dem = () => p.evaluate(() => { const L = scene.children; return { an: L.filter(o => !o.visible && !o.isLight).length, tranh: L.filter(o => o.isMesh && o.material?.isMeshBasicMaterial && o.material.fog === false && o.material.toneMapped === false && o.geometry?.type === 'PlaneGeometry').length }; });
  for (const [w, h] of [[844, 390], [667, 375], [390, 844], [360, 640], [1280, 720]]) for (const kieu of ['chon', 'tao']) {
    await p.setViewportSize({ width: w, height: h });
    const r = await p.evaluate(k => { k === 'chon' ? showSlots() : showMake(0); const T = $('title'), R = [...T.querySelectorAll('h1,.slot,.mk,.mk button:not([hidden] button),input')].filter(e => e.offsetParent).map(e => [e.className || e.tagName, e.getBoundingClientRect()]), o = R.filter(([, r]) => r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1).map(x => x[0]); const h = T.querySelector('.ten')?.getBoundingClientRect(), s = T.querySelector('.slotz')?.getBoundingClientRect(); return { o, de: h && s ? h.bottom > s.top + 1 : false, tr: [...T.querySelectorAll('.slot')].some(e => e.scrollWidth > e.clientWidth + 1) }; }, kieu);
    kt(`${w}x${h} ${kieu}: không gì ra ngoài màn hình, không đè nhau`, !r.o.length && !r.de && !r.tr, JSON.stringify(r));
  }
  await p.setViewportSize({ width: 844, height: 390 });
  /* ảnh nền nạp dần nên số ảnh tăng vài vòng đầu: chờ đứng yên 4 vòng liền; rò thật thì không bao giờ đứng */ const L = [], yen = () => L.length > 5 && L.slice(-4).every(q => q.tex <= L[L.length - 4].tex && q.geo <= L[L.length - 4].geo + 1); for (let i = 0; i < 30 && !yen(); i++) { L.push(await p.evaluate(() => { const s = newSave('lam', 'Thử', 2); s.cn.p0 = 1; startGame(s); UI.daily = () => {}; UI.modal = null; for (let i = 0; i < 10; i++) update(1 / 60); drawFrame(); return { tex: R3.info.memory.textures, geo: R3.info.memory.geometries, sky: sky.visible }; })); const d = await dem(); if (!i) kt('vào game: bầu trời và cảnh hiện lại, không còn tranh nền', L[0].sky && !d.tranh, JSON.stringify([L[0], d])); await p.evaluate(() => showTitle()); await mau(); }
  kt('ra vào nhiều lần: số ảnh và lưới đứng yên, sau ' + L.length + ' vòng', yen(), JSON.stringify(L));
  m = await mau(); kt('quay lại màn hình chính vẫn có màu', m > 25, m.toFixed(1)); kt('không lỗi trang', !loi.length, loi.slice(0, 3).join(' | '));
  console.log(`${n - sai}/${n}`); await b.close(); process.exit(sai ? 1 : 0);
})().catch(e => { console.log('LỖI', e.message); process.exit(1); });
