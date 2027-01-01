"""VẼ CHẤT LIỆU trang phục: mỗi điểm ảnh lấy lại vị trí thật rồi tính sợi vải, thêu, đường may, da mòn, thép xước, bóng khe.
python ve_do.py <thư mục npz> <uv.npz> <than.npy> <ra> [rộng]  -> _mau _phap _orm (trang phục), _vat _vatP _vatO (tà áo)"""
import sys, os, numpy as np
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'rong'))
from ve import rai, nhieu, C, ss
from scipy.ndimage import distance_transform_edt, gaussian_filter as mo, map_coordinates
from PIL import Image
from luoin import Vol, SO
from than import Than
F = np.float32; T = Than(luoi=False); G = T.goc
mx = lambda a, b, t: a + (np.asarray(b, F) - a) * np.asarray(t, F)[..., None]
LAM, LAMD, LAMS = C('#1b3668'), C('#0c1a3a'), C('#3b6bb0'); CHAM = C('#0b1226'); VANG, VANGD = C('#d9a441'), C('#6e4310'); DO, DOD, DOS = C('#a01c22'), C('#4c080f'), C('#d2473c'); KEM, KEMD = C('#dccba6'), C('#8d7750'); DA, DAD, DAS = C('#4a2a1a'), C('#1f110b'), C('#85583a'); QUAN, QUAND = C('#23262f'), C('#0d0f15'); THEP, THEPD, THEPS = C('#6f8298'), C('#27303d'), C('#d5e2ee')
def soi(p, f=900., a=.5):
    """sợi dệt: hai hướng đan nhau, chiếu theo ba mặt"""
    x, y, z = p.T; u = (x + z) * f; v = y * f; return a * (np.sin(u) * (np.sin(v * .5) > 0) + np.sin(v) * (np.sin(u * .5) > 0))
def tay(p):
    x = np.abs(p[:, 0]); A, B, D = G('upperarm01.L'), G('lowerarm01.L'), G('wrist.L'); q = np.c_[x, p[:, 1:]]; best = np.full(len(p), 9.); t = np.zeros(len(p)); g = t.copy(); rr = t.copy()
    for i, (a, b) in enumerate([(A, B), (B, D)]):
        d = b - a; l = np.linalg.norm(d); d = d / l; o = q - a; u = o @ d / l; uc = np.clip(u, -.6 if i == 0 else 0, 1 if i == 0 else 1.4); e = o - uc[:, None] * d * l; r = np.linalg.norm(e, axis=1); n1 = np.cross(d, [0, 0, 1.]); n1 /= np.linalg.norm(n1); n2 = np.cross(d, n1); m = r < best; best = np.where(m, r, best); t = np.where(m, i + uc, t); g = np.where(m, np.arctan2(e @ n2, e @ n1), g)
    return t, g, best
def may(u, w=.0009): return np.exp(-(u / w) ** 2)
def vach(u, a, b, m=.0008): return ss(a - m, a + m, u) * ss(b + m, b - m, u)
def van_may(u, v):
    """hoa văn mây cuộn: vòng xoắn đều trên lưới lệch"""
    o = (np.floor(v) % 2) * .5; U, V = (u + o) % 1 - .5, v % 1 - .5; s = np.where((np.floor(u + o) + np.floor(v)) % 2 > 0, 1, -1); r = np.hypot(U, V); g = np.arctan2(V, U * s); x = np.abs(((r * 7.2 - g / (2 * np.pi)) % 1) - .5); return ss(.17, .10, x) * ss(.46, .40, r) * ss(.03, .07, r) + ss(.05, .03, np.abs(V + .06 * np.sin(U * 12.6))) * ss(.38, .44, r) * .8
def bacdau(u, v, s=1.):
    """bảy sao Bắc Đẩu nối nhau: trả (sao, dây)"""
    S = np.array([[-.42, .16], [-.20, .20], [-.03, .11], [.12, .0], [.12, -.20], [.36, -.24], [.40, -.02]]) * s; sao = np.zeros_like(u); dayy = sao.copy()
    for a, b in [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5), (5, 6), (6, 3)]: d = S[b] - S[a]; l = np.hypot(*d); t = np.clip(((u - S[a][0]) * d[0] + (v - S[a][1]) * d[1]) / l ** 2, 0, 1); dayy = np.maximum(dayy, ss(.011 * s, .006 * s, np.hypot(u - S[a][0] - t * d[0], v - S[a][1] - t * d[1])))
    for a, b in S: x, y = u - a, v - b; r = np.hypot(x, y); g = np.arctan2(y, x); sao = np.maximum(sao, ss(1.05, .85, r / (s * (.032 + .030 * np.abs(np.cos(2 * g)) ** 5))))
    return sao, dayy
