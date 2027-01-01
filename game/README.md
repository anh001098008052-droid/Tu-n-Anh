# Thất Tinh Truyền Kỳ

Game nhập vai hành động màn ngang, đồ họa vẽ tay kiểu anime, chạy trên trình duyệt (máy tính và điện thoại).
Mở `index.html` là chơi, không cần cài đặt hay máy chủ.

## Sửa ở đâu

| Muốn sửa | File |
|---|---|
| Tên gọi, màu cảnh, quái, boss, nhiệm vụ, giá, độ khó | `js/data.js` |
| Dáng nhân vật, tóc, quái, vật phẩm, Rồng Mây | `js/models.js` |
| Địa hình, cây cối, nhà cửa, cảnh nền | `js/world.js` |
| Hiệu ứng chiêu thức | `js/fx.js` |
| Bầu trời, ánh sáng, bloom, chất lượng đồ họa | `js/gfx.js` |
| Chiến đấu, AI, rơi đồ, lưu game | `js/game.js` |
| Bảng, HUD, hội thoại | `js/ui.js`, `css/style.css` |
| Âm thanh, nhạc | `js/audio.js` |

Độ khó nằm ở nhóm công thức `F` trong `js/data.js` (`mobHp`, `mobDmg`, `mobTn`, `statCost`).

Tiến trình lưu trong trình duyệt. Dùng Cài đặt, Chép mã để chuyển sang máy khác.

Thư viện: three.js 0.170 (giấy phép MIT), đóng gói sẵn ở `vendor/`. Cốt truyện và âm thanh trong game tự làm. **Quyền với phần lớn ảnh chưa xác minh**, xem `../ASSET_LICENSES.md`.

## Bản cập nhật 2

| Muốn đổi | Sửa ở đâu |
|---|---|
| Thú cưỡi, giá, tốc độ | `js/data.js`, `MOUNTS`; hình dáng ở `itemGeo` trong `js/models.js` |
| 8 đối thủ Võ Đài | `js/data.js`, `FIGHTERS`; luật đấu ở `upArena` trong `js/game.js` |
| Phúc lành của tháp | `js/data.js`, `BLESS` |
| Thành tựu | `js/data.js`, `ACHS` |
| Ngày diễn ra Giáng Sinh | `js/data.js`, `XMAS` |
| Chu kỳ ngày đêm, màu trời đêm | `js/world.js`, `dayNight` |
| Tỉ lệ và sức quái Tinh Anh | `js/game.js`, `wild` |
| Hải Tinh | `js/data.js`, `THEMES.reef`, `THEMES.abyss`, `MAPS.hai1` đến `hai3` |
| Lướt né, hợp thể, chuyển sinh | `js/game.js`, `dodge`, `fuse`, `rebirth` |

Phím mới: `Shift` hoặc `L` lướt né, `G` hợp thể với đệ tử.

## Bản cập nhật 3: đồ họa vẽ tay, cốt truyện 7 chương

| Muốn đổi | Sửa ở đâu |
|---|---|
| Tên game, tên chủ game, thông báo, tỉ lệ rơi, độ khó | `js/config.js`, hoặc Cài đặt, Quản trị trong game rồi bấm Xuất cấu hình |
| Cốt truyện, lời thoại, 62 nhiệm vụ chính, phụ tuyến | `js/story.js` |
| Hồ sơ nhân vật, 13 trang nhật ký ẩn | `js/story.js`, bảng `PEOPLE` và `NOTES` |
| Bảng nhiệm vụ, túi đồ, cảnh thoại, quản trị | `js/panels.js` |
| Map nào dùng phông, mặt đất, bục nào và ám màu gì | `js/art.js`, bảng `SCENE` |
| Quái nào dùng hình nào, cao bao nhiêu, đổi màu | `js/art.js`, bảng `MOBA`, `BOSSA`, `NPCA` |
| Ảnh | `art/core.js` (nhân vật, quái, mặt đất, chiêu) và `art/b_*.js` (phông từng map) |
| Tắt tranh vẽ, về đồ họa 3D cũ | `js/art.js`, đổi `ART = { on: 1` thành `on: 0` |

Ảnh nằm trong tệp .js dạng base64 để mở `index.html` trực tiếp vẫn chạy, không cần máy chủ.

Nguồn ảnh: phông của 10 cảnh, một phần quái, Già Làng, Bác Đe và biểu tượng chiêu cắt từ hai ảnh mẫu do chủ dự án cung cấp;
ba tộc nhân, golem, heo rừng, linh hồn, lính thép, Cô Mận, Trọng Tài, Hạ Vũ và hai phông còn lại tạo bằng công cụ ảnh của Canva.
Làm nét bằng Real-ESRGAN (BSD-3), xóa nhân vật khỏi phông bằng LaMa (Apache-2.0), tách nền bằng IS-Net (Apache-2.0).
Trước khi phát hành thương mại, chủ dự án cần chắc mình có quyền dùng hai ảnh mẫu và đọc điều khoản ảnh AI của Canva.

