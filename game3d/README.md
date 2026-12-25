# Đảo Sao Rơi (bản phiêu lưu 3D của Thất Tinh Truyền Kỳ)

Trang riêng, không dùng chung dữ liệu lưu với `game/`. Mở `game3d/index.html` là chơi được, không cần bước dựng.

Hình khối, chất liệu, âm thanh sinh bằng mã hoặc bằng công cụ trong `tools/`, không dùng tài nguyên lấy từ game khác. Cơ thể gốc của nhân vật: MakeHuman, CC0 1.0 (Data Collection AB, Joel Palmius, Jonas Hauquier), xem `tools/nguoi/DOC.md`. Thư viện: Three.js 0.170 (MIT). Chữ: Grenze, Be Vietnam Pro (OFL, xem `css/OFL.txt`).

| Tệp | Việc |
| --- | --- |
| `js/nen.js` | bộ vẽ, mức chất lượng, sương, hậu kỳ |
| `js/dat.js` | hình đảo, màu đất, lưới hai mức chi tiết |
| `js/nuoc.js` | trời, biển, hồ, thác, mây, đảo xa |
| `js/cay.js` | cây, đá, cỏ |
| `js/nha.js` | hải đăng, cổng làng, tháp, đài, va chạm |
| `js/nguoi.js` | vải áo choàng, tư thế |
| `js/nhan.js` | nhân vật chính: nạp mô hình, chất liệu, xương mềm, biểu cảm, ngón tay, chân bám dốc |
| `js/rong.js` | Thanh Long, cách bay |
| `js/hieu.js` | hạt, vệt kiếm, âm thanh |
| `js/dich.js` | danh sách kẻ địch, trí khôn u linh và Cự Thạch, đạn |
| `js/quai.js` | mười hai thân quái nặn bằng mã, xương, cử động, đòn đánh, báo trước, thanh máu, chỗ ở trên đảo |
| `js/truyen.js` | bảy nhiệm vụ, rương, đoạn kết |
| `js/choi.js` | điều khiển, máy quay, giao diện, vòng lặp |

Phím: WASD đi, Space nhảy (bấm lần nữa trên không để lượn), chuột trái hoặc J chém, K né, Shift chạy nhanh, R gọi rồng, E mở rương hoặc thắp đèn, M bản đồ.

## Phố Biển: game hành động thế giới mở (`hanhdong.html`)

Trang riêng, mã riêng ở `js/hd/`, giao diện ở `css/hd.css`, khóa lưu `hanhDongViet`. Bản phiêu lưu (`index.html`) không bị đổi và không chung dữ liệu lưu. Chạy qua máy chủ tĩnh, ví dụ `python3 -m http.server` rồi mở `hanhdong.html`.

| Phần | Tệp trong `js/hd/` |
| --- | --- |
| Đường, nhà, công trình, vật liệu, ánh đèn | `duongpho`, `nhapho`, `congtrinh`, `thanhpho`, `vlpho`, `nen2` |
| Xe, vật lý lái, xe tự chạy | `xe`, `lai`, `giaothong` |
| Đón trả khách, hàng chở, áo mưa, lượng xe theo giờ | `nhippho` |
| Người phố, người đi bộ | `nguoipho`, `danpho` |
| Nhân vật chính: mặt và tóc, động tác, điều khiển | `matchinh`, `dienvien`, `nhanvat` |
| Đánh nhau, súng, công an | `dau` |
| Cốt truyện, bảng điều khiển, bản đồ, cửa hàng, lưu | `nhiemvu`, `bang` |
| Âm thanh, mở game | `am`, `vao` |

Tất cả tệp chung một phạm vi biến toàn cục, nên tên ở cấp ngoài cùng phải khác nhau, kể cả so với các tệp ở `js/`. Nguồn và giấy phép của mô hình, ảnh: `anh/NGUON.md`.

Chưa làm: đo FPS trên máy thật, thuyền và trực thăng lái được, vùng quê, cầu nối sang đảo chính.
