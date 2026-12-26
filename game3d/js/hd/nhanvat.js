/* HÀNH ĐỘNG, NHÂN VẬT CHÍNH: đi, chạy, nhảy, lên xuống xe, cướp xe, máy quay sau vai và sau xe, phím và cảm ứng */
const TOI = { dv: null, pha: 'di', xe: null, mau: 100, giap: 0, tien: 350, sao: 0, vk: 'tay', dan: 0, coSung: 0, tDau: 9, suc: 1, ten: 'Lâm', khoa: 0, chuot: 0, ngam: 0, ban: 0 }, MQ = { y: Math.PI, p: .16, lau: 9, d: 3.6, n: new V3(0, -999, 0), fov: 58, dt: 3.6, rung: 0, gan: 1, vai: .5, z: 1 };
const rungM = k => { MQ.rung = Math.min(1.2, MQ.rung + k * .8); if (CD.rung !== 0) rungMay?.(k); };
const lichXe = x => !x.g || !x.g.nguoi?.length;
/* ghế và cửa: vị trí trong tọa độ xe */
const gheXe = x => x.K.kieu === 'may' ? (x.k === 'xich' ? { the: 'dap', p: [0, 0, 0], co: 1, cua: [.75, -.6] } : { the: x.k === 'so' ? 'lai' : 'ga', p: [0, 0, 0], co: 1, cua: [.62, -.25] }) : { the: 'oto', p: x.ghe || GHEL[x.k] || [.36, .6, 0], co: .94, cua: [x.K.hx + .48, (x.ghe || GHEL[x.k] || [0, 0, 0])[2] + .1] };
const _mgh = new T.Matrix4(), _mx = new T.Matrix4();
const maGhe = (x, r) => { const g = gheXe(x); _mx.compose(x.p, x.q, _x1); return r.multiplyMatrices(_mx, _mgh.makeScale(g.co, g.co, g.co).setPosition(...g.p)); };
/* xe gần nhất có thể lên */
function xeGan(r = 3.4) { let b = null, m = r; const p = TOI.dv.p; for (const x of LOXE.L) { if (x.an || x.nga && x.vl && Math.hypot(x.vl.vx, x.vl.vz) > .5 || x.cam) continue; const dx = p.x - x.p.x, dz = p.z - x.p.z, l0 = Math.hypot(dx, dz); if (l0 > r + x.K.dai / 2 || Math.abs(p.y - x.p.y) > 1.8 || x.hong && x.K.kieu === 'bay') continue; const c = gheXe(x).cua, sx = Math.sin(x.h), cx = Math.cos(x.h), d = Math.min(...[1, -1].map(s => Math.hypot(x.p.x + cx * c[0] * s + sx * c[1] - p.x, x.p.z - sx * c[0] * s + cx * c[1] - p.z))) + (x.v > 4 ? 9 : 0); if (d < m) { m = d; b = x; } } return b; }
function lenXe(x) { if (TOI.pha !== 'di' || TOI.khoa) return; const d = TOI.dv; TOI.keoLai?.(0,true); TOI.xe = x; TOI.keoLai = null; TOI.pha = 'len'; TOI.tP = 0; TOI.ngam = 0; x.cam = 1; x.nga = 0; const g = x.g; if (g) { /* kéo người lái ra */ if (g.nguoi?.length) { const riders = g.nguoi.splice(0).map(n => {
      const seat = n.ma.clone();
      n.ma = seat.clone();
      return { n, seat };
    });
    TOI.keoLai = (elapsed, cancel = false) => {
      const sx = Math.sin(x.h), cx = Math.cos(x.h), door = gheXe(x).cua;
      const u = ss(.09, .46, elapsed);
      riders.forEach(({n, seat}, index) => {
        const side = index ? -TOI.cuaS : TOI.cuaS;
        const offset = side * (door[0] + .19);
        const X = x.p.x + cx * offset + sx * door[1], Z = x.p.z - sx * offset + cx * door[1];
        const a = seat.elements, m = n.ma.elements;
        m[12] = lerp(a[12], X, u);
        m[13] = lerp(a[13], x.p.y + (x.K.kieu === 'may' ? .08 : .42), u) + .09*Math.sin(Math.PI*u);
        m[14] = lerp(a[14], Z, u);
        if (cancel || elapsed >= .46) {
          if (!cancel) {
            const pose = NGP.dang?.[n.the + NGK[n.k].nu];
            const r = ngaTu(n.k, X, x.p.y, Z, x.h + side*1.6, n.ma.clone(), pose);
            batRag(r, side*cx*1.55 - sx*.9, .25, -side*sx*1.55 - cx*.9, side*.22);
          }
          boNguoi(n);
        }
      });
      if (cancel || elapsed >= .46) {
        TOI.keoLai = null;
        if (!cancel) {
          hoangSo(x.p.x, x.p.z, 16, 6);
          if (typeof toiPham === 'function') toiPham('cuop', 1);
        }
      }
    };
  } boLuong(g); GT.roi = GT.roi.filter(q => q !== x); } if (x.va) { const i = XEVA.indexOf(x); if (i >= 0) XEVA.splice(i, 1); x.va = null; } x.giu = 1; x.v = 0; x.vl = null; vlXe(x).dat = 1; x.vl.hs = x.hsG ?? 100; x.den = [0, 0, 0, 0]; const c = gheXe(x).cua, sx = Math.sin(x.h), cx = Math.cos(x.h), s = (d.p.x - x.p.x) * cx - (d.p.z - x.p.z) * sx > 0 || x.K.kieu !== 'may' ? 1 : -1; TOI.cuaS = s; TOI.keoT = TOI.keoLai ? .84 : 0; TOI.p0 = d.p.clone(); TOI.h0 = d.h; }
