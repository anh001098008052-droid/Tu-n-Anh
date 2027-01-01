"""TRƯỜNG KHOẢNG CÁCH: tạc hình hữu cơ bằng các khối cơ, xương hòa vào nhau, rồi rút ra bề mặt lưới.
Hệ trục: x sang ngang, y lên trên, z về phía trước (giống glTF). Chỉ tạc nửa x >= 0, nửa kia lấy đối xứng."""
import numpy as np
from skimage import measure
from scipy.ndimage import map_coordinates

F = np.float32
def noi(x, P):
    """nội suy trơn (Catmull-Rom đơn điệu nhẹ) một thông số theo x; P: [(x, v), ...]"""
    from scipy.interpolate import PchipInterpolator
    P = sorted(P); X, V = zip(*P); return PchipInterpolator(X, V)(np.clip(x, X[0], X[-1])).astype(F)

class Khoi:
    """một ô lưới 3 chiều chứa trường khoảng cách"""
    def __init__(s, lo, hi, h):
        s.lo = np.array(lo, F); s.h = h; s.n = np.ceil((np.array(hi) - s.lo) / h).astype(int) + 1
        s.D = np.full(s.n, 1.0, F); s.ax = [s.lo[i] + np.arange(s.n[i], dtype=F) * h for i in range(3)]
    def o(s, lo, hi):
        a = np.clip(np.floor((np.array(lo) - s.lo) / s.h).astype(int), 0, s.n); b = np.clip(np.ceil((np.array(hi) - s.lo) / s.h).astype(int) + 1, 0, s.n)
        if (b <= a).any(): return None, None
        sl = tuple(slice(a[i], b[i]) for i in range(3)); return sl, np.meshgrid(*[s.ax[i][sl[i]] for i in range(3)], indexing='ij', sparse=True)
    def them(s, d, sl, k):
        a = s.D[sl]
        if k > 0: e = np.maximum(k - np.abs(a - d), 0) / k; s.D[sl] = np.minimum(a, d) - e * e * k * .25
        else: s.D[sl] = np.minimum(a, d)
    def bot(s, d, sl, k):
        a = s.D[sl]; d = -d
        if k > 0: e = np.maximum(k - np.abs(a - d), 0) / k; s.D[sl] = np.maximum(a, d) + e * e * k * .25
        else: s.D[sl] = np.maximum(a, d)
    # ---- khối cơ ----
    def elip(s, c, r, k=.1, xoay=None, bot=False):
        c = np.array(c, float); r = np.array(r, float); m = r.max() + k + .06
        for sx in ([1, -1] if 0 < c[0] < m else [1]):
            C = c * [sx, 1, 1]; sl, g = s.o(C - m, C + m)
            if sl is None: continue
            x, y, z = g[0] - C[0], g[1] - C[1], g[2] - C[2]
            if xoay is not None:
                M = xoay.copy()
                if sx < 0: M = np.diag([-1, 1, 1]) @ M @ np.diag([-1, 1, 1])
                x, y, z = (M[0, i] * x + M[1, i] * y + M[2, i] * z for i in range(3))
            a = np.sqrt((x / r[0]) ** 2 + (y / r[1]) ** 2 + (z / r[2]) ** 2) + 1e-6; b = np.sqrt((x / r[0] ** 2) ** 2 + (y / r[1] ** 2) ** 2 + (z / r[2] ** 2) ** 2) + 1e-6
            (s.bot if bot else s.them)((a * (a - 1) / b).astype(F), sl, k)
    def ong(s, P, R, k=.06, doi=True, det=1., bot=False):
        """ống thuôn đi qua các điểm P với bán kính R; det < 1 làm dẹt theo trục y"""
        P = np.array(P, float); R = np.array(R, float)
        for sx in ([1, -1] if doi and P[:, 0].min() < R.max() + k + .06 and P[:, 0].max() > 0 else [1]):
            Q = P * [sx, 1, 1]; m = R.max() + k + .06; sl, g = s.o(Q.min(0) - m, Q.max(0) + m)
            if sl is None: continue
            x, y, z = g; best = None
            for i in range(len(Q) - 1):
                a, b = Q[i], Q[i + 1]; d = b - a; t = np.clip(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / (d @ d), 0, 1)
                e = np.sqrt((x - a[0] - t * d[0]) ** 2 + ((y - a[1] - t * d[1]) / det) ** 2 + (z - a[2] - t * d[2]) ** 2) - (R[i] + (R[i + 1] - R[i]) * t); best = e if best is None else np.minimum(best, e)
            (s.bot if bot else s.them)(best.astype(F), sl, k)
    def than(s, z0, z1, yc, w, tren, duoi, mu=2., k=.12):
        """thân dài theo z: tâm yc(z), nửa rộng w(z), cao phía trên và phía dưới khác nhau, mu > 2 thì vuông hơn"""
        m = .25; sl, g = s.o([-9, -9, z0 - m], [9, 9, z1 + m])
        if sl is None: return
        x, y, z = g; Z = z[0, 0]; yc, w, a, b = (noi(Z, q)[None, None] for q in (yc, w, tren, duoi)); v = y - yc; hh = np.where(v > 0, a, b)
        r = (np.abs(x / w) ** mu + np.abs(v / hh) ** mu) ** (1 / mu); d = (r - 1) * np.minimum(w, hh); e = np.maximum(z0 - z, z - z1); s.them(np.where(e > 0, np.sqrt(np.maximum(d, 0) ** 2 + e ** 2), d).astype(F), sl, k)
    # ---- rút bề mặt ----
    def luoi(s, muc=0.):
        D = s.D.copy()
        for i in (1, 2): D[(slice(None),) * i + (0,)] = 1; D[(slice(None),) * i + (-1,)] = 1
        D[-1] = 1; v, f, _, _ = measure.marching_cubes(D, muc, spacing=(s.h,) * 3); v = v + s.lo; return v.astype(F), f
    def tai(s, p):
        """giá trị trường tại các điểm"""
        q = ((np.abs(p * [1, 0, 0]) + p * [0, 1, 1]) - s.lo) / s.h; return map_coordinates(s.D, q.T, order=1, mode='nearest')
    def phap(s, p, e=None):
        e = e or s.h * 1.5; q = p.copy(); q[:, 0] = np.maximum(np.abs(q[:, 0]), 0); g = np.stack([s.tai2(q + np.eye(3)[i] * e) - s.tai2(q - np.eye(3)[i] * e) for i in range(3)], 1); return g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9)
    def tai2(s, p):
        q = p.copy(); q[:, 0] = np.abs(q[:, 0]); return map_coordinates(s.D, ((q - s.lo) / s.h).T, order=1, mode='nearest')

def xoay(rx=0, ry=0, rz=0):
    a, b, c = np.cos([rx, ry, rz]); d, e, f = np.sin([rx, ry, rz]); X = np.array([[1, 0, 0], [0, a, -d], [0, d, a]]); Y = np.array([[b, 0, e], [0, 1, 0], [-e, 0, b]]); Z = np.array([[c, -f, 0], [f, c, 0], [0, 0, 1]]); return Y @ X @ Z
def cong(P, n=12):
    """đường cong trơn qua các điểm"""
    from scipy.interpolate import CubicSpline
    P = np.array(P, float); t = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; return CubicSpline(t / t[-1], P)(np.linspace(0, 1, n))
