"""Pack satellite tiles into a few files for the map page.

Usage: python3 satpack.py <tiles512_dir z/x/y.jpg (z12-16)> <z18_dir x_y.jpg (256px)> <out_dir>
Builds z17 512-px tiles from 2x2 z18 tiles, then writes packs:
  z12..z15 -> z{z}.bin ; z16/z17 -> z{z}_{x>>2}_{y>>2}.bin
Pack = uint32 LE header length L, UTF-8 JSON {"x/y": [offset, length]}, then JPEG bytes
(offsets counted from the end of the header).
"""
import os, sys, json, struct, glob, io
from PIL import Image
src, z18, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
tiles = {}                                    # (z,x,y) -> bytes
for f in glob.glob(f'{src}/*/*/*.jpg'):
    z, x, y = map(int, f[len(src):].strip('/').replace('.jpg', '').split('/'))
    tiles[(z, x, y)] = open(f, 'rb').read()
have = {tuple(map(int, os.path.basename(f)[:-4].split('_'))) for f in glob.glob(f'{z18}/*.jpg')}
xs = sorted({x // 2 for x, y in have}); ys = sorted({y // 2 for x, y in have})
for X in xs:
    for Y in ys:
        im = Image.new('RGB', (512, 512)); ok = 0
        for dx in (0, 1):
            for dy in (0, 1):
                f = f'{z18}/{2*X+dx}_{2*Y+dy}.jpg'
                if os.path.exists(f): im.paste(Image.open(f).convert('RGB'), (dx * 256, dy * 256)); ok += 1
        if ok == 4:
            b = io.BytesIO(); im.save(b, 'JPEG', quality=76); tiles[(17, X, Y)] = b.getvalue()
packs = {}
for (z, x, y), data in tiles.items():
    key = f'z{z}' if z <= 15 else f'z{z}_{x>>2}_{y>>2}'
    packs.setdefault(key, []).append((x, y, data))
total = 0
for key, items in packs.items():
    idx, off, blobs = {}, 0, []
    for x, y, d in sorted(items):
        idx[f'{x}/{y}'] = [off, len(d)]; off += len(d); blobs.append(d)
    h = json.dumps(idx, separators=(',', ':')).encode()
    with open(f'{out}/{key}.bin', 'wb') as fo:
        fo.write(struct.pack('<I', len(h))); fo.write(h); [fo.write(b) for b in blobs]
    total += 4 + len(h) + off
z17 = [k for k in tiles if k[0] == 17]
print('packs', len(packs), 'tiles', len(tiles), 'MB', round(total / 1e6, 1), 'z17 x', min(k[1] for k in z17), max(k[1] for k in z17), 'y', min(k[2] for k in z17), max(k[2] for k in z17))
