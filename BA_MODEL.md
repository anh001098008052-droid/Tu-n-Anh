# Ba mô hình làm chung một game

Không cần AI agent riêng. GitHub là chỗ gặp nhau, mỗi bên làm đúng phần mạnh nhất.

| | Nano Banana | Codex (ChatGPT) | Claude |
|---|---|---|---|
| Việc chính | Vẽ ảnh | Chọn ảnh, giao diện, chỉ đạo mỹ thuật | Lắp ảnh vào khớp, gameplay, máy chủ, bảo mật, kiểm thử |
| Không làm | Không quyết định bố cục game | Không sửa khớp xương, động tác | Không tự chốt phong cách |
| Giao ra | PNG kèm tệp `.json` ghi nguồn gốc | Ảnh đã chọn, yêu cầu sửa cụ thể | Bản chơi thử, ảnh chụp, kết quả đo |

## Một vòng làm

1. **Codex** viết mô tả ảnh, dựa vào `YEU_CAU_ANH.md` (cỡ, nền, hướng nhìn).
2. **Nano Banana** vẽ 2 đến 4 phương án: `python3 tools/nano_banana.py "<mô tả>" -o <tệp> --chi <USD>`.
3. **Codex** chọn một, ghi rõ chỗ cần sửa. Sửa bằng ảnh đã chọn (`--mau`), không vẽ lại từ đầu, để giữ cùng một nhân vật.
4. **Claude** lắp vào game, chạy bài thử, gửi bản chơi thử.
5. **Nguyễn Tuấn Anh** duyệt. Chưa duyệt thì ảnh không vào bản chính.

## Quy định

- API của Nano Banana tính tiền từng ảnh. Công cụ chỉ báo giá, muốn vẽ thật phải ghi mức chi tối đa. Chủ dự án duyệt mức chi trước mỗi đợt.
- Khóa API không ghi vào mã, tài liệu hay tin nhắn.
- Không đưa ảnh chưa rõ nguồn gốc hoặc ảnh của game khác cho Nano Banana làm mẫu. Danh sách ở `ANH_CAN_THAY.md`.
- Giữ nguyên tệp gốc và `.json` đi kèm. Ảnh có dấu ẩn SynthID, không tìm cách xóa.

## Đợt 1, xếp theo mức đáng làm

Mô tả bằng tiếng Anh, dán được cả vào ứng dụng Gemini. Câu chung đặt ở cuối mỗi mô tả:

> Original design, hand-painted 2D anime game art, crisp dark-navy line art, two-step cel shading, soft rim light from upper left, no text, no logo, no watermark, not based on any existing character or franchise.

**1. Năm phông cho quyển hai** (đang mượn phông cũ đổi màu). Tỉ lệ 16:9, cỡ 2K, nền đặc. Thêm: *side-scrolling game background, eye-level, empty ground line at 76% of image height, no characters.*

- Đỉnh Không Đêm: *mountain summit above the clouds at permanent golden noon, sun-shaped bronze sundials half buried in pale rock.*
- Ải Trăng Đứng: *frozen mountain pass at night, a giant motionless full moon, blue ice pillars, lantern poles covered in frost.*
- Bãi Sấm: *violet storm plain, tall copper lightning rods, crystals grown where lightning struck, distant thunderheads.*
- Khúc Sông Mây: *river made of flowing clouds winding through jade forest, stone dragon scales along the banks.*
- Cổng Trời: *colossal pale stone gate at the edge of the sky, four broken pillars, white starless night.*

**2. Năm boss** (đang dùng chung dáng người với nhân vật chính, khác màu). Tỉ lệ 3:4, 2K, nền trong. Thêm: *full body, three-quarter view facing right, arms clearly separated from torso, legs apart, feet fully visible.*

- Kim Ô: *broad-shouldered sun guardian, three-legged golden crow motif, feather mantle of hammered gold, tired eyes.*
- Nguyệt Hàn: *slender moon warden, long pale robe with frost-crystal hem, crescent halberd, calm face.*
- Lôi Chấn: *lean storm drummer, ring of small bronze drums on the back, violet lightning scars, wild hair.*
- Thanh Long: *old river dragon in human form, antlers, long jade beard, scale coat, heavy sleeves.*
- Đêm Trắng: *faceless figure made of white night, cracked porcelain body, four mismatched stolen relics.*

**3. Quần và giày riêng cho từng bậc đồ.** Làm sau, vì phải khớp đúng tọa độ tấm `h3`.

## Đợt linh thú (chủ dự án yêu cầu 23/12)

Hình trong game hiện vẽ bằng mã, dùng được ngay. Ảnh Nano Banana dùng để thay phần vẽ, khớp cử động giữ nguyên. Tỉ lệ 4:3, cỡ 2K, nền trong, thêm câu chung ở trên và: *side view facing right, all four legs fully visible and separated, tail clear of the body, empty ornate saddle, no rider.*

- Bạch Hổ Phong Vân: *majestic white tiger, icy blue wind mane, navy and gold saddle cloth, sapphire collar, glowing blue eyes.*
- Cửu Vĩ Thiên Hồ: *elegant white fox with nine separate flowing tails fading from white to pink, violet and cyan, gold collar with amethyst.*
- Hỏa Kỳ Lân: *red-scaled qilin, flame mane and flame tail, ivory antlers, golden hooves.*
- Phượng Hoàng Niết Bàn: *phoenix with raised wings, five long eyed tail plumes, turquoise gems, bird in flight side view.*
- Tinh linh (tỉ lệ 1:1, thay câu thêm bằng *cute small companion, three-quarter view facing right, floating*): *baby golden dragon holding a turquoise pearl; baby phoenix; nine-tailed fox kit; little star-filled night-sky whale with a crescent moon.*

Codex chọn ảnh, Claude tách lớp và lắp vào `THU` trong `game/js/thucuoi.js`, `game/js/tinhlinh2.js`.