function xuongXe(nhanh) { if (TOI.pha !== 'lai') return; const x = TOI.xe, v = Math.abs(x.v); if (laBay(x) && x.cao9 > 2.2) return toast('Hạ xuống thấp rồi mới rời ghế được'); if (laTau(x) && v > 5) return toast('Giảm tốc rồi mới rời thuyền được'); if (v > 5 && !nhanh) { /* nhảy khỏi xe đang chạy */ return vangXe(v * .8); } TOI.pha = 'xuong'; TOI.tP = 0; x.toi = 0; }
/* văng khỏi xe */
function vangXe(v) { const x = TOI.xe, d = TOI.dv; if (!x || TOI.pha === 'nga') return; const s = x.vl; x.toi = 0; x.cam = 0; x.hsG = s.hs; if (x.K.kieu === 'may') { x.nga = Math.random() < .5 ? 1 : -1; } x.va = { t: 0, dau: 1 }; XEVA.push(x); const launch = globalThis.PhoPhysics?.launch(s, gheXe(x).p, x.h);
  batRag(d, launch?.[0] ?? s.vx*.92, Math.min(3.1,.65+Math.abs(v)*.09), launch?.[1] ?? s.vz*.92, launch?.[2] ?? .35*Math.cos(x.h)*Math.sign(s.vx||1)); d.xe = 0; d.laiG = undefined; TOI.xe = null; TOI.pha = 'nga'; TOI.tP = 0; matMau(Math.max(0, v - 6) * 2.2); }
