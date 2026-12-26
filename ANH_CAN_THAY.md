# Ảnh cần thay: nhân vật, golem, cảnh lò

Lập 23/12/2026 theo yêu cầu của Codex trên PR số 1. Đối chiếu từ `ASSET_INVENTORY.csv` và chỗ mã đang dùng ảnh. "Canva" nghĩa là tạo bằng Canva AI trong tài khoản của chủ dự án; "Ảnh mẫu" nghĩa là cắt từ hai ảnh chủ dự án gửi 22/12, không có giấy phép kèm theo.

Tệp này không kết luận ảnh nào vi phạm. Nó chỉ ghi ảnh nào **chưa có bằng chứng quyền dùng**.

## A. Lò Rèn Cổ (xich3): phải thay trước khi quảng bá

| Mã | Là gì | Cỡ (px) | Nguồn | Việc cần làm |
|---|---|---|---|---|
| `b_n6` | Phông cảnh lò | 2560×1563 | Ảnh mẫu | **Vẽ mới** |
| `bl_n6`, `bm_n6`, `t_n6` | Lớp giữa, mặt nạ, ảnh nhỏ, đều tách từ `b_n6` | 1920×1172, 960×586, 420×197 | Ảnh mẫu | Tạo lại từ phông mới |
| `g_be` | Mặt đất bê tông | 1080×300 | Ảnh mẫu | **Vẽ mới**. Game lật gương để nối, tránh vật nổi bật sát hai mép |
| `p_da` | Bục đá nổi, đổi màu cho cảnh lò | 554×316, nền trong | Ảnh mẫu | **Vẽ mới** |

Phông `n6` còn dùng cho Phế Tích và Nhà Máy, `p_da` dùng cho nhiều bản đồ. Thay một lần được cả nhóm.

## B. Golem và quái trong lò: cần chủ dự án xác nhận

| Mã | Là gì | Nguồn | Việc cần làm |
|---|---|---|---|
| `m_golemL` | Golem dung nham. Cũng là quái Đá Hỏa, một quái đổi màu khác và Thạch Nham Vương | Canva | Giữ được nếu có bằng chứng. Nên vẽ riêng cho boss vì một hình đang gánh bốn vai |
| `m_boar` | Heo lửa | Canva | Giữ nếu có bằng chứng |

## C. Nhân vật

| Mã | Là gì | Nguồn | Việc cần làm |
|---|---|---|---|
| `h3` | Nhân vật chính, 21 bộ phận | Tranh ba dáng chủ dự án gửi 23/12 | Cần biết ai vẽ hoặc công cụ nào tạo |
| `h_lam`, `h_luc`, `h_xich` | Ba tộc kiểu chibi cũ | Canva | Có bằng chứng thì dùng tạm. Mộc và Hỏa nên vẽ lại cho cùng phong cách với `h3` |
| `m_ninja` | **Bác Đe**, và boss `thosan` | Ảnh mẫu | **Vẽ mới, ưu tiên.** Bác thợ rèn đang mang hình một ninja bịt mặt, sai hẳn nhân vật trong truyện |
| `m_elder` | Già Làng | Ảnh mẫu | **Vẽ mới** |
| Người bị nhốt trong lò | | Chưa có hình | **Vẽ mới** |

## D. Icon chiêu: 28 ảnh từ ảnh mẫu

Gồm chiêu 0 đến 7 của ba tộc và bốn nút tự đánh, né, nhảy, hợp thể. Chiêu 8 trở lên đã vẽ bằng mã trong `sxIcon` (`skill2.js`), không vướng quyền. Vẽ 28 hình còn lại theo đúng cách đó là hướng nhanh nhất: không cần ảnh ngoài, nét ở mọi cỡ, không tốn phí.

## Bằng chứng cần giữ

- Ảnh Canva: ảnh chụp lịch sử tạo ảnh trong tài khoản, thấy ngày và câu lệnh.
- Ảnh từ công cụ AI khác: tên công cụ, loại tài khoản, ngày, câu lệnh, bản gốc chưa cắt.
- Ảnh thuê vẽ: giấy chuyển quyền có chữ ký.
- Ảnh vẽ mới: giữ tệp gốc có lớp.

Không vẽ mới bằng cách đưa ảnh mẫu cho AI "vẽ lại giống vậy". Bản đó vẫn phụ thuộc ảnh gốc.

## Thứ tự đề xuất

Codex phụ trách toàn bộ phần vẽ. Yêu cầu kỹ thuật và công cụ lắp ảnh: `YEU_CAU_ANH.md`.

1. 28 icon, bằng mã.
2. `b_n6` và ba lớp tách từ nó, `g_be`, `p_da`.
3. Hình riêng cho Bác Đe và người bị nhốt.
4. Golem riêng cho boss.
5. 9 phông còn lại từ ảnh mẫu, rồi 17 quái và người, rồi đất và cảnh vật.
