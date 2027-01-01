"""ĐÓNG GÓI NHÂN VẬT thành GLB: lưới, da PBR, xương, chuỗi xương mềm (tà áo, tóc, dải, ngọc bội), biểu cảm mặt.
python glb_nguoi.py <thư mục npz> <uv.npz> <tiền tố ảnh> <ra.glb> [rộng ảnh trang phục=2048]"""
import sys, os, json, struct, io, numpy as np
SM = os.environ.get('BO') == 'somi'  # sơ mi, quần tây: không có tà áo, giáp vai, ngọc bội
from PIL import Image; from scipy.spatial import cKDTree; from scipy.ndimage import gaussian_filter as mo
from khuon import *; from than import Than; from manh import Vat, VAT, YT, ss; import xuongn as X; from toc import Toc, bo_duoi, RA, CA, MAY; from luoin import Vol, SO
d, uvf, da, ra = sys.argv[1:5]; WD = int(sys.argv[5]) if len(sys.argv) > 5 else 2048; T = Than(); C = json.load(open(A + 'catalog.json')); lay = lambda l, i: [c for c in C[l] if c['id'] == i][0]
BIN = bytearray(); BV = []; AC = []; IMG = []; TEX = []
def bv(b, tg=None):
    while len(BIN) % 4: BIN.append(0)
    o = len(BIN); BIN.extend(b); BV.append(dict(buffer=0, byteOffset=o, byteLength=len(b)) | ({'target': tg} if tg else {})); return len(BV) - 1
def ac(a, ct, ty, tg=None, nm=False, mm=False):
    a = np.ascontiguousarray(a); r = dict(bufferView=bv(a.tobytes(), tg), componentType=ct, count=len(a), type=ty)
    if nm: r['normalized'] = True
    if mm: r |= dict(min=np.atleast_1d(a.min(0)).tolist(), max=np.atleast_1d(a.max(0)).tolist())
    AC.append(r); return len(AC) - 1
