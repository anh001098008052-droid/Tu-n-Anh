"""Nướng cây quét CC0 (Poly Haven) thành cây nhẹ cho game.
python nuong_cay.py <tên>:<số lưới> <khóa> <tỉ lệ> [cụm gần] [cụm vừa]
Ra <khóa>.npz (lưới gần, vừa), <khóa>_m.png (2048x1024: trái 4 ô cụm lá 512, phải 8 hướng nhìn 256x512), <khóa>_p.png (pháp tuyến, che sáng)"""
import bpy, sys, math, os, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from doc import doc; from xem import luoi
from scipy.cluster.vq import kmeans2; from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components; from PIL import Image
n, i = sys.argv[1].split(':'); KH = sys.argv[2]; TL = float(sys.argv[3]); KG, KV = (int(x) for x in (sys.argv[4:6] or (360, 130))); r = np.random.default_rng(3); nm = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
D = doc(n, int(i)); la = [p for p in D if p['la']][0]; go = [p for p in D if not p['la']]; than = max(go, key=lambda p: -p['v'][:, 1].min() * 10 + np.ptp(p['v'][:, 1]) * .1 if 'dead' not in p['ten'] else -99); canh = [p for p in go if p is not than]
# bỏ mảng đất dính ở gốc
c = than['v'][than['f']]; ng = nm(np.cross(c[:, 1] - c[:, 0], c[:, 2] - c[:, 0])); H = la['v'][:, 1].max(); bo = (c[..., 1].max(1) < H * .022) & (np.abs(ng[:, 1]) > .55); than['f'] = than['f'][~bo]; g0 = than['v'][np.unique(than['f'])]; g0 = g0[g0[:, 1] < H * .05]; tam = np.array([g0[:, 0].mean(), 0, g0[:, 2].mean()])
for p in D: p['v'] = (p['v'] - tam).astype('f4')
print(n, 'cao', H, 'thân', than['ten'], len(than['f']), 'cành', [(p['ten'], len(p['f'])) for p in canh], 'lá', len(la['f']), 'uv thân', than['uv'].min(0), than['uv'].max(0))
# ---- vật liệu chụp: màu thuần, pháp tuyến, che sáng
def tachNen(P):
    """ảnh lá JPG của Poly Haven nền đen, không có kênh trong suốt: suy mặt nạ từ độ sáng, loang màu lá ra ngoài mép cho khỏi viền đen"""
    if 'nen' in P: return P['nen']
    from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf
    d = np.asarray(Image.open(P['mau']).convert('RGB')).astype('f4') / 255; k = d.max(2); P['nen'] = None
    if P['la'] and (k < .03).mean() > .06: a = np.clip((gf(k, .6) - .075) * 14, 0, 1); ii = edt(a < .97, return_distances=False, return_indices=True); f = f'/tmp/claude-0/s/494266137893/scratchpad/cay/_nen_{KH}.png'; Image.fromarray((np.dstack([d[ii[0], ii[1]], a]) * 255 + .5).astype('u1')).save(f); P['nen'] = f; print('   tách nền đen: lá chiếm', round(float(a.mean()), 2))
    return P['nen']
