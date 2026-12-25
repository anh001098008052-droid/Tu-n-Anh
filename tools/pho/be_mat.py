"""Mười lớp bề mặt cho thành phố, lấy từ bản sao GitHub của Poly Haven và ambientCG (đều CC0).
Màu: chia cho màu trung bình rồi lưu căn bậc hai để nhân lên màu sơn. Gồ ghề: RG hướng mặt, B chỗ khuất. Độ nhám trung bình in ra để đặt trong bộ đổ bóng.
Chạy: python3 -I be_mat.py <thư mục chứa các kho zuujis-cc0> <game3d/anh/pho>"""
import sys, io, subprocess, numpy as np
from PIL import Image
K, O = sys.argv[1:3]
P = lambda r, n: (f'polyhaven-textures-{r}', f'{n}/1k/{n}_%s_1k.jpg', 'diff', 'nor_gl', 'ao', 'rough')
A = lambda r, n: (f'ambientcg-materials-{r}', f'{n}/1K-JPG/{n}_1K-JPG_%s.jpg', 'Color', 'NormalGL', 'AmbientOcclusion', 'Roughness')
L = [('nhua', P('asphalt-and-bitumen', 'asphalt_04')), ('nut', P('asphalt-and-bitumen', 'asphalt_02')), ('he', A('paving-stones', 'PavingStones002')), ('he2', A('paving-stones', 'PavingStones003')), ('son', P('concrete-2', 'painted_plaster_wall')),
     ('bong', P('concrete-2', 'damaged_plaster')), ('betong', P('concrete-3', 'plastered_wall_04')), ('ton', A('corrugated-steel', 'CorrugatedSteel005')), ('ngoi', P('ceramic', 'clay_roof_tiles_02')), ('gach', P('ceramic', 'terracotta_floor_tiles'))]
lin = lambda x: (x / 255.) ** 2.2
for t, (kho, f, c, n, ao, ro) in L:
    def r(k, m='RGB'):
        p = subprocess.run(['git', '-C', f'{K}/{kho}', '-c', 'gc.auto=0', 'show', 'HEAD:' + f % k], capture_output=True).stdout
        return np.asarray(Image.open(io.BytesIO(p)).convert(m).resize((1024, 1024), Image.LANCZOS), np.float32) if p else None
    m = lin(r(c)); g = m.mean(2, keepdims=True)
    if t in ('nhua', 'nut', 'he', 'ton', 'betong'): m = m * .3 + g * .7
    if t in ('ngoi', 'gach'): m = m * .3 + g * .7 * (m.mean((0, 1)) / m.mean())  # giữ đậm nhạt, bớt lệch màu
    if t in ('son', 'nhua'): m = m ** 1.6
    if t in ('nhua', 'he', 'he2', 'ton', 'son', 'betong'):  # bỏ mảng sáng tối lớn để không lộ ô lặp
        b = np.fft.fft2(m.mean(2)); y, x = np.meshgrid(np.fft.fftfreq(1024) * 1024, np.fft.fftfreq(1024) * 1024, indexing='ij'); lo = np.real(np.fft.ifft2(b * np.exp(-(x * x + y * y) / 14.))); m = m * (lo.mean() / np.maximum(lo, 1e-3))[..., None] ** .7
    q = np.sqrt(np.clip(m / m.mean((0, 1)), 0, 4)) / 2; Image.fromarray((q * 255 + .5).astype(np.uint8)).save(f'{O}/{t}.webp', quality=80, method=6)
    h = r(n); a = r(ao, 'L'); s = r(ro, 'L'); a = np.full((1024, 1024), 255.) if a is None else a; h = h.copy(); h[..., 2] = a
    # độ nhám ghép vào nửa dưới của kênh khuất thì hỏng ảnh nén; lưu riêng trung bình, in ra để đặt trong mã
    Image.fromarray(h.astype(np.uint8)).save(f'{O}/{t}_n.webp', quality=82, method=6); print(t, 'mau', m.mean((0, 1)).round(3), 'nham', None if s is None else round(float(s.mean() / 255), 2))
