"""Vẽ bốn vết in trên mặt đất: nứt vỡ, cháy sém, sương giá, rãnh chém. R độ cao (0,5 là phẳng), G độ phủ, B lòng khe (chỗ nung đỏ hoặc trắng băng).
   python3 vet.py <vet.jpg>"""
import sys, numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from PIL import Image
S = 512; rg = np.random.default_rng(7); y, x = np.mgrid[0:S, 0:S] / (S - 1) * 2 - 1; r = np.hypot(x, y); a = np.arctan2(y, x)
def nh(s, k=4):
    o = 0; w = 0
    for i in range(k): q = nd.gaussian_filter(rg.standard_normal((S, S)), s / 2**i, mode='wrap'); q /= q.std(); o = o + q / 1.7**i; w += 1 / 1.7**i
    return o / w
ss = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
wx, wy = nh(26) * .035, nh(26) * .035
def vor(P, k=2):
    d, i = cKDTree(P).query(np.stack([(x + wx).ravel(), (y + wy).ravel()], 1), k=k); return d.reshape(S, S, k), i.reshape(S, S, k)
# nứt: mảnh nhỏ ở tâm, to dần ra ngoài, khe toả tròn
P = []
for R, n in [(.0, 1), (.07, 7), (.16, 10), (.28, 13), (.43, 15), (.62, 17), (.84, 19), (1.1, 22)]:
    t = (np.arange(n) + rg.uniform(-.32, .32, n)) / n * 2 * np.pi + rg.uniform(0, 6); q = R * (1 + rg.uniform(-.16, .16, n)); P += list(zip(np.cos(t) * q, np.sin(t) * q))
d, i = vor(np.array(P)); e = d[..., 1] - d[..., 0]; tx, ty, th = [rg.uniform(-1, 1, len(P)) for _ in range(3)]; c = np.array(P)[i[..., 0]]
rong = .050 * (1 - ss(.0, .95, r + nh(40) * .12)); khe = 1 - ss(rong * .35, rong + .004, e); tam = 1 - ss(.55, .98, r + nh(30) * .07)
ng = (tx[i[..., 0]] * (x - c[..., 0]) + ty[i[..., 0]] * (y - c[..., 1])) * 1.5 + th[i[..., 0]] * .10; h = .5 + (ng + nh(6) * .025) * tam + .10 * ss(.2, .5, r) * (1 - ss(.5, .85, r)) - .14 * (1 - ss(0, .3, r)); h -= khe * .42 * tam
A = (np.clip(tam * (.55 + .45 * ss(.75, .2, r)) , 0, 1) * ss(1, .8, r)); A = np.maximum(A * .9, khe * tam); L1 = [h, A, khe * tam * (1 - ss(.3, .8, r)) ]
# cháy sém: muội toả tia
tia = nd.gaussian_filter1d(rg.standard_normal(720), 2.2, mode='wrap'); tia = tia / tia.std(); T = np.interp(a.ravel(), np.linspace(-np.pi, np.pi, 720), tia).reshape(S, S)
m = ss(1.0, .12, r * (1 + .16 * T * ss(.1, .6, r)) + nh(14) * .09); L2 = [.5 + nh(4) * .05 - .10 * ss(.35, 0, r), np.clip(m**1.25, 0, 1) * ss(1, .86, r), ss(.32, 0, r + nh(9) * .08) * ss(-.2, .8, nh(5))]
# sương giá: tinh thể lông vũ
g = np.zeros((S, S)); 
def nhanh(px, py, t, l, w, cap):
    n = int(l * S / 2 / 1.2)
    for k in range(n):
        u = k / n; X = px + np.cos(t) * l * u; Y = py + np.sin(t) * l * u; i_, j_ = int((X + 1) / 2 * S), int((Y + 1) / 2 * S)
        if 1 < i_ < S - 2 and 1 < j_ < S - 2: g[j_, i_] = max(g[j_, i_], w * (1 - u * .6)); g[j_, i_ + 1] = max(g[j_, i_ + 1], w * .5 * (1 - u))
        if cap < 3 and k % 7 == 3:
            for s in (1, -1):
                if rg.random() < .85: nhanh(X, Y, t + s * 1.02 + rg.normal(0, .06), l * .36 * (1 - u) + .015, w * .75, cap + 1)
for k in range(17): t = k / 17 * 2 * np.pi + rg.uniform(-.15, .15); q = rg.uniform(0, .12); nhanh(np.cos(t) * q, np.sin(t) * q, t, rg.uniform(.62, .95), 1, 0)
for k in range(60): t = rg.uniform(0, 6.28); q = rg.uniform(.1, .75); nhanh(np.cos(t) * q, np.sin(t) * q, rg.uniform(0, 6.28), rg.uniform(.08, .22), .8, 1)
g = np.clip(nd.gaussian_filter(g, .8) * 2.1, 0, 1); q = ss(1, .35, r + nh(16) * .13); L3 = [.5 + g * .3 + nh(3) * .04, np.clip(q * (.45 + .3 * nh(8).clip(-1, 1) * .5 + .5 * g) + g * ss(1, .8, r) * .75, 0, 1) * ss(1, .9, r), g]
# rãnh chém: dọc trục y
w = .055 * (1 - np.abs(y)**2.2) + .002; X = x + nh(30) * .012; k = np.exp(-(X / np.maximum(w, .003))**2) * (np.abs(y) < .98); vai = np.exp(-((np.abs(X) - w * 2.1) / (w * .9 + .004))**2) * (np.abs(y) < .95); van = ss(.5, 0, np.abs(X) + nh(9) * .10 + np.abs(y)**4 * .5)
L4 = [.5 - k * .45 + vai * (.22 + .08 * nh(4)), np.clip(np.maximum(np.maximum(k, vai * .85), van * .55), 0, 1) * ss(1, .9, np.abs(y)) * ss(1, .7, np.abs(x)), k]
o = np.vstack([np.hstack([np.dstack(L1), np.dstack(L2)]), np.hstack([np.dstack(L3), np.dstack(L4)])]); Image.fromarray((np.clip(o, 0, 1) * 255).astype('u1')).save(sys.argv[1], quality=88, subsampling=0)
