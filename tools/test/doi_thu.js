/* Đổi qua lại giữa thú cưỡi hai bên lúc đang bay: người phải đang bay thật và trong cảnh chỉ có đúng một mô hình, đúng loại,
   ngay sau khi đổi một bước và sau 30 bước, đủ mọi chiều. GAME=<bản gộp với Codex> node tools/test/doi_thu.js */
const { chromium } = require('playwright'); (async () => {
  setTimeout(() => { console.log('QUÁ GIỜ'); process.exit(1); }, 90000); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 320, height: 200 } }), er = []; p.on('pageerror', e => er.push(e.message));
  await p.goto('file://' + require('path').resolve(process.env.GAME) + '/index.html'); await p.waitForFunction(() => typeof P !== 'undefined' && P && P1, null, { timeout: 50000 });
  const R = await p.evaluate(() => {
    window.requestAnimationFrame = () => 0; UI.daily = () => {}; UI.modal = null; P.tl.on = ''; P.auto = false; recalc(); update(.033);
    /* ghi mọi mô hình thú được dựng, kể cả biến riêng phía Codex */
    const M = [], bo = (f, ten, goc) => (...a) => { const o = f(...a); M.push([ten(a[0]), goc(o)]); return o; }, C = { lanDo: 'rideLan', diepNgoc: 'rideDiep', huouSen: 'rideLoc', thoTrang: 'rideTho' };
    spBody = bo(spBody, k => C[k] || k, o => o.root); thuMake = bo(thuMake, k => k, o => o.root); longMake = bo(longMake, k => k === 'hoang' ? 'kiml' : 'hacl', o => o.g);
    const song = () => [...M.filter(([, r]) => r.parent === scene).map(m => m[0]), ...(mountM && mountM.parent === scene ? [mountK] : [])], buoc = (len) => { foes.forEach(f => f.m.dispose()); foes.length = 0; P1.ki = ST.ki; keys.up = len || P1.y < gnd(P1.x) + 120 ? 1 : 0; if (P1.y > gnd(P1.x) + 260) P1.y = gnd(P1.x) + 160; update(.033); UI.modal = null; };
    const L = ['rideLan', 'rideDiep', 'rideLoc', 'rideTho', 'ho', 'phg', 'ca', 'kiml', 'hacl', 'may'], o = []; P.mount = L[0]; recalc(); for (let i = 0; i < 40; i++) buoc();
    for (const a of L) for (const c of L) if (a !== c) { P.mount = a; for (let i = 0; i < 4; i++) buoc(); const bay0 = !P1.on; P.mount = c; recalc(); buoc(1); const s1 = song(), b1 = !P1.on && P1.air > 0; for (let i = 0; i < 29; i++) buoc(); const s2 = song(), b2 = !P1.on && P1.y > gnd(P1.x) + 20; o.push([a + ' → ' + c, bay0 && b1 && b2, s1.join('+'), s2.join('+'), s1.length === 1 && s1[0] === c && s2.length === 1 && s2[0] === c]); }
    P.mount = 'ho'; for (let i = 0; i < 5; i++) buoc(); P.mount = null; recalc(); buoc(); o.push(['ho → tự bay', !P1.on, song().join('+') || 'không', '', song().length === 0]); keys.up = 0; return o;
  });
  const x = R.filter(r => !r[1] || !r[4]); x.slice(0, 12).forEach(r => console.log('HỎNG', JSON.stringify(r))); console.log(`${R.length - x.length}/${R.length} lượt đổi đạt`, er.length ? 'LỖI TRANG ' + er[0] : 'không lỗi trang'); process.exit(x.length || er.length ? 1 : 0);
})();
