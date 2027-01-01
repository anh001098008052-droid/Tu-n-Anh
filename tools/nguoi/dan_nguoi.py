"""DÂN LÀNG: sáu dáng người thật (nam, nữ, già, trẻ em) từ khuôn MakeHuman CC0, đứng tay xuôi theo bộ xương của dan.js,
áo và quần may quanh chính cơ thể đó. python dan_nguoi.py <ra.glb> [ảnh thử]"""
import sys, json, struct, io, numpy as np, bpy
from PIL import Image
from scipy.spatial import cKDTree
from khuon import *
from dang import hai
import than, xuongn as X
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
ra = sys.argv[1]; F4 = '<f4'
U = 'macrodetails/universal-'; M_ = '-averagemuscle-averageweight'
def nguoi(gt, tuoi, **k):
    d = {f'{U}{gt}-{t}{M_}': w for t, w in tuoi.items()}; d |= {f'macrodetails/asian-{gt}-{t}': w for t, w in tuoi.items()}
    return hai(d | k)
# tên: (dáng, da, da pha, tỉ lệ pha, mày, tóc)
D = dict(
    nam=(nguoi('male', dict(young=.85, old=.15), **{'2:cheek/cheek-bones-incr': .3, 'head/head-square': .15}), 'middleage_asian_male', 'young_asian_male', .4, 'eyebrow009'),
    ong=(nguoi('male', dict(old=1.), **{'2:cheek/cheek-bones-incr': .5}), 'old_asian_male', 'middleage_asian_male', .35, 'eyebrow009'),
    nu=(nguoi('female', dict(young=1.), **{'head/head-oval': .4, '2:eyes/eye-scale-incr': .15, 'mouth/mouth-angles-up': .3}), 'young_asian_female', 'middleage_asian_female', .25, 'eyebrow001'),
    ba=(nguoi('female', dict(old=1.), **{'mouth/mouth-angles-up': .3}), 'old_asian_female', 'middleage_asian_female', .4, 'eyebrow001'),
    trai=(nguoi('male', dict(child=.75, young=.25), **{'mouth/mouth-angles-up': .4}), 'young_asian_female', 'young_asian_male', .4, 'eyebrow009'),
    gai=(nguoi('female', dict(child=.8, young=.2), **{'mouth/mouth-angles-up': .4, '2:eyes/eye-scale-incr': .2}), 'young_asian_female', 'young_asian_female', .5, 'eyebrow001'))
TOC = dict(ngan='short04', cat='short02', bui='rehmanpolanski_hair_bun_brown', duoi='ponytail01', bim='braid01', bob='bob02')
XT = ['hong', 'nguc', 'co', 'dau', 'vaiT', 'tayT', 'banT', 'vaiP', 'tayP', 'banP', 'duiT', 'cangT', 'chanT', 'duiP', 'cangP', 'chanP']
CHA = dict(nguc='hong', co='nguc', dau='co', vaiT='nguc', vaiP='nguc', tayT='vaiT', tayP='vaiP', banT='tayT', banP='tayP', duiT='hong', duiP='hong', cangT='duiT', cangP='duiP', chanT='cangT', chanP='cangP')
tach = lambda f: np.vstack([f[:, [0, 1, 2]], f[:, [0, 2, 3]]])
def ve_goc(b):
    """xương chi tiết của nhân vật chính -> bộ xương gọn"""
    t = b[-1]
    if b[:-1] in ('don',): return [('nguc', 1.)]
    if b[:-1] == 'xoay': return [('tay' + t, 1.)]
    if b[:-1] == 'mui': return [('chan' + t, 1.)]
    if b[:-1] == 'mat' or b == 'ham': return [('dau', 1.)]
    if b in XT: return [(b, 1.)]
    return [('ban' + t, 1.)]
