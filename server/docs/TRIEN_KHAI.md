# Triển khai, sao lưu, giám sát

Tài liệu cho lúc chủ dự án quyết định đưa lên mạng. Chưa có dịch vụ nào được đăng ký.

## Triển khai

1. Thuê một máy chủ Linux, cài Node.js 22 bản mới nhất. Tạo người dùng riêng, không chạy bằng `root`.
2. Tải mã nguồn về, làm theo phần Chạy lần đầu trong `server/README.md`.
3. Trong `.env`: `NODE_ENV=production`, `ORIGIN=https://<tên miền>`, `TRUST_PROXY=1`. Giữ `HOST=127.0.0.1`. Chạy `chmod 600 .env`.
4. Đặt Caddy hoặc nginx phía trước để có HTTPS, chuyển tiếp về cổng 8787 và **ghi đè** tiêu đề `X-Forwarded-For` bằng IP thật.
5. Nên chặn `/admin` ở proxy, chỉ cho IP văn phòng hoặc VPN.
6. Chạy bằng systemd với `Restart=always`.

## Sao lưu

- `npm run sao-luu` chạy được khi máy chủ đang hoạt động. Mặc định giữ 14 bản trong `server/backup`.
- Đặt lịch hằng ngày bằng cron, rồi chép bản sao sang máy khác. Bản sao chứa email người chơi, phải mã hóa khi gửi đi.
- Cất `ADMIN_ENC_KEY` và `HASH_PEPPER` riêng.

## Khôi phục

1. Tắt máy chủ.
2. `npm run khoi-phuc -- backup/<tệp>.db --dong-y`
3. Lệnh kiểm mã băm, giữ lại dữ liệu cũ dưới tên khác, rồi báo tình trạng sổ cái và nhật ký.
4. Bật máy chủ. Nên diễn tập mỗi tháng một lần trên máy khác.

## Giám sát

- `GET /healthz` trả `{"ok":true}` khi máy chủ và cơ sở dữ liệu còn chạy. Cho công cụ theo dõi gọi mỗi phút.
- `npm run kiem-nhat-ky` mỗi ngày: mã thoát khác 0 là sổ cái lệch hoặc nhật ký bị sửa. Lưu giá trị `last` ở nơi khác để phát hiện cả việc cắt bỏ phần cuối nhật ký.
- Nhật ký truy cập in ra màn hình dạng JSON, không chứa email, mật khẩu hay mã phiên.

## Nền tảng khác

| Nền tảng | Hướng | Còn thiếu |
|---|---|---|
| Web | Máy chủ này phục vụ luôn thư mục `game` | Nối game với API |
| Android, iOS | Bọc bằng Capacitor (MIT). Đăng nhập gửi `app: true` để nhận mã phiên, cất trong Keystore hoặc Keychain | Mua vật phẩm số trong ứng dụng thường phải dùng thanh toán của kho ứng dụng; cần tài khoản nhà phát triển có phí |
| PC | Bọc bằng Tauri hoặc Electron (đều cho phép thương mại) | Ký số tệp cài đặt |
