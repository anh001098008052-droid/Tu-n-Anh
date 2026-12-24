"""BỘ XƯƠNG Thanh Long và HOẠT ẢNH. Mọi xương ở tư thế gốc có trục trùng trục thế giới, nên góc quay đọc thẳng được:
rx > 0 chúi xuống, ry > 0 quay sang trái (+x), rz > 0 nghiêng cánh trái lên. Bên phải (_P) là ảnh gương của bên trái (_T)."""
import numpy as np
from truong import noi, cong
from tac import K, YC, DAI_NGON, G0
from phu import DOT, L3
A = np.array; yc = lambda z: float(noi(A([z]), YC)[0])
XG = [('goc', None, A([0, 0, 0.]))]
def _x(t, c, p): XG.append((t, c, A(p, float)))
_i = {k: i for i, (k, z) in enumerate(DOT)}; _z = [z for _, z in DOT]; I2 = _i['lung2']
_x('lung2', 'goc', (0, yc(.15), .15))
for i in range(I2 - 1, -1, -1): z = (_z[i] + _z[i + 1]) / 2; _x(DOT[i][0], DOT[i + 1][0], (0, yc(z), z))
for i in range(I2 + 1, len(DOT)): z = (_z[i] + _z[i - 1]) / 2; _x(DOT[i][0], DOT[i - 1][0], (0, yc(z), z))
_x('ham', 'dau', G0 + [0, -.09, .30]); S, E, W = (A(K[k]) for k in ('vaiC', 'khuyuC', 'coC')); _r = cong(A([(.175, .06, 1.47), (.42, .10, 1.62), (.80, .22, 1.40), (1.02, .30, .85), (1.10, .18, .20), (1.24, .16, -.35)]) + G0, 41)
def _ngon(i, t): L, an = DAI_NGON[i]; return W + t * L * A([np.cos(an), 0, np.sin(an)]) + [0, .30 * np.sin(np.pi * t * .8) - .22 * t * t, -.28 * np.sin(np.pi * t) * (.4 + i * .25)]
BEN = [('mi', 'dau', G0 + [.272, .172, .600])] + [(f'rau{i + 1}', f'rau{i}' if i else 'dau', _r[i * 10]) for i in range(4)] + [('canhA', 'nguc', S), ('canhB', 'canhA', E)]
for i in range(4): BEN += [(f'n{i + 1}a', 'canhB', W), (f'n{i + 1}b', f'n{i + 1}a', _ngon(i, .36)), (f'n{i + 1}c', f'n{i + 1}b', _ngon(i, .70))]
NAN = [(L3(E, W, .46), A([.42, -.12, -3.55]), 'canhB'), (E + [.02, 0, -.08], A([.12, -.14, -3.15]), 'canhB'), (L3(S, E, .52), A([.05, -.12, -2.95]), 'canhA')]
for i, (p, d, c) in enumerate(NAN): BEN += [(f'nan{i + 1}a', c, p), (f'nan{i + 1}b', f'nan{i + 1}a', p + d * .5 + [0, .2, 0])]
BEN += [('tayV', 'nguc', K['vaiT']), ('tayT', 'tayV', K['khuyuT']), ('banT', 'tayT', K['coT']), ('ngonT', 'banT', K['banT']), ('duiS', 'hong', K['hong']), ('cangS', 'duiS', K['goi']), ('banS', 'cangS', K['gotS']), ('ngonS', 'banS', K['banS'])]
_ben = {b[0] for b in BEN}
for s, h in ((1, '_T'), (-1, '_P')):
    for t, c, p in BEN: _x(t + h, c + h if c in _ben else c, A(p, float) * [s, 1, 1])
TEN = [x[0] for x in XG]; CHA = {x[0]: x[1] for x in XG}; VT = {x[0]: x[2] for x in XG}; SO = {t: i for i, t in enumerate(TEN)}; assert all(c is None or SO[c] < SO[t] for t, c in CHA.items())