def xoay(a, b):
    """phép xoay ngắn nhất đưa hướng a về b"""
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
class Dang:
    def __init__(s, d):
        T = s.T = than.Than(d, luoi=False); G = T.goc; XG, _ = X.dung(T, {}); W, S = X.trongso(T, XG); s.W = np.zeros((len(W), len(XT)))
        for b, i in S.items():
            for t, p in ve_goc(b): s.W[:, XT.index(t)] += W[:, i] * p
        J0 = {b: XG[b][0] for b in XT}; hy = .95 / J0['hong'][1]; T.v = T.v * hy; J0 = {b: p * hy for b, p in J0.items()}; s.hy = hy
        # xoay từng khúc tay, chân về thẳng đứng rồi trải lại lưới theo trọng số
        R = {b: np.eye(3) for b in XT}; xuong = np.array([0, -1., 0])
        for t in 'TP':
            sg = 1 if t == 'T' else -1; a, b, c = J0['vai' + t], J0['tay' + t], J0['ban' + t]; ng = G('finger3-1.L') * [sg, 1, 1] * hy
            R['vai' + t] = xoay(b - a, xuong + [sg * .04, 0, 0]); R['tay' + t] = xoay(c - b, xuong + [0, 0, .06]); R['ban' + t] = xoay(ng - c, xuong + [0, 0, .10])
            # lòng bàn tay quay vào đùi
            n = R['ban' + t] @ (G('finger2-1.L') - G('finger5-1.L')) * 1; n = R['ban' + t] @ ((G('finger2-1.L') - G('finger5-1.L')) * [sg, 1, 1]); an = np.arctan2(n[0], n[2]); q = lambda e: np.array([[np.cos(e), 0, -np.sin(e)], [0, 1, 0], [np.sin(e), 0, np.cos(e)]]); R['ban' + t] = q(an * .9) @ R['ban' + t]; R['tay' + t] = q(an * .45) @ R['tay' + t]
            h, k, f = J0['dui' + t], J0['cang' + t], J0['chan' + t]; R['dui' + t] = xoay(k - h, xuong + [sg * .01, 0, 0]); R['cang' + t] = xoay(f - k, xuong);
        P = {'hong': J0['hong']}
        for b in XT[1:]: c = CHA[b]; P[b] = P[c] + R[c] @ (J0[b] - J0[c])
        s.P = P; s.R = R; s.J0 = J0; s.v = s.nan(T.v, s.W); s.f = T.f
        ch = s.v[np.unique(T.f)]; s.ha = ch[:, 1].min(); s.v[:, 1] -= s.ha - .012; s.P = {b: p - [0, s.ha - .012, 0] for b, p in P.items()}
        s.vm = {}
    def nan(s, v, W): return sum(W[:, i:i + 1] * ((v - s.J0[b]) @ s.R[b].T + s.P[b]) for i, b in enumerate(XT))
    def phu(s, p):
        """phần phụ neo vào khuôn, rồi theo cùng phép trải; nằm trọn trên đầu"""
        v = s.T.qd(p.dat(s.T.V)) * s.hy; i = XT.index('dau'); return (v - s.J0['dau']) @ s.R['dau'].T + s.P['dau']
def pn(v, f):
    g = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); N = np.zeros_like(v); [np.add.at(N, f[:, i], g) for i in range(3)]; return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)
def gon(f, *A):
    d = np.unique(f); m = np.full(f.max() + 1, -1); m[d] = np.arange(len(d)); return (m[f],) + tuple(a[d] for a in A)
def muot(v, f, lan, k=.5, giu=None):
    E = np.unique(np.sort(np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1), axis=0); dg = np.bincount(E.ravel(), minlength=len(v))[:, None] + 1e-9
    for _ in range(lan):
        q = np.zeros_like(v); np.add.at(q, E[:, 0], v[E[:, 1]]); np.add.at(q, E[:, 1], v[E[:, 0]]); q = v + (q / dg - v) * k; v = q if giu is None else np.where(giu[:, None], v, q)
    return v
def giam(v, f, ti, uv=None):
    """giảm lưới bằng Blender; giữ uv theo góc mặt"""
    m = bpy.data.meshes.new('m'); m.from_pydata(v.tolist(), [], f.tolist())
    if uv is not None: l = m.uv_layers.new(); l.data.foreach_set('uv', uv[f].ravel().astype('f4'))
    o = bpy.data.objects.new('o', m); bpy.context.scene.collection.objects.link(o); q = o.modifiers.new('d', 'DECIMATE'); q.ratio = ti; q.use_collapse_triangulate = True; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
    V = np.empty(len(e.vertices) * 3, 'f4'); e.vertices.foreach_get('co', V); I = np.empty(len(e.loop_triangles) * 3, 'i4'); e.loop_triangles.foreach_get('vertices', I); V = V.reshape(-1, 3); I = I.reshape(-1, 3)
    if uv is None: return V, I, None
    L = np.empty(len(e.loop_triangles) * 3, 'i4'); e.loop_triangles.foreach_get('loops', L); Q = np.empty(len(e.loops) * 2, 'f4'); e.uv_layers[0].data.foreach_get('uv', Q); Q = Q.reshape(-1, 2)[L]
    k = np.concatenate([I.ravel()[:, None], np.round(Q * 4096).astype(int)], 1); u, a, b = np.unique(k, axis=0, return_index=True, return_inverse=True); return V[u[:, 0]], b.reshape(-1, 3), Q[a]
