# Máy chủ Thất Tinh Truyền Kỳ

Bản nền móng: tài khoản, ví, trang bị, cường hóa, bản lưu đám mây, cửa hàng Sandbox, trang quản trị. **Không thu tiền thật.** Không cần cài thư viện ngoài, chỉ cần Node.js 22.13 trở lên.

## Chạy lần đầu

1. Mở cửa sổ dòng lệnh trong thư mục `server`.
2. `cp .env.example .env`
3. Tạo ba khóa bí mật, mỗi lần chạy một khóa: `openssl rand -hex 32`. Dán vào `ADMIN_ENC_KEY`, `SANDBOX_SECRET`, `HASH_PEPPER` trong `.env`. Ba khóa phải khác nhau.
4. `npm run tao-chu`, nhập email, tên, mật khẩu của chủ dự án. Chỉ tạo được một lần.
5. `npm start`
6. Mở `http://localhost:8787/admin/`, đăng nhập. Lần đầu trang hiện một khóa: mở Google Authenticator, bấm dấu cộng, chọn **Nhập khóa thiết lập**, dán khóa, rồi gõ mã 6 số.

Game mở ở `http://localhost:8787/`. Bản game hiện **chưa nối** vào máy chủ, vẫn lưu trong trình duyệt như cũ.

Mất `ADMIN_ENC_KEY` thì mọi nhân sự phải gắn lại mã. Mất `HASH_PEPPER` thì mọi mật khẩu hỏng. Cất hai khóa này ở nơi khác với bản sao lưu.

## Cấu trúc

| Tệp | Việc |
|---|---|
| `db/001_khoi_tao.sql` | Lược đồ cơ sở dữ liệu, 15 bảng, có ràng buộc và trigger |
| `src/server.js` | Đường dẫn API, giới hạn tần suất, tiêu đề bảo mật |
| `src/auth.js` | Tài khoản người chơi, xuất và xóa dữ liệu cá nhân |
| `src/economy.js` | Ví, sổ cái, vật phẩm, cường hóa, bản lưu |
| `src/shop.js` | Sản phẩm, đơn hàng, webhook Sandbox |
| `src/admin.js` | Vai trò, đăng nhập hai bước, nhật ký, lệnh quản trị |
| `src/gamecfg.js` | Đọc bảng tỉ lệ từ `game/js/enhcfg.js` để hai bên luôn khớp |
| `public/admin/` | Giao diện quản trị |
| `docs/` | Hướng dẫn quản trị, triển khai, sao lưu, bản nháp pháp lý |

## Nguyên tắc

- Máy người chơi chỉ gửi yêu cầu. Giá, tỉ lệ, kết quả quay số do máy chủ quyết.
- Mọi thay đổi ví đi qua sổ cái chỉ ghi thêm. Số dư âm bị cơ sở dữ liệu từ chối.
- Yêu cầu trả tiền và cường hóa có mã chống lặp, mất mạng gửi lại không bị trừ hai lần.
- Bản lưu do máy người chơi gửi lên chỉ để tiếp tục chơi, **không bao giờ** được dùng để cộng tiền hay cấp đồ.

## Kiểm thử

`npm test`: 19 bài, gồm bản lưu và xung đột giữa hai máy, ma trận quyền của 5 vai trò, chống gửi lặp, chữ ký thanh toán, sửa trộm nhật ký, sao lưu và khôi phục.

## Chưa có

- Đã có lớp đồng bộ `game/js/cloud.js`, chưa có màn hình đăng nhập nên người chơi chưa dùng được. Phần thưởng đánh quái chưa được máy chủ kiểm chứng, nên hiện chỉ quản trị viên mới cộng được tiền và đồ trên máy chủ.
- Chưa gửi email xác minh hay quên mật khẩu (cần dịch vụ gửi thư).
- Chưa xác minh tuổi, giới hạn giờ chơi.
- Cơ sở dữ liệu là SQLite có sẵn trong Node (Node còn ghi là tính năng thử nghiệm), chạy một máy. Hợp cho thử nghiệm kín. Đông người chơi thì chuyển PostgreSQL.
- Chưa có bên thứ ba kiểm tra bảo mật.
