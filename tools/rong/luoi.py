"""GIẢM LƯỚI (Blender) và TRẢI UV (xatlas): từ các mảnh tạc ra lưới dùng trong game, mọi mảnh chung một bản đồ UV.
python luoi.py <thư mục npz> <ra.npz>"""
import bpy, sys, numpy as np, xatlas
from scipy.ndimage import map_coordinates
d, ra = sys.argv[1:3]
SO = dict(than=15000, dau=10500, ham=3600, luoi=420, gac=2300); MAT_DO = dict(than=1., dau=2.7, ham=2.4, luoi=1.4, gac=1.3)
def giam(v, f, so):
    m = bpy.data.meshes.new('m'); m.vertices.add(len(v)); m.vertices.foreach_set('co', v.ravel()); m.loops.add(f.size); m.loops.foreach_set('vertex_index', f.ravel().astype('i4')); m.polygons.add(len(f)); m.polygons.foreach_set('loop_start', np.arange(0, f.size, 3, dtype='i4')); m.update(calc_edges=True); m.validate(); o = bpy.data.objects.new('o', m); bpy.context.scene.collection.objects.link(o)
    q = o.modifiers.new('d', 'DECIMATE'); q.ratio = so / len(f); q.use_collapse_triangulate = True; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); V = np.empty(len(e.vertices) * 3, 'f4'); e.vertices.foreach_get('co', V); I = np.empty(len(e.loop_triangles) * 3, 'i4'); e.loop_triangles.foreach_get('vertices', I); return V.reshape(-1, 3), I.reshape(-1, 3)
bpy.ops.wm.read_factory_settings(use_empty=True); A = xatlas.Atlas(); P = {}
for t, so in SO.items():
    Z = np.load(f'{d}/{t}.npz'); D = Z['D'].astype('f4'); lo, h = Z['lo'], float(Z['h']); v, f = giam(Z['v'], Z['f'], so); 
    # kéo lại sát bề mặt thật, mép đối xứng nằm đúng x = 0
    tai = lambda p: map_coordinates(D, ((np.c_[np.abs(p[:, 0]), p[:, 1:]] - lo) / h).T, order=1, mode='nearest')
    phap = lambda p, e: np.stack([tai(p + np.eye(3)[i] * e) - tai(p - np.eye(3)[i] * e) for i in range(3)], 1)
    E = np.sort(np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); u, c = np.unique(E, axis=0, return_counts=True); bien = np.zeros(len(v), bool); bien[u[c == 1].ravel()] = 1; giua = bien & (v[:, 0] < h * 1.2); v[giua, 0] = 0
    for _ in range(3): g = phap(v, h); g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-9; b = v - g * np.clip(tai(v), -h, h)[:, None] * .7; b[giua, 0] = 0; v = np.where(bien[:, None] & ~giua[:, None], v, b).astype('f4')
    n = phap(v, h * 1.3); n[giua, 0] = 0; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; gn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); f = f[:, ::-1].copy() if (gn * n[f[:, 0]]).sum() < 0 else f; P[t] = (v, f, n.astype('f4')); A.add_mesh(v * MAT_DO[t], f.astype('u4'), n.astype('f4')); print(t, len(v), len(f), flush=True)
co = xatlas.ChartOptions(); co.max_iterations = 4; co.normal_deviation_weight = 1.2; co.max_cost = 6; po = xatlas.PackOptions(); po.resolution = 2048; po.padding = 5; po.bruteForce = True; po.rotate_charts = True; A.generate(co, po); print('uv', A.chart_count, A.utilization, A.width, A.height, flush=True); R = {}
for i, t in enumerate(SO): vm, f, uv = A[i]; v, _, n = P[t]; R |= {t + '_v': v[vm], t + '_n': n[vm], t + '_f': f.astype('i4'), t + '_uv': uv.astype('f4'), t + '_goc': vm.astype('i4')}
np.savez(ra, **R)
