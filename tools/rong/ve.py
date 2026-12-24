"""VẼ DA RỒNG: với mỗi điểm ảnh của bản đồ UV, lấy lại vị trí thật trên thân rồi tính vảy, nếp da, màu, độ nhám, kim loại, bóng khe.
python ve.py <thư mục npz> <luoi_uv.npz> <ra> [rộng]   -> <ra>_mau.png, _phap.png, _orm.png"""
import sys, numpy as np, numba as nb
from scipy.ndimage import map_coordinates, distance_transform_edt
from PIL import Image
from truong import noi
import tac
from tac import K, YC, WW, TT, DD, G0
F = np.float32
C = lambda s: np.array([int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)], F) ** 2.2
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
tr = lambda a, b, t: a + (b - a) * (t[:, None] if np.ndim(t) == 1 and np.ndim(a) + np.ndim(b) > 1 or np.ndim(t) == 1 and np.shape(a) == (3,) else t)

@nb.njit(parallel=True, fastmath=True, cache=True)
def rai(tri_uv, P, N, W, H, pos, nor, tt, bb, ma):
    """rải tam giác lên bản đồ: vị trí, pháp tuyến, hai hướng tiếp tuyến theo u và v"""
    for k in nb.prange(len(tri_uv)):
        u = tri_uv[k]; x0, y0, x1, y1, x2, y2 = u[0, 0] * W, u[0, 1] * H, u[1, 0] * W, u[1, 1] * H, u[2, 0] * W, u[2, 1] * H; d = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
        if abs(d) < 1e-9: continue
        e1 = P[k, 1] - P[k, 0]; e2 = P[k, 2] - P[k, 0]; T = (e1 * (y2 - y0) - e2 * (y1 - y0)) / d; B = (e2 * (x1 - x0) - e1 * (x2 - x0)) / d
        for y in range(max(0, int(min(y0, y1, y2)) - 1), min(H, int(max(y0, y1, y2)) + 2)):
            for x in range(max(0, int(min(x0, x1, x2)) - 1), min(W, int(max(x0, x1, x2)) + 2)):
                px, py = x + .5, y + .5; b = ((px - x0) * (y2 - y0) - (x2 - x0) * (py - y0)) / d; c = ((x1 - x0) * (py - y0) - (px - x0) * (y1 - y0)) / d; a = 1 - b - c; m = min(a, b, c)
                if m < -.02 and (m < -1.5 or ma[y, x] > 0): continue
                if m < -1e-4 and (ma[y, x] > 0 or min(abs(m) * np.sqrt(abs(d)), 9.) > 1.2): continue
                ma[y, x] = k + 1; pos[y, x] = P[k, 0] * a + P[k, 1] * b + P[k, 2] * c; nor[y, x] = N[k, 0] * a + N[k, 1] * b + N[k, 2] * c; tt[y, x] = T; bb[y, x] = B

# ---- nhiễu ----
_r = np.random.default_rng(7); PT = _r.random((64, 64, 64)).astype(F)
def nhieu(p, f=1., o=3):
    s = 0; a = .5
    for _ in range(o): s = s + a * map_coordinates(PT, (p * f % 64).T, order=1, mode='grid-wrap'); f *= 2.07; a *= .5
    return s / (1 - .5 ** o) - .5
