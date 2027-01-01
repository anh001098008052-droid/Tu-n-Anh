"""gom các cây đã nướng thành một tệp GLB: dong_cay.py <ra.glb> <cạnh ảnh lá> <khóa...>"""
import sys, io, json, struct, numpy as np; from PIL import Image
ra, W = sys.argv[1], int(sys.argv[2]); BIN = bytearray(); J = dict(asset=dict(version='2.0', generator='nuong_cay.py', copyright='Mo hinh quet goc: Poly Haven, CC0', extras=dict(cay={})), buffers=[], bufferViews=[], accessors=[], meshes=[], materials=[], textures=[], images=[])
def bv(b):
    while len(BIN) % 4: BIN.append(0)
    J['bufferViews'].append(dict(buffer=0, byteOffset=len(BIN), byteLength=len(b))); BIN.extend(b); return len(J['bufferViews']) - 1
def ac(a, t, c, ch=False, mm=False):
    o = dict(bufferView=bv(a.tobytes()), componentType=t, count=len(a), type=c)
    if ch: o['normalized'] = True
    if mm: o['min'], o['max'] = a.min(0).tolist(), a.max(0).tolist()
    J['accessors'].append(o); return len(J['accessors']) - 1
def anh(im, q, **k): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6, **k); J['images'].append(dict(bufferView=bv(b.getvalue()), mimeType='image/webp')); J['textures'].append(dict(source=len(J['images']) - 1)); return dict(index=len(J['textures']) - 1), len(b.getvalue())
VO = {}
for k in sys.argv[3:]:
    z = np.load(k + '.npz'); m = Image.open(k + '_m.png').resize((W, W // 2), Image.LANCZOS); p = Image.open(k + '_p.png').resize((W // 2, W // 4), Image.LANCZOS); a, na = anh(m, 80, alpha_quality=90, exact=True); b, nb = anh(p, 82, exact=True); f = str(z['vo']) if 'vo' in z else ''
    if f and f not in VO: q = Image.open(f).convert('RGB'); c, nc = anh(q.resize((W // 2,) * 2, Image.LANCZOS), 80); g = str(z['vop']); d = anh(Image.open(g).convert('RGB').resize((W // 2,) * 2, Image.LANCZOS), 80)[0] if g else None; VO[f] = (c, d)
    J['materials'].append(dict(name=k + '_la', pbrMetallicRoughness=dict(baseColorTexture=a), normalTexture=b)); i = len(J['materials']) - 1
    if f: c, d = VO[f]; J['materials'].append(dict(name=k + '_vo', pbrMetallicRoughness=dict(baseColorTexture=c), **(dict(normalTexture=d) if d else {})))
    for t in (('sat', 'vua') if f else z['ten'].tolist()):
        f_ = 'vo' in z; v, n, u, c_, g, h, f = (z[f'{t}_{x}'] for x in 'vnucghf'); u = u.copy(); l = u[:, 0] < 1.5; u[l, 1] = 1 - u[l, 1] if f_ else u[l, 1]; q_ = np.linalg.norm(n, axis=1); n = np.where((q_ < 1e-6)[:, None], [[0, 1, 0]], n) / np.maximum(q_, 1e-6)[:, None].clip(1e-6) if (q_ > 1e-6).all() else np.where((q_ < 1e-6)[:, None], [[0, 1, 0]], n / np.maximum(q_, 1e-6)[:, None]); B4 = lambda a: np.pad(a, ((0, 0), (0, 4 - a.shape[1])))
        A = dict(POSITION=ac(v.astype('f4'), 5126, 'VEC3', mm=True), NORMAL=ac(B4(np.round(n * 127)).astype('i1'), 5120, 'VEC4', True), TEXCOORD_0=ac(u.astype('f4'), 5126, 'VEC2'), COLOR_0=ac(B4(np.round(np.sqrt(np.clip(c_ / 1.2, 0, 1)) * 255)).astype('u1'), 5121, 'VEC4', True), _NH=ac(np.round(np.c_[h[:, 0] / 6.2832 % 1, np.clip(h[:, 1:], 0, 1), np.clip(g / 1.25, 0, 1)] * 255).astype('u1'), 5121, 'VEC4', True))
        J['meshes'].append(dict(name=f'{k}.{t}', primitives=[dict(attributes=A, indices=ac(f.ravel().astype('u2' if len(v) < 65536 else 'u4'), 5123 if len(v) < 65536 else 5125, 'SCALAR'), material=i)]))
    if 'vo' not in z: print(k, 'ảnh', na // 1024, nb // 1024); continue
    J['asset']['extras']['cay'][k] = dict(imp=[round(float(x), 4) for x in z['imp']], H=round(float(z['H']), 3), R=round(float(z['R']), 3)); print(k, 'ảnh', na // 1024, nb // 1024, 'KB, đỉnh', len(z['sat_v']), len(z['vua_v']), 'tam giác', len(z['sat_f']), len(z['vua_f']))
J['buffers'] = [dict(byteLength=len(BIN))]; j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); BIN.extend(b'\0' * (-len(BIN) % 4)); open(ra, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(BIN)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(BIN), b'BIN\0') + BIN); print(ra, round((28 + len(j) + len(BIN)) / 1e6, 2), 'MB')
