"""DA MẶT: trộn hai nền da CC0 cho mịn, tô viền mí, bọng mắt, môi, má theo vị trí thật trên mặt. mat.anh(T) -> ảnh da 2048"""
import json, sys, os, numpy as np
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'rong'))
from PIL import Image; from scipy.ndimage import gaussian_filter as mo; from scipy.spatial import cKDTree
from khuon import *; from ve import rai
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def vanh_mi(T, y0):
    """đường viền mí nhìn từ trước: nơi nhãn cầu lộ ra khỏi da. Trả |x|, độ cao mí trên và mí dưới so với tâm mắt"""
    P = Phu(json.load(open(A + 'catalog.json'))['eyeMesh']); ev = T.qd(P.dat(T.V)); h = .00025; X0, Y0, NX, NY = .010, -.014, 220, 112
    def truoc(v, f):
        t = np.vstack([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]) if f.shape[1] == 4 else f; c = v[t].mean(1); t = t[(c[:, 0] > .005) & (c[:, 0] < .072) & (np.abs(c[:, 1] - y0) < .022) & (c[:, 2] > .07)]; r = np.random.default_rng(1).dirichlet([1, 1, 1], 500); q = np.einsum('kj,tjc->tkc', r, v[t]).reshape(-1, 3); i = ((q[:, 0] - X0) / h).astype(int); j = ((q[:, 1] - y0 - Y0) / h).astype(int); m = (i >= 0) & (i < NX) & (j >= 0) & (j < NY); Z = np.full((NX, NY), -9.); np.maximum.at(Z, (i[m], j[m]), q[m, 2]); return Z
    lo = truoc(ev, P.f) > truoc(T.v, T.f) + .0002; from scipy.ndimage import binary_opening, gaussian_filter1d as g1; lo = binary_opening(lo, iterations=2); cot = np.where(lo.sum(1) > 3)[0]; x = X0 + (cot + .5) * h; yy = Y0 + (np.arange(NY) + .5) * h; tr = np.array([yy[np.where(lo[c])[0].max()] for c in cot]); du = np.array([yy[np.where(lo[c])[0].min()] for c in cot]); print('mi', len(cot), x[[0, -1]].round(4), tr.max().round(4), du.min().round(4)); return x, g1(tr, 4, mode='nearest'), g1(du, 4, mode='nearest')
