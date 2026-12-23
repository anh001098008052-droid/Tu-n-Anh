# Công cụ dựng ảnh cảnh, quái, biểu tượng

Các script một lần, giữ lại để truy nguồn gốc và làm lại khi cần. Cần thư mục `work/` (tệp trung gian) và `anh-mau/` (hai ảnh mẫu của chủ dự án, **không đưa lên kho mã** vì chưa xác minh quyền).

| Script | Việc |
|---|---|
| `cat_quai.py` | Cắt 10 cảnh và 23 con quái từ hai ảnh mẫu, tách nền bằng IS-Net |
| `lama.py` | Xóa nhân vật khỏi phông bằng LaMa |
| `esr.py` | Phóng nét bằng Real-ESRGAN |
| `lay.py`, `lay2.py` | Chia phông thành các lớp xa, giữa, gần |
| `obj*.py`, `pack*.py`, `tojs.py` | Cắt bục, cây, tháp, biểu tượng; đóng gói thành `game/art/*.js` |