# ---- từng mảnh: trả (độ cao mét, màu, nhám, kim loại) ----
def v_ao(p, n, cv):
    x, y, z = p.T; t, g, r = tay(p); la_tay = ss(1.20, 1.24, y * 0 + np.where(np.abs(x) > .185 + .02 * ss(1.3, 1.46, y), 2, 0)); nh = nhieu(p, 14.); s = soi(p); h = s * .00010 + nhieu(p, 60., 2) * .0003; m = mx(np.broadcast_to(LAM, p.shape), LAMD, ss(-.1, .45, -cv * 9 + nh * .7) * .8); m = mx(m, LAMS, ss(.02, .30, cv * 5 + nh * .3) * .35)
    a = np.arctan2(x, z); vm = van_may(np.where(la_tay > .5, g * 1.6, a * 3.2), np.where(la_tay > .5, t * 4.4, y * 14)); m = mx(m, LAMS * .8, vm * .32); h += vm * .00018
    kc = (1.56 - 1.335) / .088; k = 1 / np.hypot(1, kc); T_, P_ = (y - 1.335 - x * kc) * k, (y - 1.335 + x * kc) * k; tr = z > -.02; q = np.where((x < .088) & tr & (y > 1.02) & (T_ < .004) & (T_ > -.034), T_, 9); q2 = np.where((x < .003) & tr & (y > 1.33) & (P_ < .004) & (P_ > -.034), P_, 9); q = np.minimum(np.where(q < 5, -q, 9), np.where(q2 < 5, -q2, 9)); gay = np.where((z <= -.0) & (y > 1.500), 1.545 - y, 9); q = np.minimum(q, gay + .004 * 0); nep = ss(.0325, .0315, q); vien = np.maximum(vach(q, .0015, .0050), vach(q, .0265, .0305)); b = mx(np.broadcast_to(CHAM, p.shape), LAMD, .3 + nh); w = np.abs(((y * 38) % 1) - .5) * 2; hoa = nep * vach(q, .0115, .0205) * ss(.55, .45, np.abs(w - .5) * 1.4 + np.abs(q - .016) * 70); b = mx(b, VANG * .9, np.maximum(vien, hoa * .9)); m = mx(m, b, nep); h += nep * (vien * .0006 + hoa * .0005) - may(q - .0325, .0007) * .0009
    # tay áo: viền vàng gần khuỷu, thêu vai
    kt = np.maximum(vach(t, 1.36, 1.385, .006), vach(t, 1.43, 1.44, .004)) * la_tay; m = mx(m, VANG * .9, kt); h += kt * .0006; vv = la_tay * ss(.10, .16, t) * ss(.74, .70, t); q3 = (t - .43) / .24; soc = np.maximum(vach(np.abs(q3), .86, .96, .01), 0) * vv; m = mx(m, VANG * .85, soc); h += soc * .0005; band = ss(.86, .84, np.abs(q3)) * vv; m = mx(m, CHAM, band * .75); sg = np.abs(np.sin(g * 5 + 3 * np.sin(q3 * 3))) ; th = band * ss(.16, .06, np.abs(q3 - .55 * np.sin(g * 7))) ; m = mx(m, VANG, th * .85); h += th * .0006
    may_ = may(np.abs(x) - (.185 + .02 * ss(1.3, 1.46, y)), .0010) * (y > 1.18); m = m * (1 - .35 * may_[:, None]); h -= may_ * .0008; kim = np.clip(np.maximum.reduce([vien * nep, hoa * nep, kt, soc, th]) * .55, 0, 1); return h, m, .82 - kim * .55 + nh * .08, kim
