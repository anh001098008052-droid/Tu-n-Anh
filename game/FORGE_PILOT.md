# Nhịp lửa thứ bảy | Bản thử 01
Ngày 23/12/2026 · Chỉ thử nội bộ. Nguyễn Tuấn Anh duyệt trước khi phát hành.

## Kịch bản đề xuất cho xich3
Mục tiêu 5 phút tính từ lúc vào Lò Rèn Cổ bằng hồ sơ thử đã mở vùng. Không sửa điều kiện mở vùng của người chơi mới.

- 0:00–0:40. Bác Đe gõ sáu tiếng, giơ búa ở nhịp cuối. Sáu rãnh sáng, rãnh thứ bảy tắt. Bác Đe nói “Cháu nghe thấy gì sau tiếng thứ sáu?” Người chơi chọn “Im lặng” hoặc “Một tiếng vọng dưới chân”. Bác đáp “Gõ xuống đất thử xem. Lò này biết trả lời.” Cả hai nhận nhiệm vụ.
- 0:40–1:40. Chạm dấu búa gần cửa lò và mạt đồng cạnh đe theo thứ tự bất kỳ. Mỗi dấu phát một đoạn nhịp kèm chớp sáng dịu và phụ đề. Mạt đồng kéo thành đường hướng về ngực golem. Gợi ý sau 20 giây đứng yên. Không cần bật tiếng.
- 1:40–3:30. Đủ hai dấu mới cho nhận chiến thắng từ golem tại xich3. Boss giơ tay sáu nhịp, hiện vùng nguy hiểm rồi đập xuống ở nhịp trống. Né và đánh vào khe sáng sau cú đập. Khi thắng, nhận một chốt đồng. Bác Đe nói “Nó giữ nhịp cho lò từ ngày ta bỏ đi.” Golem quỳ và tắt lửa. Nếu thua giữ dấu vết, cho đấu lại. Nếu boss đang hồi sinh cho thử lại ở bản sao nội bộ.
- 3:30–4:30. Đặt chốt vào đe rồi chạm khi vòng sáng khép ở nhịp bảy. Trượt thì lặp miễn phí, sau hai lần cho tùy chọn tự căn nhịp. Khi thành công golem mở mắt và gõ đáp. “Lần này, để nó gõ cùng cháu.”
- 4:30–5:00. Mở ngoại hình giáp tay Đồng Vọng. Cho thử đòn và đổi lại ngoại hình cũ. Không tăng chỉ số. Lần về sau thử hoàn thành không trúng cú đập để mở màu đồng hun.

## Hợp đồng lưu và ca kiểm thử chưa chạy
Thêm trường riêng forgeBeatV1, mặc định chưa nhận với save cũ. Lưu trạng thái nhận, bit dấu 1 và 2, cờ có chốt, hoàn tất và lựa chọn màu. Định danh phần thưởng duy nhất dong_vong. Ghi hoàn tất và mở khóa trong cùng lần lưu. Không tiêu chốt nếu lưu lỗi. Chỉ lưu tiến trình bền vững, khởi động lại nhịp khi tải.
1. Nạp save cũ, đối chiếu tiền, đồ, nhiệm vụ chính. Xuất và nhập mã save trên hồ sơ thứ hai.
2. Lấy mỗi dấu trước, lặp dấu rồi tải lại. Một dấu không mở boss nhiệm vụ. Thử rời vùng và trở lại.
3. Thua rồi thắng, tải lại khi đã có chốt. Golem ở vùng khác không cấp chốt.
4. Nhấn liên tục khi hoàn tất, tải lại, xác nhận chỉ một giáp, sát thương và phòng thủ không đổi.
5. Thử bộ nhớ đầy, xoay ngang giữa hội thoại, chạy qua cổng rồi quay lại. Không mất save hay kẹt điều khiển.

## Ghi nhận kỹ thuật và bàn giao Claude Code
So với 651e1e9 có 2 commit tới 0da4ae5. README mô tả IK và sáu đòn cho Nhân, Mộc và Hỏa còn khung cũ. Giữ bộ xương hiện tại để tránh thay đổi hai biến cùng lúc. Chưa có trao đổi trực tiếp với Claude. Nhánh này chỉ sửa game/index.html. Giữ nguyên nút và sự kiện cũ, thu menu vào ⊞, giữ bản đồ ngang vì đường đi cuộn ngang. Chưa sửa chiến đấu hay lưu.

Chromium headless 131, Playwright has_touch, HTML/CSS từ repo với chữ mẫu, sáu nút giả lập, không nạp JS game hoặc webfont. Đáy thấp nhất của nhóm me, nav, track, mapb tính bằng px CSS từ mép trên khi đóng menu.

| Khung | Trước | Sau |
|---|---:|---:|
|390×844|253|146|
|844×390|176|146|
|320×568|253|146|

Vòng 1 tại 320 px, me tới x250 còn mapb bắt đầu x206. Giảm tỷ lệ me dưới 371 px, vòng 2 tới x193. Cả ba ca chạm mở menu, chạm nút cuối, kiểm tra sự kiện và tự đóng đều qua. Chưa khẳng định game đầy đủ hoạt động.

Tiếp theo chạy game/index.html qua localhost trên nhánh này. Kiểm tra đủ sáu nút thật, nhãn dài, vùng an toàn iOS, boss, buff, joystick, đổi chiều khi đang mở menu. Quay Nhân đứng 5 giây, chạy đổi hướng sau nước rút 1,1 giây, đánh chuỗi tay không và kiếm. So độ trượt chân với Mộc và Hỏa. Ghi thời gian khung hình p95 trên thiết bị thật. Chỉ sau đó tích hợp nhiệm vụ vào bộ xử lý lưu và chiến đấu hiện hành.

## Trước thử thương mại
Theo game/README.md cần truy nguồn hai ảnh làm 10 phông, một phần quái, Già Làng, Bác Đe và icon. Lưu bản gốc và bằng chứng quyền thương mại hoặc thay mới. Kiểm tra riêng ảnh Canva của ba tộc, NPC, quái và hai phông, nguồn thiết kế tools/hero, giấy phép model xử lý ảnh, thông báo MIT Three.js, font Baloo 2 và Bungee, file nhạc gốc. Chưa xác nhận quyền.

Thử kín với người đồng ý. Cho xem +10 ngọc đồng, +20 tia lửa, +30 long văn theo thứ tự đảo giữa người chơi. Cùng chỉ số. Hỏi chọn miễn phí rồi hỏi có muốn mua ở giá giả định 49.000đ, có lựa chọn không mua. Không thu tiền. Đếm số chọn mua trên số xem đủ ba mẫu. Đo quay lại bằng mã thử ẩn danh, người chơi lại sau 24–48 giờ và 168–192 giờ chia số người bắt đầu đủ thời gian theo dõi tương ứng. Ghi tỷ lệ hoàn tất trong 5 phút và điểm bỏ cuộc. Chưa thu dữ liệu. Ý định mua không phải doanh thu.