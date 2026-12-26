"""NẮN MẶT theo ảnh tham khảo: so mốc MediaPipe của ảnh với mốc của chính mô hình ĐANG CƯỜI cùng kiểu, phần chênh là dáng mặt;
trải phần chênh ra cả lưới bằng hàm cơ sở xuyên tâm rồi cộng vào mặt lúc nghỉ. Không dùng điểm ảnh nào của ảnh gốc.
python nan_mat.py chup <thư mục> [có nan: 0/1] ; đo mốc ; python nan_mat.py giai <thư mục> <mốc ảnh.npz> <mốc mô hình.npz>"""
import sys, numpy as np
from khuon import *; from dang import KHA; from than import Than; import khop_mat as K
E = 'expression/units/asian/'
CUOI = {E + 'mouth-corner-puller': .75, E + 'mouth-upward-retraction': .35, E + 'mouth-open': .06, E + 'mouth-retraction': .45, E + 'eye-left-slit': .62, E + 'eye-right-slit': .62}
def giai(d, fa, fm):
    a, m = np.load(fa)['p'][:468], np.load(fm)['p'][:468]; m2 = m[:, :2] / (1024 / K.W); L0 = {k: v for k, v in KHA.items() if k != 'nan'}; T = Than(L0, luoi=False); Tc = Than(L0 | CUOI, luoi=False); vc = Tc.v
    t = np.vstack([T.f[:, [0, 1, 2]], T.f[:, [0, 2, 3]]]); c = vc[t].mean(1); n = np.cross(vc[t[:, 1]] - vc[t[:, 0]], vc[t[:, 2]] - vc[t[:, 0]]); t = t[(c[:, 1] > 1.5) & (np.abs(c[:, 0]) < .1) & (c[:, 2] > -.02) & (n[:, 2] > 0)]; q, z = K.chieu(vc); A_, B_, C_ = (q[t[:, i]] for i in range(3)); zt = z[t].mean(1); den = (B_[:, 0] - A_[:, 0]) * (C_[:, 1] - A_[:, 1]) - (C_[:, 0] - A_[:, 0]) * (B_[:, 1] - A_[:, 1]); den = np.where(np.abs(den) < 1e-9, 1e-9, den); P0 = np.zeros((468, 3)); Pc = np.zeros((468, 3)); co = np.zeros(468, bool)
    for i, p in enumerate(m2):
        u = ((p[0] - A_[:, 0]) * (C_[:, 1] - A_[:, 1]) - (C_[:, 0] - A_[:, 0]) * (p[1] - A_[:, 1])) / den; w = ((B_[:, 0] - A_[:, 0]) * (p[1] - A_[:, 1]) - (p[0] - A_[:, 0]) * (B_[:, 1] - A_[:, 1])) / den; k = np.where((u >= 0) & (w >= 0) & (u + w <= 1))[0]
        if len(k): k = k[np.argmin(zt[k])]; b = np.array([1 - u[k] - w[k], u[k], w[k]]); P0[i] = b @ T.v[t[k]]; Pc[i] = b @ vc[t[k]]; co[i] = 1
    print('mốc dùng được', co.sum())
    # canh ảnh vào mô hình: chỉ xoay, dời, phóng; rồi lấy đối xứng hai nửa mặt
    X = np.stack([m2[:, 0], -m2[:, 1]], 1); Y = np.stack([a[:, 0], -a[:, 1]], 1); w = co.astype(float); mx, my = np.average(X, 0, w), np.average(Y, 0, w); Xc, Yc = X - mx, Y - my; U, s_, Vt = np.linalg.svd((Xc * w[:, None]).T @ Yc); R = U @ np.diag([1, np.sign(np.linalg.det(U @ Vt))]) @ Vt; k = np.sqrt((w[:, None] * Xc ** 2).sum() / (w[:, None] * Yc ** 2).sum()); D = (Yc @ R.T) * k - Xc; mpx = z.min() * 2 * np.tan(np.radians(K.FOV / 2)) / K.W; D = D * mpx
    from scipy.spatial import cKDTree; g = X - [X[[10, 152, 1, 168], 0].mean(), 0]; j = cKDTree(g).query(g * [-1, 1])[1]; D = (D + D[j] * [-1, 1]) / 2; D[:, 0] -= np.average(D[[10, 152, 1, 168], 0]); print('nắn TB mm', round(1e3 * np.linalg.norm(D[co], axis=1).mean(), 2), 'lớn nhất', round(1e3 * np.linalg.norm(D[co], axis=1).max(), 2))
    # quanh miệng: dáng cười khác nhau giữa người và khuôn, chỉ giữ một phần bề ngang và độ cao chung
    ml = np.array([61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185]); xa = np.min(np.linalg.norm(X[:, None] - X[ml][None], axis=2), 1) * mpx; ga = np.exp(-(xa / .010) ** 2)[:, None]; chung = np.array([[0, D[[0, 17, 61, 291], 1].mean()]]); D = D * (1 - ga) + (chung + D * [.45, .15]) * ga
    # bỏ hàng mốc sát chân tóc (ảnh bị tóc che) và môi trong
    bo = np.isin(np.arange(468), [10, 338, 297, 109, 67, 103, 332, 21, 54, 284, 251, 151, 108, 337, 69, 299, 104, 333, 68, 298, 71, 301, 78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 191, 80, 81, 82, 13, 312, 311, 310, 415]); xa3 = np.min(np.linalg.norm(P0[:, None, :2] - P0[ml][None, :, :2], axis=2), 1); co &= ~bo & ((xa3 > .006) | np.isin(np.arange(468), [0, 17, 61, 291])); C = P0[co]; Dc = np.c_[D[co], np.zeros(co.sum())]; th = [234, 454, 127, 356]; sx = np.mean([D[i, 0] / P0[i, 0] for i in th if P0[i, 2] != 0 or 1]); sx = np.clip(sx, -.12, .12); dy = Dc[:, 1].mean(); print('bề ngang sọ', round(1 + sx, 3))
    b = np.unique(T.f); v = T.v[b]; r = np.random.default_rng(1); so = v[(v[:, 1] > 1.72) & ((v[:, 2] < .05) | (v[:, 1] > 1.755))]; so = np.vstack([so, v[(v[:, 1] > 1.6) & (v[:, 2] < -.03)]]); so = so[r.choice(len(so), 150, False)]; co_ = v[(v[:, 1] > 1.47) & (v[:, 1] < 1.555)]; co_ = co_[r.choice(len(co_), 150, False)]
    C = np.vstack([C, so, co_]); Dc = np.vstack([Dc, np.c_[so[:, 0] * sx, 0 * so[:, 1:]], 0 * co_]); lam = np.r_[np.full(co.sum(), .0030), np.full(300, .004)]
    from scipy.spatial.distance import cdist; N = len(C); Q = np.c_[np.ones(N), C]; H = np.block([[-cdist(C, C) - np.diag(lam) * -1 * -1, Q], [Q.T, np.zeros((4, 4))]]); W_ = np.linalg.solve(H, np.vstack([Dc, np.zeros((4, 3))])); d3 = np.zeros_like(T.v); i = np.where(T.v[:, 1] > 1.47)[0]; vv = T.v[i]; d3[i] = -cdist(vv, C) @ W_[:N] + np.c_[np.ones(len(vv)), vv] @ W_[N:]; f = np.clip((T.v[:, 1] - 1.50) / .06, 0, 1); d3 *= (f * f * (3 - 2 * f) * (np.abs(T.v[:, 0]) < .14))[:, None]
    f4 = T.f; e = np.vstack([f4[:, [0, 1]], f4[:, [1, 2]], f4[:, [2, 3]], f4[:, [3, 0]]]); bac = np.bincount(np.r_[e[:, 0], e[:, 1]], minlength=len(T.v))[:, None] + 1e-9
    for _ in range(6): g_ = np.zeros_like(d3); np.add.at(g_, e[:, 0], d3[e[:, 1]]); np.add.at(g_, e[:, 1], d3[e[:, 0]]); d3 = np.where(bac > .5, d3 * .5 + .5 * g_ / bac, d3)
    cu = np.load(d + '/nan.npz')['d'] if len(sys.argv) > 5 and sys.argv[5] == 'cong' else 0; np.savez_compressed(d + '/nan.npz', d=(d3 / T.ty + cu).astype('f4')); print('đỉnh dời lớn nhất mm', round(1e3 * np.linalg.norm(d3, axis=1).max(), 1))
if __name__ == '__main__':
    if sys.argv[1] == 'chup': K.chup(sys.argv[2], {k: v for k, v in KHA.items() if k != 'nan'} | (CUOI if sys.argv[4:] != ['nghi'] else {}) | ({'nan': 1} if sys.argv[3] == '1' else {}))
    else: giai(*sys.argv[2:5])
