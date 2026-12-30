"""Build compact data.json for the Phủ Lý map from raw Overpass JSON.

Usage: python3 build.py <raw_dir> <out.json>
Raw files (any may be missing): roads.json, area.json, poi.json, bld.json, admin.json
"""
import json, os, sys

src, dst = sys.argv[1], sys.argv[2]
Q = 1e5  # coordinate quantisation (≈1.1 m)


def load(name):
    p = os.path.join(src, name + '.json')
    try:
        return json.load(open(p))['elements']
    except Exception:
        return []


def enc(geom):
    out, px, py = [], 0, 0
    for g in geom:
        x, y = round(g['lon'] * Q), round(g['lat'] * Q)
        out += [x - px, y - py]
        px, py = x, y
    return out


# ---------------- roads ----------------
ROAD_CLASS = {
    'motorway': 0, 'motorway_link': 0, 'trunk': 1, 'trunk_link': 1,
    'primary': 2, 'primary_link': 2, 'secondary': 3, 'secondary_link': 3,
    'tertiary': 4, 'tertiary_link': 4, 'unclassified': 5, 'residential': 5,
    'living_street': 6, 'service': 6, 'road': 6,
    'track': 7,
    'footway': 8, 'path': 8, 'pedestrian': 8, 'steps': 8, 'cycleway': 8, 'bridleway': 8,
}
roads, seen = [], set()
for el in load('roads'):
    if el['type'] != 'way' or el['id'] in seen or 'geometry' not in el:
        continue
    seen.add(el['id'])
    t = el.get('tags', {})
    c = ROAD_CLASS.get(t.get('highway'))
    if c is None or t.get('area') == 'yes':
        continue
    oneway = 1 if t.get('oneway') in ('yes', '1') or t.get('junction') == 'roundabout' else 0
    bridge = 1 if t.get('bridge') and t.get('bridge') != 'no' else 0
    tunnel = 1 if t.get('tunnel') and t.get('tunnel') != 'no' else 0
    name = t.get('name') or t.get('ref') or ''
    try:
        lanes = int(t.get('lanes', 0))
    except ValueError:
        lanes = 0
    try:
        maxspeed = int(str(t.get('maxspeed', '0')).split()[0])
    except ValueError:
        maxspeed = 0
    roads.append([c, name, t.get('ref', ''), oneway | (bridge << 1) | (tunnel << 2), lanes, maxspeed, enc(el['geometry'])])

# ---------------- areas ----------------
# area kinds: 0 residential, 1 commercial/retail, 2 industrial, 3 farmland/grass/orchard,
# 4 cemetery, 5 wood/scrub, 6 institution grounds (school/hospital/university),
# 7 parking, 8 sports pitch/stadium/track, 9 park/garden/playground, 10 water, 11 wetland, 12 construction/brownfield
def area_kind(t):
    lu, nat, le, am = t.get('landuse'), t.get('natural'), t.get('leisure'), t.get('amenity')
    if nat == 'water' or lu in ('reservoir', 'basin', 'aquaculture') or t.get('water'):
        return 10
    if nat == 'wetland':
        return 11
    if le in ('pitch', 'stadium', 'track', 'sports_centre'):
        return 8
    if le in ('park', 'garden', 'playground'):
        return 9
    if am == 'parking':
        return 7
    if am in ('school', 'university', 'college', 'hospital', 'kindergarten'):
        return 6
    if am == 'grave_yard' or lu == 'cemetery':
        return 4
    if lu in ('residential',):
        return 0
    if lu in ('commercial', 'retail'):
        return 1
    if lu in ('industrial', 'railway', 'depot', 'port'):
        return 2
    if lu in ('farmland', 'meadow', 'grass', 'orchard', 'farmyard', 'allotments', 'village_green', 'recreation_ground', 'plant_nursery') or nat == 'grassland':
        return 3
    if lu in ('forest',) or nat in ('wood', 'scrub'):
        return 5
    if lu in ('construction', 'brownfield', 'greenfield', 'landfill'):
        return 12
    if lu in ('military', 'religious', 'education'):
        return 6
    return None


areas, rivers, rail = [], [], []
for el in load('area'):
    t = el.get('tags', {})
    if el['type'] == 'way' and 'geometry' in el:
        g = el['geometry']
        if t.get('railway') == 'rail':
            rail.append(enc(g)); continue
        if t.get('waterway') and len(g) >= 2 and not (g[0] == g[-1] and t.get('waterway') in ('riverbank', 'dock')):
            ww = t['waterway']
            k = 2 if ww == 'river' else 1 if ww in ('canal',) else 0
            rivers.append([k, t.get('name', ''), enc(g)]); continue
        if len(g) < 4 or g[0] != g[-1]:
            continue
        k = area_kind(t)
        if k is None and t.get('waterway') == 'riverbank':
            k = 10
        if k is not None:
            areas.append([k, t.get('name', ''), enc(g)])
    elif el['type'] == 'relation':
        k = area_kind(t)
        if k is None:
            continue
        for m in el.get('members', []):
            if m.get('role') == 'outer' and 'geometry' in m and len(m['geometry']) >= 4:
                areas.append([k, t.get('name', ''), enc(m['geometry'])])

