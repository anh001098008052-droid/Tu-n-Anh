# Dựng nhân vật chính

Thứ tự: `do.py` (tạc trang phục) → `luoin.py` (giảm lưới, UV) → `ve_do.py` (chất liệu) → `glb_nguoi.py` (xương, trọng số, đóng gói).

**Nguồn cơ thể, khuôn mặt, da, mắt, tóc nền:** MakeHuman base mesh và tài nguyên đi kèm (Data Collection AB, Joel Palmius, Jonas Hauquier), giấy phép **CC0 1.0**, lấy từ gói npm `ara3d-data` 1.4.0. Đường dẫn thư mục `assets/` đặt qua biến môi trường `KHUON`.

**Tự làm:** toàn bộ trang phục, giáp, tà áo, hoa văn, chất liệu, tóc mái và tóc mai, bộ xương trong game, biểu cảm.

## Khuôn mặt theo ảnh tham khảo

`nan_mat.py` so 468 mốc (MediaPipe, chạy tại chỗ) của ảnh với mốc của chính mô hình đang cười, rồi nắn lưới mặt. Tệp số liệu `nan.npz` và mô hình đã nắn KHÔNG để trong kho mã vì là nét mặt của người thật; thiếu tệp thì mô hình dùng khuôn mặt chung.
