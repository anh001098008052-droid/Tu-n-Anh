"""CÁC PHẦN RỜI của Thanh Long: màng cánh, xương ngón, gai, móng, răng, mắt, mí, râu, bờm, vây đuôi, yên cương.
Mỗi phần: (vật liệu, đỉnh, mặt, uv, màu đỉnh, trọng số {xương: w}). Làm một bên rồi lật sang bên kia."""
import numpy as np
from truong import *
from tac import K, YC, DAI_NGON, G0
F = np.float32; C = lambda s: np.array([int(s[i:i + 2], 16) / 255 for i in (1, 3, 5)]) ** 2.2; ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)); L3 = lambda a, b, t: np.asarray(a) + (np.asarray(b) - np.asarray(a)) * t
rg = np.random.default_rng(11)
def giam(v, f, so):
    import bpy; m = bpy.data.meshes.new('m'); m.from_pydata(v.tolist(), [], f.tolist()); o = bpy.data.objects.new('o', m); bpy.context.scene.collection.objects.link(o); q = o.modifiers.new('d', 'DECIMATE'); q.ratio = so / len(f); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); return np.array([x.co[:] for x in e.vertices]), np.array([x.vertices[:] for x in e.loop_triangles])
IT = 1  # 1: chi tiết đủ, 0: bản nhẹ
def dem(a, b): return a if IT else b
PH = []  # (vl, v, f, uv, mau, ham trong so hoac mang)
def them(vl, v, f, uv=None, mau=None, xg=None, lat=True, n=None):
    v = np.asarray(v, float); f = np.asarray(f, int); uv = np.zeros((len(v), 2)) if uv is None else np.asarray(uv, float); mau = np.ones((len(v), 3)) if mau is None else np.broadcast_to(np.asarray(mau, float), (len(v), 3)).copy(); PH.append([vl, v, f, uv, mau, xg, n])
    if lat: g = (lambda x: (lambda p: doi(x(p * [-1, 1, 1]))))(xg) if callable(xg) else doi(xg); PH.append([vl, v * [-1, 1, 1], f[:, ::-1], uv, mau, g, None if n is None else n * [-1, 1, 1]])
def doi(w): return {(k[:-1] + 'P' if k.endswith('T') and k[-2] == '_' else k): x for k, x in w.items()} if w else w
def luoi_o(nu, nv, kin=False):
    i, j = np.meshgrid(np.arange(nu), np.arange(nv)); a = (j * (nu + 1) + i).ravel(); return np.vstack([np.c_[a, a + 1, a + nu + 1], np.c_[a + 1, a + nu + 2, a + nu + 1]])
def ong_(P, R, k=8, det=1., huong=(0, 1, 0)):
    """ống theo đường P, bán kính R; trả đỉnh, mặt, tham số dọc"""
    P = np.asarray(P, float); n = len(P); t = np.gradient(P, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); u = np.cross(np.asarray(huong, float), t); u /= np.linalg.norm(u, axis=1, keepdims=True) + 1e-9; w = np.cross(t, u); a = np.linspace(0, 2 * np.pi, k + 1); R = np.asarray(R, float)[:, None, None]
    v = P[:, None] + R * (np.cos(a)[None, :, None] * u[:, None] + det * np.sin(a)[None, :, None] * w[:, None]); return v.reshape(-1, 3), luoi_o(k, n - 1), np.repeat(np.linspace(0, 1, n), k + 1)
def nhon(p, d, l, r, cong_=0., up=(0, 1, 0), n=6, k=7, det=1., mu=.9):
    """gai, móng, răng: chóp cong từ p theo hướng d, dài l, gốc r, cong về phía up"""
    p, d, up = (np.asarray(x, float) for x in (p, d, up)); d = d / np.linalg.norm(d); t = np.linspace(0, 1, n); P = p + np.outer(t * l, d) + np.outer(t ** 2 * l * cong_, up); return ong_(P, r * np.maximum(.03, (1 - t ** 1.25) ** mu), k, det, up if abs(np.dot(up, d)) < .95 else (1, 0, 0))
