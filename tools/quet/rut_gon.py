"""Rút gọn mô hình quét CC0 của Poly Haven thành một tệp GLB nhỏ cho game.
Dùng: python rut_gon.py <thư mục kho zuujis-cc0> <tệp ra.glb>
Mỗi mô hình thành lưới 'ten.i.g' (gần) và 'ten.i.x' (xa), gốc ở giữa đáy, giữ UV để ảnh màu và ảnh gồ ghề 1K vẫn khớp."""
import bpy, sys, os, io, json, struct, glob, numpy as np
from PIL import Image
kho, ra = sys.argv[-2], sys.argv[-1]
N, N2, N3, N5, C = [os.path.join(kho, 'polyhaven-models-' + s) for s in ('nature', 'nature-2', 'nature-3', 'nature-5', 'containers-and-storage')]
# cỡ ảnh 0..3: bốn tảng đá khô dùng chung một ảnh 1024 chia bốn ô, cho cùng một chất liệu
# tên, kho, tam giác gần, xa, cỡ ảnh, tách từng mảnh?, chuẩn hoá về bán kính 1?
DS = [('rock_moss_set_01', N5, 1300, 220, 1024, 1, 1), ('rock_moss_set_02', N5, 1300, 220, 1024, 1, 1), ('boulder_01', N, 1500, 240, 0, 0, 1), ('namaqualand_boulder_02', N3, 1500, 240, 1, 0, 1), ('namaqualand_boulder_04', N3, 1500, 240, 2, 0, 1), ('coast_rocks_05', N, 1500, 240, 3, 0, 1),
      ('coastal_cliff_02', N, 9000, 1500, 1024, 0, 0), ('namaqualand_cliff_02', N3, 7000, 1200, 1024, 0, 0), ('namaqualand_cliff_01', N3, 5000, 800, 1024, 0, 0), ('mountainside', N3, 6000, 900, 1024, 0, 0),
      ('tree_stump_01', N5, 2200, 300, 512, 0, 0), ('dead_tree_trunk', N, 2200, 300, 512, 0, 0),
      ('wine_barrel_01', C, 2200, 360, 512, 0, 0), ('wooden_crate_01', C, 1600, 200, 512, 0, 0), ('wooden_crate_02', C, 1600, 200, 512, 0, 0), ('wooden_bucket_01', C, 1500, 260, 512, 0, 0), ('wooden_bucket_02', C, 1700, 260, 512, 0, 0), ('wicker_basket_01', C, 3600, 420, 512, 0, 0), ('wicker_basket_02', C, 3200, 400, 512, 0, 0), ('treasure_chest', C, 7000, 700, 1024, 0, 0)]
BIN = bytearray(); J = dict(asset=dict(version='2.0', generator='rut_gon.py'), buffers=[], bufferViews=[], accessors=[], meshes=[], materials=[], textures=[], images=[])
def bv(b):
    while len(BIN) % 4: BIN.append(0)
    J['bufferViews'].append(dict(buffer=0, byteOffset=len(BIN), byteLength=len(b))); BIN.extend(b); return len(J['bufferViews']) - 1
def ac(a, t, c, norm=False):
    d = dict(bufferView=bv(a.tobytes()), componentType=c, count=len(a), type=t)
    if norm: d['normalized'] = True
    if t == 'VEC3' and c == 5126: d['min'] = a.min(0).tolist(); d['max'] = a.max(0).tolist()
    J['accessors'].append(d); return len(J['accessors']) - 1
def anh(p, co, q):
    b = io.BytesIO(); Image.open(p).convert('RGB').resize((co, co), Image.LANCZOS).save(b, 'WEBP', quality=q, method=6)
    J['images'].append(dict(bufferView=bv(b.getvalue()), mimeType='image/webp')); J['textures'].append(dict(source=len(J['images']) - 1)); return len(J['textures']) - 1
def chung(L, q):
    im = Image.new('RGB', (1024, 1024))
    for i, p in enumerate(L): im.paste(Image.open(p).convert('RGB').resize((512, 512), Image.LANCZOS), (i % 2 * 512, i // 2 * 512))
    im.save('/tmp/chung.png'); return anh('/tmp/chung.png', 1024, q)
KHO = [f'{k}/{t}/1k/textures/{t}_%s_1k.jpg' for t, k, g, x, c, *_ in DS if c < 9]; MKHO = None
def lay(o, n):
    """chép lưới, gộp đỉnh trùng, giảm còn n tam giác, trả mảng"""
    m = o.data.copy(); c = bpy.data.objects.new('t', m); bpy.context.collection.objects.link(c); bpy.context.view_layer.objects.active = c
    import bmesh; b = bmesh.new(); b.from_mesh(m); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-5); bmesh.ops.triangulate(b, faces=b.faces); b.to_mesh(m); b.free()
    t = len(m.polygons)
    if t > n: d = c.modifiers.new('d', 'DECIMATE'); d.ratio = n / t; d.use_collapse_triangulate = True
    e = c.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); L = len(e.loops)
    v = np.empty(L, np.int32); e.loops.foreach_get('vertex_index', v); co = np.empty(len(e.vertices) * 3, np.float32); e.vertices.foreach_get('co', co); co = co.reshape(-1, 3)[v]
    no = np.empty(L * 3, np.float32); e.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3); uv = np.empty(L * 2, np.float32); e.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2).copy()
    ti = np.empty(len(e.loop_triangles) * 3, np.int32); e.loop_triangles.foreach_get('loops', ti); co = co[:, [0, 2, 1]] * [1, 1, -1]; no = no[:, [0, 2, 1]] * [1, 1, -1]; uv[:, 1] = 1 - uv[:, 1]
    bpy.data.objects.remove(c); bpy.data.meshes.remove(m); return co, no, uv, ti
