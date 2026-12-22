/* CẢNH THOẠI, CHƯƠNG, NHIỆM VỤ PHÂN CẤP, TÚI ĐỒ, QUẢN TRỊ. Bổ sung vào UI. */
const MAIN_C = '#ffd23f', SIDE_C = '#6fc8ff', DAY_C = '#8df07a', ACH_C = '#d7a6ff';
SVG.ad = '<path d="M12 2.5 4 6v6c0 5 4 8 8 9.5 4-1.500 8-4.500 8-9.500V6z"/><path d="m8.500 12 2.500 2.500 4.500-5"/>';
const face = k => k === 'me' ? portrait({ ...curLook(), glove: null }, 'sc' + P.race + P.skin + (P1.form > 0) + (P1.fuse > 0)) : k === 'ni' ? portrait(P.pet ? petLook() : RACES[P.race === 'luc' ? 'lam' : 'luc'].look, 'scni' + (P.pet ? P.pet.race + (P.pet.sm > 4e6) : P.race)) : k === 'rong' ? icon('*7') : k === 'voanh' ? portrait(BOSSES.voanh.look, 'voanh') : portrait(NPCS[k].look, 'n' + k);
const faceBig = k => { faceHD = 1; const u = face(k); faceHD = 0; return u; };
const nameOf = k => k === 'me' ? P.name : k === 'ni' ? P.pet?.name || 'Đứa trẻ lạ' : k === 'rong' ? 'Rồng Mây' : k === 'voanh' ? 'Vô Ảnh' : NPCS[k].n;
const colOf = k => NCOL[k] || NPCS[k]?.c || '#ffffff';
/* tiến độ phụ tuyến */
const sideS = k => (P.sq[k] = P.sq[k] || { i: 0, on: 0, p: 0, b: 0 }), sideQ = k => SIDES[k].q[sideS(k).i];
const bestPlus = () => Math.max(0, ...Object.values(P.eq).concat(P.bag).map(g => g?.plus || 0));
const sideP = k => { const q = sideQ(k), s = sideS(k); return q ? Math.min(q.c, q.t === 'cnt' ? Math.max(0, P[q.k] - s.b) : q.t === 'plus' ? bestPlus() : s.p) : 0; };
const sideOpen = k => { const q = sideQ(k); return q && P.q >= QI[q.need]; }, sideReady = k => sideS(k).on && sideP(k) >= sideQ(k).c;
/* việc hằng ngày */
function dayTasks() {
  if (P.dl?.d !== today()) { const b = {}; DAILY.forEach(x => b[x[0]] = P[x[0]]); P.dl = { d: today(), b, g: {} }; }
  const R = rng(P.dl.d), L = []; let n = 0; while (L.length < 3 && n++ < 60) { const t = DAILY[Math.floor(R() * DAILY.length)]; if (!L.some(x => x[0] === t[0]) && (t[0] !== 'bosses' || P.q > QI.a10)) L.push(t); }
  return L.map((t, i) => ({ i, n: t[2], c: t[1], gem: t[3], p: Math.min(t[1], Math.max(0, P[t[0]] - (P.dl.b[t[0]] || 0))), g: P.dl.g[i] }));
}
const goMap = q => q.map ? H(q.map) : q.boss ? Object.values(MAPS).find(m => m.boss === (q.boss === 'BH' ? homeBoss() : q.boss))?.id : null;

