# Quản lý công việc bằng GitHub Copilot

Mô hình dùng GitHub Issues làm sổ công việc. Agent phân tích và đề xuất. Trưởng nhóm duyệt, cập nhật Assignees, nhãn và trạng thái trên GitHub.

## Bắt đầu

1. Đưa các tệp của nhánh này vào nhánh mặc định sau khi xem xét. Bật Issues và dùng tài khoản có quyền sử dụng GitHub Copilot với custom agents.
2. Trong Issues → New issue, chọn Công việc. Điền hạn nếu có, liên kết việc phải làm trước bằng số issue và chọn Assignees.
3. Trong môi trường Copilot hỗ trợ custom agents và GitHub MCP, chọn quan-ly-cong-viec. Kiểm tra các công cụ list_issues, issue_read và search_issues có sẵn. Nếu dùng IDE, mở kho trên nhánh có tệp agent và kết nối GitHub MCP.
4. Nhập “Lập kế hoạch hôm nay cho nhóm. Nêu rõ việc nào cần tôi quyết định.” Xem lại đề xuất trước khi tự cập nhật Issues.

Agent chỉ chạy theo yêu cầu. Không có lịch chạy nền hoặc thông báo tự động. Dùng dữ liệu được phép chia sẻ với Copilot.

## Thử ngay với dữ liệu giả lập

Dán đoạn sau vào agent để thử mà không cần tạo issue.

> Chỉ dùng dữ liệu mẫu sau. Hôm nay là 14/12/2026. An phụ trách cả ba việc. #1 viết hướng dẫn, hạn 20/12. #2 sửa lỗi thanh toán nghiêm trọng, hạn 14/12, phải chờ #3. #3 khôi phục môi trường thử nghiệm, chưa có hạn. Lập kế hoạch với giới hạn một việc mỗi người.

Kết quả mong đợi là An làm #3 trước để gỡ chặn #2. Báo động #2 có nguy cơ trễ hạn, kiểm tra lại ngay sau khi #3 hoàn tất. Để #1 sau.

## Giao việc sau cuộc họp điều hành

> Lan chủ trì đối chiếu công nợ, Minh phụ trách bán hàng phối hợp. Trước 16 giờ thứ Sáu tuần này, tôi cần danh sách khoản quá hạn kèm số tiền, người theo dõi và ngày thu dự kiến. Báo tiến độ lúc 10 giờ thứ Năm. Soạn phiếu giao việc và tin nhắn để tôi duyệt.

Mỗi lần cập nhật, người chủ trì ghi vào bình luận kết quả đã làm, bằng chứng, vướng mắc, ngày dự kiến xong và quyết định cần hỗ trợ. Chỉ đưa dữ liệu nội bộ vào kho có quyền truy cập phù hợp.

> Tổng hợp những việc cần tôi quyết định hôm nay. Với từng việc, nêu người chủ trì, hậu quả nếu trì hoãn và phương án đề xuất.
