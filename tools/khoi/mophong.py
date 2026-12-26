"""Mô phỏng khói lửa ba chiều rồi nướng thành ảnh động 8x8 khung, kèm độ sáng theo từng hướng đèn.
   python3 mophong.py no|bui|khoi|lua <thư mục ra> [cạnh lưới] [cạnh khung]
   Ảnh a: R sáng từ phải, G sáng từ trái, B sáng từ trên. Ảnh b: R sáng từ phía người xem, G độ đặc, B độ nóng. JPEG 4:4:4 để ba kênh không lẫn nhau.
   Cách giải: Navier-Stokes không nén, dời ngược dòng (MacCormack), áp suất bằng FFT, bù xoáy, lực nổi theo nhiệt."""
import sys, numpy as np, numba as nb
from scipy import ndimage as nd
from PIL import Image
KIEU, RA = sys.argv[1], sys.argv[2]; N = int(sys.argv[3]) if len(sys.argv) > 3 else 128; PX = int(sys.argv[4]) if len(sys.argv) > 4 else 192
rg = np.random.default_rng({'no': 5, 'bui': 11, 'khoi': 23, 'lua': 31}[KIEU]); f4 = np.float32

@nb.njit(parallel=True, fastmath=True)
def lay(q, X, Y, Z):
    n = q.shape[0]; r = np.empty_like(q)
    for i in nb.prange(n):
        for j in range(n):
            for k in range(n):
                x = min(max(X[i, j, k], 0.), n - 1.001); y = min(max(Y[i, j, k], 0.), n - 1.001); z = min(max(Z[i, j, k], 0.), n - 1.001)
                a = int(x); b = int(y); c = int(z); u = x - a; v = y - b; w = z - c
                r[i, j, k] = ((q[a, b, c] * (1 - u) + q[a + 1, b, c] * u) * (1 - v) + (q[a, b + 1, c] * (1 - u) + q[a + 1, b + 1, c] * u) * v) * (1 - w) + ((q[a, b, c + 1] * (1 - u) + q[a + 1, b, c + 1] * u) * (1 - v) + (q[a, b + 1, c + 1] * (1 - u) + q[a + 1, b + 1, c + 1] * u) * v) * w
    return r
I = np.stack(np.meshgrid(*[np.arange(N, dtype=f4)] * 3, indexing='ij'))  # trục 0 ngang, 1 cao, 2 sâu
def doi(q, V, dt, net=1):
    L, T = I - V * dt, I + V * dt; a = lay(q, L[0], L[1], L[2]); 
    if not net: return a
    b = lay(a, T[0], T[1], T[2]); r = a + .5 * (q - b); lo = nd.minimum_filter(q, 3); hi = nd.maximum_filter(q, 3)
    return np.clip(r, lay(lo, L[0], L[1], L[2]), lay(hi, L[0], L[1], L[2])).astype(f4)
K = [np.fft.fftfreq(N) * 2 * np.pi, np.fft.fftfreq(N) * 2 * np.pi, np.fft.rfftfreq(N) * 2 * np.pi]; KX, KY, KZ = np.meshgrid(*K, indexing='ij'); K2 = KX**2 + KY**2 + KZ**2; K2[0, 0, 0] = 1
from scipy import fft as sf
def chieu(V, ph=None):  # bỏ phần nén; ph là độ phình cho phép (vụ nổ)
    F = [sf.rfftn(v, workers=2) for v in V]; d = 1j * (KX * F[0] + KY * F[1] + KZ * F[2]); 
    if ph is not None: d = d - sf.rfftn(ph, workers=2)
    p = -d / K2; return np.stack([sf.irfftn(F[i] - 1j * k * p, s=(N,) * 3, workers=2) for i, k in enumerate((KX, KY, KZ))]).astype(f4)
def on(k, t=1.7):  # nhiễu xoáy
    w = sf.rfftn(rg.standard_normal((N,) * 3).astype(f4)); r = np.sqrt(K2); w *= np.exp(-((r - k) / (k * .6))**2) ; q = sf.irfftn(w, s=(N,) * 3); return (q / q.std()).astype(f4)
def xoay(V, e, dt):
    g = lambda a, i: (np.roll(a, -1, i) - np.roll(a, 1, i)) * .5
    W = np.stack([g(V[2], 1) - g(V[1], 2), g(V[0], 2) - g(V[2], 0), g(V[1], 0) - g(V[0], 1)]); m = np.sqrt((W**2).sum(0)); G = np.stack([g(m, i) for i in range(3)]); G /= np.sqrt((G**2).sum(0)) + 1e-4
    return V + e * dt * np.cross(G, W, axis=0)