# ---- may áo quần ----
def may(s, vung, day, lan, them=None, phang=None):
    """lấy vùng da làm rập, là phẳng cơ bắp, nới ra theo pháp tuyến"""
    f = tach(s.f); c = s.v[f].mean(1); m = vung(c, f); f = f[m]; f, v, W = gon(f, s.v, s.W); q = np.round(v * 1e5).astype(np.int64); _, i0, iv = np.unique(q, axis=0, return_index=True, return_inverse=True); f = iv.ravel()[f]; v, W = v[i0], W[i0]; f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 2] != f[:, 0])]
    E = np.sort(np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); u, c = np.unique(E, axis=0, return_counts=True); bien = np.zeros(len(v), bool); bien[u[c == 1].ravel()] = 1
    v0 = v.copy(); v = muot(v, f, lan, .5, bien);  n = pn(v, f); n = muot(n, f, 6); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; v = v + n * day(v, W)[:, None]
    if phang: v = phang(v, W)
    if them: v = them(v, n, W, bien)
    # không để da lọt ra ngoài vải
    k = cKDTree(s.v[np.unique(s.f)]); d, i = k.query(v0); v = muot(v, f, 2, .4, bien); return v, f, W, bien
class Ru:
    """vải rủ: mỗi lát ngang của thân căng thành bao lồi rồi là phẳng, dưới ngực buông thẳng; áo không hằn hình người"""
    def __init__(s, D, y0, y1, noi):
        from scipy.ndimage import gaussian_filter1d as g1
        from scipy.interpolate import RegularGridInterpolator as RG
        i0 = np.unique(D.f); th = 1 - D.W[i0][:, [XT.index(b) for b in TAY]].sum(1); q = D.v[i0][th > .7]; s.zc = float(q[(q[:, 1] > y0) & (q[:, 1] < y1)][:, 2].mean()); A = np.linspace(-np.pi, np.pi, 73); Y = np.arange(y0 - .03, y1 + .05, .01); H = np.full((len(Y), 72), np.nan); d = np.stack([np.sin(A[:-1]), np.cos(A[:-1])], 1)
        for i, y in enumerate(Y):
            p = q[np.abs(q[:, 1] - y) < .02]
            if len(p) < 8: continue
            h = (d @ np.stack([p[:, 0], p[:, 2] - s.zc], 0)).max(1); H[i] = np.min([h[(np.arange(72) + k) % 72] / np.cos(k * 2 * np.pi / 72) for k in range(-16, 17)], 0)
        ok = ~np.isnan(H[:, 0]); H = np.array([np.interp(Y, Y[ok], H[ok, j]) for j in range(72)]).T; H = g1(g1(H, 5., axis=1, mode='wrap'), 5., axis=0)
        for i in range(len(Y) - 2, -1, -1): H[i] = np.maximum(H[i], H[i + 1] - .0024)
        H = g1(H, 3., axis=0) + noi; s.g = RG((Y, A), np.c_[H, H[:, 0]], bounds_error=False, fill_value=None); s.Y = Y
    def r(s, a, y): return s.g(np.stack([np.clip(y, s.Y[0], s.Y[-1]), (a + np.pi) % (2 * np.pi) - np.pi], -1))
    def ep(s, v, th, tren):
        a = np.arctan2(v[:, 0], v[:, 2] - s.zc); r0 = np.hypot(v[:, 0], v[:, 2] - s.zc) + 1e-6; R_ = s.r(a, v[:, 1]); k = ss(.5, .95, th) * ss(tren, tren - .10, v[:, 1]); r1 = r0 + (R_ - r0) * k; o = v.copy(); o[:, 0] *= r1 / r0; o[:, 2] = s.zc + (v[:, 2] - s.zc) * r1 / r0; return o