## Bản cập nhật 4: 8 chiêu, bản đồ sao

- Mỗi tộc có 8 chiêu (phím J, 2 đến 8). Vào game có ngay 4 chiêu, 4 chiêu còn lại tự học ở 300, 1.500, 8.000 và 60.000 sức mạnh. Sửa mốc ở trường `sm` trong `SKILLS` (`js/data.js`).
- Kiểu chiêu mới trong `useSkill` (`js/game.js`): `tornado`, `hole`, `quake`, `chain`, `rush`. `demo(i)` diễn thử một chiêu, không tốn KI; chiêu chưa học chỉ gây 1 sát thương.
- Mục Bản đồ là bản đồ sao: chọn hành tinh, chọn điểm, xem quái và độ khó, bấm Đi tới. Ba hành tinh nhà đi lại tự do từ đầu (`canEnter`); các vùng khác mở theo cốt truyện (`opened`, `MAPS[..].need`).
- Bản lưu cũ có 5 chiêu tự lên 8 chiêu.

## Bản cập nhật 5: khung xương, lò rèn +30, boss 4 giai đoạn

| Tệp | Nội dung |
|---|---|
| `js/enhcfg.js` | **Số liệu**: tỉ lệ, giá, bảo hiểm từng cấp +0 đến +30, 10 phẩm chất, 16 ô trang bị, tỉ lệ rơi. Muốn chỉnh cân bằng thì sửa ở đây |
| `js/enh.js` | Luật cường hóa, chuyển bản lưu cũ, dung hợp, tẩy luyện, phân giải, bộ trang bị |
| `js/forge.js` | Phòng rèn, thanh xem trước +0 đến +30, diễn hoạt |
| `js/weapon.js`, `js/gearart.js` | Kiếm 12 hình thái, cánh, biểu tượng 16 ô |
| `js/dragon.js` | Rồng: thú cưỡi, tuyệt kỹ từ +24, hộ thể ở +30 |
| `js/boss.js` | Giáp, giai đoạn, điểm yếu, đỡ đòn, khối dung nham |
| `js/bag.js`, `js/setting.js` | Túi đồ 16 ô; cài đặt đồ họa và nút bấm |
| `js/rig.js`, `js/feel.js`, `js/env.js` | Khung xương, cảm giác điều khiển, môi trường nhiều lớp |

Cấp cường hóa nằm ở **ô**, không nằm ở món. Bản lưu cũ được chép sang khóa `thattinh.saoluu.<ô lưu>.truoc30` trước khi chuyển. Mỗi ô nhận cấp cao nhất từng có, đá của các món còn lại được trả về. Trường `plus` trên từng món vẫn giữ nguyên.

Boss mẫu: ở Đồng Cỏ Lam, tới Trụ Đá Cổ giữa bản đồ và bấm E. Đòn chớp vàng thì bấm J đúng lúc để đỡ, đòn báo đỏ thì lướt né.

## Bản cập nhật 6: nhân vật sống hơn, 10 hệ, 32 chiêu mỗi tộc

- **Dáng người** (`js/rig.js`, `js/weapon.js`, `js/hero2.js`): đòn đánh không còn giật về thế cũ, có vung quá đà rồi hãm lại; đứng yên thì thả lỏng, thở, đầu nhìn theo mục tiêu; chạy thì thân nghiêng theo gia tốc. Mỗi tộc có vũ khí và thế đánh riêng.
- **Tiếng** (`js/voice.js`): giọng hô, cười, đau và tiếng bước chân tổng hợp bằng code, khác nhau theo tộc.
- **Tính cách** (`js/act.js`): câu nói theo tình huống, tụ lực (giữ xuống + J), vòng biểu cảm (phím Z).
- **10 hệ** (`js/he.js`): Kim, Mộc, Thủy, Hỏa, Thổ, Lôi, Phong, Băng, Quang, Ám. Mỗi hệ có một trạng thái và một hệ khắc (đòn +25%, bị khắc -15%). 12 phản ứng khi hai hệ gặp nhau trên cùng một quái. Hệ chính cộng 15% và thuần thục cộng 2% mỗi cấp.
- **20 chiêu hệ** (`js/heart.js`): mỗi hệ hai chiêu, tộc nào cũng học được. Sửa tên, sức mạnh, mức mở khóa ở `HSKN` trong `js/he.js`; sửa hình ở `SXD` trong `js/heart.js`.
- **Bảng kỹ năng** (`js/heui.js`): ba bộ chiêu, thẻ "10 hệ". Phím Q xoay ba bộ.
- **Bản lưu cũ**: tự nâng lên, giữ nguyên hai bộ chiêu đã xếp, thêm bộ 3.

## Bản cập nhật 7: phim cốt truyện, chương "Mười màu của Khoai"

