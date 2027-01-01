"""Đóng gói xe cho bản hành động. Nguồn hình: PandhuWibowo/asia-3d-assets (CC BY 4.0), chỉ đọc dữ liệu GLB, không chạy mã của kho.
Ô tô con (sedan, hatch, suv) nặn lại từ xe 7 chỗ bằng cách đổi lát cắt ngang.
Chạy: <python có bpy> -I dong_xe.py <assets/vehicles> <ra.glb> [xem.obj-dir]"""
import sys, json, struct, io, numpy as np, bpy
from PIL import Image
D, RA = sys.argv[1:3]
MA = dict(paint=0, paint2=1, plastic=2, plastic_black=2, powder_black=2, bus_black=3, arch_dark=2, plastic_smooth=3, chrome=4, lamp_chrome=4, aluminium=5, steel=5, bus_rim=5, brake_disc=5, engine=5, powder_grey=5, steel_dark=6, rubber=7, tyre=7, seat=8, seat_leather=8, fabric=8, glass=9, glass_dark=9, bus_glass=9, glass_lamp=10, led=10, lamp_lens=10, red=11, lamp_red_bus=11, brake_light_on=12, orange=13, lamp_amber_bus=13, screen=14, mirror=15, mirror_glass=15, plate=16, bus_plate=16, bus_roof=0, rail_yellow=3)
BO = {'plate_text'}
# màu tuyến tính cho các mã không nhuộm
def doc(f):
    f_ = f; b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]
    def ac(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = {5126: 'f4', 5125: 'u4', 5123: 'u2', 5121: 'u1', 5120: 'i1', 5122: 'i2'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        q = np.frombuffer(B, t, a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k); return q.astype('f8') / {'i1': 127., 'i2': 32767., 'u1': 255., 'u2': 65535.}[t] if a.get('normalized') else q
    def anh(i): v = j['bufferViews'][j['images'][i]['bufferView']]; return Image.open(io.BytesIO(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]))
    ra = {}
    for n in j['nodes']:
        if 'mesh' not in n: continue
        P, N, U, C, F, k = [], [], [], [], [], 0
        for p in j['meshes'][n['mesh']]['primitives']:
            m = j['materials'][p['material']]; t = m['name']
            if t in BO: continue
            A = p['attributes']; v = ac(A['POSITION']).astype('f8'); f = ac(p['indices']).reshape(-1, 3).astype('i8'); c = m.get('pbrMetallicRoughness', {}); mau = c.get('baseColorFactor', [1, 1, 1, 1])[:3]
            ma = MA.get(t)
            if ma is None: ma = 18 if 'baseColorTexture' in c else 2 if max(mau) < .1 else 17
            if t in LIVERY: ma = 18
            u = ac(A['TEXCOORD_0']).astype('f8').copy() if 'TEXCOORD_0' in A else np.zeros((len(v), 2)); u = np.clip(u, 0, 1) if ma == 18 else u; h = HANG.get(f_.split('/')[-2], 0)
            if t == 'bus_livery': u[:, 1] = h * .1875 + u[:, 1] * .1875
            elif t == 'bus_sign': u = np.c_[u[:, 0] * .5, .75 + h * .0625 + u[:, 1] * .0625]
            elif ma == 18: ma = 19
            if ma == 16:  # biển số: tọa độ theo khung bao, bản trước và bản sau
                for e in (v[:, 2] > 0, v[:, 2] <= 0):
                    if e.any(): a, b = v[e].min(0), v[e].max(0); u[e] = np.c_[(v[e, 0] - a[0]) / max(b[0] - a[0], 1e-6), 1 - (v[e, 1] - a[1]) / max(b[1] - a[1], 1e-6)]; u[e, 0] = np.where(v[e, 2] > 0, u[e, 0], 1 - u[e, 0])
            P.append(v); N.append(ac(A['NORMAL']).astype('f8')); U.append(u); C.append(np.tile(np.r_[mau, ma], (len(v), 1))); F.append(f + k); k += len(v)
        ra[n['name']] = dict(P=np.vstack(P), N=np.vstack(N), U=np.vstack(U), C=np.vstack(C), F=np.vstack(F), T=np.array(n.get('translation') or [0, 0, 0], 'f8'))
    return ra, j, anh
LIVERY = {'bus_livery', 'bus_sign'}; HANG = dict(city_bus=0, intercity_bus=1, pickup_truck=2, angkot=3)  # hàng của mỗi xe trong ảnh sơn vẽ lúc chạy
# ---- nặn xe 7 chỗ ---- lát cắt gốc: cao, mũi, đuôi, nửa rộng
G = np.array([(.19, 2.30, -2.38, .82), (.23, 2.41, -2.44, .875), (.34, 2.455, -2.465, .898), (.55, 2.47, -2.475, .908), (.78, 2.462, -2.475, .912), (.93, 2.425, -2.465, .910), (1.01, 2.34, -2.460, .905), (1.055, 2.18, -2.457, .900), (1.09, 1.99, -2.453, .895), (1.13, 1.83, -2.45, .888), (1.22, 1.68, -2.44, .872), (1.40, 1.44, -2.42, .838), (1.60, 1.17, -2.385, .794), (1.73, .96, -2.35, .758), (1.81, .74, -2.30, .720), (1.865, .42, -2.20, .655), (1.90, .02, -2.03, .54), (1.918, -.35, -1.80, .36), (1.924, -.70, -1.5, .15)])
KM = dict( # cao gốc -> cao mới, mũi, đuôi, nửa rộng mới; r bánh
 sedan=(.322, [(0, 0, 2.05, -2.05, .78), (.19, .18, 2.10, -2.10, .80), (.34, .315, 2.25, -2.25, .872), (.78, .70, 2.265, -2.275, .888), (.93, .795, 2.18, -2.27, .886), (1.01, .845, 1.98, -2.265, .880), (1.055, .875, 1.70, -2.26, .875), (1.09, .90, 1.38, -2.25, .868), (1.13, .935, 1.05, -2.22, .856), (1.155, .965, .97, -2.12, .846), (1.18, .995, .91, -1.80, .832), (1.22, 1.025, .85, -1.60, .815), (1.40, 1.15, .60, -1.40, .755), (1.60, 1.285, .32, -1.13, .69), (1.73, 1.365, .13, -.95, .64), (1.81, 1.405, -.02, -.82, .585), (1.865, 1.43, -.16, -.70, .51), (1.90, 1.443, -.26, -.62, .40), (1.924, 1.452, -.40, -.50, .13)]),
 hatch=(.286, [(0, 0, 1.68, -1.66, .74), (.19, .17, 1.72, -1.70, .76), (.34, .29, 1.85, -1.82, .825), (.78, .645, 1.87, -1.845, .842), (.93, .77, 1.80, -1.84, .840), (1.01, .83, 1.66, -1.835, .836), (1.055, .865, 1.48, -1.83, .832), (1.09, .895, 1.28, -1.825, .826), (1.13, .935, 1.06, -1.815, .818), (1.18, .985, .95, -1.80, .806), (1.22, 1.02, .89, -1.785, .796), (1.40, 1.18, .62, -1.71, .744), (1.60, 1.33, .36, -1.61, .688), (1.73, 1.415, .17, -1.51, .642), (1.81, 1.455, .04, -1.43, .595), (1.865, 1.48, -.10, -1.30, .52), (1.90, 1.495, -.22, -1.16, .41), (1.924, 1.505, -.45, -.95, .13)]),
 suv=(.350, [(0, 0, 2.05, -2.03, .82), (.19, .22, 2.08, -2.06, .84), (.34, .345, 2.20, -2.20, .905), (.78, .765, 2.235, -2.245, .922), (.93, .92, 2.18, -2.24, .920), (1.01, .99, 2.02, -2.235, .915), (1.055, 1.025, 1.76, -2.23, .908), (1.09, 1.05, 1.44, -2.225, .90), (1.13, 1.085, 1.12, -2.21, .89), (1.18, 1.135, 1.0, -2.19, .876), (1.22, 1.17, .94, -2.17, .866), (1.40, 1.33, .68, -2.09, .815), (1.60, 1.485, .42, -1.98, .76), (1.73, 1.58, .22, -1.88, .715), (1.81, 1.63, .06, -1.78, .665), (1.865, 1.662, -.10, -1.64, .585), (1.90, 1.68, -.24, -1.48, .46), (1.924, 1.692, -.5, -1.2, .14)]))
def nan_(ra, k):
    r, L = KM[k]; L = np.array(L); I = lambda z, i: np.interp(z, L[:, 0], L[:, i]); g = lambda z, i: np.interp(z, G[:, 0], G[:, i]); o = {}
    def bien(p):
        x, z, s = p[:, 0], p[:, 1], p[:, 2]; W = g(z, 3); w = I(z, 4); f = np.where(s > 0, I(z, 2) / g(z, 1), I(z, 3) / g(z, 2)); return np.c_[x * w / W, I(z, 1), s * f]
    for t, m in ra.items():
        if t.startswith('wheel'):
            q = dict(m); c = m['T']; e = r / .37; q['P'] = m['P'] * [e * (.92 if k == 'hatch' else .95), e, e]; T = bien(np.array([[0, .37, c[2]]]))[0]; w = I(.5, 4); q['T'] = np.array([np.sign(c[0]) * (w - .12 * e), r, T[2]]); o[t] = q; continue
        P = m['P']; Q = bien(P); d = 1e-4; J = np.stack([(bien(P + np.eye(3)[i] * d) - Q) / d for i in range(3)], 2)  # đạo hàm để xoay pháp tuyến
        det = np.linalg.det(J); J[np.abs(det) < 1e-6] = np.eye(3); N = np.einsum('nji,nj->ni', np.linalg.inv(J), m['N']); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
        # gương và tay nắm ngoài vỏ giữ hình cứng
        nho = (np.abs(P[:, 0]) > g(P[:, 1], 3) + .012) & (P[:, 1] > 1.10) & (P[:, 2] > .9) if t == 'bodywork' else np.zeros(len(P), bool)
        for sg in (1, -1):
            e = nho & (P[:, 0] * sg > 0)
            if e.any(): c = np.array([[sg * .90, 1.15, 1.17]]); Q[e] = bien(c)[0] + (P[e] - c[0]) * .88; N[e] = m['N'][e]
        C = m['C'].copy()
        if t == 'bodywork' and k == 'sedan': C[np.isin(C[:, 3], (11, 12)) & (Q[:, 1] > .955), 3] = 0; e = C[:, 3] == 0; C[e, :3] = 1
        q = dict(m); q['P'], q['N'], q['C'] = Q, N, C; o[t] = q
    return o
# ---- gộp, giảm lưới, ghi ----
def gop(L, bo=(0, 0, 0)):
    k = 0; o = dict(P=[], N=[], U=[], C=[], F=[])
    for m in L: o['P'].append(m['P'] + m['T'] - np.array(bo)); [o[a].append(m[a]) for a in 'NUC']; o['F'].append(m['F'] + k); k += len(m['P'])
    return {a: np.vstack(v) for a, v in o.items()}
def voNgoai(m):
    """chỉ giữ mặt nhìn thấy được từ bên ngoài (kính coi như đục): bắn tia ra nhiều hướng, mặt nào hướng nào cũng bị che thì bỏ"""
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    P, F = m['P'], m['F']; t = BVHTree.FromPolygons(P.tolist(), F.tolist()); g = np.pi * (3 - 5 ** .5); H = []
    for i in range(90):
        y = 1 - 2 * (i + .5) / 90
        if y > -.25: q = (1 - y * y) ** .5; H.append(Vector((np.cos(g * i) * q, y, np.sin(g * i) * q)))
    A, B, C = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]; n = np.cross(B - A, C - A); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12); giu = np.zeros(len(F), bool)
    for w in ((1 / 3, 1 / 3, 1 / 3), (.7, .15, .15), (.15, .7, .15), (.15, .15, .7)):
        c = A * w[0] + B * w[1] + C * w[2]
        for i in np.where(~giu)[0]:
            k = Vector(n[i]); o = Vector(c[i])
            for h in H:
                e = k.dot(h)
                if abs(e) < .12: continue
                if t.ray_cast(o + k * (.004 if e > 0 else -.004), h, 20)[0] is None: giu[i] = 1; break
    print('   vỏ', len(F), '->', int(giu.sum())); return {**m, 'F': F[giu]}
