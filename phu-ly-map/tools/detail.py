"""Street-level detail for the Phủ Lý map, from satellite imagery and the existing data.

  python3 detail.py <phu-ly-map dir> <z18 tiles dir (x_y.jpg, 256 px)>

- trees.bin: tree crowns found in the z18 imagery (about 0.57 m per pixel).
  int16 stream: per tree dx, dy (0.5 m units of the local projection,
  delta from the previous tree) and radius in dm.
  A pixel counts as tree canopy when it is green, fairly dark and textured
  (crowns cast shadows between them; paddy fields and lawns are smooth),
  and is not on a building footprint or open water.
- data.json: the unnamed main river leaving the Đáy eastwards at Phủ Lý is named
  "Sông Châu Giang" (it runs under Cầu Châu Giang).
"""
import json, math, os, sys
import numpy as np, cv2

root, z18dir = sys.argv[1:3]
Q = 1e5
LAT0, LON0 = 20.5455, 105.9135
KX, KY = 111320 * math.cos(math.radians(LAT0)), 110574

D = json.load(open(os.path.join(root, 'data.json')))


def dec(g):
    out, x, y = [], 0, 0
    for k in range(0, len(g), 2):
        x += g[k]; y += g[k + 1]; out.append((x / Q, y / Q))
    return out


# ---------- river name ----------
for r in D['rivers']:
    if r[0] == 2 and not r[1]:
        a = dec(r[2])
        if abs(a[0][0] - 105.911) < 0.01 and abs(a[0][1] - 20.551) < 0.01 and a[-1][0] > 105.98:
            r[1] = 'Sông Châu Giang'
            print('named Sông Châu Giang')
json.dump(D, open(os.path.join(root, 'data.json'), 'w'), ensure_ascii=False, separators=(',', ':'))

# ---------- mosaic ----------
names = [f for f in os.listdir(z18dir) if f.endswith('.jpg')]
xs = sorted({int(f.split('_')[0]) for f in names}); ys = sorted({int(f.split('_')[1][:-4]) for f in names})
X0, Y0 = xs[0], ys[0]
W, H = (xs[-1] - X0 + 1) * 256, (ys[-1] - Y0 + 1) * 256
img = np.zeros((H, W, 3), np.uint8); have = np.zeros((H, W), np.uint8)
for f in names:
    x, y = int(f.split('_')[0]), int(f.split('_')[1][:-4])
    t = cv2.imread(os.path.join(z18dir, f))
    if t is not None and t.shape[:2] == (256, 256):
        img[(y - Y0) * 256:(y - Y0 + 1) * 256, (x - X0) * 256:(x - X0 + 1) * 256] = t
        have[(y - Y0) * 256:(y - Y0 + 1) * 256, (x - X0) * 256:(x - X0 + 1) * 256] = 1
N = 2 ** 18 * 256


def to_px(lon, lat):
    s = math.sin(math.radians(lat))
    return (lon + 180) / 360 * N - X0 * 256, (0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)) * N - Y0 * 256


def from_px(px, py):
    lon = (px + X0 * 256) / N * 360 - 180
    n = math.pi - 2 * math.pi * (py + Y0 * 256) / N
    return lon, math.degrees(math.atan(math.sinh(n)))


print('mosaic', img.shape, flush=True)

# ---------- masks: buildings and water ----------
block = np.zeros((H, W), np.uint8)


def fill(ring, val=255):
    pts = np.array([to_px(lo, la) for lo, la in ring], np.float32)
    cv2.fillPoly(block, [np.round(pts * 4).astype(np.int32)], val, shift=2)


a = np.fromfile(os.path.join(root, 'bld.bin'), dtype='<i2'); i = px = py = 0
while i < len(a):
    n = int(a[i]); x = px + int(a[i + 2]); y = py + int(a[i + 3]); px, py = x, y; i += 4
    ring = [(x / 2 / KX + LON0, -y / 2 / KY + LAT0)]
    for k in range(1, n):
        x += int(a[i]); y += int(a[i + 1]); i += 2; ring.append((x / 2 / KX + LON0, -y / 2 / KY + LAT0))
    fill(ring)
