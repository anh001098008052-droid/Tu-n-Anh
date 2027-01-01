# Bản nháp pháp lý

**Đây là bản nháp kỹ thuật để luật sư chỉnh sửa, chưa dùng được với người chơi thật.** Chỗ trong ngoặc vuông cần chủ dự án điền.

## 1. Chính sách bảo mật (nháp)

- **Bên quản lý dữ liệu:** [tên pháp nhân], [địa chỉ], [email liên hệ].
- **Dữ liệu thu thập:** email, tên nhân vật, mật khẩu đã băm, tiến trình chơi, lịch sử vật phẩm và đơn hàng, thời điểm truy cập. Không thu danh bạ, vị trí, số thẻ ngân hàng.
- **Mục đích:** đăng nhập, giữ tiến trình, xử lý khiếu nại, chống gian lận.
- **Chia sẻ:** không bán dữ liệu. Bên thứ ba hiện có: Google Fonts nhận địa chỉ IP khi tải font. Nên đóng gói font vào game để bỏ điểm này.
- **Quyền của người chơi:** xem và tải dữ liệu (`GET /api/du-lieu-cua-toi`), đổi mật khẩu, xóa tài khoản (`POST /api/xoa-tai-khoan`). Khi xóa: email, tên, bản lưu bị xóa; sổ cái và đơn hàng giữ lại nhưng không còn gắn với danh tính.
- **Thời hạn lưu:** [cần luật sư xác định cho đơn hàng và chứng từ].
- **Trẻ em:** [cơ chế đồng ý của cha mẹ, cần luật sư].

## 2. Điều khoản sử dụng (nháp)

- Vật phẩm trong game là quyền sử dụng có giới hạn, không quy đổi thành tiền.
- Vật phẩm bán chỉ thay đổi ngoại hình, không tăng sức mạnh.
- Mọi tỉ lệ ngẫu nhiên được công bố trong game và do máy chủ quay.
- Cấm gian lận, can thiệp phần mềm. Khóa tài khoản luôn có lý do và có kênh khiếu nại [email].
- Hoàn tiền: [chính sách theo luật và theo từng kho ứng dụng].

## 3. Độ tuổi

Nội dung: đánh nhau kiểu hoạt hình, không máu, không cờ bạc quy đổi, không nội dung người lớn. Đề xuất tự phân loại **12+**, chờ luật sư xác nhận.

Theo các nguồn đã tra ngày 23/12/2026, Nghị định 147/2024/NĐ-CP yêu cầu nhà phát hành tự phân loại game theo 4 nhóm tuổi, và giới hạn người dưới 18 tuổi 60 phút một ngày cho mỗi game, 180 phút cho tất cả. Có dự thảo sửa đổi, cần kiểm tra lại bản đang có hiệu lực. **Máy chủ chưa có phần xác minh tuổi và giới hạn giờ chơi.**

## 4. Dữ liệu cá nhân

Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 có hiệu lực từ 01/01/2026, kèm Nghị định 356/2025/NĐ-CP. Các nguồn tra được chưa thống nhất về thời hạn thông báo khi lộ dữ liệu và quy định riêng cho trẻ em, nên phần này cần luật sư đọc văn bản gốc.

## 5. Trước khi phát hành

- [ ] Giấy phép cung cấp dịch vụ và quyết định phát hành trò chơi điện tử G1
- [ ] Tra cứu và đăng ký nhãn hiệu
- [ ] Đủ quyền với toàn bộ ảnh (xem `COMMERCIAL_READINESS.md`)
- [ ] Hồ sơ thuế, hợp đồng cổng thanh toán
- [ ] Chủ dự án phê duyệt bằng văn bản