TAM = [0]  # 1 khi đang làm xe vỏ phẳng (buýt, xe tải, xe lam); xe con vỏ cong thì gộp cạnh thẳng cho đỡ vỡ
def donLuoi(P, F, mi, Fu, n):
    """trước khi giảm: hoà các mặt đồng phẳng cùng chất liệu thành tấm lớn, rồi bỏ chi tiết vụn; nhờ vậy vỏ xe không bị xé khi gộp cạnh"""
    import bmesh
    me = bpy.data.meshes.new('d'); me.from_pydata(P.tolist(), [], F.tolist())
    if len(me.polygons) != len(mi): return P, F, mi, Fu
    for _ in range(mi.max() + 1): me.materials.append(bpy.data.materials.new('x'))
    me.polygons.foreach_set('material_index', mi.astype('i4')); u = me.uv_layers.new(name='u'); u.data.foreach_set('uv', Fu.reshape(-1).astype('f4'))
    b = bmesh.new(); b.from_mesh(me); bmesh.ops.dissolve_limit(b, angle_limit=.03, use_dissolve_boundaries=False, verts=b.verts, edges=b.edges, delimit={'MATERIAL', 'UV'}); bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(me); b.free()
    q = me; a = np.empty(len(q.vertices) * 3, 'f4'); q.vertices.foreach_get('co', a); V = a.reshape(-1, 3).astype('f8'); T = np.empty(len(q.polygons) * 3, 'i4'); q.loops.foreach_get('vertex_index', T); T = T.reshape(-1, 3).astype('i8'); M = np.empty(len(q.polygons), 'i4'); q.polygons.foreach_get('material_index', M); uv = np.empty(len(q.loops) * 2, 'f4'); q.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 3, 2).astype('f8'); bpy.data.meshes.remove(me)
    if len(T) > n * 1.15:
        r = np.arange(len(V))
        while 1:  # nhãn khối liền nhau
            k = r[T].min(1); r2 = r.copy(); [np.minimum.at(r2, T[:, c], k) for c in range(3)]; r2 = r2[r2]
            if (r2 == r).all(): break
            r = r2
        L, iv = np.unique(r[T[:, 0]], return_inverse=True); c = np.bincount(iv); lo = np.full((len(L), 3), 9e9); hi = -lo; [(np.minimum.at(lo, iv, V[T[:, e]]), np.maximum.at(hi, iv, V[T[:, e]])) for e in range(3)]; d = np.linalg.norm(hi - lo, axis=1); o = np.argsort(d / np.sqrt(c)); bo = np.zeros(len(L), bool); con = len(T)
        for i in o:
            if con <= n * 1.15: break
            if d[i] < .45: bo[i] = 1; con -= c[i]
        e = ~bo[iv]; T, M, uv = T[e], M[e], uv[e]
    e = (T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2]); T, M, uv = T[e], M[e], uv[e]; _, d1 = np.unique(np.sort(T, 1), axis=0, return_index=True); T, M, uv = T[d1], M[d1], uv[d1]
    print('   dọn', len(F), '->', len(T), 'cần', n); return V, T, M, uv
