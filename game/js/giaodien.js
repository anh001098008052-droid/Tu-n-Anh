/* GIAO DIỆN SƠN MÀI. Menu Bắc Đẩu (bảy mục là bảy sao), màn Đấu Thần (chọn trận, sức thần hạ ngang người chơi, không thưởng), màn thần xuất hiện.
   Da màu ở css/sonmai.css, chỉ áp khi <html> có lớp "smai". Không đổi luật chơi, không đổi bản lưu ngoài P.dt (kỷ lục Đấu Thần). */
document.documentElement.classList.add('smai');
const SAO = { nv: [.03, .16, 'Thân thế, chỉ số'], tui: [.215, 0, 'Trang bị, đồ thần'], kn: [.4, .13, 'Bộ chiêu, mười hệ'], nvu: [.59, .3, 'Cốt truyện, hằng ngày'], tl: [.66, .93, 'Bạn đồng hành'], cd: [.96, .97, 'Âm thanh, đồ họa'], map: [.97, .24, 'Đi khắp các vùng'] }, SAO_DOC = { nv: [.16, .04], tui: [.5, 0], kn: [.86, .14], nvu: [.6, .42], tl: [.2, .56], cd: [.42, .9], map: [.86, .74] };
const doc = () => innerHeight > innerWidth, tenNav = k => NAV.find(n => n[0] === k)[1];
/* bút sơn mài dùng chung: màu vàng quỳ, mây cuộn, vàng lá */
const ngauLac = sd => (a = 1, b) => { sd = (sd * 16807) % 2147483647; const r = sd / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
function butSon(x, R) {
  const vang = (a, b, c, e) => { const q = x.createLinearGradient(a, b, c, e); q.addColorStop(0, '#fbe9b0'); q.addColorStop(.35, '#d99f35'); q.addColorStop(.6, '#9a641c'); q.addColorStop(1, '#f0c667'); return q; };
  /* mây cuộn: ba vòng xoắn nối nhau, viền vàng trên nền then */
  const may = (a, b, s, f, al) => { x.save(); x.translate(a, b); x.scale(f * s, s); x.globalAlpha = al; const P0 = [[0, 0, 26], [38, -16, 34], [84, -6, 28], [120, 6, 18]]; x.beginPath(); x.moveTo(-90, 24); x.quadraticCurveTo(-50, 26, -26, 4); for (const [p, q, r] of P0) x.arc(p, q, r, Math.PI, 0); x.quadraticCurveTo(170, 26, 230, 24); x.closePath(); const m = x.createLinearGradient(0, -50, 0, 24); m.addColorStop(0, '#8e2215'); m.addColorStop(1, '#2a0b0c'); x.fillStyle = m; x.fill(); x.lineWidth = 1.8 / s; x.strokeStyle = vang(-90, -50, 200, 24); x.stroke(); for (const [p, q, r] of P0) { x.beginPath(); for (let t = 0; t < 40; t++) { const w = Math.PI + t * .2, z = r * (1 - t / 46) * .8; x.lineTo(p + Math.cos(w) * z, q + Math.sin(w) * z); } x.stroke(); } x.restore(); };
  /* đĩa thếp vàng: từng miếng vàng lá chồng nhau nên sáng tối không đều */
  const la = (a, b, r) => { x.save(); x.fillStyle = vang(a - r, b - r, a + r, b + r); x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); x.clip(); for (let i = 0; i < 90; i++) { x.fillStyle = R() < .5 ? '#fff3c418' : '#6b3a1026'; x.beginPath(); const X = a + R(-r, r), Y = b + R(-r, r), s = R(r * .05, r * .3); x.moveTo(X, Y); x.lineTo(X + s, Y + R(-s, s) * .4); x.lineTo(X + s * .7, Y + s * .7); x.lineTo(X - s * .1, Y + s * .5); x.fill(); } x.restore(); };
  return { vang, may, la };
}
/* nền sơn mài: then, son, mây cuộn thếp vàng, vụn vàng lá */
function sonMai(cv, o = {}) {
  const d = o.d || Math.min(2, devicePixelRatio || 1), W0 = o.w || cv.clientWidth, H0 = o.h || cv.clientHeight; if (!W0) return; cv.width = W0 * d; cv.height = H0 * d; const x = cv.getContext('2d'); x.scale(d, d); const R = ngauLac(7), U = Math.min(W0, H0);
  let g = x.createLinearGradient(0, 0, W0 * .3, H0); g.addColorStop(0, '#120607'); g.addColorStop(.55, '#2a0b0c'); g.addColorStop(1, '#6e1a12'); x.fillStyle = g; x.fillRect(0, 0, W0, H0);
  const { vang, may, la } = butSon(x, R);
  if (o.dia) la(o.dia[0] * W0, o.dia[1] * H0, o.dia[2] * U);
  const n = o.may ?? 1; if (n) { const k = U / 430; may(W0 * .8, H0 * 1.0, 1.7 * k, 1, .95); may(W0 * .1, H0 * 1.0, 2.1 * k, 1, 1); may(W0 * .52, H0 * 1.03, 1.5 * k, -1, .9); may(W0 * .97, H0 * .1, 1 * k, -1, .55); }
  for (let i = 0; i < W0 * H0 / 1500; i++) { const X = R(W0), Y = R(H0), s = R() < .06 ? R(2, 4.5) : R(.4, 1.5); x.globalAlpha = R(.15, .8); x.fillStyle = ['#ffe9a8', '#d99f35', '#fff6dc'][R(3) | 0]; x.beginPath(); x.moveTo(X, Y - s); x.lineTo(X + s * R(.4, 1), Y); x.lineTo(X, Y + s * R(.4, 1)); x.lineTo(X - s, Y + s * .2); x.fill(); } x.globalAlpha = 1;
}
/* tranh sơn mài làm nền cho khung nhân vật và hội thoại: vẽ một lần rồi dùng lại qua biến CSS */
{ const c = document.createElement('canvas'); sonMai(c, { w: 460, h: 460, d: 1.6, dia: [.5, .43, .36] }); document.documentElement.style.setProperty('--tranh', `url(${c.toDataURL('image/jpeg', .86)})`); }
/* ---------- Sảnh chính: bức sơn mài sống. Ba tộc và rồng là hình động thật, đứng trước mặt trời thếp vàng ---------- */
const BAC7 = [[.02, .5], [.2, .3], [.36, .42], [.52, .5], [.6, .92], [.93, .98], [.98, .46]];
const sao7 = () => `<svg class="b7" viewBox="0 0 300 90" aria-hidden="true"><polyline pathLength="1" points="${[...BAC7, BAC7[3]].map(([a, b]) => a * 300 + ',' + b * 90).join(' ')}"/>${BAC7.map(([a, b], i) => `<path style="--i:${i}" transform="translate(${a * 300} ${b * 90}) scale(${i === 6 ? 1.25 : .9})" d="M0-9 2-2 9 0 2 2 0 9-2 2-9 0-2-2z"/>`).join('')}</svg>`;
function sanh(T) {
  const giu = new Set([T.dr.root, ...T.hs.map(h => h.h.root)]), an = scene.children.filter(o => o.visible && !o.isLight && !giu.has(o) && o.material !== pMat), L = [];
  an.forEach(o => o.visible = false);
  const tam = (w, h, ve, mo) => { const c = cvOf(w, h); ve(c.getContext('2d'), c); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; const m = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.MeshBasicMaterial({ map: t, transparent: !!mo, depthWrite: !mo, fog: false, toneMapped: false })); scene.add(m); L.push(m); return m; };
  const troi = tam(1024, 640, (x, c) => { const R = ngauLac(11), g = x.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#1a0708'); g.addColorStop(.38, '#5a120e'); g.addColorStop(.7, '#a62a16'); g.addColorStop(1, '#d2532a'); x.fillStyle = g; x.fillRect(0, 0, 1024, 640); for (let i = 0; i < 620; i++) { const X = R(1024), Y = R(640), s = R() < .05 ? R(2, 4) : R(.5, 1.5); x.globalAlpha = R(.15, .85) * (1 - Y / 900); x.fillStyle = ['#ffe9a8', '#d99f35', '#fff6dc'][R(3) | 0]; x.beginPath(); x.moveTo(X, Y - s); x.lineTo(X + s, Y); x.lineTo(X, Y + s); x.lineTo(X - s, Y); x.fill(); } });
  const dia = tam(768, 768, x => butSon(x, ngauLac(7)).la(384, 384, 376), 1);
  const dam = (sd, f) => tam(1024, 260, x => { const B = butSon(x, ngauLac(sd)); B.may(520, 214, 2.7, f, 1); B.may(250, 226, 2, f, 1); B.may(800, 230, 1.7, -f, 1); }, 1), m1 = dam(3, 1), m2 = dam(5, -1);
  /* đồi then viền vàng, cỏ là nét bút vàng ngắn dài */
  const doi = tam(2048, 512, x => { const R = ngauLac(19), Y = X => 40 + Math.pow(Math.abs(X - 1024) / 1024, 2.2) * 46 + Math.sin(X * .011) * 3, g = x.createLinearGradient(0, 30, 0, 300); g.addColorStop(0, '#3a120d'); g.addColorStop(.4, '#1a0808'); g.addColorStop(1, '#0c0405'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 512); for (let X = 0; X <= 2048; X += 8) x.lineTo(X, Y(X)); x.lineTo(2048, 512); x.fill(); x.strokeStyle = '#e9b84c'; x.lineWidth = 3; x.beginPath(); for (let X = 0; X <= 2048; X += 8) x.lineTo(X, Y(X)); x.stroke(); x.lineCap = 'round'; for (let i = 0; i < 420; i++) { const X = R(2048), sau = R() < .22, y = Y(X) + (sau ? R(6, 90) : 0), h = R(6, 20) * (sau ? .45 : 1); x.globalAlpha = sau ? .22 : .9; x.lineWidth = R(1, 2.4); x.strokeStyle = ['#e9b84c', '#fbe6ac', '#b47420'][R(3) | 0]; x.beginPath(); x.moveTo(X, y); x.quadraticCurveTo(X + R(-3, 3), y - h * .6, X + R(-9, 9), y - h); x.stroke(); } }, 1);
  T.hs.forEach(h => h.h.root.renderOrder = 5);
  const off = T.off; T.off = () => { L.forEach(m => { scene.remove(m); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); }); an.forEach(o => o.visible = true); off(); };
  T.buoc = (x0, y, half, D, as, tall, tao) => {
    const cy = cam.position.y, cx = cam.position.x, xa = z => half * (D - z), dat = (m, x, Y, z, w, h) => { m.position.set(x, Y, z); m.scale.set(w, h, 1); }, H = xa(-36) * 2.06, trong = x0 - cx;
    dat(troi, cx, cy, -36, Math.max(H * as * 1.06, H * 1.6), H);
    const zd = -30, k = xa(zd) / xa(0), r = xa(zd) * (tall ? Math.min(.46, as * .84) : .74); dat(dia, cx + trong * k, cy + xa(zd) * (tall ? tao ? .5 : .2 : .16), zd, r * 2, r * 2);
    const w = xa(-24) * 2 * Math.max(as, 1.1); dat(m1, cx - w * .3 + Math.sin(T.t * .05) * 1.6, cy - xa(-24) * .22, -24, w * .8, w * .2); dat(m2, cx + w * .34 - Math.sin(T.t * .06) * 1.3, cy - xa(-22) * .12, -22, w * .72, w * .18);
    const wd = Math.max(26, xa(0) * 2 * as * 1.3); dat(doi, x0, y + .16 - wd * .25 * (.5 - 40 / 512), -.9, wd, wd * .25);
  };
}
/* người chơi đứng trọn khung, không cắt cánh và kiếm */
const chup = (L, id, w, h, z, y) => { if (icCache[id]) return icCache[id]; const m = makeHero(L); m.dir = 1; for (let i = 0; i < 30; i++) m.pose({ state: 'idle', t: 1, atk: 1, sp: 0, front: 1, mo: 1 /* ảnh chụp luôn mở mắt */ }, .1); m.root.rotation.y = .42; const u = snap(m.root, id, w, h, z, 23, y); m.dispose(); return u; }, toanThan = () => chup(curLook(), 'tt_' + heroKey(), 720, 640, 8, 1.24);
/* nhân vật có cánh thì lùi máy ra, ảnh toàn thân không cụt cánh */
const portraitS = portrait; portrait = function (L, key, full) {
  const A = ART.on && artOf(L), thap = A && !A.n && A.b !== 'lam';
  if (full && (L.cw || thap)) return tronCanh(L, 'pw' + (thap ? JSON.stringify(L) : key)); if (thap && !full && (L.hat || L.th || L.vay)) return matThap(L); return portraitS(L, key, full);
};
/* khuôn mặt của Mộc Tộc, Hỏa Tộc khi đội mũ hay mặc giáp: chụp chính nhân vật rồi cắt từ đỉnh mũ tới vai, mũ cao cỡ nào cũng đủ */
function matThap(L) {
  const id = 'mt' + JSON.stringify(L) + (faceHD ? 'H' : ''); if (icCache[id]) return icCache[id]; const N = faceHD ? 460 : 260, W = faceHD ? 1200 : 840; chup({ ...L, cw: null, vk: null }, id + 'r', W, W, 7.8, 1.5); delete icCache[id + 'r'];
  const s = RC, c = cvOf(W, W), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(s, 0, 0); const d = x.getImageData(W * .2 | 0, 0, W * .62 | 0, W).data; let i = 3; while (i < d.length && d[i] < 40) i += 4;
  const u = W / (2 * 7.8 * Math.tan(23 * Math.PI / 360)), vai = W / 2 + (1.5 - 1.02) * u, dinh = Math.max(0, (i / 4 / (W * .62 | 0) | 0) - 4), z = clamp(vai - dinh, u * .9, u * 2.2), o = cvOf(N, N), y = o.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(c, W / 2 + u * .06 - z / 2, vai - z, z, z, 0, 0, N, N); return icCache[id] = o.toDataURL();
}
/* người có cánh: chụp khung rộng rồi xén sát mép hình, nên cánh to cỡ nào cũng không bị cắt */
function tronCanh(L, id) { if (icCache[id]) return icCache[id]; chup(L, id + 'r', 900, 820, 10.2, 1.32); const s = RC, w = s.width, h = s.height, c = cvOf(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(s, 0, 0); const d = x.getImageData(0, 0, w, h).data; let a = w, b = h, e = 0, f = 0; for (let i = 0; i < w * h; i += 1) if (d[i * 4 + 3] > 24) { const X = i % w, Y = i / w | 0; if (X < a) a = X; if (X > e) e = X; if (Y < b) b = Y; if (Y > f) f = Y; } delete icCache[id + 'r']; if (e <= a) return icCache[id] = c.toDataURL(); const o = cvOf(e - a + 13, f - b + 13); o.getContext('2d').drawImage(c, a - 6, b - 6, o.width, o.height, 0, 0, o.width, o.height); return icCache[id] = o.toDataURL(); }
const man = (id, html) => { let e = $(id); if (!e) { e = document.createElement('div'); e.id = id; e.className = 'man'; document.body.append(e); } e.hidden = false; e.innerHTML = html; return e; }, NGOI = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M12 1l2.1 8.9L23 12l-8.9 2.1L12 23l-2.1-8.9L1 12l8.9-2.1z"/></svg>`;
/* ---------- Menu Bắc Đẩu ---------- */
UI.sao = function () {
  if (mode !== 'play' || this.modal || P1.dead) return; sfx('ui'); this.modal = 'sao'; for (const k in keys) keys[k] = 0; stick.x = stick.y = 0; document.body.classList.add('saomo');
  const D = doc(), Q = k => D ? SAO_DOC[k] : SAO[k], L = Object.keys(SAO), ln = [...L, 'nvu'].map(k => Q(k).slice(0, 2).map(v => v * 100).join(',')).join(' '), q = curQ();
  const e = man('sao', `<canvas></canvas><figure><img src="${toanThan()}" alt=""><figcaption><b></b><span>${REALMS[realm(P.sm)][1]}, sức mạnh ${fmt(P.sm)}</span></figcaption></figure>
<nav aria-label="Menu chính"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${ln}"/></svg>${L.map((k, i) => `<button data-sao="${k}" style="left:${Q(k)[0] * 100}%;top:${Q(k)[1] * 100}%;--i:${i}"><i>${svg(k)}</i><b>${tenNav(k)}</b><small>${SAO[k][2]}</small></button>`).join('')}</nav>
<button class="dt" data-dau><b>Đấu Thần</b><span>${DTK.filter(dtMo).length ? 'Năm trận ngang sức với bạn' : 'Hạ Kim Ô để mở'}</span></button>
<div class="tien"><span><img src="${icon('vang')}" alt="Vàng">${fmt(P.gold)}</span><span><img src="${icon('ngoc')}" alt="Hồng ngọc">${fmt(P.gem)}</span></div><button class="dong" data-dong aria-label="Đóng menu">${svg('x')}</button><div id="saothem"></div>`);
  e.querySelector('figcaption b').textContent = P.name; sonMai(e.querySelector('canvas'), { dia: D ? [.5, .2, .36] : [.17, .42, .4] }); this.saoThem?.($('saothem')); e.querySelector('[data-sao]').focus({ preventScroll: true });
};
UI.saoDong = function () { const e = $('sao'); if (e) { e.hidden = true; e.innerHTML = ''; } document.body.classList.remove('saomo'); if (this.modal === 'sao') this.modal = null; };
/* ---------- Đấu Thần ---------- */
const DTK = ['kimo', 'nguyet', 'loichan', 'thanhlong', 'demtrang'], DT = {
  kimo: ['#c9701a', '#5e2408', 'Người giữ mặt trời', 'Cột nắng giáng khắp nơi. Chạy vào chỗ có mây.'], nguyet: ['#5f86c9', '#1b2a55', 'Người giữ mặt trăng', 'Nghe đếm ba, hai, một thì đứng yên trên đất.'], loichan: ['#8b3fb5', '#2e1144', 'Người gọi sấm', 'Sét đánh dài, ngắn, ngắn. Rời khỏi vòng đỏ.'], thanhlong: ['#1f8a68', '#0b3329', 'Người giữ dòng sông', 'Sóng ập từ hai bên. Nhảy đúng lúc.'], demtrang: ['#b9b3c4', '#3a3546', 'Phần chưa từng ngủ của bạn', 'Mượn chiêu của cả bốn vị, lần lượt từng chiêu.'] };
let dtAll = 0, dtS = null, dtChon = 'kimo';
const dtMo = k => dtAll || P.q > QUESTS.findIndex(q => q.t === 'boss' && q.boss === k), dtGiay = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
DTK.forEach((k, i) => { const m = MAPS['than' + (i + 1)]; MAPS['dau_' + k] = { id: 'dau_' + k, n: 'Đấu Thần', th: m.th, w: 1500, tier: m.tier, dau: k }; CANH.V['dau_' + k] = CANH.V['than' + (i + 1)]; });
const dtAnh = k => chup({ ...BOSSES[k].look, angry: 1 }, 'dt_' + k, 520, 620, 7.6, 1.36);
UI.dau = function () {
  if (mode !== 'play' || P1.dead) return; this.saoDong(); if (this.modal && this.modal !== 'dau') return; sfx('ui'); this.modal = 'dau'; document.body.classList.add('saomo');
  const e = man('dau', `<header><button class="dong" data-dong aria-label="Quay lại">${svg('x')}</button><h2>Đấu Thần</h2><p>Sức thần hạ xuống ngang sức bạn. Thắng để lập kỷ lục.</p></header><div class="ds">${DTK.map(k => { const D = DT[k], o = dtMo(k), t = P.dt?.[k]; return `<section data-than="${k}" class="${o ? '' : 'khoa'}" style="--m:${D[0]};--n:${D[1]}"><img alt=""><button class="chon" aria-label="Chọn ${BOSSES[k].n}"></button><div><h3>${o ? BOSSES[k].n : 'Chưa gặp'}</h3><p class="hieu">${D[2]}</p><div class="ct"><p><b>${CHIEU[k].n}</b> ${D[3]}</p>${o ? `<p class="kl">${t ? 'Kỷ lục ' + dtGiay(t) : 'Chưa có kỷ lục'}</p><button class="bt" data-vao="${k}">Vào trận</button>` : '<p class="kl">Hạ vị này trong cốt truyện để mở</p>'}</div></div></section>`; }).join('')}</div>`);
  this.dauChon(dtChon); DTK.forEach((k, i) => setTimeout(() => { const im = this.modal === 'dau' && e.querySelector(`[data-than="${k}"] img`); if (im) { im.src = dtAnh(k); im.classList.add('ra'); } }, 40 + i * 70));
};
UI.dauChon = function (k) { dtChon = k; $('dau').querySelectorAll('[data-than]').forEach(s => { const on = s.dataset.than === k; s.classList.toggle('on', on); s.querySelector('.chon').setAttribute('aria-pressed', on); }); };
UI.dauDong = function () { const e = $('dau'); if (e) { e.hidden = true; e.innerHTML = ''; } document.body.classList.remove('saomo'); if (this.modal === 'dau') this.modal = null; };
/* máu thần tính theo sát thương người chơi, đòn thần tính theo máu và giáp người chơi: ai vào cũng đánh được, không cần đồ mượn */
function dauVao(k) {
  if (!dtMo(k)) return; const ve = W.map.dau ? dtS?.ve || P.map : W.map.planet ? W.map.id : P.map; UI.dauDong(); UI.modal = null; UI.fade(() => {
    enterMap('dau_' + k); P1.x = W.map.w / 2 - 260; P1.y = gnd(P1.x); P1.hp = ST.hp; P1.ki = ST.ki; P1.cds.fill(0); camSnap();
    const ep = epoch; dtS = { k, ve, t: 0, ep, f: null, xong: 0 }; after(.9, () => { if (epoch !== ep) return; const f = spawnBoss(k, W.map.w / 2 + 170, W.map.tier); f.dau = 1; f.goc = 0; f.max = f.hp = ST.dmg * 180; f.dmg = ST.hp * .045 + ST.def; f.cd = 2.6; f.rt = 5; dtS.f = f; f.aggro = 1e9; });
  });
}
function dauXong(thang) {
  const s = dtS; if (!s || s.xong) return; s.xong = 1; const cu = P.dt?.[s.k], moi = thang && (!cu || s.t < cu); if (moi) { P.dt = { ...P.dt, [s.k]: Math.round(s.t * 10) / 10 }; save(); }
  const ve = () => { if (P1.dead) UI.revive(); dtS = null; UI.fade(() => enterMap(s.ve)); }, lai = () => { if (P1.dead) UI.revive(); dauVao(s.k); };
  setTimeout(() => { if (mode !== 'play' || dtS !== s || epoch !== s.ep) return; if (UI.modal === 'win' || UI.modal === 'dlg') UI.close(); UI.say(dtAnh(s.k), thang ? `Bạn hạ ${BOSSES[s.k].n}` : `${BOSSES[s.k].n} thắng trận này`, thang ? `Thời gian ${dtGiay(s.t)}. ${moi ? 'Kỷ lục mới.' : 'Kỷ lục của bạn là ' + dtGiay(cu) + '.'}` : `Bạn trụ được ${dtGiay(s.t)}, thần còn ${Math.max(1, Math.round(s.f.hp / s.f.max * 100))}% máu. ${DT[s.k][3]}`, [['Đấu lại', lai], ['Chọn vị khác', () => { if (P1.dead) UI.revive(); UI.dau(); }], ['Trở về', ve]]); }, thang ? 1900 : 700);
}
/* trận Đấu Thần không rơi đồ, không tính kinh nghiệm, không tính nhiệm vụ */
const killFoeS = killFoe; killFoe = function (f) { if (!f.dau) return killFoeS(f); if (f.dead) return; f.dead = 1; f.dt = 0; f.hp = 0; P1.boss = P1.target = null; f.fxA?.off(); f.fxA = null; f.aur?.off(); f.aur = null; const y = f.y + f.h / 2; burst(f.x, y, f.c, 60, 12); E.boom(f.x, y, f.c, 220); E.pillar(f.x, gnd(f.x), f.c, 60, 1.2); sfx('boom'); slowT = .9; shake(.6); UI.banner('Hạ ' + f.n, f.c); dauXong(1); };
const deadS = UI.dead; UI.dead = function () { if (dtS && W.map.dau) return dauXong(0); return deadS.call(this); };
const updateS = update; update = function (dt) { if (dtS && !dtS.xong && dtS.f && W.map?.dau && !UI.modal && !P1.dead) dtS.t += dt; return updateS(dt); };
const enterMapS = enterMap; enterMap = function (id, from) { const d = !!MAPS[id].dau; if (!d) dtS = null; document.body.classList.toggle('dau', d); return enterMapS(id, from); };
const hudS = UI.hud; UI.hud = function (f) { hudS.call(this, f); if (dtS && W.map.dau) setT('place', dtS.f ? 'Thời gian ' + dtGiay(dtS.t) : 'Sắp bắt đầu'); };
/* ---------- Thần xuất hiện ---------- */
const bannerS = UI.banner; UI.banner = function (s, c) {
  const k = Object.keys(DT).find(q => BOSSES[q].n === s); if (!k || !foes.some(f => f.id === k && !f.dead)) return bannerS.call(this, s, c);
  const e = man('hien', `<div style="--m:${DT[k][0]};--n:${DT[k][1]}"><img src="${dtAnh(k)}" alt=""><p><b>${s}</b><span>${DT[k][2]}</span></p></div>`); clearTimeout(this.hienT); this.hienT = setTimeout(() => { e.hidden = true; e.innerHTML = ''; }, 2300);
};
/* ---------- Bấm và phím ---------- */
{ const b = document.createElement('button'); b.id = 'saob'; b.type = 'button'; b.setAttribute('aria-label', 'Mở menu'); b.innerHTML = `<svg viewBox="0 0 48 34" aria-hidden="true"><path d="M3 8L11 4L19 9L27 14L31 27L45 29L45 13L27 14" fill="none" stroke="currentColor" stroke-width="1.6"/>${[[3, 8], [11, 4], [19, 9], [27, 14], [31, 27], [45, 29], [45, 13]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.9" fill="currentColor" stroke="none"/>`).join('')}</svg>`; $('top').prepend(b); b.onclick = () => UI.sao(); }
document.addEventListener('click', e => {
  const b = e.target.closest?.('#sao button,#dau button,#dau section'); if (!b) return; const d = b.dataset;
  if (d.sao) { UI.saoDong(); UI.open(d.sao); } else if ('dau' in d) UI.dau(); else if ('dong' in d) { sfx('ui'); if (UI.modal === 'dau') { UI.dauDong(); if (!W.map.dau || !dtS?.xong) UI.sao(); else { dtS = null; enterMap(P.map); } } else UI.saoDong(); } else if (d.vao) dauVao(d.vao); else { const s = b.closest('[data-than]'); if (s) { sfx('ui'); UI.dauChon(s.dataset.than); } }
});
addEventListener('keydown', e => {
  if (UI.modal !== 'sao' && UI.modal !== 'dau') { if (e.code === 'Backquote' && mode === 'play' && !UI.modal && !e.repeat && !/INPUT|TEXTAREA/.test(e.target.tagName)) UI.sao(); return; } e.stopImmediatePropagation();
  if (e.code === 'Escape' && !e.repeat) (UI.modal === 'dau' ? $('dau') : $('sao')).querySelector('.dong').click(); if (UI.modal === 'dau' && /^Arrow(Left|Right|Up|Down)$/.test(e.code)) { e.preventDefault(); UI.dauChon(DTK[(DTK.indexOf(dtChon) + (/Right|Down/.test(e.code) ? 1 : 4)) % 5]); }
}, true);
const enterS = UI.enter; UI.enter = function (m) { enterS.call(this, m); if (store.get('thattinh.saob')) return; setTimeout(() => { if (mode !== 'play' || UI.modal || store.get('thattinh.saob')) return; store.set('thattinh.saob', '1'); toast('Bấm chòm sao ở góc trên bên phải để mở menu và Đấu Thần', 'good'); }, 4200); };
let xoayT; addEventListener('resize', () => { clearTimeout(xoayT); xoayT = setTimeout(() => { if (UI.modal === 'sao') { UI.modal = null; UI.sao(); } }, 200); });

/* ---------- Phản hồi trên giao diện ---------- chỉ chạy khi có việc vừa xảy ra, không có gì tự nhấp nháy */
{ const bar = $('bHp')?.parentElement; if (bar) { const u = document.createElement('u'); u.id = 'bHpT'; bar.prepend(u); } }
{ const h0 = UI.hud; const cu = []; let hp0 = 1; UI.hud = function (f) {
  const r = h0.call(this, f); if (!P1) return r;
  /* vệt máu vừa mất: rút chậm hơn thanh máu; hồi máu thì theo ngay */ const v = clamp(P1.hp / ST.hp, 0, 1), t = $('bHpT'); if (t && v !== hp0) { t.style.transition = v < hp0 ? '' : 'none'; t.style.transform = `scaleX(${v})`; hp0 = v; }
  /* chiêu vừa hồi xong: viền vàng lóe ra một nhịp */ document.querySelectorAll('#skills [data-sk]').forEach(e => { const i = +e.dataset.sk, c = P1.cds[i] || 0; if (i && cu[i] > 0 && c <= 0 && SKILLS[P.race][i].cd > 1.5) { e.classList.remove('san'); void e.offsetWidth; e.classList.add('san'); } cu[i] = c; }); return r;
}; }
/* thay đồ, cộng tiềm năng: lực chiến nhảy số, nhân vật lóe sáng một lần */
let lcT = 0, lcR = 0; const cpNay = () => { try { return cpOf(ST); } catch { return 0; } };
function lucChien(a, b) {
  let e = $('lc'); if (!e) { e = document.createElement('div'); e.id = 'lc'; e.setAttribute('role', 'status'); document.body.append(e); } const len = b > a, d = Math.abs(b - a); e.className = len ? 'len' : 'xuong'; e.innerHTML = `<span>Lực chiến</span><b>${fmt(a)}</b><i>${len ? '+' : '-'}${fmt(d)}</i>`; void e.offsetWidth; e.classList.add('mo'); const n = e.querySelector('b'), t0 = performance.now(); cancelAnimationFrame(lcR);
  const dem = t => { const k = clamp((t - t0) / 520, 0, 1), q = 1 - (1 - k) ** 3; n.textContent = fmt(Math.round(a + (b - a) * q)); if (k < 1) lcR = requestAnimationFrame(dem); }; if (matchMedia('(prefers-reduced-motion:reduce)').matches) n.textContent = fmt(b); else lcR = requestAnimationFrame(dem); clearTimeout(lcT); lcT = setTimeout(() => e.classList.remove('mo'), 1500);
}
$('win').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !P || !['eq', 'uneq', 'best', 'stat', 'stw', 'up', 'thmac'].some(k => b.dataset[k] !== undefined)) return; const a = cpNay(); setTimeout(() => { const c = cpNay(); if (!P || !a || c === a) return; lucChien(a, c); if (c > a) document.querySelectorAll('#win .doll figure img,#win .hero img').forEach(m => m.classList.add('loe')); }, 0); }, true);
