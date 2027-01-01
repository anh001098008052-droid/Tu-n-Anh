/* CỐT TRUYỆN KHI ĐANG CHƠI: thoại chen giữa nhiệm vụ, boss lên tiếng, tiếng thì thầm lúc sắp gục, đồng minh tới giúp theo lựa chọn cũ, mười ngọn đèn, rạp phim. */
/* MID[nhiệm vụ] = [[tỉ lệ đã xong, [[ai, câu], ...]], ...] */
const MID = {
  a2: [[.6, [['truong', 'Được đấy. Nhưng vai con căng quá. Thở ra.']]]],
  a4: [[.34, [['truong', 'Quái đông hơn hôm qua. Bọn nó không đi săn. Bọn nó đang chạy.'], ['me', 'Chạy cái gì ạ?']]], [.8, [['truong', 'Dọn xong thì về. Đừng nhìn trời lâu quá, trẹo cổ.']]]],
  a5: [[.5, [['ren', 'Mảnh nào ấm tay thì giữ riêng ra. Ta dặn thế thôi, đừng hỏi.']]]],
  a6: [[.3, [['me', 'Dấu chân này nhỏ xíu. Ai mà lại vào đây một mình?']]], [.75, [['vu', 'Này! Đừng giẫm lên cái bẫy của tôi!'], ['me', 'Ai đấy?']]]],
  a9: [[.4, [['vu', 'Tôi đứng ngoài đếm hộ. Cậu cứ đánh.'], ['me', 'Đếm cái gì?'], ['vu', 'Số lần cậu ngã.']]], [.85, [['vu', 'Mới hai lần. Khá hơn tôi tưởng.']]]],
  b1: [[.25, [['ni', 'Sư phụ, mấy con máy này gọi tên nhau kìa. Con vừa hạ bạn Bình.']]], [.7, [['me', 'Ai lại đi đặt tên cho máy đào?'], ['ni', 'Người nhớ ai đó lắm ạ.']]]],
  b4: [[.2, [['vu', 'Tiệm chè ở tầng ba, cầu thang bên trái. Đừng đánh nhau trên cầu thang.']]], [.55, [['vu', 'Nhà thứ tư là nhà tôi. Cửa sơn xanh. Tôi vẫn chưa khóa.']]], [.88, [['ni', 'Sư phụ, sao bàn nào cũng dọn sẵn bát?'], ['vu', '...Mười một giờ năm mươi. Ai cũng sắp ăn trưa.']]]],
  b5: [[.5, [['me', 'Thẻ này ghi "Trần Sơn, sợ ma". Ai lại khắc cái đó lên thẻ lính.'], ['ni', 'Để người ta khỏi quên ạ.']]]],
  b6: [[.3, [['kenken', 'Kẻ lạ. Căn cứ này không có ngọc cho ngươi. Quay lại đi, ta không muốn thêm tên vào sổ.']]], [.8, [['kenken', 'Vẫn chưa quay lại. Ngươi giống thằng Sơn. Nó cũng lì như thế.']]]],
  c1: [[.3, [['ni', 'Con thổi ra khói này! Sư phụ, con là rồng!']]], [.75, [['ni', 'Hình như có người đứng trên đồi. Nhỏ bằng con thôi. Không mặc áo ấm.']]]],
  c4: [[.25, [['me', 'Bóng của ta dưới hồ... nó vừa cười.'], ['ni', 'Con không cười đâu nhé.']]], [.7, [['me', 'Trong băng có người. Họ nắm tay nhau.']]]],
  c5: [[.5, [['suong', 'Ký ức đấy của anh trai em. Anh giữ nhẹ nhẹ thôi, nó dễ vỡ.']]]],
  c6: [[.35, [['bangde', 'Nói khẽ thôi. Họ đang ngủ.']]], [.85, [['bangde', 'Ba nghìn mùa trăng ta không nghe tiếng chân ai. Ồn thật.']]]],
  d1: [[.25, [['ni', 'Sư phụ bám chắc vào. Con nhìn xuống rồi. Đừng nhìn xuống.']]], [.75, [['hacdieu', 'Đến đây làm gì? Trả nợ, hay vay thêm?']]]],
  d4: [[.35, [['me', '"Hôm nay anh Dạ dẫn em đi xem sao. Anh bảo có ngôi tên giống em."']]], [.8, [['me', 'Trang này ướt. Mực nhòe cả chữ "anh".']]]],
  d5: [[.3, [['hacdieu', 'Ta từng đứng đúng chỗ đó, cầm đúng cái vẻ mặt đó.']]], [.8, [['vu', 'Cậu tới gần lắm rồi. Nghe này... lát nữa có chuyện gì, đừng quay lại nhìn tôi.']]]],
  e1: [[.3, [['ni', 'Con thở ra bong bóng này. Sư phụ thở thử đi.']]], [.75, [['oc', 'Ai đánh nhau trước cửa hàng nhà ta đấy? Đánh nhỏ tiếng thôi, bài hát chưa hết câu.']]]],
  e3: [[.25, [['ni', 'Dưới này không có sao. Con không thích chỗ không có sao.'], ['me', 'Thì có con đấy thôi.']]], [.7, [['voanh', 'Xuống nữa đi. Dưới đáy có chỗ cho cả hai.']]]],
  e4: [[.5, [['ni', 'Vỏ ốc này hát đúng bài Già Làng hay ru. Sao biển lại thuộc?']]]],
  e5: [[.5, [['longvuong', 'Lại một đứa đi xin. Lên bờ đi, trước khi ta nổi giận.']]]],
  f1: [[.3, [['ni', 'Mây giẫm được thật này! Sư phụ, nhảy đi, nhảy cao vào!']]], [.75, [['hacdieu', 'Ồn như cái chợ. Lên đây, ta không cắn.']]]],
  f3: [[.5, [['ni', 'Sợi nào cũng trắng bệch. Con gọi mà nó không thưa.'], ['me', 'Mang về cho bác Đe xem đã.']]]],
  h2: [[.3, [['ni', 'Xèo! Sư phụ nghe không? Đó là hai chữ đầu.']]], [.7, [['ni', 'Con sắp ghép ra rồi. Hình như là tiếng ai cười, mà cười xấu lắm.']]]],
  h5: [[.2, [['lua', 'Màu Mộc, nó thích nhất đấy. Nó bảo màu này ăn được.']]], [.5, [['lua', 'Nửa đường rồi. Nghìn năm nay ta chưa thắp quá được cái thứ hai.']]], [.9, [['ni', 'Còn một cái nữa thôi sư phụ. Màu Ám. Con cầm tay sư phụ nhé.']]]],
  f4: [[.25, [['me', 'Cây này có tên "xin cho mưa". Quả nó màu ấm nước.']]], [.6, [['voanh', 'Đẹp không? Mỗi cây là một lần có người không chịu nổi.']]], [.9, [['ni', 'Sư phụ, có một cây tên {TEN}. Con không hái đâu. Con chỉ đứng cạnh thôi.']]]],
  f5: [[.3, [['kenken', 'Đội 3 giữ cánh trái.'], ['vu', 'Quán chè giữ cánh phải!']]], [.75, [['voanh', 'Tới gần nữa đi. Ta có phần cho từng người.']]]],
  g1: [[.5, [['ni', 'Củ này giống anh Khoai! Củ này cũng giống! Con không ăn củ nào nữa đâu.']]]],
  g3: [[.5, [['suong', 'Chỗ kia mọc cái gì xanh xanh kìa. Cái đó là gì ạ?'], ['bangde', 'Cỏ. Em quên rồi à.'], ['suong', 'Vâng. Em gác lâu quá.']]]],
};
/* boss nói theo lượng máu còn lại: [1, ...] là câu lúc vào trận */
const TAUNT = {
  cuachua: [[1, [['truong', 'Vỏ nó cứng lắm. Đợi nó khuỵu xuống rồi hãy dồn sức.']]], [.5, [['vu', 'Nó sáng lên kìa! Mảnh sao trong bụng nó đấy!']]], [.2, [['me', 'Nó run. Nó cũng sợ thứ trên trời.']]]],
  namvuong: [[1, [['truong', 'Nín thở khi nó phun bào tử. Con nín thở kém lắm, nên né đi thì hơn.']]], [.5, [['vu', 'Mảnh sao ở trên mũ nó! Đánh cho nó cúi xuống!']]], [.2, [['me', 'Nó run. Nó cũng sợ thứ trên trời.']]]],
  golem: [[1, [['ren', 'Cái lò đó ông nội ta xây đấy. Đập nhẹ tay... thôi, đập mạnh vào.']]], [.5, [['vu', 'Bụng nó đỏ lên rồi! Mảnh sao ở trong đó!']]], [.2, [['me', 'Nó run. Nó cũng sợ thứ trên trời.']]]],
  kenken: [[1, [['kenken', 'Báo tên và đơn vị.'], ['me', '{TEN}. Làng {LANG}. Không có đơn vị.']]], [.66, [['kenken', 'Lê Bình, che cánh trái! ...Bình? Trả lời đi, Bình.']]], [.33, [['kenken', 'Ta chỉ cần đủ bảy viên. Chỉ một câu thôi. Tránh ra!']]], [.12, [['kenken', 'Sơn. Hình như chỗ này... hết đường rồi.']]]],
  bangde: [[1, [['bangde', 'Ngươi mang theo hơi ấm. Hơi ấm sẽ giết họ.']]], [.66, [['bangde', 'Tay ta tê rồi. Lạ thật. Ta tưởng nó tê từ lâu.']]], [.33, [['suong', 'Anh ơi! Anh nói lấy thuốc rồi về mà!'], ['bangde', '...Sương? Đừng ra đây, em.']]], [.12, [['bangde', 'Nếu ta ngã... ai canh cho họ ngủ?']]]],
  hacdieu: [[1, [['hacdieu', 'Ngươi học quyền của ông ấy. Để xem ông ấy có dạy ngươi phần nói dối không.']]], [.66, [['hacdieu', 'Chân trái. Ông ấy vẫn quên sửa lỗi chân trái cho học trò.']]], [.33, [['hacdieu', 'Phố số 9, mười một giờ năm mươi. Ngươi nợ từng phút một!'], ['me', 'Tôi biết.']]], [.12, [['hacdieu', 'Sao ngươi không cãi? Cãi đi chứ!']]]],
  longvuong: [[1, [['longvuong', 'Loài người chỉ xuống đây khi cần xin.'], ['me', 'Tôi xuống để hỏi.']]], [.5, [['longvuong', 'Hỏi? Một nghìn năm nay chưa ai hỏi.']]], [.2, [['oc', 'Ngài ơi, đứa này không xin đâu. Tôi nghe tiếng nó thở rồi.']]]],
  voanh: [[1, [['voanh', 'Ngươi mang kim chỉ đi đánh nhau à? Buồn cười thật. Ta quên mất buồn cười là gì.']]]],
};
const PLAY5 = [[1, [['hacdieu', 'Vào đi. Hôm nay ta chỉ chấm điểm.']]], [.6, [['hacdieu', 'Bảy điểm. Chân trái, ta nói bao nhiêu lần rồi.'], ['truong', 'Tám chứ. Thầy thấy tám.']]], [.25, [['hacdieu', 'Thôi được, tám.']]]];
const WHIS = ['Mệt rồi. Nói một câu thôi, ta cho ngươi đứng dậy.', 'Ước đi. Ước không đau nữa. Có gì khó đâu.', 'Người khác nhường ngươi sống, mà ngươi sống thế này thôi à?', 'Ngươi sắp tắt. Ta biết màu đó. Ta từng là chỗ của một ngôi sao.'], WHIR = ['Không.', 'Để lúc khác.', 'Đau thì đau. Của tôi mà.', 'Im đi, đang bận.'];
const STY = { q: '', b: null, bi: 0, wh: 0, ali: 0 };
const inTale = () => mode === 'play' && !tower && !arena && P1 && !P1.dead;
function taleStep(dt) {
  if (!inTale()) return; const q = curQ(); if (!q) { STY.q = ''; } else {
    if (STY.q !== q.id) { STY.q = q.id; const M = MID[q.id]; STY.i = M ? M.filter(m => P.qp >= q.c * m[0]).length : 0; }
    const m = MID[q.id]?.[STY.i]; if (m && P.qp >= q.c * m[0] && !qDone()) { STY.i++; radio(m[1]); }
    const f = P1.boss && !P1.boss.dead ? P1.boss : null, on = f && q.t === 'boss' && f.id === (q.boss === 'BH' ? homeBoss() : q.boss); if (f !== STY.b) { STY.b = f; STY.bi = STY.ali = 0; }
    if (on) { const T = q.id === 'g5' ? PLAY5 : TAUNT[f.id] || [], h = f.hp / f.max, t = T[STY.bi]; if (t && h <= t[0]) { STY.bi++; radio(t[1]); } if (q.id === 'f6') allies(f, h); }
  }
  STY.wh -= dt; if (P1.hp < ST.hp * .25 && STY.wh <= 0 && !UI.modal && P.q >= QI.b1) { STY.wh = 100; if (P.q <= QI.f6) { const k = Math.random() * 4 | 0; radio([['voanh', WHIS[k]]], 1); radio([['me', WHIR[k]]]); } else if (P.pet) radio([['ni', 'Sư phụ ngồi nghỉ một chút đi. Có ai đuổi đâu.']]); }
  lampStep(dt); allyStep(dt);
}

