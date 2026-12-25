"""Đóng gói thuyền và trực thăng cho Phố Biển, cùng định dạng với ho/pho/xe.glb.
Thuyền: "ZEFIRO" (angelo raffaele catalano) và "Boat" (Firdaus Sahak), Sketchfab, CC BY 4.0, lấy qua kho bob6664569/open-water; chỉ đọc dữ liệu, không chạy mã của kho.
Trực thăng: dựng mới hoàn toàn trong tệp này bằng mặt cắt siêu elip, không dùng mô hình có sẵn.
Chạy: <python có bpy> -I dong_tau.py <thư mục boats> <ra.glb>"""
import sys, json, struct, os, numpy as np, importlib.util
B, RA = sys.argv[1:3]
sp = importlib.util.spec_from_file_location('dong_xe', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'xe', 'dong_xe.py')); X = importlib.util.module_from_spec(sp); sp.loader.exec_module(X)
SON, BONG, MO, KIM, KINH, DEN, DENM = 26, 22, 23, 24, 9, 10, 25  # sơn đổi màu, nhựa bóng, mờ, kim loại, kính, đèn pha, đèn màu
def doc(f):
    b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); D = b[28 + n:]; ra = []
    def ac(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = {5126: 'f4', 5125: 'u4', 5123: 'u2', 5121: 'u1'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride')
        if s and s != np.dtype(t).itemsize * k: return np.stack([np.frombuffer(D, t, k, o + s * q) for q in range(a['count'])])
        return np.frombuffer(D, t, a['count'] * k, o).reshape(-1, k)
    def ma(n):
        if 'matrix' in n: return np.array(n['matrix'], 'f8').reshape(4, 4).T
        M = np.eye(4); x, y, z, w = n.get('rotation', [0, 0, 0, 1]); R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]); M[:3, :3] = R * np.array(n.get('scale', [1, 1, 1])); M[:3, 3] = n.get('translation', [0, 0, 0]); return M
    def di(i, M):
        n = j['nodes'][i]; M = M @ ma(n)
        if 'mesh' in n:
            for p in j['meshes'][n['mesh']]['primitives']:
                P = ac(p['attributes']['POSITION']).astype('f8') @ M[:3, :3].T + M[:3, 3]; N = ac(p['attributes']['NORMAL']).astype('f8') @ np.linalg.inv(M[:3, :3]); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9); F = ac(p['indices']).reshape(-1, 3).astype('i8')
                if np.linalg.det(M[:3, :3]) < 0: F = F[:, ::-1]
                ra.append((n.get('name'), p.get('material', 0), P, N, F))
        for c in n.get('children', []): di(c, M)
    for r in j['scenes'][j.get('scene', 0)]['nodes']: di(r, np.eye(4))
    return ra