def giam(m, n):
    """giảm còn n tam giác bằng Decimate của Blender, giữ mã chất liệu trên mặt"""
    if len(m['F']) <= n: return m
    key = np.unique(np.c_[np.round(m['P'], 4)], axis=0, return_inverse=True); P, iv = key[0], key[1].ravel(); F = iv[m['F']]; e = (F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2]); F = F[e]; Fo = m['F'][e]; _, d1 = np.unique(np.sort(F, 1), axis=0, return_index=True); F, Fo = F[d1], Fo[d1]; Fc = m['C'][Fo[:, 0]]; Fu = m['U'][Fo]
    mats, mi = np.unique(np.round(Fc, 4), axis=0, return_inverse=True); mi = mi.ravel(); P, F, mi, Fu = donLuoi(P, F, mi, Fu, n) if TAM[0] else (P, F, mi, Fu); me = bpy.data.meshes.new('m'); me.from_pydata(P.tolist(), [], F.tolist()); ok = me.validate(); 
    for _ in mats: me.materials.append(bpy.data.materials.new('x'))
    if len(me.polygons) == len(mi): me.polygons.foreach_set('material_index', mi.astype('i4')); u = me.uv_layers.new(name='u'); u.data.foreach_set('uv', Fu.reshape(-1).astype('f4'))
    else: print('  !! lệch số mặt', len(me.polygons), len(mi))
    ob = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(ob); d = ob.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, n / len(F)); d.use_collapse_triangulate = True; dg = bpy.context.evaluated_depsgraph_get(); q = ob.evaluated_get(dg).to_mesh(); q.calc_loop_triangles(); a = np.empty(len(q.vertices) * 3, 'f4'); q.vertices.foreach_get('co', a); V = a.reshape(-1, 3).astype('f8'); T = np.array([t.vertices[:] for t in q.loop_triangles]); ML = np.array([t.material_index for t in q.loop_triangles]); LP = np.array([t.loops[:] for t in q.loop_triangles]); uv = np.empty(len(q.loops) * 2, 'f4'); q.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)[LP].astype('f8')
    ob.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); fl = np.linalg.norm(fn, axis=1, keepdims=True); un = fn / np.maximum(fl, 1e-12)
    # pháp tuyến góc: trung bình các mặt kề lệch dưới 45 độ
    from collections import defaultdict
    ke = defaultdict(list); [ke[v].append(i) for i, t in enumerate(T) for v in t]; N = np.zeros((len(T), 3, 3))
    for i, t in enumerate(T):
        for j, v in enumerate(t): L = np.array(ke[v]); s = un[L] @ un[i] > .7; w = fn[L[s]].sum(0); N[i, j] = w / max(np.linalg.norm(w), 1e-12)
    return dict(P=V[T].reshape(-1, 3), N=N.reshape(-1, 3), U=uv.reshape(-1, 2), C=np.repeat(mats[ML], 3, 0), F=np.arange(len(T) * 3).reshape(-1, 3))