class The:
    """bề mặt thân đã tạc, để đặt gai, chăn, đai"""
    def __init__(s, d): Z = np.load(f'{d}/than.npz'); s.D = Z['D'].astype(F); s.lo = Z['lo']; s.h = float(Z['h'])
    def tai(s, p): return map_coordinates(s.D, ((np.c_[np.abs(p[:, 0]), p[:, 1:]] - s.lo) / s.h).T, order=1, mode='nearest')
    def xa(s, z, phi, r1=1.5):
        """khoảng cách từ trục thân tới da theo góc phi (0 là sống lưng)"""
        z, phi = np.broadcast_arrays(np.asarray(z, float), np.asarray(phi, float)); sh = z.shape; z, phi = z.ravel(), phi.ravel(); y0 = noi(z, YC); r = np.linspace(.02, r1, 160); p = np.stack([np.outer(np.sin(phi), r), y0[:, None] + np.outer(np.cos(phi), r), np.repeat(z[:, None], 160, 1)], -1); d = s.tai(p.reshape(-1, 3)).reshape(len(z), -1); i = np.argmax(d > 0, 1); return r[i].reshape(sh)
# ---- trọng số dọc sống: nội suy giữa các đốt ----
DOT = [('duoi12', -10.4), ('duoi11', -9.7), ('duoi10', -9.0), ('duoi9', -8.3), ('duoi8', -7.6), ('duoi7', -6.9), ('duoi6', -6.2), ('duoi5', -5.5), ('duoi4', -4.8), ('duoi3', -4.1), ('duoi2', -3.4), ('duoi1', -2.7), ('hong', -1.7), ('lung1', -.75), ('lung2', .15), ('nguc', 1.05), ('co1', 1.75), ('co2', 2.15), ('co3', 2.55), ('co4', 2.95), ('co5', 3.35), ('co6', 3.75), ('co7', 4.10), ('dau', 4.55)]
def song(z):
    z = np.asarray(z, float); Z = np.array([d[1] for d in DOT]); i = np.clip(np.searchsorted(Z, z) - 1, 0, len(Z) - 2); t = np.clip((z - Z[i]) / (Z[i + 1] - Z[i]), 0, 1); t = t * t * (3 - 2 * t); W = {}
    for q in np.unique(i): m = i == q; W.setdefault(DOT[q][0], np.zeros(len(z)))[m] += 1 - t[m]; W.setdefault(DOT[q + 1][0], np.zeros(len(z)))[m] += t[m]
    return W
theo_song = lambda p: song(p[:, 2]); cung = lambda ten: (lambda p: {ten: np.ones(len(p))})

def mau_doc(t, *M):
    t = np.asarray(t)[:, None]; M = [C(m) if isinstance(m, str) else m for m in M]; k = t * (len(M) - 1); i = np.clip(k.astype(int), 0, len(M) - 2); A = np.array(M); return A[i[:, 0]] + (A[i[:, 0] + 1] - A[i[:, 0]]) * (k - i)
def gai_lung(B):
    z = 4.05; i = 0
    while z > -9.9:
        to = np.interp(z, [-10, -7, -4, -2, -1, 1, 2, 3.4, 4.1], [.07, .15, .30, .44, .46, .42, .38, .27, .17]); b = to * .92
        if not -.95 < z < 1.02:
            y = noi(np.array([z]), YC)[0] + B.xa(z, 0.)[()] - .05; n, k = dem(8, 4), dem(8, 6); t = np.linspace(0, 1, n); a = np.linspace(0, 2 * np.pi, k + 1); ch = b * .56 * np.maximum(.02, (1 - t ** 1.7)) * (1 + .18 * np.sin(t * 7)); d = b * .10 * np.maximum(.03, 1 - t) ; P = np.stack([np.zeros(n), y + to * 1.12 * t, z - to * (.15 * t + .95 * t ** 2.1)], 1); v = P[:, None] + np.stack([d[:, None] * np.sin(a), ch[:, None] * np.cos(a) * .25, ch[:, None] * np.cos(a)], -1); them('nga', v.reshape(-1, 3), luoi_o(k, n - 1), None, mau_doc(np.repeat(t, k + 1), '#0a3d74', '#1e8d9a', '#d8c98c', '#fff3cf'), theo_song, False)
            if -8 < z < 3.6:  # hai hàng gai nhỏ kèm hai bên
                for phi, q in ((.42, .46), (.80, .30)):
                    r = float(B.xa(z - b * .3, phi)); yc = noi(np.array([z]), YC)[0]
                    if r > 1.1: continue
                    N = np.array([np.sin(phi), np.cos(phi), 0]); v, f, tt = nhon([np.sin(phi) * (r - .02), yc + np.cos(phi) * (r - .02), z - b * .3], N * .75 + [0, 0, -.75], to * q * 1.1, to * q * .30, .25, N, dem(5, 3), dem(6, 4), .55); them('nga', v, f, None, mau_doc(tt, '#0d5f86', '#58b7ad', '#fff0c4'), theo_song)
        z -= b * .80 + .03; i += 1