def luoi(P, N, F, c, m): return dict(P=np.asarray(P, 'f8'), N=np.asarray(N, 'f8'), U=np.zeros((len(P), 2)), C=np.tile(np.r_[c, m], (len(P), 1)).astype('f8'), F=np.asarray(F, 'i8'), T=np.zeros(3))
def ghep(L): return X.gop(L)
XE = []
def them(ten, kieu, ph):
    """ph: [(tên phần, tâm, [lưới 4 mức])]"""
    o = []
    for t, tam, M in ph: o.append(dict(ten=t, tam=list(map(float, tam)), muc=[X.ghi(m) for m in M])); print('  ', ten, t, [q['i'] // 3 for q in o[-1]['muc']])
    P = ph[0][2][0]['P']; lo, hi = P.min(0), P.max(0); XE.append(dict(ten=ten, kieu=kieu, lo=lo.round(3).tolist(), hi=hi.round(3).tolist(), banh=[], phan=o)); print(ten, lo.round(2), hi.round(2))
def thuyen(ten, f, dai, chim, bang, n, vo):
    """dai: chiều dài thật; chim: mớn nước. Gốc tọa độ ở mặt nước, mũi về +z"""
    R = doc(f'{B}/{f}'); A = np.vstack([r[2] for r in R]); lo, hi = A.min(0), A.max(0); k = dai / (hi[2] - lo[2]); H = np.vstack([r[2] for r in R if vo(r)]); y0 = H[:, 1].min(); c = [(lo[0] + hi[0]) / 2, y0, (lo[2] + hi[2]) / 2]; L = []
    for t, m, P, N, F in R:
        P = (P - c) * k; P[:, 1] -= chim; mau, ma = bang(t, m); g = luoi(P, N, F, mau, ma)
        if vo((t, m, P, N, F)):  # mặt ngoài vỏ nhận màu sơn
            q = P[F].mean(1); e = q[:, 1] < .10; nn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-12); vn = N[F].mean(1)
            # mặt ngoài: điểm nằm sát bao ngoài của lát cắt cùng z, cùng y
            iz = np.round(q[:, 2] / .3).astype(int); iy = np.round(q[:, 1] / .12).astype(int); mx = {}
            for a, b, w in zip(iz, iy, np.abs(P[F][:, :, 0]).max(1)): mx[a, b] = max(mx.get((a, b), 0), w)
            ng = np.array([np.abs(P[f_][:, 0]).max() > mx[a, b] - .10 for f_, a, b in zip(F, iz, iy)]) & (np.maximum(vn[:, 0] * np.sign(q[:, 0]), 0) + np.maximum(-vn[:, 1], 0) + np.maximum(vn[:, 2], 0) * (q[:, 2] > dai * .3) > .35) & (vn[:, 1] < .5); ng |= (vn[:, 1] < -.35) & e  # sơn chống hà đỏ dưới mớn nước tô trong bộ đổ bóng để mép thẳng
            if ten == 'cano': ng[:] = True  # vỏ ca nô là lưới riêng, không lẫn lòng thuyền
            for s, cc, mm in ((ng, [1, 1, 1], SON), (~ng, mau, ma)):
                if s.any(): L.append(luoi(P, N, F[s], cc, mm))
        else: L.append(g)
    g = ghep(L); them(ten, 'tau', [('than', (0, 0, 0), [X.giam(g, v) for v in n])])
# ---- trực thăng ----
def mat_luoi(P, F_ma, dong=True):
    """P [i][j]: lưới điểm; F_ma(i, j) -> (màu, mã) hoặc None; pháp tuyến theo sai phân. dong: j khép vòng"""
    n, m = P.shape[:2]; a = np.gradient(P, axis=0); b = (np.roll(P, -1, 1) - np.roll(P, 1, 1)) if dong else np.gradient(P, axis=1); N = np.cross(b, a); l = np.linalg.norm(N, axis=2, keepdims=True); N = N / np.maximum(l, 1e-12)
    for i in (0, n - 1):  # chụm đầu
        if l[i].max() < 1e-6: d = P[i, 0] - P[1 if i == 0 else n - 2].mean(0); N[i] = d / max(np.linalg.norm(d), 1e-9)
    G = {}
    for i in range(n - 1):
        for j in range(m if dong else m - 1):
            r = F_ma(i, j)
            if r is None: continue
            j2 = (j + 1) % m; q = i * m + j, i * m + j2, (i + 1) * m + j2, (i + 1) * m + j; G.setdefault((tuple(r[0]), r[1]), []).extend([(q[0], q[1], q[2]), (q[0], q[2], q[3])])
    p, k = P.reshape(-1, 3), N.reshape(-1, 3); return [luoi(p, k, F, c, m_) for (c, m_), F in G.items()]
def muot(K, t):
    """nội suy Catmull-Rom đơn điệu theo cột đầu"""
    K = np.array(K, 'f8'); x = K[:, 0]; Y = K[:, 1:]; d = np.diff(Y, axis=0) / np.diff(x)[:, None]; m = np.zeros_like(Y); m[1:-1] = np.where(d[:-1] * d[1:] > 0, 2 * d[:-1] * d[1:] / np.where(d[:-1] + d[1:] == 0, 1, d[:-1] + d[1:]), 0); m[0], m[-1] = d[0], d[-1]
    i = np.clip(np.searchsorted(x, t) - 1, 0, len(x) - 2); h = (x[i + 1] - x[i])[:, None]; u = ((t - x[i])[:, None]) / h; return (2 * u**3 - 3 * u**2 + 1) * Y[i] + (u**3 - 2 * u**2 + u) * h * m[i] + (-2 * u**3 + 3 * u**2) * Y[i + 1] + (u**3 - u**2) * h * m[i + 1]
def ong(D, r, n, c, ma, bit=True):
    """ống theo đường gấp khúc D (đã mượt), bán kính r (số hoặc dãy)"""
    D = np.array(D, 'f8'); r = np.broadcast_to(r, (len(D),)); T_ = np.gradient(D, axis=0); T_ /= np.linalg.norm(T_, axis=1, keepdims=True); up = np.array([0, 1, 0.]) if abs(T_[0, 1]) < .9 else np.array([1., 0, 0]); P = []; s = np.cross(T_[0], up); s /= np.linalg.norm(s)
    for d, t, R in zip(D, T_, r): s = s - t * (s @ t); s /= np.linalg.norm(s); w = np.cross(s, t); a = np.arange(n) / n * 2 * np.pi; P.append(d + R * (np.cos(a)[:, None] * s + np.sin(a)[:, None] * w))
    if bit: P = [np.repeat(D[:1], n, 0)] + P + [np.repeat(D[-1:], n, 0)]
    L = mat_luoi(np.array(P), lambda i, j: (c, ma)); g = L[0]
    nn = g['N']; ct = np.repeat(np.array(([D[0]] if bit else []) + list(D) + ([D[-1]] if bit else [])), n, 0); s_ = ((g['P'] - ct) * nn).sum(1).sum()
    if s_ < 0: g['N'] = -nn; g['F'] = g['F'][:, ::-1]
    return g
def cong(D, n):
    D = np.array(D, 'f8'); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(D, axis=0), axis=1))]; return muot(np.c_[s, D], np.linspace(0, s[-1], n))