def v_trong(p, n, cv): nh = nhieu(p, 20.); m = mx(np.broadcast_to(KEM, p.shape), KEMD, ss(0, .4, -cv * 9 + nh * .6) * .7); return soi(p, 1100) * .00010 + nh * .0004, m, .85 + nh * .05, nh * 0
def v_daiV(p, n, cv):
    x, y, z = p.T; a = np.arctan2(x, z); nh = nhieu(p, 16.); m = mx(np.broadcast_to(DO, p.shape), DOD, ss(-.05, .4, -cv * 7 + nh * .7) * .85); m = mx(m, DOS, ss(.1, .4, cv * 6) * .3); e = np.abs(y - 1.085); v = vach(e, .041, .046) ; vm = van_may(a * 4, y * 26) * ss(.04, .035, e); m = mx(m, VANG, np.maximum(v, vm * .28)); return soi(p, 1000) * .00010 + v * .0004, m, .74 + nh * .1 - v * .3, v * .5
def da(p, nh, cv, dam=1.):
    m = mx(np.broadcast_to(DA * dam, p.shape), DAD, ss(-.45, .75, nh * .9 - cv * 5) * .75); m = mx(m, DAS, ss(.15, .7, cv * 7 + nh * .3) * .45); ran = ss(.035, .0, np.abs(nhieu(p, 46., 2))); return m * (1 - .25 * ran[:, None]), nhieu(p, 130., 2) * .00035 - ran * .00035, ran
def v_daiD(p, n, cv):
    x, y, z = p.T; a = np.arctan2(x, z); nh = nhieu(p, 18.); m, h, r = da(p, nh, cv, .8); e = np.abs(y - 1.081); st = vach(e, .0145, .0163, .0004) * (np.sin(a * 190) > -.2); m = mx(m, KEMD, st * .8); h += st * .0004; u = (a * 9 / np.pi * .97) % 1 - .5; d = np.hypot(u * .054, y - 1.081); dk = ss(.0052, .0046, d) * (np.abs(a) > .42); m = mx(m, VANG, dk); h += dk * .0016 * np.sqrt(np.clip(1 - (d / .0056) ** 2, 0, 1)); return h, m, .55 + nh * .15 - dk * .25, dk * .95
def v_quan(p, n, cv): x, y, z = p.T; nh = nhieu(p, 9.); m = mx(np.broadcast_to(QUAN, p.shape), QUAND, ss(-.1, .4, -cv * 8 + nh * .8) * .9); m = mx(m, C('#46424a'), ss(.05, .4, cv * 6 + nh * .3) * .4); bui = ss(.55, .42, y + nh * .1); m = mx(m, C('#4d4131'), bui * .35); s = np.sin((x * 1.0 + y * .55 + z) * 700); return s * .00012 + soi(p, 1300) * .00006, m, .88 + nh * .05, nh * 0
def v_ung(p, n, cv):
    x, y, z = p.T; nh = nhieu(p, 15.); m, h, r = da(p, nh, cv); de = ss(.026, .022, y); m = mx(m, C('#0d0a09'), de); m = mx(m, C('#5e503c'), ss(.12, .02, y + nh * .12) * .35 * (1 - de * .5)); bn = np.zeros(len(p)); 
    for yy in (.17, .24, .31): q = np.abs(y - yy - .15 * (z - .03)); b = ss(.0105, .0095, q); bn = np.maximum(bn, b); st = vach(q, .0068, .0078, .0004) * (np.sin((np.arctan2(np.abs(x) - .175, z)) * 70) > 0); m = mx(m, DAD * .9, b * .7); m = mx(m, KEMD, st * .6); h += st * .0004; kh = ss(.0088, .0080, np.maximum(q, np.abs(np.abs(x) - .235 + 0 * z) * .0 + np.hypot((z - .035) * .8, q * .0))) * (np.abs(x) > .20) * ss(.0135, .0125, np.abs(z - .035)); vo = kh * (1 - ss(.0052, .0044, np.maximum(q, np.abs(z - .035) - .004))); m = mx(m, VANG, vo); h += vo * .0012; bn = np.maximum(bn, 0); r = np.maximum(r * 0, vo) if yy == .17 else np.maximum(r, vo)
    q = y - .398; vien = vach(q, .0, .0055) ; m = mx(m, VANG * .9, vien * 0 + vach(np.abs(y - .412), .0125, .0155) * .9); st = vach(np.abs(y - .030 - .02 * ss(.0, .18, z) * 0), .0, .0016, .0005) * (np.sin(np.arctan2(np.abs(x) - .19, z - .06) * 120) > 0); m = mx(m, KEMD, st * .7); h += st * .0004; kim = np.clip(r, 0, 1); return h, m, .56 + nh * .18 + de * .25 - kim * .25, kim * .95