def mong_rang():
    for ten, goc, s in (('T', 'banT', 1.), ('S', 'banS', 1.12)):
        d = np.array(K[goc])
        for gx, l in [(-.50, .46), (-.15, .55), (.20, .54), (.56, .45)]:
            u = np.array([np.sin(gx), 0, np.cos(gx)]); p = d + u * l * .98 + [0, -.045, .05]; v, f, t = nhon(p, u * .95 + [0, .10, 0], .30 * s, .064 * s, -.42, (0, 1, 0), dem(8, 4), dem(8, 5), 1.15); them('nga', v, f, None, mau_doc(t, '#3a2a18', '#a87a30', '#f4e2b0', '#fffbe8'), cung(f'ngon{ten}_T'))
        u = np.array([-.55, 0, -.8]); v, f, t = nhon(d + u * .28 + [0, -.03, 0], u + [0, -.1, 0], .19 * s, .045 * s, -.4, (0, 1, 0), dem(6, 4), dem(7, 5)); them('nga', v, f, None, mau_doc(t, '#3a2a18', '#c9a050', '#fff3cf'), cung(f'ban{ten}_T'))
    mt = np.array([(.03, -.055, 1.545), (.10, -.055, 1.515), (.165, -.07, 1.41), (.188, -.095, 1.25), (.18, -.11, 1.05), (.205, -.105, .85), (.25, -.125, .65), (.285, -.14, .5)]) + G0; Q = cong(mt, 60)
    for i, q in enumerate(np.linspace(.02, .97, 13)):
        l = [.055, .075, .19, .08, .105, .12, .09, .10, .085, .08, .07, .06, .05][i]; p = Q[int(q * 59)]; v, f, t = nhon(p + [-.004, .022, 0], [.05, -1, -.04], l, .012 + l * .115, .16, (0, 0, -1), dem(6, 3), dem(7, 4)); them('nga', v, f, None, mau_doc(t, '#b8864a', '#f7eccb', '#fffdf2'), cung('dau'))
    md = np.array([(.03, -.075, 1.505), (.085, -.075, 1.47), (.145, -.085, 1.36), (.162, -.11, 1.2), (.155, -.12, 1.02), (.185, -.115, .82), (.228, -.13, .62)]) + G0; Q = cong(md, 60)
    for i, q in enumerate(np.linspace(.03, .95, 11)):
        l = [.05, .15, .06, .08, .09, .075, .08, .07, .06, .055, .05][i]; p = Q[int(q * 59)]; v, f, t = nhon(p + [-.006, -.018, 0], [.06, 1, -.02], l, .011 + l * .115, .14, (0, 0, -1), dem(6, 3), dem(7, 4)); them('nga', v, f, None, mau_doc(t, '#b8864a', '#f7eccb', '#fffdf2'), cung('ham'))