const nganToi = (vx, vy, vz) => { const d = TOI.dv; batRag(d, vx, vy, vz, .5); TOI.pha = 'nga'; TOI.tP = 0; TOI.ngam = 0; };
function matMau(n) { if (TOI.pha === 'chet' || TOI.bat) return; const g = Math.min(TOI.giap, n * .7); TOI.giap -= g; TOI.mau -= n - g; TOI.tDau = 0; if (typeof hudDau === 'function') hudDau(n); if (TOI.mau <= 0) { TOI.mau = 0; if (TOI.pha === 'lai') { const x = TOI.xe; x.toi = 0; x.cam = 0; if (laBay(x)) TOI.dv.p.copy(x.p); TOI.xe = null; TOI.dv.xe = 0; } if (!TOI.dv.rag) batRag(TOI.dv, 0, .5, 0); TOI.pha = 'chet'; TOI.tP = 0; if (typeof khiChet === 'function') khiChet(); } }
/* ---- mỗi khung ---- */
const dieuKhien = () => { let x = (PH.has('KeyD') || PH.has('ArrowRight') ? 1 : 0) - (PH.has('KeyA') || PH.has('ArrowLeft') ? 1 : 0), y = (PH.has('KeyW') || PH.has('ArrowUp') ? 1 : 0) - (PH.has('KeyS') || PH.has('ArrowDown') ? 1 : 0); if (CAN.x || CAN.y) { x = CAN.x; y = y || (TOI.pha === 'lai' && !laBay(TOI.xe) ? (Math.abs(CAN.y) > .55 ? CAN.y : 0) : CAN.y); } return [x, y]; };
function toiBuoc(dt) { if (TOI.pha !== 'len') TOI.keoLai?.(0,true); const d = TOI.dv; TOI.tP = (TOI.tP || 0) + dt; TOI.tDau += dt; if (TOI.tDau > 9 && TOI.mau < 55 && TOI.mau > 0) TOI.mau = Math.min(55, TOI.mau + dt * 2.2); const [jx, jy] = TOI.khoa ? [0, 0] : dieuKhien(); d.tuDi = 0; d.hv = undefined;
  if (TOI.pha === 'di') diBo(d, jx, jy, dt); else if (TOI.pha === 'len') { const x = TOI.xe, g = gheXe(x), t = TOI.tP, sx = Math.sin(x.h), cx = Math.cos(x.h), D = _vd.set(x.p.x + cx * g.cua[0] * TOI.cuaS + sx * g.cua[1], x.p.y, x.p.z - sx * g.cua[0] * TOI.cuaS + cx * g.cua[1]).clone(), t1 = laTau(x) ? 0 : Math.min(1.1, TOI.p0.distanceTo(D) / 2.6), t2 = x.K.kieu === 'may' ? .5 : laTau(x) ? .95 : .72; if (t < t1) { const k = t / t1; d.p.lerpVectors(TOI.p0, D, k); d.p.y = san(d.p.x, d.p.z, d.p.y); d.v = 2.6; d.h = goc_(d.h, Math.atan2(D.x - TOI.p0.x, D.z - TOI.p0.z), 9 * dt); d.w0 = null; } else {
    const elapsed = t - t1;
    TOI.keoLai?.(elapsed);
    if (elapsed < TOI.keoT) {
      const reach = Math.sin(Math.PI * elapsed / TOI.keoT);
      d.p.copy(D); d.p.x -= cx * TOI.cuaS * .18 * reach; d.p.z += sx * TOI.cuaS * .18 * reach;
      d.h = goc_(d.h, x.h - TOI.cuaS * Math.PI/2, Math.min(1,dt*14));
      d.v = 0; d.lun = .64 * reach; d.w0 = null;
    } else {
    const k = clamp((elapsed - TOI.keoT) / t2, 0, 1); d.v = 0; d.theX = g.the; d.theX2 = null; d.xe = k; const M = maGhe(x, new T.Matrix4()); if (!d.w0) d.w0 = { p: d.p.clone(), q: new T.Quaternion().setFromAxisAngle(new V3(0, 1, 0), d.h) }; const p = new V3(), q = new T.Quaternion(), s = new V3(); M.decompose(p, q, s); const e = ss(0, 1, k); p.lerpVectors(d.w0.p, p, e); p.y += Math.sin(k * Math.PI) * (laTau(x) ? .45 : .10); q.slerpQuaternions(d.w0.q, q, e); d.ma = (d.maG ||= new T.Matrix4()).compose(p, q, _va.set(1, 1, 1).lerp(s, e)); if (k >= 1) { TOI.pha = 'lai'; x.toi = 1; d.w0 = null; MQ.lau = 9; if (typeof khiLen === 'function') khiLen(x); } } } }
  else if (TOI.pha === 'lai') laiToi(d, jx, jy, dt); else if (TOI.pha === 'xuong') { const x = TOI.xe, g = gheXe(x), t2 = x.K.kieu === 'may' ? .45 : .62, k = clamp(TOI.tP / t2, 0, 1); if (laTau(x)) laiTau(x, { ga: 0, lai: 0, tay: 1 }, dt); else if (laBay(x)) laiBay(x, DEBAY, dt); else laiXe(x, { ga: 0, lai: 0, tay: 1 }, dt); if (!d.w1 && (laTau(x) || laBay(x))) d.w1 = choXuong(x, g); if (!d.w1) { const sx = Math.sin(x.h), cx = Math.cos(x.h); for (const s of [1, -1]) { const q = new V3(x.p.x + cx * g.cua[0] * s + sx * g.cua[1], x.p.y, x.p.z - sx * g.cua[0] * s + cx * g.cua[1]); const c = q.clone(); if (s < 0 || !day(c, .28, 1.6)) { q.y = san(q.x, q.z, x.p.y + .6); d.w1 = { p: q, s }; break; } } } const M = maGhe(x, new T.Matrix4()), p = new V3(), q = new T.Quaternion(), s = new V3(), e = ss(0, 1, k); M.decompose(p, q, s); d.xe = 1 - k; p.lerp(d.w1.p, e); q.slerp(_vqd.setFromAxisAngle(_vc.set(0, 1, 0), x.h), e); d.ma = d.maG.compose(p, q, _va.copy(s).lerp(_x1, e)); if (k >= 1) { d.ma = null; d.xe = 0; d.p.copy(d.w1.p); d.h = x.h; d.w1 = null; d.laiG = undefined; TOI.pha = 'di'; x.cam = 0; x.hsG = x.vl.hs; x.v = 0; x.den = [0, 0, 0, 0]; TOI.xeCu = x; TOI.xe = null; if (!x.cua && !laTau(x) && !laBay(x)) GT.roi = (GT.roi || []).concat(x); } }
  else if (TOI.pha === 'nga') { if (d.rag && (d.rag.lang > .5 || TOI.tP > 4.5) && TOI.tP > 1.1) { dayDV(d); day(d.p, .32, 1.6); TOI.pha = 'di'; } }
  if (TOI.pha !== 'lai') xeChamToi(d); dvBuoc(d, dt); if (TOI.pha === 'nga' || TOI.pha === 'chet') { if (d.rag) TOI.p.copy(d.rag.P[0].p).setY(d.rag.P[0].p.y - .4); } else TOI.p.copy(TOI.xe && TOI.pha === 'lai' ? TOI.xe.p : d.p); P.p.copy(TOI.p); }
