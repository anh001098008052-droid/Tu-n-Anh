"""TẠC TRANG PHỤC quanh thân bằng trường khoảng cách: áo trong, áo ngoài giao lĩnh, đai lưng, quần, ủng, bao tay, khăn quàng.
Mỗi mảnh là một khối kín ôm ngoài thân, có nếp vải thật trên hình khối. python do.py <thư mục ra>"""
import sys, numpy as np
from scipy.ndimage import gaussian_filter as mo, map_coordinates
from skimage import measure
from than import Than
F = np.float32
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def smax(a, b, k): e = np.maximum(k - np.abs(a - b), 0) / k; return np.maximum(a, b) + e * e * k * .25
def smin(a, b, k): e = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - e * e * k * .25
_r = np.random.default_rng(5); PT = _r.random((48, 48, 48)).astype(F)
def nhieu(p, f=1., o=3):
    s = 0; a = .5
    for _ in range(o): s = s + a * map_coordinates(PT, np.stack([np.asarray(q * f) % 48 for q in p]), order=1, mode='grid-wrap'); f *= 2.07; a *= .5
    return s / (1 - .5 ** o) - .5
class Do(Than):
    def __init__(s, h=.005):
        super().__init__(h=h); s.x, s.y, s.z = s.luoi3(); s.X, s.Y, s.Z = np.broadcast_arrays(s.x, s.y, s.z); s.M = mo(s.D, .018 / h); s.M2 = mo(s.D, .010 / h); s.tay_()
    def tay_(s):
        """tham số dọc cánh tay: 0 vai, 1 khuỷu, 2 cổ tay; và khoảng cách tới trục"""
        x = np.abs(s.X); A, B, C, E = (s.goc(n) for n in ('upperarm01.L', 'lowerarm01.L', 'wrist.L', 'finger3-1.L')); best = np.full(s.n, 9., F); t = np.zeros(s.n, F); an = np.zeros(s.n, F)
        for i, (a, b) in enumerate([(A, B), (B, C), (C, E)]):
            d = b - a; l = np.linalg.norm(d); d = d / l; q = [x - a[0], s.Y - a[1], s.Z - a[2]]; u = (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / l; uc = np.clip(u, -.6 if i == 0 else 0, 1.6 if i == 2 else 1); r = np.sqrt(sum((q[j] - uc * d[j] * l) ** 2 for j in range(3))); n1 = np.cross(d, [0, 0, 1]); n1 /= np.linalg.norm(n1); n2 = np.cross(d, n1); g = np.arctan2(sum(q[j] * n2[j] for j in range(3)), sum(q[j] * n1[j] for j in range(3))); m = r < best; best = np.where(m, r, best); t = np.where(m, i + uc, t); an = np.where(m, g, an)
        s.tt, s.tr, s.ta = t.astype(F), best, an.astype(F)
        # vùng tay: ngoài mặt phẳng nách
        s.taym = np.where(s.Y > 1.0, np.abs(s.X) - (.158 + .055 * ss(1.28, 1.46, s.Y) + .10 * ss(1.24, 1.16, s.Y)), np.abs(s.X) - .34)
    def co(s, y): return 0
    def giao(s, trai, x0, y0, x1, y1):
        """nửa mặt phẳng cổ chéo ở phía trước: đường từ (x0, y0) bên cổ tới (x1, y1) dưới đai; dương = phần bị cắt bỏ"""
        d = np.array([x1 - x0, y1 - y0]); d /= np.linalg.norm(d); n = np.array([-d[1], d[0]]) * (1 if trai else -1); return (s.X - x0) * n[0] + (s.Y - y0) * n[1]
    def phang(s, y, tren): return (s.Y - y) if tren else (y - s.Y)
    # ---- áo ----
    def ao(s, day, vcoX, vcoY, dayY, tayT, nep=1., rong=.0):
        """day: độ dày phủ ngoài thân; cổ chữ V chéo từ hai bên cổ xuống (0, vcoY)"""
        D = smin(s.M - .006, s.D, .02) - day; x, y, z = s.X, s.Y, s.Z; tay = ss(-.02, .03, s.taym)
        # nếp: kéo từ vai xuống đai, xoắn quanh khuỷu, dồn ở nách
        a = np.arctan2(x, z); w = nhieu((a * 2.2 + 9, y * 2.4 + 3, z * 0 + 5.), 1., 2) + .4 * nhieu((a * 5 + 1, y * 4, z * 0 + 2.), 1., 2); n1 = np.abs(w) ** .8 * np.sign(w) * .016 * ss(1.40, 1.18, y); k = s.tt; e = np.exp(-((k - 1.) / .22) ** 2); n2 = (np.sin(k * 46 + s.ta * 1.6 + 1.5 * np.sin(s.ta * 2)) * .0045 + np.sin(k * 31 - s.ta * 2.2) * .003) * e + (np.sin(k * 26 + s.ta * 1.2) * .003 + nhieu((k * 7, s.ta * 1.5 + 20, z * 0 + 1.), 1., 2) * .012) * ss(-.1, .4, k) * ss(1.9, 1.2, k); D = D - nep * (n1 * (1 - tay) + n2 * tay) - rong * tay * ss(.1, .9, k) * ss(1.95, 1.3, k)
        kc = (1.56 - vcoY) / vcoX; truoc = (y - vcoY - np.abs(x) * kc) / np.hypot(1, kc)
        n = 1 / np.hypot(1, kc); tr_ = x * n - (y - vcoY) / kc * n if False else (y - vcoY - x * kc) * n; ph = (y - vcoY + x * kc) * n; s.nep = lambda q: ss(-nr, -nr + .004, q) * ss(.02, .0, q); nr = .030
        nT = s.nep(tr_) * (y > (1.02 if day > .01 else 1.38)); nP = s.nep(ph) * (y > vcoY - .02) * (x < .0); D = D - .0045 * np.where(z > -.02, np.maximum(nT, nP), 0) - .004 * ss(1.505, 1.52, y) * (z <= -.0)
        co = np.where(z > .0, truoc, -1.); gay = y - (1.545 + .02 * ss(.03, -.06, z)); D = smax(D, co, .008); D = smax(D, gay, .010); D = smax(D, dayY - y, .008); D = smax(D, np.where(s.taym > 0, (s.tt - tayT) * .27, -1), .010); return D
    def dai(s):
        x, y, z = s.X, s.Y, s.Z; g = s.M - .026; a = np.arctan2(x, z); yc = 1.085 + .006 * np.sin(a * 1 + .5); v = (y - yc) / .055
        D = g - .010 * (1 - np.clip(np.abs(v), 0, 1) ** 4) - .0035 * np.sin(v * 7.5 + np.sin(a * 2 + 1) * 1.2 + nhieu((a * 3, y * 9, z * 0), 1., 2) * 3) ; D = smax(D, np.abs(y - yc) - .055, .012); D = smax(D, s.taym + .0, .01)
        b = g - .024 - .002 * np.cos((y - yc) / .021 * 1.6); b = smax(b, np.abs(y - yc + .004) - .021, .005); return D, smax(b, s.taym, .01)
    def quan(s):
        x, y, z = s.X, s.Y, s.Z; H, G, C = (s.goc(n) for n in ('upperleg01.L', 'lowerleg01.L', 'foot.L')); sx = np.where(x > 0, 1, -1); X = np.abs(x); cx = np.interp(s.ax[1], [C[1], G[1], H[1]], [C[0], G[0], H[0]])[None, :, None]; an = np.arctan2((X - cx), z); rong = .011 + .012 * ss(.42, .50, y) * ss(.95, .72, y) + .020 * np.exp(-((y - .455) / .045) ** 2)
        w = np.sin(an * 3 + y * 28 + sx) * .004 * ss(.95, .75, y) + np.sin(y * 95 + an * 1.3 + sx * 2) * .005 * np.exp(-((y - .50) / .07) ** 2) + nhieu((an * 1.6 + sx * 4, y * 5, z * 0 + 7), 1., 3) * .018 * ss(1., .8, y) + np.sin((y - np.abs(an) * .06) * 70) * .003 * np.exp(-((y - .92) / .05) ** 2)
        D = smin(s.M - .004, s.D, .02) - rong - w; D = smax(D, y - 1.10, .01); D = smax(D, .418 - y, .02); return smax(D, s.taym, .01)
    def ung(s):
        x, y, z = s.X, s.Y, s.Z; X = np.abs(x); D = smin(mo(s.D, .013 / s.h) - .004, s.D - .002, .02) - .010; C, N = s.goc('foot.L'), s.goc('toe3-1.L'); d = np.array([N[0] - C[0], N[2] - C[2]]); d /= np.linalg.norm(d); u = (X - C[0]) * d[0] + (z - C[2]) * d[1]; v = (X - C[0]) * -d[1] + (z - C[2]) * d[0]
        # phom giày liền mũi, đế
        r = np.sqrt(((u - .155) / .105) ** 2 + ((v + .0) / .052) ** 2 + ((y - .040) / .040) ** 2); m = (r - 1) * .040; D = smin(D, m, .03); w = np.interp(u, [-.09, -.05, .05, .15, .22, .265], [.016, .033, .034, .046, .036, .006]); de = np.maximum(np.abs(v + .003) - w, np.maximum(u - .268, -.092 - u)); de = smax(de, np.abs(y - .012) - .012, .004)
        nep = np.sin(y * 120 + np.sin(v * 40) + u * 14) * .0022 * np.exp(-((y - .135) / .035) ** 2); D = D - nep; cong = .420 + .035 * ss(-.02, .06, z) - .0; mieng = s.M - .030 ; bv = smax(mieng, np.abs(y - cong + .022) - .022, .008); D = smax(D, y - cong + .01, .006); D = smin(D, bv, .006); D = smax(D, .006 - y, .003)
        for yy in (.17, .24, .31): q = smax(s.M2 - .0205, np.abs(y - yy - .15 * (z - .03)) - .0095, .003); D = smin(D, q, .002)
        D = smax(D, y - .47, .005); return smin(D, de, .008)
    def bao(s):
        """bao cổ tay da, có gờ"""
        k = s.tt; D = s.M2 - .011 - .0035 * ss(.03, .0, np.abs(k - 1.30)) - .0035 * ss(.03, .0, np.abs(k - 1.93)) - .004 * ss(.0, .5, -np.cos(s.ta)) * ss(1.34, 1.42, k) * ss(1.88, 1.8, k); D = smax(D, (1.27 - k) * .27, .006); D = smax(D, (k - 1.965) * .27, .006); return smax(D, -s.taym, .004)
    def giap(s):
        """giáp vai xếp lớp như mái ngói: bên phải bốn phiến, bên trái ba phiến"""
        k = s.tt; phai = s.X < 0; so = np.where(phai, 4., 3.); d0, d1 = -.30, np.where(phai, .60, .34); u = (k - d0) / (d1 - d0) * so; i = np.clip(np.floor(u), 0, so - 1); l = u - i; g = np.cos(s.ta - s.goc_vai()); mep = .10 * (1 - np.abs(g)) ; D = np.abs(s.M - (.034 + .0125 * l + .004 * ss(.80, .86, l) * ss(1., .97, l))) - .0045; D = smax(D, (u - so + .02) * (d1 - d0) / so * .27, .003); D = smax(D, -(k - d0) * .27, .003); D = smax(D, (.12 - g + .25 * ss(.3, 1., np.abs(l)) * 0) * .07, .004); return smax(D, np.where(s.Y > 1.18, -(s.taym + .055), .1), .004)
    def goc_vai(s):
        """góc hướng ra ngoài và lên trên của cánh tay"""
        A, B = s.goc('upperarm01.L'), s.goc('lowerarm01.L'); d = (B - A) / np.linalg.norm(B - A); n1 = np.cross(d, [0, 0, 1]); n1 /= np.linalg.norm(n1); n2 = np.cross(d, n1); o = np.array([.8, .6, .05]); return np.arctan2(o @ n2, o @ n1)
    def dayda(s):
        """dây da đeo chéo từ vai phải xuống hông trái"""
        x, y, z = s.X, s.Y, s.Z; n = np.array([.80, .60]); q = (x + .115) * n[0] + (y - 1.46) * n[1]; D = np.minimum(s.M, s.D + .004) - .0315 + .0015 * (np.abs(q) > .013); D = smax(D, np.abs(q) - .0175, .004); D = smax(D, 1.07 - y, .004); return smax(D, s.taym, .004)
    def khan(s):
        """khăn quàng nhiều nếp quanh cổ"""
        x, y, z = s.X, s.Y, s.Z; a = np.arctan2(x, z - .005); R = .098 + .012 * np.cos(a * 2) + .010 * np.cos(a); yc = 1.500 - .032 * np.cos(a) + .006 * np.sin(a * 2 + 1); r = np.hypot(x * .94, z - .005) - R; q = y - yc; D = np.full(s.n, 1., F)
        for i, (dr, dy, rr) in enumerate([(.022, -.030, .026), (.004, .004, .026), (-.012, .034, .018)]):
            ph = a + i * 1.3; dd = dr + .007 * np.sin(ph * 2 + i); e = dy + .010 * np.sin(ph * 1 + i * 2); t = np.arctan2(q - e, r - dd); D = smin(D, np.hypot((r - dd) * .9, (q - e) * .95) - rr - .0028 * np.sin(t * 3 + a * (4 + i)) - .0035 * np.sin(a * 7 + i * 2 + t), .006)
        return np.maximum(D, -(s.D - .002))
def rut(s, D):
    D = D.copy()
    for i in range(3): D[(slice(None),) * i + (0,)] = 1; D[(slice(None),) * i + (-1,)] = 1
    v, f, n, _ = measure.marching_cubes(D, 0., spacing=(s.h,) * 3); return (v + s.lo).astype(F), f.astype('i4')
MAU = dict(trong=(.62, .55, .42), ao=(.03, .07, .20), daiV=(.30, .02, .025), daiD=(.10, .045, .02), quan=(.03, .032, .04), ung=(.07, .035, .018), bao=(.08, .04, .02), khan=(.33, .015, .02), giap=(.35, .42, .52), day=(.10, .045, .02))
if __name__ == '__main__':
    import time, multiprocessing as mp; t = time.time(); ra = sys.argv[1]; s = Do(); chon = sys.argv[2].split(',') if len(sys.argv) > 2 else None
    V = dict(trong=lambda: dict(trong=s.ao(.0045, .066, 1.425, 1.24, .35, .3)), ao=lambda: dict(ao=s.ao(.0135, .088, 1.335, 1.045, 1.50, 1., .008)), giap=lambda: dict(giap=s.giap()), day=lambda: dict(day=s.dayda()), dai=lambda: dict(zip(('daiV', 'daiD'), s.dai())), quan=lambda: dict(quan=s.quan()), ung=lambda: dict(ung=s.ung()), bao=lambda: dict(bao=s.bao()), khan=lambda: dict(khan=s.khan()))
    def lam(k):
        for n, D in V[k]().items(): v, f = rut(s, D); np.savez(f'{ra}/{n}.npz', v=v, f=f, D=D.astype(np.float16), lo=s.lo, h=s.h); print(n, len(v), len(f), round(time.time() - t, 1), flush=True)
    H = [mp.get_context('fork').Process(target=lam, args=(k,)) for k in V if not chon or k in chon]; [h.start() for h in H]; [h.join() for h in H]