def mat():
    c = G0 + [.272, .172, .600]; h = np.array([.80, .06, .60]); h /= np.linalg.norm(h); u = np.cross([0, 1, 0], h); u /= np.linalg.norm(u); w = np.cross(h, u); nu, nv = dem(20, 10), dem(10, 5); a = np.linspace(0, 2 * np.pi, nu + 1); b = np.linspace(0, np.pi * .62, nv + 1); A, B_ = np.meshgrid(a, b); r = .096
    d = np.sin(B_)[..., None] * (np.cos(A)[..., None] * u + np.sin(A)[..., None] * w) + np.cos(B_)[..., None] * h; uv = np.stack([.5 + .5 * np.sin(B_).clip(0, 1) * np.cos(A), .5 - .5 * np.sin(B_).clip(0, 1) * np.sin(A)], -1); them('mat', (c + d * r).reshape(-1, 3), luoi_o(nu, nv), uv.reshape(-1, 2), None, cung('dau'), n=d.reshape(-1, 3))
    # mí trên: nửa vỏ cầu, bình thường nấp dưới gờ mày, quay xuống khi chớp
    a = np.linspace(-1.75, 1.75, dem(15, 9)); b = np.linspace(-.15, 1.35, dem(9, 5)); A, B_ = np.meshgrid(a, b); q = np.cos(B_)[..., None] * (np.cos(A)[..., None] * h + np.sin(A)[..., None] * u) + np.sin(B_)[..., None] * w; ax = u; g = 1.08; M = lambda x: x * np.cos(g) + np.cross(-ax, x) * np.sin(g) + (x @ ax)[..., None] * ax * (1 - np.cos(g)); q = M(q)
    f = luoi_o(len(a) - 1, len(b) - 1); them('nga', (c + q * r * 1.05).reshape(-1, 3), f, None, mau_doc(np.repeat(np.linspace(0, 1, len(b)), len(a)), '#e0b050', '#0c4a80', '#0a2a60'), cung('mi_T'), n=q.reshape(-1, 3))
def canh_xuong(): return tuple(np.array(K[k]) for k in ('vaiC', 'khuyuC', 'coC'))
def thanh_canh():
    """tám thanh căng màng: bốn ngón, ba nan từ cánh tay, mép thân. Mỗi thanh: điểm theo t và xương theo t"""
    S, E, W = canh_xuong(); T = []
    for i, (L, an) in enumerate(DAI_NGON):
        u = np.array([np.cos(an), 0, np.sin(an)]); T.append((lambda t, u=u, L=L, i=i: W + np.outer(t * L, u) + np.outer(.30 * np.sin(np.pi * t * .8) - .22 * t ** 2, [0, 1, 0]) + np.outer(-.28 * np.sin(np.pi * t) * (.4 + i * .25), [0, 0, 1]), [(f'n{i + 1}a_T', 0), (f'n{i + 1}b_T', .36), (f'n{i + 1}c_T', .70)]))
    for i, (p, d) in enumerate([(L3(E, W, .46), (.42, -.12, -3.55)), (E + [.02, 0, -.08], (.12, -.14, -3.15)), (L3(S, E, .52), (.05, -.12, -2.95))]): T.append((lambda t, p=p, d=np.array(d): p + np.outer(t, d) + np.outer(.20 * np.sin(np.pi * t), [0, 1, 0]), [(f'nan{i + 1}a_T', 0), (f'nan{i + 1}b_T', .5)]))
    T.append((lambda t: L3(np.array([[.56, .42, .30]]), np.array([[.56, .12, -2.75]]), t[:, None]), None)); return T
def w_thanh(X, t, p):
    if X is None: return song(p[:, 2])
    W = {}; q = [x[1] for x in X] + [9]
    for i, (k, a) in enumerate(X): W[k] = ss(a - .10, a + .10, t) * (1 - ss(q[i + 1] - .10, q[i + 1] + .10, t)) if i else 1 - ss(q[1] - .10, q[1] + .10, t)
    return W