TOI.p = new V3();
function diBo(d, jx, jy, dt) { const l = Math.min(1, Math.hypot(jx, jy)), ngam = TOI.ngam > .3, chay = PH.has('ShiftLeft') || PH.has('ShiftRight') || PH.has('chay'), cham = PH.has('ControlLeft') || l < .55 || ngam; TOI.suc = clamp(TOI.suc + (chay && d.v > 4 ? -dt * .09 : dt * .16), 0, 1); d.ngoiX = PH.has('KeyC') ? 1 : 0; const nuoc = nuocTai(d.p.x, d.p.z), boi = cao(d.p.x, d.p.z) < nuoc - 1.15 && d.p.y < nuoc - .9; const kho = !!(d.cd && CDG.ok), khoa_ = kho && d.cd.ri && d.cd.ri.khoa; let vm = l < .05 || khoa_ ? 0 : d.don ? .4 : boi ? 1.7 : d.ngoiX ? 1.1 : cham ? 1.4 : chay && TOI.suc > .04 ? 5.7 : 3.05; const hd = Math.atan2(jx, -jy), H = MQ.y + Math.PI - hd + Math.PI; let dich = l > .05 ? Math.atan2(Math.sin(MQ.y) * jy + -Math.cos(MQ.y) * jx, Math.cos(MQ.y) * jy + Math.sin(MQ.y) * jx) : d.h; void H; d.v0 = damp(d.v0 || 0, vm, vm > (d.v0 || 0) ? 6 : 9, dt); const h0_ = d.h, nh = khoa_ ? d.h : kho ? xoayMem(d, ngam ? MQ.y : l > .05 ? dich : d.h, ngam ? 13 : chay ? 5 : d.v > .6 ? 6.5 : 4.6, dt) : ngam ? goc_(d.h, MQ.y, 14 * dt) : l > .05 ? goc_(d.h, dich, (chay ? 6.5 : 9) * dt) : d.h, dh = Math.atan2(Math.sin(nh - d.h), Math.cos(nh - d.h)) / Math.max(dt, .001); d.h = nh; /* nghiêng người khi rẽ và khi tăng tốc */ const kx = (d.v0 - d.v) * .035; d.nghZ = damp(d.nghZ, clamp(-dh * d.v0 * (kho ? .007 : .012), -.12, .12), 7, dt); d.nghX = damp(d.nghX, kho ? 0 : boi ? 1.05 : clamp(kx, -.12, .14), 6, dt); const mx = ngam ? Math.sin(dich) : Math.sin(d.h), mz = ngam ? Math.cos(dich) : Math.cos(d.h), g = clamp(Math.cos(d.h - dich), .15, 1); d.v = ngam ? d.v0 : d.v0 * (l > .05 ? lerp(.55, 1, g) : 1); const pX = d.p.x, pZ = d.p.z; d.p.x += mx * d.v * dt; d.p.z += mz * d.v * dt; if (d.don && d.don.t < d.don.tr) { d.p.x += Math.sin(d.h) * dt * 1.3; d.p.z += Math.cos(d.h) * dt * 1.3; } if (kho) cuDongToi(d, dt, { dich, vm, l, ngam, boi, chay, khoa_, h0_, mx, mz }); day(d.p, .31, 1.65); /* bị tường chặn thì chậm chân lại, không chạy tại chỗ */ if (!d.don && dt > 0) { const that = Math.hypot(d.p.x - pX, d.p.z - pZ) / dt; d.chan = damp(d.chan ?? 1, d.v > .1 ? clamp(that / d.v, 0, 1) : 1, 9, dt); if (d.chan < .97) d.v *= d.chan; }
  /* mặt đất, bậc thang, rơi */ const y = san(d.p.x, d.p.z, d.p.y); if (boi) { d.p.y = damp(d.p.y, nuoc - 1.12, 5, dt); d.vy = 0; d.dat = 1; } else if (d.dat) { if (d.p.y - y > .55) { d.dat = 0; d.vy = 0; } else { d.p.y = Math.abs(y - d.p.y) < .02 ? y : damp(d.p.y, y, 18, dt); d.vy = 0; } } else { d.vy -= 11.5 * dt; d.p.y += d.vy * dt; if (d.p.y <= y && d.vy <= 0) { const v = -d.vy; d.p.y = y; d.dat = 1; d.chamDat = v; d.lun = clamp(v / 9, .2, 1); d.vy = 0; if (v > 9) { matMau((v - 9) * 9); if (v > 11 && TOI.pha === 'di') nganToi(mx * d.v, 0, mz * d.v); } if (typeof amBuocChan === 'function') amBuocChan(1.6); } }
  d.thu = damp(d.thu || 0, TOI.vk === 'tay' && TOI.tThu > 0 ? 1 : 0, 8, dt); TOI.tThu = Math.max(0, (TOI.tThu || 0) - dt); d.ngam = damp(d.ngam, TOI.vk === 'sung' && (TOI.chuot || TOI.banT > 0) ? 1 : 0, 12, dt); TOI.ngam = d.ngam; d.cam = TOI.vk === 'sung' ? 1 : 0; d.ngamP = -MQ.p + .06; const w = Math.atan2(Math.sin(MQ.y - d.h), Math.cos(MQ.y - d.h)); d.nhinY = ngam ? 0 : Math.abs(w) < 1.7 ? w * .7 : 0; d.nhinP = ngam ? 0 : clamp(-MQ.p * .6, -.3, .3); nenDV(d, 'dung1');
  /* nhịp chân */ if (!kho && d.dat && d.v > .8) { const q = Math.floor(d.pha * 2 + .15); if (q !== d.bc) { d.bc = q; if (typeof amBuocChan === 'function') amBuocChan(d.v / 4); } } }