def hop(a, b, c, ma, bo=.03):
    """hộp cạnh vát"""
    a, b = np.array(a, 'f8'), np.array(b, 'f8'); o = (a + b) / 2; h = (b - a) / 2; bo = min(bo, *(h * .9)); P, N, F = [], [], []
    for ax in range(3):
        for s in (1, -1):
            u, v = (ax + 1) % 3, (ax + 2) % 3; q = len(P)
            for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1)): p = np.zeros(3); p[ax] = s * h[ax]; p[u] = i * (h[u] - bo); p[v] = j * (h[v] - bo); P.append(o + p); e = np.zeros(3); e[ax] = s; e[u] = i * .35; e[v] = j * .35; N.append(e / np.linalg.norm(e))
            F += [(q, q + 1, q + 2), (q, q + 2, q + 3)] if s > 0 else [(q, q + 2, q + 1), (q, q + 3, q + 2)]
    P = np.array(P)
    def tim(ax, s, i, j): return (ax * 2 + (0 if s > 0 else 1)) * 4 + {(-1, -1): 0, (1, -1): 1, (1, 1): 2, (-1, 1): 3}[i, j]
    for ax in range(3):  # vát cạnh song song trục ax
        u, v = (ax + 1) % 3, (ax + 2) % 3
        for i in (1, -1):
            for j in (1, -1):
                A = [tim(u, i, j, t) for t in (-1, 1)]; B_ = [tim(v, j, t, i) for t in (-1, 1)]; f = [(A[0], A[1], B_[1]), (A[0], B_[1], B_[0])]; nn = np.cross(P[f[0][1]] - P[f[0][0]], P[f[0][2]] - P[f[0][0]]); F += f if nn @ (P[A[0]] + P[B_[0]] - 2 * o) > 0 else [t[::-1] for t in f]
    for i in (1, -1):
        for j in (1, -1):
            for k in (1, -1): t = (tim(0, i, j, k), tim(1, j, k, i), tim(2, k, i, j)); nn = np.cross(P[t[1]] - P[t[0]], P[t[2]] - P[t[0]]); F.append(t if nn @ (P[t[0]] - o) > 0 else t[::-1])
    return luoi(P, N, F, c, ma)
