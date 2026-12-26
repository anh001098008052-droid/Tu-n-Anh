# Thất Tinh Truyền Kỳ

Game nhập vai hành động màn ngang bằng tiếng Việt, chạy trên trình duyệt máy tính và điện thoại.

## 1. Cấu trúc dự án

```
game/            mã nguồn game
  index.html     mở tệp này là chơi
  js/            41 tệp mã, nạp theo thứ tự trong index.html
  art/           tranh (WebP nhúng trong tệp .js để mở trực tiếp vẫn chạy)
  css/style.css  giao diện
  vendor/        three.js đã đóng gói
  README.md      bảng "muốn sửa gì thì vào tệp nào"
server/          máy chủ, trang quản trị, cửa hàng Sandbox (xem server/README.md)
tools/
  hero/          tranh gốc và script cắt nhân vật chính
  art/           script dựng cảnh, quái, biểu tượng
  test/          bộ kiểm thử tự động (Playwright)
  kiem_ke.py     lập lại ASSET_INVENTORY.csv
ASSET_LICENSES.md, THIRD_PARTY_NOTICES.md, ASSET_INVENTORY.csv, COMMERCIAL_READINESS.md
```

`so-do-dau-noi.html` là tài liệu riêng có từ trước, không thuộc game.

## 2. Công nghệ

- JavaScript thuần, không cần bước dựng. WebGL qua **three.js 0.170** (MIT).
- Shader GLSL viết riêng: bầu trời, viền sáng, lưỡi kiếm, làm nét ảnh.
- Âm thanh và giọng nói tổng hợp bằng WebAudio, không dùng tệp ghi âm.
- Font Baloo 2 và Bungee (SIL OFL 1.1) tải từ Google Fonts; mất mạng thì dùng font hệ thống.
- Lưu tiến trình bằng LocalStorage của trình duyệt. Game chưa nối vào máy chủ.
- Máy chủ ở `server/`: Node.js 22, SQLite, không dùng thư viện ngoài. Mới là bản nền móng.

## 3. Đường dẫn mã nguồn

| Phần | Tệp |
|---|---|
| Nhân vật chính: lưới, xương, động tác | `game/js/hero3.js`, tranh ở `game/art/hero3.js` |
| Hai tộc còn lại, vũ khí, phụ kiện | `game/js/rig.js`, `hero2.js`, `weapon.js`, `gearart.js` |
| Chiến đấu, AI, lưu game | `game/js/game.js`, `feel.js`, `act.js`, `boss.js` |
| Số liệu, nhiệm vụ, giá | `game/js/data.js`, `enhcfg.js`, `config.js` |
| Cốt truyện, phim | `game/js/story.js`, `story2.js`, `film.js`, `cine.js` |
| Shader, ánh sáng, môi trường | `game/js/gfx.js`, `env.js`, `world.js`, `fx.js` |
| Giao diện | `game/js/ui.js`, `panels.js`, `bag.js`, `forge.js`, `map.js`, `game/css/style.css` |

## 4. Cách chạy

**Cách nhanh:** tải kho mã về (nút **Code** màu xanh, góc trên bên phải trang GitHub, chọn **Download ZIP**), giải nén, mở `game/index.html` bằng Chrome, Edge, Firefox hoặc Safari.

**Chạy qua máy chủ nội bộ** (cần khi thử trên điện thoại cùng mạng Wi-Fi):

```bash
cd game
python3 -m http.server 8080
# máy tính: http://localhost:8080    điện thoại: http://<IP máy tính>:8080
```

**Kiểm thử:**

```bash
npm i playwright && npx playwright install chromium
cd tools/test
node s18.js anh -      # chụp 18 trạng thái, ra t_anh.jpg
node slip.js           # đo trượt chân
node real.js d         # chơi thử trên máy tính; thêm m là điện thoại
```

Phím chính: mũi tên hoặc A D để chạy, W để nhảy và bay, J hoặc Space để đánh, 1 đến 5 dùng chiêu, Q đổi bộ chiêu, Shift hoặc L lướt né, F tự đánh, E tương tác, B túi đồ, M bản đồ.

## 5. Hệ thống animation nhân vật

Nhân vật chính là tranh cắt thành 21 bộ phận, phủ lên lưới mềm, điều khiển bằng 20 xương. Không phải một ảnh di chuyển lên xuống.

- **Chuyển động tác:** mỗi kênh giữ vị trí và vận tốc lúc đổi trạng thái rồi tắt dần (inertialization), nên không giật và không phụ thuộc số khung hình.
- **Chân:** IK hai khúc, khóa bàn chân vào mặt đất, bám dốc. Bước chạy tính theo quãng đường thật.
- **Chuyển động phụ:** khăn mô phỏng bằng chuỗi điểm Verlet; tóc, dải đai, vạt áo chạy lò xo; cổ tay trễ hơn cẳng tay.
- **Mặt:** ba đầu (nghiêm, cười, hét), chớp mắt ngẫu nhiên 2 đến 6 giây.

18 trạng thái: đứng tự tin, thủ thế, xoay cổ, chỉnh kính, siết nắm tay, chạy, nước rút, nhảy và tiếp đất, bay và tăng tốc, liên hoàn đấm, liên hoàn đá, tụ khí, chưởng, né, phản đòn, biến hình, gọi thú cưỡi, chiến thắng. Tư thế nằm ở `H3Q`, `H3FI` (tay không) và `H3SW` (kiếm) trong `game/js/hero3.js`.

## 6. Đã hoàn thành

- 3 tộc, 32 chiêu mỗi tộc, 10 hệ và 12 phản ứng, đòn tụ lực, né, phản đòn, biến hình, hợp thể.
- 9 chương, 68 nhiệm vụ chính, 13 đoạn phim dựng trong game, lựa chọn có hậu quả.
- 16 ô trang bị, 10 phẩm chất, cường hóa +0 đến +30, dung hợp, tẩy luyện, Thần Thoại kích hoạt.
- Quái tinh anh 3 bậc với 10 ấn, boss nhiều giai đoạn, võ đài, tháp vô tận.
- Thú cưỡi, tinh linh, đệ tử, bản đồ sao, 3 ô lưu, chép mã để chuyển máy.
- Nhân vật chính mới với 18 trạng thái và giáp vai mới.

## 7. Lỗi và giới hạn còn tồn tại

- **Bản quyền:** 108 ảnh cắt từ hai ảnh mẫu chưa có bằng chứng quyền sử dụng. Chưa được phát hành thương mại. Xem `COMMERCIAL_READINESS.md`.
- **Bảo mật:** game vẫn lưu trong trình duyệt nên người chơi sửa được. Không được bán vật phẩm thật cho tới khi game nối vào máy chủ.
- **FPS chưa đo trên máy thật.** Môi trường phát triển không có GPU nên không công bố con số nào.
- Hai tộc Mộc và Hỏa vẫn dùng tranh dáng chibi cũ, lệch phong cách với nhân vật chính mới. Một số trùm dạng người cũng vậy.
- Nhân vật chính là tranh nhiều lớp nhìn chéo 3/4: xoay người bằng cách lật hình, không có góc nhìn sau lưng. Cánh và mũ còn nét cũ.
- Khi quay người trong đòn đá xoay và chém xoay, bàn chân quay theo thân nên có trượt.
- Tranh phông lặp lại bằng cách soi gương nên ở vài chỗ thấy cảnh đối xứng hai bên.
- Ngoại hình theo cấp (giáp thần, cánh, hào quang, long hồn) chưa làm.