const nhayT = () => { const d = TOI.dv; if (TOI.khoa || TOI.pha !== 'di' || !d.dat || d.ngoiX) return; if (d.cd && CDG.ok) return nhayCD(d); d.vy = 4.5; d.dat = 0; d.p.y += .03; };
function laiToi(d, jx, jy, dt) { if (laTau(TOI.xe)) return laiToiTau(d, jx, jy, dt); if (laBay(TOI.xe)) return laiToiBay(d, jx, jy, dt); const x = TOI.xe, s = vlXe(x); if (x.xang === undefined) x.xang = 100; const dk = { ga: jy, lai: -jx, tay: PH.has('Space') || PH.has('tay') ? 1 : 0 }; if (TOI.mayL) mayLai(x, TOI.mayL, TOI.mayL.x, TOI.mayL.z, dt, TOI.mayL.v, TOI.mayL.sat); else laiXe(x, dk, dt); /* mayL: máy lái hộ, dùng khi kiểm thử */ x.den[0] = uDemP.value > .25 || x.denTay ? 1 : 0; x.den[1] = (jy < 0 && x.v > .5) || dk.tay ? 1 : 0; x.den[2] = x.den[3] = 0; d.ma = maGhe(x, d.maG ||= new T.Matrix4()); d.xe = 1; const may = x.K.kieu === 'may' && x.k !== 'xich'; d.theX = gheXe(x).the; d.theX2 = may ? d.theX + 'Dung' : null; d.wX2 = damp(d.wX2 || 0, may && Math.abs(x.v) < .8 ? 1 : 0, 6, dt); d.laiG = s.lai * (may ? .9 : 1.6); const w = Math.atan2(Math.sin(MQ.y - x.h), Math.cos(MQ.y - x.h)); d.nhinY = Math.abs(w) < 1.9 ? clamp(w, -1, 1) * .8 + s.lai * .4 : 0; d.nhinP = 0; d.ngam = d.thu = d.cam = 0; if (s.hs <= -25 && !x.chay) { x.chay = 1; if (typeof noXe === 'function') noXe(x); } if (x.p.y < nuocTai(x.p.x, x.p.z) + .2 && cao(x.p.x, x.p.z) < nuocTai(x.p.x, x.p.z) - 1.6) { /* xe chìm; chạy trên cầu thì không tính */ x.toi = 0; x.cam = 0; TOI.xe = null; TOI.pha = 'di'; d.ma = null; d.xe = 0; d.p.copy(x.p); d.p.y += .5; } }
/* xe của máy chạm người chơi đi bộ */
function xeChamToi(d) { if (d.rag || TOI.pha === 'len' || TOI.pha === 'xuong') return; const p = d.p; for (const x of LOXE.L) { if (x.an || x.nga) continue; const dx = p.x - x.p.x, dz = p.z - x.p.z; if (dx * dx + dz * dz > 50 || Math.abs(p.y - x.p.y) > 1.7 || p.y > x.p.y + x.K.cao * .8) continue; const K = x.K, sx = Math.sin(x.h), cx = Math.cos(x.h), a = dx * sx + dz * cx, b = dx * cx - dz * sx, zc = (K.lo[2] + K.hi[2]) / 2, A = K.dai / 2 + .26 - Math.abs(a - zc), B = K.hx + .26 - Math.abs(b); if (A <= 0 || B <= 0) continue; const v = x.vl && (x.va || x.lyTuDo) ? Math.hypot(x.vl.vx, x.vl.vz) : x.v; if (v > 3.4 && a > 0) { if (typeof amVa === 'function') amVa(v * .7, p.x, p.z); matMau(v * 4.2); if (TOI.pha !== 'chet') nganToi(sx * v * 1.05, 1.4 + v * .13, cx * v * 1.05); else batRag(d, sx * v, 1.5, cx * v); rungM(.6); return; } if (A < B) { const k = Math.sign(a - zc) * A; p.x += sx * k; p.z += cx * k; } else { const k = Math.sign(b) * B; p.x += cx * k; p.z -= sx * k; } } for (const q of DANP.L) { if (q.giu) continue; const n = q.n.p, ex = n.x - p.x, ez = n.z - p.z, l = Math.hypot(ex, ez); if (l < .55 && l > .01) { const k = (.55 - l); n.x += ex / l * k * .7; n.z += ez / l * k * .7; p.x -= ex / l * k * .3; p.z -= ez / l * k * .3; } } }
/* ---- máy quay ---- */
function mayQuayHD(dt) { const d = TOI.dv, x = TOI.pha === 'lai' || TOI.pha === 'xuong' ? TOI.xe : null; MQ.lau += dt; let nh = _va, D, fov, lech = 0; if (x) { const K = x.K, v = Math.abs(x.v), vf = x.v; if (MQ.lau > 1.1 && v > 2.5) { const dich = vf < -1.5 ? x.h + Math.PI : x.h, w = Math.atan2(Math.sin(dich - MQ.y), Math.cos(dich - MQ.y)); MQ.y += w * (1 - Math.exp(-(1.5 + v * .10) * dt)); MQ.p = damp(MQ.p, .17, 1.6, dt); } nh.copy(x.p); nh.y += K.kieu === 'may' ? 1.25 : K.kieu === 'bay' ? 2.3 : K.cao * .72 + .25; D = (K.kieu === 'may' ? 4.1 : K.kieu === 'bay' ? 11.5 : K.dai * .55 + 3.1 + (K.kieu === 'tau' ? 1.2 : 0)) + v * .035; fov = 58 + ss(6, 34, v) * 17; } else { const r = d.rag; if (r) nh.copy(r.P[0].p).setY(r.P[0].p.y + .5); else nh.copy(d.p).setY(d.p.y + 1.48 - (d.cui || 0) * .42); D = lerp(3.5, 1.75, TOI.ngam) + (d.v > 4 ? .5 : 0); lech = lerp(.42, .52, TOI.ngam); fov = lerp(58 + ss(3.4, 6, d.v) * 5, 44, TOI.ngam); }
  if (!TOI.ngam && !d.rag) {
    if (gocPho === 1) { D *= x ? .84 : .72; lech = x ? .28 : -.48; }
    if (gocPho === 3) { D *= 1.65; lech = 0; }
    if (gocPho === 2) { D *= 1.42; nh.y += x ? 1 : .65; lech = 0; }
  }
  if (MQ.n.y < -900) MQ.n.copy(nh); const k = 1 - Math.exp(-(x ? 22 : 16) * dt), ky = 1 - Math.exp(-10 * dt); MQ.n.x += (nh.x - MQ.n.x) * k; MQ.n.z += (nh.z - MQ.n.z) * k; MQ.n.y += (nh.y - MQ.n.y) * ky; MQ.d = damp(MQ.d, D * MQ.z, 5, dt); MQ.vai = damp(MQ.vai, lech, 7, dt); MQ.elevation = damp(MQ.elevation || 0, !TOI.ngam && gocPho === 3 ? .62 : d.rag ? .18 : 0, 6, dt);
  const pitch = clamp(MQ.p + MQ.elevation, -.75, 1.32);
  const c = Math.cos(pitch), fx = Math.sin(MQ.y) * c, fy = -Math.sin(pitch), fz = Math.cos(MQ.y) * c, rx = -Math.cos(MQ.y), rz = Math.sin(MQ.y), ox = MQ.n.x + rx * MQ.vai, oy = MQ.n.y, oz = MQ.n.z + rz * MQ.vai; let L = globalThis.PhoPhysics?.limit(VAT,ox,oy,oz,fx,fy,fz,MQ.d) ?? MQ.d; for (let q = .3; q < L; q += .22) { const X = ox - fx * q, Y = oy - fy * q, Z = oz - fz * q; let ch = san(X, Z, Y - .45) + .22 > Y; if (!ch) for (const o of VAT.get((X >> 4) * 4096 + (Z >> 4)) || []) if (Y > o.y0 && Y < o.y1 && (o.hx ? Math.min(o.hx, o.hz) > .06 : o.r > .45) && chamVat(o, X, Z, .16)) { ch = 1; break; } if (ch) { L = Math.max(.35, q - .22); break; } } MQ.dt = phoSpring(MQ.dt,L,dt); cam.position.set(ox - fx * MQ.dt, oy - fy * MQ.dt, oz - fz * MQ.dt); { const y = Math.max(san(cam.position.x, cam.position.z, cam.position.y - .5) + .18, nuocTai(cam.position.x, cam.position.z) + .12); if (cam.position.y < y) cam.position.y = y; }
  MQ.rung = Math.max(0, MQ.rung - dt * 1.9); const g = CD.rung === 0 ? 0 : MQ.rung ** 2 * .12 + (x ? ss(14, 40, Math.abs(x.v)) * .006 : 0), t = uT.value * 38; cam.position.x += Math.sin(t) * g; cam.position.y += Math.sin(t * 1.31 + 1) * g; cam.position.z += Math.cos(t * 1.13) * g; cam.lookAt(cam.position.x + fx, cam.position.y + fy, cam.position.z + fz); if (x && CD.rung !== 0) cam.rotateZ(clamp(x.vl.w * Math.abs(x.v) * -.0022, -.05, .05)); const doc = innerHeight > innerWidth, f = fov + (doc ? 10 : 0); if (Math.abs(cam.fov - f) > .02) { MQ.fov = damp(MQ.fov, f, 5, dt); cam.fov = MQ.fov; cam.updateProjectionMatrix(); } /* lá che giữa máy quay và nhân vật thì tan ra */ matBuoc(x ? x.p : d.p, x ? .9 : 1.15, x ? (x.K.may ? 1.2 : 1.9) : .85); d.me.visible = MQ.dt > .55 || !!x; }