def canh(A, Bz, c, ma, nd, ns, day=.12):
    """cánh: A danh sách (vị trí mép trước, dây cung, độ dày) theo sải; Bz: hàm đổi (sải, dọc, dày) sang 3D"""
    A = np.array(A, 'f8'); t = np.linspace(0, 1, nd); x = (1 - np.cos(t * np.pi)) / 2; yt = 5 * day * (.2969 * np.sqrt(x) - .126 * x - .3516 * x**2 + .2843 * x**3 - .1036 * x**4); vx = np.r_[x, x[-2:0:-1]]; vy = np.r_[yt, -yt[-2:0:-1]]; s = np.linspace(A[0, 0], A[-1, 0], ns); Q = np.array([[np.interp(v, A[:, 0], A[:, k]) for k in (1, 2, 3)] for v in s]); P = [[Bz(v, q[0] - x_ * q[1], y_ * q[1] * q[2] / day) for x_, y_ in zip(vx, vy)] for v, q in zip(s, Q)]; P = [[np.mean(P[0], 0)] * len(vx)] + P + [[np.mean(P[-1], 0)] * len(vx)]; L = mat_luoi(np.array(P), lambda i, j: (c, ma) if not callable(c) else c(i, j, s)); o = np.array(P).reshape(-1, 3); q = o.reshape(len(P), -1, 3).mean(1)
    for g in L:
        if ((g['P'] - np.repeat(q, len(vx), 0)) * g['N']).sum() < 0: g['N'] = -g['N']; g['F'] = g['F'][:, ::-1]
    return L
