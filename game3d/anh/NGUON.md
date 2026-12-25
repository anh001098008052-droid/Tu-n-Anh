# Nguồn ảnh bề mặt

Tất cả đều là giấy phép CC0 (dùng tự do, kể cả thương mại), lấy từ gói npm `aframe-enviropacks` 0.10.0. Readme của gói ghi: ảnh từ Texture Haven và CC0 Textures, CC0.

| Tệp | Ảnh gốc | Nguồn |
| --- | --- | --- |
| co | aerial_grass_rock | Texture Haven |
| dat | forrest_ground_03 | Texture Haven |
| da | rock_05 | Texture Haven |
| cat | sandstone_cracks | Texture Haven |
| tuyet | Snow003 | CC0 Textures |
| reu | mossy_rock | Texture Haven |
| vo | bark_brown_02 | Texture Haven |
| van | brown_planks_04 | Texture Haven |

Ảnh đã được thu về 1024 điểm và chia cho màu trung bình bằng `tools/lam_be_mat.py`.

## Người dân (`ho/dan.glb`)

Lưới cơ thể, ảnh da mặt, mắt, lông mày và tóc: MakeHuman base mesh và tài nguyên đi kèm (Data Collection AB, Joel Palmius, Jonas Hauquier), giấy phép CC0 1.0, lấy từ gói npm `ara3d-data` 1.4.0. Áo quần, giáp, khăn, nón và việc ghép vào bộ xương: tự làm, dựng bằng `tools/nguoi/dan_nguoi.py`. Các gương mặt là khuôn chung, không phải người thật.

## Khói, lửa, bụi, vết đất (`khoi/`)

Tự làm. `no`, `bui`, `khoi`, `lua` là ảnh động 64 khung nướng từ mô phỏng chất lỏng 3D viết trong `tools/khoi/mophong.py`; mỗi khung lưu độ sáng theo từng hướng nên khói ăn theo nắng trong game. `vet.jpg` (đất nứt, cháy sém, sương giá, vết chém) sinh bằng `tools/khoi/vet.py`. Không dùng ảnh của bên thứ ba.