/* ---- vòng lặp của cả bản hành động ---- */
const HDV = { t: 0, dung: 1, n: 0 };
function khungHD(dt) { uT.value += dt; uGio.value = 1 + .35 * Math.sin(uT.value * .23); phoBuoc(dt, cam.position); coBuoc(); if (!HDV.dung) { giaoThongBuoc(dt, TOI.p); quocLoBuoc(dt); danPhoBuoc(dt, TOI.p); nhipBuoc(dt, TOI.p); queBuoc(dt); vaBuoc(dt); toiBuoc(dt); tauBuoc(dt); khongBuoc(dt); if (typeof dauBuoc === 'function') dauBuoc(dt); if (typeof nvBuoc === 'function') nvBuoc(dt); xacBuoc(dt); } else if (HDV.dung === 2) { giaoThongBuoc(dt, TOI.p); quocLoBuoc(dt); danPhoBuoc(dt, TOI.p); nhipBuoc(dt, TOI.p); queBuoc(dt); } if (typeof amHD === 'function') amHD(dt); amKhong(); if (typeof mayRieng === 'function' && mayRieng(dt)) cam.updateMatrixWorld(); else mayQuayHD(dt); uTam.value.copy(cam.position); uCo.value.copy(TOI.p); if (bienMesh) bienMesh.position.set(cam.position.x, 0, cam.position.z); theoNang(TOI.p); if (HDV.n++ % 10 === 0) { chonDat(cam.position); chonCay(cam.position); } canhBuoc(dt, cam.position); if (typeof hatHD === 'function') hatHD(dt); denPhaHD(); veXe(cam.position); veTaxi(); veHang(); veNguoi(cam.position, dt); if (typeof hudHD === 'function') hudHD(dt); troiBuoc(dt); }
/* bốn đèn pha thật gần máy quay nhất, ưu tiên xe người chơi */
function denPhaHD() { const U = uXP.value, D = uXD.value; let n = 0; const dat = (x, w) => { if (n > 3) return; const fx = Math.sin(x.h), fz = Math.cos(x.h), l = x.K.hi[2]; U[n].set(x.p.x + fx * l, x.p.y + (x.K.kieu === 'may' ? .85 : .72), x.p.z + fz * l, w); D[n].set(fx, -.085, fz).normalize(); n++; }; if (uDemP.value > .2) { const t = TOI.xe; if (t?.den[0]) { dat(t, 1.5 * uDemP.value); if (laBay(t)) { U[0].y = t.p.y + .5; D[0].y = -.42; D[0].normalize(); } } const L = []; for (const DS of [GT.L, QLO.xe]) for (const g of DS) if (g.x.den[0] && (g.x.xa ?? 99) < 45) L.push(g.x); L.sort((a, b) => a.xa - b.xa); for (const x of L) { if (n > 3) break; dat(x, .9 * uDemP.value * ss(45, 30, x.xa)); } } for (; n < 4; n++) U[n].w = 0; }
/* ---- phím, chuột, cảm ứng ---- */
function noiPhimHD() { const lam = c => { const f = PHIMHD[c]; if (f) f(); }; addEventListener('keydown', e => { if (e.repeat || e.metaKey) return; if (HDV.dung) { if (typeof phimDung === 'function') phimDung(e); return; } PH.add(e.code); lam(e.code); if (/Space|Arrow|Tab|Control/.test(e.code) || e.ctrlKey) e.preventDefault(); }); addEventListener('keyup', e => PH.delete(e.code)); addEventListener('blur', () => { PH.clear(); CAN.x = CAN.y = 0; TOI.chuot = 0; });
  const v = $('cv'), nm = $('can'), cu = $('cu'), nhin = (x, y, k) => { const q = k * (1 - TOI.ngam * .45) * (CD.nhay ?? 1); MQ.y -= x * q; MQ.p = clamp(MQ.p + y * q * .8, -.75, 1.15); MQ.lau = 0; }; v.addEventListener('pointerdown', e => { if (HDV.dung) return; if (e.pointerType === 'mouse') { if (!document.pointerLockElement && v.requestPointerLock) { const r = v.requestPointerLock(); r?.catch?.(() => {}); } if (e.button === 2) TOI.chuot = 1; else if (e.button === 0) TOI.ban = 1, danhT(); QUAY.id = e.pointerId; QUAY.x = e.clientX; QUAY.y = e.clientY; return; } v.setPointerCapture?.(e.pointerId); if (e.clientX < innerWidth * .44 && CAN.id === null) { CAN.id = e.pointerId; CAN.ox = e.clientX; CAN.oy = e.clientY; if (nm) { nm.style.left = e.clientX + 'px'; nm.style.top = e.clientY + 'px'; nm.classList.add('co'); } } else if (QUAY.id === null) { QUAY.id = e.pointerId; QUAY.x = e.clientX; QUAY.y = e.clientY; } });
  v.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { if (HDV.dung) return; if (document.pointerLockElement) nhin(e.movementX, e.movementY, .0026); else if (QUAY.id === e.pointerId) { nhin(e.clientX - QUAY.x, e.clientY - QUAY.y, .0042); QUAY.x = e.clientX; QUAY.y = e.clientY; } return; } if (e.pointerId === CAN.id) { let x = e.clientX - CAN.ox, y = e.clientY - CAN.oy; const l = Math.hypot(x, y), R = 54; if (l > R) { x *= R / l; y *= R / l; } if (cu) cu.style.transform = `translate(${x}px,${y}px)`; const m = Math.min(l, R) / R, k = m < .12 ? 0 : 1; CAN.x = x / R * k; CAN.y = -y / R * k; if (l > R * 1.7) PH.add('chay'); else PH.delete('chay'); } else if (e.pointerId === QUAY.id) { nhin(e.clientX - QUAY.x, e.clientY - QUAY.y, .0058); QUAY.x = e.clientX; QUAY.y = e.clientY; } });
  const tha = e => { if (e.pointerType === 'mouse') { if (e.button === 2) TOI.chuot = 0; if (e.button === 0) TOI.ban = 0; QUAY.id = null; return; } if (e.pointerId === CAN.id) { CAN.id = null; CAN.x = CAN.y = 0; PH.delete('chay'); if (cu) cu.style.transform = ''; nm?.classList.remove('co'); if (nm) nm.style.left = nm.style.top = ''; /* trả cần về chỗ nghỉ */ } if (e.pointerId === QUAY.id) QUAY.id = null; }; v.addEventListener('pointerup', tha); v.addEventListener('pointercancel', tha); v.addEventListener('contextmenu', e => e.preventDefault()); v.addEventListener('wheel', e => { MQ.z = clamp(MQ.z * (1 + e.deltaY * .0009), .6, 2); }, { passive: true }); addEventListener('resize', datCo); addEventListener('orientationchange', () => setTimeout(datCo, 250)); }
