"""MẢNH THAM SỐ: vạt áo bốn tà và dải trước. Trả {tên: (v, f, uv, cột, hàng)}; mỗi tà có hai chuỗi xương ba khúc."""
import numpy as np
from scipy.ndimage import gaussian_filter1d as g1
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
YT = 1.062
VAT = dict(vatT=(.16, 1.80, .455, 0.), vatP=(-1.80, -.16, .455, 0.), vatS=(1.66, 2 * np.pi - 1.66, .44, -.006), khoT=(-.30, .30, .50, .013))
class Vat:
    def __init__(s, T):
        """T: Than có trường D, M; đo bán kính ngoài cùng của thân theo góc và độ cao"""
        s.T = T; s.ga = np.linspace(-np.pi, np.pi, 97); s.gy = np.linspace(YT + .01, .42, 60); s.zc = -.005; r = np.linspace(0, .42, 170); R = np.zeros((60, 97)); from scipy.ndimage import map_coordinates
        for i, y in enumerate(s.gy):
            P = np.stack([np.sin(s.ga)[:, None] * r, np.full((97, 170), y), np.cos(s.ga)[:, None] * r + s.zc], -1); d = map_coordinates(T.D, ((P - T.lo) / T.h).reshape(-1, 3).T, order=1, mode='nearest').reshape(97, 170); d[np.abs(P[..., 0]) > .34] = 1; R[i] = np.where((d < 0).any(1), r[169 - np.argmax((d < 0)[:, ::-1], 1)], 0)
        for i in range(1, 60): R[i] = np.maximum(R[i], R[i - 1] - .0004)
        R = g1(g1(R, 3, axis=1, mode='wrap'), 2.5, axis=0); s.R = R
    def bk(s, a, y):
        from scipy.interpolate import RegularGridInterpolator as RG
        a = (a + np.pi) % (2 * np.pi) - np.pi; return RG((s.gy[::-1], s.ga), s.R[::-1], bounds_error=False, fill_value=None)(np.stack([y, a], -1))
    def diem(s, a, y, lech):
        """điểm trên vải: phủ hông, xòe dần, gợn nếp"""
        h = YT - y; r = s.bk(a, np.maximum(y, .43)) + .030 + lech + .085 * h + .02 * ss(.0, .12, h) - .012; w = a * 7 + .8 * np.sin(a * 3 + 1) + 1.2 * h; n = (.019 * (np.abs(np.sin(w)) ** .8 * 1.6 - .9) + .006 * np.sin(a * 19 + 2 + h * 3)) * ss(.02, .42, h) + .022 * ss(.3, .6, h) * (np.cos(a) < 0); return np.stack([np.sin(a) * (r + n), y, np.cos(a) * (r + n) + s.zc], -1)
    def dung(s, nu=22, nv=18):
        O = {}
        for t, (a0, a1, day, lech) in VAT.items():
            U = nu if t != 'khoT' else nu // 2 + 1; u, v = np.meshgrid(np.linspace(0, 1, U + 1), np.linspace(0, 1, nv + 1)); a = a0 + (a1 - a0) * u; bo = {'vatT': .09 * ss(.35, .0, u) ** 2, 'vatP': .09 * ss(.65, 1., u) ** 2, 'vatS': .03 * (np.abs(u - .5) * 2) ** 3, 'khoT': .035 * np.abs(u - .5) * 2}[t]; y = YT - (YT - day - bo) * v; hep = 1 if t != 'khoT' else 1 - .0 * v
            p = s.diem(a.ravel(), y.ravel(), lech); q = lambda d: s.diem((a + d[0]).ravel(), (y + d[1]).ravel(), lech); n = np.cross(q((.01, 0)) - p, q((0, .01)) - p); n /= np.linalg.norm(n, axis=1, keepdims=True); n *= np.sign((n * [1, 0, 1] * p).sum(1, keepdims=True)); I = np.arange((U + 1) * (nv + 1)).reshape(nv + 1, U + 1); f = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); x0, x1 = dict(vatT=(0, .37), vatP=(.37, 0), vatS=(.37, .80), khoT=(.80, 1.))[t]; O[t] = dict(v=p, n=n, f=f, u=u.ravel(), w=v.ravel(), uv=np.stack([x0 + (x1 - x0) * (u.ravel() * .996 + .002), v.ravel() * .996 + .002], 1))
            c = np.cross(p[f[:, 1]] - p[f[:, 0]], p[f[:, 2]] - p[f[:, 0]]); (c * n[f[:, 0]]).sum() < 0 and O[t].update(f=f[:, ::-1])
        return O
    def xuong(s):
        """vị trí các khớp vạt: {tên: (vị trí, cha)}"""
        X = {}
        for t, (a0, a1, day, lech) in VAT.items():
            for c, u in enumerate((.25, .75) if t != 'khoT' else (.5,)):
                for h in range(3): y = YT - (YT - day) * (.02 + h * .327); X[f'{t}{c}{h}'] = (s.diem(np.array([a0 + (a1 - a0) * u]), np.array([y]), lech)[0], f'{t}{c}{h-1}' if h else 'hong')
                y = day; X[f'{t}{c}3'] = (s.diem(np.array([a0 + (a1 - a0) * u]), np.array([y]), lech)[0], None)
        return X