@nb.njit(parallel=True, fastmath=True, cache=True)
def o_vay(p, co):
    """vảy tự do trên đầu: ô Voronoi, trả về khoảng cách tới mép, mã ô, khoảng cách tới tâm"""
    n = len(p); R = np.empty((n, 3), np.float32)
    for i in nb.prange(n):
        x, y, z = p[i, 0] / co[i], p[i, 1] / co[i], p[i, 2] / co[i]; X, Y, Z = np.floor(x), np.floor(y), np.floor(z); d1 = 9.; d2 = 9.; ma = 0.
        for a in range(-1, 2):
            for b in range(-1, 2):
                for c in range(-1, 2):
                    g, h, k = X + a, Y + b, Z + c; s = np.sin(g * 127.1 + h * 311.7 + k * 74.7) * 43758.5; r1 = s - np.floor(s); s = np.sin(g * 269.5 + h * 183.3 + k * 246.1) * 43758.5; r2 = s - np.floor(s); s = np.sin(g * 113.5 + h * 271.9 + k * 124.6) * 43758.5; r3 = s - np.floor(s)
                    d = np.sqrt((g + .15 + r1 * .7 - x) ** 2 + (h + .15 + r2 * .7 - y) ** 2 + (k + .15 + r3 * .7 - z) ** 2)
                    if d < d1: d2 = d1; d1 = d; ma = r1
                    elif d < d2: d2 = d
        R[i, 0] = d2 - d1; R[i, 1] = ma; R[i, 2] = d1
    return R
def vay(u, v):
    """vảy lợp mái: v tăng về phía đuôi. Trả về độ cao, độ sát mép, mã vảy, vị trí dọc vảy"""
    n = len(u); h = np.zeros(n, F); e = np.zeros(n, F); ma = np.zeros(n, F); L = np.zeros(n, F); xong = np.zeros(n, bool); j0 = np.floor(v)
    for q in (1, 0):  # hàng phía đầu nằm trên
        j = j0 - q; l = v - j; le = (np.mod(j, 2)) * .5; i = np.floor(u - le); du = np.abs(u - le - i - .5); w = .54 * np.sqrt(np.clip(1 - np.clip((l - .62) / .98, 0, 1) ** 2.1, 0, 1)); tr_ = (du < w) & ~xong; s = np.clip((w - du) / .16, 0, 1); hh = .30 + .62 * np.clip(l / 1.6, 0, 1) - .30 * (du / .54) ** 2 + .13 * np.exp(-(du / .05) ** 2) * ss(.15, .8, l); hh = hh * (1 - (1 - s) ** 3 * .55)
        h = np.where(tr_, hh, h); e = np.where(tr_, 1 - s, e); L = np.where(tr_, l, L); k = np.sin(i * 91.7 + j * 47.3) * 43758.5; ma = np.where(tr_, k - np.floor(k), ma); xong |= tr_
    return h.astype(F), e, ma, L

# ---- tọa độ trên thân và chi ----
_z = np.linspace(-11.2, 4.8, 3000); _R = (noi(_z, WW) + (noi(_z, TT) + noi(_z, DD)) / 2) / 2; N_VONG = 42; _q = np.r_[0, np.cumsum((_z[1:] - _z[:-1]) / (2 * np.pi * np.maximum(_R[1:], .05) / N_VONG) / .92)]
CHI = [[np.array(K['vaiC']) - [.2, 0, 0], K['khuyuC'], K['coC'], np.array(K['coC']) + [.4, 0, 0]], [K['vaiT'], K['khuyuT'], K['coT'], K['banT'], np.array(K['ngonT']) + [0, 0, .2]], [K['hong'], K['goi'], K['gotS'], K['banS'], np.array(K['ngonS']) + [0, 0, .2]]]
RC = [[.34, .19, .13, .1], [.33, .20, .14, .15, .1], [.42, .23, .15, .16, .1]]
def than_td(p):
    z = np.clip(p[:, 2], -11.1, 4.7); w = noi(z, WW); y = p[:, 1] - noi(z, YC); hh = np.where(y > 0, noi(z, TT), noi(z, DD)); a = np.abs(p[:, 0]) / w; b = y / hh; r = np.sqrt(a * a + b * b); th = np.arctan2(a, b); return th, np.interp(z, _z, _q[-1] - _q), r, z