const lenXuong = () => { if (TOI.khoa) return; if (TOI.pha === 'lai') xuongXe(); else if (TOI.pha === 'di') { const x = xeGan(); if (x) lenXe(x); } };
const danhT = () => { if (TOI.khoa || TOI.pha !== 'di') return; if (TOI.vk === 'tay' && typeof danhTay === 'function') danhTay(); };
const PHIMHD = { KeyF: lenXuong, Space: () => nhayT(), KeyE: () => typeof tuongTac === 'function' && tuongTac(), KeyQ: () => typeof doiVK === 'function' && doiVK(), KeyR: () => typeof napDan === 'function' && napDan(), KeyH: () => typeof coiT === 'function' && coiT(), KeyL: () => { if (TOI.xe) TOI.xe.denTay = !TOI.xe.denTay; }, KeyM: () => typeof moBanDo === 'function' && moBanDo(), Escape: () => typeof moBanDo === 'function' && moBanDo(), Tab: () => typeof moMay === 'function' && moMay() };
let truocHD = 0, tbHD = 16, demHD = 0; function vongHD(t) { requestAnimationFrame(vongHD); const d = t - truocHD; truocHD = t; if (document.hidden) return; const dt = clamp(d / 1000, .001, .05); if (d < 200) { tbHD = lerp(tbHD, d, .04); if (++demHD > 90) { const k = datCo.k || 1; if (tbHD > 27 && k > .56) { datCo.k = Math.max(.55, k - .14); datCo(); demHD = 0; } else if (tbHD < 14 && k < 1) { datCo.k = Math.min(1, k + .07); datCo(); demHD = -300; } else if (tbHD > 40 && k <= .56 && CD.muc > 0 && !vongHD.nhac && !HDV.dung) { vongHD.nhac = 1; toast('Máy đang chạy chậm. Vào Bản đồ, Cài đặt, chọn hình ảnh ' + (CD.muc > 1 ? 'vừa' : 'nhẹ')); } } } khungHD(dt); ve(); }
function dungToi(x, z, h) { doPha(); const K = NGK.quang ? 'quang' : NGP.nam[0], d = TOI.dv = taoDV(K, { map: aoKe(NGK[K].map), co: .965, luoi: luoiChinh(NGK[K]) }); { const i = NGP.nam.indexOf(K); if (i >= 0) NGP.nam.splice(i, 1); } d.p.set(x, san(x, z, 99), z); d.h = h; d.mau = 100; MQ.y = h; TOI.p.copy(d.p); GT.nguoi = them => { if (laTau(TOI.xe) || laBay(TOI.xe) && TOI.xe.cao9 > 2.5) { /* trên cao hoặc dưới nước: không cản xe trên đường */ } else if (TOI.pha === 'lai' || TOI.pha === 'xuong' || TOI.pha === 'len') { const x = TOI.xe, V = vongX(x), s = x.vl || { vx: 0, vz: 0 }; for (const t of V.L) them(x.p.x + Math.sin(x.h) * t, x.p.z + Math.cos(x.h) * t, V.r, s.vx, s.vz, TOI); } else if (matPho(TOI.p.x, TOI.p.z) !== null) them(TOI.p.x, TOI.p.z, .4, Math.sin(d.h) * d.v, Math.cos(d.h) * d.v, TOI); for (const x of XEVA) { const V = vongX(x); for (const t of V.L) them(x.p.x + Math.sin(x.h) * t, x.p.z + Math.cos(x.h) * t, V.r, 0, 0, x.g); } for (const x of GT.roi || []) { if (x === TOI.xe || x.va || (x.xa ?? 0) > 200) continue; const V = vongX(x); for (const t of V.L) them(x.p.x + Math.sin(x.h) * t, x.p.z + Math.cos(x.h) * t, V.r, 0, 0, x); } }; }

