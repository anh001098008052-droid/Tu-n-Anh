/* TINH LINH: thú nhỏ bay theo người chơi. Hình vẽ bằng mã theo lớp (đuôi, cánh, thân, mắt) để cử động được. */
/* c: màu [sáng, chính, tối, viền, bụng, mắt]. ps: chỉ số tăng. at: vùng có tinh linh hoang */
const SPIRITS = {
  lua: { n: 'Hỏa Hồ', e: ['Lửa Nhí', 'Hỏa Hồ', 'Cửu Vĩ Hỏa Hồ'], c: ['#ffd27a', '#ff8a3c', '#d8482a', '#6a1f1c', '#fff1d8', '#ff7a1a'], ps: 'dmg', at: 'xich2', sk: 'Mưa Lửa', cd: 16, d: 'Gọi 6 quả cầu lửa rơi xuống bầy quái.' },
  nuoc: { n: 'Thủy Long', e: ['Bọt Biển', 'Thủy Long', 'Hải Vương Long'], c: ['#b8f1ff', '#4cb8f0', '#2a72c8', '#163a72', '#effcff', '#1f8fe0'], ps: 'ki', at: 'lam2', sk: 'Bong Bóng Hộ Thể', cd: 20, d: 'Hồi 25% KI và dựng khiên nước trong 4 giây.' },
  la: { n: 'Mộc Linh', e: ['Lá Non', 'Mộc Linh', 'Thần Mộc'], c: ['#e4f7a0', '#8fd14a', '#4a9a3c', '#23491f', '#fbffe0', '#4aa02c'], ps: 'hp', at: 'luc2', sk: 'Mưa Xuân', cd: 18, d: 'Hồi 18% máu cho bạn và đệ tử.' },
  set: { n: 'Lôi Tước', e: ['Sét Con', 'Lôi Tước', 'Lôi Phượng'], c: ['#fff6a0', '#ffd02e', '#e8931c', '#6b3a10', '#fffbe0', '#8a4af0'], ps: 'crit', at: 'thiet2', sk: 'Thiên Lôi', cd: 15, d: 'Giáng sét xuống 5 quái gần nhất, làm choáng.' },
  bang: { n: 'Băng Cú', e: ['Tuyết Mi', 'Băng Cú', 'Tuyết Nguyệt Cú'], c: ['#ffffff', '#bfe6fb', '#7fb0e8', '#2c4a86', '#ffffff', '#2f9ae8'], ps: 'gold', at: 'bang2', sk: 'Đóng Băng', cd: 18, d: 'Đóng băng mọi quái xung quanh trong 2,5 giây.' },
  sao: { n: 'Tinh Miêu', e: ['Sao Đêm', 'Tinh Miêu', 'Ngân Hà Miêu'], c: ['#d9b8ff', '#8a5ae0', '#5230a8', '#251252', '#f2e6ff', '#ffd23f'], ps: 'exp', at: 'hu2', sk: 'Mưa Sao Băng', cd: 17, d: 'Sao băng quét ngang màn, đánh mọi quái phía trước.' },
  lanDo:{n:'Kỳ Lân Đồng',e:['Đốm Đồng','Kỳ Lân Đồng','Kim Lân Nhật Thực'],c:['#fff5aa','#ff7144','#ad1857','#481438','#ffe5bc','#ffe83b'],ps:'dmg',at:'xich3',sk:'Hỏa Ấn',cd:16,d:'Nổ ấn lửa quanh mục tiêu, trúng tối đa 4 địch trong bán kính 110.',art:'lua'},
  diepNgoc:{n:'Ngọc Điệp',e:['Cánh Sương','Ngọc Điệp','Điệp Hậu Lưu Ly'],c:['#c7ffff','#25dfde','#4251cf','#19245e','#e7ffff','#ffd060'],ps:'ki',at:'lam3',sk:'Kén Lưu Ly',cd:20,d:'Khi KI còn tối đa 60%, hồi 30% KI và bắn tia ngọc.',art:'nuoc'},
  huouSen:{n:'Hươu Liên Hoa',e:['Nụ Sen','Hươu Liên Hoa','Lộc Thần Xuân Vũ'],c:['#fff8cd','#ff95bb','#bd438e','#642852','#fff8ed','#11ac8f'],ps:'hp',at:'luc3',sk:'Mưa Hoa',cd:18,d:'Khi bạn hoặc đệ tử còn tối đa 60% máu, hồi 15% cho bạn và 30% cho đệ tử.',art:'la'},
  thoTrang:{n:'Thỏ Nguyệt',e:['Bông Trăng','Thỏ Nguyệt','Ngọc Thố Thiên Hà'],c:['#ffffff','#bea8ff','#6743b6','#332463','#fffaff','#43edff'],ps:'exp',at:'bang3',sk:'Vũ Tinh',cd:17,d:'Tung ba nhát trăng liên tiếp vào một mục tiêu.',art:'sao'},
};
const TL_EVO = [0, 15, 35], TL_MAX = 60;

