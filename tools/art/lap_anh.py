#!/usr/bin/env python3
"""Lắp một ảnh mới vào game/art, có kiểm tra trước. Cần Pillow.

  python3 tools/art/lap_anh.py <mã> <tệp ảnh> [--game <thư mục game>] [--thu]

--thu chỉ kiểm tra, không ghi. Ảnh sai bị từ chối, tệp cũ giữ nguyên.
Thay phông b_*: các lớp bl_, bm_, bf_ tách từ phông cũ bị gỡ (game tự chạy không cần chúng), ảnh nhỏ t_* được tạo lại.
Sau khi lắp: thêm nguồn gốc ảnh vào tools/kiem_ke.py rồi chạy lại để cập nhật ASSET_INVENTORY.csv."""
import base64, glob, io, os, re, sys
from PIL import Image
# mã: (rộng, cao) bắt buộc vì mã game cắt theo tọa độ
KHOA = {'h3': (2048, 1328), 'h_lam': (2048, 1840), 'h_luc': (2048, 920), 'h_xich': (2048, 920), 'm_golemL': (398, 456)}
# nhóm: (cạnh dài tối đa, cần nền trong, KB tối đa, chất lượng webp)
NHOM = {'b': (2560, 0, 420, 82), 'i': (256, 0, 24, 88), 'm': (640, 1, 60, 88), 'g': (1440, 1, 90, 85), 'p': (640, 1, 60, 86), 'o': (1100, 1, 130, 86), 'h': (2048, 1, 450, 90), 'h3': (2048, 1, 480, 90)}

def dung(s): print('KHÔNG LẮP:', s); sys.exit(1)
def ma_hoa(im, q):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return b.getvalue()

a = [x for x in sys.argv[1:] if not x.startswith('--')]; thu = '--thu' in sys.argv; G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../game')
if '--game' in sys.argv: G = sys.argv[sys.argv.index('--game') + 1]; a.remove(G)
if len(a) != 2: print(__doc__); sys.exit(2)
k, f = a; n = 'h3' if k == 'h3' else k.split('_')[0]
if n not in NHOM: dung(f'"{k}" không phải ảnh lắp được. Nhóm nhận: {", ".join(NHOM)}. Lớp bl_, bm_, bf_, t_ không lắp riêng.')
D = {p: open(p, encoding='utf-8').read() for p in glob.glob(os.path.join(G, 'art/*.js'))}
dau = lambda x: re.compile(r"artAdd\('" + re.escape(x) + r"',\s*'data:image/[^']+'\);?\n?")
tim = lambda x: [p for p in D if dau(x).search(D[p])]
if len(tim(k)) != 1: dung(f'không thấy mã "{k}" trong game/art.')
im = Image.open(f); im.load(); w, h = im.size; dai, trong, kb, q = NHOM[n]; loi = []
if k in KHOA and (w, h) != KHOA[k]: loi.append(f'cần đúng {KHOA[k][0]}×{KHOA[k][1]}, ảnh này {w}×{h}. Mã game cắt ảnh theo tọa độ, phải giữ cả tư thế và vị trí từng bộ phận.')
if trong:
    if im.mode not in ('RGBA', 'LA', 'PA') and 'transparency' not in im.info: loi.append('cần nền trong suốt.')
    else:
        im = im.convert('RGBA'); lo, _ = im.getchannel('A').getextrema()
        if lo > 0: loi.append('có kênh trong suốt nhưng không điểm nào trong. Nền chưa được tách.')
else: im = im.convert('RGB')
if n == 'b' and not 1.45 <= w / h <= 2.1: loi.append(f'phông cần tỉ lệ ngang từ 1,45 đến 2,1. Ảnh này {w / h:.2f}.')
if n == 'b' and w < 1600: loi.append('phông cần rộng từ 1600 px, nhỏ hơn sẽ nhòe.')
if n == 'i' and (w != h or w < 128): loi.append('icon cần vuông, từ 128 px. Game cắt thành hình tròn, giữ hình chính trong 80% giữa.')
if loi: dung(' '.join(loi))
if max(w, h) > dai: im = im.resize((round(w * dai / max(w, h)), round(h * dai / max(w, h))), Image.LANCZOS)
d = ma_hoa(im, q)
while len(d) > kb * 1024 and q > 60: q -= 6; d = ma_hoa(im, q)
if len(d) > kb * 1024: dung(f'nén xong vẫn {len(d) // 1024} KB, tối đa {kb} KB. Bớt chi tiết nhiễu.')
def ghi(x, b):
    p = tim(x)[0]; D[p] = dau(x).sub(lambda _: f"artAdd('{x}','data:image/webp;base64,{base64.b64encode(b).decode()}');\n", D[p], count=1); return p
sua = {ghi(k, d)}; them = ''
if n == 'b':
    s = k[2:]
    for z in ('bl_', 'bm_', 'bf_'):
        for p in tim(z + s): D[p] = dau(z + s).sub('', D[p]); sua.add(p); them += ' gỡ ' + z + s
    if tim('t_' + s): sua.add(ghi('t_' + s, ma_hoa(im.resize((420, round(420 * im.height / im.width)), Image.LANCZOS), 82))); them += ' tạo lại t_' + s
print(('ĐẠT, chưa ghi:' if thu else 'ĐÃ LẮP:'), k, f'{im.width}×{im.height}', f'{len(d) // 1024} KB', f'chất lượng {q}', them)
if not thu:
    for p in sua:
        t = p + '.tam'; open(t, 'w', encoding='utf-8').write(D[p]); os.replace(t, p)
