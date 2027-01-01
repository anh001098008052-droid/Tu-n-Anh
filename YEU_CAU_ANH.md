# Yêu cầu kỹ thuật cho ảnh

Codex phụ trách toàn bộ hình ảnh. Tệp này chỉ ghi điều kiện để ảnh lắp vào game không vỡ, đo từ ảnh và mã hiện có.

## Lắp ảnh

```
python3 tools/art/lap_anh.py <mã> <tệp ảnh> --thu     kiểm tra, không ghi
python3 tools/art/lap_anh.py <mã> <tệp ảnh>           lắp vào game/art
```

Cần Python 3 và Pillow. Ảnh sai bị từ chối kèm lý do, tệp cũ giữ nguyên. Công cụ tự thu nhỏ và nén WebP. Thêm `--game <thư mục>` để lắp vào bản khác.

## Cỡ và nền

| Nhóm | Mã | Cỡ nên giao | Nền | Ghi chú |
|---|---|---|---|---|
| Phông | `b_*` | 2560×1560, tối thiểu rộng 1600 | Đặc | Tỉ lệ ngang 1,45 đến 2,1. Đường chân đất ở khoảng 75–78% chiều cao tính từ trên |
| Icon | `i_*` | 256×256 | Đặc | Game cắt tròn. Hình chính nằm trong 80% giữa, còn đọc được ở 44 px |
| Quái, người | `m_*` | cao 440–500 | Trong | Mặt quay sang phải, chân sát mép dưới |
| Mặt đất | `g_*` | 1440×390 | Trong ở mép trên | Game lật gương để nối. Tránh vật nổi bật sát hai mép |
| Bục nổi | `p_*` | 580×316 | Trong | Mặt đứng gần mép trên |
| Cảnh vật | `o_*` | cạnh dài tới 1100 | Trong | |

## Ảnh bị khóa cỡ

Mã game cắt các ảnh này theo tọa độ. Đổi cỡ, đổi tư thế hay dời bộ phận là khớp bị lệch.

| Mã | Cỡ bắt buộc | Lý do |
|---|---|---|
| `h3` | 2048×1328 | Nhân vật chính, 21 bộ phận xếp sẵn vị trí |
| `h_lam` | 2048×1840 | Lưới động tác |
| `h_luc`, `h_xich` | 2048×920 | Lưới động tác |
| `m_golemL` | 398×456 | Boss cắt thành 8 phần có khớp: `golCut` và `GP` trong `boss.js` |

Muốn golem hoặc nhân vật có dáng khác thì gửi ảnh toàn thân và báo trên PR. Tôi chỉnh tọa độ khớp trong mã, không sửa hình.

## Dung lượng

Toàn bộ `game/art` hiện khoảng 9,8 MB. `core.js` 3,3 MB phải tải xong mới vào game. Mỗi phông nằm tệp riêng, chỉ tải khi tới bản đồ đó. Ảnh dùng chung nên giữ tổng `core.js` dưới 4 MB.

## Nguồn gốc

Mỗi ảnh mới cần ghi: ai hoặc công cụ nào tạo, ngày, câu lệnh nếu dùng AI, và giữ bản gốc. Không đưa ảnh mẫu cũ cho AI vẽ lại. Thêm vào `tools/kiem_ke.py` rồi chạy để cập nhật `ASSET_INVENTORY.csv`. Thiếu nguồn gốc thì ảnh vẫn tính là chưa xác minh.