buf = bytearray(); BV = []
def bv(b):
    while len(buf) % 4: buf.append(0)
    BV.append(dict(buffer=0, byteOffset=len(buf), byteLength=len(b))); buf.extend(b); return len(BV) - 1
def ghi(m):
    P, N, U, C, F = m['P'], m['N'], m['U'], m['C'], m['F']; lo, hi = P.min(0), P.max(0); s = np.maximum(hi - lo, 1e-6) / 65535; dung = np.isin(C[F[:, 0], 3], (18,)); 
    q = np.c_[np.round((P - lo) / s), np.round(N * 127) + 200000, np.round(C[:, :3] ** .5 * 255), C[:, 3], np.round(np.clip(U, 0, 1) * 65535) * np.isin(C[:, 3], (16, 18))[:, None]].astype('i8'); u, iv = np.unique(q, axis=0, return_inverse=True); F = iv.ravel()[F]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; k = u[F[:, 0], 9] == 9; F = np.vstack([F[~k], F[k]]); mo = int((~k).sum() * 3)
    # xếp lại đỉnh theo thứ tự dùng
    od = np.full(len(u), -1); fl = F.reshape(-1); _, first = np.unique(fl, return_index=True); od[fl[np.sort(first)]] = np.arange(len(first)); inv = np.argsort(np.where(od < 0, 1 << 40, od))[:len(first)]; u = u[inv]; F = od[F]
    big = len(u) > 65535
    return dict(v=len(u), i=int(F.size), mo=mo, lo=lo.round(5).tolist(), s=s.tolist(), P=bv(np.c_[u[:, :3], np.zeros(len(u))].astype('<u2').tobytes()), N=bv(np.c_[u[:, 3:6] - 200000, np.zeros(len(u))].astype('i1').tobytes()), M=bv(u[:, 6:10].astype('u1').tobytes()), U=bv(u[:, 10:12].astype('<u2').tobytes()), F=bv(F.astype('<u4' if big else '<u2').tobytes()), lon=int(big))
