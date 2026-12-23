# Nhân vật chính: từ tranh thiết kế tới game

1. `thiet-ke-goc.png`: tranh ba dáng do chủ dự án gửi (1672×941).
2. Tải `RealESRGAN_x4plus_anime_6B.pth` (BSD-3-Clause, bản phát hành v0.2.2.4 của xinntao/Real-ESRGAN), đổi tên `a6b.pth`, đặt cạnh tệp này.
3. `pip install numpy opencv-python-headless scipy pillow onnx onnxruntime`
4. `python3 1_phong_net.py` tạo `x4.png` (6688×3764).
5. `python3 2_cat_bo_phan.py` cắt 21 bộ phận, vẽ bù phần bị che, xếp tấm và ghi thẳng `game/art/hero3.js`. Xem `sheet.jpg` để kiểm tra viền.

Muốn sửa một bộ phận: đổi đa giác của nó trong `2_cat_bo_phan.py` (tọa độ theo `x4.png`), rồi chạy lại bước 5. Vị trí khớp nằm ở `H3R` trong `game/js/hero3.js`.