def anh(i, w=None, cl=88, lat=False):
    i = Image.open(i) if isinstance(i, str) else i
    if w and i.width > w: i = i.resize((w, i.height * w // i.width), Image.LANCZOS)
    if lat: a = np.array(i); a[..., 1] = 255 - a[..., 1]; i = Image.fromarray(a)
    b = io.BytesIO(); png = i.mode == 'RGBA'; i.save(b, 'PNG', optimize=True) if png else i.convert('RGB').save(b, 'JPEG', quality=cl, subsampling=0 if lat else 2, optimize=True); IMG.append(dict(bufferView=bv(b.getvalue()), mimeType='image/png' if png else 'image/jpeg')); TEX.append(dict(source=len(IMG) - 1, sampler=0)); return dict(index=len(TEX) - 1)
# ---- xương ----
W_ = Vat(T); XV = W_.xuong(); toc = Toc(T); THE = toc.dung(); XM = {}; CH = {}; dinh = {}
for t in VAT:
    for c in range(1 if t == 'khoT' else 2): k = f'{t}{c}'; CH[k] = [XV[f'{k}{h}'][0] for h in range(4)]
for k, p in toc.chuoi.items(): CH[k] = list(p)
an = -.60; nb = lambda y, l: W_.diem(np.array([an]), np.array([y]), l)[0]; CH['ngoc'] = [nb(1.045, .024), nb(.955, .026), nb(.80, .030)]
for k, p in CH.items():
    cha = 'hong' if k.startswith(('vat', 'kho', 'ngoc')) else 'dau'
    for i, q in enumerate(p[:-1]): XM[f'{k}{i}'] = (q, f'{k}{i-1}' if i else cha)
    dinh[f'{k}{len(p)-2}'] = p[-1]
XG, gt = X.dung(T, XM)
for t in 'TP': XG['giap' + t] = (XG['vai' + t][0], 'don' + t, XG['vai' + t][2])
TEN = list(XG); S = {k: i for i, k in enumerate(TEN)}; NB = len(TEN); W0, _ = X.trongso(T, {k: XG[k] for k in TEN}); print('xuong', NB)
cay = cKDTree(T.v[np.unique(T.f)]); chi = np.unique(T.f)
def chuyen(v, f, lan=8):
    """trọng số vải lấy từ da gần nhất rồi làm mượt theo lưới"""
    e, i = cay.query(v, k=8); w = 1 / (e + .004) ** 2; W = np.einsum('nk,nkb->nb', w, W0[chi[i]]); W /= W.sum(1, keepdims=True); q = np.round(v * 5e4).astype(np.int64); _, i0, iv = np.unique(q, axis=0, return_index=True, return_inverse=True); iv = iv.ravel(); W = W[i0]; g = iv[f]; E = np.unique(np.sort(np.vstack([g[:, [0, 1]], g[:, [1, 2]], g[:, [2, 0]]]), 1), axis=0); E = E[E[:, 0] != E[:, 1]]; dg = np.bincount(E.ravel(), minlength=len(W))[:, None] + 1e-9
    for _ in range(lan): U = np.zeros_like(W); np.add.at(U, E[:, 0], W[E[:, 1]]); np.add.at(U, E[:, 1], W[E[:, 0]]); W = W * .4 + U / dg * .6
    return W[iv]
def mot(n, **k):
    W = np.zeros((n, NB))
    for t, w in k.items(): W[:, S[t]] += w
    return W
def theo(v, k, s=None):
    """trọng số dọc một chuỗi xương; s: vị trí theo đốt (tự chiếu nếu không cho)"""
    P = np.array(CH[k]); m = len(P) - 1
    if s is None:
        b = np.full(len(v), 9.); s = np.zeros(len(v))
        for i in range(m): e = P[i + 1] - P[i]; u = np.clip((v - P[i]) @ e / (e @ e), 0, 1); r = np.linalg.norm(v - P[i] - u[:, None] * e, axis=1); q = r < b; b = np.where(q, r, b); s = np.where(q, i + u, s)
    W = np.zeros((len(v), NB)); c = s - .5; g = S['hong' if k.startswith(('vat', 'kho', 'ngoc')) else 'dau']; go = ss(.45, .0, s); 
    for i in range(m): W[:, S[f'{k}{i}']] = np.clip(1 - np.abs(np.clip(c, 0, m - 1) - i), 0, 1) * (1 - go)
    W[:, g] += go; return W
tach = lambda f: np.vstack([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]) if f.shape[1] == 4 else f
def gop_uv(f, fu, uv):
    """tách đỉnh theo UV: trả chỉ số đỉnh gốc, uv, mặt mới"""
    a = np.stack([f.ravel(), fu.ravel()], 1); u, iv = np.unique(a, axis=0, return_inverse=True); return u[:, 0], uv[u[:, 1]], iv.reshape(-1, 3)
def pn(v, f): g = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); N = np.zeros_like(v); [np.add.at(N, f[:, i], g) for i in range(3)]; return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)
def goi4(W): i = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, i, 1); w = w / w.sum(1, keepdims=True); q = np.floor(w * 255 + .5).astype(int); q[:, 0] += 255 - q.sum(1); i[q == 0] = 0; return i.astype('u1'), q.astype('u1')
# ---- biểu cảm ----
E = 'expression/units/asian/'; BC = dict(nhamT={'eye-left-closure': 1}, nhamP={'eye-right-closure': 1}, mo={'mouth-open': 1}, cuoi={'mouth-corner-puller': 1, 'eye-left-slit': .10, 'eye-right-slit': .10}, cau={'eyebrows-left-down': 1, 'eyebrows-right-down': 1, 'eye-left-slit': .3, 'eye-right-slit': .3}, nhuong={'eyebrows-left-up': 1, 'eyebrows-right-up': 1, 'eye-left-opened-up': .6, 'eye-right-opened-up': .6}, lo={'eyebrows-left-inner-up': 1, 'eyebrows-right-inner-up': 1, 'mouth-depression': .5}, gan={'mouth-retraction': .6, 'nose-left-elevation': .6, 'nose-right-elevation': .6, 'mouth-part-later': .7},
    toe={'mouth-corner-puller': 1.1, 'mouth-elevation': .55, 'mouth-part-later': .20, 'mouth-retraction': .75, 'eye-left-slit': .45, 'eye-right-slit': .45})  # cười hở răng
