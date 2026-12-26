"""KHỚP MẶT: tìm mức các biến dạng khuôn sao cho mốc trên mặt mô hình trùng mốc đo từ ảnh tham khảo (MediaPipe, chạy tại chỗ).
Bước 1  python khop_mat.py chup <thư mục> [dang.json]   chụp chính diện mô hình
Bước 2  đo mốc trên ảnh đó và trên ảnh tham khảo bằng MediaPipe -> *.npz (p: 478 x 3)
Bước 3  python khop_mat.py giai <thư mục> <mốc ảnh.npz> <mốc mô hình.npz> [dang.json] -> dang_moi.json"""
import sys, json, numpy as np
from khuon import *; from dang import KHA, THAN, hai; from than import Than
XA, FOV, W = 2.6, 9., 768; TAM = np.array([0, 1.69, .06])
BC = ['mouth-corner-puller', 'mouth-upward-retraction', 'mouth-open', 'mouth-part-later', 'mouth-retraction', 'eye-left-slit', 'eye-right-slit', 'eyebrows-left-down', 'eyebrows-right-down', 'eyebrows-left-up', 'eyebrows-right-up', 'nose-left-dilatation', 'nose-right-dilatation']
def doc(f): return json.load(open(f)) if f else dict(KHA)
def chieu(v): c = TAM + [0, 0, XA]; z = c[2] - v[:, 2]; k = W / 2 / np.tan(np.radians(FOV / 2)); return np.stack([W / 2 + (v[:, 0] - c[0]) / z * k, W / 2 - (v[:, 1] - c[1]) / z * k], 1), z
def chup(d, L):
    import xem, mat; from toc import MAY, RA, CA; T = Than(L, luoi=False); C = json.load(open(A + 'catalog.json')); mat.anh(T, ngan=False).save(d + '/k_da.jpg', quality=95); mat.mat().save(d + '/k_mat.png'); vat = [('da', T.v, T.f, T.uv, T.fu, dict(anh=d + '/k_da.jpg', nham=.6))]
    for l, i in (('eyes', 'brown'), ('eyelashes', 'eyelashes01')):
        q = [c for c in C[l] if c['id'] == i][0]; p = Phu(q.get('file') or C['eyeMesh']); v = T.qd(p.dat(T.V)); f, fu = p.f, p.fu
        if l == 'eyes': u = p.uv[fu].mean(1); m = ~((u[:, 0] > .86) & (u[:, 1] < .14)); f, fu = f[m], fu[m]
        vat.append((l, v, f, p.uv, fu, dict(anh=d + '/k_mat.png' if l == 'eyes' else A + 'textures/' + q['material']['diffuse'], trong=1, nham=.3)))
    xem.chup(xem.dung(vat), d + '/k', [(*TAM, XA, 0, 0, FOV)], (W, W), mau=20, nhan=1)