def chi_td(p, c):
    A = [np.array(x, F) for x in CHI[c]]; best = np.full(len(p), 9., F); U = np.zeros(len(p), F); V = U.copy(); T = U.copy(); s0 = 0; q0 = 0; q = p.copy(); q[:, 0] = np.abs(q[:, 0])
    for i in range(len(A) - 1):
        a, b = A[i], A[i + 1]; d = b - a; l = np.linalg.norm(d); t = np.clip((q - a) @ d / l ** 2, 0, 1); o = q - a - t[:, None] * d; R = RC[c][i] + (RC[c][i + 1] - RC[c][i]) * t; r = np.linalg.norm(o, axis=1) / R; e1 = np.cross(d / l, [0, 0, 1.] if c else [0, 1., 0]); e1 /= np.linalg.norm(e1); e2 = np.cross(d / l, e1); m = r < best; best = np.where(m, r, best); U = np.where(m, np.arctan2(o @ e1, o @ e2), U); Rm = (RC[c][i] + RC[c][i + 1]) / 2; V = np.where(m, q0 + t * l / (2 * np.pi * Rm / 22) / .95, V); T = np.where(m, i + t, T); q0 += l / (2 * np.pi * Rm / 22) / .95
    return U, V, best, T

LAM, LAM2, NGOC, NGOC2, NGOCS = C('#081a52'), C('#0a3d86'), C('#0a7280'), C('#1a9c8a'), C('#8df0d4'); VANG, VANGD, KEM = C('#e0a53a'), C('#7a4a12'), C('#ffe9ae'); DO, DOD = C('#a8323c'), C('#4a0f18')

def da_than(p, n, mau=True):
    th, q, r, z = than_td(p); bung = 2.28; W = []; cao = 0
    # vảy lưng và sườn
    u = th / np.pi * N_VONG / 2; h, e, ma, L = vay(u + 100, q + 500); tb = ss(bung - .10, bung + .06, th)
    # tấm bụng: từng tấm ngang vòng cung
    vb = (q - .55 * np.cos((th - np.pi) * 1.3)) / 2.1; f = vb - np.floor(vb); hb = .25 + .75 * f ** .7 - ss(.90, 1, f) * .95 + .05 * np.sin(vb * 40) * .3; eb = ss(.80, 1, f) + ss(.10, 0, f) * .6
    hT = h * (1 - tb) + hb * tb; co = np.clip(noi(z, WW), .06, .8) / .7
    # chi
    trong = ss(1.10, 1.42, r); hC = np.zeros(len(p), F); eC = hC.copy(); mC = hC.copy(); LC = hC.copy(); kC = hC.copy(); tC = hC.copy(); uC = hC.copy(); best = np.full(len(p), 9., F)
    for c in range(3):
        if c == 0: m0 = (np.abs(p[:, 0]) > .7) & (p[:, 1] > .15)
        else: m0 = (p[:, 1] < .15) & ((p[:, 2] > 0) if c == 1 else (p[:, 2] <= 0))
        if not m0.any(): continue
        I = np.where(m0 & (trong > 0))[0]
        if not len(I): continue
        U, V, rr, T = chi_td(p[I], c); hc, ec, mc, lc = vay(U / (2 * np.pi) * 22 + 60, V + 300); xa = ss(2.75, 3.1, T) if c else 0 * T  # bàn chân: vảy tấm trên mu
        hC[I], eC[I], mC[I], LC[I], tC[I], uC[I] = hc, ec, mc, lc, T, U; kC[I] = 1 if c else 2
    hh = hT * (1 - trong) + hC * trong; nh = nhieu(p, 9.); nep = np.abs(nhieu(p * [1, 1, .5], 5.5, 2)); hh = hh + nh * .10; bd = np.where(trong > .5, .0085, .0145 * np.sqrt(co)); cao = hh * bd + nhieu(p, 2.2, 2) * .010
    if not mau: return cao, None
    t = th / np.pi; g = nhieu(p, 1.3); sk = nhieu(p * [1, .7, 1], 2.6)
    c = tr(LAM, LAM2, ss(.02, .26, t + g * .12)); c = tr(c, NGOC, ss(.20, .44, t + g * .16)); c = tr(c, NGOC2, ss(.42, .70, t + g * .14))
    van = ss(.02, .20, sk) * ss(.62, .35, t); c = tr(c, LAM * .8, van * .78)  # vằn sẫm chảy từ lưng xuống
    c = c * (.80 + .42 * ma)[:, None]; c = tr(c, NGOCS, ss(.5, 1.45, L) * (1 - e) * (.05 + .20 * ss(.1, .5, t))); c = tr(c, NGOCS, ss(.05, .55, e) * ss(.9, .55, e) * .42); c = tr(c, VANG, ss(.05, .6, e) * ss(.95, .6, e) * ss(.55, .70, t) * .8)
    b = tr(VANG, KEM, ss(.25, .80, f) * .55 + g * .3); b = tr(b, VANGD, np.clip(eb, 0, 1) * .85); b = b * (.86 + .3 * nhieu(p, 14.))[:, None]; c = tr(c, b, tb)
    if (kC > 0).any():
        chan = kC == 1; ph = np.cos(uC); k = tr(NGOC, LAM2, ss(-.3, .9, np.where(chan, ph, -ph) + g)); k = tr(k, NGOC2, ss(.2, -.9, np.where(chan, ph, -ph) + g) * .8); k = tr(k, LAM, ss(.02, .2, sk) * .5); k = k * (.8 + .42 * mC)[:, None]; k = tr(k, NGOCS, ss(.05, .55, eC) * ss(.9, .55, eC) * .45); k = tr(k, VANG, np.where(chan, ss(2.3, 3.5, tC), ss(1.7, 2.2, tC)) * .55 * (1 - eC)); c = tr(c, k, trong)
        e = e * (1 - trong) + eC * trong
    ho = np.clip(1 - e * .75, 0, 1); ho = np.where(tb > .5, 1 - eb.clip(0, 1) * .7, ho); nham = .40 + .30 * (1 - ho) + g * .1 - tb * .06; kim = .12 + .30 * tb * (1 - eb.clip(0, 1)); return cao, (c, ho, nham, kim)

