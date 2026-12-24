"""DA MẶT: trộn hai nền da CC0 cho mịn, tô viền mí, bọng mắt, môi, má theo vị trí thật trên mặt. mat.anh(T) -> ảnh da 2048"""
import json, sys, os, numpy as np
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'rong'))
from PIL import Image; from scipy.ndimage import gaussian_filter as mo; from scipy.spatial import cKDTree
from khuon import *; from ve import rai
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def anh(T, W=2048):
    mk = lambda k: np.array(Image.open(A + f'textures/skin_{k}.jpg').convert('RGB').resize((W, W), Image.LANCZOS)).astype('f4') / 255
    a = mk('young_asian_male') * .68 + mk('young_asian_female') * .32; t = np.vstack([T.f[:, [0, 1, 2]], T.f[:, [0, 2, 3]]]); u = np.vstack([T.fu[:, [0, 1, 2]], T.fu[:, [0, 2, 3]]]); m = T.v[t][:, :, 1].mean(1) > 1.44; t, u = t[m], u[m]; q = u.ravel(); uv = np.stack([T.uv[:, 0], 1 - T.uv[:, 1]], 1)[q].astype('f4'); v = T.v[t.ravel()].astype('f4'); I = np.arange(len(q)).reshape(-1, 3); Z = lambda: np.zeros((W, W, 3), 'f4'); pos, no, tt, bb, ma = Z(), Z(), Z(), Z(), np.zeros((W, W), np.int32); rai(uv[I], v[I], (v * 0 + 1)[I], W, W, pos, no, tt, bb, ma); k = ma > 0; p = pos[k]; c = a[k]
    lo = mo(a, (9, 9, 0))[k]; c = lo + (c - lo) * .62  # bớt lỗ chân lông, giữ khối
    P = Phu([x for x in json.load(open(A + 'catalog.json'))['eyelashes'] if x['id'] == 'eyelashes01'][0]['file']); lv = T.qd(P.dat(T.V)); mi = T.v[np.unique(P.r)]; d = cKDTree(mi).query(p)[0]; E = np.array([.031, T.goc('eye.L')[1], .14]); ax = np.abs(p[:, 0]); y = p[:, 1] - E[1]
    vien = ss(.0026, .0004, d); c = c * (1 - .55 * vien[:, None]) + np.array([.10, .055, .055]) * .55 * vien[:, None]; bong = np.exp(-((ax - .036) / .020) ** 2 - ((y - .012) / .0085) ** 2) * (p[:, 2] > .08); c = c * (1 - bong[:, None] * [.12, .15, .15])
    N = T.goc('eye.L')[1]; moi = None; ma_ = np.exp(-((ax - .042) / .020) ** 2 - ((p[:, 1] - N + .034) / .016) ** 2) * (p[:, 2] > .05); c = c * (1 + ma_[:, None] * [.01, -.025, -.02]); r = c[:, 0] / (c[:, 1] + 1e-3); mm = ss(1.45, 1.85, r) * (np.abs(p[:, 0]) < .034) * (np.abs(p[:, 1] - N + .068) < .02) * (p[:, 2] > .1); c = c * (1 - mm[:, None] * .75) + np.array([.64, .385, .345]) * mm[:, None] * .75
    a[k] = c; a = np.clip(a, 0, 1) * [1.0, .975, .955]; return Image.fromarray((a * 255 + .5).astype('u1'))
def mat(W=512):
    """mắt: tròng nâu hổ phách sáng hơn, viền tròng đậm"""
    a = np.array(Image.open(A + 'textures/eyes_brown.png').convert('RGB').resize((W * 2, W * 2), Image.LANCZOS)).astype('f4') / 255; l = a.mean(-1); s = a.max(-1) - a.min(-1); t = ss(.12, .30, s) * ss(.03, .10, a[..., 0]); g = a[..., :1] * 1.0; b = np.clip(np.concatenate([g * 1.18 + .03, g * .70 + .02, g * .40 + .01], -1) * 1.25, 0, 1); a = a * (1 - t[..., None]) + b * t[..., None]; return Image.fromarray((np.clip(a, 0, 1) * 255).astype('u1')).resize((W, W), Image.LANCZOS)
