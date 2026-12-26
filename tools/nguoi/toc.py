"""TÓC: chỏm tóc nền (khuôn CC0, nhuộm lại) + thẻ tóc tự dựng: phủ đỉnh, mái, tóc mai, đuôi ngựa, dải buộc đỏ.
Bản đồ ảnh 2048 x 1536: ô 0..1024 chỏm; 1024..2048 tám dải tóc; hàng dưới mày, mi, vải đỏ"""
import json, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as mo, gaussian_filter1d as g1, map_coordinates
from khuon import *
MAY = 'eyebrow004'; RA, CA = 2048, 1536; K = np.array([0, 1.783, -.046]); rng = np.random.default_rng(7)
def anh(ra):
    C = json.load(open(A + 'catalog.json')); T = np.zeros((CA, RA, 4)); I = np.array(Image.open(A + 'textures/hair_ponytail01.png').convert('RGBA').resize((1024, 1024), Image.LANCZOS)) / 255.; I[:40, 850:] = 0; l = (I[..., :3] @ [.3, .6, .1]); l = np.clip((l - .10) / .55, 0, 1) ** 1.15; toi, sang = np.array([.026, .026, .031]), np.array([.150, .148, .165]); T[:1024, :1024, :3] = toi + (sang - toi) * l[..., None]; T[:1024, :1024, 3] = np.clip(I[..., 3] * 1.3, 0, 1)
    for i in range(8):
        if i < 4:  # sợi mảnh, gom thành lọn nhỏ so le, thưa dần về ngọn
            W, H = 512, 1024; a = np.zeros((H, W)); b = np.zeros((H, W)); y = np.linspace(0, 1, H); x = np.arange(W); so = 8 + i; lon = (np.arange(so) + .5) / so + rng.normal(0, .025, so); dl = rng.uniform(.52, 1., so); nga = rng.normal(0, .06, so); tl = rng.permutation(so) / (so - 1)
            for j in range(190):
                k = rng.integers(so); x0 = np.clip(lon[k] + rng.normal(0, .24 / so), .03, .97); dai = dl[k] * rng.uniform(.78, 1.) if rng.random() < .93 else rng.uniform(.7, .99); cg = x0 + (lon[k] - x0) * .80 * y ** 1.5 + nga[k] * y ** 2 + .012 * np.sin(y * rng.uniform(3, 8) + j) * y; cg = np.clip(cg, .02, .98); s0 = rng.uniform(0, .10); r = rng.uniform(1.5, 3.8) * (1 - .82 * np.clip(y / dai, 0, 1) ** 2.2); d = np.abs(x[None] - (cg * W)[:, None]); q = np.clip(r[:, None] + .5 - d, 0, 1) * ((y < dai) & (y > s0))[:, None]; tone = .30 * rng.uniform(0, 1) + .70 * tl[k] ** 1.3; vo = 1 - .7 * np.clip(d / (r[:, None] + .1), 0, 1) ** 2; b = np.where(q > .4, (.18 + .82 * tone) * vo, b); a = np.maximum(a, q)
            a = np.array(Image.fromarray((a * 255).astype('u1')).resize((128, H), Image.LANCZOS)) / 255.; b = np.array(Image.fromarray((np.clip(b, 0, 1) * 255).astype('u1')).resize((128, H), Image.LANCZOS)) / 255.
            b = b * (.35 + .65 * np.clip(y * 2.5, 0, 1))[:, None]; T[:1024, 1024 + i * 128:1152 + i * 128, :3] = toi * 1.1 + (sang * [1.30, 1.32, 1.42] - toi) * b[..., None] ** 1.3; T[:1024, 1024 + i * 128:1152 + i * 128, 3] = np.clip(a * 1.35, 0, 1); continue
        W, H = 128, 1024; a = np.zeros((H, W)); m = np.zeros((H, W)); y = np.linspace(0, 1, H); x = np.arange(W); n = 150 if i < 6 else 60
        for j in range(n):
            x0 = rng.uniform(.05, .95) if i < 4 else rng.normal(.5, .20 if i < 6 else .24); x0 = np.clip(x0, .06, .94); dai = 1 - abs(x0 - .5) * rng.uniform(.2, .9) - rng.uniform(0, .22) if i >= 4 else 1 - .26 * abs(np.sin(np.floor(x0 * 6) * 3.1 + i * 1.7)) - rng.uniform(0, .20) - abs(x0 - .5) * .25; lon = (np.floor(x0 * 6) + .5) / 6 + .06 * np.sin(np.floor(x0 * 6) * 2.4 + i); cg = x0 + ((lon - x0) * .72 * y ** 2.2 if i < 4 else (.5 - x0) * .55 * y ** 2) + (.045 * np.sin(y * 2.2 + np.floor(x0 * 6)) * y if i < 4 else 0) + .03 * np.sin(y * rng.uniform(3, 9) + j) * y; r = rng.uniform(1.3, 3.2) * (1 - .75 * (y / dai) ** 3).clip(0, 1); d = np.abs(x[None] - (cg * W)[:, None]); s = np.clip(r[:, None] + .5 - d, 0, 1) * (y < dai)[:, None]; tone = rng.uniform(.0, 1) ** 1.6; vo = s * (1 - .5 * np.clip(d / (r[:, None] + .1), 0, 1)); m = np.where(s > .3, tone * .75 + .25 * vo, m); a = np.maximum(a, s)
        goc = 1 - np.clip(y / .10, 0, 1); a = np.maximum(a, (np.abs(x[None] / W - .5) < .36) * goc[:, None] ** .5); b = np.clip(.10 + .85 * m, 0, 1) * (.55 + .45 * np.clip(y * 3, 0, 1))[:, None]; T[:1024, 1024 + i * 128:1152 + i * 128, :3] = toi * .9 + (sang * .92 - toi) * b[..., None] ** 1.3; T[:1024, 1024 + i * 128:1152 + i * 128, 3] = a
    for f, x, mau in (('eyebrows_' + MAY, 0, (.062, .050, .046)), ('eyelashes_eyelashes01', 512, (.02, .018, .022))):
        P = C[f.split('_')[0]]; P = [c for c in P if c['id'] == f.split('_')[1]][0]; q = np.array(Image.open(A + 'textures/' + P['material']['diffuse']).convert('RGBA').resize((512, 512))) / 255.; T[1024:, x:x + 512, :3] = mau; T[1024:, x:x + 512, 3] = np.clip(mo(q[..., 3], (9, 3)) * 3.6, 0, 1) if not x else np.clip((mo(q[..., 3], .5) * np.where(np.arange(512)[:, None] < 256, .95, 0)), 0, 1)
    X, Y = np.meshgrid(np.linspace(0, 1, 256), np.linspace(0, 1, 512)); w = .5 + .5 * np.sin(X * 256 * 1.2) * np.sin(Y * 512 * 1.1); vien = (np.abs(np.abs(X - .5) - .42) < .022); c = np.array([.60, .085, .095]) * (.72 + .2 * w[..., None] + .16 * np.sin(X * 9)[..., None]); c = np.where(vien[..., None], [.80, .60, .24], c); T[1024:, 1024:1280, :3] = c; T[1024:, 1024:1280, 3] = 1
    # tràn màu ra vùng trong suốt để không viền trắng
    from scipy.ndimage import distance_transform_edt as edt
    i = edt(T[..., 3] < .3, return_distances=False, return_indices=True); T[..., :3] = T[i[0], i[1], :3]; o = Image.fromarray((np.clip(T, 0, 1) * 255 + .5).astype('u1'), 'RGBA'); o.save(ra + '_toc.png')
    h = mo(T[..., :3].mean(-1), .8) * 5.; N = np.stack([-np.gradient(h, axis=1), -np.gradient(h, axis=0), np.ones_like(h)], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True); Image.fromarray(((N * .5 + .5) * 255 + .5).astype('u1')).save(ra + '_tocP.png')