def anh(T, W=2048, ngan=True):
    mk = lambda k: np.array(Image.open(A + f'textures/skin_{k}.jpg').convert('RGB').resize((W, W), Image.LANCZOS)).astype('f4') / 255
    a = mk('young_asian_male') * .68 + mk('young_asian_female') * .32; t = np.vstack([T.f[:, [0, 1, 2]], T.f[:, [0, 2, 3]]]); u = np.vstack([T.fu[:, [0, 1, 2]], T.fu[:, [0, 2, 3]]]); m = T.v[t][:, :, 1].mean(1) > 1.44; t, u = t[m], u[m]; q = u.ravel(); uv = np.stack([T.uv[:, 0], 1 - T.uv[:, 1]], 1)[q].astype('f4'); v = T.v[t.ravel()].astype('f4'); I = np.arange(len(q)).reshape(-1, 3); Z = lambda: np.zeros((W, W, 3), 'f4'); pos, no, tt, bb, ma = Z(), Z(), Z(), Z(), np.zeros((W, W), np.int32); rai(uv[I], v[I], (v * 0 + 1)[I], W, W, pos, no, tt, bb, ma); k = ma > 0; p = pos[k]; c = a[k]
    lo = mo(a, (9, 9, 0))[k]; c = lo + (c - lo) * .85  # bớt lỗ chân lông, giữ khối
    E = np.array([.031, T.goc('eye.L')[1], .14]); ax = np.abs(p[:, 0]); y = p[:, 1] - E[1]; vx, tren_y, duoi_y = vanh_mi(T, E[1]); mt = ss(vx[0] - .0015, vx[0] + .001, ax) * ss(vx[-1] + .0035, vx[-1], ax) * (p[:, 2] > .07); du = np.abs(y - np.interp(ax, vx, tren_y)); dl = np.abs(y - np.interp(ax, vx, duoi_y)); ut = np.clip((ax - vx[0]) / (vx[-1] - vx[0]), 0, 1)
    vm = (np.abs(ax - .032) < .020) & (np.abs(y) < .0125) & (p[:, 2] > .07); nen = np.median(c[(np.abs(ax - .036) < .008) & (np.abs(y - .013) < .002) & (p[:, 2] > .07)], 0); lm = (c @ [.3, .6, .1]); kv = vm * ss(.92, .70, lm / (nen @ [.3, .6, .1])) * ss(-.004, .001, y); c = c * (1 - kv[:, None] * .85) + nen * .90 * kv[:, None] * .85  # mi trên không sẫm khi nhắm
    vien = np.clip(ss(.0012 + .0006 * ut, .0002, du) * (.55 + .35 * ut) + ss(.0009, .0002, dl) * (.12 + .30 * ut), 0, .92)[:, None] * mt[:, None]; c = c * (1 - vien) + np.array([.075, .045, .042]) * vien; bong = np.exp(-((ax - .036) / .020) ** 2 - ((y - .012) / .0085) ** 2) * (p[:, 2] > .08); c = c * (1 - bong[:, None] * [.05, .06, .06])
    N = T.goc('eye.L')[1]; moi = None; ma_ = np.exp(-((ax - .042) / .020) ** 2 - ((p[:, 1] - N + .034) / .016) ** 2) * (p[:, 2] > .05); c = c * (1 + ma_[:, None] * [.01, -.025, -.02]); r = c[:, 0] / (c[:, 1] + 1e-3); mm = ss(1.45, 1.85, r) * (np.abs(p[:, 0]) < .034) * (np.abs(p[:, 1] - N + .068) < .02) * (p[:, 2] > .1); c = c * (1 - mm[:, None] * .62) + np.array([.63, .425, .37]) * mm[:, None] * .62
    if True: # mày rậm, thẳng, vẽ từng sợi vào da nên đi theo biểu cảm
        xx = [.0150, .021, .031, .043, .053, .0625]; g_ = [.0128, .0140, .0156, .0162, .0144, .0098]; g = np.interp(ax, xx, g_); day_ = [.0030, .0044, .0047, .0039, .0026, .0008]; day = np.interp(ax, xx, day_); e = np.abs(y - g) / day; q = (p[:, 2] > .05) & (ax < .068) & (np.abs(y - .013) < .016); r = np.random.default_rng(21); K = []
        for _ in range(420): # từng sợi mày: gốc dưới dựng lên, giữa ngả ngang, đuôi chúc xuống
            u = r.random() ** .9; x0 = .0142 + u * .047; h = r.normal(0, .42); h = np.clip(h, -.95, .95); goc = np.interp(u, [0, .15, .45, .8, 1], [1.35, .85, .32, -.12, -.42]) - .35 * h * (u > .1) + r.normal(0, .12); L = r.uniform(.0042, .0070) * (1 - .25 * u); t = np.linspace(0, 1, 26); K.append(np.stack([x0 + np.cos(goc) * L * t, np.interp(x0, xx, g_) + h * np.interp(x0, xx, day_) + np.sin(goc - .35 * t) * L * t * .75, t], 1))
        K = np.vstack(K); w = np.zeros(len(p)); d, ii = cKDTree(K[:, :2]).query(np.stack([ax[q], y[q]], 1)); w[q] = ss(.00032, .00006, d) * (1 - .55 * K[ii, 2]) * .74; w = np.maximum(w, ss(1.30, .35, e) * ss(.0136, .0215, ax) * ss(.0630, .0540, ax) * (p[:, 2] > .05) * .50)[:, None]; c = c * (1 - w) + np.array([.050, .040, .038]) * w
    if ngan: # chân tóc sẫm dưới lớp tóc ngắn, hai bên mai cạo thấp
        from toc import chan_toc
        w = chan_toc(p) * (.30 + .70 * ss(1.668, 1.738, p[:, 1])); r = np.random.default_rng(3).random(len(p)); w = np.clip(w * (.78 + .44 * r), 0, .96)[:, None]; c = c * (1 - w) + np.array([.050, .046, .049]) * w  # hai bên cạo mờ dần, thấy da
    # râu cạo xanh nhẹ quanh mép và cằm, nếp mí trên, đuôi mắt sẫm
    rau = ss(-.050, -.060, p[:, 1] - N) * ss(.052, .036, ax) * (p[:, 2] > .06) * (1 - mm) * ss(-.125, -.110, p[:, 1] - N); rr = np.random.default_rng(5).random(len(p)); c = c * (1 - (rau * (.055 + .11 * (rr > .80)))[:, None] * [1., .92, .86])
    nep = np.exp(-((y - np.interp(ax, vx, tren_y) - .0021 - .0016 * np.sin(np.pi * np.clip(ut * .85 + .1, 0, 1))) / .00055) ** 2) * ss(.02, .25, ut) * mt; c = c * (1 - nep[:, None] * [.30, .38, .40])
    # độ nhám: trán, mũi, môi ánh dầu hơn má; chân tóc và râu lì
    dau_ = np.exp(-(ax / .016) ** 2 - ((p[:, 1] - N + .022) / .030) ** 2) + .7 * np.exp(-(ax / .035) ** 2 - ((p[:, 1] - N - .042) / .020) ** 2); global NHAM; NHAM = np.full((W, W), .56, 'f4'); NHAM[k] = np.clip(.57 - .13 * np.clip(dau_, 0, 1) * (p[:, 2] > .05) - .20 * mm + .10 * w[:, 0] if ngan else .56, .30, .8); NHAM = mo(NHAM, 2)
    a[k] = c; a = np.clip(a, 0, 1) * [1.0, .950, .935]; return Image.fromarray((a * 255 + .5).astype('u1'))
def mat(W=512):
    """mắt: tròng nâu hổ phách sáng hơn, viền tròng đậm"""
    a = np.array(Image.open(A + 'textures/eyes_brown.png').convert('RGB').resize((W * 2, W * 2), Image.LANCZOS)).astype('f4') / 255; l = a.mean(-1); s = a.max(-1) - a.min(-1); t = ss(.12, .30, s) * ss(.03, .10, a[..., 0]); g = a[..., :1] * 1.0; b = np.clip(np.concatenate([g * .62 + .02, g * .36 + .012, g * .21 + .008], -1) * 1.1, 0, 1); a = a * np.array([.80, .77, .75]) * (1 - t[..., None]) + b * t[..., None]; return Image.fromarray((np.clip(a, 0, 1) * 255).astype('u1')).resize((W, W), Image.LANCZOS)