let gocPho = 0;
{
 const visibility=document.createElement("style"); visibility.textContent="body:not(.choi) #hud .gocPho,.guc #hud .gocPho{display:none}";document.head.append(visibility);
 const nut = document.createElement('button');
 nut.className='gocPho'; nut.type='button'; nut.textContent='Sau lưng'; nut.title='Đổi góc nhìn (V)';
 nut.style.cssText='position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);left:50%;transform:translateX(-50%);background:#101526cd;color:white;border:1px solid #ffffff55;border-radius:22px;padding:0 14px;height:44px;pointer-events:auto;touch-action:manipulation;z-index:3';
 document.getElementById('hud').append(nut);
 function doiGocPho(){
   gocPho=(gocPho+1)%4;
   nut.textContent=['Sau lưng','Cận trái','Toàn cảnh','Từ trên cao'][gocPho];
 }
 nut.addEventListener('pointerdown',e=>e.stopPropagation());
 nut.onclick=doiGocPho;
 addEventListener('keydown',e=>{if(e.code==='KeyV'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&document.body.classList.contains('choi')&&!HDV.dung)doiGocPho()});
}
/* Adapted from Sketchbook src/ts/core/FunctionLibrary.ts, spring.
MIT License

Copyright (c) 2020 swift502

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
function phoSpring(source,dest,dt) {
  if (!Number.isFinite(source) || source >= dest) {
    MQ.springV = MQ.springT = 0;
    return dest;
  }
  let v=MQ.springV||0, t=(MQ.springT||0)+Math.min(dt,.1);
  while(t>=1/60){
    v=(v+(dest-source)/32)*.72;
    source=Math.min(dest,source+v);
    if(source===dest) v=0;
    t-=1/60;
  }
  MQ.springT=t; MQ.springV=v;
  return source;
}