def vl(P, kieu):
    m = bpy.data.materials.new('v'); m.use_nodes = True; N = m.node_tree; N.nodes.clear(); o = N.nodes.new('ShaderNodeOutputMaterial'); e = N.nodes.new('ShaderNodeEmission'); N.links.new(e.outputs[0], o.inputs[0]); nn_ = tachNen(P)
    if nn_: q = N.nodes.new('ShaderNodeTexImage'); q.image = bpy.data.images.load(nn_, check_existing=True); q.image.alpha_mode = 'CHANNEL_PACKED'; tt_ = N.nodes.new('ShaderNodeBsdfTransparent'); x_ = N.nodes.new('ShaderNodeMixShader'); N.links.new(q.outputs[1], x_.inputs[0]); N.links.new(tt_.outputs[0], x_.inputs[1]); N.links.new(e.outputs[0], x_.inputs[2]); N.links.new(x_.outputs[0], o.inputs[0])
    if kieu == 'mau': t = N.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(nn_ or P['mau'], check_existing=True); t.image.alpha_mode = 'CHANNEL_PACKED'; N.links.new(t.outputs[0], e.inputs[0])
    elif kieu == 'phap':
        g = N.nodes.new('ShaderNodeNewGeometry'); a = N.nodes.new('ShaderNodeVectorMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = (.5,) * 3; a.inputs[2].default_value = (.5,) * 3; N.links.new(g.outputs['Normal'], a.inputs[0]); N.links.new(a.outputs[0], e.inputs[0])
    else: a = N.nodes.new('ShaderNodeAmbientOcclusion'); a.samples = 6; a.inputs['Distance'].default_value = kieu; N.links.new(a.outputs['AO'], e.inputs[0])
    return m
tachNen(la); bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.render.film_transparent = True; s.view_settings.view_transform = 'Raw'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.color_depth = '8'; s.cycles.use_denoising = False; s.cycles.max_bounces = 0; s.cycles.transparent_max_bounces = 24; s.cycles.pixel_filter_type = 'BLACKMAN_HARRIS'; s.cycles.filter_width = 1.1
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.clip_start = .001; cam.clip_end = 500; co = bpy.data.objects.new('c', cam); s.collection.objects.link(co); s.camera = co; sB = lambda v: np.array([v[0], -v[2], v[1]])  # game -> blender
import mathutils
CHI = os.environ.get('CHI')  # chỉ dựng lại lưới, giữ ảnh cũ
def chup(OB, cc, rr, uu, ww, sx, sy, W, HH, che, mau=20):
    """chụp thẳng góc: tâm cc, trục phải rr, trên uu, về phía máy ww (tọa độ game)"""
    if CHI: return [np.zeros((HH, W, 4), "f4")] * 3
    M = np.eye(4); M[:3, 0], M[:3, 1], M[:3, 2] = sB(rr), sB(uu), sB(ww); M[:3, 3] = sB(cc) + sB(ww) * 100; co.matrix_world = mathutils.Matrix(M.tolist()); ax = (sx / W) / (sy / HH); s.render.pixel_aspect_x, s.render.pixel_aspect_y = max(1, ax), max(1, 1 / ax); s.render.resolution_x, s.render.resolution_y = W, HH; cam.sensor_fit = 'VERTICAL'; cam.ortho_scale = 2 * sy; R = []
    for k in ('mau', 'phap', che):
        for o, P in OB: o.data.materials.clear(); o.data.materials.append(vl(P, k))
        s.cycles.samples = mau; s.view_settings.view_transform = 'Raw'; f = f'/tmp/claude-0/s/494266137893/scratchpad/cay/_{KH}.png'; s.render.filepath = f; bpy.ops.render.render(write_still=True); R.append(np.asarray(Image.open(f).convert('RGBA')).astype('f4') / 255)
    return R
def phan(P, k): f = P['f'][k]; u, iv = np.unique(f, return_inverse=True); return {**P, 'v': P['v'][u], 'uv': P['uv'][u], 'f': iv.reshape(-1, 3)}
# ---- gom lá thành cụm
v = la['v']; f = la['f']; cl = v[f].mean(1); ar = np.linalg.norm(np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]), axis=1); sb = r.choice(len(cl), 60000, p=ar / ar.sum()); P0 = cl[sb]
def cum(K):
    t, _ = kmeans2(P0, K, minit='++', seed=5, iter=12); d, nh = cKDTree(t).query(P0); O = []
    for k in range(K):
        q = P0[nh == k]
        if len(q) < 12: continue
        c = q.mean(0); w, E = np.linalg.eigh(np.cov((q - c).T)); ra = c - [0, max(H * .30, c[1] - H * .30), 0]; u = E[:, 2]; ngoai = nm(ra * [1, .8, 1]); u = u * np.sign(u @ ngoai + 1e-6); u = nm(u + ngoai * .5); z = E[:, 0]; z = z * np.sign(z[1] + 1e-6); z = nm(z - u * (z @ u)); x = np.cross(u, z); q = q - c; su, sx = np.percentile(np.abs(q @ u), 95), np.percentile(np.abs(q @ x), 95); O.append((c, u, x, z, max(su, sx) * 1.12, len(q), w[0] / w[2], k))
    return O, nh, t