- **20 đoạn phim** (13 ở quyển một, 7 ở quyển hai trong `js/film2.js`) dựng ngay trong game bằng nhân vật và bản đồ thật (`js/cine.js` là máy chiếu, `js/film.js` là kịch bản). Bấm hoặc nhấn Space để qua câu, Esc hoặc nút "Bỏ qua phim" để thoát. Xem lại ở Nhiệm vụ, thẻ Hồ sơ, mục "Phim đã xem". Tắt ở Cài đặt, dòng "Phim cốt truyện"; khi tắt, đoạn đó kể bằng chữ.
- **Chương mới 6 nhiệm vụ** (h1 đến h6) giải thích vì sao có mười hệ. Truyện nay có 9 chương, 68 nhiệm vụ. Bản lưu cũ tự chuyển đúng nhiệm vụ đang làm (`OLD62` trong `js/story.js`).
- **Kiểu nhiệm vụ mới**: `rx` (gây phản ứng giữa hai hệ), `lamp` (thắp mười ngọn đèn ở Phế Tích Sao; chế độ tự đánh biết đi thắp).
- **Truyện trong lúc đánh** (`js/story2.js`): lời điện đàm giữa nhiệm vụ (`MID`), trùm nói theo lượng máu (`TAUNT`), Vô Ảnh thì thầm khi bạn sắp gục (`WHIS`).
- **Lựa chọn có hậu quả**: năm đồng minh tới giúp trận Vô Ảnh, cách giúp đổi theo bốn lựa chọn trước đó.
- **Hội thoại**: người nói bước tới đứng cạnh nhân vật; Già Làng và Bác Đe ở xa thì hiện mờ. Chân dung có nét mặt theo câu nói.
- **Hệ**: quái ngã thì vết hệ nhảy sang con gần nhất, nên phản ứng vẫn xảy ra khi bạn quá mạnh.

Thêm phim: viết một mục trong `CINES` (`js/film.js`), rồi đặt `{ cin: 'tên' }` vào `say` hoặc `end` của nhiệm vụ, hoặc `post: 'tên'` để chiếu sau khi trả.

## Bản cập nhật 8: Thần Thoại kích hoạt, quái tinh anh

**Thần Thoại kích hoạt** (`js/myth.js`). Mặc món phẩm chất Thần Thoại trở lên, đánh trúng để đầy vòng sáng quanh ảnh đại diện; đầy thì tự kích hoạt 8 giây.
- 1 món, Thần Quang: tăng sát thương, hồi 15% HP và KI.
- 3 món, Thần Binh: đồ Thần Thoại bay quanh người, tự lao vào quái.
- 5 món, Thần Giáng: thần tướng giáng ba đòn, tặng 4 giây khiên.
- Thời gian, tốc độ tích và mốc nằm ở `MYB`, `MYL`.

**Quái tinh anh** (`js/elite.js`). Ba bậc ở bảng `ERK`: Tinh Anh (1 ấn), Đại Tinh Anh (2 ấn), Bá Chủ (3 ấn, lâu lâu ghé khu săn). Mười ấn ở `EAF`, mỗi hệ một ấn, đòn nào cũng có vòng báo trước. Cơ hội rơi đồ Thần Thoại: 0,6%, 4%, 20%.

Bảng quản trị có thêm nút "5 món Thần Thoại" và "Gọi Bá Chủ" để thử nhanh.

## Bản cập nhật 9: nhân vật chính mới

Ngoại hình cấp 1 của Nhân Tộc lấy từ tranh thiết kế ba dáng của chủ dự án.

- **Tranh:** `art/hero3.js`, 21 bộ phận cắt từ `../tools/hero/thiet-ke-goc.png`. Cách cắt lại nằm ở `../tools/hero/README.md`.
- **Khung xương và động tác:** `js/hero3.js`. Tư thế ở `H3Q`, đòn tay không ở `H3FI`, đòn kiếm ở `H3SW`, chiều dài xương ở `H3L`.
- **18 trạng thái**, chuyển động tác theo quán tính, chân IK khóa mặt đất, khăn và tóc mô phỏng vật lý.
- **Tay không:** 6 đòn riêng gồm ba đấm, ba đá. Có kiếm thì dùng bộ chém 6 đòn.
- **Giáp vai:** vẽ lại nhiều lớp, viền vàng, pha lê (`js/hero2.js`).
- **Khung nhìn:** nhân vật cao khoảng 15,6% màn hình khi chơi ngang, khoảng 64% trong túi đồ. Khoảng cách máy quay là `CAMD` trong `js/game.js`.
- **Thay đổi lối chơi:** chạy liền 1,1 giây thì vào nước rút, nhanh hơn 18%.

Tộc Mộc và tộc Hỏa vẫn dùng khung cũ ở `js/rig.js`.
- **Bảng quản trị:** không còn mật khẩu mặc định trong mã. Chạy trên máy của bạn thì mở thẳng; bản đưa lên mạng thì khóa hẳn cho tới khi bạn tự đặt `khoa`. Đây chỉ là công cụ thử trong máy người chơi, không phải trang quản trị thật.
- **Bay cao:** phía trên mép tranh là trời và mây động, tán cây tan thành cụm lá (`crown` trong `js/env.js`).