def canh():
    T = thanh_canh(); nu, nv = dem(10, 5), dem(14, 7); LOM = [.16, .16, .17, .22, .16, .15, .10]
    for q in range(7):
        v = np.linspace(0, 1, nv + 1); u = np.linspace(0, 1, nu + 1); U, V = np.meshgrid(u, v); m = np.sin(U * np.pi); vv = (V * (1 - LOM[q] * m ** 1.3)).ravel(); A, B = T[q][0](vv), T[q + 1][0](vv); uf = U.ravel(); P = A + (B - A) * uf[:, None]; P[:, 1] -= m.ravel() * vv * .16; wa, wb = w_thanh(T[q][1], vv, A), w_thanh(T[q + 1][1], vv, B); W = {k: x * (1 - uf) for k, x in wa.items()}
        for k, x in wb.items(): W[k] = W.get(k, 0) + x * uf
        them('mang', P, luoi_o(nu, nv), np.c_[(q + uf) / 7, vv * .74], None, W)
    # màng trước khuỷu
    S, E, W0 = canh_xuong(); a = S + [-.12, .02, .28]; t = np.linspace(0, 1, dem(17, 9)); s = np.linspace(0, 1, dem(5, 3)); Tt, Ss = np.meshgrid(t, s); mep = lambda t: a + np.outer(t, W0 - a) + np.outer(-.30 * np.sin(np.pi * t), [0, 0, 1]) + np.outer(.05 * np.sin(np.pi * t), [0, 1, 0]); tay = lambda t: np.where(t[:, None] < .5, S + np.outer(t * 2, E - S), E + np.outer(t * 2 - 1, W0 - E)); tf, sf = Tt.ravel(), Ss.ravel(); P = mep(tf) + (tay(tf) - mep(tf)) * sf[:, None]; w1 = ss(.42, .58, tf); w0 = 1 - ss(.0, .12, tf); them('mang', P, luoi_o(len(t) - 1, len(s) - 1), np.c_[tf, .02 + sf * .10], None, {'nguc': w0, 'canhA_T': (1 - w0) * (1 - w1), 'canhB_T': (1 - w0) * w1})
    R = [(.085, .013), (.080, .012), (.074, .012), (.066, .011), (.060, .010), (.058, .010), (.050, .010)]
    for i in range(7):
        t = np.linspace(0, 1.035, dem(26, 11)); p = T[i][0](t); k = R[i]; khop = [.36, .70] if i < 4 else [.5]; r = k[0] + (k[1] - k[0]) * t ** .8
        for j in khop: r = r * (1 + .42 * np.exp(-((t - j) / .028) ** 2))
        r[-1] = .002; v, f, tt = ong_(p, r, dem(8, 5)); W = w_thanh(T[i][1], tt * 1.035, v); them('nga', v, f, None, mau_doc(tt, '#0e5f8a', '#1f7f96', '#8a6a3c', '#e9d9a8'), W)
    # vuốt ở cổ cánh và khuỷu, hàng gai mép trước
    for p, d, l, r, x, cg in [(W0 + [-.02, .10, .10], (-.25, .8, .7), .62, .080, 'canhB_T', -.35), (E + [0, .13, .10], (.1, .8, .35), .40, .066, 'canhA_T', -.3)]: v, f, t = nhon(p, d, l, r, cg, (0, .3, 1), dem(9, 5), dem(8, 5)); them('nga', v, f, None, mau_doc(t, '#6a4a20', '#d9a840', '#fff3cf'), cung(x))
    for i in range(dem(15, 8)):
        t = (i + .6) / dem(15, 8); p = S + (E - S) * (t * 2) if t < .5 else E + (W0 - E) * (t * 2 - 1); k = 1 - t * .5
        if t < .12: continue
        v, f, tt = nhon(p + [0, .10 * k + .035, .06], (.35, .85, -.35), .22 * k, .055 * k, .2, (1, 0, -.6), dem(5, 3), dem(6, 4), .5); them('nga', v, f, None, mau_doc(tt, '#0d5f86', '#7fc4b4', '#fff0c4'), cung('canhA_T' if t < .5 else 'canhB_T'))