CG, nh, tG = cum(KG); CV, _, _ = cum(KV); dt = np.array([a[5] for a in CG]); nhf = cKDTree(tG).query(cl)[1]
# ---- bốn ô cụm lá tiêu biểu
_, iw = np.unique(np.round(v / H * 1e5).astype('i8'), axis=0, return_inverse=True); gl = iw.ravel()[f]; NL = iw.max() + 1; ml = connected_components(coo_matrix((np.ones(len(gl) * 2), (np.r_[gl[:, 0], gl[:, 1]], np.r_[gl[:, 1], gl[:, 2]])), (NL, NL)), directed=False)[1][gl[:, 0]]; KL = ml.max() + 1; dl = np.bincount(ml, minlength=KL); tl = np.stack([np.bincount(ml, cl[:, j], KL) / np.maximum(dl, 1) for j in range(3)], 1); print('   lá rời', KL, 'mảnh, tam giác mỗi lá', round(len(f) / KL))
A = np.zeros((1024, 2048, 4), 'f4'); B = np.zeros((1024, 2048, 4), 'f4'); ung = sorted(range(len(CG)), key=lambda k: -(dt[k] / np.median(dt)).clip(0, 1.6) + CG[k][6] * 1.5 + abs(CG[k][1][1]) * .4)[:14]; ung = ung[::3][:4]; ccf = [(p, p['v'][p['f']].mean(1)) for p in canh]
for o_, k in enumerate(ung):
    c, u, x, z, S, *_ = CG[k]; q = cl - c; tr = (nhf == CG[k][7]) | ((np.abs(q @ u) < S * .72) & (np.abs(q @ x) < S * .72) & (np.abs(q @ z) < S * .45)) if KG < 600 else (np.abs(q @ u) < S) & (np.abs(q @ x) < S) & (np.abs(q @ z) < S * .16); du = np.bincount(ml, tr, KL) / np.maximum(dl, 1); ql = tl - c; rq = np.hypot(ql @ u, ql @ x) / S; day = np.abs(ql @ z) < S * (.45 if KG < 600 else .16); mep = np.zeros(KL); np.maximum.at(mep, ml, np.maximum(np.abs(q @ u), np.abs(q @ x)) / S); tr = ((mep < .985) & (rq < .93) & (day | (du > .6)))[ml]; L = [phan(la, tr)]
    for p, cc in ccf:
        q = cc - c; m = (np.hypot(q @ u, q @ x) < S * .9) & (np.abs(q @ z) < S * .5); j = np.where(m)[0]; gan = cKDTree(cl[tr][::7]).query(cc[j])[0] < S * .085; m[:] = False; m[j[gan]] = True
        if m.sum() > 3: L.append(phan(p, m))
    OB = [(luoi(p, 'x'), p) for p in L]; m_, p_, a_ = chup(OB, c, x, u, z, S, S, 512, 512, S * .5); y0, x0 = o_ // 2 * 512, o_ % 2 * 512; A[y0:y0 + 512, x0:x0 + 512] = m_
    N = p_[..., :3] * 2 - 1; N = np.stack([N @ sB(x), N @ sB(u), N @ sB(z)], -1); N *= np.sign(N[..., 2:] + 1e-6); B[y0:y0 + 512, x0:x0 + 512] = np.dstack([N * .5 + .5, a_[..., 0]])
    for o, _ in OB: bpy.data.objects.remove(o)
# ---- tám hướng nhìn cả cây
al = np.vstack([p['v'] for p in D]); R0 = np.percentile(np.hypot(al[:, 0], al[:, 2]), 99.8) * 1.02; hy = H * .515; sx, sy = R0, hy; OB = [(luoi(p, 'x'), p) for p in D]
for k in range(8):
    a = k / 8 * 2 * math.pi; w = np.array([math.sin(a), 0, math.cos(a)]); x = np.array([math.cos(a), 0, -math.sin(a)]); m_, p_, a_ = chup(OB, np.array([0, sy - H * .012, 0]), x, np.array([0, 1., 0]), w, sx, sy, 256, 512, H * .12); y0, x0 = k // 4 * 512, 1024 + k % 4 * 256; A[y0:y0 + 512, x0:x0 + 256] = m_; N = p_[..., :3] * 2 - 1; N = np.stack([N[..., 0], N[..., 2], -N[..., 1]], -1); fr = np.sign(N @ w)[..., None]; N = N * np.where(fr == 0, 1, fr); B[y0:y0 + 512, x0:x0 + 256] = np.dstack([N * .5 + .5, a_[..., 0]])