/* ---------- Đồng minh trong trận cuối ---------- tới theo lượng máu của Vô Ảnh; cách giúp tùy lựa chọn của bạn từ các chương trước */
const ALLY = [
  { k: 'kenken', at: .82, c: '#ff9a5a', key: 'ken', L: ['Đội 3, có mặt! Bắn!', 'Cửa ngục ta mở hết rồi. Họ xin được đứng chắn cho ngươi.'], F: [f => rain9(f, '#ff9a3c', .075), () => guard(7, '#ffb06a')] },
  { k: 'bangde', at: .64, c: '#8fe6ff', key: 'bang', L: ['Cả Băng Tinh thức rồi. Họ gửi ngươi một hơi ấm.', 'Ta ngủ đủ rồi. Đứng yên đấy, đồ đói khát.'], F: [() => { heal(ST.hp * .5); P1.ki = ST.ki; E.levelUp(P1, '#8fe6ff'); }, f => { f.stun = Math.max(f.stun, 4); f.act = f.cast = null; E.wave(f.x, f.y + 6, '#bfe8ff', 220, .6, 1); E.pillar(f.x, f.y, '#8fe6ff', 60, 1); hitFoe(f, f.max * .02, { pet: 1, c: '#8fe6ff', raw: 1 }); }] },
  { k: 'vu', at: .46, c: '#ff8a7a', key: 'that', L: ['Cậu nói thật với tôi. Tôi trả cậu một phát thật.', 'Cậu không nói, nhưng tôi đợi được. Trong lúc đợi thì bắn đã.'], F: [f => { P1.counter = Math.max(P1.counter || 0, 9); shot1(f, .05); }, f => { armor(f, 999); shot1(f, .035); }] },
  { k: 'hacdieu', at: .28, c: '#d06cff', key: 'hac', L: ['Làng ta, ngươi nói thế còn gì. Vậy để ta đứng trước.', 'Chưa tha thì đứng sang bên. Ta chém xong rồi cãi tiếp.'], F: [() => { P1.inv = Math.max(P1.inv, 5); guard(6, '#d06cff'); }, f => { for (let i = 0; i < 4; i++) after(i * .16, () => { if (!f.dead) { E.slash(f.x, f.y + f.h / 2, i % 2 ? 1 : -1, '#d06cff', 170); hitFoe(f, f.max * .02, { pet: 1, c: '#d06cff', raw: 1 }); shake(.2); } }); }] },
  { k: 'lua', at: .13, c: '#ffd9a0', L: ['Khoai ơi, dậy thôi con. Trời sáng rồi.'], F: [f => HK.forEach((k, i) => after(i * .14, () => { if (f.dead) return; E.pillar(f.x + (i - 4.5) * 22, gnd(f.x), HE[k].c, 26, .7); E.wave(f.x, f.y + f.h / 2, HE[k].c, 150, .4); hitFoe(f, f.max * .007, { pet: 1, c: HE[k].c, raw: 1 }); }))] },
];
const guard = (t, c) => { P1.shL = 5; P1.shC = c; P1.shield = Math.max(P1.shield, t); E.circle(P1.x, P1.y + 3, c, 80, 1, { flat: 1 }); E.wave(P1.x, P1.y + 40, c, 120, .5); }, shot1 = (f, k) => { E.zap(P1.x - P1.dir * 60, P1.y + 50, f.x, f.y + f.h / 2, '#ff8a7a', 1); E.boom(f.x, f.y + f.h / 2, '#ff8a7a', 130); shake(.3); sfx('beam'); hitFoe(f, f.max * k, { pet: 1, c: '#ff8a7a', raw: 1 }); };
const rain9 = (f, c, sum) => { for (let i = 0; i < 9; i++) after(.2 + i * .15, () => { if (f.dead) return; const x = f.x + rnd(-70, 70), y = gnd(x); E.pillar(x, y, c, 16, .3); E.boom(x, y + 24, c, 70); sfx('boom'); shake(.12); hitFoe(f, f.max * sum / 9, { pet: 1, c, raw: 1 }); }); };
let ALN = [];
function allies(f, h) { const a = ALLY[STY.ali]; if (!a || h > a.at || f.inP > 0) return; STY.ali++; const i = a.key ? P.ch[a.key] || 0 : 0; radio([[a.k, a.L[i]]]); const L = NPCS[a.k].look, m = makeHero(L), d = Math.sign(f.x - P1.x) || 1, x = clamp(P1.x - d * (70 + ALN.length * 46), 40, W.map.w - 40), sc = NPCS[a.k].sc || 1; m.root.scale.setScalar(sc); scene.add(m.root); ALN.push({ m, x, d, sc, t: 0, ep: epoch, f }); E.flash(x, gnd(x) + 44, a.c, 110, .35); E.pillar(x, gnd(x), a.c, 26, .6); sfx('level'); after(.7, () => { if (!f.dead) a.F[i](f); }); }
function allyStep(dt) { for (const a of ALN.slice()) { a.t += dt; const out = a.ep !== epoch || a.t > 14 || a.f.dead && a.t > 5; if (out) { if (a.ep === epoch) { E.flash(a.x, gnd(a.x) + 40, '#ffffff', 70, .3); } a.m.dispose(); ALN.splice(ALN.indexOf(a), 1); continue; } a.d = Math.sign(a.f.x - a.x) || 1; a.m.dir = a.d; a.m.root.position.set(a.x * S, gnd(a.x) * S, -.4); a.m.pose({ state: 'idle', t: G.time + a.x, atk: 1, combo: 0, cast: a.t > .5 && a.t < 1.8 ? 'beam' : null, sp: 0, vy: 0, on: 1, front: 0 }, dt); } }