Q = N / 64  # vận tốc và lực viết cho lưới 64, nhân lên theo cạnh lưới
c = (N - 1) / 2; X, Y, Z = (I[0] - c) / N, I[1] / N, (I[2] - c) / N; R2 = X**2 + Z**2
V = np.zeros((3, N, N, N), f4); D = np.zeros((N,) * 3, f4); H = np.zeros((N,) * 3, f4)
def hut(a):  # làn đệm ở mép để không chạm khung
    e = np.minimum(np.minimum(I[0], N - 1 - I[0]), np.minimum(I[2], N - 1 - I[2])) ; e = np.minimum(e, N - 1 - I[1]); return a * np.clip((e - 2) / (N * .07), 0, 1)
SAN = np.clip((I[1] - N * .045) / 2, 0, 1)  # mặt đất
n1, n2, n3 = on(.22 / Q), on(.5 / Q), on(1.0 / Q)
def ong(k): return np.stack([on(k) for _ in range(3)])
r0 = np.sqrt(R2 + 1e-5); G0 = np.arctan2(Z, X)
if KIEU == 'no':
    r = np.sqrt(R2 + (Y - .10)**2 * 1.2); g = np.clip((.080 + .014 * n1 + .024 * n2 + .012 * n3 - r) / .02, 0, 1); D = (g * 2.4).astype(f4); H = (g * (1.5 + .5 * n2)).clip(0).astype(f4)
elif KIEU == 'bui':
    r = np.sqrt(R2 + (Y - .05)**2 * 5); g = np.clip((.12 + .035 * n1 + .03 * n2 + .015 * n3 - r) / .025, 0, 1); D = (g * 2.2).astype(f4)
elif KIEU == 'khoi':
    r = np.sqrt(R2 + (Y - .5)**2); g = np.clip((.16 + .045 * n1 + .03 * n2 + .015 * n3 - r) / .13, 0, 1); D = (g * 1.3).astype(f4)
KH, BUOC = 64, 3
W1, W2 = ong(.3 / Q), ong(.6 / Q)
def nguon(t):
    global V, D, H; ph = None
    if KIEU == 'no':
        s = max(0, 1 - t / .16)**1.4; g = np.exp(-(R2 + (Y - .10)**2) / .010); ph = (g * s * .30 * (1 + .25 * n1 + 1.0 * n2)).clip(0).astype(f4)
        if t < .10: V += (D.clip(0, 1) * (W1 * .10 + W2 * .24) * Q * s).astype(f4)
        if t < .16: q = np.clip(D, 0, 1) * np.clip(H, 0, 1); D += (q * .10).astype(f4)
    if KIEU == 'bui':
        s = max(0, 1 - t / .16)**1.4; g = np.exp(-(R2 + (Y - .03)**2 * 3) / .010); ph = (g * s * .24 * (1 + .9 * n1 + .8 * n2)).clip(0).astype(f4)
        if t < .14: V += (D.clip(0, 1) * (W1 * .22 + W2 * .16) * Q * s).astype(f4); q = np.clip(D, 0, 1); V[1] += (q * s * np.clip(n1 + n2, 0, 2) * .20 * Q).astype(f4); D += (q * .07).astype(f4)
    if KIEU == 'khoi' and t < .2: V += (W1 * .010 + W2 * .006) * Q
    if KIEU == 'lua':
        lat = lambda n, v: lay(n, I[0], ((I[1] - t * v * N) % (N - 2)).astype(f4), I[2]); q, z = lat(n2, 7), lat(n1, 5); g = np.clip((.080 + .012 * z + .024 * q - np.sqrt(R2 + (Y - .09)**2 * 1.8)) / .02, 0, 1); H = np.maximum(H, (g * 1.5).astype(f4)); D = np.maximum(D, (g * .6).astype(f4)); V[0] += (g * (q - z * .3) * .10 * Q).astype(f4); V[2] += (g * q * .10 * Q).astype(f4); V[0] -= (X * .035 * Q).astype(f4) * np.clip(Y * 2.5, 0, 1); V[2] -= (Z * .035 * Q).astype(f4) * np.clip(Y * 2.5, 0, 1)
    return ph