# ---------------- admin boundaries + place names ----------------
admin, places = [], []
for el in load('admin'):
    t = el.get('tags', {})
    if el['type'] == 'relation' and t.get('boundary') == 'administrative':
        lvl = int(t.get('admin_level', 0) or 0)
        for m in el.get('members', []):
            if m.get('type') == 'way' and m.get('role') in ('outer', 'inner', '') and 'geometry' in m:
                admin.append([lvl, enc(m['geometry'])])
    elif el['type'] == 'node' and t.get('place') and t.get('name'):
        rank = {'city': 0, 'town': 0, 'suburb': 1, 'quarter': 2, 'village': 2, 'neighbourhood': 3, 'hamlet': 3, 'isolated_dwelling': 4}.get(t['place'], 4)
        places.append([rank, t['name'], round(el['lon'] * Q), round(el['lat'] * Q)])

# one label per name (lowest rank wins); skip province-level names, which no longer match the 2025 merger
best = {}
for pl in places:
    if pl[1] in ('Hà Nam', 'Ninh Bình'):
        continue
    if pl[1] not in best or pl[0] < best[pl[1]][0]:
        best[pl[1]] = pl
places = list(best.values())

# ---------------- buildings ----------------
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
        h = (2 + (el['id'] * 2654435761 % 3)) * 3.3  # no height in OSM: estimate 2-4 storeys
        est = 1
    if t.get('building') in ('roof', 'shed', 'hut', 'garage', 'carport'):
        h = 3
    hn = t.get('addr:housenumber', '')
    bld.append([round(h, 1), est, hn, enc(el['geometry'])])

# ---------------- points of interest ----------------
def cat(t):
    a, tour, shop, off, le, hc = t.get('amenity'), t.get('tourism'), t.get('shop'), t.get('office'), t.get('leisure'), t.get('healthcare')
    if off == 'government' or a in ('townhall', 'courthouse', 'police', 'fire_station', 'post_office', 'public_building') or t.get('government'):
        return 'gov'
    if a in ('hospital', 'clinic', 'doctors', 'dentist') or hc in ('hospital', 'clinic', 'doctor', 'centre'):
        return 'health'
    if a == 'pharmacy' or hc == 'pharmacy' or shop == 'chemist':
        return 'pharmacy'
    if tour in ('hotel', 'guest_house', 'motel', 'hostel', 'apartment'):
        return 'hotel'
    if t.get('railway') == 'station' or a in ('bus_station', 'ferry_terminal') or t.get('public_transport') == 'station':
        return 'transit'
    if a in ('bank', 'atm', 'bureau_de_change'):
        return 'bank'
    if a in ('fuel', 'charging_station'):
        return 'fuel'
    if a in ('parking', 'parking_entrance'):
        return 'parking'
    if a in ('restaurant', 'fast_food', 'food_court'):
        return 'food'
    if a in ('cafe', 'bar', 'pub', 'ice_cream'):
        return 'cafe'
    if a in ('school', 'university', 'college', 'kindergarten', 'library', 'training'):
        return 'edu'
    if a == 'marketplace' or shop in ('mall', 'supermarket', 'department_store', 'convenience'):
        return 'shop'
    if shop:
        return 'store'
    if a == 'place_of_worship' or t.get('historic') or tour in ('attraction', 'museum', 'viewpoint', 'artwork'):
        return 'sight'
    if le in ('park', 'stadium', 'sports_centre', 'pitch', 'fitness_centre', 'swimming_pool', 'playground', 'garden'):
        return 'sport'
    if off or t.get('craft'):
        return 'office'
    if a in ('toilets', 'community_centre', 'social_facility', 'events_venue', 'theatre', 'cinema'):
        return 'service'
    return 'service'


GENERIC = {'fuel': 'Cây xăng', 'bank': 'Ngân hàng', 'parking': 'Bãi đỗ xe', 'pharmacy': 'Nhà thuốc', 'health': 'Cơ sở y tế',
           'sight': 'Nơi thờ tự', 'edu': 'Trường học', 'gov': 'Cơ quan', 'service': 'Tiện ích', 'shop': 'Cửa hàng'}
pois, seen = [], set()
for el in load('poi'):
    key = (el['type'], el['id'])
    if key in seen:
        continue
    seen.add(key)
    t = el.get('tags', {})
    if el['type'] == 'node':
        lat, lon = el.get('lat'), el.get('lon')
    else:
        c = el.get('center') or {}
        lat, lon = c.get('lat'), c.get('lon')
    if lat is None:
        continue
    c = cat(t)
    name = t.get('name') or t.get('name:vi') or ''
    if not name:
        if c not in GENERIC:
            continue
        brand = t.get('brand') or t.get('operator') or ''
        name = GENERIC[c] + (' ' + brand if brand else '')
        if t.get('amenity') == 'atm':
            name = 'ATM' + (' ' + brand if brand else '')
    addr = ' '.join(x for x in [t.get('addr:housenumber', ''), t.get('addr:street', '')] if x)
    phone = t.get('phone') or t.get('contact:phone') or ''
    hours = t.get('opening_hours', '')
    web = t.get('website') or t.get('contact:website') or ''
    if web and not web.startswith('https://'):
        web = ''
    pois.append([c, name, round(lon * Q), round(lat * Q), addr, phone, hours, web])

json.dump({
    'v': 2, 'q': Q,
    'roads': roads, 'areas': areas, 'rivers': rivers, 'rail': rail,
    'admin': admin, 'places': places, 'bld': bld, 'pois': pois,
}, open(dst, 'w'), ensure_ascii=False, separators=(',', ':'))
print('roads', len(roads), 'areas', len(areas), 'rivers', len(rivers), 'rail', len(rail),
      'admin', len(admin), 'places', len(places), 'bld', len(bld), 'pois', len(pois),
      'bytes', os.path.getsize(dst))