for o, _ in OB: bpy.data.objects.remove(o)
from scipy.ndimage import distance_transform_edt as edt
if CHI: A[:] = 1
al = A[..., 3]; ii = edt(al < .6, return_distances=False, return_indices=True); C_ = np.where(al[..., None] > .02, A[..., :3], 0); C_ = C_[ii[0], ii[1]]; C_ = np.where(C_ < .0031308, C_ * 12.92, 1.055 * np.maximum(C_, 1e-6) ** (1 / 2.4) - .055); B = B[ii[0], ii[1]]
CHI or Image.fromarray((np.dstack([C_, al]).clip(0, 1) * 255 + .5).astype('u1')).save(KH + '_m.png'); CHI or Image.fromarray((B.clip(0, 1) * 255 + .5).astype('u1')).save(KH + '_p.png')
# ---- thân, cành rút gọn
def giam(P, m):
    o = luoi(P, 'g'); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=H * 2e-5); bpy.ops.object.mode_set(mode='OBJECT'); d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, m / max(1, len(o.data.polygons))); d.use_collapse_triangulate = True; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); nl = len(e.loops); vi = np.empty(nl, 'i4'); e.loops.foreach_get('vertex_index', vi); uv = np.empty(nl * 2, 'f4'); e.uv_layers[0].data.foreach_get('uv', uv); v_ = np.empty(len(e.vertices) * 3, 'f4'); e.vertices.foreach_get('co', v_); n_ = np.empty(len(e.vertices) * 3, 'f4'); e.vertices.foreach_get('normal', n_); v_, n_, uv = v_.reshape(-1, 3)[:, [0, 2, 1]] * [1, 1, -1], n_.reshape(-1, 3)[:, [0, 2, 1]] * [1, 1, -1], uv.reshape(-1, 2) * [1, -1] + [0, 1]; a = np.c_[vi, np.round(uv * 4096)].astype('i8'); _, j, iv = np.unique(a, axis=0, return_index=True, return_inverse=True); bpy.data.objects.remove(o); return dict(v=v_[vi[j]], n=n_[vi[j]], uv=uv[j], f=iv.ravel().reshape(-1, 3))
def lonnhat(P, k):  # chỉ giữ những nhánh dài
    f = P['f']
    if len(f) > 9e5: # mạng cành dính liền: bỏ nhánh con mảnh trước khi rút gọn
        t = P['v'][f]; e = np.stack([np.linalg.norm(t[:, i] - t[:, (i + 1) % 3], axis=1) for i in range(3)], 1).min(1); P = phan(P, e > np.quantile(e, 1 - (.05 if k > 100 else .018))); f = P['f']
    vv, iv = np.unique(np.round(P['v'] / H * 2e4).astype(int), axis=0, return_inverse=True); iv = iv.ravel(); g = iv[f]; m = coo_matrix((np.ones(len(g) * 2), (np.r_[g[:, 0], g[:, 1]], np.r_[g[:, 1], g[:, 2]])), (len(vv),) * 2); nh = connected_components(m, directed=False)[1][g[:, 0]]; c = P['v'][f].mean(1); K = nh.max() + 1; lo = np.full((K, 3), 9e9); hi = -lo; np.minimum.at(lo, nh, c); np.maximum.at(hi, nh, c); dai = np.linalg.norm(hi - lo, axis=1); tot = np.argsort(-dai)[:k]; print('   nhánh', K, 'giữ', len(tot), 'dài nhất', dai[tot[0]].round(2), 'ngắn', dai[tot[-1]].round(2)); return phan(P, np.isin(nh, tot))
