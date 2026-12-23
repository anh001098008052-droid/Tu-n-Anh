/* Niết Bàn rồi tải lại trang thật (page.reload): phải còn sống, còn thời gian chờ, còn cưỡi Phượng Hoàng, và lần gục sau đó là gục thật.
   GAME=<bản gộp, tự vào thẳng hồ sơ thử> node tools/test/niet_ban_tai_lai.js; không có GAME thì thử mã nguồn và tự vào lại ô 0. */
const { chromium } = require('playwright'), path = require('path'); (async () => {
  setTimeout(() => { console.log('QUÁ GIỜ'); process.exit(1); }, 90000); const goc = path.resolve(process.env.GAME || path.join(__dirname, '../../game')), gop = !!process.env.GAME, er = []; let hong = 0;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 320, height: 200 } }); p.on('pageerror', e => er.push(e.message));
  const ok = (n, v, x) => { if (!v) hong++; console.log(v ? 'đạt ' : 'HỎNG', n, x ?? ''); };
  const vao = async moi => { if (gop) await p.waitForFunction(() => typeof P !== 'undefined' && P && P1, null, { timeout: 45000 }); else { await p.waitForFunction(() => typeof titleScene !== 'undefined' && titleScene, null, { timeout: 45000 }); await p.evaluate(m => { const s = m ? newSave('lam', 'Thu', 0) : loadSlot(0); if (m) { s.sm = 5e6; s.mounts = ['phg']; s.q = 5; } startGame(s); }, moi); } await p.evaluate(() => { window.requestAnimationFrame = () => 0; UI.daily = () => {}; UI.modal = null; }); };
  await p.goto('file://' + goc + '/index.html'); await vao(true);
  const a = await p.evaluate(() => { if (!P.mounts.includes('phg')) P.mounts.push('phg'); P.mount = 'phg'; P.niet = 0; recalc(); foes.forEach(f => f.m.dispose()); foes.length = 0; for (let i = 0; i < 20; i++) update(.033); P1.inv = 0; P1.hp = 1; const g = save; let luc = null; save = () => { g(); luc ??= { dead: P1.dead, hp: P1.hp }; }; hitMe(1e12); save = g; return { song: !P1.dead, hp: P1.hp / ST.hp, niet: P.niet, luc }; });
  ok('Niết Bàn cứu, còn 40% máu', a.song && Math.abs(a.hp - .4) < .03, a.hp.toFixed(2)); console.log('      lúc ghi hồ sơ:', JSON.stringify(a.luc));
  await p.reload(); await vao(false);
  const c = await p.evaluate(() => ({ dead: P1.dead, hp: P1.hp / ST.hp, niet: P.niet, con: (P.niet - Date.now()) / 1e3, mount: P.mount, modal: UI.modal, luuHp: 'hp' in P }));
  ok('tải lại xong vẫn sống', !c.dead && c.hp > 0, 'máu ' + Math.round(c.hp * 100) + '%, hồ sơ có lưu máu: ' + c.luuHp); ok('còn đúng mốc chờ', c.niet === a.niet && c.con > 200 && c.con <= 300, Math.round(c.con) + ' giây'); ok('vẫn cưỡi Phượng Hoàng', c.mount === 'phg');
  const d = await p.evaluate(() => { P1.inv = 0; P1.hp = 1; hitMe(1e12); const g = !!P1.dead; P1.dead = 0; P1.hp = 1; P1.inv = 0; P.niet = Date.now() - 1; hitMe(1e12); return [g, !P1.dead]; });
  ok('gục lần nữa sau tải lại là gục thật', d[0]); ok('hết chờ thì cứu lại được', d[1]); console.log(hong ? 'HỎNG ' + hong : 'ĐẠT HẾT', er.length ? 'LỖI TRANG ' + er[0] : 'không lỗi trang'); process.exit(hong || er.length ? 1 : 0);
})();
