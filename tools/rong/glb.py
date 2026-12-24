"""GHÉP TẤT CẢ thành một tệp GLB chuẩn glTF 2.0: lưới 3 mức chi tiết, da PBR, 92 xương, 24 đoạn hoạt ảnh.
python glb.py <thư mục npz> <luoi_uv.npz> <tiền tố da> <ra.glb> [rộng da]"""
import sys, json, struct, io, numpy as np, bpy
from PIL import Image
import phu, xuong as X
from scipy.ndimage import map_coordinates
d, uvf, da, ra = sys.argv[1:5]; WD = int(sys.argv[5]) if len(sys.argv) > 5 else 4096; NHE = len(sys.argv) > 6; CAC = (1, 2) if NHE else (0, 1, 2); Z = np.load(uvf); C = phu.C
BIN = bytearray(); BV = []; AC = []
def bv(b, tg=None):
    while len(BIN) % 4: BIN.append(0)
    o = len(BIN); BIN.extend(b); BV.append(dict(buffer=0, byteOffset=o, byteLength=len(b)) | ({'target': tg} if tg else {})); return len(BV) - 1
def ac(a, ct, ty, tg=None, nm=False, mm=False):
    a = np.ascontiguousarray(a); r = dict(bufferView=bv(a.tobytes(), tg), componentType=ct, count=len(a), type=ty)
    if nm: r['normalized'] = True
    if mm: r |= dict(min=np.atleast_1d(a.min(0)).tolist(), max=np.atleast_1d(a.max(0)).tolist())
    AC.append(r); return len(AC) - 1
IMG = []; TEX = []
def anh(p, w=None, cl=88, lat=False):
    i = Image.open(p); 
    if w and i.width > w: i = i.resize((w, i.height * w // i.width), Image.LANCZOS)
    if lat: a = np.array(i); a[..., 1] = 255 - a[..., 1]; i = Image.fromarray(a)
    b = io.BytesIO(); png = i.mode == 'RGBA'; i.save(b, 'PNG', optimize=True) if png else i.convert('RGB').save(b, 'JPEG', quality=cl, subsampling=0 if lat else 2, optimize=True); IMG.append(dict(bufferView=bv(b.getvalue()), mimeType='image/png' if png else 'image/jpeg')); TEX.append(dict(source=len(IMG) - 1, sampler=0)); return dict(index=len(TEX) - 1)
pbr = lambda **k: dict(pbrMetallicRoughness=k)
_o = anh(da + '_orm.png', WD // 2, 86); VL = ['da', 'nga', 'mang', 'long', 'mat', 'da2', 'vang', 'ngoc']
MT = [dict(name='da') | pbr(baseColorTexture=anh(da + '_mau.png', WD, 86), metallicRoughnessTexture=_o) | dict(normalTexture=anh(da + '_phap.png', WD, 84, True), occlusionTexture=_o),
      dict(name='nga') | pbr(metallicFactor=.12, roughnessFactor=.36),
      dict(name='mang', doubleSided=True) | pbr(baseColorTexture=anh(da + '_mang.png', 1024 if NHE else 2048, 88), metallicFactor=.05, roughnessFactor=.52) | dict(normalTexture=anh(da + '_mangP.png', 1024 if NHE else 2048, 84, True)),
      dict(name='long', doubleSided=True, alphaMode='MASK', alphaCutoff=.42) | pbr(baseColorTexture=anh(da + '_long.png'), metallicFactor=0, roughnessFactor=.55),
      (lambda t: dict(name='mat', emissiveTexture=t, emissiveFactor=[1, 1, 1]) | pbr(baseColorTexture=t, metallicFactor=0, roughnessFactor=.08))(anh(da + '_mat.png')),
      dict(name='da2') | pbr(metallicFactor=.05, roughnessFactor=.55), dict(name='vang') | pbr(metallicFactor=1, roughnessFactor=.27), dict(name='ngoc', emissiveFactor=[.10, .55, .45]) | pbr(metallicFactor=.1, roughnessFactor=.1)]
DOI = np.array([X.SO[t[:-1] + 'P'] if t.endswith('_T') else X.SO[t[:-1] + 'T'] if t.endswith('_P') else X.SO[t] for t in X.TEN])
vol = {t: np.load(f'{d}/{t}.npz') for t in ('than', 'dau', 'ham', 'luoi', 'gac')}
def phapS(t, v):
    q = vol[t]; D = q['D'].astype('f4'); lo, h = q['lo'], float(q['h']); tai = lambda p: map_coordinates(D, ((np.c_[np.abs(p[:, 0]), p[:, 1:]] - lo) / h).T, order=1, mode='nearest'); e = h * 1.3; n = np.stack([tai(v + np.eye(3)[i] * e) - tai(v - np.eye(3)[i] * e) for i in range(3)], 1); n[np.abs(v[:, 0]) < 1e-5, 0] = 0; return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9)
def giam(v, f, uv, tl):
    """giảm lưới mà giữ bản đồ UV"""
    if tl >= 1: return v, f, uv
    k = np.round(v * 2e4).astype(np.int64); _, i0, iv = np.unique(k, axis=0, return_index=True, return_inverse=True); iv = iv.ravel(); f2 = iv[f]; ok = (f2[:, 0] != f2[:, 1]) & (f2[:, 1] != f2[:, 2]) & (f2[:, 0] != f2[:, 2]); f, f2 = f[ok], f2[ok]; m = bpy.data.meshes.new('m'); m.from_pydata(v[i0].tolist(), [], f2.tolist()); u = m.uv_layers.new(); u.data.foreach_set('uv', uv[f.ravel()].ravel().astype('f4')); o = bpy.data.objects.new('o', m); bpy.context.scene.collection.objects.link(o); q = o.modifiers.new('d', 'DECIMATE'); q.ratio = tl; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); V = np.array([x.co[:] for x in e.vertices]); L = np.array([x.loops[:] for x in e.loop_triangles]); I = np.array([x.vertices[:] for x in e.loop_triangles]); U = np.empty(len(e.loops) * 2, 'f4'); e.uv_layers[0].data.foreach_get('uv', U); U = U.reshape(-1, 2)
    a = np.c_[I.ravel(), np.round(U[L.ravel()] * 1e5)].astype(np.int64); _, j0, jv = np.unique(a, axis=0, return_index=True, return_inverse=True); V2 = V[I.ravel()[j0]]; V2[np.abs(V2[:, 0]) < 1e-4, 0] = 0; return V2, jv.reshape(-1, 3), U[L.ravel()[j0]]
def pn(v, f):
    k = np.round(v * 1e4).astype(np.int64); _, iv = np.unique(k, axis=0, return_inverse=True); iv = iv.ravel(); g = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); N = np.zeros((iv.max() + 1, 3)); [np.add.at(N, iv[f[:, i]], g) for i in range(3)]; n = N[iv]; return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)