for h, est, hn, g in D['bld']:
    fill(dec(g))
for g in D.get('satwater', []):
    fill(dec(g))
for k, n, g in D['areas']:
    if k == 10:
        fill(dec(g))
for k, n, g in D['rivers']:            # floating weed in the main rivers is green and textured too
    if k == 2:
        pts = np.array([to_px(lo, la) for lo, la in dec(g)], np.float32)
        cv2.polylines(block, [np.round(pts * 4).astype(np.int32)], False, 255, thickness=70, shift=2)
block = cv2.dilate(block, np.ones((3, 3), np.uint8))
print('masks done', flush=True)

# ---------- canopy ----------
f = img.astype(np.float32) / 255
B, G, R = f[..., 0], f[..., 1], f[..., 2]
exg = (2 * G - R - B) / (B + G + R + 1e-3)
lum = 0.299 * R + 0.587 * G + 0.114 * B
del f, B, G, R
mean = cv2.blur(lum, (9, 9)); sq = cv2.blur(lum * lum, (9, 9))
std = np.sqrt(np.maximum(sq - mean * mean, 0)); del sq
tree = ((exg > 0.12) & (lum < 0.40) & (lum > 0.07) & (std > 0.04) & (have > 0) & (block == 0)).astype(np.uint8)
del exg, std, mean
tree = cv2.morphologyEx(tree, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
tree = cv2.morphologyEx(tree, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
tree[block > 0] = 0
nlab, lab, stats, _ = cv2.connectedComponentsWithStats(tree, connectivity=8)
small = stats[:, cv2.CC_STAT_AREA] < 60          # under ~20 m²: specks, not trees
small[0] = True
tree = (~small[lab]).astype(np.uint8)
print('canopy share', round(float(tree.mean()), 4), flush=True)

# ---------- crowns on a jittered hex grid inside the canopy ----------
dist = cv2.distanceTransform(tree, cv2.DIST_L2, 3)
rng = np.random.default_rng(7)
step = 10.5                                       # px ≈ 6 m between crowns
pts = []
for row, yy in enumerate(np.arange(4, H - 4, step * 0.866)):
    off = (row % 2) * step / 2
    for xx in np.arange(4 + off, W - 4, step):
        jx, jy = xx + rng.uniform(-2.5, 2.5), yy + rng.uniform(-2.5, 2.5)
        ix, iy = int(jx), int(jy)
        if tree[iy, ix]:
            d = dist[iy, ix]
            r_px = min(max(d * 0.9 + 3, 4.5), 9)    # crown radius 2.6–5.1 m
            pts.append((jx, jy, r_px * 0.57))
print('trees', len(pts), flush=True)

# convert to local projection (0.5 m units), sort for good deltas
loc = []
for jx, jy, rm in pts:
    lon, lat = from_px(jx, jy)
    loc.append((round((lon - LON0) * KX * 2), round(-(lat - LAT0) * KY * 2), round(rm * 10)))
loc.sort(key=lambda p: (p[1] // 200, p[0]))
arr, px, py = [], 0, 0
for x, y, r in loc:
    arr += [x - px, y - py, r]; px, py = x, y
arr = np.array(arr, np.int64)
assert arr.min() >= -32768 and arr.max() <= 32767
arr.astype('<i2').tofile(os.path.join(root, 'trees.bin'))
print('trees.bin', os.path.getsize(os.path.join(root, 'trees.bin')), 'bytes')

# preview
pv = img[::2, ::2].copy(); m = tree[::2, ::2] > 0
pv[m] = (pv[m] * 0.4 + np.array([60, 220, 60]) * 0.6).astype(np.uint8)
cv2.imwrite(os.path.join(os.environ.get('PREVIEW', '/tmp'), 'trees_preview.jpg'), pv[1500:3500, 1500:3500])