def v_bao(p, n, cv):
    t, g, r = tay(p); nh = nhieu(p, 18.); m, h, rn = da(p, nh, cv, .75); vi = np.maximum(vach(t, 1.27, 1.315, .004), vach(t, 1.905, 1.96, .004)); ng = ss(-.35, -.50, np.cos(g)) * ss(1.36, 1.38, t) * ss(1.86, 1.84, t); ngv = np.clip(ng - ss(-.52, -.60, np.cos(g)) * ss(1.385, 1.40, t) * ss(1.835, 1.82, t), 0, 1); xuoc = np.abs(nhieu(p * [1, .25, 1], 120., 2)); tp = mx(mx(np.broadcast_to(THEP, p.shape), THEPD, ss(-.2, .3, nh)), THEPS, ss(.03, 0, xuoc) * .35); m = mx(m, tp, ng); kim = np.maximum(ng, vi); m = mx(m, VANG, np.maximum(ngv, vi)); u, v = (np.abs(((g + np.pi * 2) % (2 * np.pi)) - np.pi)) * .5, (t - 1.61) * 2.2; sg = np.where(p[:, 0] > 0, 1, 1); s, dd = bacdau(v * .8, ((g % (2 * np.pi)) - np.pi) * .55, 1.); e = np.maximum(s, dd * .7) * ng * (1 - ngv); m = mx(m, VANG, e); h += e * .0007 + ngv * .0008 + vi * .0003 + ng * .0004; ln = (1 - ng) * ss(.10, .0, np.abs(((t * 9 + .12 * np.abs(np.sin(g * 1))) % 1) - .5)) * ss(.4, .7, np.cos(g)); m = mx(m, DAD * .6, ln); h -= ln * .0010; return h, m, np.where(ng > .5, .34 + nh * .15, .58 + nh * .15) - vi * .25, kim * .92
def v_khan(p, n, cv): x, y, z = p.T; nh = nhieu(p, 14.); m = mx(np.broadcast_to(DO, p.shape), DOD, ss(-.15, .30, -cv * 6 + nh * .6) * .9); m = mx(m, DOS, ss(.05, .4, cv * 6 + nh * .2) * .5); s = np.sin((x - z + y * .4) * 800) * .5 + np.sin((y * 1.0 + x * .3) * 760) * .5; return s * .00022 + nhieu(p, 80., 2) * .0005, m * (.92 + .10 * s[:, None]), .90 + nh * .05, nh * 0
def v_giap(p, n, cv):
    t, g, r = tay(p); ph = p[:, 0] < 0; so = np.where(ph, 4., 3.); d0, d1 = -.30, np.where(ph, .60, .34); u = (t - d0) / (d1 - d0) * so; l = u - np.floor(u); nh = nhieu(p, 16.); xuoc = np.abs(nhieu(p * [1, .3, 1], 110., 2)); A, B = G('upperarm01.L'), G('lowerarm01.L'); d = (B - A) / np.linalg.norm(B - A); n1 = np.cross(d, [0, 0, 1]); n1 /= np.linalg.norm(n1); n2 = np.cross(d, n1); o = np.array([.8, .6, .05]); gv = np.arctan2(o @ n2, o @ n1); c = np.cos(g - gv); a = np.angle(np.exp(1j * (g - gv)))
    m = mx(mx(np.broadcast_to(THEP * .75, p.shape), THEPD, ss(-.25, .25, nh) * .8), THEPS, np.clip(ss(.035, 0, xuoc) * .4 + ss(.1, .4, cv * 6) * .6, 0, 1)); vien = np.maximum(ss(.80, .83, l), ss(.27, .22, c)); vien = np.maximum(vien, ss(.05, .02, l) * 0); m = mx(m, VANG, vien); th = ss(.10, .05, np.abs(((a * 2.6 + .5) % 1) - .5) * 1.6 + np.abs(l - .45) * .8) * (1 - vien); vm = ss(.30, .36, l) * ss(.72, .66, l) * van_may(a * 3.0, l * 1.0 + .5) * (1 - vien); m = mx(m, VANG, np.maximum(th, vm * .8)); dinh = ss(.0036, .0030, np.hypot((np.abs(a) - 1.02) * .10, (l - .66) * .055)); m = mx(m, VANG, dinh); h = vien * .0010 + vm * .0006 + dinh * .0012 + nh * .0004; return h, m, .36 + nh * .18 + ss(.03, 0, xuoc) * .1 - vien * .06, np.full(len(p), .92)
