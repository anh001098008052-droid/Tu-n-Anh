"""Features taken from satellite imagery for the Phủ Lý map.

1. Buildings: Google Open Buildings v3 footprints (detected from satellite imagery by Google's
   model, CC BY-4.0 / ODbL), filtered to the map area -> bld.bin (Int16, see format below).
   Heights are NOT in the dataset: they are estimated from footprint size and local density.
2. Water: ponds/lakes/rivers classified from Esri z18 imagery mosaic (dark + smooth, or bluish
   + smooth), cleaned with morphology -> "satwater" polygons merged into data.json.

Usage: python3 satextract.py <open_buildings.csv> <water_mask.png> <data.json> <out_dir>
  water_mask.png is the mask made by the classifier at half z18 resolution over tiles
  x 208180-208213, y 115762-115797.

bld.bin format (little-endian int16 stream), buildings sorted by Morton order:
  n, h_dm, dx0, dy0, (dx, dy) * (n-1)
  coordinates in 0.5 m units of the local projection (LAT0/LON0 as in index.html, y south-positive);
  (dx0, dy0) is relative to the previous building's first vertex, later pairs to the previous vertex.
"""
import csv, json, math, struct, sys, re
import numpy as np, cv2

ob_csv, mask_png, data_json, out_dir = sys.argv[1:5]
LAT0, LON0 = 20.5455, 105.9135
KX = 111320 * math.cos(math.radians(LAT0)); KY = 110574
toM = lambda lon, lat: ((lon - LON0) * KX, -(lat - LAT0) * KY)
D = json.load(open(data_json)); Q = D['q']


def dec(a):
    x = y = 0; out = []
    for i in range(0, len(a), 2):
        x += a[i]; y += a[i + 1]; out.append((x / Q, y / Q))
    return out


def inside(px, py, poly):
    c = False; n = len(poly)
    for i in range(n):
        x1, y1 = poly[i]; x2, y2 = poly[(i + 1) % n]
        if (y1 > py) != (y2 > py) and px < (x2 - x1) * (py - y1) / (y2 - y1 + 1e-12) + x1: c = not c
    return c


# OSM buildings (kept as they are, with their own heights): skip Google footprints inside them
osm = []
for h, est, hn, g in D.get('bld', []):
    m = [toM(*p) for p in dec(g)]
    xs = [p[0] for p in m]; ys = [p[1] for p in m]
    osm.append((min(xs), min(ys), max(xs), max(ys), m))

# ---------- buildings ----------
blds = []
num = re.compile(r'-?\d+\.\d+')
for row in csv.DictReader(open(ob_csv)):
    area = float(row['area_in_meters'])
    if area < 12: continue
    vals = list(map(float, num.findall(row['geometry'])))
    pts = [toM(vals[i], vals[i + 1]) for i in range(0, len(vals), 2)]
    if len(pts) > 1 and pts[0] == pts[-1]: pts = pts[:-1]
    if len(pts) < 3: continue
    cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
    if any(b[0] <= cx <= b[2] and b[1] <= cy <= b[3] and inside(cx, cy, b[4]) for b in osm): continue
    blds.append([cx, cy, area, float(row['confidence']), pts])

# density: buildings per 50 m cell, summed over 3x3 neighbourhood
cell = {}
for b in blds:
    k = (int(b[0] // 50), int(b[1] // 50)); cell[k] = cell.get(k, 0) + 1
def dens(x, y):
    i, j = int(x // 50), int(y // 50)
    return sum(cell.get((i + a, j + c), 0) for a in (-1, 0, 1) for c in (-1, 0, 1))
def hsh(x, y):
    v = math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - math.floor(v)

for b in blds:
    cx, cy, area = b[0], b[1], b[2]; d = dens(cx, cy); r = hsh(cx, cy)
    if area > 1500: fl = 1 + (r > .5)
    elif area > 400: fl = 2 + int(r * 2.99)
    elif d > 110: fl = 3 + int(r * 2.6)            # dense town core: 3-5 storey tube houses
    elif d > 45: fl = 2 + int(r * 2.2)
    else: fl = 1 + int(r * 1.9)
    b.append(int(round((fl * 3.3 + .6) * 10)))

def morton(x, y):
    x = int((x + 8000) // 4); y = int((y + 8000) // 4); z = 0
    for i in range(16): z |= ((x >> i) & 1) << (2 * i) | ((y >> i) & 1) << (2 * i + 1)
    return z
blds.sort(key=lambda b: morton(b[0], b[1]))

buf = []; px = py = 0
for b in blds:
    pts = [(int(round(x * 2)), int(round(y * 2))) for x, y in b[4]]
    buf += [len(pts), b[5], pts[0][0] - px, pts[0][1] - py]
    for i in range(1, len(pts)): buf += [pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]
    px, py = pts[0]
assert all(-32768 <= v <= 32767 for v in buf)
open(f'{out_dir}/bld.bin', 'wb').write(struct.pack(f'<{len(buf)}h', *buf))
print('buildings', len(blds), 'bytes', len(buf) * 2)

# ---------- water polygons from the mask ----------
X0, Y0, Z = 208180, 115762, 18
mask = cv2.imread(mask_png, cv2.IMREAD_GRAYSCALE)
cnts, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
def px2ll(px, py):
    X = X0 * 256 + px * 2; Y = Y0 * 256 + py * 2; n = 256 * 2 ** Z
    lon = X / n * 360 - 180; lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * Y / n))))
    return lon, lat
water = []
for c in cnts:
    if cv2.contourArea(c) < 500: continue
    a = cv2.approxPolyDP(c, 1.6, True).reshape(-1, 2)
    if len(a) < 3: continue
    enc = []; qx = qy = 0
    for p in a:
        lon, lat = px2ll(float(p[0]), float(p[1])); x, y = round(lon * Q), round(lat * Q)
        enc += [x - qx, y - qy]; qx, qy = x, y
    water.append(enc)
D['satwater'] = water
D.pop('gen', None)          # illustrative blocks are no longer needed
json.dump(D, open(data_json, 'w'), ensure_ascii=False, separators=(',', ':'))
print('water polygons', len(water))
