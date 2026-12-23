# Mức sẵn sàng thương mại

Đánh giá ngày 23/12/2026. **Kết luận: chưa đủ điều kiện phát hành thương mại.** Ba việc chặn: quyền với 108 ảnh, game chưa nối vào máy chủ, chưa có hồ sơ pháp lý.

## 1. Bảng trạng thái

| Hạng mục | Trạng thái | Còn thiếu |
|---|---|---|
| Mã nguồn trong GitHub của chủ dự án | Đạt | |
| Không có khóa API, mật khẩu trong mã | Đạt từ bản này | Mật khẩu bảng thử cũ từng nằm trong commit `5fdc877`, đã vô hiệu; không dùng lại ở nơi khác |
| Kho mã GitHub | **Đang công khai** | Chuyển sang riêng tư nếu định thương mại, vì ảnh gốc và mã nguồn ai cũng tải được |
| Chạy không cần Claude | Đạt | |
| Tệp gốc nhân vật và script dựng | Đạt | |
| Quyền với hình ảnh | **Chặn** | Thay hoặc chứng minh quyền cho 108 ảnh; xác nhận 20 mục |
| Tên game, nhãn hiệu | Chưa làm | Tra cứu nhãn hiệu "Thất Tinh Truyền Kỳ" |
| Máy chủ, tài khoản, cơ sở dữ liệu | Bản nền móng ở `server/`, 17 bài kiểm thử đạt | **Chặn:** game chưa gọi API, phần thưởng đánh quái chưa được kiểm chứng, chưa có kiểm tra bảo mật độc lập |
| Trang quản trị, 5 vai trò, xác thực hai bước, nhật ký | Đã có ở `server/public/admin` | Chưa chạy trên máy chủ thật |
| Cửa hàng, thanh toán | Sandbox: 7 sản phẩm ngoại hình, chỉ có dữ liệu | Chưa có hình ảnh sản phẩm, chưa hiện trong game. Thanh toán thật bị khóa trong mã và trong cơ sở dữ liệu |
| Chính sách bảo mật, điều khoản, phân loại tuổi | Có bản nháp `server/docs/PHAP_LY_BAN_NHAP.md` | Luật sư duyệt; chưa có xác minh tuổi và giới hạn giờ chơi |
| Android, iOS, PC | Chưa có | Bản Web chạy được trên trình duyệt di động |
| Đo FPS trên máy thật | Chưa có | Cần ít nhất một máy Android tầm trung, một iPhone, một PC |

## 2. Rủi ro giống sản phẩm khác

Tên, hình và cốt truyện trong game là tên riêng. Tuy vậy, cụm yếu tố "gom bảy viên ngọc, gọi rồng, xin điều ước", ba tộc ở ba hành tinh, đệ tử và hợp thể **gần với bộ truyện Dragon Ball và các game online lấy cảm hứng từ nó**. Luật chơi thường không được bảo hộ, nhưng tổ hợp quá giống dễ gây tranh chấp và dễ bị kho ứng dụng từ chối.

Đề xuất đổi trước khi thương mại:

| Hiện tại | Hướng thay |
|---|---|
| Gom 7 viên ngọc để gọi rồng ước | Thắp 7 ngôi sao của chòm Thất Tinh, mở Thiên Môn để chọn phúc lành |
| Hợp thể với đệ tử | Cộng hưởng tinh hồn |
| Biến hình tóc đổi màu | Thức tỉnh giáp sao: giáp, cánh, long hồn |

## 3. Rủi ro kỹ thuật khi bán vật phẩm

Vàng, hồng ngọc, trang bị và cấp cường hóa đang tính trên máy người chơi, lưu trong LocalStorage. Ai mở công cụ lập trình của trình duyệt cũng sửa được. Tỉ lệ cường hóa cũng quay số ở máy người chơi. Vì vậy chưa được bán bất cứ thứ gì bằng tiền thật.

## 4. Kiến trúc đích

```
Game Client (Web, sau này bọc Android, iOS, PC)
      │ HTTPS, WebSocket
Cổng API ── Authentication (tài khoản, phiên, đa yếu tố cho quản trị viên)
      ├── Game Server       tiến trình, phần thưởng, chống gian lận
      ├── Inventory         tiền tệ, vật phẩm, sổ cái chỉ ghi thêm
      ├── Equipment         trang bị, cường hóa, quay số ở máy chủ
      ├── Payment           Sandbox, xác nhận qua webhook có chữ ký
      └── Admin Dashboard   5 vai trò, nhật ký thao tác không xóa được
Cơ sở dữ liệu (SQLite lúc thử, PostgreSQL khi đông) ── sao lưu hằng ngày, thử khôi phục hằng tháng ── giám sát, cảnh báo
```

Nên bắt đầu bằng **một** máy chủ chia mô-đun như trên, chưa tách thành nhiều dịch vụ. Tách sớm làm tăng chi phí vận hành khi chưa có người chơi.

## 5. Thứ tự làm

1. **Quyền tài nguyên:** chủ dự án bổ sung bằng chứng ở mục 6; ảnh nào không có thì vẽ mới. Thứ tự thay: icon (28), quái (17), cảnh (48), mặt đất và cảnh vật (15).
2. **Máy chủ lõi:** tài khoản, lưu trên máy chủ, kho đồ, cường hóa. Chuyển bản lưu cũ lên máy chủ mà không xóa bản trong máy.
3. **Trang quản trị:** vai trò, đa yếu tố, nhật ký.
4. **Cửa hàng Sandbox:** ưu tiên ngoại hình, hiện rõ tỉ lệ nếu có vật phẩm ngẫu nhiên.
5. **Đóng gói, tài liệu vận hành, sao lưu.**
6. **Pháp lý và phát hành:** chỉ làm khi chủ dự án duyệt bằng văn bản.

## 6. Việc chỉ chủ dự án làm được

1. Cho biết hai ảnh mẫu ngày 22/12 và tranh nhân vật ngày 23/12 lấy từ đâu. Nếu tạo bằng AI: tên công cụ, tài khoản, câu lệnh, ngày tạo. Nếu thuê vẽ: hợp đồng chuyển quyền.
2. Vào Canva, mở lịch sử tạo ảnh, chụp màn hình các ảnh trong game kèm ngày, và lưu bản PDF điều khoản AI đang áp dụng.
3. Hỏi luật sư hoặc đơn vị tư vấn về giấy phép phát hành trò chơi điện tử trên mạng tại Việt Nam, nhãn hiệu, thuế và bảo vệ dữ liệu cá nhân.
4. Duyệt nhà cung cấp máy chủ và thanh toán. Chưa có dịch vụ mất phí nào được đăng ký.