VB = {k: T.k.dang(T.L | {E + a: w for a, w in L.items()}) for k, L in BC.items()}
KH = []  # (vật liệu, v, n, uv, f, W, màu, biến dạng)
# da: đầu cổ và hai bàn tay
f = tach(T.f); fu = tach(T.fu); nda = pn(T.v, f); c = T.v[f].mean(1); B_, C_ = T.goc('lowerarm01.L'), T.goc('wrist.L'); q = np.c_[np.abs(c[:, 0]), c[:, 1:]]; tt = (q - B_) @ (C_ - B_) / ((C_ - B_) @ (C_ - B_)); dau = (c[:, 1] > 1.44) & (np.abs(c[:, 0]) < .125); ban = (tt > (.06 if SM else .80)) & (np.abs(c[:, 0]) > (.30 if SM else .42))
for m, bd in ((dau, 1), (ban, 0)):
    i, uv, g = gop_uv(f[m], fu[m], T.uv); KH.append(('da', T.v[i], nda[i], uv * [1, -1] + [0, 1], g, W0[i], None, {k: (V[i] - T.V[i]) * T.ty for k, V in VB.items()} if bd else None)); print('da', len(i), len(g))
def phu(l, i, o, w, vl, W, bd=False):
    p = Phu(lay(l, i).get('file') or C['eyeMesh']); v = T.qd(p.dat(T.V)); a, b = p.f, p.fu
    if l == 'hair': m = ~bo_duoi(v, a); a, b = a[m], b[m]
    if l == 'eyes': u = p.uv[b].mean(1); m = ~((u[:, 0] > .86) & (u[:, 1] < .14)); a, b = a[m], b[m]
    rg = np.where(v[:, 1:2] > 1.6015, [[0, -.0012, .0045]], [[0, -.0072, .0020]]) if l == 'teeth' else 0  # hàm trên ra sát môi, hàm dưới hạ xuống cho môi dưới che
    v = v + rg
    a, b = tach(a), tach(b); n = pn(v, a); j, uv, g = gop_uv(a, b, p.uv); uv = np.stack([(o[0] + uv[:, 0] * w) / RA, (o[1] + (1 - uv[:, 1]) * w) / CA], 1) if o else uv * [1, -1] + [0, 1]
    if l in ('eyebrows', 'eyelashes'): n = np.broadcast_to([0, .25, .97], v.shape)
    KH.append((vl, v[j], n[j], uv, g, W(v[j]), None, {k: (T.qd(p.dat(V)) + rg - v)[j] for k, V in VB.items()} if bd else None)); print(l, len(j), len(g))
phu('eyes', 'brown', None, 0, 'mat', lambda v: mot(len(v), matT=1) * (v[:, :1] > 0) + mot(len(v), matP=1) * (v[:, :1] <= 0)); dw = lambda v: mot(len(v), dau=1); 'duoi' in toc.chuoi and phu('eyebrows', MAY, (0, 1024), 512, 'toc', dw, True); dai = 'duoi' in toc.chuoi; phu('eyelashes', 'eyelashes01', (512, 1024), 512, 'toc', dw, True); dai and phu('hair', 'ponytail01', (0, 0), 1024, 'toc', dw)
phu('teeth', 'teeth_base', None, 0, 'rang', dw, True)
for v, n, uv, f, x, u in THE: KH.append(('toc', v, n, uv, tach(f), dw(v) if x == 'dau' else theo(v, x), None, None))
# trang phục
Z = np.load(uvf)
for t in SO:
    v, n, uv, f = (Z[t + k] for k in ('_v', '_n', '_uv', '_f')); eo = mot(len(v), hong=.72, nguc=.28)
    if t in ('daiV', 'daiD', 'that'): W = eo
    elif t == 'giap': W = mot(len(v), giapT=1) * (v[:, :1] > 0) + mot(len(v), giapP=1) * (v[:, :1] <= 0)
    elif t == 'coao': W = mot(len(v), nguc=.88, co=.12)  # cổ áo đi liền một khối, không bị xương vai xé mép
    elif t == 'khan': W = chuyen(v, f, 14); W = W * .45 + mot(len(v), nguc=.38, co=.17)
    else:
        W = chuyen(v, f, 26 if t == 'somi' else 10 if t != 'ao' else 14)
        if t in ('ao', 'day', 'trong', 'somi'): k = (ss(1.20, 1.09, v[:, 1]) * ss(.30, .23, np.abs(v[:, 0])))[:, None]; W = W * (1 - k) + eo * k
    KH.append(('quan' if t == 'quan' else 'ao', v, n, uv, f, W, None, None))