def da_dau(p, n, mau=True, ham=False):
    q = p - G0; q[:, 0] = np.abs(q[:, 0]); x, y, z = q.T; ct = np.where(z + .12 * y > .98, .030, np.where(z - .4 * y > .42, .040, .056)); V = o_vay(p.astype(F) + 30, ct.astype(F)); s = ss(.0, .22, V[:, 0]); h = s * (.55 + .45 * (1 - V[:, 2]))
    gai = np.maximum(ss(.40, .52, x) * ss(.25, -.05, z), ss(.36, .52, y) * ss(.35, .1, z) * ss(.40, .46, x)); 
    if ham: gai = ss(-.235, -.27, y) * ss(1.1, .9, z)
    # trong miệng
    lip = -.075 - .05 * np.clip((.62 - z) / .4, 0, 1) + .055 * np.clip((z - 1.25) / .3, 0, 1) ** 2
    mieng = (ss(.35, .75, n[:, 1]) * ss(-.02, -.045, y - lip + .03) * ss(.24, .20, x) if ham else ss(-.25, -.6, n[:, 1]) * ss(.33, .42, z) * ss(-.055, -.03, y - lip - .035 + .0) * 1) if True else 0
    if ham: mieng = ss(.0, .5, n[:, 1]) * ss(.30, .4, z) * ss(-.02, .0, -(x - np.interp(z, [.3, .62, .82, 1.02, 1.37, 1.5], [.25, .225, .18, .15, .14, .05])))
    else: mieng = ss(-.05, -.45, n[:, 1]) * ss(.34, .42, z) * ss(.0, .02, np.interp(z, [.3, .65, .85, 1.05, 1.44, 1.56], [.29, .255, .205, .178, .155, .05]) - x) * ss(.05, .0, y)
    mui = np.exp(-((x - .165) ** 2 + (y - .11) ** 2 + (z - 1.50) ** 2) / .0030); mat = np.sqrt((x - .30) ** 2 + ((y - .175) * 1.15) ** 2 + ((z - .60) * .8) ** 2); nep = np.abs(nhieu(p * [1, 2.6, .8], 6., 2)); nepm = ss(.07, 0, nep) * (ss(.24, .13, mat) + ss(1.0, 1.35, z) * .6); van = np.sin((x + y * 1.4 - z * .8) * 90 + nhieu(p, 5) * 7)
    cao = h * .0085 * (1 - gai) * (1 - mieng) - nepm * .006 + gai * van * .0016 + mieng * np.sin(z * 75) * .0028 + nhieu(p, 5, 2) * .008
    if not mau: return cao, None
    g = nhieu(p, 3.); c = tr(LAM2, LAM, ss(.10, .32, y + g * .2)); c = tr(c, NGOC, ss(.22, .02, y + g * .16)); c = tr(c, NGOC2, ss(.06, -.16, y + g * .12)); c = tr(c, LAM, ss(.05, .22, g) * .5); c = c * (.78 + .46 * V[:, 1])[:, None]; c = tr(c, NGOCS, ss(.02, .10, V[:, 0]) * ss(.24, .12, V[:, 0]) * .30)
    if ham: c = tr(c, tr(VANG, KEM, .3 + g), ss(-.13, -.19, y) * ss(.22, .10, x) * .9)
    go = np.exp(-(np.abs(y - np.interp(z, [-.4, -.22, 0, .24, .48, .68, .84, .98], [.75, .63, .50, .40, .335, .30, .262, .235])) / .032) ** 2) * ss(1.05, .85, z) * ss(-.3, .1, z) * (not ham); c = tr(c, VANG, go * .75)  # sống mày viền vàng
    moi = np.exp(-(np.abs(y - lip - (.03 if not ham else -.02)) / .022) ** 2) * ss(.34, .5, z); c = tr(c, tr(VANG, VANGD, ss(-.1, .2, g)), moi * .70 * (1 - mieng)); c = tr(c, LAM * .25, ss(.150, .115, mat) * .92 * (not ham)); c = tr(c, VANG, ss(.128, .15, mat) * ss(.185, .16, mat) * .7 * (not ham)); c = tr(c, DOD * .6, mui)
    c = tr(c, tr(tr(NGOC2, VANG, ss(.0, .5, gai)), KEM, ss(.5, 1., gai)) * (.82 + .12 * van)[:, None], gai); c = tr(c, tr(DO, DOD, ss(-.1, .25, g) * .8), mieng)
    ho = 1 - (1 - s) * .55 * (1 - gai) * (1 - mieng) - nepm * .4; nham = .44 + .22 * (1 - s) - mieng * .20 - gai * .05; kim = .10 + go * .4 + moi * .25; kim = kim * (1 - mieng); return cao, (c, ho.clip(0, 1), nham, kim)

