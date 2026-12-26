"""BỘ ĐỒ THƯỜNG NGÀY: sơ mi trắng kẻ sọc xắn tay, quần tây xanh đen, thắt lưng da, đồng hồ, giày da.
Cùng cách tạc như do.py. python somi.py <thư mục ra>; các bước sau chạy với BO=somi"""
import sys, numpy as np
from do import Do, nhieu, ss, smax, smin, rut, mo, F
SO = dict(somi=9000, coao=1500, quan=5200, that=900, giay=3400, dongho=700); DO = dict(somi=1., coao=1.4, quan=.72, that=1.2, giay=1.05, dongho=1.6)
PHU = dict(somi=('that', 'coao'), quan=('that', 'somi'), giay=('quan',))
YT = 1.545; YV = 1.452; Y_THAT = 1.066; TAY = 1.27
class SoMi(Do):
    def quanhco(s):
        """quanh cổ: góc, bán kính ngang, và độ cao mép trên của cổ áo"""
        a = np.arctan2(s.X, s.Z + .012); return a, np.hypot(s.X, s.Z + .012), YT + .004 - .020 * np.cos(a)
    def somi(s):
        x, y, z = s.X, s.Y, s.Z; tay = ss(-.02, .03, s.taym); k = s.tt; a = np.arctan2(x, z); g = s.ta
        D = smin(s.M - .005, s.D, .02) - .0075
        # rộng dần: thân buông rồi phồng nhẹ trên thắt lưng, tay áo rộng
        rong = .004 + .013 * ss(1.36, 1.20, y) + .012 * np.exp(-((y - 1.135) / .040) ** 2)
        # nếp thật: vải kéo từ ngực xuống, dồn ngang trên thắt lưng, chéo ở nách
        w = nhieu((np.sin(a) * 2.4 + 3, y * 2.1 + 7, np.cos(a) * 2.4 + 5.), 1., 3) * .017 * ss(1.42, 1.22, y) + np.sin((y + .10 * np.abs(a - .4) + .02 * np.sin(a * 5)) * 125) * .0024 * np.exp(-((y - 1.14) / .05) ** 2) + np.sin((np.abs(x) * .8 + y * .9) * 90 + z * 20) * .0030 * np.exp(-((np.abs(x) - .165) / .035) ** 2) * ss(1.20, 1.28, y) * ss(1.42, 1.34, y)
        w2 = nhieu((k * 6, np.sin(g) * 1.3 + 11, np.cos(g) * 1.3 + 2.), 1., 3) * .010 * ss(.05, .5, k) + (np.sin(k * 44 + g * 1. + 1.4 * np.sin(g * 2)) * .0032 + np.sin(k * 30 - g * 2.) * .0022) * np.exp(-((k - .90) / .16) ** 2)
        D = D - (rong + w) * (1 - tay) - (.0050 + .0060 * ss(.2, .9, k) + w2 * ss(1.02, .92, k)) * tay
        # gấu tay xắn hai lượt: hai bậc dày, mép dưới tròn
        D = D - tay * (.0026 * ss(TAY - .262, TAY - .250, k) + .0022 * ss(TAY - .045, TAY - .055, k) * ss(TAY - .262, TAY - .250, k))
        # nẹp cúc
        D = D - .0016 * ss(.0175, .0165, np.abs(x)) * (z > 0) * (y < YV + .02)
        kc = 1.75; V = (y - YV - np.abs(x) * kc) / np.hypot(1, kc); D = smax(D, np.where(z > .0, V, -1.), .006); D = smax(D, y - (YT - .026 + .012 * ss(.0, -.05, z)), .006); D = smax(D, 1.070 - y, .004)
        D = smax(D, np.where(s.taym > 0, (k - TAY) * .27, -1), .003); return np.where(s.taym > 0, smax(D, -np.maximum(s.M2 - .0075, (TAY - .07 - k) * .27), .002), D)
    def coao(s):
        """cổ áo dựng bằng lưới: chân cổ ôm gáy, gập lại rồi thả rơi trên vai như vải thật. Trả đỉnh, mặt, khối"""
        from luoin import Vol; Z = lambda D: Vol(dict(D=D.astype('f4'), lo=s.lo, h=s.h)); Th = Z(np.asarray(s.D)); U = Z(np.minimum(s.D, smin(s.M - .005, s.D, .02) - .0135)); N = 73; u = np.linspace(-1, 1, N); p = u * 2.74; ap = np.abs(p)
        def vong(y, off):
            """điểm trên vòng cổ ở độ cao y, cách da một khoảng off"""
            zc = -.012 + (y - 1.50) * .35; d = np.stack([np.sin(p), 0 * p, -np.cos(p)], 1); r = np.arange(.02, .14, .001); q = np.stack([0 * p, y, zc], 1)[:, None] + d[:, None] * r[None, :, None]; D = Th.tai(q.reshape(-1, 3)).reshape(N, -1) - off; k = np.argmax(D > 0, 1); a, b = D[np.arange(N), k - 1], D[np.arange(N), k]; R = r[k] - .001 * b / (b - a + 1e-9)
            for _ in range(6): R[1:-1] = (R[:-2] + 2 * R[1:-1] + R[2:]) / 4
            return np.stack([0 * p, y, zc], 1) + d * R[:, None], d
        yt = 1.542 + .028 * np.cos(p) - .012 * ss(2.1, 2.74, ap); H = [vong(yt - e, o)[0] for e, o in ((.040, .0050), (.030, .0055), (.018, .0060), (.007, .0065), (.0008, .0078), (-.0014, .0098), (-.0004, .0120))]; _, d = vong(yt, .01); P0 = H[-1].copy(); M = 18
        # lá cổ: trượt mép dưới theo mặt vai và ngực tới đúng chiều dài, làm mượt dọc cổ, rồi nối bằng đường cong; hai mũi cổ nhọn, thẳng mép
        L = .046 + .024 * ss(1.5, 2.6, ap); ke = ss(1.5, 2.6, ap); P = P0.copy(); g0 = d * .8 - np.array([0, .6, 0])
        for i in range(24):
            n = U.phap(P, 1.6); e = np.stack([np.sign(p) * .62 * ke, -np.ones(N), 0 * p], 1) + d * (.42 - .20 * ke)[:, None]; k = np.minimum((e * n).sum(1), 0) * ss(.016, .006, U.tai(P)); e = e - n * k[:, None]; e /= np.linalg.norm(e, axis=1, keepdims=True); g0 = g0 * .45 + e * .55; g0 /= np.linalg.norm(g0, axis=1, keepdims=True); P = P + g0 * (L / 24)[:, None]
        from scipy.ndimage import gaussian_filter1d as g1; m2 = lambda q, s_: g1(np.concatenate([2 * q[:1] - q[12:0:-1], q, 2 * q[-1:] - q[-2:-14:-1]]), s_, axis=0)[12:-12]
        E = m2(P, 4.); E = (E + E[::-1] * [-1, 1, 1]) / 2; ra_ = m2(d, 2.)
        for i in range(1, M + 1):
            t = i / M; Q = P0 * (1 - t) ** 2 + (P0 * .55 + E * .45 + ra_ * .010) * 2 * t * (1 - t) + E * t * t
            for _ in range(3): Q = Q + U.phap(Q, 1.6) * np.maximum(.0056 - U.tai(Q), 0)[:, None]
            Q = m2(Q, 1.6); H.append(Q)
        G = np.stack(H); K = len(G); a, b = np.gradient(G, axis=0), np.gradient(G, axis=1); n = np.cross(a, b); n /= np.linalg.norm(n, axis=-1, keepdims=True); n = n if (n[-4] * d).sum() > 0 else -n; w = .0011 * np.ones((K, N, 1)); V = np.concatenate([(G + n * w).reshape(-1, 3), (G - n * w).reshape(-1, 3)]); I = np.arange(K * N).reshape(K, N); q = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); f = [q, q[:, ::-1] + K * N]
        vien = np.concatenate([I[0], I[1:, -1], I[-1, -2::-1], I[-2:0:-1, 0]]); v2 = np.roll(vien, -1); f.append(np.stack([vien, v2, v2 + K * N, vien + K * N], 1)); f = np.vstack(f); f = np.vstack([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); gn = np.cross(V[f[:, 1]] - V[f[:, 0]], V[f[:, 2]] - V[f[:, 0]]); f = f if (gn[:len(q)] * n[:-1, :-1].reshape(-1, 3)).sum() > 0 else f[:, ::-1]
        from scipy.spatial import cKDTree; D = np.full(s.D.shape, .5, F); lo, hi = [np.clip(((c - s.lo) / s.h).astype(int), 0, np.array(D.shape) - 1) for c in (V.min(0) - .08, V.max(0) + .08)]; S_ = tuple(slice(a, b) for a, b in zip(lo, hi)); X = np.stack(np.meshgrid(*[np.arange(a, b) for a, b in zip(lo, hi)], indexing='ij'), -1) * s.h + s.lo; D[S_] = cKDTree(G.reshape(-1, 3)).query(X)[0] - .0015; return V, f, D
    def quan(s):
        x, y, z = s.X, s.Y, s.Z; H, G, C = (s.goc(n) for n in ('upperleg01.L', 'lowerleg01.L', 'foot.L')); sx = np.where(x > 0, 1, -1); X = np.abs(x); at = lambda i: np.interp(s.ax[1], [C[1], G[1], H[1]], [C[i], G[i], H[i]])[None, :, None]; cx, cz = at(0), at(2); an = np.arctan2(X - cx, z - cz); rg = np.hypot(X - cx, z - cz)
        rong = .006 + .012 * ss(1.02, .80, y) + .012 * ss(.60, .25, y); ly = np.exp(-(np.abs(np.angle(np.exp(1j * (an + .06)))) / .10) ** 2) * ss(.98, .86, y) * .0040
        w = nhieu((np.sin(an) * 1.5 + sx * 4, y * 4.2, np.cos(an) * 1.5 + 7), 1., 3) * .017 * ss(1.02, .85, y) + np.sin((y + .035 * np.cos(an)) * 105 + sx) * .0038 * np.exp(-((y - .115) / .045) ** 2) + np.sin((y - .05 * np.abs(an)) * 80) * .0035 * np.exp(-((y - .50) / .06) ** 2) * ss(.6, 2.2, np.abs(an)) + np.sin((X * .8 - y) * 80) * .0016 * np.exp(-((y - .90) / .05) ** 2) * (z > 0)
        D = smin(s.M - .004, s.D, .02) - rong - w - ly; lui = .014 * np.exp(-((y - .34) / .12) ** 2); ong = np.hypot(X - cx, z - cz + lui) - np.interp(s.ax[1], [.04, .15, .32, .48, .60], [.083, .078, .078, .077, .074])[None, :, None] - .004 * np.cos(an) - w - ly * .7; k = ss(.20, .13, y); D = smin(D, ong + .06 * ss(.52, .66, y), .02) * (1 - k) + ong * k; return smax(smax(D, y - 1.085, .006), smax(.050 + .012 * ss(-.04, .06, z - cz) - y, s.taym, .01), .006)
    def that(s):
        y = s.Y; g = np.minimum(s.M, s.D + .004); return smax(smax(g - .0225 - .0012 * np.cos((y - Y_THAT) / .018 * 1.5), np.abs(y - Y_THAT) - .0185, .004), s.taym, .01)
    def giay(s):
        x, y, z = s.X, s.Y, s.Z; X = np.abs(x); D = smin(mo(s.D, .013 / s.h) - .004, s.D - .002, .02) - .007; C, N = s.goc('foot.L'), s.goc('toe3-1.L'); d = np.array([N[0] - C[0], N[2] - C[2]]); d /= np.linalg.norm(d); u = (X - C[0]) * d[0] + (z - C[2]) * d[1]; v = (X - C[0]) * -d[1] + (z - C[2]) * d[0]
        r = np.sqrt(((u - .165) / .112) ** 2 + ((v + .0) / .047) ** 2 + ((y - .038) / .036) ** 2); D = smin(D, (r - 1) * .036, .03); w = np.interp(u, [-.09, -.05, .05, .15, .22, .275], [.016, .032, .033, .043, .032, .005]); de = np.maximum(np.abs(v + .003) - w, np.maximum(u - .278, -.092 - u)); de = smax(de, np.abs(y - .012) - .011, .004); de = np.maximum(de, -np.where((u > -.02) & (u < .06), .010 - y, -1))
        luoi = ss(.10, .04, u) ; D = D - .0018 * ss(.112, .108, u) * ss(.024, .020, np.abs(v)); D = smax(D, y - (.088 + .030 * luoi), .004); D = smax(D, .006 - y, .003); return smin(D, de, .004)
    def dongho(s):
        k = s.tt; D = s.M2 - .0068 - .0012 * np.cos(np.clip((k - 1.90) / .050, -1, 1) * 1.5); D = smax(D, (np.abs(k - 1.90) - .046) * .27, .002); return np.where(s.X > 0, smax(D, -s.taym, .004), 1.)
TEN = ('somi', 'coao', 'quan', 'that', 'giay', 'dongho')
def bang_ve():
    """hàm vẽ chất liệu từng mảnh, cùng khuôn với ve_do.py: trả (độ cao, màu, nhám, kim loại)"""
    import ve_do as v; from ve_do import C, mx, soi, tay, vach, may, da; nh_ = v.nhieu
    TR, TRD, SOC, SOC2 = C('#e6e4df'), C('#b4b4ba'), C('#20242f'), C('#7f8796'); XD, XDD, XDS = C('#10141f'), C('#080a11'), C('#1d2332'); DEN, DEND = C('#17161a'), C('#070708')
    def soc(u):
        """kẻ đôi mảnh: một sọc đậm, một sọc nhạt bên cạnh; u tính bằng bước kẻ"""
        t = u - np.floor(u); return np.exp(-((t - .5) / .078) ** 2), np.exp(-((t - .70) / .045) ** 2)
    def vai(p, u, cv, nh): m = mx(np.broadcast_to(TR, p.shape), TRD, ss(-.05, .5, -cv * 7 + nh * .4) * .55); a, b = soc(u); m = mx(m, SOC, a * .95); return mx(m, SOC2, b * .28), soi(p, 1500) * .00005 + nh_(p, 70., 2) * .00025
    def cuc(m, h, d, md=.0052): k = ss(md + .0004, md - .0004, d); lo = np.exp(-((d - .0021) / .0008) ** 2); m = mx(m, C('#f7f5ee') * .97, k); m = m * (1 - .5 * (np.exp(-((d - md - .0006) / .0009) ** 2) + lo * k * .6)[:, None]); return m, h + k * .0013 - lo * k * .0006
    def v_somi(p, n, cv):
        x, y, z = p.T; t, g, r = tay(p); nach = np.abs(x) - (.180 + .027 * ss(1.28, 1.44, y) + .8 * np.maximum(0, 1.285 - y)); tt = ss(-.002, .002, nach); nh = nh_(p, 12.); aa = np.arctan2(x, z + .015); u = np.where(tt > .5, g * 17 / (2 * np.pi) + .2, np.where((np.abs(np.abs(aa) - 1.62) < .62) & (y < 1.335), (np.abs(aa) - 1.) * .150 / .0190 + .25, .195 * np.arcsin(np.clip(x / .195, -.985, .985)) / .0190)); m, h = vai(p, u, cv, nh)
        ne = (z > 0) * (y < YV + .03); mk = may(np.abs(x) - .0130, .0008) * ne * (np.sin(y * 1500) > -.4); h -= mk * .0004 + may(np.abs(x) - .0172, .0007) * ne * .0007; m = m * (1 - .22 * mk[:, None] - .30 * (may(np.abs(x) - .0174, .0008) * ne)[:, None])
        for i in range(6): m, h = cuc(m, h, np.where(z > 0, np.hypot(x, y - (YV - .012 - i * .072)), 9.))
        tui = np.maximum(np.abs(x - .098) - .052, np.abs(y - 1.312 + .010 * np.abs(x - .098) / .05) - .060) * 1.; tv = (may(tui, .0010) + .6 * may(tui + .0035, .0006) + may(y - 1.350, .0008) * (tui < 0)) * (z > 0) * (tt < .5); h -= tv * .0006; m = m * (1 - .24 * np.clip(tv, 0, 1)[:, None]); vn = may(nach, .0011) * (y > 1.20); h -= vn * .0008; m = m * (1 - .28 * vn[:, None]); gt = may(t - (TAY - .258), .0035); h -= gt * tt * .0008; m = m * (1 - .30 * (np.clip(gt, 0, 1) * tt)[:, None]); return h, m, .80 + nh * .06, nh * 0
    def v_coao(p, n, cv):
        x, y, z = p.T; a = np.arctan2(x, z + .012); r = np.hypot(x, z + .012); nh = nh_(p, 14.); m, h = vai(p, np.arctan2(x, -z - .012) * .078 / .0190 + .5, cv, nh); return h, m, .78 + nh * .06, nh * 0
    def v_quan(p, n, cv): x, y, z = p.T; nh = nh_(p, 9.); m = mx(np.broadcast_to(XD, p.shape), XDD, ss(-.1, .6, -cv * 6 + nh * .4) * .45); m = mx(m, XDS, ss(.06, .4, cv * 6 + nh * .2) * .5); s = np.sin((np.abs(x) + y * .6 + z) * 950); q = (np.abs(x) - .105) * .82 + (y - 1.03) * .57; tui = may(q, .0011) * (y > .90) * (y < 1.045) * (z > -.02) * (np.abs(x) > .10); kh = may(np.abs(x - .0) , .0010) * (z > 0) * (y > .93); d_ = np.clip(tui + kh, 0, 1); return s * .00010 - d_ * .0011, m * (1 - .45 * d_[:, None]), .84 + nh * .05, nh * 0
    def v_that(p, n, cv): x, y, z = p.T; nh = nh_(p, 20.); m = mx(np.broadcast_to(DEN, p.shape), DEND, ss(-.3, .4, nh) * .6); e = np.abs(y - Y_THAT); st = vach(e, .0138, .0150, .0004) * (np.sin(np.arctan2(x, z) * 230) > -.2); return nh_(p, 150., 2) * .00022 - st * .0004, m * (1 + .5 * st[:, None]), .44 + nh * .12, nh * 0
    def v_giay(p, n, cv): x, y, z = p.T; nh = nh_(p, 15.); m = mx(np.broadcast_to(C('#1c1412'), p.shape), DEND, ss(-.3, .4, nh * .9 - cv * 4) * .7); m = mx(m, C('#4a352b'), ss(.15, .6, cv * 6) * .35); de = ss(.0235, .0205, y); m = mx(m, C('#0b0a0a'), de); st = vach(y, .0250, .0262, .0004) * (np.sin((np.abs(x) + z) * 900) > 0); m = mx(m, C('#6b5a48'), st * .5); return nh_(p, 120., 2) * .00018 + st * .0003, m, .36 + nh * .12 + de * .35, nh * 0
    def v_dongho(p, n, cv): t, g, r = tay(p); nh = nh_(p, 25.); m = mx(np.broadcast_to(DEN * .9, p.shape), DEND, ss(-.2, .3, nh) * .5); ln = ss(.12, .02, np.abs(((g * 5) % 1) - .5)); return -ln * .0006 + nh * .0002, m, .55 + nh * .1, nh * 0
    return dict(somi=v_somi, coao=v_coao, quan=v_quan, that=v_that, giay=v_giay, dongho=v_dongho)
if __name__ == '__main__':
    import time, multiprocessing as mp; t0 = time.time(); ra = sys.argv[1]; chon = sys.argv[2].split(',') if len(sys.argv) > 2 else TEN; s = SoMi()
    def lam(n):
        D = getattr(s, n)(); v, f, D = D if isinstance(D, tuple) else (*rut(s, D.astype(F)), D); np.savez(f'{ra}/{n}.npz', v=v, f=f, san=n == 'coao', D=D.astype(np.float16), lo=s.lo, h=s.h); print(n, len(v), len(f), round(time.time() - t0, 1), flush=True)
    H = [mp.get_context('fork').Process(target=lam, args=(n,)) for n in chon]; [h.start() for h in H]; [h.join() for h in H]