/* ---------- Mười ngọn đèn của Khoai ---------- ở Phế Tích Sao, thắp xong thì sáng mãi */
const LPX = i => 250 + i * 252; let LP = null, lpT = 0;
const lampTex = () => texOf('lamp', () => { const c = cvOf(128, 256), x = c.getContext('2d'); x.lineJoin = 'round'; const put1 = (d, a, b, w = 6) => { const p = new Path2D(d), g = x.createLinearGradient(20, 0, 108, 0); g.addColorStop(0, a); g.addColorStop(.42, a); g.addColorStop(1, b); x.lineWidth = w; x.strokeStyle = '#150d2a'; x.stroke(p); x.fillStyle = g; x.fill(p); }; put1('M34 250L42 232H86L94 250Z', '#8f88b8', '#4a4478'); put1('M52 234L56 128H72L76 234Z', '#a49cc8', '#4a4478'); put1('M36 130L46 114H82L92 130Z', '#b8b0d8', '#544c86'); put1('M42 114V62H52V114ZM76 114V62H86V114Z', '#a49cc8', '#4a4478'); put1('M18 66Q40 52 48 34H80Q88 52 110 66L104 72H24Z', '#c4bce4', '#544c86'); put1('M56 34L58 20Q64 10 70 20L72 34Z', '#b8b0d8', '#544c86'); x.strokeStyle = '#ffffff55'; x.lineWidth = 3; x.beginPath(); x.moveTo(28, 63); x.quadraticCurveTo(46, 52, 53, 38); x.moveTo(57, 134); x.lineTo(54, 228); x.stroke(); return c; });
function lampOff() { if (!LP) return; LP.g.forEach(m => { scene.remove(m); m.material.dispose(); }); LP = null; }
function lampStep(dt) {
  const need = W.map.id === 'hu2' && P.q >= QI.h5; if (LP && (LP.ep !== epoch || !need)) lampOff(); if (!need) return;
  if (!LP) { LP = { ep: epoch, g: [], s: [] }; for (let i = 0; i < 10; i++) { const x = LPX(i), y = gnd(x), m = new T3.Mesh(gQuad, new T3.MeshBasicMaterial({ map: lampTex(), transparent: true, alphaTest: .02 })), s = new T3.Mesh(gQuad, addMat(starTex(), HE[HK[i]].c)); m.scale.set(1.1, 2.2, 1); m.position.set(x * S, y * S + 1.02, -.75); m.renderOrder = .4; s.position.set(x * S, y * S + 1.42, -.7); s.renderOrder = .5; scene.add(m, s); LP.g.push(m, s); LP.s.push(s); } }
  const act = curQ()?.id === 'h5', n = P.q > QI.h5 ? 10 : P.qp; LP.s.forEach((s, i) => { const on = i < n, nx = act && i === n, k = on ? 2.6 + Math.sin(G.time * 3 + i) * .16 : nx ? .7 + Math.sin(G.time * 5) * .25 : 0; s.scale.setScalar(Math.max(.001, k)); s.material.opacity = on ? 1 : .7; if (on && onCam({ x: LPX(i), y: 0 }) && Math.random() < dt * 5) part(LPX(i) + rnd(-10, 10), gnd(LPX(i)) + 60, { z: -.6, vy: rnd(.5, 1.3), life: 1, size: rnd(.06, .13), c: HE[HK[i]].c, k: 2 }); });
  if (!act || n > 9 || UI.modal) return; const x = LPX(n), h = HE[HK[n]]; if (Math.abs(P1.x - x) < 52 && P1.y - gnd(x) < 80) { lpT += dt; if (Math.random() < dt * 30) part(P1.x + rnd(-14, 14), P1.y + rnd(20, 60), { vx: (x - P1.x) * S * 1.6, vy: 1, life: .6, size: .12, c: h.c, k: 2 }); if (lpT > .9) { lpT = 0; const y = gnd(x); E.flash(x, y + 58, h.c, 150, .4); E.wave(x, y + 58, h.c, 170, .6); E.pillar(x, y, h.c, 22, .7); shake(.15); sfx('rare'); say(x, y + 112, h.n, h.c, 1); ev('lamp'); if (n < 9) for (const d of [-1, 1]) { const f = wild(pick(W.map.mobs), clamp(x + d * rnd(120, 190), 60, W.map.w - 60), W.map.tier); if (f) { f.aggro = 9; E.flash(f.x, f.y + 20, '#8a3aff', 60, .3); } } } } else lpT = Math.max(0, lpT - dt);
}
const react4 = react; react = function (...a) { react4(...a); ev('rx'); };
/* tự đánh biết đi tới ngọn đèn kế tiếp */
const autoPlay7 = autoPlay; autoPlay = function (dt) { if (curQ()?.id === 'h5' && W.map.id === 'hu2' && P.qp < 10) { const x = LPX(P.qp) - P1.x; if (Math.abs(x) > 30) return { ix: Math.sign(x), up: false }; return { ix: 0, up: false }; } return autoPlay7(dt); };
const update7 = update; update = function (dt) { update7(dt); taleStep(dt); stgStep(dt); radStep(dt); };