def da_gac(p, n, mau=True):
    q = p - G0; r = q[:, 1]; ran = np.abs(nhieu(p * [1, .28, 1], 26., 2)); ngang = np.sin(r * 60 + nhieu(p, 5) * 9) * ss(.55, .25, r); cao = -ss(.10, 0, ran) * .0055 + ngang * .0022 + nhieu(p, 16) * .003
    if not mau: return cao, None
    dau = np.clip(nhieu(p, 2) * .4 + ss(.9, 1.75, r) + ss(.35, .55, q[:, 2]), 0, 1); c = tr(tr(C('#8a5410'), C('#e8a92e'), ss(.25, .55, r)), C('#fff0bd'), dau * .7); c = tr(c, C('#5a3206'), ss(.09, .01, ran) * .65); return cao, (c, 1 - ss(.10, 0, ran) * .5, .36 + ss(.1, 0, ran) * .25, .62 - dau * .35)
def da_luoi(p, n, mau=True):
    x = np.abs(p[:, 0]); cao = -np.exp(-(x / .012) ** 2) * .006 + nhieu(p, 60, 2) * .004
    if not mau: return cao, None
    return cao, (tr(C('#c23a48'), C('#7a1a2a'), ss(.0, .06, x) + nhieu(p, 8) * .5), np.ones(len(p)), np.full(len(p), .28), np.zeros(len(p)))