def rau_bom(B):
    P = cong(np.array([(.175, .06, 1.47), (.42, .10, 1.62), (.80, .22, 1.40), (1.02, .30, .85), (1.10, .18, .20), (1.24, .16, -.35)]) + G0, dem(30, 13)); t = np.linspace(0, 1, len(P)); v, f, tt = ong_(P, .030 * (1 - t) ** .7 + .003, dem(6, 4)); W = {}
    for i in range(4): a, b = i / 4, (i + 1) / 4; W[f'rau{i + 1}_T'] = (ss(a - .06, a + .06, tt) if i else 1) * (1 - ss(b - .06, b + .06, tt) if i < 3 else 1)
    them('nga', v, f, None, mau_doc(tt, '#0e6f8a', '#d9a840', '#fff3cf'), W)
    for x, z in ((.10, 1.40), (.13, 1.22), (.155, 1.04)): P = cong(np.array([(x, -.20, z), (x + .04, -.33, z - .02), (x + .05, -.46, z - .12), (x + .10, -.55, z - .27)]) + G0, dem(9, 5)); t = np.linspace(0, 1, len(P)); v, f, tt = ong_(P, .016 * (1 - t) + .002, 5); them('nga', v, f, None, mau_doc(tt, '#1f8f8a', '#fff3cf'), cung('ham'))
    def lon(g, h, l, w, rot, xg, m=('#f4f1e4', '#d7ecdf', '#6fc7bb'), n=dem(8, 4), cv=(0, -.25, 0), nghieng=0.):
        g, h = np.asarray(g, float), np.asarray(h, float); h = h / np.linalg.norm(h); t = np.linspace(0, 1, n + 1); q = rg.random() * 6; P = g + np.outer(t * l, h) + np.outer(t ** 2 * l, cv) + np.outer(np.sin(t * 5 + q) * .05 * l * t, np.cross(h, [0, 1, 0])); r = np.asarray(rot, float); r = r - h * (r @ h); r /= np.linalg.norm(r); ww = w * (.55 + .9 * np.sin(np.clip(t * 1.15 + .12, 0, 1) * np.pi) ** .8) * (1 - t ** 4 * .8); v = np.stack([P - r * ww[:, None], P + np.cross(h, r) * ww[:, None] * .35, P + r * ww[:, None]], 1).reshape(-1, 3); k = rg.integers(4); u = np.tile([k / 4 + .01, k / 4 + .125, k / 4 + .24], n + 1); f = luoi_o(2, n); them('long', v, f, np.c_[u, np.repeat(t, 3)], mau_doc(np.repeat(t, 3), *m) * (.82 + .3 * rg.random()), xg)
    N = dem(26, 12)
    for i in range(N):  # bờm dọc gáy tới vai
        z = 4.75 - i / N * 3.1
        for phi, l0, w, o in ((.10, .95, .105, .75), (.38, 1.10, .115, .40), (.72, .95, .105, .12)):
            zz = z + rg.uniform(-.05, .05); r = float(B.xa(min(zz, 3.95), phi)) - .03; y = noi(np.array([zz]), YC)[0]; nn = np.array([np.sin(phi), np.cos(phi), 0]); k = 1.05 - .35 * i / N; l = l0 * k * rg.uniform(.75, 1.2); lon(np.array([0, y, zz]) + nn * r, nn * (o * rg.uniform(.7, 1.2)) + [0, .05, -1], l, w, (np.cos(phi), -np.sin(phi), .15), theo_song)
    for i in range(dem(22, 10)):  # bờm má, sau hàm
        a = rg.uniform(-1.0, 1.25); g = G0 + [.315 * np.cos(a) + .02, .02 + .30 * np.sin(a), rg.uniform(-.22, .10)]; lon(g, (.55 * np.cos(a) + .12, .42 * np.sin(a) + .02, -1), rg.uniform(.75, 1.35), .105, (-np.sin(a), np.cos(a), .1), cung('dau'))
    for i in range(dem(8, 4)): a = i / 7 - .5; lon(G0 + [.10 + abs(a) * .05, -.22 - .02 * i / 7, 1.36 - i * .10], (.10, -.55, -.65), .55 * rg.uniform(.8, 1.15), .07, (1, 0, .1), cung('ham'), cv=(0, .12, -.2))  # râu cằm
    for goc, x, l in (('khuyuT', 'tayT_T', .62), ('gotS', 'cangS_T', .66)):  # lông khuỷu và gót
        for i in range(dem(7, 4)): lon(np.array(K[goc]) + [rg.uniform(-.07, .10), rg.uniform(-.10, .16), -.09], (rg.uniform(-.1, .35), rg.uniform(.0, .55), -1), l * rg.uniform(.7, 1.2), .085, (.3, 1, 0), cung(x), cv=(0, .18, 0))
    for i in range(dem(16, 8)): a = i / 16 * 2 * np.pi; z = -8.6 - rg.random() * 1.2; lon([abs(np.cos(a)) * .09, noi(np.array([z]), YC)[0] + np.sin(a) * .09, z], (abs(np.cos(a)) * .55, np.sin(a) * .55, -1), rg.uniform(.7, 1.2), .10, (-np.sin(a), abs(np.cos(a)), .1), theo_song, cv=(0, .0, 0))