/* ---------- Hình ---------- */
const SPN = 320, SPZ = .9, SPX = 44, SPY = 16, spCv = {}; /* SPZ, SPX, SPY: thu nhỏ và dời hình cho cánh không bị cụt */
function spLayer(id, st, k) {
  const key = id + st + k; if (spCv[key]) return spCv[key]; const c = cvOf(SPN, SPN), x = c.getContext('2d'), [A, B, D, O, W, I] = SPIRITS[id].c; x.lineJoin = x.lineCap = 'round'; spCv[key] = c; x.setTransform(SPZ, 0, 0, SPZ, SPX, SPY);
  const lg = (y0, y1, ...s) => { const g = x.createLinearGradient(0, y0, 0, y1); s.forEach((q, i) => g.addColorStop(i / (s.length - 1), q)); return g; }, rg = (X, Y, r, ...s) => { const g = x.createRadialGradient(X - r * .3, Y - r * .4, r * .08, X, Y, r); s.forEach((q, i) => g.addColorStop(i / (s.length - 1), q)); return g; };
  const sh = (d, f, w = 5, o = O) => { const p = new Path2D(d); if (w) { x.lineWidth = w * 2; x.strokeStyle = o; x.stroke(p); } x.fillStyle = f; x.fill(p); return p; }, el = (X, Y, a, b, f, w = 0, r = 0) => { const p = new Path2D(); p.ellipse(X, Y, a, b, r, 0, TAU); if (w) { x.lineWidth = w * 2; x.strokeStyle = O; x.stroke(p); } x.fillStyle = f; x.fill(p); return p; };
  const at = (X, Y, r, s, f) => { x.save(); x.translate(X, Y); x.rotate(r); x.scale(s, s); f(); x.restore(); }, inn = (p, f) => { x.save(); x.clip(p); f(); x.restore(); };
  const flame = (l = 1) => { const p = sh('M0 12C-22 14-46 4-58-16C-66-32-62-52-74-66C-52-64-40-54-36-40C-34-56-40-70-34-88C-16-74-8-54-10-34C-2-40 2-50 2-60C16-42 20-18 14-2Z', lg(-88, 14, A, B, D)); inn(p, () => { sh('M-2 8C-20 8-38-2-46-18C-34-14-26-18-24-30C-14-26-12-14-14-6C-6-8-2-16 0-24C8-14 8 2-2 8Z', '#fff2b0', 0); }); };
  const leaf = (L = 86, w = 30, f) => { const p = sh(`M0 0C${-w} ${-L * .3} ${-w} ${-L * .72} 0 ${-L}C${w} ${-L * .72} ${w} ${-L * .3} 0 0Z`, f || lg(-L, 0, A, B, D)); inn(p, () => { x.fillStyle = '#ffffff40'; x.beginPath(); x.ellipse(-w * .45, -L * .55, w * .35, L * .34, 0, 0, TAU); x.fill(); x.strokeStyle = D; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -4); x.lineTo(0, -L * .86); for (const y of [.3, .5, .7]) { x.moveTo(0, -L * y + 8); x.lineTo(-w * .5, -L * y - 6); x.moveTo(0, -L * y + 8); x.lineTo(w * .5, -L * y - 6); } x.stroke(); }); };
  const bolt = (s = 1) => sh('M0 0L-30-24L-20-32L-52-58L-36-62L-60-96L-6-60L-20-54L8-28L-4-24Z', lg(-96, 0, '#ffffff', A, B, D));
  const shard = (L = 80, w = 15) => { sh(`M0 0L${-w} ${-L * .3}L${-w * .5} ${-L}L${w} ${-L * .36}Z`, lg(-L, 0, '#ffffff', B, D)); x.fillStyle = '#ffffffb0'; x.beginPath(); x.moveTo(-w * .5, -L * .92); x.lineTo(-w * .7, -L * .32); x.lineTo(0, -L * .1); x.fill(); };
  const star = (r, f, w = 5) => { let d = ''; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .5 : r; d += (i ? 'L' : 'M') + (Math.cos(a) * q).toFixed(1) + ' ' + (Math.sin(a) * q).toFixed(1); } sh(d + 'Z', f, w); };
  const fin = () => { const p = sh('M0 6C-26 4-52-10-72-40C-54-38-50-42-46-48C-52-60-54-70-52-84C-22-72 2-44 10-8Z', lg(-84, 6, '#e8fdff', A, B)); inn(p, () => { x.strokeStyle = D + '90'; x.lineWidth = 3; x.beginPath(); x.moveTo(4, 0); x.lineTo(-64, -36); x.moveTo(6, -4); x.lineTo(-48, -76); x.stroke(); }); };
  if (k === 'glow') { const g = x.createRadialGradient(160, 170, 10, 160, 170, 150); g.addColorStop(0, B + (st > 2 ? 'c8' : '90')); g.addColorStop(.45, B + '38'); g.addColorStop(1, B + '00'); x.fillStyle = g; x.fillRect(-60, -40, 460, 460); }
  const form=SPIRITS[id].art;
  if(form && k==='tail'){
    if(id==='thoTrang')el(93,207,26,25,rg(93,207,30,W,B,D),4);
    else for(let i=0;i<=st;i++)at(110,210,-2+i*.41,.68+i*.09,()=>leaf(92,19,i%2?A:B));
  }
  if(form && (k==='wingF'||k==='wingB')){
    const back=k==='wingB';
    at(back?147:111,back?154:176,back?.46:0,.62+.14*st,()=>{
      if(id==='diepNgoc'){
        sh('M0 0Q-99 44 -90 -16Q-136 -133 -65 -95Q-14 -69 0 0Z',lg(-100,16,A,B,D));
        sh('M-5 -3Q-90 -22 -91 -82Q-39 -74 -5 -3Z',D,2);
        el(-69,-57,12,17,A,3,-.6);el(-62,-4,10,9,W,2);
      }else if(id==='lanDo')at(0,0,-.37,.92,flame);
      else for(let i=0;i<3;i++)at(0,0,-1.74+i*.46,1,()=>leaf(58+i*11,17,i===1?W:B));
    });
  }
  if (k === 'tail') {
    if (id === 'lua') { const n = st === 1 ? [0] : st === 2 ? [-.42, .3] : [-1, -.5, .12, .62]; for (const a of n) at(108, 206, a - .1, st > 2 ? .98 : 1, flame); }
    if (id === 'nuoc') { const p = sh('M118 214C92 226 62 222 48 200C38 182 48 164 62 166C58 178 62 190 76 192C94 194 104 184 116 176Z', lg(160, 226, A, B, D)); at(56, 172, -.35, st > 1 ? .8 : .56, fin); if (st > 2) at(58, 180, -1.15, .7, fin); }
    if (id === 'la') { at(108, 212, -1.9, .72, () => leaf(80, 26)); if (st > 1) at(108, 212, -1.25, .72, () => leaf(80, 26)); if (st > 2) at(106, 216, -2.5, .62, () => leaf(80, 26)); }
    if (id === 'set') { at(108, 208, -.75, st > 1 ? .95 : .7, bolt); if (st > 1) at(108, 212, -1.25, .85, bolt); if (st > 2) at(108, 204, -.25, .9, bolt); }
    if (id === 'bang') for (const [a, s] of [[-1.35, .7], [-1.8, .85], [-2.25, .7]].slice(0, st > 1 ? 3 : 2)) at(110, 210, a, s, () => shard(84, 17));
    if (id === 'sao') { const T = (a, s) => at(110, 212, a, s, () => { x.strokeStyle = O; x.lineWidth = 30; const p = new Path2D('M0 0C-34 10-62-10-54-40C-50-56-62-62-70-60'); x.stroke(p); x.strokeStyle = B; x.lineWidth = 20; x.stroke(p); x.strokeStyle = A + '90'; x.lineWidth = 6; x.stroke(p); x.translate(-72, -62); star(24, lg(-24, 24, '#fff6b0', '#ffc02e')); }); if (st > 2) T(-.62, .92); T(0, 1); }
  }
  if (k === 'wingB' || k === 'wingF') {
    const f = k === 'wingF', s = [.62, .86, 1.12][st - 1] * (f ? 1 : .86), a0 = f ? 0 : .42; if (st < 2 && (id === 'lua' || id === 'nuoc' || id === 'sao')) return c; const X = f ? 122 : 146, Y = f ? 176 : 152; if (!f) x.filter = 'brightness(.86)';
    if (id === 'lua') at(X, Y, -.5 + a0, s * .86, flame);
    if (id === 'nuoc') at(X, Y, -.1 + a0, s, fin);
    if (id === 'la') { at(X, Y, -1.5 + a0, s, () => leaf(88, 27)); at(X, Y, -.86 + a0, s * 1.1, () => leaf(94, 29)); }
    if (id === 'set') { at(X, Y, -.62 + a0, s * .96, bolt); at(X, Y, -.12 + a0, s * .96, bolt); }
    if (id === 'bang') for (const [a, L] of [[-1.85, 66], [-1.4, 84], [-.95, 98], [-.5, 80]]) at(X, Y, a + a0, s, () => shard(L, 17));
    if (id === 'sao') at(X, Y, -.2 + a0, s, () => { const p = sh('M0 6C-20 8-40 2-58-14C-52-18-50-24-52-30C-64-34-76-46-82-64C-70-62-62-66-60-74C-66-84-68-92-66-104C-30-92 6-50 12-6Z', lg(-104, 6, '#ffe9ff', A, B, D)); inn(p, () => { x.fillStyle = '#fff'; for (const [a, b, r] of [[-30, -40, 3], [-50, -58, 2.4], [-18, -22, 2.2], [-44, -20, 2]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); } }); });
    x.filter = 'none';
  }
  if (k === 'body') {
    if(form){
      // Layered silhouettes behind the face, clear of the eye and mouth layers.
      for(const side of [-1,1])at(158,178,0,1,()=>{
        x.scale(side,1)
        if(id==='lanDo'){
          sh('M25 -28Q65 -22 79 -55Q87 -20 69 -5L91 -14Q83 18 62 27L78 29Q64 51 27 47Z',lg(-52,43,'#fff8ba','#ffad38','#cb2840'),4)
          sh('M43 0L72 -21L61 4L73 0L46 30Z','#fff5b5',0)
        }
        if(id==='huouSen'){
          sh('M8 40Q45 44 80 10Q77 51 42 61L59 70Q21 79 0 56Z',lg(18,73,'#baffde','#31c29c','#126378'),4)
          at(22,62,side*.05+.66,1,()=>leaf(55,22,lg(-55,0,W,B,D)))
        }
        if(id==='thoTrang'){
          el(50,38,21,22,rg(45,30,30,W,A,B),4)
          el(51,44,9,7,'#ffb9d6')
          for(let j=-1;j<=1;j++)el(51+j*8,33+Math.abs(j)*3,3,4,'#ffb9d6')
        }
        if(id==='diepNgoc'){
          sh('M28 28Q83 20 89 51Q78 83 32 48Z',lg(29,70,A,B,D),4)
          el(71,49,9,9,I,3);el(69,46,4,4,W)
        }
      })
    }
    if(form)for(const side of [-1,1])at(158+side*34,135,side*.32,1,()=>{
      if(id==='thoTrang'){el(0,-39,20,57,lg(-94,11,A,B),5);el(0,-42,9,39,'#ffb2dc')}
      if(id==='lanDo')sh('M-20 0Q3 -28 -8 -74Q31 -41 14 0Z',lg(-74,0,W,'#ffc341',D));
      if(id==='huouSen'){sh('M-8 0L-9 -23L-32 -41L-29 -51L-9 -39L0 -77L9 -70L5 -33L24 -49L29 -39L8 -17L8 0Z','#ffda8c',3);at(side*15,-4,side*1.2,1,()=>leaf(48,18,'#49e1b4'))}
      if(id==='diepNgoc'){sh('M-4 0Q-9 -46 15 -56Q-4 -34 4 0Z',O,2);el(15,-56,9,9,I,3)}
    });
    const ear = (X, Y, r, s, d, i) => at(X, Y, r, s, () => { sh(d, lg(-70, 0, B, D)); x.fillStyle = i; x.beginPath(); x.moveTo(-12, -8); x.lineTo(-3, -46); x.lineTo(14, -8); x.fill(); });
    if (id === 'lua') { const d = 'M-24 6C-24-24-16-52-4-74C12-54 24-28 26 4Z'; ear(118, 132, -.42, 1, d, '#ffe2c0'); ear(190, 126, .3, 1.02, d, '#ffe2c0'); }
    if (id === 'sao') { const d = 'M-26 8C-26-18-18-42-6-58C12-44 24-22 26 6Z'; ear(118, 134, -.4, 1, d, '#ffb8e8'); ear(190, 128, .32, 1, d, '#ffb8e8'); }
    if (id === 'nuoc') { at(112, 150, -.1, .62, fin); at(136, 122, -.42, .8, () => sh('M-9 4C-10-18-16-34-26-46C-4-42 10-22 12 2Z', lg(-46, 4, '#fff8d8', '#f0c878'))); at(184, 118, .12, .8, () => sh('M-9 4C-10-18-16-34-26-46C-4-42 10-22 12 2Z', lg(-46, 4, '#fff8d8', '#f0c878'))); }
    if (id === 'set') for (const [X, r, s] of [[140, -.6, .5], [160, -.05, .62], [178, .5, .46]]) at(X, 122, r + .5, s, bolt);
    if (id === 'bang') { at(118, 132, -.5, .72, () => shard(76, 22)); at(196, 126, .62, .72, () => shard(76, 22)); }
    if (id === 'la') { at(158, 122, -.75, .72, () => leaf(80, 26)); at(158, 122, .72, .66, () => leaf(80, 26)); if (st > 1) at(158, 118, 0, .5, () => { for (let i = 0; i < 5; i++) { x.save(); x.rotate(i * TAU / 5); el(0, -20, 13, 17, '#ffb8dc', 4); x.restore(); } el(0, 0, 11, 11, '#ffd23f', 0); }); }
    if (id !== 'nuoc' && id !== 'la') { const F = id === 'set' || id === 'bang' ? '#ffb347' : D; el(142, 226, 13, 9, F, 5); el(180, 228, 13, 9, F, 5); }
    const p = el(158, 174, 66, 56, rg(158, 174, 78, A, B, B, D), 6);
    inn(p, () => { el(180, 204, 46, 36, W); x.globalAlpha = .28; x.fillStyle = D; x.beginPath(); x.ellipse(158, 174, 66, 56, 0, 0, TAU); x.ellipse(172, 160, 66, 58, 0, 0, TAU, true); x.fill('evenodd'); x.globalAlpha = 1; if (id === 'bang') { el(148, 164, 28, 27, '#ffffffd8'); el(198, 164, 25, 26, '#ffffffd8'); } if (id === 'sao') { x.fillStyle = '#ffffffc0'; for (const [a, b, r] of [[112, 176, 3], [122, 196, 2.4], [106, 192, 2], [136, 208, 2.2]]) { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fill(); } } });
    el(132, 136, 17, 8, '#ffffff9c', 0, -.5); el(154, 128, 5, 3.4, '#ffffff9c', 0, -.2);
    el(130, 190, 11, 6.5, '#ff7a8ea0'); el(212, 188, 9, 6.5, '#ff7a8ea0');
    if (id === 'set' || id === 'bang') sh('M166 178C174 174 184 174 190 179C186 188 180 194 176 194C172 192 168 186 166 178Z', lg(174, 194, '#ffcf5a', '#f08a28'), 4); else { sh('M166 184C172 188 182 188 188 183C187 196 181 201 176 201C170 200 166 194 166 184Z', '#8a2a3a', 3.5); el(177, 196, 6, 4, '#ff8a94'); if (id === 'lua' || id === 'sao') el(177, 178, 5, 3.4, O); }
    if (st > 1) at(170, 134, 0, st > 2 ? 1.15 : .9, () => { sh('M0-15L10 0L0 15L-10 0Z', lg(-15, 15, '#ffffff', I, O), 3.5); x.fillStyle = '#ffffffd0'; x.beginPath(); x.moveTo(-1, -10); x.lineTo(-6, 0); x.lineTo(0, -1); x.fill(); });
    if (st > 2) { x.strokeStyle = O; x.lineWidth = 13; const q = new Path2D('M102 206C122 226 192 234 214 206'); x.stroke(q); x.strokeStyle = '#ffd23f'; x.lineWidth = 7; x.stroke(q); at(164, 224, 0, .6, () => star(18, '#fff2a0', 5)); }
  }
  if (k === 'eyes') for (const [X, s] of [[150, 1], [198, .9]]) { el(X, 164, 12.5 * s, 16 * s, O); const p = new Path2D(); p.ellipse(X, 165, 10 * s, 13.5 * s, 0, 0, TAU); inn(p, () => { x.fillStyle = lg(150, 180, '#14081f', I, '#ffffff'); x.fillRect(X - 20, 145, 40, 40); }); el(X - 3.5 * s, 157.5, 5 * s, 6 * s, '#fff'); el(X + 4 * s, 171, 2.6 * s, 3 * s, '#ffffffd8'); }
  if (k === 'halo') {
    if (id === 'sao' && st > 1) at(150, 60, -.3, st > 2 ? 1 : .75, () => sh('M10-30C-18-26-30 4-12 24C4 40 30 34 36 18C16 26-2 14-2-6C-2-18 4-26 10-30Z', lg(-30, 36, '#fffbd0', '#ffc02e')));
    else if (st > 2) { x.lineWidth = 15; x.strokeStyle = O; x.beginPath(); x.ellipse(160, 62, 46, 13, -.06, 0, TAU); x.stroke(); x.lineWidth = 8; x.strokeStyle = lg(48, 78, '#fff8c8', '#ffc02e'); x.stroke(); }
  }
  return c;
}
const SPL = ['glow', 'halo', 'tail', 'wingB', 'body', 'eyes', 'wingF'];
const spPic = (id, st = 1, dark) => { const k = 'tl' + id + st + (dark ? 'd' : ''); if (icCache[k]) return icCache[k]; const c = cvOf(SPN, SPN), x = c.getContext('2d'); for (const l of SPL) if (l !== 'glow') x.drawImage(spLayer(id, st, l), 0, 0); if (dark) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#2c4684e0'; x.fillRect(0, 0, SPN, SPN); } const z = st === 1 ? 238 : st === 2 ? 268 : 296, v = cvOf(z, z); v.getContext('2d').drawImage(c, Math.max(-6, 178 - z / 2 - (st > 1 ? 14 : 8)), Math.max(0, (st === 1 ? 164 : 156) - z / 2), z, z, 0, 0, z, z); return icCache[k] = v.toDataURL(); };

/* ---------- Dữ liệu nuôi ---------- */
/* P.tl = { own: { loài: { l: cấp, x: kinh nghiệm, s: dạng } }, on: loài đang đi theo } */
const tlNew = race => ({ own: { [{ lam: 'nuoc', luc: 'la', xich: 'lua' }[race]]: { l: 1, x: 0, s: 1 } }, on: { lam: 'nuoc', luc: 'la', xich: 'lua' }[race] });
const tlFix = (t, race) => { const o = {}; for (const k in SPIRITS) { const q = t?.own?.[k]; if (q) { const l = clamp(q.l | 0, 1, TL_MAX); o[k] = { l, x: Math.max(0, +q.x || 0), s: clamp(q.s | 0, 1, l >= 35 ? 3 : l >= 15 ? 2 : 1) }; } } const d = tlNew(race); if (!Object.keys(o).length) return d; return { own: o, on: t.on === '' || o[t.on] ? t.on : Object.keys(o)[0] }; };
const tlOn = () => P.tl.on && P.tl.own[P.tl.on], tlNeed = l => Math.round(8 + l * l * .35), tlName = (id, s) => SPIRITS[id].e[s - 1];
const tlPas = (id, q) => Math.round((4 + q.l * .25) * [1, 1.2, 1.5][q.s - 1] * (id === 'crit' ? .5 : 1) * 10) / 10, tlHit = q => (.2 + q.l * .009) * [1, 1.25, 1.6][q.s - 1];
const tlEvoCost = s => s === 1 ? { da: 15, gem: 20 } : { da: 50, gem: 60 }, tlCanEvo = q => q.s < 3 && q.l >= TL_EVO[q.s];
function tlExp(n) { const q = tlOn(); if (!q || q.l >= TL_MAX) return; q.x += n; let up = 0; while (q.l < TL_MAX && q.x >= tlNeed(q.l)) { q.x -= tlNeed(q.l); q.l++; up = 1; } if (up) { recalc(); if (spr) { E.wave(spr.x, spr.y, SPIRITS[P.tl.on].c[1], 60, .5); spark(spr.x, spr.y, SPIRITS[P.tl.on].c[0], 22, 9); say(spr.x, spr.y + 26, 'Cấp ' + q.l, '#fff2a0', 1); spr.joy = 1; } if (tlCanEvo(q)) toast(`${tlName(P.tl.on, q.s)} tiến hóa được rồi. Mở mục Tinh linh.`, 'good'); } UI.tlBtn(); }

/* ---------- Thân thể ---------- */
let spr = null;
const spTex = (id, st, k) => texOf('tl' + id + st + k, () => spLayer(id, st, k));
function spBody(id, st) {
  const root = new T3.Group(), J = {}, U = 2 / 158, h = SPN * U * (st === 1 ? .43 : st === 2 ? .5 : .58), px = (X, Y) => [((X * SPZ + SPX) / SPN - .5) * h, (.5 - (Y * SPZ + SPY) / SPN) * h], mats = [], O = { root, J, h, mats };
  SPL.forEach((k, i) => { const piv = { tail: [110, 208], wingB: [146, 154], wingF: [122, 176], eyes: [172, 164], halo: [160, 64] }[k] || [158, 174], [a, b] = px(...piv), g = new T3.Group(), t = spTex(id, st, k), m = new T3.Mesh(new T3.PlaneGeometry(h, h), paintMat(t)); m.material.depthTest = false; t.ref = (t.ref || 0) + 1; m.renderOrder = 3 + i * .01; m.frustumCulled = false; m.position.set(-a, -b, 0); g.position.set(a, b, 0); g.add(m); root.add(g); J[k] = g; g.b = b; mats.push(m.material); });
  O.off = () => { root.parent?.remove(root); root.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); for (const k of SPL) spTex(id, st, k).ref--; }; return O;
}
/* vỗ cánh, vẫy đuôi, chớp mắt, nhún theo tốc độ */
function spPose(o, dt) {
  const J = o.b.J, t = o.t, sp = clamp(Math.hypot(o.vx, o.vy) / 260, 0, 1), fl = Math.sin(t * (8 + sp * 9 + (o.joy > 0 ? 8 : 0))), at = o.atk > 0 ? Math.sin(o.atk * Math.PI) : 0; o.sx += (o.dir - o.sx) * (1 - Math.exp(-14 * dt)); const f = Math.abs(o.sx) < .15 ? .15 * Math.sign(o.sx || 1) : o.sx;
  J.wingF.rotation.z = fl * .3 - sp * .15; J.wingB.rotation.z = Math.sin(t * (8 + sp * 9) - .5) * .28 - sp * .12; J.tail.rotation.z = Math.sin(t * 3.1) * .16 + sp * .25; J.halo.position.y = J.halo.b + Math.sin(t * 2.2) * .035; J.halo.rotation.z = Math.sin(t * 1.4) * .08; const bl = t % 3.7; J.eyes.scale.y = o.joy > .2 ? .18 : bl < .13 ? Math.max(.08, Math.abs(bl - .065) / .065) : 1; J.glow.scale.setScalar(1 + Math.sin(t * 2.4) * .08 + at * .35);
  J.body.scale.set(1 + fl * .012 + at * .08, 1 - fl * .016 - at * .05, 1); const spin = o.joy > 0 ? (1 - o.joy) * TAU : 0; o.b.root.scale.set(f * (1 + at * .1) * o.gr, (1 + at * .1) * o.gr, 1); o.b.root.rotation.z = (-sp * .22 - at * .3 + spin) * (f > 0 ? 1 : -1); o.b.root.position.set(o.x * S, o.y * S, .32);
}
function spSpawn(pop) { if (spr) { spr.b.off(); spr = null; } if (!P || !tlOn()) return UI.tlBtn(); const id = P.tl.on, q = tlOn(); spr = { id, st: q.s, b: spBody(id, q.s), x: P1.x - 50, y: P1.y + 90, vx: 0, vy: 0, dir: P1.dir, sx: P1.dir, t: rnd(9), cd: 1, sk: 6, atk: 0, joy: 0, gr: pop ? .01 : 1 }; scene.add(spr.b.root); if (pop) { E.flash(spr.x, spr.y, SPIRITS[id].c[1], 80, .35); E.wave(spr.x, spr.y, SPIRITS[id].c[1], 70, .5); } UI.tlBtn(); }
function upSpirit(dt) {
  const q = tlOn(); if (!q) { if (spr) { spr.b.off(); spr = null; } return; } if (!spr || spr.id !== P.tl.on || spr.st !== q.s || !spr.b.root.parent) spSpawn(1);
  const o = spr, c = P1, R = SPIRITS[o.id], C = R.c; o.t += dt; o.cd -= dt; o.sk = Math.max(0, o.sk - dt); o.atk = Math.max(0, o.atk - dt * 3.6); o.joy = Math.max(0, o.joy - dt * 1.6); o.gr = Math.min(1, o.gr + dt * 3.2);
  const play = !c.dead && !UI.modal && !P1.near, t = play ? alive(c.target) && Math.abs(c.target.x - c.x) < 420 ? c.target : nearest(300) : null, idle = Math.abs(c.vx) < 20 && !t; if (Math.abs(c.x - o.x) > 620) { o.x = c.x - 60 * c.dir; o.y = c.y + 110; }
  /* chỗ đứng: sau vai; lúc rảnh thì lượn vòng quanh người */
  const w = idle ? Math.sin(o.t * .55) * 1.4 : -c.dir * .95, tx = c.x + w * 56, ty = c.y + (idle ? 104 : 88) + Math.sin(o.t * 2.1) * 7 + (idle ? Math.cos(o.t * 1.1) * 9 : 0) + 62 * Math.max(0, 1 - Math.abs(o.x - c.x) / 58) /* đi ngang qua người thì bay vòng trên đầu, không che mặt */, kx = 26, dm = 8.5; if (o.lunge > 0) { o.lunge -= dt; if (alive(t)) { o.vx += (t.x - Math.sign(t.x - o.x) * 40 - o.x) * 40 * dt; } }
  o.vx += ((tx - o.x) * kx - o.vx * dm) * dt; o.vy += ((ty - o.y) * kx - o.vy * dm) * dt; o.x += o.vx * dt; o.y = Math.max(gnd(o.x) + 22, o.y + o.vy * dt); if (t) o.dir = Math.sign(t.x - o.x) || o.dir; else if (Math.abs(o.vx) > 26) o.dir = Math.sign(o.vx); else o.dir = c.dir;
  if (Math.random() < dt * (o.st * 5 + Math.hypot(o.vx, o.vy) * .06)) part(o.x + rnd(-12, 12), o.y + rnd(-14, 8), { vx: rnd(-.5, .5), vy: o.id === 'lua' ? rnd(1, 2) : rnd(-1.4, .2), life: rnd(.5, 1), size: rnd(.07, .17), c: pick([C[0], C[1], '#ffffff']), k: 1.6, z: .3, sway: 1 });
  /* nhặt đồ giúp */
  for (const d of drops) if (d.t > .5 && Math.abs(d.x - c.x) < 230 + o.st * 40 && !c.dead) { d.x += (c.x - d.x) * Math.min(1, dt * 4); d.vx = 0; }
  if (t && o.cd <= 0) { o.cd = 1.3; o.atk = 1; o.lunge = .14; const a = Math.atan2(t.y + t.h / 2 - o.y, t.x - o.x); after(.1, () => { if (!spr) return; E.flash(spr.x + spr.dir * 14, spr.y, C[1], 34, .14); shoot({ pet: 1, x: spr.x + spr.dir * 14, y: spr.y, vx: Math.cos(a) * 430, vy: Math.sin(a) * 430, r: 5 + o.st, dmg: ST.dmg * tlHit(q), pierce: 1, life: 1.1, c: C[1], fire: o.id === 'lua' ? 1 : 0, home: alive(t) ? t : null }); }); }
  if (t && o.sk <= 0 && spSkill(q, t)) { o.sk = R.cd; o.atk = 1; }
  spPose(o, dt);
}
/* tuyệt kỹ: tự tung khi có lợi */
function spSkill(q, t) {
  const R = SPIRITS[P.tl.on], id = P.tl.on, C = R.c, c = P1, pow = ST.dmg * tlHit(q); if (id === 'la' && c.hp > ST.hp * .7) return false; if (id === 'nuoc' && c.ki > ST.ki * .7 && c.hp > ST.hp * .75) return false; if (id === 'bang' && Math.abs(t.x - c.x) > 230) return false;
  if(id==='diepNgoc' && c.ki>ST.ki*.6)return false;
  if(id==='huouSen' && c.hp>ST.hp*.6 && (!pet||pet.dead||pet.hp>petStat().hp*.6))return false;
  say(spr.x, spr.y + 34, R.sk, C[0], 1); E.circle(spr.x, spr.y, C[1], 52, .7); E.flash(spr.x, spr.y, C[1], 90, .3); spr.joy = 1; sfx('up'); const L = foes.filter(f => !f.dead && Math.abs(f.x - c.x) < 330).sort((a, b) => Math.abs(a.x - c.x) - Math.abs(b.x - c.x));
  const strike=(f,m)=>{if(!alive(f))return;E.flash(f.x,f.y+f.h/2,C[0],40,.2);hitFoe(f,pow*m,{pet:1,c:C[1],kb:0})};
  if(id==='lanDo'){
    E.wave(t.x,t.y+15,C[1],110,.45);
    [t,...L.filter(f=>f!==t&&Math.hypot(f.x-t.x,f.y-t.y)<=110)].slice(0,4).forEach(f=>strike(f,1.65));
  }
  if(id==='diepNgoc'){c.ki=Math.min(ST.ki,c.ki+ST.ki*.3);E.wave(c.x,c.y+30,C[1],68,.35);strike(t,1.4)}
  if(id==='huouSen'){heal(ST.hp*.15);E.levelUp(c,C[1]);if(pet&&!pet.dead){const max=petStat().hp;pet.hp=Math.min(max,pet.hp+max*.3);E.levelUp(pet,C[1])}}
  if(id==='thoTrang'){const source=spr;for(let i=0;i<3;i++)after(.05+i*.18,()=>{if(source===spr&&P1===c&&!c.dead&&alive(t)&&foes.includes(t))strike(t,1.25)})}
  if (id === 'lua') for (let i = 0; i < 6; i++) after(.2 + i * .13, () => { const f = pick(L.filter(alive)) || { x: c.x + c.dir * rnd(60, 220), y: gnd(c.x), h: 30 }, X = f.x + rnd(-24, 24); shoot({ pet: 1, x: X - 90, y: f.y + 330, vx: 250, vy: -900, r: 10, dmg: pow * .9, pierce: 3, life: .6, c: '#ff8a3c', fire: 1 }); });
  if (id === 'nuoc') { c.ki = Math.min(ST.ki, c.ki + ST.ki * .25); c.shL = 1; c.shC = C[1]; if (!(c.shield > 0)) { c.shield = 4; const m = new T3.Mesh(gBall, energyMat(C[1], 10, 1.8)); m.scale.setScalar(48 * S); fx(m, 4, (k, f) => { if (c.shield <= 0) f.t = 99; m.position.set(c.x * S, (c.y + 34) * S, 0); m.rotation.y = G.time * .5; m.material.uniforms.a.value = Math.min(1, (1 - k) * 6) * .7; }); } E.wave(c.x, c.y + 34, C[1], 90, .4); say(c.x, c.y + 96, '+25% KI', '#8fe6ff'); }
  if (id === 'la') { heal(ST.hp * .18); if (pet && !pet.dead) pet.hp = Math.min(petStat().hp, pet.hp + petStat().hp * .4); E.levelUp(c, C[1]); sfx('heal'); }
  if (id === 'set') L.slice(0, 5).forEach((f, i) => after(.15 + i * .1, () => { if (f.dead) return; E.zap(f.x + rnd(-40, 40), f.y + 350, f.x, f.y + f.h / 2, '#ffffff', 5, .25); E.zap(f.x + rnd(-40, 40), f.y + 350, f.x, f.y + f.h / 2, C[1], 9, .3); E.flash(f.x, f.y + f.h / 2, C[1], 80, .22); shake(.12); f.stun = Math.max(f.stun, f.boss ? .3 : 1.4); hitFoe(f, pow * 1.5, { pet: 1, c: C[1] }); }));
  if (id === 'bang') { E.wave(c.x, c.y + 10, '#bfe6fb', 260, .6, 1); E.wave(c.x, c.y + 34, '#bfe6fb', 240, .5); L.filter(f => Math.abs(f.x - c.x) < 270).forEach(f => { f.stun = Math.max(f.stun, f.boss ? .7 : 2.5); f.ice = f.stun; hitFoe(f, pow, { pet: 1, c: '#bfe6fb' }); const m = new T3.Mesh(rock(4), new T3.MeshBasicMaterial({ color: '#a8e0ff', transparent: true, opacity: .5 })); fx(m, f.boss ? .7 : 2.4, k => { m.position.set(f.x * S, (f.y + f.h * .45) * S, .1); m.scale.setScalar((f.r + 14) * S * (f.dead ? .01 : Math.min(1, k * 14))); m.material.opacity = .5 * Math.min(1, (1 - k) * 5); }); }); }
  if (id === 'sao') { const d = Math.sign(t.x - c.x) || c.dir; for (let i = 0; i < 9; i++) after(.1 + i * .09, () => shoot({ pet: 1, x: c.x - d * rnd(20, 160), y: c.y + rnd(150, 300), vx: d * 620, vy: rnd(-420, -240), r: 8, dmg: pow * .62, pierce: 3, life: 1, c: pick(['#ffd23f', '#c79bff']), spiral: i % 3 === 0 ? 1 : 0 })); }
  return true;
}