TRANG, DEN_, XAM, BAC, DA = [.78, .78, .76], [.018, .019, .021], [.10, .105, .11], [.55, .56, .58], [.045, .032, .024]
# z, tâm y, nửa rộng, nửa cao trên, nửa cao dưới, độ vuông
TH = [(2.62, 1.02, .0, .0, .0, 2.0), (2.59, 1.02, .16, .13, .12, 2.0), (2.48, 1.04, .34, .30, .25, 2.05), (2.25, 1.08, .54, .52, .38, 2.15), (1.85, 1.14, .71, .74, .50, 2.3), (1.35, 1.18, .80, .88, .57, 2.5), (.7, 1.20, .84, .93, .60, 2.7), (0, 1.22, .84, .93, .62, 2.7), (-.6, 1.26, .82, .90, .63, 2.6), (-1.2, 1.36, .70, .80, .62, 2.4), (-1.8, 1.52, .50, .60, .52, 2.2), (-2.4, 1.68, .30, .38, .36, 2.05), (-3.0, 1.78, .20, .24, .23, 2.0), (-4.5, 1.88, .155, .17, .17, 2.0), (-6.3, 1.98, .115, .125, .125, 2.0), (-6.62, 2.0, .08, .09, .09, 2.0), (-6.68, 2.0, .0, .0, .0, 2.0)]
def bay(muc):
    kt = [1, .6, .36, .2][muc]; m = [64, 40, 24, 12][muc]; g8 = m // 8
    Z = np.unique(np.r_[np.linspace(2.62, 2.2, max(4, int(12 * kt))), np.linspace(2.2, .98, max(4, int(18 * kt))), [.98, .92, .86, .10, .04, -.02, -.80, -.86], np.linspace(.86, .10, max(3, int(9 * kt))), np.linspace(-.02, -.80, max(3, int(9 * kt))), np.linspace(-.86, -3, max(4, int(18 * kt))), np.linspace(-3, -6.68, max(4, int(14 * kt)))].round(4))[::-1]; S = muot(np.array(TH)[::-1], Z); a = np.arange(m) / m * 2 * np.pi; ca, sa = np.cos(a), np.sin(a); P = np.zeros((len(Z), m, 3))
    for i, (z, (yc, w, t, d, e)) in enumerate(zip(Z, S)): P[i] = np.c_[np.sign(ca) * np.abs(ca) ** (2 / e) * w, yc + np.sign(sa) * np.abs(sa) ** (2 / e) * np.where(sa > 0, t, d), np.full(m, z)]
    goc = lambda j: ((j + .5) / m * 360) % 360
    def vl(i, j):
        z = (Z[i] + Z[i + 1]) / 2; g = goc(j); gn = min(g, 180 - g) if g <= 180 else -min(g - 180, 360 - g); y = P[i, j, 1]  # gn: góc nâng, 0 ngang hông, 90 đỉnh
        if muc < 3:
            if 1.0 < z < 2.46 and gn > -8 and gn < 78 and not (z > 2.2 and gn < 18): return (DEN_, KINH) if not (84 < g < 96) else (TRANG, SON)
            if 1.35 < z < 2.25 and -58 < gn < -26 and muc < 3: return (DEN_, KINH)
            for z0, z1 in ((.10, .86), (-.80, -.02)):
                if z0 < z < z1 and 4 < gn < 56: return (DEN_, KINH)
            if muc < 2 and (.86 < z < .92 or .04 < z < .10 or -.02 < z < .04 or -.86 < z < -.80) and -46 < gn < 60 and abs(z - .89) < .04: return (XAM, MO)
        if -20 < gn < -9 and z < 2.1: return (TRANG, BONG)
        if gn < -44 and z > -2.2: return (XAM, BONG)
        return ((1, 1, 1), SON)
    L = mat_luoi(P, vl); n1, n2 = [(12, 28), (8, 18), (6, 10), (4, 6)][muc]
    # nắp máy trên lưng
    K = [(.72, 2.02, .0, .0), (.66, 2.03, .22, .10), (.35, 2.08, .40, .24), (-.2, 2.10, .47, .34), (-.9, 2.08, .45, .34), (-1.5, 2.02, .36, .26), (-2.0, 1.96, .22, .14), (-2.15, 1.94, .0, .0)]; zz = np.linspace(.72, -2.15, max(6, int(24 * kt)))[::-1]; s = muot(np.array(K)[::-1], zz); mm = max(8, m // 2); a = np.arange(mm) / mm * 2 * np.pi; Q = np.array([np.c_[np.sign(np.cos(a)) * np.abs(np.cos(a)) ** .8 * w, y + np.sign(np.sin(a)) * np.abs(np.sin(a)) ** .85 * h, np.full(mm, z)] for z, (y, w, h) in zip(zz, s)]); L += mat_luoi(Q, lambda i, j: (DEN_, MO) if muc < 2 and .30 < zz[i] < .62 and 20 < goc(j * m / mm) < 160 else ((1, 1, 1), SON))
    # cột cánh quạt, cổ xả, đuôi
    L.append(ong([[0, 2.3, -.35], [0, 2.52, -.35], [0, 2.78, -.35]], [.16, .075, .06], n1, BAC, KIM)); 
    if muc < 3:
        for s in (1, -1): L.append(ong(cong([[s * .26, 2.18, -1.35], [s * .34, 2.22, -1.75], [s * .46, 2.24, -2.02]], 7), .10, n1, [.16, .13, .11], KIM, False)); L.append(ong(cong([[s * .26, 2.18, -1.35], [s * .34, 2.22, -1.75], [s * .455, 2.24, -2.01]], 7), .088, n1, [.01, .01, .01], MO, False))
    L += canh([(-.75, .1, .52, .10), (0, .22, .78, .11), (1.35, -.62, .48, .10)], lambda v, x, d: [d, 2.02 + v, -6.15 + x], ((1, 1, 1)), SON, max(4, n1), max(3, n1), .1) if 0 else canh([(-.72, .02, .46, .10), (0, .36, .86, .11), (1.32, -.50, .46, .10)], lambda v, x, d: [d, 2.0 + v, -5.95 + x], lambda i, j, s_: ((TRANG, BONG) if i > len(s_) * .82 else ((1, 1, 1), SON)), 0, max(4, n1), max(4, n1 + 2), .1)
    for s in (1, -1): L += canh([(.05, .15, .52, .12), (1.18, .02, .36, .11)], lambda v, x, d, s=s: [s * v, 1.94 + d, -5.0 + x], (1, 1, 1), SON, max(4, n1), 4, .12); L += canh([(-.28, .10, .40, .10), (.34, -.02, .32, .10)], lambda v, x, d, s=s: [s * 1.18 + d, 1.94 + v, -5.0 + x], TRANG, BONG, max(3, n1 // 2), 3, .1)
    L.append(ong(cong([[0, 1.34, -6.1], [0, 1.05, -6.4], [0, 1.02, -6.75]], 6), .022, max(4, n1 // 2), BAC, KIM)); L.append(ong([[.05, 2.42, -6.42], [.16, 2.42, -6.42], [.26, 2.42, -6.42]], [.07, .055, .04], n1, BAC, KIM))
    # càng đáp
    for s in (1, -1):
        L.append(ong(cong([[s * 1.06, .34, 1.98], [s * 1.06, .13, 1.80], [s * 1.06, .05, 1.45], [s * 1.06, .05, .3], [s * 1.06, .05, -.9], [s * 1.06, .06, -1.30]], n2), .045, max(5, n1 // 2 + 2), XAM, KIM))
        for z in (.95, -.72): L.append(ong(cong([[s * 1.06, .07, z], [s * .98, .30, z], [s * .74, .58, z], [s * .3, .70, z], [0, .70, z]], max(4, n1)), .038, max(5, n1 // 2 + 2), XAM, KIM))
        if muc < 2: L.append(ong(cong([[s * 1.0, .32, .62], [s * 1.02, .31, .1], [s * 1.0, .32, -.5]], 6), .028, 7, XAM, MO))
    if muc < 3:  # khoang trong: sàn, ghế, bảng đồng hồ, cần lái
        L.append(hop([-.70, .66, -.80], [.70, .72, 1.75], XAM, MO)); L.append(hop([-.74, .72, -.90], [.74, 1.95, -.82], XAM, MO))
        for s in (.38, -.38):
            for z in (.42, -.62): L.append(hop([s - .25, .84, z - .24], [s + .25, .98, z + .26], DA, MO, .05)); L.append(hop([s - .24, .96, z - .32], [s + .24, 1.62, z - .20], DA, MO, .05)); L.append(hop([s - .12, 1.64, z - .31], [s + .12, 1.82, z - .22], DA, MO, .04)); L.append(hop([s - .2, .72, z - .2], [s + .2, .85, z + .2], DEN_, MO))
        L.append(hop([-.52, 1.02, 1.42], [.52, 1.30, 1.62], DEN_, MO, .06)); L.append(hop([-.13, .72, .9], [.13, 1.06, 1.62], DEN_, MO, .04))
        if muc < 2:
            for x in (-.38, -.22, .22, .38, 0): L.append(ong([[x, 1.16, 1.43], [x, 1.16, 1.415]], .062, 14, [.35, .6, .55], DENM))
            for s in (.38, -.38): L.append(ong(cong([[s, .74, .98], [s, .98, .92], [s, 1.12, .84]], 6), .016, 7, DEN_, MO))
    if muc < 2:  # tay nắm, đèn, ăng ten, khe gió
        for s in (1, -1): L.append(hop([s * .845 - .015, 1.20, .16], [s * .845 + .015, 1.235, .32], BAC, KIM, .008)); L.append(hop([s * .835 - .015, 1.20, -.74], [s * .835 + .015, 1.235, -.58], BAC, KIM, .008)); L.append(ong([[s * 1.17, 1.94, -4.72], [s * 1.215, 1.94, -4.72]], .03, 8, [1, .02, .01] if s > 0 else [.02, 1, .1], DENM))
        L.append(ong([[0, .56, 1.45], [0, .50, 1.52], [0, .47, 1.60]], [.10, .10, .09], 14, [1, 1, 1], DEN)); L.append(ong([[0, 2.36, -1.1], [0, 2.75, -1.35]], .008, 5, DEN_, MO)); L.append(ong([[0, 3.33, -6.52], [0, 3.38, -6.54]], .03, 8, [1, .02, .01], DENM))
    return ghep(L)
def quay(muc):
    n = [16, 10, 6, 4][muc]; L = []; vang = [.75, .42, .02]
    for k in range(4):
        a = k * np.pi / 2; c, s = np.cos(a), np.sin(a); f = lambda v, x, d, c=c, s=s: [c * v + s * x, d - .0022 * v * v + v * .012, -s * v + c * x]; L += canh([(.32, .05, .11, .3), (.6, .10, .28, .12), (4.85, .10, .28, .10), (5.0, .05, .22, .09)], f, lambda i, j, s_: ((vang, BONG) if i > 0 and s_[min(i, len(s_)) - 1] > 4.55 else (DEN_, MO)), 0, max(4, n // 2 + 2), [24, 16, 10, 7][muc], .11)
        if muc < 3: L.append(ong([[0, 0, 0], [c * .45, .005, -s * .45]], .045, max(5, n // 2), BAC, KIM))
    L.append(ong([[0, -.10, 0], [0, -.05, 0], [0, .06, 0], [0, .10, 0]], [.06, .15, .13, .05], max(6, n), BAC, KIM)); return ghep(L)
def duoi(muc):
    n = [12, 8, 6, 4][muc]; L = []
    for k in range(2): s = 1 - 2 * k; L += canh([(.05, .05, .09, .3), (.16, .08, .17, .12), (.92, .08, .17, .10)], lambda v, x, d, s=s: [d, s * v, s * x], lambda i, j, s_: ((TRANG, BONG) if i > 0 and .62 < s_[min(i, len(s_)) - 1] < .8 else (DEN_, MO)), 0, max(4, n // 2 + 2), max(6, n), .11)
    L.append(ong([[-.05, 0, 0], [.05, 0, 0]], .05, max(6, n), BAC, KIM)); return ghep(L)
if __name__ == '__main__':
    Zf = {0: ([1, 1, 1], SON), 1: (XAM, MO), 2: (BAC, KIM), 3: ([.02, .025, .03], KINH), 4: ([.55, .48, .40], MO), 5: ([.16, .065, .018], BONG), 6: ([.62, .60, .56], BONG), 7: ([.8, .8, .76], BONG), 8: (TRANG, BONG), 9: ([.5, .5, .5], MO), 10: ([.42, .30, .19], MO), 11: ([.6, .6, .58], BONG), 12: (BAC, KIM)}
    thuyen('cano', 'zefiro_6.5.glb', 7.6, .46, lambda t, m: Zf[m], (22000, 6000, 1600, 420), lambda r: r[1] in (0, 1) and 'nurbsToPoly151' in r[0])
    Sb = {0: (TRANG, BONG), 1: (DEN_, MO), 2: (BAC, KIM)}; thuyen('cau', 'smolbot.glb', 6.7, .30, lambda t, m: Sb[m], (11028, 4000, 1200, 380), lambda r: r[0] == 'Object_4')
    M = [bay(i) for i in range(4)]; them('tt', 'bay', [('than', (0, 0, 0), M), ('qc', (0, 2.80, -.35), [quay(i) for i in range(4)]), ('qd', (.24, 2.42, -6.42), [duoi(i) for i in range(4)])])
    j = json.dumps(dict(asset=dict(version='2.0', copyright='ZEFIRO - angelo raffaele catalano; Boat - Firdaus Sahak (Sketchfab, CC BY 4.0), da chinh sua. Truc thang: Pho Bien'), buffers=[dict(byteLength=len(X.buf))], bufferViews=X.BV, extras=dict(xe=XE)), separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    while len(X.buf) % 4: X.buf.append(0)
    open(RA, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(X.buf)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(X.buf), 0x004E4942) + bytes(X.buf)); print(RA, len(X.buf) // 1024, 'KB')