def v_day(p, n, cv): x, y, z = p.T; nh = nhieu(p, 18.); m, h, r = da(p, nh, cv, .85); q = (x + .115) * .8 + (y - 1.46) * .6; e = np.abs(q); st = vach(e, .0128, .0146, .0004) * (np.sin((x * .6 - y * .8) * 900 + z * 900) > -.2); m = mx(m, KEMD, st * .8); return h + st * .0004, m, .55 + nh * .15, nh * 0
VE = dict(ao=v_ao, trong=v_trong, daiV=v_daiV, daiD=v_daiD, quan=v_quan, ung=v_ung, bao=v_bao, khan=v_khan, giap=v_giap, day=v_day)
SM = os.environ.get('BO') == 'somi'
if SM:
    sys.modules.setdefault('ve_do', sys.modules[__name__]); import somi; VE = somi.bang_ve()
def luu(A, f): Image.fromarray((np.clip(A, 0, 1) * 255 + .5).astype(np.uint8)).save(f)
def ta(ra, W=1024):
    """tà áo và dải trước, vẽ phẳng: ba ô ngang (tà trước, tà sau) và dải"""
    H = W; MAU = np.zeros((H, W, 3), F); D = np.zeros((H, W), F); K = np.zeros((H, W), F); X, Y = np.meshgrid((np.arange(W) + .5) / W, (np.arange(H) + .5) / H)
    for x0, x1, k in ((0, .37, 'truoc'), (.37, .80, 'sau'), (.80, 1., 'kho')):
        c = (X >= x0) & (X < x1); u, v = (X[c] - x0) / (x1 - x0), Y[c]; tl = (x1 - x0) / 1.; P3 = np.stack([u * tl * 1.5, v * 1.0, np.full(u.size, x0 * 7)], 1).astype(F); nh = nhieu(P3, 5.); e = np.minimum(np.minimum(u, 1 - u) * tl * 1.2, 1 - v); s = np.sin(u * tl * W * 1.3) * .5 + np.sin(v * W * 1.3) * .5
        if k != 'kho':
            m = mx(mx(np.broadcast_to(LAM, (u.size, 3)), LAMD, ss(-.2, .3, nh) * .55), LAMD * .8, ss(.35, 0, v) * .6); vm = van_may(u * tl * 17, v * 11); m = mx(m, LAMS * .8, vm * .32 * ss(.78, .6, v)); h = vm * .6
            # sóng nước dưới gấu
            sg = 0
            for i in range(6): yy = .70 + i * .042; w = yy + .016 * np.sin(u * tl * 60 + i * 1.7) ; b = ss(w - .002, w + .002, v); m = mx(m, [C('#143a63'), C('#1c5a80'), C('#2c7f93'), C('#1b4f7a'), C('#123059'), LAMD][i], b * .9); dgg = np.exp(-(np.abs(v - w - .003) / .0032) ** 2); sg = np.maximum(sg, dgg); h = h + dgg * .8
            m = mx(m, VANG * .95, sg * .85); kim = sg * .6; vi = vach(e, .010, .034, .001); m = mx(m, CHAM, ss(.040, .038, e)); w2 = np.where(1 - v < np.minimum(u, 1 - u) * tl * 1.2, u * tl, v); hv = vach(e, .010, .0135, .0006) + vach(e, .0335, .037, .0006); xo = ss(.10, .04, np.abs(np.abs(((w2 * 26) % 1) - .5) * .36 - np.abs(e - .0235) * 14 + .02)) * vach(e, .0145, .0325, .001); m = mx(m, VANG, np.clip(hv + xo * .9, 0, 1)); kim = np.maximum(kim, np.clip(hv + xo, 0, 1) * .6); h = h + hv + xo
        else:
            m = mx(np.broadcast_to(DO, (u.size, 3)), DOD, ss(-.25, .3, nh) * .6 + .3 * ss(.3, 0, v)); vm = van_may(u * 3.2, v * 12); m = mx(m, DOS, vm * .25); h = vm * .5; hv = vach(e, .008, .012, .0006) + vach(e, .024, .027, .0006); m = mx(m, CHAM, ss(.029, .027, e)); m = mx(m, VANG, np.clip(hv, 0, 1)); sa, dd = bacdau((v - .50) * 1.35, (u - .5) * .55, 1.); th = np.maximum(sa, dd * .8) * ss(.03, .04, e); vong = np.exp(-(np.abs(np.hypot((v - .86) * 1., (u - .5) * .27) - .055) / .004) ** 2); th = np.maximum(th, vong); m = mx(m, VANG * 1.05, th); h = h + hv + th * 1.2; kim = np.clip(hv + th, 0, 1) * .6
        mon = ss(.93, 1., v + nh * .06); m = mx(m, C('#4d4131'), mon * .4); MAU[c] = m * (.93 + .09 * s[:, None]); D[c] = h * 1.6 + s * .35; K[c] = kim
    D = mo(D, .6); N = np.stack([-np.gradient(D, axis=1), -np.gradient(D, axis=0), np.ones_like(D)], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True); luu(MAU ** (1 / 2.2), ra + '_vat.png'); luu(N * .5 + .5, ra + '_vatP.png'); luu(np.stack([np.ones_like(K), .84 - K * .7, K], -1), ra + '_vatO.png')