def cong(P, n):
    """đường cong Catmull-Rom qua các điểm"""
    P = np.array(P, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); t = np.linspace(0, len(P) - 3 - 1e-6, n); i = t.astype(int); u = (t - i)[:, None]; a, b, c, d = P[i], P[i + 1], P[i + 2], P[i + 3]; return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (-a + 3 * b - 3 * c + d) * u ** 3)
def chan_toc(p):
    """độ phủ chân tóc ngắn (0..1) theo hướng nhìn từ tâm đầu"""
    ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); g = np.degrees(np.arctan2(np.abs(p[:, 0]), p[:, 2] - .035)); y = np.interp(g, [0, 25, 42, 52, 62, 74, 84, 92, 103, 114, 150, 180], [1.757, 1.758, 1.757, 1.750, 1.718, 1.668, 1.668, 1.680, 1.662, 1.640, 1.624, 1.618]); tai = (np.abs(p[:, 0]) > .0800) & (p[:, 1] < 1.672) & (p[:, 2] > -.012) & (p[:, 2] < .052); return ss(-.006, .007, p[:, 1] - y) * ~tai
def bo_duoi(v, f):
    """mặt thuộc đuôi tóc sẵn có của khuôn: các cụm rời nằm hẳn phía sau"""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc
    e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 3]]]); _, l = cc(coo_matrix((np.ones(len(e)), e.T), (len(v), len(v)))); lf = l[f[:, 0]]; z = np.array([v[l == i][:, 2].min() if (l == i).any() else 0 for i in range(l.max() + 1)]); zt = np.array([v[l == i][:, 2].max() if (l == i).any() else 0 for i in range(l.max() + 1)]); return ((z < -.055) & (zt < .0))[lf]