DA = dict(than=da_than, dau=da_dau, ham=lambda p, n, mau=True: da_dau(p, n, mau, True), luoi=da_luoi, gac=da_gac)

if __name__ == '__main__':
    import time; t0 = time.time(); d, uvf, ra = sys.argv[1:4]; W = int(sys.argv[4]) if len(sys.argv) > 4 else 4096; H = W // 2; Z = np.load(uvf); vol = {t: np.load(f'{d}/{t}.npz') for t in DA}
    MAU = np.zeros((H, W, 3), F); PH = np.zeros((H, W, 3), F); PH[..., 2] = 1; OR = np.zeros((H, W, 3), F); CO = np.zeros((H, W), bool)
    for t, f in DA.items():
        v, n, uv, I = Z[t + '_v'], Z[t + '_n'], Z[t + '_uv'], Z[t + '_f']; pos = np.zeros((H, W, 3), F); nor = pos.copy(); tt = pos.copy(); bb = pos.copy(); ma = np.zeros((H, W), np.int32); rai(uv[I].astype(F), v[I].astype(F), n[I].astype(F), W, H, pos, nor, tt, bb, ma); m = ma > 0; p, nn, T, B = pos[m], nor[m], tt[m], bb[m]; nn /= np.linalg.norm(nn, axis=1, keepdims=True) + 1e-9
        q = vol[t]; D = q['D'].astype(F); lo, hz = q['lo'], float(q['h']); tai = lambda a: map_coordinates(D, ((np.c_[np.abs(a[:, 0]), a[:, 1:]] - lo) / hz).T, order=1, mode='nearest'); e = hz * 1.2; g = np.stack([tai(p + np.eye(3, dtype=F)[i] * e) - tai(p - np.eye(3, dtype=F)[i] * e) for i in range(3)], 1); g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-9
        lt, lb = np.linalg.norm(T, axis=1), np.linalg.norm(B, axis=1); buoc = .0016; Tn, Bn = T / (lt[:, None] + 1e-12), B / (lb[:, None] + 1e-12); c0, (mau, ho, nham, kim) = f(p.copy(), g); hx = (f(p + Tn * buoc, g, False)[0] - c0) / buoc; hy = (f(p + Bn * buoc, g, False)[0] - c0) / buoc
        ph = np.stack([(g * Tn).sum(1) - hx, (g * Bn).sum(1) - hy, np.maximum((g * nn).sum(1), .2)], 1); ph /= np.linalg.norm(ph, axis=1, keepdims=True)
        ao = 0; sw = 0
        for dd, ww in ((.03, .3), (.08, .3), (.18, .25), (.38, .15)): ao = ao + np.clip((dd - tai(p + g * dd)) / dd, 0, 1) * ww; sw += ww
        ao = np.clip(1 - ao / sw * 1.35, .12, 1); MAU[m] = mau * (.55 + .45 * ho * ao)[:, None]; PH[m] = ph; OR[m] = np.stack([ho * ao, np.clip(nham, .2, .95), np.clip(kim, 0, 1)], 1); CO |= m; print(t, m.sum(), round(time.time() - t0, 1), flush=True)
    i = distance_transform_edt(~CO, return_distances=False, return_indices=True); L = lambda A: A[i[0], i[1]]; MAU, PH, OR = L(MAU), L(PH), L(OR); lu = lambda A, k: Image.fromarray((np.clip(A, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{ra}_{k}.png'); lu(MAU ** (1 / 2.2), 'mau'); lu(PH * .5 + .5, 'phap'); lu(OR, 'orm'); print('xong', round(time.time() - t0, 1))