# ---- ma trận ----
def Rx(a): c, s = np.cos(a), np.sin(a); return A([[1, 0, 0], [0, c, -s], [0, s, c]])
def Ry(a): c, s = np.cos(a), np.sin(a); return A([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def Rz(a): c, s = np.cos(a), np.sin(a); return A([[c, -s, 0], [s, c, 0], [0, 0, 1.]])
def Rt(u, a): u = u / np.linalg.norm(u); X = A([[0, -u[2], u[1]], [u[2], 0, -u[0]], [-u[1], u[0], 0]]); return np.eye(3) + np.sin(a) * X + (1 - np.cos(a)) * X @ X
G = np.diag([-1, 1, 1]); EY = np.eye(3)
def quat(m):
    from numpy import sqrt
    t = np.trace(m)
    if t > 0: s = sqrt(t + 1) * 2; q = [(m[2, 1] - m[1, 2]) / s, (m[0, 2] - m[2, 0]) / s, (m[1, 0] - m[0, 1]) / s, s / 4]
    else:
        i = int(np.argmax(np.diag(m))); j, k = (i + 1) % 3, (i + 2) % 3; s = sqrt(max(1e-12, 1 + m[i, i] - m[j, j] - m[k, k])) * 2; q = [0, 0, 0, 0]; q[i] = s / 4; q[j] = (m[j, i] + m[i, j]) / s; q[k] = (m[k, i] + m[i, k]) / s; q[3] = (m[k, j] - m[j, k]) / s
    q = A(q); return q / np.linalg.norm(q)
class The_:
    def __init__(s): s.R = {t: EY for t in TEN}; s.d = np.zeros(3)
    def q(s, t, rx=0, ry=0, rz=0): s.R[t] = s.R[t] @ Ry(ry) @ Rx(rx) @ Rz(rz)
    def the(s, t):  # quay và vị trí trong hệ con rồng
        c = CHA[t]
        if c is None: return s.R[t], VT[t] + s.d
        M, p = s.the(c); return M @ s.R[t], p + M @ (VT[t] - VT[c])
    def dat(s, t, M, he=None): s.R[t] = s.the(CHA[t])[0].T @ ((s.the(he)[0] if he else EY) @ M)
    # cổ và đuôi
    def co(s, len_=0., cup=0., quay=0., dau=0., lac=0., ngd=0.):
        """len_: rướn cổ lên, cup: gập nửa trên xuống, quay: ngoái trái, dau: gật thêm ở đầu"""
        for i, w in enumerate((.16, .22, .24, .22, .16)): s.q(('nguc', 'co1', 'co2', 'co3', 'co4')[i], -len_ * w * (0.5 if i == 0 else 1.1))
        for i, w in enumerate((.18, .26, .30, .26)): s.q(('co4', 'co5', 'co6', 'co7')[i], cup * w)
        for i in range(1, 8): s.q(f'co{i}', 0, quay / 7.5, lac / 7)
        s.q('dau', dau, quay * .15, ngd)
    def duoi(s, xuong=0., cong_=0., quet=0., song=0., pha=0., bien=0., bienY=0.):
        for i in range(1, 13):
            k = i / 12; s.q(f'duoi{i}', -xuong * (.34 if i < 4 else 0) + cong_ * (min(1, max(0, i - 3) / 3) / 8), -quet / 12 * (1 + .6 * k) + bien * np.sin(pha - i * song) * (.25 + .75 * k), bien * .5 * np.cos(pha - i * song) * k); s.q(f'duoi{i}', bienY * np.sin(pha * 1. - i * song * 1.1 + 1) * (.3 + .7 * k))
    def duoi_dat(s, quet=0., song=.45, pha=0., bien=0., cao=.42, quen=1.):
        """đuôi thả xuống rồi trườn sát mặt đất, tự bù khi thân nhún hay nghiêng"""
        for i in range(1, 13):
            t = f'duoi{i}'; M, p = s.the(CHA[t]); y = (p + M @ (VT[t] - VT[CHA[t]]))[1]; dich = -2.45 + np.interp(i + 1, [1, 3, 5, 7, 9, 13], [2.35, 1.72, 1.02, cao + .14, cao, cao * .75]) + .05 * np.sin(pha - i * song); a = np.arctan2(dich - y, .72); cur = np.arcsin(np.clip((M @ A([0, 0, -1.]))[1], -1, 1)); s.q(t, np.clip(a - cur, -.42, .42) * quen, -quet / 12 * (1 + .6 * i / 12) + bien * np.sin(pha - i * song) * (.25 + .75 * i / 12))
    def canh(s, e=(0, 0, 0), q=(0, 0), ng=(0, 0, 0, 0), uon=0., nan=(0, 0, 0), xo=0., p=0., chi=None):
        """e: nâng vai, cẳng, ngón; q: thu vai, cẳng về sau; ng: thu từng ngón; uon: cong đầu ngón; nan: vểnh nan màng; xo: xoắn mặt cánh"""
        for h, sg in (('_T', 1), ('_P', -1)):
            if chi and h != chi: continue
            m = (lambda M: M) if sg > 0 else (lambda M: G @ M @ G); d = lambda t, M: s.dat(t + h, m(M), 'nguc'); d('canhA', Rx(p) @ Rz(e[0]) @ Ry(q[0]) @ Rx(xo)); d('canhB', Rx(p) @ Rz(e[1]) @ Ry(q[1]) @ Rx(xo))
            for i, (L, an) in enumerate(DAI_NGON):
                d(f'n{i + 1}a', Rx(p * 1.3) @ Rz(e[2] - i * .03 * np.tanh(e[2] * 5)) @ Ry(ng[i]) @ Rx(xo * .6)); u = A([-np.sin(an), 0, np.cos(an)])
                for x, k in (('b', .9), ('c', 1.1)): s.R[f'n{i + 1}{x}{h}'] = m(Rt(u, uon * k * (1 - i * .08)))
            for i in range(3): r = nan[i]; d(f'nan{i + 1}a', Rz(e[1 if i < 2 else 0] * .55) @ Ry(r[1] if np.ndim(r) else 0) @ Rx((r[0] if np.ndim(r) else r) + p)); s.R[f'nan{i + 1}b{h}'] = Rx((r[0] if np.ndim(r) else r) * .45)
    # chân: đặt bàn chân tới một chỗ
    def chan(s, t, h, F, nga=0., mui=0., ngang=0.):
        """F: chỗ của khớp bàn chân; nga: ngả cổ chân (dương là gót nhấc lên), mui: gập ngón"""
        u, v, w, z = (('tayV', 'tayT', 'banT', 'ngonT') if t == 'T' else ('duiS', 'cangS', 'banS', 'ngonS')); u, v, w, z = u + h, v + h, w + h, z + h; H = s.the(u)[1]; a, b, c = VT[v] - VT[u], VT[w] - VT[v], VT[z] - VT[w]; sg = 1 if h == '_T' else -1; M = Rz(ngang * sg) @ Rx(nga); An = A(F, float) - M @ c; D = An - H; l = np.linalg.norm(D); la, lb = np.linalg.norm(a), np.linalg.norm(b)
        l2 = np.clip(l, abs(la - lb) + .05, (la + lb) * .995); D = D / l; x = (la * la - lb * lb + l2 * l2) / (2 * l2); y = np.sqrt(max(0, la * la - x * x)); cuc = A([.10 * sg, 0, -1. if t == 'T' else 1.]); n = np.cross(D, cuc); n /= np.linalg.norm(n); pv = np.cross(n, D); Kn = H + D * x + pv * y; An = H + D * l2
        def khung(d, n): d = d / np.linalg.norm(d); m = np.cross(n, d); m /= np.linalg.norm(m); return np.stack([d, np.cross(d, m), m], 1)
        n0 = np.cross(b, a) if t == 'T' else np.cross(a, b) * -1; n0 = n0 * np.sign(n0 @ np.cross((a + b), cuc)); n0 /= np.linalg.norm(n0)
        s.dat(u, khung(Kn - H, n) @ khung(a, n0).T); s.dat(v, khung(An - Kn, n) @ khung(b, n0).T); s.dat(w, M); s.dat(z, Rz(ngang * sg) @ Rx(mui))
    def co_chan(s, k=1., n=0.):  # thu chân khi bay
        for h, sg in (('_T', 1), ('_P', -1)): s.q('tayV' + h, .95 * k + n, 0, sg * .10 * k); s.q('tayT' + h, -1.75 * k); s.q('banT' + h, 1.35 * k); s.q('ngonT' + h, .55 * k); s.q('duiS' + h, .85 * k + n, 0, sg * .06 * k); s.q('cangS' + h, .55 * k); s.q('banS' + h, .35 * k); s.q('ngonS' + h, .75 * k)
FT, FS = A(K['banT'], float), A(K['banS'], float); BN = lambda F, h: F * ([1, 1, 1] if h == '_T' else [-1, 1, 1])
XEP = dict(e=(.34, .42, -1.05), q=(.62, -.98), ng=(1.40, 1.12, .82, .50), uon=-.05, nan=((-.30, .10), (-.42, .05), (-.40, 0.)), p=-.10)
XOE = dict(e=(.10, .03, -.04), q=(0, 0), ng=(0, 0, 0, 0), uon=.05, nan=(-.04, -.05, -.05))
def tron(a, b, t):
    f = lambda x, y: tuple(f(i, j) for i, j in zip(*(((x, 0) if not np.ndim(x) else x, (y, 0) if not np.ndim(y) else y)))) if np.ndim(x) or np.ndim(y) else x + (y - x) * t
    r = {}
    for k in set(a) | set(b): x, y = a.get(k, 0), b.get(k, 0); r[k] = tuple(f(i, j) for i, j in zip(x, y)) if np.ndim(x) else f(x, y)
    return r
mem = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); sin, cos, pi = np.sin, np.cos, np.pi; T2 = 2 * pi
def moc(t, *P):
    """đường khóa: ((t, v), ...) nối trơn"""
    from scipy.interpolate import PchipInterpolator
    X, Y = zip(*P); return float(PchipInterpolator(X, Y)(np.clip(t, X[0], X[-1])))
# ---- khung dáng cơ bản ----
def dung4(p, nga=None, ng=0.):
    for h in ('_T', '_P'): p.chan('T', h, BN(FT, h)); p.chan('S', h, BN(FS, h))
def dang_dung(t=0., th=1., len_=1.50, cup=1.38, quay=0., dau=.10):
    p = The_(); a = T2 * t; p.d = A([0, -.05 + .025 * sin(a), 0]) ; p.q('lung2', .02 * sin(a)); p.q('nguc', -.02 * sin(a) * th); p.co(len_ + .05 * sin(a), cup + .05 * sin(a - .5), quay + .05 * sin(a), dau + .03 * sin(a - 1)); p.dd = (.45 + .1 * sin(a), .45, a, .035); w = dict(XEP); w['e'] = (XEP['e'][0] + .03 * sin(a), XEP['e'][1] + .03 * sin(a - .3), XEP['e'][2]); p.canh(**w); p.q('ham', .03 + .02 * sin(a)); return p
def rau(p, a, k=1.):
    for h, s in (('_T', 1), ('_P', -1)):
        for i in range(4): p.q(f'rau{i + 1}{h}', .10 * k * sin(a - i * .8 + (s > 0) * .6), s * .12 * k * sin(a * 1. - i * .9), 0)
def chop(p, k):
    for h in ('_T', '_P'):
        s = 1 if h == '_T' else -1; hh = A([.80, .06, .60]); hh /= np.linalg.norm(hh); u = np.cross([0, 1, 0], hh); u /= np.linalg.norm(u); M = Rt(u, 1.05 * k); p.R['mi' + h] = M if s > 0 else G @ M @ G
def bay_(w, manh=1., nen=None, thu=1., tb=.08):
    """nhịp vỗ: vai đi trước, cẳng và ngón trễ dần, nhịp nâng khép lại, nhịp hạ xòe hết"""
    p = The_(); len2 = max(0, cos(w)) * thu; ha = max(0, -cos(w)); m = manh; p.canh(e=(tb + .02 + .60 * m * sin(w), tb * .6 + .70 * m * sin(w - .50), -.02 + .78 * m * sin(w - 1.0)), q=(.20 * len2, -.42 * len2), ng=(.62 * len2, .52 * len2, .38 * len2, .22 * len2), uon=-.30 * m * cos(w - 1.05), nan=(-.05 + .30 * m * -cos(w - .9), -.05 + .26 * m * -cos(w - .7), -.05 + .20 * m * -cos(w - .5)), xo=.13 * m * -cos(w - .3)); p.d = A([0, -.26 * m * sin(w - .35), 0]); return p
def than_bay(p, w, len_=.42, cup=.50, bien=.05, ln=.5, quay=0., dau=.02, chan=1.):
    p.co(len_ - .07 * sin(w - .8), cup - .10 * sin(w - 1.2), quay, dau); p.duoi(.12, .3, 0, .42, w, bien * .35, bien); p.co_chan(chan, .05 * sin(w)); rau(p, w)
# ---- các đoạn hoạt ảnh: tên -> (độ dài giây, lặp, hàm(u 0..1, t giây)) ----
def d_dung(u, t): p = dang_dung(u * 2 % 1); p.dd = (.45 + .40 * sin(T2 * u), .45, 2 * T2 * u, .05); p.co(0, 0, .16 * sin(T2 * u), 0, 0, .04 * sin(T2 * u)); rau(p, T2 * u * 2); chop(p, max(0, 1 - abs(u - .62) * 40)); return p
def d_nhin(u, t): q = moc(u, (0, 0), (.18, .95), (.42, 1.05), (.60, -.85), (.82, -.95), (1, 0)); g = moc(u, (0, 0), (.3, .12), (.5, -.1), (.75, .1), (1, 0)); p = dang_dung(u, 1, 1.50 + g, 1.38 + g, q, .10); p.q('dau', 0, q * .2, q * -.12); chop(p, max(max(0, 1 - abs(u - .50) * 22), max(0, 1 - abs(u - .1) * 28))); rau(p, T2 * u * 2); return p
def d_chop(u, t): p = The_(); chop(p, sin(pi * u) ** .6); return p
def buoc(p, F, h, ph, s, st, cao_, t, ngang=0., nh=0.):
    ph %= 1; b = BN(F, h).copy()
    if ph < st: k = ph / st; b[2] += s / 2 - s * k; nga = max(0, (k - .72) / .28) ** 1.4 * .75; mui = -nga * .0; b[1] += nga * .10
    else: k = (ph - st) / (1 - st); e = k * k * (3 - 2 * k); b[2] += -s / 2 + s * e; b[1] += cao_ * sin(pi * k) ** .85 + .075 * (1 - k); nga = .75 * (1 - k) ** 2 + 1.0 * sin(pi * k) * .55 - .25 * mem(.6, .95, k) * (1 - mem(.95, 1, k)); mui = 1.0 * sin(pi * min(1, k * 1.15)) * .7
    b[0] *= 1 - ngang; b[1] += nh; p.chan(t, h, b, nga, mui)
def d_di(u, t):
    a = T2 * u; p = The_(); p.d = A([.055 * sin(a), -.13 + .04 * cos(2 * a), 0]); p.q('goc', .012 * sin(2 * a), .035 * sin(a), .035 * sin(a)); p.q('hong', 0, -.09 * sin(a), .05 * sin(a + .4)); p.q('lung1', 0, .05 * sin(a)); p.q('nguc', .02 * cos(2 * a), .08 * sin(a + .5), -.05 * sin(a)); p.co(1.02 + .04 * cos(2 * a), .92 + .06 * cos(2 * a - .8), -.10 * sin(a + .6), .09 + .03 * sin(2 * a)); p.dd = (0, .50, a, .085); w = dict(XEP); w['e'] = (XEP['e'][0] + .05 * cos(2 * a), XEP['e'][1] + .05 * cos(2 * a - .5), XEP['e'][2] + .04 * cos(2 * a - 1)); p.canh(**w)
    for t_, h, ph in (('S', '_T', 0), ('T', '_T', .23), ('S', '_P', .5), ('T', '_P', .73)): buoc(p, FT if t_ == 'T' else FS, h, u + ph, 1.60, .64, .34, t_, .10)
    rau(p, 2 * a); return p
def d_chay(u, t):
    a = T2 * u; p = The_(); g = sin(a); p.d = A([0, -.16 + .20 * sin(a + .6), 0]); p.q('goc', .13 * sin(a - .5)); p.q('lung1', -.13 * cos(a)); p.q('hong', -.17 * cos(a)); p.q('nguc', .10 * cos(a)); p.co(.62 - .16 * sin(a - .4), .52 - .18 * sin(a - .9), 0, .05); p.dd = (.04 * g, .45, a, .03, .95); w = tron(XEP, XOE, .10 + .06 * sin(a)); p.canh(**w)
    for t_, h, ph in (('S', '_T', .0), ('S', '_P', .12), ('T', '_T', .50), ('T', '_P', .63)): buoc(p, FT if t_ == 'T' else FS, h, u + ph, 2.10, .34, .62, t_, .12)
    rau(p, a, 1.6); return p
def d_vo(u, t): w = T2 * u; p = bay_(w); than_bay(p, w); return p
def d_leo(u, t): w = T2 * u; p = bay_(w, 1.22, thu=1.15, tb=.14); p.q('goc', -.10); than_bay(p, w, .22, .16, .07, chan=.8); return p
def d_luon(u, t): a = T2 * u; p = The_(); p.canh(e=(.15 + .03 * sin(a), .05 + .035 * sin(a - .6), -.02 + .05 * sin(a - 1.2)), q=(.03, -.04), ng=(.05, .03, .02, 0), uon=.10 + .03 * sin(2 * a), nan=(.03 * sin(2 * a), .03 * sin(2 * a + 1) - .03, -.04), xo=.02 * sin(a)); p.d = A([0, .06 * sin(a), 0]); than_bay(p, a, .36, .42, .045); return p
def d_nhanh(u, t): w = T2 * u; p = bay_(w, .55, thu=.6, tb=.0); q = The_(); s = .42; p.canh(e=(.05 + .30 * sin(w), -.02 + .36 * sin(w - .5), -.08 + .42 * sin(w - 1)), q=(.34 + .10 * max(0, cos(w)), .12 - .16 * max(0, cos(w))), ng=(.62, .50, .36, .22), uon=-.16 * cos(w - 1.05) + .03, nan=((.10 * -cos(w - .9), .16), (.10 * -cos(w - .7), .12), (.08 * -cos(w - .5), .06)), xo=.08 * -cos(w - .3)); p.d *= .6; than_bay(p, w, .10, .12, .06, dau=.0, chan=1.05); return p
def d_nga(sg):
    def f(u, t):
        a = T2 * u; p = The_()
        for h, s in (('_T', 1), ('_P', -1)): k = s * sg; p.canh(e=(.14 + .05 * sin(a) - .12 * k, .04 + .05 * sin(a - .6) - .10 * k, -.03 + .06 * sin(a - 1.2) - .06 * k), q=(.02 + .10 * max(0, k), -.04 - .16 * max(0, k)), ng=tuple(x * (.05 + .22 * max(0, k)) for x in (1, .8, .6, .4)), uon=.12 + .06 * k, nan=(.05, .03, .0), xo=.16 * k, chi=h)
        than_bay(p, a, .34, .40, .04, quay=.62 * sg); p.duoi(0, 0, -.75 * sg, .3, a, .0); p.q('dau', 0, .15 * sg, -.22 * sg); return p
    return f
def d_bo(u, t): a = T2 * u; p = The_(); r = .02 * sin(a * 3); p.canh(e=(.18 + r, .10 + r, -.22 + r), q=(.66, -.52), ng=(1.18, .96, .72, .46), uon=-.03 + .02 * sin(a * 4), nan=((.0 + r, .22), (-.05, .14), (-.06, .06)), xo=0); than_bay(p, a * 2, .02, .06, .035, chan=1.12); return p
def d_cat(u, t):  # nhún, bật, nhịp vỗ lớn đầu tiên
    n = moc(t, (0, 0), (.32, 1), (.55, -.2), (.7, 0), (1.7, 0)); bat = mem(.42, .75, t); w = moc(t, (.0, .4), (.36, pi / 2 - .1), (.72, 3 * pi / 2 - .3), (1.08, 5 * pi / 2), (1.7, 2 * T2)); mo = mem(.02, .34, t); f = bay_(w, 1.28, thu=1.1, tb=.12); d = The_(); d.d = A([0, -.05 - .62 * n, .10 * n]); d.q('goc', .10 * n - .34 * bat * (1 - mem(1.1, 1.7, t))); d.co(1.50 - .75 * n - 1.05 * bat, 1.38 - .92 * bat - .4 * n, 0, .1); d.duoi(.12 * bat, 0, 0, .42, w, .02 * bat, .06 * bat); d.dd = (0, .42, w, 0, .5, 1 - bat); x = tron(XEP, dict(e=(.72, .80, .55), q=(.04, -.06), ng=(.1, .08, .05, .02), uon=.1, nan=(-.1, -.1, -.1)), mo)
    if t < .36: d.canh(**x)
    else: k = mem(.36, .46, t); [d.R.__setitem__(b, tr_(d.R[b], f.R[b], 1)) for b in TEN if b.split('_')[0][:2] in ('ca', 'n1', 'n2', 'n3', 'n4', 'na')]
    if bat <= .02: dung4(d)
    else:
        q = The_(); q.R = dict(d.R); q.d = d.d; e = mem(.42, .62, t)
        for h in ('_T', '_P'): a = BN(FT, h) + [0, -.25 * e, -.35 * e]; b = BN(FS, h) + [0, -.35 * e, -.55 * e]; d.chan('T', h, a, .5 * e, .6 * e); d.chan('S', h, b, .7 * e, .8 * e)
        q.co_chan(1.); k = mem(.62, 1.25, t); [d.R.__setitem__(b, tr_(d.R[b], q.R[b] @ EY if 0 else thu_chan().R[b], k)) for b in TEN if b[:4] in ('tayV', 'tayT', 'banT', 'ngon', 'duiS', 'cang', 'banS')]; d.d = d.d * (1 - bat) + f.d * bat
    rau(d, w); return d
def thu_chan(): p = The_(); p.co_chan(1.); return p
def tr_(a, b, t):
    p, q = quat(a), quat(b); q = q if p @ q >= 0 else -q; r = p + (q - p) * t; r /= np.linalg.norm(r); x, y, z, w = r; return A([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def tr_the(a, b, k, bo=None):
    p = The_(); p.d = a.d + (b.d - a.d) * k
    for t in TEN: p.R[t] = tr_(a.R[t], b.R[t], k) if bo is None or bo(t) else a.R[t]
    return p
def d_ham(u, t):  # hãm lại giữa trời trước khi chạm đất: thân ngửa, cánh đập mạnh ra trước, chân thò xuống (lặp)
    w = T2 * u; p = bay_(w, 1.05, thu=.9, tb=.26); p.q('goc', -.42 + .06 * sin(w)); p.co(.50, 1.05, 0, .28); p.duoi(-.15, .5, 0, .42, w, .02, .05)
    for h, s in (('_T', 1), ('_P', -1)): p.q('tayV' + h, -.25 + .05 * sin(w), 0, s * .10); p.q('tayT' + h, -.45); p.q('banT' + h, .55); p.q('ngonT' + h, .25); p.q('duiS' + h, -.10 + .05 * sin(w)); p.q('cangS' + h, .22); p.q('banS' + h, .20); p.q('ngonS' + h, .30)
    rau(p, w); return p
def d_dap(u, t):  # chạm đất: chân sau trước, chân trước hạ theo, cánh vẫy một nhịp rồi xếp lại
    n = moc(t, (0, .10), (.20, 1), (.55, .35), (.9, -.05), (1.6, 0)); ng = moc(t, (0, -.42), (.22, -.20), (.45, .06), (.8, 0), (1.6, 0)); p = The_(); p.d = A([0, -.05 - .55 * n + .5 * max(0, -ng), .06 * n]); p.q('goc', ng); p.co(1.50 - .45 * n, 1.38 - .05 * n, 0, .1 + .12 * n); p.duoi(-.15 * (1 - mem(0, .5, t)), .1, 0, .42, t * 5, 0, .05 * (1 - mem(.3, 1, t))); p.dd = (.45 * mem(.6, 1.6, t), .42, t * 5, .035 * mem(.3, 1, t), .42, mem(0, .5, t)); lat = dict(e=(moc(t, (0, .75), (.30, -.05), (.55, .25), (1.6, .3)), moc(t, (0, .75), (.36, -.12), (.6, .3), (1.6, .3)), moc(t, (0, .5), (.42, -.25), (.7, .0), (1.6, 0))), q=(0, 0), ng=(0, 0, 0, 0), uon=moc(t, (0, .2), (.25, .3), (.5, -.1), (1.6, 0)), nan=(.1, .1, .1)); p.canh(**tron(lat, XEP, mem(.50, 1.45, t))); k = mem(0, .34, t)
    for h in ('_T', '_P'): p.chan('S', h, BN(FS, h) + [0, 0, .0], .25 * (1 - k)); p.chan('T', h, BN(FT, h) + [0, .85 * (1 - k), .30 * (1 - k)], -.35 * (1 - k), .5 * (1 - k))
    rau(p, t * 6); return p
TREN = ('co', 'dau', 'ham', 'mi', 'rau', 'nguc')
def d_gam(u, t): k = mem(0, .35, t) * (1 - mem(1.85, 2.4, t)); r = sin(t * 46) * .022 * k * mem(.4, .5, t); p = The_(); g = moc(t, (0, 0), (.38, -.55), (.62, .75), (1.8, .65), (2.4, 0)); p.co(1.40 - .55 * g, 1.28 - .95 * max(g, 0) + .3 * min(g, 0), .12 * sin(t * 3) * k, .08 - .28 * max(0, g) + r); p.q('ham', moc(t, (0, .04), (.38, .05), (.60, .78), (1.75, .72), (2.2, .04), (2.4, .04)) + r * 1.5); rau(p, t * 9, 1 + 2 * k); chop(p, .25 * k); return p
def d_phun(u, t): k = moc(t, (0, 0), (.42, -1), (.62, 1), (2.0, 1), (2.5, 0)); p = The_(); r = sin(t * 38) * .012 * max(k, 0); p.co(.62 + .45 * max(-k, 0) - .40 * max(k, 0), .62 + .55 * max(-k, 0) - .50 * max(k, 0), 0, .05 + r); p.q('nguc', .06 * k); p.q('ham', moc(t, (0, .03), (.42, .10), (.58, .72), (2.0, .66), (2.4, .03), (2.5, .03)) + r); rau(p, t * 8, 1 + max(k, 0)); return p
def d_vuot(u, t):
    p = dang_dung(0); k = moc(t, (0, 0), (.30, 1), (.46, 1.2), (.62, .2), (1.1, 0)); d = moc(t, (0, 0), (.34, 0), (.52, 1), (.75, .6), (1.1, 0)); p = dang_dung(0, 1, 1.50 - .8 * d, 1.38 - .8 * d, -.35 * k + .5 * d); p.d += A([-.10 * k, -.05 * k, -.18 * k + .45 * d]); p.q('goc', -.12 * k + .12 * d, .16 * k - .30 * d, -.08 * k); w = dict(XEP); p.canh(**tron(XEP, dict(e=(.55, .55, .2), q=(.1, -.2), ng=(.3, .2, .1, .1), uon=0, nan=(0, 0, 0)), .55 * max(k, 0)))
    for h in ('_T', '_P'): p.chan('S', h, BN(FS, h))
    p.chan('T', '_P', BN(FT, '_P')); p.chan('T', '_T', BN(FT, '_T') + [moc(t, (0, 0), (.32, .55), (.52, -.55), (.75, -.35), (1.1, 0)), moc(t, (0, 0), (.32, 1.55), (.52, .85), (.72, .05), (1.1, 0)), moc(t, (0, 0), (.32, .25), (.52, 1.25), (.75, .60), (1.1, 0))], moc(t, (0, 0), (.32, -.9), (.52, .1), (.75, .2), (1.1, 0)), moc(t, (0, 0), (.32, -.7), (.52, .9), (.8, .1), (1.1, 0))); p.q('ham', .5 * mem(.3, .45, t) * (1 - mem(.6, .9, t))); return p
def d_trung(u, t): k = moc(t, (0, 0), (.10, 1), (.28, .45), (.6, 0)); p = The_(); p.co(1.40 + .25 * k, 1.28 - .65 * k, .55 * k, .08 - .3 * k, 0, .25 * k); p.q('nguc', -.12 * k, .14 * k, .10 * k); p.q('ham', .5 * k); chop(p, min(1, k * 1.3)); rau(p, t * 14, 1 + k); return p
def d_chet(u, t):
    k = mem(.2, 1.5, t); v = moc(t, (0, 0), (.35, -.35), (1.1, .9), (1.35, 1.04), (1.6, 1), (3.2, 1)); p = The_(); p.d = A([.10 * k, -.05 - 1.42 * max(v, 0) + .1 * min(v, 0), 0]); p.q('goc', .05 * k * (1 - k) * 4, 0, .10 * k); p.co(1.50 * (1 - k) + .25 * max(0, -v) - .10 * k, 1.38 * (1 - k) - .22 * k, .55 * k, .10 - .05 * k, .2 * k, .35 * k); p.dd = (.45 + .6 * k, .4, 0, 0, .42 - .12 * k); p.canh(**tron(XEP, dict(e=(-.02, -.20, -.22), q=(.35, -.25), ng=(.55, .45, .35, .2), uon=-.05, nan=(-.0, -.0, -.0)), mem(.5, 1.7, t)))
    for h, s in (('_T', 1), ('_P', -1)): p.chan('T', h, BN(FT, h) + [s * .55 * k, .0, .75 * k], 0, 0, .1 * k); p.chan('S', h, BN(FS, h) + [s * .60 * k, .0, .35 * k], 0, 0, .1 * k)
    p.q('ham', .30 * mem(.2, .5, t) * (1 - mem(1.3, 2., t)) + .10 * k); chop(p, mem(1.3, 2.3, t)); return p
CANH = lambda b: b[:4] in ('canh', 'nan1', 'nan2', 'nan3') or b[:2] in ('n1', 'n2', 'n3', 'n4')
def d_tram(u, t):  # Thiên Long Trảm: vung cả hai cánh lên cao rồi bổ xuống, thân quăng theo
    k = moc(t, (0, 0), (.42, 1), (.60, -1), (.85, -.7), (1.3, 0)); p = The_(); p.canh(e=(.15 + .85 * k, .05 + 1.0 * k, .0 + 1.05 * moc(t - .05, (0, 0), (.42, 1), (.60, -1), (.85, -.7), (1.3, 0))), q=(.05, -.05), ng=(.05, 0, 0, 0), uon=moc(t, (0, 0), (.4, .15), (.52, .45), (.7, -.2), (1.3, 0)), nan=(-.25 * k, -.2 * k, -.15 * k), xo=-.15 * k); p.q('lung1', -.10 * k); p.q('nguc', -.18 * k); p.co(.55 + .5 * k, .55 + .35 * k, 0, .05 + .15 * -k); p.duoi(.1 - .2 * k, .3 - 1.2 * k, 0, .4, t * 6, 0, .05); p.q('ham', .5 * mem(.45, .58, t) * (1 - mem(.9, 1.2, t))); rau(p, t * 9); return p
def d_ho(u, t):  # Long Thần Hộ Thể: khép cánh ôm về trước rồi bung ra
    k = moc(t, (0, 0), (.5, 1), (.95, 1), (1.2, -.35), (1.7, 0)); a = dict(e=(.05, -.25, -.55), q=(-.62, -1.05), ng=(-.75, -.55, -.35, -.2), uon=-.30, nan=(-.45, -.5, -.45)); b = dict(e=(.35, .35, .3), q=(0, 0), ng=(0, 0, 0, 0), uon=.12, nan=(0, 0, 0)); p = The_(); p.canh(**(tron(XOE, a, k) if k >= 0 else tron(XOE, b, -k / .35))); p.co(.42 + .35 * k, .50 + .55 * k, 0, .1 * k); p.q('ham', .4 * mem(1.0, 1.15, t) * (1 - mem(1.35, 1.65, t))); chop(p, mem(.2, .5, t) * (1 - mem(.9, 1.1, t))); rau(p, t * 7); return p
def d_no(u, t):  # Cửu Thiên Long Nộ: ngẩng trời gầm, cánh dựng cao rồi giáng xuống
    k = moc(t, (0, 0), (.7, 1), (1.9, 1.05), (2.15, -.8), (2.6, -.3), (3.1, 0)); r = sin(t * 44) * .018 * mem(.6, .8, t) * (1 - mem(1.9, 2.2, t)); p = The_(); p.q('goc', -.30 * max(k, 0) + .10 * min(k, 0)); p.canh(e=(.15 + .75 * k + r, .05 + .78 * k + r, .55 * k), q=(-.05, .04), ng=(-.05, -.02, .04, .08), uon=.16 * k + r * 2, nan=(-.12 * k, -.1 * k, -.1 * k)); p.co(.55 + .75 * k, .55 - .75 * max(k, 0), 0, .05 - .35 * max(k, 0) + r); p.duoi(.1, .3 + .9 * k, .5 * sin(t * 2.4), .42, t * 5, .05); p.q('ham', moc(t, (0, .03), (.55, .08), (.8, .80), (2.0, .74), (2.5, .05), (3.1, .03)) + r); rau(p, t * 10, 2); return p
def d_duoi(u, t):  # quật đuôi
    k = moc(t, (0, 0), (.35, -1), (.68, 1.35), (.95, .8), (1.4, 0)); p = dang_dung(0, 1, 1.0, .95, .75 * k); p.q('goc', 0, -.35 * k); p.dd = (-2.3 * k, .5, t * 4, .02, 1.05); p.canh(**tron(XEP, XOE, .35 * min(1, abs(k))))
    for h in ('_T', '_P'): p.chan('T', h, Ry(-.18 * k) @ BN(FT, h)); p.chan('S', h, Ry(-.18 * k) @ BN(FS, h))
    return p
DOAN = dict(dung=(6., 1, d_dung), nhin=(5., 0, d_nhin), chop=(.26, 0, d_chop), di=(1.16, 1, d_di), chay=(.66, 1, d_chay), vo=(1.0, 1, d_vo), leo=(.86, 1, d_leo), luon=(4., 1, d_luon), nhanh=(.62, 1, d_nhanh), nga_T=(2.4, 1, d_nga(1)), nga_P=(2.4, 1, d_nga(-1)), bo=(2., 1, d_bo), cat=(1.7, 0, d_cat), ham=(.80, 1, d_ham), dap=(1.6, 0, d_dap), gam=(2.4, 0, d_gam), phun=(2.5, 0, d_phun), vuot=(1.1, 0, d_vuot), trung=(.6, 0, d_trung), chet=(3.2, 0, d_chet), tram=(1.3, 0, d_tram), ho=(1.7, 0, d_ho), no=(3.1, 0, d_no), quat=(1.4, 0, d_duoi))
FPS = 30
def nuong(ten):
    d, lap, f = DOAN[ten]; n = max(2, round(d * FPS) + 1); Q = np.zeros((n, len(TEN), 4)); D = np.zeros((n, 3))
    for i in range(n):
        u = i / (n - 1); p = f(u % 1 if lap else u, u * d); hasattr(p, 'dd') and p.duoi_dat(*p.dd); D[i] = p.d; Q[i] = [quat(p.R[t]) for t in TEN]
    for i in range(1, n): s = (Q[i] * Q[i - 1]).sum(1) < 0; Q[i][s] *= -1
    return d, n, Q, D
# ---- trọng số cho thân, đầu ----
def mem_(a, b, x): return mem(a, b, x)
def ts_than(p, f=None):
    """trọng số da thân: sống theo z, chi theo trục, vai và hông chuyển mềm"""
    from phu import song
    n = len(p); M = np.zeros((n, len(TEN)))
    for k, w in song(p[:, 2]).items(): M[:, SO[k]] = w
    q = p * [1, 1, 1]; sgn = p[:, 0] >= -1e-6; q[:, 0] = np.abs(q[:, 0]); U = [A([np.cos(a), 0, np.sin(a)]) for _, a in DAI_NGON]
    for Cx, ten, ch, dk in (([S, E, W, W + [.5, 0, -.2]], ('canhA', 'canhB', None), 0, (q[:, 1] > .02) & (q[:, 0] > .3)), ([K['vaiT'], K['khuyuT'], K['coT'], K['banT'], A(K['ngonT']) + [0, 0, .3]], ('tayV', 'tayT', 'banT', 'ngonT'), 1, (q[:, 2] > -.35) & (q[:, 1] < .25)), ([K['hong'], K['goi'], K['gotS'], K['banS'], A(K['ngonS']) + [0, 0, .3]], ('duiS', 'cangS', 'banS', 'ngonS'), 2, (q[:, 2] <= -.35) & (q[:, 2] > -2.9) & (q[:, 1] < .40))):
        Cx = [A(c, float) for c in Cx]; best = np.full(n, 9.); Lk = np.zeros((n, len(ten))); s0 = 0.; sx = np.zeros(n); tong = [0.]
        for i in range(len(Cx) - 1): d = Cx[i + 1] - Cx[i]; l = np.linalg.norm(d); t = np.clip((q - Cx[i]) @ d / l ** 2, 0 if i else -.6, 1); r = np.linalg.norm(q - Cx[i] - t[:, None] * d, axis=1) + (0 if i else 0); m = r < best; best = np.where(m, r, best); sx = np.where(m, s0 + t * l, sx); s0 += l; tong.append(s0)
        rong = (.24, .13, .13)[ch]
        for i in range(len(ten)): a = np.ones(n) if i == 0 else mem(tong[i] - rong, tong[i] + rong, sx); b = np.zeros(n) if i == len(ten) - 1 else mem(tong[i + 1] - rong, tong[i + 1] + rong, sx); Lk[:, i] = a - b if i else 1 - b
        g = mem(-.30, .42, sx) * mem(.28, .72, q[:, 0]) if ch == 0 else mem(-.10, .62, sx) * mem(.08, .42, q[:, 0]); g = g * dk * mem((1.0, .75, 1.0)[ch], (.55, .45, .6)[ch], best) if ch else g * dk
        if ch: g = np.where(sx > .95, dk * 1., g)
        else: g = np.where(q[:, 0] > 1.15, 1., g)
        M *= (1 - g)[:, None]
        for i, t in enumerate(ten):
            for h, m in (('_T', sgn), ('_P', ~sgn)):
                if t: M[:, SO[t + h]] += g * Lk[:, i] * m
                else:
                    an = np.arctan2(q[:, 2] - W[2], np.maximum(q[:, 0] - W[0], .02)); w = np.exp(-((an[:, None] - A([a for _, a in DAI_NGON])) / .16) ** 2) + 1e-6; w /= w.sum(1, keepdims=True)
                    for j in range(4): M[:, SO[f'n{j + 1}a{h}']] += g * Lk[:, i] * m * w[:, j]
    if f is not None:  # làm mượt trên lưới
        from scipy.sparse import coo_matrix, diags
        e = np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); B = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); B = ((B + B.T) > 0).astype(float); B = diags(1 / np.maximum(1, np.asarray(B.sum(1)).ravel())) @ B
        for _ in range(4): M = .45 * M + .55 * (B @ M)
    return M / M.sum(1, keepdims=True)
def ts_dau(p): from phu import song; M = np.zeros((len(p), len(TEN))); [M.__setitem__((slice(None), SO[k]), w) for k, w in song(p[:, 2]).items()]; return M
