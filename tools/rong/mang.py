"""VẼ MÀNG CÁNH, VÂY ĐUÔI, CHĂN YÊN (một ảnh), LÔNG và MẮT. python mang.py <tiền tố ra> [rộng]"""
import sys, numpy as np
from PIL import Image, ImageDraw
from ve import nhieu, C, ss
F = np.float32; ra = sys.argv[1]; W = int(sys.argv[2]) if len(sys.argv) > 2 else 2048; H = W // 2
mx = lambda a, b, t: a + (b - a) * np.asarray(t, F)[..., None]
def fb(u, v, f, o=4, s=0.): return nhieu(np.stack([u.ravel(), v.ravel(), np.full(u.size, s)], 1).astype(F), f, o).reshape(u.shape)
X, Y = np.meshgrid((np.arange(W) + .5) / W, (np.arange(H) + .5) / H); M = np.zeros((H, W, 3), F); D = np.zeros((H, W), F)
# ---- cánh ----
h = int(H * .755); u, v = X[:h] * 7, Y[:h] / .74; q = u % 1; g = np.minimum(q, 1 - q); LAM, XA, NGOC, CAM, CAMD, KEM, VANG = map(C, ('#0b2f6e', '#1a7fc0', '#2fc0c4', '#f08a1e', '#b8420e', '#ffe7ae', '#f7bb3a'))
n1 = fb(u, v * 3, 1.1, 4, 1.); n2 = fb(u, v * 4, 4.0, 3, 5.); xa = ss(3.7, 2.4, u); song = .045 * np.sin(u * 6.28 * 1.5) + n1 * .20 + n2 * .05 - .06 * np.cos(q * 6.28); b0, b1, b2 = .10 + song * .5, .42 + xa * .10 + song, .72 + xa * .08 + song * .9
m = mx(LAM, XA, ss(0, .12, v)); m = mx(m, mx(CAMD, CAM, ss(-.25, .2, n1 + (v - .3) * .9)), ss(b0 - .02, b0 + .03, v)); xanh = mx(mx(XA, NGOC, ss(-.12, .22, n1 + n2)), LAM, ss(.10, .30, -n1 + n2 * .6) * .6); m = mx(m, xanh, ss(b1 - .012, b1 + .015, v)); m = mx(m, mx(CAM, VANG, ss(-.2, .25, n1 + n2 + (v - .85) * 1.5)), ss(b2 - .012, b2 + .015, v))
for b, w in ((b0, .010), (b1, .017), (b2, .015)): m = mx(m, KEM, np.exp(-(np.abs(v - b) / w) ** 2)); m = mx(m, m * .55, np.exp(-(np.abs(v - b - w * 2.2) / (w * 1.0)) ** 2) * .5)
tia = np.abs(fb(q * 1.0 + np.floor(u) * 3, v * .16, 9., 2, 9.)); m = m * (1 - .30 * ss(.07, .0, tia))[..., None]  # thớ dọc theo ngón
# gân máu: rẽ nhánh từ ngón cánh ra mép
gan = np.zeros_like(v); r = np.random.default_rng(3)
im = Image.new('F', (W, h)); dr = ImageDraw.Draw(im)
def re(x, y, a, l, w, k):
    while l > 0 and 0 <= y < h: x2, y2 = x + np.cos(a) * 7, y + np.sin(a) * 7; dr.line([(x, y), (x2, y2)], fill=1., width=max(1, int(w))); x, y = x2, y2; a += r.normal() * .10; l -= 7; w *= .985; \
        (k > 0 and r.random() < .09) and re(x, y, a + r.choice([-1, 1]) * r.uniform(.35, .8), l * r.uniform(.4, .8), w * .62, k - 1)
kx = W / 2048
for i in range(7):
    for s in (0, 1):
        for y in np.linspace(.03, .80, 9): re((i + s) / 7 * W + (1 if s == 0 else -1) * 6, y * h, np.pi / 2 - (1 if s == 0 else -1) * r.uniform(.45, .95), r.uniform(120, 330) * kx, 3.4 * kx, 3)