def goi(W):
    """bốn xương nặng nhất"""
    i = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, i, 1); w = w / w.sum(1, keepdims=True); q = np.floor(w * 255 + .5).astype(int); q[:, 0] += 255 - q.sum(1); i[q == 0] = 0; return i.astype('u1'), q.astype('u1')
def muc(lod):
    G = {k: [] for k in VL}; tl = (1., .40, .14)[lod]
    for t in vol:
        v, f, uv = giam(Z[t + '_v'], Z[t + '_f'], Z[t + '_uv'], tl); n = phapS(t, v)
        if t == 'than': k = np.round(v * 2e4).astype(np.int64); _, i0, iv = np.unique(k, axis=0, return_index=True, return_inverse=True); iv = iv.ravel(); W = X.ts_than(v[i0], iv[f])[iv]
        elif t in ('ham', 'luoi'): W = np.zeros((len(v), len(X.TEN))); W[:, X.SO['ham']] = 1
        else: W = X.ts_dau(v)
        G['da'] += [(v, n, uv, f, None, W), (v * [-1, 1, 1], n * [-1, 1, 1], uv, f[:, ::-1], None, W[:, DOI])]
    P, _ = phu.dung(d, 1 if lod == 0 else 0)
    for vl, v, f, uv, mau, xg, n in P:
        if lod == 2 and vl in ('ngoc',): continue
        w = xg(v) if callable(xg) else xg; W = np.zeros((len(v), len(X.TEN)))
        for k, x in w.items(): W[:, X.SO[k]] += x
        gn = pn(v, f); n = gn if n is None else np.asarray(n)
        if (gn * n).sum() < 0: f = f[:, ::-1]
        g = {'yenD': 'da2', 'daM': 'da2'}.get(vl, vl); mau = np.broadcast_to(C('#5c2417'), (len(v), 3)) if vl == 'yenD' else mau
        if vl not in ('mang', 'mat') and vl != 'yenD' and vl != 'long':  # ống kín: pháp tuyến phải hướng ra ngoài
            pass
        G[g].append((v, n, uv, f, mau, W))
    pr = []; so = 0
    for k in VL:
        if not G[k]: continue
        v = np.vstack([g[0] for g in G[k]]); n = np.vstack([g[1] for g in G[k]]); uv = np.vstack([g[2] for g in G[k]]); mau = None if k in ('da', 'mang', 'mat') else np.vstack([g[4] for g in G[k]]); W = np.vstack([g[5] for g in G[k]]); o = np.cumsum([0] + [len(g[0]) for g in G[k]][:-1]); f = np.vstack([g[3] + b for g, b in zip(G[k], o)]); i, w = goi(W); at = dict(POSITION=ac(v.astype('<f4'), 5126, 'VEC3', 34962, mm=True), NORMAL=ac(n.astype('<f4'), 5126, 'VEC3', 34962), JOINTS_0=ac(i, 5121, 'VEC4', 34962), WEIGHTS_0=ac(w, 5121, 'VEC4', 34962, True))
        if k in ('da', 'mang', 'long', 'mat'): at['TEXCOORD_0'] = ac(uv.astype('<f4'), 5126, 'VEC2', 34962)
        if mau is not None: at['COLOR_0'] = ac(np.c_[(mau.clip(0, 1) * 255 + .5), np.full(len(v), 255)].astype('u1'), 5121, 'VEC4', 34962, True)
        I = f.ravel(); pr.append(dict(attributes=at, indices=ac(I.astype('<u2') if len(v) < 65536 else I.astype('<u4'), 5123 if len(v) < 65536 else 5125, 'SCALAR', 34963), material=VL.index(k))); so += len(f)
    print('LOD', lod, so, 'tam giac', flush=True); return pr