Object.assign(UI, {
  /* ---------- Cảnh thoại ---------- */
  scene(L, done, rw, replay) {
    if (!L?.length) return done?.(); for (const k in keys) keys[k] = 0; $('dlg').hidden = $('paper').hidden = true; this.modal = 'scene'; document.body.classList.add('cine'); this.sc = { L: [...L], i: -1, done, rw, replay }; this.scNext();
  },
  scNext() {
    const s = this.sc; if (!s) return; if (s.typing) { s.typing = 0; return; } if (s.ask) return;
    const pass = l => !(Array.isArray(l) && l[0] !== '?' && typeof l[2] === 'string') || (l[2] === 'race' ? P.race : P.ch[l[2]] || 0) === l[3]; let l; do { l = s.L[++s.i]; } while (l && !pass(l));
    if (!l) return this.scEnd(); const e = $('scene'); e.hidden = false; const last = !s.L.slice(s.i + 1).some(pass), B = $('scB');
    if (l[0] === '?') {
      const pickIt = n => { if (!s.replay) P.ch[l[1]] = n; s.ask = 0; s.L.splice(s.i + 1, 0, ['me', l[2][n][0]], ...l[2][n][1]); this.scNext(); };
      if (s.replay) return pickIt(P.ch[l[1]] || 0); s.ask = 1; $('scT').textContent = 'Bạn sẽ nói gì?'; $('scN').hidden = true; e.className = 'ask'; B.innerHTML = l[2].map((o, i) => `<button class="opt" data-pick="${i}">${esc(qText(o[0]))}</button>`).join(''); s.pick = pickIt; return;
    }
    const who = Array.isArray(l) ? l[0] || null : null, t = qText(Array.isArray(l) ? l[1] : l); e.className = who ? who === 'me' ? 'me' : 'other' : 'narr'; $('scN').hidden = !who; if (who) { $('scN').textContent = nameOf(who); e.style.setProperty('--c', colOf(who)); $('scI').src = faceBig(who); }
    B.innerHTML = `${last && s.rw ? `<div class="rw">${this.rw(s.rw)}</div>` : ''}<span><button class="skip" data-scskip>Bỏ qua</button><button class="bt" data-scnext>${last ? s.rw ? 'Nhận thưởng' : 'Đóng' : 'Tiếp'}</button></span>`;
    const T = $('scT'); T.innerHTML = [...t].map(c => `<i>${esc(c)}</i>`).join(''); const C = T.children, t0 = performance.now(); s.typing = 1; const run = () => { if (this.sc !== s || T.children !== C) return; const n = s.typing ? Math.min(C.length, Math.floor((performance.now() - t0) / 17)) : C.length; for (let k = s.shown || 0; k < n; k++) C[k].className = 'v'; s.shown = n; if (n < C.length) requestAnimationFrame(run); else s.typing = 0; }; s.shown = 0; run();
  },
  scSkip() { const s = this.sc; if (!s || s.ask) return; const j = s.replay ? -1 : s.L.findIndex((l, i) => i > s.i && l[0] === '?'); s.typing = 0; if (j < 0) return this.scEnd(); s.i = j - 1; this.scNext(); },
  scEnd() { const s = this.sc; this.sc = null; $('scene').hidden = true; document.body.classList.remove('cine'); this.modal = null; sfx('ui'); s.done?.(); },
  /* thẻ chương */
  chapter(i, cb) {
    const c = CHAPTERS[i], e = $('card'); this.modal = 'card'; e.innerHTML = `<div><i>${CHAPTERS.map((_, k) => `<b class="${k < i ? 'on' : k === i ? 'now' : ''}"></b>`).join('')}</i><span>Chương ${i + 1}</span><h2>${c.n}</h2><p>${c.d}</p></div>`; e.hidden = false; sfx('level');
    const t = setTimeout(() => this.cardEnd(), 4200); this.cardEnd = () => { clearTimeout(t); this.cardEnd = () => { }; e.hidden = true; this.modal = null; cb?.(); };
  }, cardEnd() { },
  /* ---------- Nhiệm vụ chính ---------- */
  turnIn() { const q = curQ(); if (!q || this.modal && this.modal !== 'dlg') return; this.close(); const meet = q.t === 'talk' || q.t === 'find'; this.scene(meet ? q.say : q.end || (q.auto ? [['ni', 'Xong rồi, sư phụ!']] : [[q.at || 'truong', 'Làm tốt lắm, {TEN}. Đây là phần của con.']]), () => this.advance(q), q.rw); },
  advance(q) {
    P.q++; P.qp = 0; this.give(q.rw); sfx('level'); const n = curQ(); placeQ(1); if (n?.t === 'boss' && W.map.boss && goMap(n) === W.map.id && !foes.some(f => f.id === W.map.boss && !f.dead)) { spawnBoss(W.map.boss, W.map.w - 330, W.map.tier); shake(.5); sfx('roar'); } ev('x'); save(); const go = () => { if (n && n.t !== 'talk' && n.t !== 'find') this.scene(n.say, () => this.quest()); this.quest(); };
    if (!n) return this.scene([['ni', 'Hết chuyện rồi, nhưng đường vẫn còn dài. Đi đâu nữa không sư phụ?']], () => this.banner('Hoàn thành cốt truyện', '#ffd23f')); n.ch !== q.ch ? this.chapter(n.ch, go) : go();
  },
  autoT(n) { const q = curQ(); if (!q?.auto || !qDone() || this.modal || P1.dead || tower || arena) { this.at = 0; return; } this.at = this.at || n; if (n - this.at > (q.t === 'boss' ? 2600 : 1300)) { this.at = 0; this.turnIn(); } },
  quest() {
    const q = curQ(), d = qDone(), T = $('track'), meet = q && (q.t === 'talk' || q.t === 'find'), sides = Object.keys(SIDES).filter(k => sideS(k).on); T.className = d || q?.t === 'talk' ? 'done' : '';
    const h = `${q ? `<small><u style="--c:${MAIN_C}">Chính</u>Chương ${q.ch + 1}, bước ${q.k + 1}/${CHAPTERS[q.ch].q.length}</small><b>${q.n}</b><span>${d ? q.auto ? 'Hoàn thành!' : `Xong! Về gặp ${NPCS[q.at || 'truong'].n}` : qText(q.d)}${q.c ? ` <em>${Math.min(P.qp, q.c)}/${q.c}</em>` : ''}</span>${q.c ? `<s><i style="transform:scaleX(${Math.min(1, P.qp / q.c)})"></i></s>` : ''}` : `<small><u style="--c:${MAIN_C}">Chính</u>Đã xong ${CHAPTERS.length} chương</small><b>Tự do phiêu lưu</b><span>Tháp Vô Tận: kỷ lục tầng ${P.tower}</span>`}${sides.slice(0, 2).map(k => `<span class="sd"><u style="--c:${SIDE_C}">Phụ</u>${sideReady(k) ? `Xong! Về gặp ${NPCS[k].n}` : `${sideQ(k).n} <em>${sideP(k)}/${sideQ(k).c}</em>`}</span>`).join('')}${P.side ? `<span class="sd"><u style="--c:#ffb06a">Vặt</u>${MAPS[P.side.map].n} <em>${Math.min(P.side.p, P.side.c)}/${P.side.c}</em></span>` : ''}`;
    if (h !== this.qh) T.innerHTML = this.qh = h;
  },
  /* NPC trong làng: ưu tiên trả nhiệm vụ, rồi phụ tuyến, rồi chức năng */
  npcQ(k) {
    const q = curQ(); if (q && (q.t === 'find' ? k === q.who : k === (q.at || 'truong') && (q.t === 'talk' || qDone()))) { this.turnIn(); return 1; }
    if (CAST[k] || !NPCS[k] || k === 'rong') { if (NPCS[k] && !SIDES[k] && k !== 'truong') return 1; }
    if (SIDES[k] && sideReady(k)) { const s = sideS(k), x = sideQ(k); this.scene([[k, x.end]], () => { s.i++; s.on = s.p = 0; this.give({ ...RW(Math.min(this.shopT(), 11) * .97, x.rw) }); sfx('level'); this.quest(); save(); }, x.rw); return 1; }
  },
  sideBtn(k) { if (!SIDES[k] || !sideOpen(k)) return []; const x = sideQ(k), s = sideS(k); return s.on ? [] : [[`Việc riêng: ${x.n}`, () => { this.close(); this.scene([[k, x.say]], () => { s.on = 1; s.p = 0; s.b = P[x.k] || 0; toast('Nhận phụ tuyến: ' + x.n, 'good'); this.quest(); save(); }); }]]; },
  /* ---------- Bảng nhiệm vụ ---------- */
  p_nvu() {
    const t = this.nt || 'main', D = dayTasks(), sideN = Object.keys(SIDES).filter(k => sideReady(k)).length, dayN = D.filter(x => x.p >= x.c && !x.g).length, achN = ACHS.filter(a => !P.ach[a[0]] && a[3](P) >= a[4]).length;
    const tab = (k, n, c, b) => `<button data-nt="${k}" class="${k === t ? 'on' : ''}" style="--c:${c}">${n}${b ? `<sup>${b}</sup>` : ''}</button>`;
    return `<div class="lv">${tab('main', 'Chính tuyến', MAIN_C)}${tab('side', 'Phụ tuyến', SIDE_C, sideN)}${tab('ky', 'Hồ sơ', '#ffb8d2')}${tab('day', 'Hằng ngày', DAY_C, dayN)}${tab('ach', 'Thành tựu', ACH_C, achN)}</div>${this['q_' + t](D)}`;
  },
  q_main() {
    const q = curQ(), done = P.q, cur = q ? q.ch : CHAPTERS.length, dest = q && goMap(q), chap = c => {
      const st = done >= c.b ? 'xong' : c.i === cur ? 'dang' : 'khoa', n = clamp(done - c.a, 0, c.q.length); if (st === 'khoa') return `<div class="ch lock"><header><b>${c.i + 1}</b><div><h4>Chương ${c.i + 1}</h4><p>Hoàn thành chương trước để mở.</p></div></header></div>`;
      return `<details class="ch ${st}" ${st === 'dang' ? 'open' : ''}><summary><header><b>${st === 'xong' ? '✓' : c.i + 1}</b><div><h4>${c.n}</h4><p>${c.d}</p></div><span>${n}/${c.q.length}</span></header><s><i style="transform:scaleX(${n / c.q.length})"></i></s></summary><ol>${c.q.map((x, k) => { const j = c.a + k, s = j < done ? 'ok' : j === done ? 'now' : 'no'; return `<li class="${s}"><u></u><div>${s === 'no' ? '<span>Chưa mở</span>' : `<b>${x.n}</b>${s === 'now' ? `<span>${qText(x.d)}${x.c ? ` <em>${Math.min(P.qp, x.c)}/${x.c}</em>` : ''}</span>` : ''}`}</div>${s === 'ok' ? `<button class="re" data-replay="${x.id}">Xem lại</button>` : ''}</li>`; }).join('')}</ol></details>`;
    };
    return `${q ? `<div class="qnow"><small>Đang làm, chương ${q.ch + 1}, bước ${q.k + 1}/${CHAPTERS[q.ch].q.length}</small><h3>${q.n}</h3><p>${qDone() ? `Đã xong. ${q.auto ? '' : 'Về gặp ' + NPCS[q.at || 'truong'].n + ' để nhận thưởng.'}` : qText(q.d)}</p>${q.c ? `<s><i style="transform:scaleX(${Math.min(1, P.qp / q.c)})"></i></s><em>${Math.min(P.qp, q.c)}/${q.c}</em>` : ''}<footer><div class="rw">${this.rw(q.rw)}</div>${!q.auto && (qDone() || q.t === 'talk') || !dest ? '<button class="bt" data-home>Về làng</button>' : `<button class="bt" data-go="${dest}" ${W.map.id === dest ? 'disabled' : ''}>${W.map.id === dest ? 'Đang ở đây' : 'Tới ' + MAPS[dest].n}</button>`}</footer></div>` : `<div class="qnow"><h3>Bầu trời đủ sao</h3><p>Bạn đã đi hết ${CHAPTERS.length} chương. Gặp Già Làng nếu muốn chuyển sinh, hoặc bấm vào một chương để xem lại.</p></div>`}${CHAPTERS.map(chap).join('')}`;
  },
  q_side() {
    const s = P.side; return Object.entries(SIDES).map(([k, S]) => { const st = sideS(k), x = sideQ(k), op = sideOpen(k), d = x && goMap(x); return `<div class="sq" style="--c:${S.c}"><img src="${face(k)}" alt=""><div><h4>${S.n}</h4><i>${S.q.map((_, i) => `<b class="${i < st.i ? 'on' : i === st.i ? 'now' : ''}"></b>`).join('')}</i>${!x ? '<p>Đã trọn vẹn câu chuyện này.</p>' : !op ? `<p>Mở khi tới chương ${QUESTS[QI[x.need]].ch + 1}, bước ${QUESTS[QI[x.need]].k + 1}.</p>` : `<p><strong>${x.n}</strong>: ${st.on ? qText(x.d) + ` <em>${sideP(k)}/${x.c}</em>` : `gặp ${NPCS[k].n} trong làng để nhận.`}</p>`}</div>${!x || !op ? '' : !st.on || sideReady(k) ? '<button class="bt" data-home>Về làng</button>' : d ? `<button class="bt s" data-go="${d}">Tới đó</button>` : ''}</div>`; }).join('') + `<h3>Việc vặt, làm bao nhiêu cũng được</h3>${s ? `<div class="row"><div><b>Dọn quái ở ${MAPS[s.map].n}</b><p>Thưởng ${fmt(this.sideRw(s).g)} vàng, ${fmt(this.sideRw(s).t)} tiềm năng, 2 hồng ngọc <em>${Math.min(s.p, s.c)}/${s.c}</em></p></div>${s.p >= s.c ? '<button class="bt" data-sidew>Nhận thưởng</button>' : `<button class="bt s" data-go="${s.map}">Tới đó</button><button class="bt s" data-sidex>Bỏ</button>`}</div>` : `<div class="row"><div><b>Nhận việc mới</b><p>Đã xong ${P.sides} việc.</p></div><button class="bt" data-siden ${P.q < 2 ? 'disabled' : ''}>Nhận</button></div>`}`;
  },
  /* tờ nhật ký vừa nhặt: hiện phía trên, không dừng trận, chạm để tắt */
  paper(i) { const e = $('paper'), t = NOTES[i][2]; e.innerHTML = `<b>Nhật ký người canh sao, trang ${i + 1}</b><p>${t}</p><small>Đọc lại ở Nhiệm vụ, Hồ sơ</small>`; e.hidden = false; e.onclick = () => { e.hidden = true; }; clearTimeout(this.pt); this.pt = setTimeout(() => { e.hidden = true; }, 5000 + t.length * 45); },
  /* hồ sơ: nhân vật, dấu ấn lựa chọn, trang nhật ký */
  q_ky() {
    const has = id => !id || P.q > QI[id], pick1 = []; CHAPTERS.forEach(c => c.q.forEach(q => { if (P.q > QI[q.id]) [...q.say, ...(q.end || [])].forEach(l => { if (Array.isArray(l) && l[0] === '?' && P.ch[l[1]] !== undefined) pick1.push([q.n, l[2][P.ch[l[1]]][0]]); }); }));
    const nk = NOTES.filter(n => P.nk[n[0]]).length;
    return `<h3>Nhân vật</h3><div class="ppl">${PEOPLE.map(([k, r, L]) => { const on = L.filter(x => has(x[0])), l = on[on.length - 1]; return l ? `<article style="--c:${colOf(k)}"><img src="${face(k)}" alt=""><div><h4>${esc(nameOf(k))}</h4><small>${r}</small><i>${L.map((_, i) => `<b class="${i < on.length ? 'on' : ''}"></b>`).join('')}</i><p>${l[1]}</p></div></article>` : '<article class="no"><b>?</b><div><h4>Chưa gặp</h4><p>Đi tiếp cốt truyện để mở.</p></div></article>'; }).join('')}</div>
    <h3>Bạn đã chọn</h3>${pick1.length ? `<div class="chs">${pick1.map(([a, b]) => `<p><small>${a}</small>${qText(b)}</p>`).join('')}</div>` : '<p class="hint">Chưa có lựa chọn nào. Những gì bạn nói sẽ được nhắc lại về sau.</p>'}
    <h3>Nhật ký người canh sao ${nk}/${NOTES.length}</h3><p class="hint">Mỗi vùng đất giấu một trang giấy phát sáng.</p><div class="nts">${NOTES.map(([m, , t], i) => P.nk[m] ? `<details><summary>Trang ${i + 1}</summary><p>${t}</p></details>` : `<p class="no">Trang ${i + 1}: ${canEnter(H(m)) ? 'ở ' + MAPS[H(m)].n : 'chưa mở'}</p>`).join('')}</div>`;
  },
  q_day(D) { const all = D.every(x => x.g); return `<p class="hint">Đổi mới lúc nửa đêm. Xong cả ba để mở rương ngày.</p>${D.map(x => `<div class="row"><div><b>${x.n}</b><s style="--c:${DAY_C}"><i style="transform:scaleX(${x.p / x.c})"></i></s><p><em>${x.p}/${x.c}</em>, thưởng ${x.gem} hồng ngọc và vàng</p></div>${x.g ? '<span class="up">Đã nhận</span>' : `<button class="bt" data-dayt="${x.i}" ${x.p >= x.c ? '' : 'disabled'}>Nhận</button>`}</div>`).join('')}<div class="row"><div><b>Rương ngày</b><p>10 hồng ngọc, 10 Đá Cường Hóa, 1 Trà Khai Trí</p></div>${P.dl.g.all ? '<span class="up">Đã mở</span>' : `<button class="bt" data-dayt="all" ${all ? '' : 'disabled'}>Mở rương</button>`}</div>`; },
  q_ach() { return `<p class="hint">Đã nhận ${Object.keys(P.ach).length}/${ACHS.length} thành tựu.</p>${ACHS.map((a, i) => ({ a, i, v: a[3](P), d: P.ach[a[0]] })).sort((x, y) => (x.d ? 2 : x.v >= x.a[4] ? 0 : 1) - (y.d ? 2 : y.v >= y.a[4] ? 0 : 1)).map(({ a, i, v, d }) => `<div class="row"><div><b>${a[1]}</b><s style="--c:${ACH_C}"><i style="transform:scaleX(${Math.min(1, v / a[4])})"></i></s><p>${a[2]} <em>${fmt(Math.min(v, a[4]))}/${fmt(a[4])}</em></p></div>${d ? '<span class="up" style="flex:none">Đã nhận</span>' : `<button class="bt" data-ach="${i}" ${v >= a[4] ? '' : 'disabled'}>${a[5]} hồng ngọc</button>`}</div>`).join('')}`; },
  /* ---------- Túi đồ ---------- */
  p_tui() {
    const t = this.bt || 'do'; return `<div class="lv">${[['do', 'Trang bị'], ['vat', 'Vật phẩm'], ['ao', 'Trang phục'], ['cuoi', 'Thú cưỡi']].map(([k, n]) => `<button data-bt="${k}" class="${k === t ? 'on' : ''}" style="--c:var(--gold)">${n}</button>`).join('')}</div>${this['b_' + t]()}`;
  },
  gcell(g, a, on) { const c = P.eq[g.slot], up = !on && (!c || gearMain(g) > gearMain(c)); return `<button class="gi r${g.rar} ${this.sel === g.id ? 'sel' : ''}" ${a} style="--rc:${RARE[g.rar][1]}" aria-label="${gearName(g)}">${icG(g)}${g.plus ? `<u>+${g.plus}</u>` : ''}<small>${g.tier + 1}</small>${up ? '<b class="ar"></b>' : ''}</button>`; },
  b_do() {
    const L = P.bag.filter(g => this.bagF === 'all' || g.slot === this.bagF).sort((a, b) => b.tier * 4 + b.rar * 3 + b.plus - a.tier * 4 - a.rar * 3 - a.plus), all = [...Object.values(P.eq).filter(Boolean), ...P.bag], g = all.find(x => x.id === this.sel), eq = g && P.eq[g.slot] === g, cur = g && P.eq[g.slot], set = Object.keys(SLOTS).map(k => P.eq[k]), sn = Math.max(0, ...set.filter(Boolean).map(x => set.filter(y => y && y.tier === x.tier).length));
    const slot = s => P.eq[s] ? `<div class="sl">${this.gcell(P.eq[s], `data-sel="${P.eq[s].id}"`, 1)}<span>${SLOTS[s][0]}</span></div>` : `<div class="sl"><button class="gi emp" data-bagf="${s}" aria-label="Chưa có ${SLOTS[s][0]}"><img src="${icon(s)}" alt=""></button><span>${SLOTS[s][0]}</span></div>`;
    let d = `<div class="tip"><b>Chọn một món để xem</b><p>Mũi tên xanh là món tốt hơn đồ đang mặc.</p><p>Bộ cùng bậc: ${sn}/5 món${sn === 5 ? ', đang được +10% HP, KI, sát thương' : ', đủ 5 món được +10% HP, KI, sát thương'}.</p></div>`;
    if (g) { const v = x => x.slot === 'bua' ? gearMain(x).toFixed(1).replace('.', ',') : fmt(gearMain(x)), df = cur && !eq ? gearMain(g) / gearMain(cur) - 1 : 0; d = `<div class="card r${g.rar}" style="--rc:${RARE[g.rar][1]}"><header><div class="gi r${g.rar}">${icG(g)}</div><div><h4>${gearName(g)}</h4><p><i>${RARE[g.rar][0]}</i> Bậc ${g.tier + 1}${eq ? ', đang mặc' : ''}</p></div></header><dl><div><dt>${SLOTS[g.slot][1]}</dt><dd>+${v(g)}${df ? ` <span class="${df > 0 ? 'up' : 'dn'}">${df > 0 ? '+' : ''}${Math.round(df * 100)}%</span>` : ''}</dd></div>${Object.entries(g.op).map(([k, n]) => `<div><dt>${OPTS[k]}</dt><dd>+${n}%</dd></div>`).join('')}</dl>${cur && !eq ? `<p class="cmp">Đang mặc: <b style="color:${RARE[cur.rar][1]}">${gearName(cur)}</b>, ${SLOTS[g.slot][1]} +${v(cur)}</p>` : ''}<div class="bts">${eq ? `<button class="bt s" data-uneq="${g.slot}">Tháo ra</button>` : `<button class="bt" data-eq="${g.id}">Mặc vào</button><button class="bt r" data-sell="${g.id}">Bán ${fmt(gearSell(g))}</button>`}</div></div>`; }
    return `<div class="inv ${g ? 'has' : ''}"><div><div class="doll"><div>${['ao', 'quan', 'bua'].map(slot).join('')}</div><figure><img src="${portrait(curLook(), 'full' + P.race + P.skin + (P1.form > 0) + (P1.fuse > 0) + (P.eq.gang?.tier ?? '') + (P.eq.ao?.tier ?? ''), 1)}" alt=""><figcaption>${esc(P.name)}</figcaption></figure><div>${['gang', 'giay'].map(slot).join('')}</div></div><div class="q4">${[['HP', ST.hp], ['KI', ST.ki], ['Sát thương', ST.dmg], ['Giáp', ST.def]].map(([a, b]) => `<div>${a}<b>${fmt(b)}</b></div>`).join('')}</div>${g ? '' : d}</div>${g ? d : ''}
    <div><div class="bts" style="margin:0 0 9px"><button class="bt" data-best>Mặc đồ tốt nhất</button><button class="bt s" data-junk>Bán đồ Thường, Tốt</button></div><div class="fl">${[['all', 'Tất cả'], ...Object.entries(SLOTS).map(([k, v]) => [k, v[0]])].map(([k, n]) => `<button data-bagf="${k}" class="${k === this.bagF ? 'on' : ''}">${n}</button>`).join('')}<span>${P.bag.length}/48</span></div><div class="gg">${L.map(x => this.gcell(x, `data-sel="${x.id}"`)).join('')}${Array.from({ length: Math.max(0, 24 - L.length) }, () => '<div class="gi no"></div>').join('')}</div></div></div>`;
  },
  b_vat() {
    const use = k => `<div class="row"><div class="gi r2" style="--rc:#8a5ed0"><img src="${icon(k)}" alt=""><small>${fmt(P.it[k])}</small></div><div><b>${ITEMS[k].n}</b><p>${ITEMS[k].d}</p></div>${k === 'da' ? '' : `<button class="bt" data-use="${k}" ${P.it[k] ? '' : 'disabled'}>Dùng</button>`}</div>`, n = P.stars.filter(x => x).length;
    return `<h3>Thất Tinh Ngọc ${n}/7</h3><div class="stars">${P.stars.map((n, i) => `<div class="ic ${n ? '' : 'no'}"><img src="${icon('*' + (i + 1))}" alt="Ngọc ${i + 1} sao">${n > 1 ? `<i>${n}</i>` : ''}</div>`).join('')}</div><p class="hint">${n === 7 ? 'Đã đủ bảy viên. Về làng, tới Đàn Triệu Rồng.' : 'Boss và Thợ Săn Ngọc hay giữ ngọc, quái thường cũng có thể rơi.'}</p><h3>Vật phẩm</h3>${['hat', 'no', 'tri', 'da'].map(use).join('')}`;
  },
  b_ao() { return `<div class="wd">${['', ...P.skins].map(k => { const on = (P.skin || '') === k; return `<button class="${on ? 'on' : ''}" data-skin="${k}"><img src="${k ? portrait({ ...RACES[P.race].look, ...SKINS[k].look }, 'fsk' + P.race + k, 1) : portrait(RACES[P.race].look, 'f0' + P.race, 1)}" alt=""><b>${k ? SKINS[k].n : 'Trang phục gốc'}</b><span>${k ? Object.entries(SKINS[k].b).map(([a, v]) => `${OPTS[a]} +${v}%`).join(', ') : RACES[P.race].name}</span><i>${on ? 'Đang mặc' : 'Mặc'}</i></button>`; }).join('')}</div>`; },
  b_cuoi() { return P.mounts.length ? ['', ...P.mounts].map(k => `<div class="row">${k ? `<div class="gi r3" style="--rc:#ffb52e"><img src="${icon(k)}" alt=""></div>` : ''}<div><b>${k ? MOUNTS[k].n : 'Tự bay'}</b><p>${k ? MOUNTS[k].d + ', không tốn KI.' : 'Bay bằng KI của mình.'}</p></div><button class="bt" data-mount="${k}" ${(P.mount || '') === k ? 'disabled' : ''}>${(P.mount || '') === k ? 'Đang dùng' : 'Dùng'}</button></div>`).join('') : '<p class="hint">Chưa có thú cưỡi. Mua ở tiệm Cô Mận hoặc vô địch Võ Đài.</p>'; },
  /* ---------- Quản trị ---------- */
  p_ad() {
    const st = (k, n, d) => `<div class="row"><div><b>${n}</b><p>${d}</p></div><span class="seg">${[.5, 1, 2, 5, 10].map(v => `<button data-cf="${k}" data-v="${v}" class="${CFG[k] === v ? 'on' : ''}">×${String(v).replace('.', ',')}</button>`).join('')}</span></div>`, tg = (k, n, d) => `<div class="row"><div><b>${n}</b><p>${d}</p></div><span class="seg"><button data-cheat="${k}" class="${ADM[k] ? '' : 'on'}">Tắt</button><button data-cheat="${k}" class="${ADM[k] ? 'on' : ''}">Bật</button></span></div>`;
    return `<h3>Nhân vật đang chơi</h3><div class="ad">${[['vang', '+10 triệu vàng'], ['ngoc', '+500 hồng ngọc'], ['tn', 'Tăng 1 bậc sức mạnh'], ['sao', 'Đủ 7 viên ngọc'], ['do', 'Bộ đồ Thần theo bậc'], ['vat', '+50 mỗi vật phẩm'], ['skin', 'Mở mọi trang phục, thú cưỡi'], ['hoi', 'Hồi phục, xóa hồi chiêu']].map(([k, n]) => `<button class="bt s" data-gm="${k}">${n}</button>`).join('')}</div>${tg('god', 'Bất tử', 'Không mất máu.')}${tg('one', 'Một đòn', 'Quái và boss gục sau một đòn.')}
    <h3>Nhảy tới chương</h3><div class="ad">${CHAPTERS.map(c => `<button class="bt s" data-gmc="${c.a}">${c.i + 1}. ${c.n}</button>`).join('')}<button class="bt s" data-gmc="${QUESTS.length}">Xong cốt truyện</button><button class="bt s" data-gm="qua">Xong bước này</button></div>
    <h3>Luật game</h3>${st('exp', 'Tiềm năng', 'Sức mạnh nhận được mỗi trận.')}${st('gold', 'Vàng rơi', 'Vàng từ quái và boss.')}${st('drop', 'Tỉ lệ rơi đồ', 'Trang bị, đá, ngọc.')}${st('mobHp', 'Máu quái', 'Tăng thì đánh lâu hơn.')}${st('mobDmg', 'Sát thương quái', 'Tăng thì khó hơn.')}
    <h3>Thông tin game</h3><form data-cfgf class="af"><label>Tên game<input id="cfT" maxlength="40" value="${esc(CFG.ten)}"></label><label>Tên chủ game<input id="cfC" maxlength="40" value="${esc(CFG.chu)}" placeholder="Ví dụ: Studio của tôi"></label><label>Thông báo khi vào game<input id="cfN" maxlength="160" value="${esc(CFG.thongBao)}" placeholder="Để trống thì ẩn"></label><label>Đổi mật khẩu quản trị<input id="cfP" type="password" minlength="6" maxlength="60" placeholder="Để trống thì giữ nguyên" autocomplete="new-password"></label><div class="bts"><button class="bt">Lưu trên máy này</button><button type="button" class="bt s" data-cfgx>Xuất cấu hình</button><button type="button" class="bt s" data-cfg0>Về mặc định</button></div></form><p class="hint">Lưu trên máy này chỉ đổi ở trình duyệt của bạn. Muốn đổi cho mọi người chơi: bấm Xuất cấu hình, chép nội dung, dán đè vào tệp js/config.js.</p><textarea id="cfgO" readonly hidden style="height:230px;word-break:normal" aria-label="Nội dung config.js"></textarea>`;
  },
});