from scipy.ndimage import gaussian_filter as gf
gan = gf(np.array(im), .9 * kx); gan = gan / max(gan.max(), 1e-6); m = mx(m, m * [.50, .30, .34], gan * .55); m = m * (1 - .55 * ss(.055, 0, g))[..., None]; m = m * (.86 + .28 * ss(.0, .5, fb(u, v * 5, 13., 2, 3.) + .25))[..., None]; m = mx(m, KEM, ss(.955, .99, v) * .6); M[:h] = m; D[:h] = gan * .9 + ss(.10, 0, g) * 1.6 + .9 * np.sin(q * 6.28 * 3 + n1 * 14 + v * 3) * .28 * ss(0, .3, v) + n2 * .9 + tia * .6
# ---- vây đuôi ----
y0, y1 = int(H * .765), H; x1 = int(W * .585); s, t = (X[y0:, :x1] - .01) / .56 * 2 - 1, (Y[y0:, :x1] - .775) / .215; a = np.abs(s); n = fb(s * 3, t * 2, 1.6, 4, 2.); tg = np.maximum(a ** 1.3, t * .92 + .10 * np.cos(s * 19)); m = mx(LAM * .8, XA, ss(.15, .75, tg + n * .3)); m = mx(m, NGOC, ss(.45, .72, tg + n * .35) * .7); m = mx(m, CAM, ss(.70, .76, tg + n * .30)); m = mx(m, VANG, ss(.80, .95, tg + n * .2)); m = mx(m, KEM, np.exp(-(np.abs(tg + n * .30 - .715) / .018) ** 2)); ray = np.abs(np.sin(s * 34 + t * 2 * s)); m = m * (.62 + .5 * ray ** .6)[..., None]; m = mx(m, KEM, ss(.93, 1., ray) * .35 * ss(.1, .5, t)); M[y0:, :x1] = m; D[y0:, :x1] = ray * 1.3
# ---- chăn gấm ----
s, t = (X[y0:, x1:] - .60) / .39, (Y[y0:, x1:] - .775) / .215; e = np.minimum(np.minimum(s, 1 - s) * 1.9, np.minimum(t, 1 - t)); DO = C('#8e1a1c'); DOD = C('#4a0b12'); vg = C('#f0b742'); m = mx(np.broadcast_to(DOD, s.shape + (3,)), DO, ss(-.3, .3, fb(s, t, 3.)) ); U, V = s * 13, t * 7; o = (np.floor(V) % 2) * .5; du, dv = (U + o) % 1 - .5, V % 1 - .5; rr = np.hypot(du, dv); an = np.arctan2(dv, du); hoa = np.maximum(np.exp(-((rr - .30 - .06 * np.cos(an * 5)) / .035) ** 2), np.exp(-((rr - .12) / .03) ** 2)); hoa = np.maximum(hoa, ss(.05, .03, rr)); trong = ss(.16, .18, e); m = mx(m, vg, hoa * trong * .75); vien = np.maximum(ss(.035, .045, e) * ss(.075, .065, e), ss(.135, .145, e) * ss(.165, .155, e)); soc = ss(.075, .08, e) * ss(.135, .13, e); m = mx(m, C('#123a78'), soc); lua = soc * (np.sin((s * 1.9 if False else s) * 150) * np.sin(t * 60) > .25); m = mx(m, vg, np.maximum(vien, lua * .85)); m = mx(m, vg, ss(.035, .02, e)); det = .5 + .5 * np.sin(X[y0:, x1:] * W * 1.6) * np.sin(Y[y0:, x1:] * H * 1.6); M[y0:, x1:] = m * (.86 + .2 * det)[..., None]; D[y0:, x1:] = (vien + hoa * trong * .7 + lua * .6) * 1.6 + det * .35
D = gf(D, .7 * kx); gx, gy = np.gradient(D, axis=1), np.gradient(D, axis=0); N = np.stack([-gx * 1.1, -gy * 1.1, np.ones_like(D)], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True); lu = lambda A, k: Image.fromarray((np.clip(A, 0, 1) * 255 + .5).astype(np.uint8)).save(f'{ra}_{k}.png'); lu(M ** (1 / 2.2), 'mang'); lu(N * .5 + .5, 'mangP')
# ---- lông: bốn kiểu lọn, có độ trong ----
w, h = 512, 512; A = np.zeros((h, w), F); L = np.zeros((h, w), F); yy = np.arange(h) / h
for k in range(4):
    for i in range(46):
        x0 = r.uniform(.10, .90); bx = r.normal() * .10; ph = r.uniform(0, 6); end = r.uniform(.62, 1.); x = (k + np.clip((x0 - .5) * (1 - yy ** 2 * .75) + .5 + bx * yy ** 1.5 + .035 * np.sin(yy * 6 + ph), .03, .97)) / 4 * w; wd = r.uniform(2.5, 6.5) * np.clip(1 - (yy / end) ** 3, 0, 1); br = r.uniform(.55, 1.)
        for j in range(h):
            if wd[j] > .4: a, b = int(max(k * w / 4 + 1, x[j] - wd[j])), int(min((k + 1) * w / 4 - 1, x[j] + wd[j] + 1)); d = np.abs(np.arange(a, b) - x[j]) / wd[j]; A[j, a:b] = np.maximum(A[j, a:b], np.clip(1.6 - 1.6 * d, 0, 1)); L[j, a:b] = np.where(d < 1, br * (1 - .45 * d), L[j, a:b])
i = Image.fromarray((np.dstack([L * .55 + .45] * 3 + [A]).clip(0, 1) * 255).astype(np.uint8), 'RGBA'); i.save(f'{ra}_long.png')
# ---- mắt ----
n = 512; x, y = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n)); rr = np.hypot(x, y); an = np.arctan2(y, x); so = nhieu(np.stack([np.cos(an) * 3, np.sin(an) * 3, rr * .9], -1).reshape(-1, 3).astype(F), 2.6, 3).reshape(n, n); m = mx(np.broadcast_to(C('#ffd23a'), (n, n, 3)), C('#ff5a08'), ss(.25, .70, rr + so * .5)); m = mx(m, C('#fff6b0'), ss(.36, .12, rr + so * .3) * .85); m = mx(m, C('#5a1204'), ss(.10, .32, np.abs(so)) * .35); m = mx(m, C('#1a0502'), ss(.72, .86, rr)); khe = np.abs(x) / (.13 * np.sqrt(np.clip(1 - (y / .74) ** 2, 1e-4, 1))) + (np.abs(y) > .74) * 9; m = mx(m, C('#050102'), ss(1.15, .85, khe)); lu(m ** (1 / 2.2), 'mat'); print('ok')
