"""GIẢM LƯỚI và TRẢI UV cho các mảnh trang phục tạc bằng trường khoảng cách. python luoin.py <thư mục npz> <ra.npz>"""
import bpy, sys, numpy as np, xatlas
from scipy.ndimage import map_coordinates
SO = dict(ao=8200, trong=700, daiV=1700, daiD=1300, quan=2600, ung=5200, bao=1800, khan=3400, giap=3600, day=1100); DO = dict(ao=1., trong=.6, daiV=1.2, daiD=1.3, quan=.62, ung=.95, bao=1.25, khan=1.1, giap=1.45, day=1.1); PHU = dict(trong=('ao',), ao=('daiV', 'daiD'), quan=('ung',), day=('ao',), daiD=('daiV',), giap=('ao',), bao=(), ung=('quan',))
import os
if os.environ.get('BO') == 'somi': from somi import SO, DO, PHU  # bộ đồ thứ hai
def giam(v, f, so):
    m = bpy.data.meshes.new('m'); m.vertices.add(len(v)); m.vertices.foreach_set('co', v.ravel().astype('f4')); m.loops.add(f.size); m.loops.foreach_set('vertex_index', f.ravel().astype('i4')); m.polygons.add(len(f)); m.polygons.foreach_set('loop_start', np.arange(0, f.size, 3, dtype='i4')); m.update(calc_edges=True); m.validate(); o = bpy.data.objects.new('o', m); bpy.context.scene.collection.objects.link(o)
    q = o.modifiers.new('d', 'DECIMATE'); q.ratio = so / len(f); q.use_collapse_triangulate = True; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); V = np.empty(len(e.vertices) * 3, 'f4'); e.vertices.foreach_get('co', V); I = np.empty(len(e.loop_triangles) * 3, 'i4'); e.loop_triangles.foreach_get('vertices', I); return V.reshape(-1, 3), I.reshape(-1, 3)
class Vol:
    def __init__(s, Z): s.D = Z['D'].astype('f4'); s.lo = Z['lo']; s.h = float(Z['h'])
    def tai(s, p): return map_coordinates(s.D, ((p - s.lo) / s.h).T, order=1, mode='nearest')
    def phap(s, p, k=1.3): e = s.h * k; g = np.stack([s.tai(p + np.eye(3)[i] * e) - s.tai(p - np.eye(3)[i] * e) for i in range(3)], 1); return g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9)
if __name__ == '__main__':
    d, ra = sys.argv[1:3]; bpy.ops.wm.read_factory_settings(use_empty=True); A = xatlas.Atlas(); P = {}; than = np.load(sys.argv[3]) if len(sys.argv) > 3 else None
    for t, so in SO.items():
        Z = np.load(f'{d}/{t}.npz'); q = Vol(Z); v, f = Z['v'], Z['f']
        if 'san' in Z and Z['san']:  # lưới dựng sẵn: giữ nguyên, pháp tuyến lấy từ lưới
            gn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); n = np.zeros_like(v); [np.add.at(n, f[:, i], gn) for i in range(3)]; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12; P[t] = (v.astype('f4'), f, n.astype('f4')); A.add_mesh(v * DO[t], f.astype('u4'), n.astype('f4')); print(t, len(v), len(f), end=' | '); continue
        # bỏ mặt trong: mặt nằm trong thân hoặc trong mảnh phủ ngoài
        if than is not None:
            B = Vol(dict(D=than, lo=Z['lo'], h=Z['h'])); c = v[f].mean(1); bo = B.tai(c) < .0008
            for u in PHU.get(t, ()): bo |= Vol(np.load(f'{d}/{u}.npz')).tai(c) < -.004
            f = f[~bo]; dung = np.unique(f); m = np.full(len(v), -1); m[dung] = np.arange(len(dung)); v, f = v[dung], m[f]
        v, f = giam(v, f, min(so, len(f)))
        E = np.sort(np.vstack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1); u, c = np.unique(E, axis=0, return_counts=True); bien = np.zeros(len(v), bool); bien[u[c == 1].ravel()] = 1
        for _ in range(3): g = q.phap(v, 1.); v = np.where(bien[:, None], v, v - g * np.clip(q.tai(v), -q.h, q.h)[:, None] * .7).astype('f4')
        n = q.phap(v); gn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); f = f[:, ::-1].copy() if (gn * n[f[:, 0]]).sum() < 0 else f; P[t] = (v, f, n.astype('f4')); A.add_mesh(v * DO[t], f.astype('u4'), n.astype('f4')); print(t, len(v), len(f), end=' | ', flush=True)
    co = xatlas.ChartOptions(); co.max_iterations = 3; co.normal_deviation_weight = 1.2; co.max_cost = 7; po = xatlas.PackOptions(); po.resolution = 2048; po.padding = 5; po.bruteForce = False; po.rotate_charts = True; A.generate(co, po); print('\nuv', A.chart_count, A.utilization, A.width, A.height, flush=True); R = {}
    for i, t in enumerate(SO): vm, f, uv = A[i]; v, _, n = P[t]; R |= {t + '_v': v[vm], t + '_n': n[vm], t + '_f': f.astype('i4'), t + '_uv': uv.astype('f4')}
    np.savez(ra, **R)
