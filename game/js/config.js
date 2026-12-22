/* ================= CẤU HÌNH CỦA CHỦ GAME =================
   Đây là tệp duy nhất bạn cần sửa để đổi luật cho MỌI người chơi.
   Cách nhanh nhất: vào game, Cài đặt, Quản trị, chỉnh xong bấm "Xuất cấu hình",
   rồi dán đè toàn bộ nội dung vào tệp này. */
const CFG = {
  ten: 'Thất Tinh Truyền Kỳ',   // tên game trên màn hình đầu
  chu: '',                      // tên chủ game, hiện dưới tên game. Để trống thì ẩn
  thongBao: '',                 // thông báo gửi tới người chơi khi vào game. Để trống thì ẩn
  exp: 1,                       // nhân sức mạnh và tiềm năng nhận được
  gold: 1,                      // nhân vàng rơi
  drop: 1,                      // nhân tỉ lệ rơi đồ, đá, ngọc
  mobHp: 1,                     // nhân máu quái và boss
  mobDmg: 1,                    // nhân sát thương quái và boss
  admin: '30eedaabb2957c15',           // mã khóa của mật khẩu quản trị, đổi ngay trong game
};