bpy.ops.wm.read_factory_settings(use_empty=True); ME = [dict(name=f'ThanhLong_LOD{i}', primitives=muc(i)) for i in CAC]
ND = [dict(name=t, translation=[float(q) for q in (X.VT[t] - (X.VT[X.CHA[t]] if X.CHA[t] else 0))]) for t in X.TEN]
for t in X.TEN: c = [X.SO[k] for k in X.TEN if X.CHA[k] == t]; ND[X.SO[t]] |= {'children': c} if c else {}
nb = len(ND); ib = np.tile(np.eye(4), (nb, 1, 1)); ib[:, 3, :3] = [-X.VT[t] for t in X.TEN]; SK = [dict(name='xuong', joints=list(range(nb)), inverseBindMatrices=ac(ib.reshape(nb, 16).astype('<f4'), 5126, 'MAT4'), skeleton=0)]
for j, i in enumerate(CAC): ND.append(dict(name=f'ThanhLong_LOD{i}', mesh=j, skin=0))
ND.append(dict(name='ThanhLong', children=[0] + [nb + j for j in range(len(CAC))])); AN = []; vao = {}
for k in X.DOAN:
    dd, n, Q, D = X.nuong(k); ti = vao.setdefault((n, dd), None)
    if ti is None: ti = vao[(n, dd)] = ac(np.linspace(0, dd, n).astype('<f4'), 5126, 'SCALAR', mm=True)
    ch, sm = [], []
    for j, t in enumerate(X.TEN):
        q = Q[:, j]
        if np.abs(q - [0, 0, 0, 1]).max() < 2e-4: continue
        sm.append(dict(input=ti, output=ac(np.round(q * 32767).astype('<i2'), 5122, 'VEC4', nm=True), interpolation='LINEAR')); ch.append(dict(sampler=len(sm) - 1, target=dict(node=j, path='rotation')))
    if np.abs(D).max() > 1e-4: sm.append(dict(input=ti, output=ac(D.astype('<f4'), 5126, 'VEC3'), interpolation='LINEAR')); ch.append(dict(sampler=len(sm) - 1, target=dict(node=0, path='translation')))
    AN.append(dict(name=k, channels=ch, samplers=sm, extras=dict(lap=X.DOAN[k][1])))
while len(BIN) % 4: BIN.append(0)
J = json.dumps(dict(asset=dict(version='2.0', generator='Tạc bằng Python, tools/rong'), scene=0, scenes=[dict(nodes=[len(ND) - 1])], nodes=ND, meshes=ME, skins=SK, animations=AN, materials=MT, textures=TEX, images=IMG, samplers=[dict(magFilter=9729, minFilter=9987, wrapS=33071, wrapT=33071)], accessors=AC, bufferViews=BV, buffers=[dict(byteLength=len(BIN))]), separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4); open(ra, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(J) + len(BIN)) + struct.pack('<II', len(J), 0x4E4F534A) + J + struct.pack('<II', len(BIN), 0x004E4942) + BIN); print('ghi', ra, round((28 + len(J) + len(BIN)) / 1e6, 2), 'MB')