/* ---------- Khóa quản trị ---------- */
const ADM = { on: 0, god: 0, one: 0 };
function lockHash(s) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let r = 0; r < 4000; r++) for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i) + r; a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); a ^= b >>> 15; b ^= a >>> 13; } return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0'); }
const CFG0 = { ...CFG }, CKEY = 'thattinh.cfg', CNUM = ['exp', 'gold', 'drop', 'mobHp', 'mobDmg'];
try { const c = JSON.parse(store.get(CKEY)); if (c) for (const k in CFG) if (typeof c[k] === typeof CFG[k]) CFG[k] = CNUM.includes(k) ? clamp(c[k], .1, 100) : c[k].slice(0, 200); } catch { }
const cfgSave = () => store.set(CKEY, JSON.stringify(CFG));
const cfgText = () => `/* CẤU HÌNH CỦA CHỦ GAME: dán đè toàn bộ tệp js/config.js */\nconst CFG = ${JSON.stringify(CFG, null, 2)};\n`;
const titleH = () => { const w = esc(CFG.ten || 'Trò chơi').split(' '), n = Math.ceil(w.length / 2); return `${w.slice(0, n).join(' ')}<br>${w.slice(n).join(' ')}`; };
function gm(k) {
  const t = UI.shopT(); if (k === 'vang') P.gold += 1e7; if (k === 'ngoc') P.gem += 500; if (k === 'hoi') { P1.hp = ST.hp; P1.ki = ST.ki; P1.cds.fill(0); P1.fuseCd = 0; } if (k === 'sao') P.stars = P.stars.map(n => Math.max(1, n)); if (k === 'do') for (const s in SLOTS) { const g = mkGear(s, t, 3); P.bag.push(g); wear(g); } if (k === 'vat') for (const i in P.it) P.it[i] += 50;
  if (k === 'skin') { P.skins = Object.keys(SKINS); P.mounts = Object.keys(MOUNTS); } if (k === 'tn') { const n = REALMS[realm(P.sm) + 1]?.[0]; const v = n ? n - P.sm : P.sm; P.sm += v; P.tn += v; SKILLS[P.race].forEach((s, i) => { if (!P.sk[i] && P.sm >= s.sm) P.sk[i] = 1; }); UI.skills(); }
  if (k === 'qua') { const q = curQ(); if (q) { P.qp = q.c || 0; UI.close(); if (q.t === 'talk' || q.t === 'find' || qDone()) UI.turnIn(); return; } } recalc(); refreshModel(); sfx('up'); toast('Đã áp dụng', 'good'); UI.refresh();
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'), d = b?.dataset; if (UI.modal === 'card' && e.target.closest('#card')) return UI.cardEnd(); if (UI.modal === 'scene' && !b && e.target.closest('#scene')) return UI.scNext(); if (!d) return;
  if (d.pick !== undefined) return UI.sc?.pick(+d.pick); if ('scnext' in d) return UI.scNext(); if ('scskip' in d) return UI.scSkip(); if (d.nt) { UI.nt = d.nt; sfx('ui'); return UI.draw(); } if (d.bt) { UI.bt = d.bt; UI.sel = null; sfx('ui'); return UI.draw(); }
  if (d.replay) { const q = QUESTS[QI[d.replay]]; UI.close(); return UI.scene([...q.say, ...(q.end || [])], () => { UI.nt = 'main'; UI.open('nvu'); }, null, 1); }
  if (d.dayt) { const D = dayTasks(), g = P.dl.g; if (d.dayt === 'all') { if (!g.all && D.every(x => x.g)) { g.all = 1; UI.give({ gem: 10, da: 10, tri: 1 }); sfx('level'); toast('Mở rương ngày', 'good'); } } else { const x = D[+d.dayt]; if (!x.g && x.p >= x.c) { g[x.i] = 1; UI.give({ gem: x.gem, gold: Math.round(F.mobGold(UI.shopT()) * 40) }); sfx('coin'); } } save(); return UI.refresh(); }
  if (!ADM.on) return; if (d.gm) return gm(d.gm); if (d.gmc !== undefined) { P.q = +d.gmc; P.qp = 0; if (P.q > QI.a11 && !P.pet) UI.give({ pet: 1 }); UI.close(); UI.fade(() => { UI.home(); toast('Đã chuyển chương', 'good'); }); return; } if (d.cheat) { ADM[d.cheat] = +!ADM[d.cheat]; return UI.draw(1); }
  if (d.cf) { CFG[d.cf] = +d.v; cfgSave(); return UI.draw(1); } if ('cfgx' in d) { const t = $('cfgO'); t.hidden = false; t.value = cfgText(); t.select(); navigator.clipboard?.writeText(t.value).then(() => toast('Đã chép cấu hình', 'good')).catch(() => toast('Chép thủ công trong khung bên dưới')); } if ('cfg0' in d) { Object.assign(CFG, CFG0); store.del(CKEY); toast('Đã về mặc định'); UI.draw(1); }
});
document.addEventListener('submit', e => {
  const f = e.target; if ('admin' in f.dataset) { e.preventDefault(); if (lockHash($('adp').value) !== CFG.admin) { sfx('fail'); return toast('Sai mật khẩu', 'bad'); } ADM.on = 1; if (!NAV.some(n => n[0] === 'ad')) NAV.push(['ad', 'Quản trị']); sfx('level'); UI.tab = 'ad'; UI.draw(); }
  if ('cfgf' in f.dataset && ADM.on) { e.preventDefault(); CFG.ten = $('cfT').value.trim() || CFG0.ten; CFG.chu = $('cfC').value.trim(); CFG.thongBao = $('cfN').value.trim(); if ($('cfP').value) CFG.admin = lockHash($('cfP').value); cfgSave(); toast('Đã lưu', 'good'); UI.draw(1); }
});
