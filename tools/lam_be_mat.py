"""Ghép ảnh bề mặt CC0 (Texture Haven, CC0 Textures; lấy từ gói npm aframe-enviropacks 0.10.0) thành các lớp cho game3d.
Màu: chia cho màu trung bình rồi lưu căn bậc hai, để nhân lên màu từng vùng mà không đổi bảng màu. Gồ ghề: RG là hướng mặt, B là chỗ khuất.
Chạy: python3 -I lam_be_mat.py <thư mục asset của gói> <thư mục game3d/anh>"""
import sys, numpy as np
from PIL import Image
A, O = sys.argv[1], sys.argv[2]; Image.MAX_IMAGE_PIXELS = None
L = [('co', 'aerial_grass_rock_2k_jpg/aerial_grass_rock_%s_2k.jpg', 'diff', 'nor', 'ao'), ('dat', 'forrest_ground_03_2k_jpg/forrest_ground_03_%s_2k.jpg', 'diff', 'nor', 'AO'), ('da', 'rock_05_2k_jpg/rock_05_%s_2k.jpg', 'diff', 'nor', 'ao'),
     ('cat', 'sandstone_cracks_2k_jpg/sandstone_cracks_%s_2k.jpg', 'diff', 'nor', 'AO'), ('tuyet', 'Snow003_2K-JPG/Snow003_2K_%s.jpg', 'Color', 'Normal', None), ('reu', 'mossy_rock_2k_jpg/mossy_rock_%s_2k.jpg', 'diff', 'nor', 'ao'),
     ('vo', 'bark_brown_02_2k_jpg/bark_brown_02_%s_2k.jpg', 'diff', 'nor', 'ao'), ('van', 'brown_planks_04_2k_jpg/brown_planks_04_%s_2k.jpg', 'diff', 'nor', 'ao')]
# hai lớp lấy từ bản sao GitHub của Poly Haven (zuujis-cc0), chạy khi có tham số thứ ba là thư mục chứa các kho
K = sys.argv[3] if len(sys.argv) > 3 else None
if K: A = K; L = [('nui', 'polyhaven-textures-stone/aerial_rocks_02/1k/aerial_rocks_02_%s_1k.jpg', 'diff', 'nor_gl', 'ao'), ('vua', 'polyhaven-textures-concrete-2/painted_plaster_wall/1k/painted_plaster_wall_%s_1k.jpg', 'diff', 'nor_gl', 'ao')]
lin = lambda x: (x / 255.) ** 2.2
for t, f, c, n, a in L:
    r = lambda k, m='RGB': np.asarray(Image.open(A + '/' + f % k).convert(m).resize((1024, 1024), Image.LANCZOS), np.float32)
    m = lin(r(c))
    if t == 'nui': m = m * .45 + m.mean(2, keepdims=True) * .55 # bớt xanh rêu để dùng được cho cả núi đá, núi tuyết
    if t == 'vua': m = m ** 1.8 # vữa gần như phẳng, tăng tương phản vết ố
    # bỏ mảng sáng tối lớn để ảnh lặp không lộ ô
    b = np.fft.fft2(m.mean(2)); y, x = np.meshgrid(np.fft.fftfreq(1024) * 1024, np.fft.fftfreq(1024) * 1024, indexing='ij'); lo = np.real(np.fft.ifft2(b * np.exp(-(x * x + y * y) / 18.))); m = m * (lo.mean() / np.maximum(lo, 1e-3))[..., None] ** (.75 if t != 'reu' else .4)
    q = np.sqrt(np.clip(m / m.mean((0, 1)), 0, 4)) / 2; Image.fromarray((q * 255 + .5).astype(np.uint8)).save(f'{O}/{t}.webp', quality=80, method=6)
    g = r(n); g[..., 1] = 255 - g[..., 1] if t == 'tuyet' else g[..., 1]; g[..., 2] = r(a, 'L') if a else 255; Image.fromarray(g.astype(np.uint8)).save(f'{O}/{t}_n.webp', quality=82, method=6); print(t, m.mean((0, 1)).round(3), m.std().round(3))
