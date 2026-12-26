"""THÂN: khuôn người quy về mét, chân chạm y = DE (đế giày), khớp game, trường khoảng cách của thân trên lưới 3 chiều"""
import numpy as np
from khuon import *; from dang import *
CAO = 1.775; DE = .022
class Than:
    def __init__(s, dang=KHA, h=.005, luoi=True):
        s.k = k = Khuon(); s.L = dict(dang); V = k.dang(dang); s.f = k.a['faceVerts'].reshape(-1, 4).astype(int); s.fu = k.a['faceUVs'].reshape(-1, 4).astype(int); s.uv = k.a['uvs'].reshape(-1, 2); b = V[np.unique(s.f)]; s.ty = CAO / (b[:, 1].max() - b[:, 1].min()); s.day = b[:, 1].min(); s.V = V; s.v = s.qd(V); J = k.khop(V); s.J = {n: s.qd(p[None])[0] for n, p in J.items()}; s.mat = np.array(s.mat_()); s.h = h
        if luoi: s.truong()
    def qd(s, V): return (V - [0, s.day, 0]) * s.ty + [0, DE, 0]
    def mat_(s):
        return s.J['head____head']
    def goc(s, n, d='head'): return s.J[f'{n}____{d}']
    def truong(s):
        import os; from scipy.spatial import cKDTree
        h = s.h; b = s.v[np.unique(s.f)]; s.lo = np.array([-.72, -.03, -.26]); hi = np.array([.72, b[:, 1].max() + .06, .48]); s.n = np.ceil((hi - s.lo) / h).astype(int) + 1; s.ax = [s.lo[i] + np.arange(s.n[i]) * h for i in range(3)]; nho = os.environ.get('NHO', '/tmp') + f'/than_{h}.npy'
        if os.path.exists(nho) and os.path.getmtime(nho) > max(os.path.getmtime(f) for f in ('than.py', 'dang.py', 'khuon.py')): s.D = np.load(nho); return
        # rải điểm dày trên bề mặt, khoảng cách tới điểm gần nhất, dấu theo pháp tuyến
        t = np.vstack([s.f[:, [0, 1, 2]], s.f[:, [0, 2, 3]]]); a, c, d = (s.v[t[:, i]] for i in range(3)); n = np.cross(c - a, d - a); S = np.linalg.norm(n, axis=1) / 2; ok = S > 1e-10; a, c, d, n, S = (q[ok] for q in (a, c, d, n, S)); n /= S[:, None] * 2; N = np.zeros_like(s.v)
        for i in range(3): np.add.at(N, t[ok][:, i], n * S[:, None])
        N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12; m = np.maximum(1, np.ceil(S / 4e-6)).astype(int); k = np.repeat(np.arange(len(S)), m); r = np.random.default_rng(1).random((len(k), 2)); q = r.sum(1) > 1; r[q] = 1 - r[q]; u, w = r[:, :1], r[:, 1:]; P = a[k] + (c - a)[k] * u + (d - a)[k] * w; T3 = t[ok][k]; Q = N[T3[:, 0]] * (1 - u - w) + N[T3[:, 1]] * u + N[T3[:, 2]] * w
        from scipy.ndimage import label, distance_transform_edt as edt
        o = np.zeros(s.n, bool); g = np.round((P - s.lo) / h).astype(int); o[tuple(g.T)] = 1; E = edt(~o).astype('f4') * h; lb, _ = label(E > h * 1.5); trong = (lb != lb[0, -1, 0]) & (lb > 0); D = np.where(trong, -E, E).astype('f4'); I = np.argwhere(E < h * 3.2); X = I * h + s.lo; e, i = cKDTree(P).query(X, k=3, workers=4); c0 = np.einsum('nki,nki->nk', X[:, None] - P[i], Q[i]).mean(1); D[tuple(I.T)] = np.sign(c0) * np.maximum(np.abs(c0), np.sqrt(np.maximum(e[:, 0] ** 2 - 4e-6, 0))); s.D = np.clip(D, -.2, .2); np.save(nho, s.D)
    def luoi3(s): return np.meshgrid(*[a.astype('f4') for a in s.ax], indexing='ij', sparse=True)
if __name__ == '__main__':
    import time; t = time.time(); T = Than(); print(T.n, T.D.min(), T.D.max(), round(time.time() - t, 1)); 
    for n in ['spine05', 'spine04', 'spine03', 'spine02', 'spine01', 'neck01', 'head', 'jaw', 'eye.L', 'clavicle.L', 'upperarm01.L', 'lowerarm01.L', 'wrist.L', 'finger1-1.L', 'finger3-1.L', 'finger3-3.L', 'upperleg01.L', 'lowerleg01.L', 'foot.L', 'toe1-1.L', 'toe3-1.L']: print(n, T.goc(n).round(3))
