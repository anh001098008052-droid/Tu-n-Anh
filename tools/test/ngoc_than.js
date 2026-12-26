// Bản gộp: chuyển 5, 6, 5 món thần, ngọc găng của Codex, chỉ số không cộng lặp, tháo găng rồi tải lại.
// Cách chạy: GAME=<bản dựng từ ban_thu.py> node tools/test/ngoc_than.js </dev/null
const { chromium } = require('playwright'), path = require('path'), G = path.resolve(process.env.GAME);
(async () => {
  setTimeout(() => { console.log('QUÁ GIỜ'); process.exit(1); }, 80000); let sai = 0; const ok = (t, v, x = '') => { if (!v) sai++; console.log(v ? 'ĐẠT ' : 'HỎNG', t, x); };
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 844, height: 390 } }), er = []; p.on('pageerror', e => er.push(e.message));
  const san = () => p.waitForFunction(() => typeof P !== 'undefined' && P && P1?.m && W?.map, null, { timeout: 40000 }); await p.goto('file://' + G + '/index.html'); await san();
  const R = await p.evaluate(() => {
    const o = {}, raf = requestAnimationFrame; window.requestAnimationFrame = () => 0; const near = (a, b) => Math.abs(a / b - 1) < .001, st = () => { recalc(); return [ST.hp, ST.dmg, ST.def]; }, S5 = GODP.slice(0, 5), k = 'long';
    P.st = { hp: 100, ki: 100, dmg: 100 }; P.bag = []; for (const s of GODP) P.eq[s] = S5.includes(s) ? mkGod(s, k, 11) : null; const six = mkGod(GODP[5], k, 11);
    const a = st(); P.eq[GODP[5]] = six; const c = st(), c2 = st(), c3 = st(); P.eq[GODP[5]] = null; const d = st(); o.lap = c.every((v, i) => v === c2[i] && v === c3[i]); o.ve = a.every((v, i) => v === d[i]); o.so = [a.map(fmt), c.map(fmt), d.map(fmt)].join(' | ');
    /* chiêu bộ: 5 món không có, 6 món có */
    enterMap('lam1'); UI.modal = null; for (let i = 0; i < 60; i++) update(.02); const thu = n => { P.eq[GODP[5]] = n > 5 ? six : null; recalc(); const f = foes.find(q => !q.dead); f.hp = f.max = 1e15; P1.x = f.x - 60; GO.cd = 0; hitFoe(f, 1, { kb: 0 }); return GO.cd > 0; }; o.chieu = [thu(5), thu(6), thu(5)];
    /* ngọc: áp đúng một lần, đổi qua lại không dồn */
    const g = P.eq.gang; delete g.forgeRune; const e0 = st(); g.forgeRune = 2; const e2 = st(), e2b = st(); g.forgeRune = 3; const e3 = st(); g.forgeRune = 4; const e4 = st(); delete g.forgeRune; const e5 = st(); o.ngoc = [near(e2[1], e0[1] * 1.08), e2[1] === e2b[1], e3[2] === e0[2] + 12, near(e4[0], e0[0] * 1.1), e5.every((v, i) => v === e0[i])];
    /* hút máu */
    g.forgeRune = 1; recalc(); const f = foes.find(q => !q.dead); f.hp = f.max = 1e15; P1.hp = ST.hp * .2; GO.cd = 9; const h0 = P1.hp, m0 = f.hp; hitFoe(f, 1000, { kb: 0 }); o.hut = [P1.hp - h0, m0 - f.hp]; f.hp = 10; const h1 = P1.hp; hitFoe(f, 1e6, { kb: 0 }); o.du = P1.hp - h1;
    /* tháo găng có ngọc rồi lưu */
    g.forgeRune = 2; recalc(); P.eq.gang = null; P.bag.push(g); o.thao = st(); refreshModel(); save(); window.requestAnimationFrame = raf; return o;
  });
  ok('tính lại nhiều lần không cộng dồn', R.lap); ok('5 → 6 → 5 món, chỉ số về đúng mức cũ', R.ve, R.so); ok('chiêu bộ chỉ có khi đủ 6 món', JSON.stringify(R.chieu) === '[false,true,false]', R.chieu.join()); ok('ngọc cộng đúng một lần, đổi và tháo sạch', R.ngoc.every(Boolean), R.ngoc.join()); ok('hút máu bằng 4% sát thương gây ra', R.hut[0] === Math.floor(R.hut[1] * .04), R.hut.join(' / ')); ok('đánh dư không hồi thêm', R.du === 0, R.du);
  await p.reload(); await san(); const Q = await p.evaluate(() => { recalc(); const g = P.bag.find(q => q.slot === 'gang'), o = { ng: g?.forgeRune, th: g?.th, eq: !P.eq.gang, st: [ST.hp, ST.dmg, ST.def], mau: P1.m.L.runeColor || null }; wear(g); recalc(); refreshModel(); o.sau = [P.eq.gang?.forgeRune, P1.m.L.runeColor, ST.dmg]; return o; });
  ok('tháo găng có ngọc rồi tải lại: găng trong túi giữ ngọc và bộ thần', Q.eq && Q.ng === 2 && Q.th === 'long', JSON.stringify([Q.ng, Q.th])); ok('găng trong túi không cộng chỉ số, không hiện vòng ngọc', !Q.mau && Q.st.every((v, i) => v === R.thao[i])); ok('mặc lại: ngọc và vòng ngọc trở lại', Q.sau[0] === 2 && !!Q.sau[1] && Q.sau[2] > Q.st[1], Q.sau.join()); 
  const X = await p.evaluate(() => { const L = [9, '2', -1, 1.5, null, {}].map(v => { const d = JSON.parse(JSON.stringify(P)); d.eq.gang.forgeRune = v; return fixSave(d).eq.gang.forgeRune; }), d = JSON.parse(JSON.stringify(P)); d.eq.ao.forgeRune = 2; L.push(fixSave(d).eq.ao.forgeRune); return L.map(v => v === undefined); }); ok('mã ngọc lạ hoặc sai ô bị bỏ khi nạp', X.every(Boolean), X.join());
  
  /* hai găng khác ngọc: một đang mặc, một trong túi. Theo dõi từng chiếc bằng mã món, đổi chỗ qua đúng nút, tải lại sau mỗi lần */
  const hai = () => p.evaluate(() => { recalc(); const L = [P.eq.gang, ...P.bag.filter(q => q.slot === 'gang')].map(g => [g.id, g.forgeRune ?? 0, g.th || '', g.tier, g.plus]); return JSON.stringify([L, P1.m.L.runeColor || '', ST.hp, ST.dmg, ST.def]); }), doi = async id => { await p.evaluate(i => { const e = document.createElement('button'); e.dataset.eq = i; document.body.appendChild(e); e.click(); e.remove(); }, id); };
  const [A, B] = await p.evaluate(() => { P.bag = P.bag.filter(q => q.slot !== 'gang'); const a = mkGod('gang', 'long', 11), b = mkGear('gang', 8, 3); a.forgeRune = 2; b.forgeRune = 4; P.eq.gang = a; P.bag.push(b); recalc(); refreshModel(); save(); return [a.id, b.id]; });
  const t0 = await hai(); await p.reload(); await san(); const t1 = await hai(); await doi(B); const t2 = await hai(); await p.reload(); await san(); const t3 = await hai(); await doi(A); const t4 = await hai(); const g = t => JSON.parse(t)[0].map(v => v.slice(0, 2)).join(' ; ');
  ok('hai găng khác ngọc: tải lại giữ đúng từng chiếc', A !== B && t0 === t1, g(t1)); ok('đổi chỗ: ngọc đi theo đúng chiếc găng', g(t2) === `${B},4 ; ${A},2` && t2 !== t1, g(t2)); ok('đổi chỗ rồi tải lại: từng món và chỉ số giữ nguyên', t2 === t3); ok('đổi về: trở lại đúng như ban đầu', t4 === t0);
  ok('không lỗi trang', !er.length, er.join(' | '));
  console.log(sai ? sai + ' mục hỏng' : 'ĐẠT HẾT'); process.exit(sai ? 1 : 0);
})();