/* ---------- Tóm tắt chương và rạp phim ---------- */
const RECAP = [
  'Bảy ngôi sao rơi trong một đêm. Bạn theo dấu các mảnh vỡ, gặp Hạ Vũ, hạ {BH}. Sáng hôm sau, một đứa trẻ không nhà ngồi trước cổng làng và nhận bạn làm sư phụ.',
  'Đại Tá Kền Kền gom ngọc để ước cho Đội 3 sống lại. Hạ Vũ kể về Phố số 9, nơi cả phố biến mất vì một điều ước của ai đó. Bạn thắng, và nghe ông điểm danh lần cuối.',
  'Băng Đế đóng băng cả hành tinh để giữ em gái và dân mình khỏi chết. Bạn gọi ông dậy. Về làng, bác Đe nói ra sự thật: chính bạn là đứa trẻ được cứu bằng điều ước đã tắt Phố số 9.',
  'Hắc Diệu là học trò cũ của Già Làng, và là anh của bé An. Hắn muốn không ai còn ước được nữa. Bạn thú nhận với Hạ Vũ, hạ Hắc Diệu, rồi thấy Già Làng vẫn để phần cơm cho hắn suốt mười hai năm.',
  'Long Vương kể về điều ước đầu tiên: người canh sao cứu con gái bằng ngôi sao thứ tám, tên là Khoai. Chỗ trống nó để lại biết đói, và thành Vô Ảnh.',
  'Hắc Diệu đổi phe. Bác Đe rèn được cây kim vá trời từ mảnh sao đầu tiên bạn nhặt. Nhưng sợi chỉ trắng cứ đứt mãi.',
  'Mười hệ là mười màu của Khoai. Bạn đi xin lại từng màu từ những người đang giữ ấm nó, gặp Lúa, đứa trẻ được cứu đầu tiên, và cả làng cùng bện một sợi chỉ không đứt.',
  'Vô Ảnh dụ mọi người bằng điều họ mong nhất. Không ai thắng nó bằng một điều ước. Mỗi người buông ra một điều, và bầu trời được khâu lại.',
  'Khoai lang, tân gia, mùa xuân ở Băng Tinh, buổi tập của thầy Dạ. Đếm lại, trời có tám ngôi sao.',
];
CHAPTERS.forEach((c, i) => c.r = RECAP[i] ?? c.r);
const qMain4 = UI.q_main; UI.q_main = function () { let i = -1; const h = qMain4.call(this); return h.replace(/<details class="ch (xong|dang)"[^>]*>.*?<\/summary>/gs, (m, st) => { i++; return st === 'xong' ? `${m}<p class="tt">${qText(CHAPTERS[i].r)}</p>` : m; }); };
const qKy4 = UI.q_ky; UI.q_ky = function () { const L = Object.entries(CINES), n = L.filter(([k]) => filmSeen(k)).length; return `<h3>Phim đã xem ${n}/${L.length}</h3><div class="rap">${L.map(([k, d]) => filmSeen(k) ? `<button type="button" data-film="${k}" class="${d.dark ? 'dk' : ''}">${d.n}</button>` : `<button type="button" disabled>${d.dark ? 'Có một kết khác. Nó mở khi bạn trả lời sai.' : 'Chưa chiếu'}</button>`).join('')}</div>${qKy4.call(this)}`; };
document.addEventListener('click', e => { const b = e.target.closest?.('[data-film]'); if (!b) return; if (tower || arena) return toast('Ra khỏi trận đấu rồi hãy xem phim.'); UI.close(); const o = OPT.cut; OPT.cut = 1; UI.film(b.dataset.film, () => { UI.nt = 'ky'; UI.open('nvu'); }); OPT.cut = o; });
