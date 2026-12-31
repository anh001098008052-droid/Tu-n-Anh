"""Add detail to the Phủ Lý map data.

  python3 enrich.py <phu-ly-map dir> <osm raw dir> <osm nodes.json> <z18 tiles dir> <512px tiles dir>

- Roof colour of every building, sampled from satellite imagery
  (z18 256 px tiles where available, else z16 down to z13 512 px tiles):
    bldc.bin      uint16 RGB565 per building in bld.bin order (Google Open Buildings)
    data.json     "bldc": RGB565 per OSM building, in data.json "bld" order
- data.json "bname": OSM building names, aligned with "bld"
- data.json "sig" / "cross": traffic signals and pedestrian crossings (delta-encoded, Q=1e5)
"""
import json, math, os, sys
import numpy as np, cv2

root, raw, nodes_path, z18dir, tdir = sys.argv[1:6]
Q = 1e5
LAT0, LON0 = 20.5455, 105.9135
KX, KY = 111320 * math.cos(math.radians(LAT0)), 110574


def merc(lon, lat, z, size):
    n = 2 ** z * size
    x = (lon + 180) / 360 * n
    s = math.sin(math.radians(lat))
    y = (0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)) * n
    return x, y


class Mosaic:
    """Lazily stitched tile grid at one zoom; pixel lookups in global pixel space."""
    def __init__(self, z, size, path_fn, xs, ys):
        self.z, self.size, self.path_fn = z, size, path_fn
        self.x0, self.x1, self.y0, self.y1 = xs[0], xs[1], ys[0], ys[1]
        W, H = (self.x1 - self.x0 + 1) * size, (self.y1 - self.y0 + 1) * size
        self.img = np.zeros((H, W, 3), np.uint8)
        self.have = np.zeros((self.y1 - self.y0 + 1, self.x1 - self.x0 + 1), bool)
        for x in range(self.x0, self.x1 + 1):
            for y in range(self.y0, self.y1 + 1):
                t = cv2.imread(path_fn(x, y))
                if t is not None and t.shape[0] == size:
                    self.img[(y - self.y0) * size:(y - self.y0 + 1) * size, (x - self.x0) * size:(x - self.x0 + 1) * size] = t
                    self.have[y - self.y0, x - self.x0] = True

    def px(self, lon, lat):
        x, y = merc(lon, lat, self.z, self.size)
        return x - self.x0 * self.size, y - self.y0 * self.size

    def covers(self, ring):
        for lon, lat in ring:
            x, y = self.px(lon, lat)
            tx, ty = int(x // self.size), int(y // self.size)
            if tx < 0 or ty < 0 or ty >= self.have.shape[0] or tx >= self.have.shape[1] or not self.have[ty, tx]:
                return False
        return True

    def colour(self, ring):
        pts = np.array([self.px(lon, lat) for lon, lat in ring], np.float32)
        x0, y0 = np.floor(pts.min(0)).astype(int) - 1
        x1, y1 = np.ceil(pts.max(0)).astype(int) + 2
        x0, y0 = max(x0, 0), max(y0, 0)
        crop = self.img[y0:y1, x0:x1]
        if crop.size == 0:
            return None
        mask = np.zeros(crop.shape[:2], np.uint8)
        cv2.fillPoly(mask, [np.round((pts - [x0, y0]) * 4).astype(np.int32)], 255, shift=2)
        if mask.sum() > 255 * 30:  # keep away from the edge (walls, ground) on larger roofs
            mask = cv2.erode(mask, np.ones((3, 3), np.uint8))
        px = crop[mask > 0]
        if len(px) < 3:
            return None
        lum = px.astype(np.float32) @ np.array([0.114, 0.587, 0.299], np.float32)
        lo, hi = np.percentile(lum, 20), np.percentile(lum, 92)  # drop shadows and glints
        sel = px[(lum >= lo) & (lum <= hi)]
        if len(sel) < 3:
            sel = px
        return np.median(sel, 0)


def tune(bgr):
    """Satellite roofs look hazy: lift saturation a little, keep brightness in a readable band."""
    hsv = cv2.cvtColor(np.uint8([[np.clip(bgr, 0, 255)]]), cv2.COLOR_BGR2HSV).astype(np.float32)[0, 0]
    hsv[1] = min(255, hsv[1] * 1.35 + 6)
    if 28 <= hsv[0] <= 95:  # green: almost always tree canopy over the roof, not a green roof
        hsv[1] *= 0.35
    hsv[2] = min(235, max(70, hsv[2] * 1.04))
    b, g, r = cv2.cvtColor(np.uint8([[hsv]]), cv2.COLOR_HSV2BGR)[0, 0]
    return (int(r) >> 3) << 11 | (int(g) >> 2) << 5 | (int(b) >> 3)


def tile_range(d):
    xs = sorted(int(v) for v in os.listdir(d) if v.isdigit())
    ys = sorted(int(v.split('.')[0]) for v in os.listdir(os.path.join(d, str(xs[0]))))
    return (xs[0], xs[-1]), (ys[0], ys[-1])


names18 = [f for f in os.listdir(z18dir) if f.endswith('.jpg')]
x18 = sorted({int(f.split('_')[0]) for f in names18}); y18 = sorted({int(f.split('_')[1].split('.')[0]) for f in names18})
mos = [Mosaic(18, 256, lambda x, y: f'{z18dir}/{x}_{y}.jpg', (x18[0], x18[-1]), (y18[0], y18[-1]))]
for z in (16, 15, 14, 13):
    d = os.path.join(tdir, str(z))
    xs, ys = tile_range(d)
    mos.append(Mosaic(z, 512, lambda x, y, d=d: f'{d}/{x}/{y}.jpg', xs, ys))
print('mosaics', [m.img.shape for m in mos], flush=True)


def roof(ring):
    for m in mos:
        if m.covers(ring):
            c = m.colour(ring)
            if c is not None:
                return tune(c), m.z
    return 0, 0


# ---------- satellite buildings (bld.bin order) ----------
a = np.fromfile(os.path.join(root, 'bld.bin'), dtype='<i2')
cols, used, i, px, py = [], {18: 0, 16: 0, 15: 0, 14: 0, 13: 0, 0: 0}, 0, 0, 0
while i < len(a):
    n = int(a[i]); x = px + int(a[i + 2]); y = py + int(a[i + 3]); px, py = x, y; i += 4
    ring = [(x / 2 / KX + LON0, -y / 2 / KY + LAT0)]
    for k in range(1, n):
        x += int(a[i]); y += int(a[i + 1]); i += 2
        ring.append((x / 2 / KX + LON0, -y / 2 / KY + LAT0))
    c, z = roof(ring); cols.append(c); used[z] += 1
    if len(cols) % 20000 == 0:
        print(len(cols), used, flush=True)
np.array(cols, '<u2').tofile(os.path.join(root, 'bldc.bin'))
print('satellite buildings', len(cols), used, flush=True)

# ---------- OSM buildings: colour + names ----------
D = json.load(open(os.path.join(root, 'data.json')))
osm = json.load(open(os.path.join(raw, 'bld.json')))['elements']
name_at = {}
for el in osm:
    g = el.get('geometry')
    if g and el.get('tags', {}).get('name'):
        name_at[(round(g[0]['lon'] * Q), round(g[0]['lat'] * Q))] = el['tags']['name']


def dec(g):
    out, x, y = [], 0, 0
    for k in range(0, len(g), 2):
        x += g[k]; y += g[k + 1]; out.append((x / Q, y / Q))
    return out


bldc, bname = [], []
for h, est, hn, g in D['bld']:
    ring = dec(g)
    bldc.append(roof(ring)[0])
    bname.append(name_at.get((g[0], g[1]), ''))
D['bldc'], D['bname'] = bldc, bname
print('osm buildings', len(bldc), 'named', sum(1 for v in bname if v), flush=True)

# ---------- traffic signals, crossings ----------
els = json.load(open(nodes_path))['elements']


def pts(kind):
    out, px, py = [], 0, 0
    for e in sorted((e for e in els if e['tags'].get('highway') == kind), key=lambda e: (e['lon'], e['lat'])):
        x, y = round(e['lon'] * Q), round(e['lat'] * Q)
        out += [x - px, y - py]; px, py = x, y
    return out


D['sig'], D['cross'] = pts('traffic_signals'), pts('crossing')
print('signals', len(D['sig']) // 2, 'crossings', len(D['cross']) // 2)
json.dump(D, open(os.path.join(root, 'data.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