def giai(d, fa, fm, L):
    a, m = np.load(fa)['p'], np.load(fm)['p']; I = np.array([1024 / W]); m2 = m[:, :2] / I; T = Than(L, luoi=False); t = np.vstack([T.f[:, [0, 1, 2]], T.f[:, [0, 2, 3]]]); c = T.v[t].mean(1); t = t[(c[:, 1] > 1.5) & (np.abs(c[:, 0]) < .1) & (c[:, 2] > -.02)]; q, z = chieu(T.v); A_, B_, C_ = (q[t[:, i]] for i in range(3)); zt = z[t].mean(1); n = 468; bi = np.zeros((n, 3), int); bw = np.zeros((n, 3)); hut = 0
    den = (B_[:, 0] - A_[:, 0]) * (C_[:, 1] - A_[:, 1]) - (C_[:, 0] - A_[:, 0]) * (B_[:, 1] - A_[:, 1]); den = np.where(np.abs(den) < 1e-9, 1e-9, den)
    for i in range(n):
        p = m2[i]; u = ((p[0] - A_[:, 0]) * (C_[:, 1] - A_[:, 1]) - (C_[:, 0] - A_[:, 0]) * (p[1] - A_[:, 1])) / den; w = ((B_[:, 0] - A_[:, 0]) * (p[1] - A_[:, 1]) - (p[0] - A_[:, 0]) * (B_[:, 1] - A_[:, 1])) / den; k = np.where((u >= -.001) & (w >= -.001) & (u + w <= 1.001))[0]
        if len(k): k = k[np.argmin(zt[k])]; bi[i] = t[k]; bw[i] = [1 - u[k] - w[k], u[k], w[k]]
        else: hut += 1; vi = np.unique(t); vi = vi[z[vi] < XA + .03]; k = vi[np.argmin(((q[vi] - p) ** 2).sum(1))]; bi[i] = k; bw[i] = [1, 0, 0]
    print('mốc ngoài lưới', hut); P = lambda V: np.einsum('nk,nkc->nc', bw, T.qd(V)[bi]); tm = T.k.tm['targets']; nhom = ('eyes', 'nose', 'mouth', 'chin', 'cheek', 'head', 'eyebrows', 'forehead'); ten = [x for x in tm if x.split('/')[0] in nhom and '/r-' not in x and 'age' not in x and not (x.startswith('head/head-trans') or 'scale-depth' in x and x.startswith('head'))]; goc_ = {k: v for k, v in L.items() if k.split('/')[0] not in nhom and 'asian' not in k and 'caucasian' not in k}
    dn = lambda k: {k: 1, k.replace('/l-', '/r-'): 1} if '/l-' in k else {k: 1}; V0 = T.k.dang(goc_ | {'macrodetails/asian-male-young': 1}); p0 = P(V0); cot = [P(T.k.dang(goc_ | {'macrodetails/asian-male-young': 1} | dn(k))) - p0 for k in ten]; cot.append(P(T.k.dang(goc_ | {'macrodetails/caucasian-male-young': 1})) - p0); bc = ['expression/units/asian/' + k for k in BC]; cot += [P(T.k.dang(goc_ | {'macrodetails/asian-male-young': 1, k: 1})) - p0 for k in bc]; M = np.stack(cot, -1); print('biến', M.shape)
    w = np.ones(n); oval = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]; mat = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246, 263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466]; moi = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185]; mui = [1, 2, 4, 5, 6, 168, 195, 197, 98, 97, 326, 327, 48, 278, 64, 294, 129, 358, 219, 439, 115, 344]; may = [70, 63, 105, 66, 107, 55, 65, 52, 53, 46, 300, 293, 334, 296, 336, 285, 295, 282, 283, 276]
    for g, k in ((oval, 2.5), (mat, 3.5), (moi, 2.5), (mui, 3), (may, 2)): w[g] = k
    w[[10, 338, 297, 109, 67]] = .3; from scipy.optimize import lsq_linear; x = np.zeros(M.shape[-1]); nb = len(ten); ng = M.shape[-1]; tren = np.array([.95] * nb + [.35] + [1.0] * len(bc)); lam = np.array([.0016] * nb + [.001] + [.0006] * len(bc)); Y = a[:n, :2]
    for vong in range(14):
        p = p0 + M @ x; X = np.stack([p[:, 0], -p[:, 1]], 1) * (XA / (XA + TAM[2] - p[:, 2]))[:, None]; mx, my = np.average(X, 0, w), np.average(Y, 0, w); Xc, Yc = X - mx, Y - my; U, s_, Vt = np.linalg.svd((Yc * w[:, None]).T @ Xc); R = U @ np.diag([1, np.sign(np.linalg.det(U @ Vt))]) @ Vt; k = (s_ * [1, np.sign(np.linalg.det(U @ Vt))]).sum() / (w[:, None] * Xc ** 2).sum(); G = (Yc / k) @ R; per = (XA / (XA + TAM[2] - p[:, 2]))[:, None]; r = G - Xc; e = np.sqrt((r ** 2).sum(1)); hub = np.minimum(1, .004 / (e + 1e-9))
        Mp = np.stack([M[:, 0] * per, -M[:, 1] * per], 1); Mp = Mp - np.average(Mp, 0, w)[None]; sw = np.sqrt(w * hub)[:, None]; H = (Mp * sw[..., None]).reshape(-1, ng); y = ((r + (Mp @ x)) * sw).ravel(); x = lsq_linear(np.vstack([H, np.diag(lam * 6)]), np.r_[y, np.zeros(ng)], (0, tren)).x
        if vong in (0, 1, 13): print('vòng', vong, 'lệch TB mm', round(1e3 * np.average(e, 0, w), 2), 'mắt', round(1e3 * e[mat].mean(), 2), 'mũi', round(1e3 * e[mui].mean(), 2), 'môi', round(1e3 * e[moi].mean(), 2), 'viền', round(1e3 * e[oval].mean(), 2))
    # khử cặp trái dấu, bỏ mức nhỏ
    O = dict(goc_); ca = float(x[nb]); O['macrodetails/asian-male-young'] = round(1 - ca, 3); O['macrodetails/caucasian-male-young'] = round(ca, 3)
    for k, v in zip(ten, x):
        if v > .02: O |= {q: round(float(v), 3) for q in dn(k)}
    print({k: v for k, v in O.items() if '/r-' not in k}); print('biểu cảm', {k: round(float(v), 2) for k, v in zip(BC, x[nb + 1:]) if v > .03}); json.dump(O, open(d + '/dang_moi.json', 'w')); json.dump({k: float(v) for k, v in zip(bc, x[nb + 1:])}, open(d + '/bieu.json', 'w'))
if __name__ == '__main__':
    if sys.argv[1] == 'chup': chup(sys.argv[2], doc(sys.argv[3] if len(sys.argv) > 3 else None))
    else: giai(sys.argv[2], sys.argv[3], sys.argv[4], doc(sys.argv[5] if len(sys.argv) > 5 else None))
