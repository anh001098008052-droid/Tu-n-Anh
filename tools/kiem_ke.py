#!/usr/bin/env python3
"""Lập ASSET_INVENTORY.csv từ chính các tệp đang có trong game/. Chạy: python3 tools/kiem_ke.py"""
import base64, csv, hashlib, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CV = {'h_lam','h_luc','h_xich','m_golemM','m_golemL','m_boar','m_wisp','m_coman','m_karate','m_havu','m_steel','b_lang','bl_lang','bm_lang','t_lang','b_dong','bl_dong','bm_dong','t_dong'}
A1 = {'m1','m2','m3','m4'}; KIND = {'h':'Nhân vật','m':'Quái vật, NPC','i':'Icon chiêu','b':'Bản đồ, phông','bl':'Bản đồ, lớp giữa','bm':'Bản đồ, mặt nạ lớp','bf':'Bản đồ, tiền cảnh','t':'Bản đồ, ảnh nhỏ','g':'Texture mặt đất','p':'Bục đứng','o':'Cảnh vật'}
UN, MAYBE, OK = 'CHƯA XÁC MINH', 'CẦN CHỦ DỰ ÁN XÁC NHẬN', 'ĐỦ ĐIỀU KIỆN'
rows = []
def add(*a): rows.append(a)
for f in sorted(os.listdir(f'{R}/game/art')):
    for k, d in re.findall(r"artAdd\('([^']+)',\s*'(data:image/[^']+)'", open(f'{R}/game/art/{f}').read()):
        b = base64.b64decode(d.split(',', 1)[1]); h = hashlib.sha256(b).hexdigest()[:16]; p = k.split('_')[0]
        if k == 'h3': o = ('Nhân vật chính, 21 bộ phận', 'Tranh ba dáng chủ dự án gửi 23/12/2026 (tools/hero/thiet-ke-goc.png), cắt lớp và vẽ bù bằng tools/hero', 'Chưa rõ: cần hồ sơ người vẽ hoặc công cụ AI đã tạo tranh', MAYBE)
        elif k in CV: o = (KIND.get(p, 'Ảnh'), 'Tạo bằng Canva AI trong tài khoản của chủ dự án, 22/12/2026', 'Canva AI Product Terms', MAYBE)
        elif p in KIND:
            s = k.split('_', 1)[1]; src = 'ảnh mẫu e88d9499' if s in A1 else 'ảnh mẫu 3cb5a49e' if re.fullmatch(r'n\d', s) else 'hai ảnh mẫu e88d9499, 3cb5a49e'
            o = (KIND[p], f'Cắt, tách nền, phóng nét từ {src} do chủ dự án gửi 22/12/2026', 'Không có giấy phép kèm theo', UN)
        else: o = ('Ảnh', 'Chưa truy được', 'Không rõ', UN)
        add(k, o[0], f'game/art/{f}', len(b), h, o[1], o[2], {UN:'Chưa được',MAYBE:'Có điều kiện',OK:'Được'}[o[3]], '', o[3])
S = lambda p: hashlib.sha256(open(f'{R}/{p}','rb').read()).hexdigest()[:16]; Z = lambda p: os.path.getsize(f'{R}/{p}')
OWN = 'Viết riêng cho dự án (có trợ giúp của AI viết mã), lịch sử trong git'
for n, k, p in [('Cánh, kiếm 12 dáng, giáp vai, mũ, khiên','Trang bị, vẽ bằng mã','game/js/gearart.js'),('Vũ khí và shader lưỡi','Texture, shader','game/js/weapon.js'),('Phụ kiện gắn khớp','Trang bị, vẽ bằng mã','game/js/hero2.js'),('Sáu tinh linh','Pet, vẽ bằng mã','game/js/spirit.js'),('Rồng Mây, Hắc Long, thú cưỡi','Mô hình 3D dựng bằng mã','game/js/models.js'),('Rồng cưỡi và rồng hộ thể','Mô hình 3D dựng bằng mã','game/js/dragon.js'),('Khung xương và 18 động tác nhân vật chính','Animation','game/js/hero3.js'),('Khung xương hai tộc còn lại','Animation','game/js/rig.js'),('Nhạc nền và tiếng động','Âm thanh tổng hợp WebAudio','game/js/audio.js'),('Giọng nhân vật','Âm thanh tổng hợp WebAudio','game/js/voice.js'),('Hiệu ứng chiêu','Shader, hạt','game/js/fx.js'),('Bầu trời, ánh sáng','Shader','game/js/gfx.js'),('Cốt truyện, lời thoại','Văn bản','game/js/story.js')]:
    add(n, k, p, Z(p), S(p), OWN, 'Thuộc dự án', 'Được', '', OK)
p = 'game/vendor/three.bundle.js'; add('three.js 0.170.0','Thư viện',p,Z(p),S(p),'npm: three@0.170.0, đóng gói bằng esbuild','MIT','Được','Giữ thông báo bản quyền MIT',OK)
for n, a in [('Baloo 2','The Baloo 2 Project Authors, Ek Type'),('Bungee','The Bungee Project Authors')]: add(n,'Font chữ','tải từ Google Fonts lúc chạy','','',a,'SIL OFL 1.1','Được','Kèm tệp OFL nếu đóng gói vào app',OK)
with open(f'{R}/ASSET_INVENTORY.csv','w',newline='',encoding='utf-8-sig') as f:
    w = csv.writer(f); w.writerow(['ma','loai','duong_dan','dung_luong_byte','sha256_16','nguon_goc','giay_phep','quyen_thuong_mai','yeu_cau_ghi_cong','trang_thai']); w.writerows(rows)
from collections import Counter; print(len(rows), dict(Counter(r[-1] for r in rows))); print(dict(Counter((r[1],r[-1]) for r in rows)))
