# Thất Tinh Truyền Kỳ

Game nhập vai hành động màn ngang, đồ họa 3D, chạy trên trình duyệt (máy tính và điện thoại).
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

Thư viện: three.js 0.170 (giấy phép MIT), đóng gói sẵn ở `vendor/`. Hình, tên và âm thanh trong game đều tự làm.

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
