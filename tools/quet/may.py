"""Tách mây từ ảnh trời HDR (Poly Haven, CC0) thành một ảnh xám nửa vòm trên cho game tự nhuộm màu theo giờ.
Dùng: python may.py <trời nhiều cụm mây.hdr> <trời âm u.hdr> <ra.webp>
Ba dải xám xếp chồng (2048x1536): độ phủ mây cụm, độ sáng mây cụm, độ sáng mây âm u. Cột 0 là hướng mặt trời."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as N
def doc(f):
    b = open(f, 'rb').read(); i = b.index(b'\n\n') + 2; j = b.index(b'\n', i); d = b[i:j].split(); H, W = int(d[1]), int(d[3]); p = j + 1; o = np.empty((H, W, 4), np.uint8); a = np.frombuffer(b, np.uint8)
    for y in range(H):
        assert a[p] == 2 and a[p + 1] == 2; p += 4
        for c in range(4):
            x = 0
            while x < W:
                n = int(a[p]); p += 1
                if n > 128: o[y, x:x + n - 128, c] = a[p]; p += 1; x += n - 128
                else: o[y, x:x + n, c] = a[p:p + n]; p += n; x += n
    return o[..., :3].astype(np.float32) * np.exp2(o[..., 3:].astype(np.float32) - 136)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mo = lambda a, s: N.gaussian_filter(a, (s, s), mode=('nearest', 'wrap'))
def xoay(a):
    """đưa hướng mặt trời về cột 0"""
    l = a.sum(2); y, x = np.unravel_index(np.argmax(mo(l, 3)), l.shape); print('mặt trời', x, 90 - y / a.shape[0] * 180); return np.roll(a, -x, 1), y
A, yA = xoay(doc(sys.argv[1])); B, yB = xoay(doc(sys.argv[2])); A = A[:512]; B = B[:512]
# mây cụm: trời xanh có tỉ lệ đỏ/lam thấp, mây gần trắng
r = A[..., 0] / np.maximum(A[..., 2], 1e-5); nen = np.percentile(r, 12, axis=1)[:, None]; nen = N.gaussian_filter1d(nen, 12, axis=0); al = np.clip((r - nen) / np.maximum(.92 - nen, .08), 0, 1)
L = A @ [.25, .6, .15]; 
# quầng nắng quanh mặt trời không phải mây
X = np.arange(2048); az = np.minimum(X, 2048 - X) / 1024 * np.pi; el = (1 - np.arange(512) / 512) * np.pi / 2; e0 = (1 - yA / 512) * np.pi / 2; g = np.sin(el)[:, None] * np.sin(e0) + np.cos(el)[:, None] * np.cos(e0) * np.cos(az)[None]
goc = np.degrees(np.arccos(np.clip(g, -1, 1))); al *= ss(2, 7, goc)
nenL = mo(L * al, 90) / np.maximum(mo(al, 90), .02); sh = np.clip(L / np.maximum(nenL, 1e-4), 0, 2.2); lo, hi = np.percentile(sh[al > .5], [3, 96]); sh = np.clip((sh - lo) / (hi - lo), 0, 1)
LB = B @ [.25, .6, .15]; sb = LB / mo(LB, 110); lo, hi = np.percentile(sb, [1.5, 98.5]); sb = np.clip((sb - lo) / (hi - lo), 0, 1)
# làm nét nhẹ để bù cỡ ảnh
sh = np.clip(sh + (sh - mo(sh, 1.6)) * .7, 0, 1); sb = np.clip(sb + (sb - mo(sb, 1.6)) * .7, 0, 1); al = np.clip(al + (al - mo(al, 1.4)) * .5, 0, 1); print('phủ', al.mean())
k = np.clip(al * 1.6 - .3, 0, 1); sf = mo(sh * k, 5) / np.maximum(mo(k, 5), .004); sf = np.where(mo(k, 5) > .004, sf, .6); sh = sh * k + sf * (1 - k) # rìa mây lấy độ sáng của ruột để không viền đen
Image.fromarray((np.vstack([al, sh, sb]) * 255).astype(np.uint8)).save(sys.argv[3], 'WEBP', quality=86, method=6)