def ghi(ten, m, co, no, uv, ti):
    k = np.round(np.hstack([co * 4000, no * 40, uv * 8192])).astype(np.int64); _, i, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); co, no, uv = co[i].astype(np.float32), no[i], uv[i].astype(np.float32); ti = inv.reshape(-1)[ti]
    n = np.zeros((len(co), 4), np.int8); n[:, :3] = np.round(no / np.maximum(np.linalg.norm(no, axis=1, keepdims=True), 1e-6) * 127)
    P = dict(attributes=dict(POSITION=ac(co, 'VEC3', 5126), NORMAL=ac(n, 'VEC4', 5120, True), TEXCOORD_0=ac(uv, 'VEC2', 5126)), indices=ac(ti.astype(np.uint16 if len(co) < 65536 else np.uint32), 'SCALAR', 5123 if len(co) < 65536 else 5125), material=m); J['meshes'].append(dict(name=ten, primitives=[P])); return len(ti) // 3
for ten, k, g, x, co_, tach, ch in DS:
    bpy.ops.wm.read_factory_settings(use_empty=True); d = f'{k}/{ten}/1k'; bpy.ops.import_scene.gltf(filepath=f'{d}/{ten}_1k.gltf'); O = [o for o in bpy.data.objects if o.type == 'MESH']
    for o in O: bpy.context.view_layer.update(); w = o.matrix_world.copy(); o.data = o.data.copy(); o.data.transform(w); o.parent = None; o.matrix_world.identity()
    T = f'{d}/textures/'; df = sorted(glob.glob(T + '*diff_1k.jpg')); assert len(df) == 1, df
    def tbm(f): a = np.asarray(Image.open(f).convert('RGB').resize((64, 64)), np.float32) / 255; return [round(float(v), 4) for v in (a[a.max(2) > .03] ** 2.2).mean(0)]
    def them_vl(m, n, tb, ten): J['materials'].append(dict(name=ten, extras=dict(tb=tb), pbrMetallicRoughness=dict(baseColorTexture=dict(index=m), metallicFactor=0), normalTexture=dict(index=n))); return len(J['materials']) - 1
    if co_ < 9:
        if MKHO is None: t = np.mean([tbm(f % 'diff') for f in KHO], 0); MKHO = them_vl(chung([f % 'diff' for f in KHO], 82), chung([f % 'nor_gl' for f in KHO], 84), [round(float(v), 4) for v in t], 'kho')
        MV = MKHO
    else: MV = them_vl(anh(df[0], co_, 80), anh(df[0].replace('_diff_', '_nor_gl_'), co_, 82), tbm(df[0]), ten)
    nhom = [[o] for o in O] if tach else [O]
    for i, ob in enumerate(nhom):
        s0 = None
        for duoi, n in (('g', g), ('x', x)):
            tong = sum(len(o.data.polygons) for o in ob); phan = [(0, *lay(o, max(12, int(n * len(o.data.polygons) / tong)))) for o in ob]
            A = np.vstack([p[1] for p in phan])
            if g >= 5000 and k != C: # vách đá: xoay cho mặt vỡ quay về +z
                if duoi == 'g': H = np.vstack([p[2] for p in phan]).mean(0); xo = np.arctan2(H[0], H[2]); print('huong', H.round(2))
                cs, sn = np.cos(xo), np.sin(xo); Q = np.array([[cs, 0, sn], [0, 1, 0], [-sn, 0, cs]]); phan = [(p[0], p[1] @ Q, p[2] @ Q, *p[3:]) for p in phan]; A = A @ Q
            if s0 is None:
                lo, hi = A.min(0), A.max(0); goc = np.array([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]); s0 = 2 / ((hi[0] - lo[0] + hi[2] - lo[2]) / 2) if ch else 1; kt = (hi - lo) * s0
            if co_ < 9:
                for p in phan: p[3][:] = (np.clip(p[3], .004, .996) + [co_ % 2, co_ // 2]) / 2
            dd = np.cumsum([0] + [len(p[1]) for p in phan]); c = ghi(f'{ten}.{i}.{duoi}', MV, (A - goc) * s0, np.vstack([p[2] for p in phan]), np.vstack([p[3] for p in phan]), np.concatenate([p[4] + dd[j] for j, p in enumerate(phan)]))
            print(ten, i, duoi, c, [round(float(v), 2) for v in kt], flush=True)
J['buffers'] = [dict(byteLength=len(BIN))]; js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4); BIN.extend(b'\0' * (-len(BIN) % 4)); open(ra, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(BIN)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(BIN), 0x004E4942) + BIN); print('MB', os.path.getsize(ra) / 1e6)