def ong(P, k, doan, canh_):
    """mỗi nhánh quét là một ống mảnh: đo tâm và bán kính theo chiều dài rồi dựng lại ống tròn sạch; trả None nếu nhánh dính thành mạng"""
    vv, iv = np.unique(np.round(P['v'] / H * 2e4).astype(int), axis=0, return_inverse=True); iv = iv.ravel(); f = P['f']; g = iv[f]; m = coo_matrix((np.ones(len(g) * 2), (np.r_[g[:, 0], g[:, 1]], np.r_[g[:, 1], g[:, 2]])), (len(vv),) * 2); nh = connected_components(m, directed=False)[1]; X = vv * H / 2e4; O = np.argsort(nh); L = np.split(X[O], np.where(np.diff(nh[O]))[0] + 1); dai = np.array([np.linalg.norm(np.ptp(x, 0)) for x in L])
    if len(f) > 9e5 or len(f) / len(L) < 45: return None
    V, N_, F = [], [], []; o = 0
    goc = cKDTree(than['v'][np.unique(than['f'])][::3])
    for i in np.argsort(-dai)[:k]:
        x = L[i]; c = x.mean(0); w, E = np.linalg.eigh(np.cov((x - c).T)); t = (x - c) @ E[:, 2]
        if goc.query(x[np.argmin(t)])[0] > goc.query(x[np.argmax(t)])[0]: t = -t
        if w[1] > .2 * w[2]: continue
        b = np.clip(((t - t.min()) / np.ptp(t) * doan * 2).astype(int), 0, doan * 2 - 1); C, Rr = [], []
        for j in range(doan + 1):
            q = x[(b == max(0, 2 * j - 1)) | (b == min(doan * 2 - 1, 2 * j))]
            if len(q) < 4: continue
            cc = q.mean(0); C.append(cc); d = q - cc; d = d - (d @ E[:, 2])[:, None] * E[:, 2]; Rr.append(np.percentile(np.linalg.norm(d, axis=1), 45))
        if len(C) < 3: continue
        C = np.array(C); jj = np.linspace(0, 1, len(C)); Rr = np.minimum(np.minimum.accumulate(np.array(Rr)), np.clip(np.median(Rr) * 1.3, 0, dai[i] * .035) * (1.15 - .85 * jj)); Rr[-1] *= .45; T_ = nm(np.gradient(C, axis=0)); C[0] = x[np.argmin(t)] * .85 + C[0] * .15; C[-1] = x[np.argmax(t)] * .85 + C[-1] * .15; u = nm(np.cross(T_[0], [.3, .9, .2])); vong = []
        for j in range(len(C)): u = nm(u - T_[j] * (u @ T_[j])); w_ = np.cross(T_[j], u); a = np.arange(canh_) / canh_ * 2 * np.pi; h = np.cos(a)[:, None] * u + np.sin(a)[:, None] * w_; V.append(C[j] + h * Rr[j] * 1.15); N_.append(h)
        for j in range(len(C) - 1):
            for a in range(canh_): p, q = o + j * canh_ + a, o + j * canh_ + (a + 1) % canh_; F += [[p, q, p + canh_], [q, q + canh_, p + canh_]]
        o += len(C) * canh_
    v = np.vstack(V); print('   ống', k, 'nhánh ->', len(F), 'tam giác'); return dict(v=v, n=np.vstack(N_), uv=np.zeros((len(v), 2)), f=np.array(F))
