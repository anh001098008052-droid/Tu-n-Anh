"""Generate illustrative (NOT real) shophouse blocks along streets for the Phủ Lý 3D map.

Reads data.json (built by build.py), appends key 'gen': flat int list, 6 values per block:
  cx, cy (decimetres from map origin, y = south-positive like the client), w, d (dm), angle (centi-degrees), h (dm)
Blocks avoid road surfaces, water, rivers, rail and real OSM buildings.
"""
import json, math, random, sys

src, dst = sys.argv[1], sys.argv[2]
D = json.load(open(src))
Q = D['q']
LAT0, LON0 = 20.5455, 105.9135
KX = 111320 * math.cos(math.radians(LAT0)); KY = 110574
random.seed(42)

def dec(a):
    pts, x, y = [], 0, 0
    for i in range(0, len(a), 2):
        x += a[i]; y += a[i + 1]
        pts.append(((x / Q - LON0) * KX, -(y / Q - LAT0) * KY))
    return pts

HALF = [13, 12, 10, 8, 6, 4, 3]           # half road width (m) by class, incl. pavement
CENTER = (0.0, 120.0)                      # town centre, metres
R_MAX = 3200.0                             # no blocks beyond this radius

# ---------- spatial index of "forbidden" segments (roads, rivers, rail) ----------
CELL = 40.0
seg_grid = {}
def add_seg(a, b, half):
    x0, x1 = sorted((a[0], b[0])); y0, y1 = sorted((a[1], b[1]))
    for gx in range(int(math.floor((x0 - half) / CELL)), int(math.floor((x1 + half) / CELL)) + 1):
        for gy in range(int(math.floor((y0 - half) / CELL)), int(math.floor((y1 + half) / CELL)) + 1):
            seg_grid.setdefault((gx, gy), []).append((a, b, half))

roads = []
for c, name, ref, fl, g in D['roads']:
    pts = dec(g); roads.append((c, name, pts))
    for i in range(len(pts) - 1):
        add_seg(pts[i], pts[i + 1], HALF[c])
for big, name, g in D['rivers']:
    pts = dec(g)
    for i in range(len(pts) - 1):
        add_seg(pts[i], pts[i + 1], 32 if big else 7)
for g in D['rail']:
    pts = dec(g)
    for i in range(len(pts) - 1):
        add_seg(pts[i], pts[i + 1], 6)

def seg_dist(p, a, b):
    ax, ay = a; bx, by = b; px, py = p
    dx, dy = bx - ax, by - ay; L = dx * dx + dy * dy
    t = 0 if L == 0 else max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / L))
    return math.hypot(px - ax - t * dx, py - ay - t * dy)

def hits_segment(points):
    for p in points:
        for (a, b, half) in seg_grid.get((int(math.floor(p[0] / CELL)), int(math.floor(p[1] / CELL))), ()):
            if seg_dist(p, a, b) < half + 0.8:
                return True
    return False

# ---------- water / park polygons ----------
polys = []
for name, g in D['water']:
    pts = dec(g); xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    polys.append((min(xs), min(ys), max(xs), max(ys), pts))
for name, g in D['parks']:
    pts = dec(g); xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    polys.append((min(xs), min(ys), max(xs), max(ys), pts))

def in_poly(p, pts):
    x, y = p; inside = False; j = len(pts) - 1
    for i in range(len(pts)):
        xi, yi = pts[i]; xj, yj = pts[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi + 1e-12) + xi:
            inside = not inside
        j = i
    return inside

def hits_poly(points):
    for p in points:
        for x0, y0, x1, y1, pts in polys:
            if x0 <= p[0] <= x1 and y0 <= p[1] <= y1 and in_poly(p, pts):
                return True
    return False

# ---------- occupancy raster (2 m) for placed + real buildings ----------
OCC = 2.0
occ = set()
def rect_samples(cx, cy, w, d, ang, step=OCC):
    ux, uy = math.cos(ang), math.sin(ang)        # along frontage
    vx, vy = -uy, ux                              # depth direction
    nu = max(1, int(w / step)); nv = max(1, int(d / step))
    out = []
    for i in range(nu + 1):
        for j in range(nv + 1):
            s = -w / 2 + w * i / nu; t = -d / 2 + d * j / nv
            out.append((cx + ux * s + vx * t, cy + uy * s + vy * t))
    return out
def occ_key(p): return (int(math.floor(p[0] / OCC)), int(math.floor(p[1] / OCC)))

for h, est, g in D.get('bld', []):
    pts = dec(g); xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    x = min(xs)
    while x <= max(xs):
        y = min(ys)
        while y <= max(ys):
            if in_poly((x, y), pts): occ.add(occ_key((x, y)))
            y += OCC
        x += OCC

# ---------- place blocks along streets ----------
out = []
count = 0
for c, name, pts in roads:
    if c == 0:
        continue
    for i in range(len(pts) - 1):
        a, b = pts[i], pts[i + 1]
        L = math.hypot(b[0] - a[0], b[1] - a[1])
        if L < 6:
            continue
        ang = math.atan2(b[1] - a[1], b[0] - a[0])
        ux, uy = math.cos(ang), math.sin(ang); nx, ny = -uy, ux
        s = 3.0
        while s < L - 3:
            mx, my = a[0] + ux * s, a[1] + uy * s
            r = math.hypot(mx - CENTER[0], my - CENTER[1])
            w = random.uniform(4.2, 8.0)
            if r > R_MAX:
                s += w; continue
            dens = max(0.0, 1 - r / R_MAX) ** 0.7
            if c <= 2: dens = min(1, dens * 1.35)
            for side in (1, -1):
                if random.random() > dens * 0.92:
                    continue
                d = random.uniform(11, 20) if c >= 4 else random.uniform(14, 24)
                off = HALF[c] + 1.2 + d / 2
                cx, cy = mx + nx * off * side, my + ny * off * side
                corners = rect_samples(cx, cy, w, d, ang, step=max(w, d))
                if hits_segment(corners + [(cx, cy)]):
                    continue
                samples = rect_samples(cx, cy, w, d, ang)
                keys = {occ_key(p) for p in samples}
                if keys & occ:
                    continue
                if hits_poly([(cx, cy)] + corners):
                    continue
                occ.update(keys)
                floors = random.choice([2, 3, 3, 4, 4, 5]) if c <= 3 else random.choice([2, 2, 3, 3, 4])
                if r < 900 and c <= 3 and random.random() < 0.12: floors += random.randint(2, 5)
                out += [round(cx * 10), round(cy * 10), round(w * 10), round(d * 10), round(math.degrees(ang) * 100), round(floors * 3.3 * 10)]
                count += 1
            s += w

D['gen'] = out
json.dump(D, open(dst, 'w'), ensure_ascii=False, separators=(',', ':'))
print('generated blocks', count)