ra = []; khoiD = KH + (22 + 26 if KIEU == 'lua' else 0)
for f in range(khoiD):
    for b in range(BUOC):
        t = (f + b / BUOC) / KH; dt = .7
        ph = nguon(t); noi = {'no': .075, 'bui': .003, 'khoi': .002, 'lua': .115}[KIEU] * Q
        V[1] += dt * (noi * H - ({'no': -.0012, 'lua': .002, 'khoi': 0, 'bui': .008}[KIEU] * Q) * D); V = xoay(V, {'no': .30, 'bui': .22, 'khoi': .16, 'lua': .5}[KIEU] * (1 if KIEU == 'lua' else max(0, 1 - t * 1.5)), dt).astype(f4)
        V[1] = np.where((I[1] < N * .045) & (V[1] < 0), 0, V[1]); V = chieu(V, ph); V[1] = np.where((I[1] < N * .045) & (V[1] < 0), 0, V[1]).astype(f4); V *= ({'no': .955, 'bui': .945, 'khoi': .955, 'lua': .99}[KIEU] if t < .3 or KIEU == 'lua' else .985); V = np.clip(V, -5 * Q, 5 * Q)
        V = np.stack([doi(v, V, dt, 1) for v in V]); D = doi(D, V, dt, KIEU == 'lua' or t < .3 or b == 0 and t < .6); H = doi(H, V, dt)
        H *= {'no': .968, 'lua': .957}.get(KIEU, 1); H = np.clip(H - (.003 if KIEU == 'no' else .008), 0, 3); D = hut(D * {'no': .996 - .022 * t, 'bui': .994 - .03 * t, 'khoi': .993 - .02 * t, 'lua': .965}[KIEU]).astype(f4)
    ra.append((D.copy(), H.copy()) if KIEU == 'lua' else None)
    if KIEU != 'lua': ra[-1] = (D.astype(np.float16), H.astype(np.float16))
    if f % 16 == 0: print(KIEU, f, float(D.max()), float(H.max()), float(np.abs(V).max()), flush=True)
if KIEU == 'lua':  # nối vòng: trộn đoạn cuối vào đoạn đầu
    m = 22; L = ra; ra = []; 
    for f in range(KH):
        a = L[f + m + 26]
        if f >= KH - m: u = (f - (KH - m) + 1) / (m + 1); u = u * u * (3 - 2 * u); b0 = L[f - (KH - m) + 26]; a = tuple((p * (1 - u) + q * u) for p, q in zip(a, b0))
        ra.append(a)
s = {'no': 6, 'bui': 6, 'khoi': 5, 'lua': 2}[KIEU] / (N / 10); A = np.zeros((PX * 8, PX * 8, 3), f4); B = np.zeros_like(A)
def tu(d, tr, nguoc):  # quang trình từ nguồn sáng tới từng ô
    q = np.flip(d, tr) if nguoc else d; q = np.cumsum(q, tr) - q * .5; return np.flip(q, tr) if nguoc else q
for f, (d, h) in enumerate(ra):
    d = d.astype(f4); h = h.astype(f4); Tn = np.exp(-s * tu(d, 2, 0)); w = Tn * (1 - np.exp(-s * d)); al = 1 - np.exp(-s * d.sum(2)); m = nd.gaussian_filter(d, N / 40)
    def sg(tr, ng): 
        q = tu(d, tr, ng) * .55 + tu(m, tr, ng) * .45; e = .52 * np.exp(-s * .62 * q) + .33 * np.exp(-s * .2 * q) + .15 * np.exp(-s * .06 * q); return (w * e).sum(2) / np.maximum(al, .02)
    K4 = [sg(0, 1), sg(0, 0), sg(1, 1), sg(2, 0)]; nong = (np.exp(-s * .55 * tu(d, 2, 0)) * np.clip(h, 0, 2)**1.6).sum(2) * (3.4 if KIEU == 'lua' else 3.2) / N * 4
    def kh(q): 
        q = np.flip(q.T, 0); return nd.zoom(q, PX / N, order=3 if PX > N else 1)
    y, x = (f // 8) * PX, (f % 8) * PX; vm = np.minimum(np.arange(PX), np.arange(PX)[::-1]); vm = np.clip(vm / 5, 0, 1); vm = vm[:, None] * vm[None]
    A[y:y + PX, x:x + PX] = np.stack([kh(k) for k in K4[:3]], -1); B[y:y + PX, x:x + PX] = np.stack([kh(K4[3]), kh(al) * vm, np.sqrt(np.clip(kh(nong), 0, 1)) * vm], -1)
for t, q in (('a', A), ('b', B)): Image.fromarray((np.clip(q, 0, 1) * 255 + .5).astype('u1')).save(f'{RA}/{KIEU}_{t}.jpg', quality=88, subsampling=0, optimize=True)
