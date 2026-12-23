# Hướng dẫn quản trị

Mở `/admin/`, nhập email và mật khẩu, bấm **Tiếp tục**, nhập mã 6 số, bấm **Vào trang quản trị**. Phiên kéo dài 8 giờ.

## Vai trò

| Việc | Chủ dự án | Quản trị viên | Game Master | Hỗ trợ | Chỉ xem |
|---|---|---|---|---|---|
| Xem người chơi | Có | Có | Có | Có | Có |
| Xem email đầy đủ | Có | Có | Che | Có | Che |
| Khóa, mở khóa | Có | Có | Có | | |
| Buộc đăng xuất | Có | Có | | Có | |
| Điều chỉnh ví | Có | Có | Có hạn mức | | |
| Tặng, thu hồi đồ | Có | Có | Tới Huyền Thoại | | |
| Xem đơn hàng | Có | Có | | Có | Có |
| Hoàn đơn, sửa sản phẩm | Có | Có | | | |
| Xem nhật ký | Có | Có | | | Có |
| Quản lý nhân sự | Có | | | | |

Hạn mức Game Master mỗi lần: 1.000.000 vàng, 200 hồng ngọc, 500 đá, 100 tinh hoa. Sửa ở `GM_MAX` trong `src/admin.js`.

## Việc thường gặp

- **Khóa người chơi:** menu trái, **Người chơi**, gõ tên, bấm **Tìm**, bấm vào tên, bấm **Khóa tài khoản** (chữ đỏ), ghi lý do, bấm **Khóa tài khoản**.
- **Bù vàng:** ở trang người chơi, bấm **Điều chỉnh ví**, chọn loại tiền, nhập số (thêm dấu trừ để trừ), ghi lý do, bấm **Áp dụng**.
- **Hoàn đơn thử:** menu trái, **Đơn hàng**, bấm **Hoàn đơn** ở cuối dòng.
- **Thêm nhân sự:** menu trái, **Nhân sự**, bấm **Thêm nhân sự** ở đầu trang. Gửi mật khẩu qua kênh riêng, không gửi chung với email đăng nhập.
- **Nhân viên nghỉ việc:** **Nhân sự**, bấm **Sửa**, đổi Trạng thái thành **Đã tắt**. Phiên của họ mất ngay.
- **Nhân viên mất điện thoại:** **Nhân sự**, bấm **Đặt lại mã**.
- **Chủ dự án mất điện thoại:** chạy `npm run tao-chu -- --dat-lai-ma` trên máy chủ.

Lệnh nào cũng cần lý do và được ghi nhật ký. Không ai xóa được nhật ký từ trang này, kể cả chủ dự án.