def vay_duoi():
    """vây đuôi hình quạt lửa: hai lớp, mép gợn sóng, gân tỏa"""
    for lop, (z0, dai, rong, y0, nu, nv) in enumerate([(-8.3, 3.7, 1.25, .02, dem(40, 18), dem(18, 8)), (-8.0, 2.5, .80, .07, dem(28, 12), dem(12, 6))]):
        s = np.linspace(-1, 1, nu + 1); t = np.linspace(0, 1, nv + 1); Sg, Tg = np.meshgrid(s, t); w = rong * np.sin(np.pi * np.minimum(1, .06 + Tg * .72)) ** .85; l = dai * (1 - .24 * np.abs(Sg) ** 1.6 + .10 * np.cos(Sg * 6 * np.pi) * Tg + .045 * np.sin(Sg * 23 + lop)); x = Sg * w * (1 + .10 * np.sin(Tg * 13 + 1) * np.abs(Sg)); y = y0 + np.abs(Sg) ** 1.5 * w * .34 + np.sin(Sg * 9 + Tg * 5) * .075 * Tg + np.cos(Sg * 6 * np.pi) * .035 * Tg; z = z0 - Tg * l; P = np.stack([x, y, z], -1).reshape(-1, 3); them('mang', P, luoi_o(nu, nv), np.c_[(.01 + (Sg.ravel() * .5 + .5) * .56), .775 + Tg.ravel() * .215], None, theo_song, False)