class Toc:
    def __init__(s, T): s.T = T; s.L = []; s.chuoi = {}
    def day(s, p, d):
        """đẩy điểm ra khỏi da đầu ít nhất d"""
        T = s.T
        for _ in range(4):
            q = lambda z: map_coordinates(T.D, ((z - T.lo) / T.h).T, order=1, mode='nearest'); e = T.h; g = np.stack([q(p + np.eye(3)[i] * e) - q(p - np.eye(3)[i] * e) for i in range(3)], 1); g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-9; p = p + g * np.maximum(d - q(p), 0)[:, None]
        return p
    def the(s, P, r0, r1, dai, xg, d=None, tam=(0, 1.70, .03), n=9, vong=.25, thon=.45, truc=None, nghieng=0, vai=False, cot=5, bau=.55):
        """một thẻ tóc: P điểm điều khiển, r0..r1 nửa bề rộng, dai số dải ảnh, xg tên chuỗi xương"""
        p = cong(P, n)
        if d is not None: p = s.day(p, np.asarray(d) * np.ones(n)); p = g1(p, .7, axis=0, mode='nearest')
        t = np.gradient(p, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); c = np.array(tam) if truc is None else truc(p); o = p - c; o -= t * (o * t).sum(1, keepdims=True); o /= np.linalg.norm(o, axis=1, keepdims=True) + 1e-9; w = np.cross(t, o); 
        if nghieng: o, w = o * np.cos(nghieng) + w * np.sin(nghieng), w * np.cos(nghieng) - o * np.sin(nghieng)
        u = np.linspace(0, 1, n); r = (r0 + (r1 - r0) * np.sin(np.pi * np.clip(u * 1.1, 0, 1)) ** .8) * (1 - (1 - thon) * u ** 2.5); k = np.linspace(-1, 1, cot); V = p[:, None] + w[:, None] * (k[None, :, None] * r[:, None, None]) - o[:, None] * (k[None, :, None] ** 2 * r[:, None, None] * vong); N = o[:, None] + w[:, None] * k[None, :, None] * bau; N = np.broadcast_to(N, V.shape) / np.linalg.norm(N, axis=2, keepdims=True); X, Y = np.meshgrid((k + 1) / 2 * .96 + .02, u * .985 + .005)
        uv = np.stack([(1024 + (dai + X) * 128) / RA, Y * 1024 / CA], -1) if not vai else np.stack([(1024 + X * 256) / RA, (1024 + Y * 512) / CA], -1); m = cot; I = np.arange(n * m).reshape(n, m); f = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); f = f if (np.cross(V[1, m // 2] - V[0, m // 2], V[0, m // 2 + 1] - V[0, m // 2]) @ o[0]) > 0 else f[:, ::-1]; s.L.append((V.reshape(-1, 3), N.reshape(-1, 3), uv.reshape(-1, 2), f, xg, np.repeat(u, m)))
    def ngan(s):
        """tóc ngắn: hai bên và gáy ép sát, đỉnh dày vuốt ra trước, mái so le trên trán"""
        T, r = s.T, np.random.default_rng(11); t = np.vstack([T.f[:, [0, 1, 2]], T.f[:, [0, 2, 3]]]); c = T.v[t].mean(1); t = t[(c[:, 1] > 1.60) & (np.abs(c[:, 0]) < .1)]; a, b, c = (T.v[t[:, i]] for i in range(3)); S = np.linalg.norm(np.cross(b - a, c - a), axis=1); i = r.choice(len(t), 60000, p=S / S.sum()); u = r.random((60000, 2)); q = u.sum(1) > 1; u[q] = 1 - u[q]; P = a[i] + (b - a)[i] * u[:, :1] + (c - a)[i] * u[:, 1:]; P = P[chan_toc(P) > .55]; P = P[(P[:, 2] > -.2)]
        def thua(P, d):
            k = []; 
            for p in P:
                if all(((p - o) ** 2).sum() > d * d for o in k): k.append(p)
            return np.array(k)
        ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); dinh = np.clip((P[:, 1] - 1.738) / .03, 0, 1) * (P[:, 2] > -.075); day = thua(P[dinh < .5][:9000], .0068); tren = thua(P[dinh >= .35][:16000], .0052); tam = np.array([0, 1.70, .035]); print('toc ngan', len(day), len(tren))
        J = lambda a: r.normal(0, a, 3)
        # hai bên và gáy cạo mờ dần: càng xuống thấp sợi càng ngắn, ép sát da
        for p in day:
            n = (p - tam) * [1, .8, 1]; n /= np.linalg.norm(n); h = np.array([0, -1, 0]) + np.array([0, 0, .45]) * (p[2] > .02) - np.array([0, 0, .25]) * (p[2] < 0) + J(.16); h -= n * (h @ n); h /= np.linalg.norm(h); k = float(ss(1.675, 1.752, p[1])); L = r.uniform(.85, 1.15) * (.0075 + .022 * k)
            if k < .16 + .20 * r.random(): continue  # dưới nữa chỉ còn chân tóc vẽ trên da
            s.the([p - h * .003, p + h * L * .5, p + h * L], .0044, .0050, int(r.integers(0, 4)), 'dau', np.array([.0004, .0016, .0022, .0018]) + np.array([.0004, .0024, .0044, .0042]) * k, n=4, thon=.5, vong=.05, cot=3, bau=.25)
        q3 = lambda z: map_coordinates(T.D, ((z - T.lo) / T.h).T, order=1, mode='nearest')
        def phap(z): g = np.stack([q3(z + np.eye(3)[i] * .006) - q3(z - np.eye(3)[i] * .006) for i in range(3)], 1); return g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9)
        # đỉnh: ba lớp, chân dựng lên rồi đổ ra trước; mái gom thành lọn nhọn dài ngắn khác nhau
        XO = np.array([.012, 0, -.050]); m = 10; lon = lambda x: np.sin(x * 210 + 1.3) * .5 + np.sin(x * 97 + .4) * .5
        for lop, (P0, H, L0) in enumerate(((tren, .0050, .062), (tren[::2], .0115, .084), (tren[1::2], .0165, .094), (tren[::5], .0205, .080))):
            n = len(P0); z = P0.copy(); truoc = ss(-.06, .03, P0[:, 2]); jl = r.normal(0, .09, n) + .16 * lon(P0[:, 0] + P0[:, 2] * .5); L = L0 * r.uniform(.78, 1.10, n) * (.50 + .50 * truoc); H_ = H * (r.uniform(.88, 1.12, n) + .14 * lon(P0[:, 0] * .8 + P0[:, 2])) * (.40 + .60 * truoc); D_ = [z - phap(z) * .0015]; di = np.ones(n, bool); kt0 = 1.7240 + .0140 * lon(P0[:, 0] * 1.35 + .2) + r.normal(0, .0065, n) + .010 * (lop == 0)
            for i in range(1, m):
                u = i / (m - 1); f = np.stack([(z[:, 0] - XO[0]) * 1.05 - .026 * truoc * ss(.02, .10, z[:, 2]) + jl * .050, np.zeros(n), (z[:, 2] - XO[2]) + .014], 1); f /= np.linalg.norm(f, axis=1, keepdims=True) + 1e-9; f += np.array([0, -1.3, 0]) * ss(.080, .128, z[:, 2])[:, None] + np.array([0, -1.1, 0]) * ss(.048, .080, np.abs(z[:, 0]))[:, None]; g = phap(z); f -= g * (f * g).sum(1, keepdims=True) * .88; f /= np.linalg.norm(f, axis=1, keepdims=True); f += np.cross(g, f) * (jl * .18 * (u - .3))[:, None]
                kt = np.where(np.abs(z[:, 0]) > .060, 1.720 + .4 * (kt0 - 1.724), kt0); di &= z[:, 1] > kt; z = z + f * (L / (m - 1) * di)[:, None]; cao = H_ * np.interp(u, [0, .22, .6, 1], [.35, 1.05, 1, .50]); g = phap(z); z = z + g * (np.clip(cao - q3(z), -.004, .010) * di)[:, None]; D_.append(z.copy())
            D_ = np.stack(D_, 1); ro = np.array([.0098, .0088, .0078, .0052])[lop]
            for k in range(n):
                Q = D_[k]; giu = np.r_[True, np.linalg.norm(np.diff(Q, axis=0), axis=1) > 1e-5]; Q = Q[giu]
                if len(Q) < 4: continue
                x = 'bang' + ('T' if P0[k, 0] > 0 else 'P') if P0[k, 2] > .062 and lop else 'dau'; s.the(Q, ro * .85, ro, int(r.integers(0, 4)), x, None, n=8 if P0[k, 2] > .03 else 6, thon=.42, vong=.05, cot=3, bau=.12, nghieng=float(r.normal(0, .10)) if lop else 0)
        s.chuoi['bangT'] = np.array([[.032, 1.775, .100], [.038, 1.742, .140]]); s.chuoi['bangP'] = np.array([[-.022, 1.775, .100], [-.028, 1.742, .140]]); return s.L
    def dung(s, kieu='ngan'):
        if kieu == 'ngan': return s.ngan()
        r = rng; J = lambda a: r.normal(0, a, 3)
        # phủ đỉnh: từ đường chân tóc vuốt về nút buộc
        for sg in (1, -1):
            for i in range(26):
                a = i / 25; g = np.radians(8 + a * 150); chan = np.array([sg * .088 * np.sin(g) ** .8, np.interp(a, [0, .3, .5, .7, 1], [1.768, 1.750, 1.705, 1.655, 1.612]), .035 + .098 * np.cos(g)]); giua = chan * .5 + K * .5 + [sg * .035 * np.sin(g), .045 * (1 - a * .75), 0]; s.the([K + [sg * .010 * np.sin(g), 0, .008], giua, chan * .72 + giua * .28 + [0, .012 * (1 - a), 0], chan], .012, .021, i % 6, 'dau', np.interp(np.linspace(0, 1, 9), [0, .3, .75, 1], [.013, .015, .010, .003]) + r.uniform(0, .004) * np.linspace(1, .2, 9), vong=.12, thon=.75)
        # mái rẽ lệch, hai lớp
        for sg, so in ((1, 11), (-1, 9)):
            for i in range(so):
                a = i / (so - 1); x0 = .012 + sg * (.004 + a * .058); goc = np.array([x0, 1.772 - a * .016, .108 - a * .035]); L = r.uniform(.85, 1.1) * (.82 + .38 * a); ngoai = sg * (.022 + .012 * a); s.the([goc, goc + [ngoai * .35, .020, .036], goc + [ngoai * .95, -.004, .060 - a * .012], goc + [ngoai * 1.35, -.048 * L, .056 - a * .024], goc + [ngoai * 1.32, -.100 * L, .040 - a * .020]] + J(.0018), .0105, .0145, (i * 5 + (sg < 0)) % 8, 'bang' + ('T' if sg > 0 else 'P'), [.004, .010, .016, .017, .017, .016, .015, .014, .013], thon=.18, vong=.35, nghieng=sg * .15)
        for x, L, lech in ((.004, 1., .006), (.020, .8, .016), (-.012, .85, -.012)): s.the([(x, 1.770, .112), (x + lech * .3, 1.784, .146), (x + lech, 1.752, .172), (x + lech * 1.7, 1.752 - .055 * L, .176), (x + lech * 1.3, 1.752 - .098 * L, .168)], .0050, .0068, 6, 'bangT' if x > 0 else 'bangP', [.004, .009, .013, .014, .014, .012, .012, .012, .012], thon=.08, vong=.3)
        # tóc mai dài
        for sg, h in ((1, 'maiT'), (-1, 'maiP')):
            s.chuoi[h] = np.array([[sg * .089, 1.720, .078], [sg * .101, 1.640, .090], [sg * .103, 1.560, .102], [sg * .097, 1.470, .122]])
            for i in range(7): L = r.uniform(.72, 1.05); j = J(.0045); s.the([(sg * .070, 1.756, .072 + i * .006), (sg * .094, 1.735, .076 + i * .005) + j * .3, (sg * .103, 1.655, .084 + i * .004) + j, (sg * .105, 1.655 - .10 * L, .096 + i * .003) + j * 1.5, (sg * .098, 1.655 - .20 * L, .116 + i * .002) + j * 2], .008, .0115, (i * 3) % 8, h, [.004, .008, .010, .010, .010, .010, .010, .010, .010, .010, .010], n=11, thon=.15, vong=.4)
        # đuôi ngựa cao
        tr = np.array([K + [0, .0, -.004], K + [0, .034, -.040], K + [0, .012, -.085], K + [0, -.090, -.112], K + [0, -.220, -.120], K + [0, -.350, -.122], K + [0, -.470, -.112]]); s.chuoi['duoi'] = cong(tr, 7)[[0, 2, 3, 4, 5, 6]]; q = cong(tr, 40); truc = lambda p: q[np.argmin(((p[:, None] - q[None]) ** 2).sum(-1), 1)]
        for v, so, R, rg in ((0, 7, .008, .016), (1, 11, .023, .018), (2, 13, .035, .017)):
            for i in range(so):
                g = 2 * np.pi * (i + .5 * v) / so + r.normal(0, .1); L = r.uniform(.74, 1.03) if v else r.uniform(.9, 1.05); c = cong(tr, 9); m = len(c); u = np.linspace(0, 1, m); t = np.gradient(c, axis=0); t /= np.linalg.norm(t, axis=1, keepdims=True); e1 = np.tile([1., 0, 0], (m, 1)); e2 = np.cross(t, e1); no = np.interp(u, [0, .12, .4, .75, 1], [.35, .8, 1., .85, .35]) * R; k = c + (e1 * np.cos(g) + e2 * np.sin(g)) * no[:, None] * [1, 1, .72]; k = cong(k, 60)[(np.linspace(0, min(L, 1), 13) * 59).astype(int)] + J(.002); s.the(k, .010, rg, (i * 3 + v) % 8, 'duoi', None, n=13, truc=lambda p: truc(p) - 0, thon=.2, vong=.5)
        # dải buộc
        for sg, h in ((1, 'noT'), (-1, 'noP')): P = np.array([K + [sg * .010, .004, -.020], K + [sg * .042, .012, -.050], K + [sg * .060, -.050, -.088], K + [sg * .066, -.150, -.112], K + [sg * .060, -.260, -.122]]); s.chuoi[h] = P[[0, 2, 3, 4]]; s.chuoi[h] = P[[0, 2, 3, 4]]; s.the(P, .009, .011, 0, h, None, n=12, thon=1.3, vong=.1, vai=True, truc=lambda p: p * [0, 1, 1] + [0, 0, .06])
        g = np.linspace(0, 2 * np.pi, 15); t = np.array([0, .62, -.78]); a = np.array([1., 0, 0]); b = np.cross(t, a); o = K + t * .010; V, N, U = [], [], []
        for i, h in enumerate((-1.2, -.6, 0, .6, 1.2)): V.append(o + t * h * .010 + (a * np.cos(g)[:, None] + b * np.sin(g)[:, None]) * (.0165 + .0045 * np.cos(h * 1.2))); N.append(a * np.cos(g)[:, None] + b * np.sin(g)[:, None]); U.append(np.stack([np.full(15, (1024 + (i / 4 * .9 + .05) * 256) / RA), (1024 + g / 6.3 * 500 + 4) / CA], 1))
        I = np.arange(75).reshape(5, 15); f = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4); V = np.vstack(V); N = np.vstack(N); f = f if (np.cross(V[f[0, 1]] - V[f[0, 0]], V[f[0, 3]] - V[f[0, 0]]) @ N[0]) > 0 else f[:, ::-1]; s.L.append((V, N, np.vstack(U), f, 'dau', np.zeros(75))); return s.L
if __name__ == '__main__':
    import sys; anh(sys.argv[1])