def nep(v, a, y): return a * (np.sin(v[:, 1] * y + v[:, 0] * 34 + np.sin(v[:, 2] * 40) * 1.4) * .6 + np.sin(v[:, 1] * y * .47 - v[:, 2] * 52 + 1) * .4)
BIN = bytearray(); BV = []; AC = []; IMG = []
def bv(b):
    while len(BIN) % 4: BIN.append(0)
    o = len(BIN); BIN.extend(b); BV.append(dict(buffer=0, byteOffset=o, byteLength=len(b))); return len(BV) - 1
def ac(a, ct, ty, nm=False, mm=False):
    a = np.ascontiguousarray(a); r = dict(bufferView=bv(a.tobytes()), componentType=ct, count=len(a), type=ty)
    if nm: r['normalized'] = True
    if mm: r |= dict(min=a.min(0).tolist(), max=a.max(0).tolist())
    AC.append(r); return len(AC) - 1
def goi4(W): i = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, i, 1); w = w / w.sum(1, keepdims=True); q = np.floor(w * 255 + .5).astype(int); q[:, 0] += 255 - q.sum(1); i[q == 0] = 0; return i.astype('u1'), q.astype('u1')
def anh(i, cl=86):
    b = io.BytesIO(); png = i.mode == 'RGBA'; i.save(b, 'PNG', optimize=True) if png else i.convert('RGB').save(b, 'JPEG', quality=cl, optimize=True); IMG.append(dict(bufferView=bv(b.getvalue()), mimeType='image/png' if png else 'image/jpeg')); return dict(index=len(IMG) - 1)
ME = []; TAY = ('vaiT', 'vaiP', 'tayT', 'tayP', 'banT', 'banP')
def luoi(ten, v, f, uv, W, n=None):
    n = pn(v, f) if n is None else n; i, w = goi4(W); at = dict(POSITION=ac(v.astype(F4), 5126, 'VEC3', mm=True), NORMAL=ac(np.c_[np.round(n * 127), np.zeros(len(n))].astype('i1'), 5120, 'VEC4', True), JOINTS_0=ac(i, 5121, 'VEC4'), WEIGHTS_0=ac(w, 5121, 'VEC4', True))
    if uv is not None: at['TEXCOORD_0'] = ac(uv.astype(F4), 5126, 'VEC2')
    ME.append(dict(name=ten, primitives=[dict(attributes=at, indices=ac(f.ravel().astype('<u2'), 5123, 'SCALAR'), material=1 if ten.startswith('toc') else 0)])); print(ten, len(v), len(f), end=' | ', flush=True)
def nw(v, s, k=6, bo=()):
    """trọng số từ da gần nhất; bo: bỏ qua da thuộc các xương này (tay buông sát hông không được kéo vải)"""
    i0 = np.unique(s.f); i0 = i0[s.W[i0][:, [XT.index(b) for b in bo]].sum(1) < .3] if bo else i0; d, i = cKDTree(s.v[i0]).query(v, k=k); w = 1 / (d + .003) ** 2; W = np.einsum('nk,nkb->nb', w, s.W[i0[i]]); return W / W.sum(1, keepdims=True)
