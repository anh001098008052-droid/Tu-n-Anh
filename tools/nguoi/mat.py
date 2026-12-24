"""DA MẶT: trộn hai nền da CC0 cho mịn, tô viền mí, bọng mắt, môi, má theo vị trí thật trên mặt. mat.anh(T) -> ảnh da 2048"""
import json, sys, os, numpy as np
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'rong'))
from PIL import Image; from scipy.ndimage import gaussian_filter as mo; from scipy.spatial import cKDTree
from khuon import *; from ve import rai
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def anh(T, W=2048, ngan=True):
    mk = lambda k: np.array(Image.open(A + f'textures/skin_{k}.jpg').convert('RGB').resize((W, W), Image.LANCZOS)).astype('f4') / 255
    a = mk('young_asian_male') * .68 + mk('young_asian_female') * .32; t = np.vstack([T.f[:, [0, 1, 2]], T.f[:, [0, 2, 3]]]); u = np.vstack([T.fu[:, [0, 1, 2]], T.fu[:, [0, 2, 3]]]); m = T.v[t][:, :, 1].mean(1) > 1.44; t, u = t[m], u[m]; q = u.ravel(); uv = np.stack([T.uv[:, 0], 1 - T.uv[:, 1]], 1)[q].astype('f4'); v = T.v[t.ravel()].astype('f4'); I = np.arange(len(q)).reshape(-1, 3); Z = lambda: np.zeros((W, W, 3), 'f4'); pos, no, tt, bb, ma = Z(), Z(), Z(), Z(), np.zeros((W, W), np.int32); rai(uv[I], v[I], (v * 0 + 1)[I], W, W, pos, no, tt, bb, ma); k = ma > 0; p = pos[k]; c = a[k]
    lo = mo(a, (9, 9, 0))[k]; c = lo + (c - lo) * .62  # bớt lỗ chân lông, giữ khối
    P = Phu([x for x in json.load(open(A + 'catalog.json'))['eyelashes'] if x['id'] == 'eyelashes01'][0]['file']); lv = T.qd(P.dat(T.V)); mi = T.v[np.unique(P.r)]; mi = mi[mi[:, 2] > .07]; ij = np.array(list(cKDTree(mi).query_pairs(.0050))); dv = np.abs(mi[ij[:, 0]] - mi[ij[:, 1]]); ij = ij[dv[:, 1] < dv[:, 0] * .7 + .0004]; mi = np.vstack([mi] + [mi[ij[:, 0]] * (1 - h) + mi[ij[:, 1]] * h for h in (.2, .4, .6, .8)]); d = cKDTree(mi).query(p)[0]; E = np.array([.031, T.goc('eye.L')[1], .14]); ax = np.abs(p[:, 0]); y = p[:, 1] - E[1]
    vm = (np.abs(ax - .032) < .020) & (np.abs(y) < .0125) & (p[:, 2] > .07); nen = np.median(c[(np.abs(ax - .036) < .008) & (np.abs(y - .013) < .002) & (p[:, 2] > .07)], 0); lm = (c @ [.3, .6, .1]); kv = vm * ss(.92, .70, lm / (nen @ [.3, .6, .1])) * ss(-.004, .001, y); c = c * (1 - kv[:, None] * .85) + nen * .90 * kv[:, None] * .85  # mi trên không sẫm khi nhắm
    vien = ss(.0019, .0005, d); tren_ = ss(-.003, .0015, y); vien = np.clip(vien * (.30 + .62 * tren_) + tren_ * .45 * ss(.0036, .0010, d) * ss(.030, .046, ax), 0, .92)[:, None]; c = c * (1 - vien) + np.array([.070, .042, .040]) * vien; bong = np.exp(-((ax - .036) / .020) ** 2 - ((y - .012) / .0085) ** 2) * (p[:, 2] > .08); c = c * (1 - bong[:, None] * [.05, .06, .06])
    N = T.goc('eye.L')[1]; moi = None; ma_ = np.exp(-((ax - .042) / .020) ** 2 - ((p[:, 1] - N + .034) / .016) ** 2) * (p[:, 2] > .05); c = c * (1 + ma_[:, None] * [.01, -.025, -.02]); r = c[:, 0] / (c[:, 1] + 1e-3); mm = ss(1.45, 1.85, r) * (np.abs(p[:, 0]) < .034) * (np.abs(p[:, 1] - N + .068) < .02) * (p[:, 2] > .1); c = c * (1 - mm[:, None] * .62) + np.array([.63, .425, .37]) * mm[:, None] * .62
    if True: # mày rậm, thẳng, vẽ từng sợi vào da nên đi theo biểu cảm
        xx = [.0165, .022, .031, .042, .050, .0565]; g = np.interp(ax, xx, [.0150, .0158, .0165, .0162, .0140, .0108]); day = np.interp(ax, xx, [.0032, .0041, .0042, .0034, .0022, .0008]); e = np.abs(y - g) / day; soi = .5 + .5 * np.sin((ax * 1.0 + (y - g) * np.interp(ax, [.017, .035, .055], [-.25, -1.1, -1.9])) * 5200 + 2.2 * np.sin(ax * 900)); w = ss(1.35, .55, e) * ss(.0150, .0205, ax) * ss(.0580, .0520, ax) * (p[:, 2] > .05); w = (w * (.55 + .45 * soi) * .80 * ss(.0140, .0250, ax) ** .5)[:, None]; c = c * (1 - w) + np.array([.050, .040, .038]) * w
    if ngan: # chân tóc sẫm dưới lớp tóc ngắn, hai bên mai cạo thấp
        from toc import chan_toc
        w = chan_toc(p)[:, None]; r = np.random.default_rng(3).random(len(p))[:, None]; c = c * (1 - w * (.80 + .12 * r)) + np.array([.045, .042, .045]) * w * .8
    a[k] = c; a = np.clip(a, 0, 1) * [1.0, .935, .915]; return Image.fromarray((a * 255 + .5).astype('u1'))
def mat(W=512):
    """mắt: tròng nâu hổ phách sáng hơn, viền tròng đậm"""
    a = np.array(Image.open(A + 'textures/eyes_brown.png').convert('RGB').resize((W * 2, W * 2), Image.LANCZOS)).astype('f4') / 255; l = a.mean(-1); s = a.max(-1) - a.min(-1); t = ss(.12, .30, s) * ss(.03, .10, a[..., 0]); g = a[..., :1] * 1.0; b = np.clip(np.concatenate([g * .62 + .02, g * .36 + .012, g * .21 + .008], -1) * 1.1, 0, 1); a = a * np.array([.80, .77, .75]) * (1 - t[..., None]) + b * t[..., None]; return Image.fromarray((np.clip(a, 0, 1) * 255).astype('u1')).resize((W, W), Image.LANCZOS)