/* ---------- Tinh linh hoang: lượn trên map, chạm vào là kết bạn ---------- */
function placeWild() {
  W.wild = null; const id = Object.keys(SPIRITS).find(k => SPIRITS[k].at === W.map.id); if (!id || P.tl.own[id]) return; const x0 = W.map.w * .55, b = spBody(id, 1), o = { id, b, x: x0, y: gnd(x0) + 90, vx: 0, vy: 0, dir: 1, sx: 1, t: 0, atk: 0, joy: 0, gr: 1 }; W.group.add(b.root); W.wild = o; const e0 = epoch;
  W.tick.push(dt => { if (W.wild !== o || epoch !== e0) return; o.t += dt; const dx = o.x - P1.x, near = Math.abs(dx) < 190; const tx = x0 + Math.sin(o.t * .45) * 260 + (near ? Math.sign(dx || 1) * 34 : 0), ty = gnd(o.x) + 78 + Math.sin(o.t * 1.7) * 26; o.vx += ((tx - o.x) * 5 - o.vx * 3) * dt; o.vy += ((ty - o.y) * 9 - o.vy * 4) * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.dir = near ? -Math.sign(dx) || 1 : Math.sign(o.vx) || 1; spPose(o, dt); if (Math.random() < dt * 9) spark(o.x + rnd(-24, 24), o.y + rnd(-24, 24), SPIRITS[id].c[0], 1, 3, { g: -1 }); if (near && !o.seen) { o.seen = 1; toast(`${SPIRITS[id].e[0]} đang tò mò nhìn bạn. Lại gần chạm vào để kết bạn.`, 'good'); }
    if (UI.modal || P1.dead || Math.abs(dx) > 44 || Math.abs(P1.y + 36 - o.y) > 74) return; W.wild = null; b.off(); P.tl.own[id] = { l: 1, x: 0, s: 1 }; P.tl.on = id; recalc(); G.flash = .3; E.levelUp(P1, SPIRITS[id].c[1]); burst(o.x, o.y, SPIRITS[id].c[0], 40, 8); sfx('level'); UI.banner('Kết bạn: ' + SPIRITS[id].e[0], SPIRITS[id].c[0]); spSpawn(1); spr.joy = 1; save(); });
}
/* tiến hóa: cột sáng, lóe trắng, hiện dạng mới */
function tlEvolve(id) {
  const q = P.tl.own[id], c = tlEvoCost(q.s); if (!tlCanEvo(q) || P.it.da < c.da || P.gem < c.gem) return; P.it.da -= c.da; P.gem -= c.gem; P.tl.on = id; q.s++; recalc(); UI.close(); if (!spr) spSpawn(); const C = SPIRITS[id].c, o = spr; P1.inv = Math.max(P1.inv, 2.4); sfx('form'); E.ultimate(P1, C[1]);
  for (let i = 0; i < 5; i++) after(i * .16, () => { spark(P1.x, P1.y + 100, C[0], 16, 14, { inn: 1, r: 150, g: 0 }); E.ring(P1.x, P1.y + 90, C[1], 90, .4); }); after(.9, () => { G.flash = .6; spSpawn(1); spr.x = P1.x; spr.y = P1.y + 110; spr.joy = 1; E.pillar(P1.x, P1.y, C[1], 46, .9); E.boom(spr.x, spr.y, C[1], 110); sfx('level'); UI.banner(tlName(id, q.s), C[0]); }); save();
}