# ---- ảnh da: sáu ô 1024 x 768, mỗi ô chỉ giữ phần đầu; góc dưới dành cho mắt và màu tay ----
O_ = 768; ATL = Image.new('RGB', (O_ * 3, O_ * 2)); JOI = {}; HOP = (.63, .17, 1., .86)  # vùng đầu trong ảnh da: x0, y0, x1, y1 (y từ trên)
bpy.ops.wm.read_factory_settings(use_empty=True); C = json.load(open(A + 'catalog.json')); lay = lambda l, i: [c for c in C[l] if c['id'] == i][0]; RUT = {}
for so, (ten, (d, da, da2, pha, may_)) in enumerate(D.items()):
    s = Dang(d); print('\n==', ten, 'cao', round(s.v[np.unique(s.f)][:, 1].max(), 3), {b: s.P[b].round(3).tolist() for b in ('co', 'dau', 'vaiT', 'tayT', 'banT', 'cangT', 'chanT')}); RUT[ten] = s; JOI[ten] = {b: s.P[b].round(4).tolist() for b in XT}
    P = s.P; ox, oy = so % 3, so // 3; tre = ten in ('trai', 'gai'); nu_ = ten in ('nu', 'ba', 'gai')
    im = lambda k: np.array(Image.open(A + f'textures/skin_{k}.jpg').convert('RGB')).astype('f4'); a = im(da) * (1 - pha) + im(da2) * pha; H = a.shape[0]; cat = [int(q * H) for q in HOP]; tay_ = a[int(.62 * H):int(.66 * H), int(.12 * H):int(.16 * H)].mean((0, 1)); tay2 = a[int(.92 * H):int(.95 * H), int(.47 * H):int(.49 * H)].mean((0, 1)); da_tay = tay_ * .35 + tay2 * .65
    q = Image.fromarray(a[cat[1]:cat[3], cat[0]:cat[2]].clip(0, 255).astype('u1')).resize((O_, O_), Image.LANCZOS)
    # mày vẽ thẳng vào da: chiếu thẻ mày lên uv mặt
    fd = tach(s.f); fu = tach(s.T.fu); cd = s.v[fd].mean(1); cy = P['co'][1]; dau = cd[:, 1] > cy - .055; dau &= np.abs(cd[:, 0]) < .13; dau &= (cd[:, 1] > cy + .015) | (np.abs(cd[:, 0]) < .062) & (cd[:, 1] > cy - .04)  # vai nằm dưới áo thì bỏ
    uv = s.T.uv * [1, -1] + [0, 1]; ou = lambda t: np.stack([(ox + .004 + .992 * ((t[:, 0] - HOP[0]) / (HOP[2] - HOP[0])).clip(0, 1)) / 3, (oy + .004 + .992 * ((t[:, 1] - HOP[1]) / (HOP[3] - HOP[1])).clip(0, 1)) / 2], 1)
    pm = Phu(lay('eyebrows', may_)['file']); vm = s.phu(pm); am = np.array(Image.open(A + f'textures/eyebrows_{may_}.png').convert('RGBA').resize((512, 512))).astype('f4') / 255; fm, fmu = tach(pm.f), tach(pm.fu); um = pm.uv * [1, -1] + [0, 1]
    # điểm rải trên thẻ mày -> điểm da gần nhất -> uv
    r = np.random.default_rng(2); t = r.integers(0, len(fm), 60000); b = r.random((60000, 2)); b = np.where(b.sum(1, keepdims=True) > 1, 1 - b, b); w3 = np.c_[1 - b.sum(1), b]; pt = np.einsum('ni,nij->nj', w3, vm[fm[t]]); ut = np.einsum('ni,nij->nj', w3, um[fmu[t]]); al = am[(ut[:, 1].clip(0, .999) * 512).astype(int), (ut[:, 0].clip(0, .999) * 512).astype(int), 3]
    gd, gu = fd[dau], fu[dau]; t2 = r.integers(0, len(gd), 400000); b = r.random((400000, 2)); b = np.where(b.sum(1, keepdims=True) > 1, 1 - b, b); w3 = np.c_[1 - b.sum(1), b]; ps = np.einsum('ni,nij->nj', w3, s.v[gd[t2]]); us = np.einsum('ni,nij->nj', w3, uv[gu[t2]]); mt = (ps[:, 1] > vm[:, 1].min() - .01) & (ps[:, 1] < vm[:, 1].max() + .01) & (ps[:, 2] > vm[:, 2].min() - .02); ps, us = ps[mt], us[mt]
    kq, iq = cKDTree(ps).query(pt, k=3); uu = us[iq].mean(1); px = ((uu - [HOP[0], HOP[1]]) / [HOP[2] - HOP[0], HOP[3] - HOP[1]] * O_); tu = np.zeros((O_, O_)); mu = np.zeros((O_, O_)); xi, yi = px[:, 0].astype(int).clip(0, O_ - 1), px[:, 1].astype(int).clip(0, O_ - 1); np.add.at(tu, (yi, xi), al); np.add.at(mu, (yi, xi), 1)
    from scipy.ndimage import gaussian_filter as mo
    may__ = mo(tu, 1.0) / (mo(mu, 1.0) + .05) * ss(.02, .25, mo(mu, 1.2)); g = np.array(q).astype('f4'); mm = np.array([44, 34, 30.]) if ten not in ('ong', 'ba') else np.array([150, 142, 132.]); w = (may__ * (.95 if not tre else .75)).clip(0, .92)[..., None]; g = g * (1 - w) + mm * w; g = g * ([1, .965, .94] if ten in ('nam', 'ong') else [1, .975, .955])
    # ô nhỏ góc phải dưới: mắt; góc phải trên: màu da tay
    e = Image.open(A + 'textures/eyes_darkbrown.png').convert('RGB').resize((150, 150), Image.LANCZOS); g = Image.fromarray(g.clip(0, 255).astype('u1')); trong = (O_ - 156, O_ - 156); g.paste(e, trong); g.paste(Image.new('RGB', (100, 100), tuple(int(c * k_) for c, k_ in zip(da_tay, (1, .965, .94)))), (O_ - 106, 4)); ATL.paste(g, (ox * O_, oy * O_)); utay = np.array([(ox * O_ + O_ - 56) / (O_ * 3), (oy * O_ + 54) / (O_ * 2)])
    # -- da: đầu cổ, bàn tay, bàn chân --
    from itertools import count
    def tachuv(f, fu_, uv_): k = np.stack([f.ravel(), fu_.ravel()], 1); u, iv = np.unique(k, axis=0, return_inverse=True); return u[:, 0], uv_[u[:, 1]], iv.reshape(-1, 3)
    # bỏ khoang miệng, giữ mặt ngoài
    trongm = (cd[:, 1] > cy) & (np.abs(cd[:, 0]) < .03) & (cd[:, 2] < P['dau'][2] + .045) & (cd[:, 1] < P['dau'][1] + .06) & (cd[:, 1] > P['dau'][1] - .03) & (cd[:, 2] > P['dau'][2] - .03)
    lo = [];
    i, u2, g3 = tachuv(fd[dau & ~trongm], fu[dau & ~trongm], uv); v2, f2, q2 = giam(s.v[i], g3, .50 if not tre else .46, ou(u2)); n2 = pn(s.v, fd); k_, j_ = cKDTree(s.v[np.unique(fd)]).query(v2, k=3); lo.append((v2, f2, q2, n2[np.unique(fd)[j_]].mean(1)))
    tay = (np.abs(cd[:, 0]) > .10) & (cd[:, 1] < P['banT'][1] + .10) & (s.W[fd].mean(1)[:, [XT.index(b) for b in ('tayT', 'tayP', 'banT', 'banP')]].sum(1) > .6); chan = (cd[:, 1] < P['chanT'][1] + .16) & (s.W[fd].mean(1)[:, [XT.index(b) for b in ('cangT', 'cangP', 'chanT', 'chanP')]].sum(1) > .6)
    for m, ti in ((tay, .30), (chan, .20)): f3, v3 = gon(fd[m], s.v); v2, f2, _ = giam(v3, f3, ti); lo.append((v2, f2, np.broadcast_to(utay, (len(v2), 2)), pn(v2, f2)))
    pe = Phu('proxies/eyes_low-poly.pack'); ve = s.phu(pe); fe, feu = tach(pe.f), tach(pe.fu); i, u2, g3 = tachuv(fe, feu, pe.uv * [1, -1] + [0, 1]); ne = pn(ve, fe); lo.append((ve[i], g3, (np.array([ox * O_ + trong[0], oy * O_ + trong[1]]) + u2 * 150) / [O_ * 3, O_ * 2], ne[i]))
    o = np.cumsum([0] + [len(l[0]) for l in lo][:-1]); v = np.vstack([l[0] for l in lo]); f = np.vstack([l[1] + b for l, b in zip(lo, o)]); W = nw(v, s); md = v[:, 1] > P['dau'][1] + .02; W[md] = 0; W[md, XT.index('dau')] = 1; n = np.vstack([l[3] for l in lo]); luoi('da_' + ten, v, f, np.vstack([l[2] for l in lo]), W, n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9))
    # -- áo: thân, tay tới gần cổ tay, vạt phủ hông --
    iT = [XT.index(b) for b in ('vaiT', 'tayT', 'vaiP', 'tayP')]; iD = [XT.index(b) for b in ('duiT', 'duiP', 'cangT', 'cangP', 'chanT', 'chanP')]; iB = [XT.index('banT'), XT.index('banP')]; hong = P['duiT'][1]; ctay = P['banT'][1] + .012; wf = lambda f, L: s.W[f].mean(1)[:, L].sum(1)
    def v_ao(c, f): t = wf(f, iT); return np.where(t > .5, c[:, 1] > ctay, (c[:, 1] > eo - .02) & (c[:, 1] < P['co'][1] + .035)) & (wf(f, iB) < .5) & ~((c[:, 1] > P['co'][1] - .02) & (np.hypot(c[:, 0], c[:, 2] - P['co'][2]) < .02))
    eo = P['nguc'][1] - .03; hem = hong - (.13 if not tre else .10); R0 = Ru(s, hem, P['vaiT'][1], .017 if not tre else .015)
    def d_ao(v, W): t = W[:, iT].sum(1); tay = .016 + .030 * ss(P['tayT'][1] + .05, ctay, v[:, 1]); th = .013 + .020 * ss(P['nguc'][1] + .18, P['nguc'][1] - .02, v[:, 1]) + (.006 if nu_ else 0); return th * (1 - t) + tay * t + nep(v, .0035, 46) * ss(P['co'][1] - .05, P['co'][1] - .16, v[:, 1])
    def t_ao(v, n, W, bien):
        th = 1 - W[:, iT].sum(1); v = v.copy(); d = bien & (th > .6) & (v[:, 1] < eo + .04); v[d, 1] = eo - .012; a = np.arctan2(v[d, 0], v[d, 2] - R0.zc); q = R0.r(a, v[d, 1]); v[d, 0] = np.sin(a) * q; v[d, 2] = R0.zc + np.cos(a) * q
        co_ = bien & (v[:, 1] > P['co'][1] - .03); v[co_, 1] = P['co'][1] + .030 - .10 * (v[co_, 2] - P['co'][2]); return v
    v, f, W, bien = may(s, v_ao, d_ao, 16, t_ao, lambda v, W: R0.ep(v, 1 - W[:, iT].sum(1), P['vaiT'][1] + .04)); v0_, t0_ = v, W[:, iT].sum(1); v, f, _ = giam(v, f, .42 if not tre else .36); may.tay = t0_[cKDTree(v0_).query(v, k=4)[1]].mean(1)
    # vạt áo: ống vải nối từ eo xuống gấu, xòe nhẹ, có nếp
    nu_c, nv_c = 44, 7; A_, B_ = np.meshgrid(np.linspace(-np.pi, np.pi, nu_c + 1), np.linspace(0, 1, nv_c + 1)); yy = eo + .004 + (hem - eo - .004) * B_; rr = R0.r(A_.ravel(), yy.ravel()).reshape(A_.shape) + B_ * (.020 + .010 * np.sin(A_ * 7 + 1) + .005 * np.sin(A_ * 13 + 2)) + .002; vv = np.stack([np.sin(A_) * rr, yy, R0.zc + np.cos(A_) * rr], -1).reshape(-1, 3); I_ = np.arange(len(vv)).reshape(nv_c + 1, nu_c + 1); ff = tach(np.stack([I_[:-1, :-1], I_[1:, :-1], I_[1:, 1:], I_[:-1, 1:]], -1).reshape(-1, 4)); f = np.vstack([f, ff + len(v)]); v = np.vstack([v, vv]); may.tay = np.r_[may.tay, np.zeros(len(vv))]
    W = nw(v, s, 6, ('banT', 'banP')); th = 1 - ss(.30, .55, may.tay); W[th > .5] = nw(v[th > .5], s, 6, TAY) if (th > .5).any() else 0; k = ss(P['nguc'][1] + .04, P['nguc'][1] - .05, v[:, 1]) * (may.tay < .4); e = np.zeros_like(W); h_ = .42 * ss(eo - .02, hem, v[:, 1]); e[:, 0] = 1 - h_; e[:, XT.index('duiT')] = h_ * ss(-.07, .07, v[:, 0]); e[:, XT.index('duiP')] = h_ * ss(.07, -.07, v[:, 0]); W = W * (1 - k[:, None]) + e * k[:, None]; luoi('ao_' + ten, v, f, None, W)
    # -- quần: ống rộng, rủ thẳng --
    ma = P['chanT'][1] + (.07 if not tre else .06)
    def v_q(c, f): return (c[:, 1] > ma) & (c[:, 1] < P['nguc'][1] + .02) & (wf(f, iT + iB) < .3)
    def d_q(v, W): return .008 + .020 * ss(hong + .03, hong - .12, v[:, 1]) + nep(v, .005, 30) * ss(hong + .05, hong - .1, v[:, 1])
    def t_q(v, n, W, bien):
        k = ss(P['cangT'][1] + .12, ma, v[:, 1]); v = v.copy(); sg = np.sign(v[:, 0]); cx = sg * abs(P['cangT'][0]); cz = P['cangT'][2] - .004; dx, dz = v[:, 0] - cx, v[:, 2] - cz; r = np.hypot(dx, dz) + 1e-6; R_ = np.maximum(r, (.092 if not tre else .078) + .006 * np.sin(np.arctan2(dx, dz) * 5 + v[:, 1] * 9)); v[:, 0] = cx + dx / r * (r + (R_ - r) * k); v[:, 2] = cz + dz / r * (r + (R_ - r) * k); v[bien & (v[:, 1] < ma + .06), 1] = ma; return v
    v, f, W, bien = may(s, v_q, d_q, 14, t_q); v, f, _ = giam(v, f, .5 if not tre else .4); luoi('quan_' + ten, v, f, None, nw(v, s, 6, TAY))