for t, w in ({} if SM else W_.dung()).items():
    s = (w['w'] - .02) / .327; W = theo(w['v'], t + '0', s)
    if t != 'khoT': k = np.clip((w['u'] - .25) / .5, 0, 1)[:, None]; W = W * (1 - k) + theo(w['v'], t + '1', s) * k
    KH.append(('vat', w['v'], w['n'], w['uv'], tach(w['f']), W, None, None))
# khóa đai và ngọc bội
from ve import C as mau_
def tron(P, n, R, p0, m):
    """vật tròn xoay: P [(bán kính, cao)], R khung (cột z là trục)"""
    a = np.linspace(0, 2 * np.pi, n + 1); r, h = np.array(P, float).T; v = np.stack([r[:, None] * np.cos(a), r[:, None] * np.sin(a), np.broadcast_to(h[:, None], (len(r), n + 1))], -1).reshape(-1, 3) @ R.T + p0; I = np.arange(len(r) * (n + 1)).reshape(len(r), n + 1); f = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4); return v, tach(f), np.repeat(np.array([mau_(c) for c in m]), n + 1, 0)
def xuyen(Rr, r, n, k, R, p0, m, gon=0): a, b = np.meshgrid(np.linspace(0, 2 * np.pi, n + 1), np.linspace(0, 2 * np.pi, k + 1)); q = r * (1 + gon * np.sin(a * 9)); v = np.stack([(Rr + q * np.cos(b)) * np.cos(a), (Rr + q * np.cos(b)) * np.sin(a), q * np.sin(b)], -1).reshape(-1, 3) @ R.T + p0; I = np.arange((n + 1) * (k + 1)).reshape(k + 1, n + 1); return v, tach(np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4)), np.broadcast_to(mau_(m), (len(v), 3))
Dd = Vol(np.load(f'{d}/{"that" if SM else "daiD"}.npz')); zz = np.linspace(.05, .3, 251); zb = zz[np.where(Dd.tai(np.stack([zz * 0, zz * 0 + 1.081, zz], 1)) < 0)[0].max()]; I3 = np.eye(3); g0 = np.array([0, 1.081, zb - .004]); VG, NG = '#e0aa48', '#39b58c'
vat = [(tron([(.0, 0), (.036, 0), (.040, .004), (.038, .009), (.031, .010), (.029, .007), (.018, .007), (.0165, .011)], 40, I3, g0, [VG] * 8), 'hong'), (tron([(.0165, .010), (.014, .0155), (.008, .0185), (0, .0195)], 28, I3, g0, [NG] * 4), 'hong')]
for i in range(8): a = i * np.pi / 4 + .39; vat.append((tron([(.0036, 0), (.003, .003), (0, .0044)], 8, I3, g0 + [.0235 * np.cos(a), .0235 * np.sin(a), .0065], [VG] * 3), 'hong'))
P0, P1, P2 = map(np.array, CH['ngoc']); ng = np.array([np.sin(an), 0, np.cos(an)]); Rn = np.stack([np.cross([0, 1, 0], ng), [0, 1, 0], ng], 1); Ry = np.stack([Rn[:, 0], Rn[:, 2] * -1, [0, 1, 0]], 1); q = P1 - [0, .012, 0]
vat += [(xuyen(.0195, .0062, 30, 10, Rn, q, NG), 'ngoc'), (xuyen(.0285, .0022, 30, 6, Rn, q, VG), 'ngoc'), (tron([(.0022, 0), (.0022, .062)], 6, Ry, P1 + [0, .016, 0], ['#a01c22'] * 2), 'ngoc'), (tron([(.0, .018), (.006, .016), (.0075, .009), (.006, .002), (.0, 0)], 12, Ry, q - [0, .050, 0], [VG] * 5), 'ngoc')]
v, f, m = tron([(.004, .100), (.0085, .092), (.008, .075), (.0095, .04), (.0115, .0), (.0, .002)], 28, Ry, q - [0, .150, 0], ['#d2473c', '#a01c22', '#a01c22', '#b0262a', '#7a1218', '#4c080f']); vat.append(((v, f, m * (.75 + .5 * (np.arange(len(v)) % 29 % 2))[:, None]), 'ngoc'))
if SM:
    from phukien import phukien; vat = phukien(T, Dd, mau_, tron, xuyen, tach)
