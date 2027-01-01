/* Đi hết 30 nhiệm vụ quyển hai theo luật thật: gặp đúng người ở đúng bản đồ, hạ quái, gom đồ, cường hóa, đánh boss, nhận thưởng.
   Lời thoại được bấm nhanh, máu và sát thương được nâng để chạy kịp. Chạy: node tools/test/quyen2.js [lam|luc|xich]; GAME=<bản dựng> để thử bản khác */
const { chromium } = require('playwright'), path = require('path'), G = path.resolve(process.env.GAME || path.join(__dirname, '../../game')), TOC = process.argv[2] || 'lam';
(async () => {
  setTimeout(() => { console.log('QUÁ GIỜ'); process.exit(1); }, 85000); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 640, height: 360 } }), er = []; p.on('pageerror', e => er.push(e.message));
  await p.goto('file://' + G + '/index.html'); await p.waitForFunction(() => typeof titleScene !== 'undefined' && (titleScene || typeof P !== 'undefined' && P), null, { timeout: 50000 });
  const R = await p.evaluate(toc => {
    OPT.q = 0; OPT.cut = 0; const s = newSave(toc, 'Thử', 2); s.cn.p0 = 1; s.q = QI.i1; s.sm = 6e10; s.st = { hp: 150, ki: 100, dmg: 150 }; startGame(s); window.requestAnimationFrame = () => 0; UI.daily = () => { }; const o = [], step = t => { for (let i = 0; i < t / .04; i++) update(.04); };
    const xong = () => { for (let i = 0; i < 400; i++) { if (UI.modal === 'card') { UI.cardEnd(); continue; } if (UI.modal === 'scene' && UI.sc) { const q = UI.sc; if (q.ask) q.pick(i % 2); else { q.typing = 0; UI.scNext(); } continue; } if (UI.modal && UI.modal !== 'play') UI.close(); if (!UI.modal) return 1; } return 0; };
    let i0 = -1; for (let n = 0; n < 40 && curQ(); n++) {
      const q = curQ(), i = P.q, tui = P.bag.length; if (i === i0) { o.push(['HỎNG', q.id, q.n, 'đứng yên']); break; } i0 = i; let why = ''; xong(); const m = goMap(q), meet = q.t === 'find' || q.t === 'talk';
      if (m) { if (!canEnter(m)) { o.push(['HỎNG', q.id, q.n, 'bản đồ còn khóa ' + m]); break; } enterMap(m); xong(); step(.4); }
      if (q.t === 'kill' || q.t === 'collect') { for (let t = 0; t < 900 && !qDone(); t++) { const f = foes.find(f => !f.dead && !f.boss); if (f) hitFoe(f, 1e13, { kb: 0 }); update(.04); if (UI.modal) xong(); } }
      else if (q.t === 'boss') { for (let t = 0; t < 100 && !foes.some(f => f.id === q.boss); t++) update(.04); const f = foes.find(f => f.id === q.boss); if (!f) why = 'không thấy boss'; for (let t = 0; t < 400 && f && !qDone(); t++) { P1.hp = ST.hp; f.inv = 0; hitFoe(f, 1e14, { kb: 0 }); update(.04); if (UI.modal) xong(); } }
      else if (q.t === 'upgrade') { for (let t = 0; t < 40 && !qDone(); t++) ev('upgrade'); } else if (!meet) why = 'loại nhiệm vụ lạ ' + q.t;
      if (!meet && !qDone()) { o.push(['HỎNG', q.id, q.n, why || `mới ${P.qp}/${q.c}`]); break; }
      if (!q.auto) { const k = q.t === 'find' ? q.who : q.at || 'truong'; if (q.t !== 'find') { enterMap('lam0'); xong(); step(.3); } const c = W.npcs.find(c => c.k === k || c.id === k); if (!c) { o.push(['HỎNG', q.id, q.n, 'không thấy ' + k + ' ở ' + W.map.id + ': ' + W.npcs.map(c => c.k || c.id)]); break; } UI.npcQ(k); } else UI.turnIn();
      xong(); if (P.q !== i + 1) { o.push(['HỎNG', q.id, q.n, 'không nhận được thưởng, modal ' + UI.modal]); break; } o.push(['ĐẠT', q.id, q.n, (P.bag.length - tui > 0 ? '+' + (P.bag.length - tui) + ' món' : '')]);
    }
    const chọn = Object.keys(P.ch).filter(k => /^q2/.test(k)); return { o, het: !curQ(), chon: chọn.length, than: P.bag.filter(g => g.th).length };
  }, TOC);
  const h = R.o.filter(v => v[0] !== 'ĐẠT'); h.forEach(v => console.log(...v)); console.log(TOC, 'đạt', R.o.length - h.length, 'nhiệm vụ, hết truyện:', R.het, ', lựa chọn', R.chon, ', món thần', R.than, er.length ? 'LỖI TRANG ' + [...new Set(er)].join(' | ') : 'không lỗi trang'); process.exit(h.length || !R.het || er.length ? 1 : 0);
})();