# ---- tóc: mỗi kiểu nặn cho một dáng gốc, trong game co giãn theo đầu ----
OT = 512; AT = Image.new('RGBA', (OT * 3, OT * 2)); goc_ = dict(ngan='nam', cat='nam', bui='nu', duoi='nu', bim='nu', bob='gai'); TI = dict(ngan=1., cat=.7, bui=.62, duoi=.55, bim=.5, bob=.75)
for j, (k, t) in enumerate(TOC.items()):
    s = RUT[goc_[k]]; e = lay('hair', t); p = Phu(e['file']); v = s.phu(p); m = Image.open(A + 'textures/' + e['material'].get('dye', e['material']['diffuse'])).convert('RGBA').resize((OT, OT), Image.LANCZOS); g = np.array(m).astype('f4'); l = g[..., :3] @ [.3, .6, .1]; on = g[..., 3] > 60; l = l / (l[on].mean() + 1e-6) * 150; g[..., :3] = l.clip(0, 255)[..., None]; b = np.array(m)[..., 3] < 20
    AT.paste(Image.fromarray(g.clip(0, 255).astype('u1')), (j % 3 * OT, j // 3 * OT)); a, b = tach(p.f), tach(p.fu); K = np.stack([a.ravel(), b.ravel()], 1); u, iv = np.unique(K, axis=0, return_inverse=True); uv = p.uv[u[:, 1]] * [1, -1] + [0, 1]; uv = (np.array([j % 3, j // 3]) + uv.clip(.002, .998)) / [3, 2]; v2, f2, q2 = giam(v[u[:, 0]], iv.reshape(-1, 3), TI[k], uv); W = np.zeros((len(v2), len(XT))); W[:, XT.index('dau')] = 1; n = pn(v2, f2); c = s.P['dau'] + [0, .07, .0]; h = v2 - c; h /= np.linalg.norm(h, axis=1, keepdims=True) + 1e-9; n = n * np.sign((n * h).sum(1, keepdims=True)) * .5 + h; luoi('toc_' + k, v2, f2, q2, W, n / np.linalg.norm(n, axis=1, keepdims=True))
MT = [dict(name='da', pbrMetallicRoughness=dict(baseColorTexture=anh(ATL, 88), metallicFactor=0, roughnessFactor=.6)), dict(name='toc', pbrMetallicRoughness=dict(baseColorTexture=anh(AT), metallicFactor=0, roughnessFactor=.5), alphaMode='MASK', alphaCutoff=.4, doubleSided=True)]
ND = [dict(name=m['name'], mesh=i) for i, m in enumerate(ME)]
while len(BIN) % 4: BIN.append(0)
J = json.dumps(dict(asset=dict(version='2.0', generator='tools/nguoi/dan_nguoi.py', copyright='Co the, da, mat, toc: MakeHuman CC0 1.0. Trang phuc: du an That Tinh Truyen Ky', extras=dict(xuong=XT, khop=JOI, goctoc=goc_)), scene=0, scenes=[dict(nodes=list(range(len(ND))))], nodes=ND, meshes=ME, materials=MT, textures=[dict(source=i) for i in range(len(IMG))], images=IMG, accessors=AC, bufferViews=BV, buffers=[dict(byteLength=len(BIN))])).encode(); J += b' ' * (-len(J) % 4)
open(ra, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(J) + len(BIN)) + struct.pack('<II', len(J), 0x4E4F534A) + J + struct.pack('<II', len(BIN), 0x004E4942) + BIN); print('\nghi', ra, 28 + len(J) + len(BIN))
if len(sys.argv) > 2: ATL.save(sys.argv[2] + '_da.jpg'); AT.save(sys.argv[2] + '_toc.png')