for (v, f, m), x in vat:
    n = pn(v, f); k = np.round(v * 1e5).astype(np.int64); _, iv = np.unique(k, axis=0, return_inverse=True); N = np.zeros((iv.max() + 1, 3)); np.add.at(N, iv.ravel(), n); n = N[iv.ravel()]; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; KH.append(('ngoc', v, n, v[:, :2] * 0, f, mot(len(v), hong=.72, nguc=.28) if x == 'hong' else mot(len(v), **{x[1:]: 1}) if x[0] == '=' else chuyen(v, f, 0).mean(0, keepdims=True).repeat(len(v), 0) if x == 'da' else theo(v, x), m, None))
# ---- ảnh ----
import mat; sk = mat.anh(T, ngan='duoi' not in toc.chuoi); a = np.array(sk).astype('f4') / 255; l = a @ [.3, .6, .1]; lc = np.random.default_rng(9).normal(0, 1, l.shape); lc = mo(lc, 1.1) - mo(lc, 2.6); h = np.clip(l - mo(l, 7), -.035, .05) * 11 - np.clip(lc / lc.std(), .4, 2.2) * .055; h = mo(h, .6); N = np.stack([-np.gradient(h, axis=1), -np.gradient(h, axis=0), np.ones_like(h)], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True); dt = np.clip(l - mo(l, 40), -.25, .25); O = np.stack([np.ones_like(l), np.clip(mat.NHAM - dt * .7 + np.clip(lc / lc.std(), -1, 2) * .02, .28, .80), np.zeros_like(l)], -1); im = lambda q: Image.fromarray((np.clip(q, 0, 1) * 255 + .5).astype('u1'))
pbr = lambda **k: dict(pbrMetallicRoughness=k); h_ = WD // 2
def vl(ten, mau, phap=None, orm=None, w=WD, cl=86, **k): m = dict(name=ten) | pbr(baseColorTexture=anh(mau, w, cl), **({'metallicRoughnessTexture': anh(orm, w // 2, 84)} if orm is not None else dict(metallicFactor=0, roughnessFactor=k.pop('nham', .5)))); m |= dict(normalTexture=anh(phap, w, 84, True)) if phap is not None else {}; m |= dict(occlusionTexture=m['pbrMetallicRoughness']['metallicRoughnessTexture']) if orm is not None else {}; return m | k
VL = ['da', 'mat', 'toc', 'ao', 'vat', 'ngoc', 'quan']; MT = [vl('da', im(a), im(N * .5 + .5), im(O), WD, 88), vl('mat', mat.mat(), w=512, nham=.08), vl('toc', da + '_toc.png', da + '_tocP.png', w=WD, nham=.42, doubleSided=True, alphaMode='MASK', alphaCutoff=.4), vl('ao', da + '_mau.png', da + '_phap.png', da + '_orm.png', WD), (dict(name='vat') | pbr()) if SM else vl('vat', da + '_vat.png', da + '_vatP.png', da + '_vatO.png', 1024 if WD > 1024 else 512, doubleSided=True), dict(name='ngoc') | pbr(metallicFactor=.75, roughnessFactor=.24)]
MT.append(MT[3] | dict(name='quan')); VL.append('rang'); MT.append(vl('rang', Image.open(A + 'web/textures/teeth_teeth_base.png').convert('RGB'), w=512, nham=.22))
# ---- lưới ----
pr = []; so = 0; BCN = list(BC)
for k, tk in [('da', 1), ('da', 0), ('mat', 0), ('rang', 1), ('toc', 1), ('toc', 0), ('ao', 0), ('quan', 0), ('vat', 0), ('ngoc', 0)]:
    if not any(g[0] == k and (g[7] is not None) == bool(tk) for g in KH): continue
    G = [g for g in KH if g[0] == k and (g[7] is not None) == bool(tk)]; v, n, uv, W = (np.vstack([g[i] for g in G]) for i in (1, 2, 3, 5)); o = np.cumsum([0] + [len(g[1]) for g in G][:-1]); f = np.vstack([g[4] + b for g, b in zip(G, o)]); i, w = goi4(W); at = dict(POSITION=ac(v.astype('<f4'), 5126, 'VEC3', 34962, mm=True), NORMAL=ac(n.astype('<f4'), 5126, 'VEC3', 34962), JOINTS_0=ac(i, 5121, 'VEC4', 34962), WEIGHTS_0=ac(w, 5121, 'VEC4', 34962, True))
    if k != 'ngoc': at['TEXCOORD_0'] = ac(uv.astype('<f4'), 5126, 'VEC2', 34962)
    else: at['COLOR_0'] = ac(np.c_[np.vstack([g[6] for g in G]).clip(0, 1) * 255 + .5, np.full(len(v), 255)].astype('u1'), 5121, 'VEC4', 34962, True)
    p = dict(attributes=at, indices=ac(f.ravel().astype('<u2') if len(v) < 65536 else f.ravel().astype('<u4'), 5123 if len(v) < 65536 else 5125, 'SCALAR', 34963), material=VL.index(k))
    if tk: p['targets'] = [dict(POSITION=ac(np.vstack([g[7][b] for g in G]).astype('<f4'), 5126, 'VEC3', 34962, mm=True)) for b in BCN]
    pr.append(p); so += len(f); print(k, tk, len(v), len(f))
print('tam giac', so); ME = [dict(name='Nhan' if len(p.get('targets', [])) else 'Than', primitives=[p]) for p in pr]
for m in ME:
    if 'targets' in m['primitives'][0]: m |= dict(weights=[0] * len(BCN), extras=dict(targetNames=BCN))
# ---- khớp ----
def quat(R): from scipy.spatial.transform import Rotation as Q; return Q.from_matrix(R).as_quat().tolist()
ND = []
for t in TEN:
    p, c, R = XG[t]; Pp, Rp = (XG[c][0], XG[c][2]) if c else (np.zeros(3), np.eye(3)); n = dict(name=t, translation=(Rp.T @ (p - Pp)).tolist(), rotation=quat(Rp.T @ R)); con = [S[k] for k in TEN if XG[k][1] == t]; n |= dict(children=con) if con else {}; n |= dict(extras=dict(dinh=(R.T @ (dinh[t] - p)).tolist())) if t in dinh else {}; ND.append(n)
ib = np.zeros((NB, 4, 4))
for i, t in enumerate(TEN): p, _, R = XG[t]; M = np.eye(4); M[:3, :3] = R.T; M[:3, 3] = -R.T @ p; ib[i] = M.T
SK = [dict(name='xuong', joints=list(range(NB)), inverseBindMatrices=ac(ib.reshape(NB, 16).astype('<f4'), 5126, 'MAT4'), skeleton=0)]
for j, m in enumerate(ME): ND.append(dict(name=f"{m['name']}{j}", mesh=j, skin=0))
ND.append(dict(name='NhanVat', children=[0] + [NB + j for j in range(len(ME))]))
while len(BIN) % 4: BIN.append(0)
J = json.dumps(dict(asset=dict(version='2.0', generator='tools/nguoi', copyright='Co the, da, mat, toc nen: MakeHuman CC0 1.0. Phan con lai: du an That Tinh Truyen Ky'), scene=0, scenes=[dict(nodes=[len(ND) - 1])], nodes=ND, meshes=ME, skins=SK, materials=MT, textures=TEX, images=IMG, samplers=[dict(magFilter=9729, minFilter=9987, wrapS=33071, wrapT=33071)], accessors=AC, bufferViews=BV, buffers=[dict(byteLength=len(BIN))]), separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); open(ra, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(J) + len(BIN)) + struct.pack('<II', len(J), 0x4E4F534A) + J + struct.pack('<II', len(BIN), 0x004E4942) + BIN); print('ghi', ra, round((28 + len(J) + len(BIN)) / 1e6, 2), 'MB')
