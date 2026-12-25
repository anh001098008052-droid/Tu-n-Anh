"""Cắt từng chiếc lá trong ảnh quét CC0 (island_tree_01, Poly Haven) thành bảng 8 ô 128x256 có nền trong, cuống ở dưới. Dùng: python la.py <lá.jpg> <ra.webp>"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as N
a = np.asarray(Image.open(sys.argv[1]).convert('RGB'), np.float32); l = a.max(2); m = N.binary_opening(l > 34, iterations=3); q, n = N.label(m); O = Image.new('RGBA', (1024, 256)); k = 0
for i in np.argsort(-N.sum(m, q, range(1, n + 1)))[:8]:
    o = q == i + 1; o = N.binary_fill_holes(o); y, x = np.nonzero(o); print(len(y), x.min(), x.max(), y.min(), y.max())
    s = (slice(y.min(), y.max() + 1), slice(x.min(), x.max() + 1)); al = np.clip(N.gaussian_filter(o[s].astype(np.float32), 1.2) * 1.6 - .5, 0, 1); c = a[s].copy(); d = N.distance_transform_edt(~N.binary_erosion(o[s], iterations=4), return_distances=False, return_indices=True); c = c[d[0], d[1]] # rìa lấy màu ruột
    im = Image.fromarray(np.dstack([c, al * 255]).astype(np.uint8)); h = 250; w = min(124, round(im.width * h / im.height)); im = im.resize((w, h), Image.LANCZOS); O.paste(im, (k * 128 + 64 - w // 2, 3)); k += 1
O.save(sys.argv[2], 'WEBP', quality=88, method=6)