def yen(B, thu):
    """yên riêng cho người cưỡi: chăn gấm viền vàng, ghế da, đai bụng, bàn đạp"""
    z = np.linspace(-.80, .74, dem(17, 9)); p = np.linspace(-1.0, 1.0, dem(25, 13)); Pg, Zg = np.meshgrid(p, z); r = B.xa(Zg, np.abs(Pg)); from scipy.ndimage import gaussian_filter; r = gaussian_filter(r, .9) + .034; yc = noi(Zg.ravel(), YC).reshape(Zg.shape); P = np.stack([np.sin(Pg) * r, yc + np.cos(Pg) * r, Zg], -1).reshape(-1, 3); them('mang', P, luoi_o(len(p) - 1, len(z) - 1)[:, ::-1], np.c_[.60 + (Pg.ravel() * .5 + .5) * .39, .775 + (Zg.ravel() + .80) / 1.54 * .215], None, theo_song, False)
    top = float(noi(np.array([.05]), YC)[0] + B.xa(.05, 0.)); G = Khoi([0, top - .16, -.75], [.52, top + .62, .82], .013); T = lambda x, y, z: (x, top + y, z)
    G.ong([T(0, .055, -.40), T(0, .040, .0), T(0, .060, .42)], [.20, .20, .17], 0, det=.42); G.elip(T(.15, .015, .02), (.20, .055, .46), .08, xoay(0, 0, -.38)); G.ong([T(0, .12, -.42), T(.17, .13, -.44), T(.27, .08, -.38)], [.085, .078, .06], .07); G.ong([T(0, .22, -.52), T(.12, .215, -.52), T(.21, .13, -.47)], [.05, .048, .04], .07); G.ong([T(0, .08, .42), T(0, .20, .52), T(0, .33, .54)], [.10, .065, .05], .06); G.elip(T(0, .06, .47), (.20, .08, .10), .07); G.elip(T(0, .175, -.05), (.15, .115, .30), .07, bot=True)
    v, f = giam(*G.luoi(), dem(2600, 700)); v = np.where(np.abs(v) < 1e-9, 0, v); ny = G.phap(v); f = f[:, ::-1] if (np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]) * ny[f[:, 0]]).sum() < 0 else f; them('yenD', v, f, None, None, cung('lung2'), n=ny); thu['top'] = top
    vg = lambda P, r, k=dem(8, 5), **o: (lambda q: them('vang', q[0], q[1], None, C('#e8b34a'), o.get('x', cung('lung2')), o.get('lat', True)))(ong_(P, r, k)); P = cong([T(0, .285, -.555), T(.13, .275, -.555), T(.245, .165, -.50), T(.31, .06, -.36), T(.355, -.02, .0), T(.27, .02, .38), T(.10, .115, .555), T(0, .125, .575)], dem(34, 15)); vg(P, np.full(len(P), .019))
    a = np.linspace(0, np.pi, dem(9, 6)); b = np.linspace(0, 2 * np.pi, dem(15, 9)); A, B_ = np.meshgrid(a, b, indexing='ij'); q = np.stack([np.sin(A) * np.cos(B_), np.cos(A), np.sin(A) * np.sin(B_)], -1).reshape(-1, 3); them('ngoc', q * .072 + T(0, .385, .545), luoi_o(len(b) - 1, len(a) - 1)[:, ::-1], None, C('#35e0c0'), cung('lung2'), False, q)
    for zz, w in ((-.36, .055), (.30, .055)):  # hai đai bụng
        ph = np.linspace(-np.pi, np.pi, dem(57, 29)); zs = np.array([zz - w, zz - w * .8, zz + w * .8, zz + w]); Pg, Zg = np.meshgrid(ph, zs); r = B.xa(Zg, np.abs(Pg)); r = gaussian_filter(r, (.0, .8), mode='nearest') + np.array([.012, .038, .038, .012])[:, None]; yc = noi(Zg.ravel(), YC).reshape(Zg.shape); P = np.stack([np.sin(Pg) * r, yc + np.cos(Pg) * r, Zg], -1).reshape(-1, 3); them('daM', P, luoi_o(len(ph) - 1, 3)[:, ::-1], np.c_[Pg.ravel(), Zg.ravel()], C('#5a1c16'), theo_song, False)
        for phi in (.95, 1.75, 2.6): r = float(B.xa(zz, phi)) + .045; y = noi(np.array([zz]), YC)[0]; N = np.array([np.sin(phi), np.cos(phi), 0]); q = []; aa = np.linspace(0, 2 * np.pi, 9); t1 = np.array([np.cos(phi), -np.sin(phi), 0]); c = np.array([0, y, zz]) + N * r; vv = [c + N * .02] + [c + (t1 * np.cos(x) * .075 + np.array([0, 0, 1]) * np.sin(x) * .075) for x in aa]; ff = [[0, i + 1, i + 2] for i in range(8)]; them('vang', vv, ff, None, C('#f0bf55'), theo_song)
    yb = -.16; x0 = .80; P = cong([T(.30, .02, .16), (.62, .52, .17), (.755, .22, .18), (x0, yb + .16, .18)], dem(12, 7)); v, f, _ = ong_(P, np.full(len(P), .030), 6, .35, (0, 0, 1)); them('daM', v, f, None, C('#5a1c16'), cung('lung2')); a = np.linspace(-.15, np.pi + .15, dem(14, 8)); P = np.stack([np.full(len(a), x0), yb + .15 * np.sin(a), .18 + .105 * np.cos(a)], 1); vg(P, np.full(len(P), .016)); vg([[x0 - .01, yb - .02, .28], [x0 - .01, yb - .035, .18], [x0 - .01, yb - .02, .08]], [.022, .024, .022])
def dung(d, it=1):
    global IT, PH; IT = it; PH.clear(); rg.bit_generator.state = np.random.default_rng(11).bit_generator.state; B = The(d); thu = {}; gai_lung(B); mong_rang(); mat(); canh(); rau_bom(B); vay_duoi(); yen(B, thu); return list(PH), thu