XE = []
def loc(m, p, xa):
    """bỏ những thứ không thấy được từ xa: ghế, viền crôm mảnh, màn hình"""
    if p in ('bt', 'bs', 'lai'): return m
    c = m['C'][m['F'][:, 0], 3]; bo = np.isin(c, (14, 15, 16) + ((4, 3, 10, 12, 13, 5) if xa else ())); return {**m, 'F': m['F'][~bo]} if (~bo).sum() > 200 else m
def them(ten, ra, muc, t_than, t_banh, kieu, xa=(2600, 420)):
    """ra: danh sách lưới theo mức chi tiết nguồn; muc: chỉ số nguồn cho mức 0, 1"""
    TAM[0] = ten in ("buyt", "khach", "tai", "lam"); ph = []; r0 = ra[0]; nhom = {'than': [t for t in r0 if t in ('bodywork', 'cabin', 'engine', 'body', 'frame')]}
    if 'steering' in r0: nhom['lai'] = ['steering']
    con = [t for t in r0 if not t.startswith('wheel') and t not in nhom['than'] and t != 'steering']; nhom['than'] += con
    if 'wheel_front' in r0: nhom['bt'], nhom['bs'] = ['wheel_front'], ['wheel_rear']
    elif 'wheel_right_front' in r0: nhom['bt'] = ['wheel_right_front']; nhom['bs'] = ['wheel_right_rear' if 'wheel_right_rear' in r0 else next(t for t in r0 if t.startswith('wheel') and t != 'wheel_right_front' and t != 'wheel_left_front')]
    for p, L in nhom.items():
        T = r0[L[0]]['T'] if p != 'than' else np.zeros(3); g = [gop([r[t] for t in L if t in r], T) for r in ra]; m0, m1 = g[muc[0]], g[muc[1]]; m2 = loc(gop([r0 if 0 else ra[muc[1]][t] for t in L if t in ra[muc[1]] and t != 'cabin'], T), p, 0); m2 = voNgoai(m2) if p == 'than' else m2; m1 = voNgoai(m1) if p == 'than' and ten in ('buyt', 'khach') else m1; m3 = loc(m2, p, 1); n = (t_than if p in ('than', 'lai') else t_banh); f = .25 if p == 'lai' else 1; M = [m0, giam(m1, int(n[0] * f)) if len(m1['F']) > n[0] * f * 1.15 else m1, giam(m2, int(n[1] * f)), giam(m3, max(24, int(n[2] * f)))]; ph.append(dict(ten=p, tam=T.round(4).tolist(), muc=[ghi(x) for x in M])); print('  ', ten, p, [x['i'] // 3 for x in ph[-1]['muc']], 'tâm', T.round(3))
    B = gop([m for m in r0.values()]); lo, hi = B['P'].min(0), B['P'].max(0); W = [(t, m['T'].round(4).tolist(), round(float(m['P'][:, 1].max()), 4)) for t, m in r0.items() if t.startswith('wheel')]; XE.append(dict(ten=ten, kieu=kieu, lo=lo.round(3).tolist(), hi=hi.round(3).tolist(), banh=W, phan=ph)); print(ten, lo.round(2), hi.round(2), W)
def lat(ra):
    """kho gốc là xe đi bên trái (tay lái phải, cửa buýt bên trái); lật gương cho đúng đường Việt Nam, chữ trên thân đảo lại để vẫn đọc xuôi"""
    o = {}
    for t, m in ra.items():
        q = {a: v.copy() for a, v in m.items()}; q['P'][:, 0] *= -1; q['N'][:, 0] *= -1; q['T'][0] *= -1; q['F'] = q['F'][:, ::-1]; e = q['C'][:, 3] == 18; b = e & (q['U'][:, 1] > .75); e &= ~b; q['U'][e, 0] = 1 - q['U'][e, 0]; q['U'][b, 0] = .5 - q['U'][b, 0]; e = q['C'][:, 3] == 16; q['U'][e, 0] = 1 - q['U'][e, 0]
        o[t.replace('left', '@').replace('right', 'left').replace('@', 'right')] = q
    return o
def nguon(k): L = [doc(f'{D}/{k}/{k}{e}.glb') for e in ('', '_lod1', '_lod2')]; return L if 'motorcycle' in k or 'scooter' in k or k == 'becak' else [(lat(a), *r) for a, *r in L]
if __name__ == '__main__':
    J = {}
    for t, k in (('so', 'underbone_motorcycle'), ('ga', 'maxi_scooter_elegant'), ('gat', 'maxi_scooter_sport')): q = nguon(k); them(t, [a[0] for a in q], (1, 2), (7000, 1500, 260), (900, 260, 60), 'may')
    m = nguon('luxury_mpv'); v = [a[0] for a in m]; them('bay7', v, (1, 2), (11000, 2200, 380), (900, 220, 48), 'oto')
    for k in KM: them(k, [nan_(a, k) for a in v], (1, 2), (11000, 2200, 380), (900, 220, 48), 'oto')
    for t, k in (('buyt', 'city_bus'), ('khach', 'intercity_bus'), ('tai', 'pickup_truck'), ('lam', 'angkot'), ('xich', 'becak')):
        q = nguon(k); them(t, [a[0] for a in q], (0, 1), (9000, 2200, 420), (700, 200, 48), 'lon' if t in ('buyt', 'khach') else 'oto' if t != 'xich' else 'xich')
    j = json.dumps(dict(asset=dict(version='2.0', copyright='CC BY 4.0, PandhuWibowo/asia-3d-assets, da chinh sua'), buffers=[dict(byteLength=len(buf))], bufferViews=BV, extras=dict(xe=XE)), separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    while len(buf) % 4: buf.append(0)
    open(RA, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(buf)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(buf), 0x004E4942) + bytes(buf)); print(RA, len(buf) // 1024, 'KB')
