"""Convert raw Overpass JSON into a compact data.json for the Phủ Lý map page."""
import json, sys, os

src, dst = sys.argv[1], sys.argv[2]
Q = 1e5  # coordinate quantisation (≈1.1 m)

def load(name):
    p = os.path.join(src, name + '.json')
    if not os.path.exists(p):
        return []
    try:
        return json.load(open(p))['elements']
    except Exception:
        return []

def enc(geom):
    """Delta-encode a list of {lat,lon} into flat ints [lon0,lat0,dlon,dlat,...]."""
    out, px, py = [], 0, 0
    for g in geom:
        x, y = round(g['lon'] * Q), round(g['lat'] * Q)
        out += [x - px, y - py]
        px, py = x, y
    return out

ROAD_CLASS = {
    'motorway': 0, 'motorway_link': 0, 'trunk': 1, 'trunk_link': 1,
    'primary': 2, 'primary_link': 2, 'secondary': 3, 'secondary_link': 3,
    'tertiary': 4, 'tertiary_link': 4, 'unclassified': 5, 'residential': 5,
    'living_street': 6,
}

roads, seen = [], set()
for el in load('major') + load('minor'):
    if el['type'] != 'way' or el['id'] in seen or 'geometry' not in el:
        continue
    seen.add(el['id'])
    t = el.get('tags', {})
    c = ROAD_CLASS.get(t.get('highway'))
    if c is None:
        continue
    oneway = 1 if t.get('oneway') in ('yes', '1') or t.get('junction') == 'roundabout' else 0
    bridge = 1 if t.get('bridge') else 0
    name = t.get('name') or t.get('ref') or ''
    ref = t.get('ref') or ''
    roads.append([c, name, ref, oneway | (bridge << 1), enc(el['geometry'])])

water_poly, rivers, rail, parks = [], [], [], []
for el in load('water'):
    t = el.get('tags', {})
    if el['type'] == 'way' and 'geometry' in el:
        g = enc(el['geometry'])
        if t.get('railway') == 'rail':
            rail.append(g)
        elif t.get('waterway'):
            rivers.append([1 if t['waterway'] == 'river' else 0, t.get('name', ''), g])
        elif t.get('leisure') == 'park':
            parks.append([t.get('name', ''), g])
        else:
            water_poly.append([t.get('name', ''), g])
    elif el['type'] == 'relation':
        for m in el.get('members', []):
            if m.get('role') == 'outer' and 'geometry' in m:
                water_poly.append([t.get('name', ''), enc(m['geometry'])])

bld = []
for el in load('bld'):
    if el['type'] != 'way' or 'geometry' not in el or len(el['geometry']) < 4:
        continue
    t = el.get('tags', {})
    h = None
    try:
        h = float(str(t.get('height', '')).replace('m', '').strip())
    except ValueError:
        pass
    if h is None:
        try:
            h = float(t.get('building:levels')) * 3.3
        except (TypeError, ValueError):
            h = None
    est = 0
    if h is None:
        # No height in OSM: estimate 2-4 storeys, typical for Phủ Lý shophouses.
        h = (2 + (el['id'] * 2654435761 % 3)) * 3.3
        est = 1
    if t.get('building') in ('roof', 'shed', 'hut', 'garage'):
        h = 3
    bld.append([round(h, 1), est, enc(el['geometry'])])

def cat(t):
    a, tour = t.get('amenity'), t.get('tourism')
    if t.get('office') == 'government' or a in ('townhall', 'police'):
        return 'gov'
    if a == 'hospital':
        return 'health'
    if tour in ('hotel', 'guest_house'):
        return 'hotel'
    if t.get('railway') == 'station' or a == 'bus_station':
        return 'transit'
    if a in ('bank',):
        return 'bank'
    if a == 'fuel':
        return 'fuel'
    if a in ('post_office',):
        return 'gov'
    if a in ('university', 'college'):
        return 'edu'
    if a == 'marketplace' or t.get('shop') in ('mall', 'supermarket'):
        return 'shop'
    return 'sight'

pois = []
for el in load('poi'):
    t = el.get('tags', {})
    if el['type'] == 'node':
        lat, lon = el.get('lat'), el.get('lon')
    else:
        c = el.get('center') or {}
        lat, lon = c.get('lat'), c.get('lon')
    if lat is None:
        continue
    name = t.get('name') or t.get('name:vi') or ''
    c = cat(t)
    if not name and c not in ('fuel', 'bank'):
        continue
    if not name:
        name = {'fuel': 'Cây xăng', 'bank': 'Ngân hàng'}[c] + (' ' + t['brand'] if t.get('brand') else (' ' + t['operator'] if t.get('operator') else ''))
    addr = ' '.join(x for x in [t.get('addr:housenumber', ''), t.get('addr:street', '')] if x)
    phone = t.get('phone') or t.get('contact:phone') or ''
    hours = t.get('opening_hours', '')
    pois.append([c, name, round(lon * Q), round(lat * Q), addr, phone, hours])

json.dump({
    'q': Q,
    'roads': roads, 'water': water_poly, 'rivers': rivers,
    'rail': rail, 'parks': parks, 'pois': pois, 'bld': bld,
}, open(dst, 'w'), ensure_ascii=False, separators=(',', ':'))
print('roads', len(roads), 'water', len(water_poly), 'rivers', len(rivers),
      'rail', len(rail), 'parks', len(parks), 'pois', len(pois), 'bld', len(bld),
      'bytes', os.path.getsize(dst))