if __name__ == '__main__':
    import time; t0 = time.time(); d, uvf, thf, ra = sys.argv[1:5]; W = int(sys.argv[5]) if len(sys.argv) > 5 else 2048; H = W; SM or ta(ra); Z = np.load(uvf); V = {t: Vol(np.load(f'{d}/{t}.npz')) for t in VE}; B = Vol(dict(D=np.load(thf), lo=next(iter(V.values())).lo, h=next(iter(V.values())).h)); U = Vol(dict(D=np.minimum.reduce([q.D for q in V.values()] + [B.D]), lo=B.lo, h=B.h))
    MAU = np.zeros((H, W, 3), F); PH = MAU.copy(); PH[..., 2] = 1; OR = MAU.copy(); CO = np.zeros((H, W), bool)
    for t, f in VE.items():
        v, n, uv, I = Z[t + '_v'], Z[t + '_n'], Z[t + '_uv'], Z[t + '_f']; pos = np.zeros((H, W, 3), F); nor = pos.copy(); tt = pos.copy(); bb = pos.copy(); ma = np.zeros((H, W), np.int32); rai(uv[I].astype(F), v[I].astype(F), n[I].astype(F), W, H, pos, nor, tt, bb, ma); m = ma > 0; p, nn, Tg, Bt = pos[m].astype(F), nor[m], tt[m], bb[m]; nn /= np.linalg.norm(nn, axis=1, keepdims=True) + 1e-9; q = V[t]; g = (nn if t == 'coao' else q.phap(p, 1.1)).astype(F)
        L = Vol(dict(D=mo(q.D, 2.2) - q.D, lo=q.lo, h=q.h)); cv = L.tai(p) / q.h * .5  # dương: chỗ lồi
        lt, lb = np.linalg.norm(Tg, axis=1), np.linalg.norm(Bt, axis=1); Tn, Bn = Tg / (lt[:, None] + 1e-12), Bt / (lb[:, None] + 1e-12); b = float(np.median(lt)) * .9; h0, mau, nham, kim = f(p, g, cv); hx = (f((p + Tn * b).astype(F), g, cv)[0] - h0) / b; hy = (f((p + Bn * b).astype(F), g, cv)[0] - h0) / b
        ph = np.stack([(g * Tn).sum(1) - np.clip(hx, -.9, .9), (g * Bn).sum(1) - np.clip(hy, -.9, .9), np.maximum((g * nn).sum(1), .3)], 1); ph /= np.linalg.norm(ph, axis=1, keepdims=True); ao = 0
        for dd, ww in ((.006, .25), (.014, .3), (.032, .25), (.07, .2)): ao = ao + np.clip((dd - U.tai(p + g * dd)) / dd, 0, 1) * ww
        ao = np.clip(1.06 - ao * 1.25, .10, 1); MAU[m] = mau * (.45 + .55 * ao)[:, None]; PH[m] = ph; OR[m] = np.stack([ao, np.clip(nham, .2, .97), np.clip(kim, 0, 1)], 1); CO |= m; print(t, int(m.sum()), round(cv.std(), 3), round(time.time() - t0, 1), flush=True)
    i = distance_transform_edt(~CO, return_distances=False, return_indices=True); L = lambda A: A[i[0], i[1]]; luu(L(MAU) ** (1 / 2.2), ra + '_mau.png'); luu(L(PH) * .5 + .5, ra + '_phap.png'); luu(L(OR), ra + '_orm.png')