mt = lambda P: np.asarray(Image.open(P['mau']).convert('RGB').resize((1, 1), Image.BOX))[0, 0] / 255.
KQ = {}
def bo(ten, nT, nC, kC, CUM, hai):
    V, N_, U, C, G, NH, F = [], [], [], [], [], [], []; o = 0
    def them(v, n, uv, c, g, nh, f): nonlocal o; V.append(v); N_.append(n); U.append(uv); C.append(np.broadcast_to(c, (len(v), 3))); G.append(g); NH.append(nh); F.append(f + o); o += len(v)
    gi = lambda v: np.clip(v[:, 1] / H, 0, 1.1) ** 2; q = giam(than, nT); them(q['v'], q['n'], q['uv'] - np.floor(q['uv'].min(0)) + [2, 0], .55 + .45 * np.clip(q['v'][:, 1:2] / (H * .04), 0, 1), gi(q['v']), np.zeros((len(q['v']), 3)), q['f'])
    for p in canh:
        if 'dead' in p['ten'] and ten != 'sat': continue
        q = ong(p, kC, 4 if ten == 'sat' else 3, 4 if ten == 'sat' else 3) or giam(lonnhat(p, kC), nC if 'dead' not in p['ten'] else nC // 5); mm = mt(p) ** 2.2; them(q['v'], q['n'], q['uv'] * 0 + [5, 0], mm, gi(q['v']), np.c_[np.zeros((len(q['v']), 2)), 0 * q['v'][:, 0]], q['f'])
    # mật độ lá phía ngoài: cụm nằm sâu thì tối
    cs = np.array([a[0] for a in CUM]); tC = np.average(cs, axis=0, weights=[a[5] for a in CUM]); 
    for k, (c, u, x, z, S, m, *_ ) in enumerate(CUM):
        h_ = nm((c - tC) * [1, 1, 1] / [R0, H * .4, R0]) * .7 + [0, .7, 0]; h_ = nm(h_); q = P0 - c; t = q @ h_; xa = np.linalg.norm(q - t[:, None] * h_, axis=1); che = ((t > S * .3) & (xa < S * 1.1)).sum() / len(P0) * KG; tt = float(np.clip(1.06 - .085 * che, .42, 1.06)); ph = r.random() * 6.28; S_ = S * (1.12 if hai else 1.25 if ten == 'sat' else 1.1)
        for j in range(2 if hai else 1):
            uu, xx, zz = (u, x, z) if j == 0 else (u, z, -x); S2 = S_ * (1 if j == 0 else .88); o_ = int(r.integers(0, 4)); x0, y0 = o_ % 2 * 512, o_ // 2 * 512; ls = r.random() < .5; P, Q = [], []
            for a in (0, .5, 1):
                for b_ in (0, .5, 1) if ten == 'sat' else (0, 1): cong = -.16 * (a - .35) ** 2 * 1.6 - .12 * (b_ * 2 - 1) ** 2; P.append(c + uu * (a * 2 - 1) * S2 + xx * (b_ * 2 - 1) * S2 + zz * cong * S2); Q.append(((x0 + 3 + (1 - b_ if ls else b_) * 506) / 2048, (y0 + 509 - a * 506) / 1024))
            P = np.array(P); w = 3 if ten == 'sat' else 2; I = np.arange(3 * w).reshape(3, w); f = np.concatenate([np.c_[I[:-1, :-1].ravel(), I[:-1, 1:].ravel(), I[1:, :-1].ravel()], np.c_[I[1:, :-1].ravel(), I[:-1, 1:].ravel(), I[1:, 1:].ravel()]]); nn = nm(nm(P - (tC - [0, H * .12, 0])) + zz * .55 * np.sign(zz @ (c - tC) + zz[1] * .6 * H * .1)); a = np.repeat([0, .5, 1], w); them(P, nn, np.array(Q), tt * r.uniform(.93, 1.07), gi(P), np.c_[np.full(len(P), ph), .25 + .5 * a, .25 + .75 * a], f)
    v = np.vstack(V) * TL; KQ[ten + '_v'], KQ[ten + '_n'], KQ[ten + '_u'], KQ[ten + '_c'], KQ[ten + '_g'], KQ[ten + '_h'], KQ[ten + '_f'] = v, np.vstack(N_), np.vstack(U), np.vstack(C), np.concatenate(G), np.vstack(NH), np.vstack(F); print('  ', ten, len(v), 'đỉnh', len(KQ[ten + '_f']), 'tam giác, cụm', len(CUM))
MNG = la['v'].shape[0] and KG > 600; bo('sat', 3200, 5200 if MNG else 2600, 210, CG, not MNG); bo('vua', 600, 700 if MNG else 260, 46, CV, False); np.savez(KH + '.npz', **KQ, imp=np.array([sx, sy, H * .012]) * TL, H=H * TL, R=R0 * TL, vo=than['mau'], vop=than['phap'] or '')
