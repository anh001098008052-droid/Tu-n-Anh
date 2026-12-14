# Quản lý công việc bằng GitHub Copilot

Mô hình dùng GitHub Issues làm sổ công việc. Agent phân tích và đề xuất. Giám đốc giao việc trực tiếp cho các đội trưởng. Đội trưởng chủ trì xác nhận, tổ chức thực hiện và báo cáo trực tiếp cho Giám đốc.

## Nhân sự và báo cáo giao ban

| Nhóm | Tổng nhân sự | Đầu mối báo cáo |
|---|---:|---|
| Kiểm định công tơ | 7 | Đội trưởng Kiểm định công tơ |
| Thí nghiệm | 4 | Đội trưởng Thí nghiệm |
| Tổng | 11 | Giám đốc nhận báo cáo |

> Tổng hợp riêng cho từng đội trưởng các hồ sơ đến hạn hôm nay, nhân lực đã xác nhận theo ca, lịch thiết bị trùng và việc cần tôi quyết định. Đánh dấu dữ liệu còn thiếu.

## Mẫu giao việc giữa hai đội

> Giao đội trưởng A chủ trì hồ sơ TN01. Đội trưởng B chuyển số liệu cho A trước 11 giờ thứ Tư. A báo tiến độ lúc 15 giờ cùng ngày và trình dự thảo báo cáo trước 16 giờ thứ Năm. Báo tôi ngay nếu hai đội vướng lịch thiết bị.

A và B là ký hiệu minh họa. Báo cáo tính TN01 một lần cho A, ghi riêng mốc phối hợp của B. Việc trình dự thảo chưa phải là bàn giao kết quả.

## Bắt đầu

1. Đưa các tệp của nhánh này vào nhánh mặc định sau khi xem xét. Bật Issues và dùng tài khoản có quyền sử dụng GitHub Copilot với custom agents.
2. Trong Issues → New issue, chọn Công việc. Điền hạn nếu có, liên kết việc phải làm trước bằng số issue và chọn Assignees.
3. Trong môi trường Copilot hỗ trợ custom agents và GitHub MCP, chọn quan-ly-cong-viec. Kiểm tra các công cụ list_issues, issue_read và search_issues có sẵn. Nếu dùng IDE, mở kho trên nhánh có tệp agent và kết nối GitHub MCP.
4. Nhập “Lập kế hoạch hôm nay cho nhóm. Nêu rõ việc nào cần tôi quyết định.” Xem lại đề xuất trước khi tự cập nhật Issues.

Agent chỉ chạy theo yêu cầu. Không có lịch chạy nền hoặc thông báo tự động. Dùng dữ liệu được phép chia sẻ với Copilot.

## Giao ban Trung tâm Thí nghiệm điện

Dùng tình huống giả lập sau trong Copilot.

> Lập bảng phân công sáng 14/12/2026. Hồ sơ TN01 và TN02 cùng đăng ký thiết bị M01 từ 8 giờ đến 11 giờ ngày 15/12. TN01 phải trả ngày 16/12, TN02 ngày 18/12. TN03 đã thực hiện xong, chờ rà soát, hạn trả 15/12. Chưa có lịch khác hoặc danh sách người được phép ký. Chỉ dùng dữ liệu mẫu này.

Agent cần nêu xung đột M01 để giám đốc quyết định, đề xuất giữ lịch cho TN01 và yêu cầu xác minh khung giờ khác cho TN02. TN03 cần người rà soát và xác nhận người ký. Cả ba hồ sơ đều chưa có bằng chứng bàn giao.

## Mẫu cập nhật cuối ngày

Mã hồ sơ | Mốc đã hoàn tất và bằng chứng | Vướng mắc | Người xử lý | Lần cập nhật tiếp theo | Hạn trả | Việc cần duyệt

Chỉ dùng thông tin được phép chia sẻ trên GitHub và Copilot. Lưu hồ sơ gốc trong hệ thống được đơn vị phê duyệt. Agent chỉ hỗ trợ điều phối theo dữ liệu đã cung cấp.
