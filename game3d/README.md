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
| Chuyển động nhân vật chính (motion matching) | `cudong` |
| Cốt truyện, bảng khi chơi, bản đồ, lưu | `nhiemvu`, `bang` |
| Màn tạm dừng, cửa hàng, câu hỏi | `menu` |
| Âm thanh, mở game | `am`, `vao` |

Tất cả tệp chung một phạm vi biến toàn cục, nên tên ở cấp ngoài cùng phải khác nhau, kể cả so với các tệp ở `js/`. Nguồn và giấy phép của mô hình, ảnh: `anh/NGUON.md`.

Chưa làm: đo FPS trên máy thật, rừng ngập mặn, lịch sinh hoạt của từng người dân.

### Quốc lộ, cầu Vịnh Xanh và vùng quê

- `js/hd/quoclo.js`: tuyến đường 2,36 km từ phố qua cầu dây văng (dài khoảng 900 m) tới đồi ruộng; san đất, mặt đường, vạch, đèn, lan can, biển chỉ đường. Dốc lớn nhất 6,9%.
- `js/hd/quoclo2.js`: xe chạy hai chiều trên quốc lộ, nhập và tách khỏi dòng xe trong phố; chỉ đường và công an cũng đi theo tuyến này.
- `js/hd/vungque.js`: hai quán ven đường, người đi bộ đội nón, người làm ruộng, hai việc chở hàng (chợ lên đồi, đồi về chợ).

Đã kiểm: máy tự lái đi hết tuyến không rời mặt đường, không xuyên lan can cầu; 34 đến 44 xe trên quốc lộ, không chồng nhau; sáu nhiệm vụ cốt truyện chạy tới kết; `index.html` (game cũ) vẫn mở bình thường.
Chưa kiểm: tốc độ khung hình trên máy thật, công an đuổi trên quốc lộ. Người làm ruộng đang dùng tạm động tác đứng làm bằng tay, chưa có động tác cấy hoặc gặt.
Đã sửa: xe lái qua cầu từng bị coi là chìm dưới biển (`js/hd/nhanvat.js`).

### Thuyền và trực thăng

- `js/hd/tau.js`: ca nô, thuyền câu, vệt nước, mắc cạn, hai cầu tàu, đua thuyền tám cổng phao. Thuyền bỏ xa bến tự được trả về.
- `js/hd/tructhang.js`: trực thăng (cánh quạt lên vòng, nâng, chúc mũi, xoay, rơi khi hỏng hoặc chạm nước), bãi đáp, tiếng cánh quạt, chuyến bay ngắm cảnh bảy vòng. Đáp và đi lại được trên nóc nhà.
- `tools/tau/dong_tau.py`: đóng gói `ho/pho/tau.glb`; thân trực thăng dựng mới trong tệp này. Mô hình trực thăng tìm thấy trên GitHub không dùng vì tên bộ phận giống mô hình lấy từ GTA San Andreas.
- `js/cay.js`, `gopXa`: gộp cây ảnh ở xa thành từng lô.

Điều khiển trực thăng: Space lên, Shift hoặc C xuống, W S tiến lùi, A D xoay, F rời ghế. Thuyền: W S ga và lùi, A D rẽ, Space hãm.

Đã kiểm bằng máy tự lái (dưới swiftshader, không có GPU): đua đủ tám cổng trong 52 giây, bay đủ bảy vòng và đáp về bãi trong 82 giây, đáp nóc nhà cao 48 m rồi xuống đi bộ, đâm cao ốc thì hỏng và rơi, rơi xuống biển thì người bơi ra, mắc cạn rồi lùi ra được, nút cảm ứng lên xuống. Bay trên phố ở mức hình ảnh vừa: 562 lệnh vẽ, trước khi gộp cây là 937. Luật chơi và sáu nhiệm vụ cốt truyện vẫn chạy tới kết.
Chưa kiểm: tốc độ khung hình trên máy thật, nghe âm thanh, cảm giác lái bằng tay người. Mái dốc (đình) tính là mặt phẳng ở độ cao nóc nên đáp lên mép mái trông hơi lơ lửng. Công an chưa đuổi được dưới nước và trên không.

### Chuyển động nhân vật

Nhân vật chính và các vai nam dùng motion matching: 11.737 khung chuyển động ghi từ người thật nằm trong `ho/pho/cudong.glb`, mỗi 0,1 giây `js/hd/cudong.js` tìm khung hợp nhất với hướng và tốc độ người chơi muốn, nối bằng cách làm tắt dần độ lệch, giữ chân bám đất và theo mặt dốc. Nhảy, cúi, bơi, đấm đá, ngã rồi đứng dậy là đoạn riêng. Vai nữ vẫn dùng cách trộn cũ.

Đo ở 30 hình mỗi giây (chân trượt khi đang chạm đất): đứng 0,00 m/s, đi 0,12, chạy 0,15, nước rút 0,18, rẽ gấp 0,22, phanh 0,27, đấm 0,48. Tốn 0,06 đến 0,28 ms mỗi khung trên máy kiểm.
Chưa làm: động tác mở cửa xe, vắt chân lên xe máy (đang trượt vào ghế), động tác cấy lúa.

### Giao diện

`css/hd.css`, `css/chuhd.css`, `js/hd/bang.js`, `js/hd/menu.js`. Màn tạm dừng có bốn thẻ (Bản đồ, Việc, Lâm, Cài đặt). Cửa hàng mở cạnh nhân vật hoặc chiếc xe, xem thử màu áo và màu sơn trước khi trả tiền, thoát ra thì trả lại như cũ. Phím: lên xuống chọn, trái phải đổi giá trị, Enter đồng ý, Q E đổi thẻ, Esc đóng.

Đã kiểm: sáu nhiệm vụ chạy tới kết, mua đồ, xem thử rồi thoát, thiếu tiền, lưu và nạp lại, đua thuyền, bay, game cũ `index.html`; ảnh chụp ở 1280×720, điện thoại ngang 844×390 và dọc 390×844. Chưa kiểm: máy thật, trình đọc màn hình.
