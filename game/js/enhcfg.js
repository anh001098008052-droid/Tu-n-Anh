/* BẢNG CẤU HÌNH CƯỜNG HÓA. Chỉ có số liệu: sửa ở đây là đổi cân bằng, không cần động vào mã.
   Cường hóa gắn với Ô TRANG BỊ: đổi món khác vào ô, cấp vẫn giữ nguyên. */
const ENH = {
  max: 30,
  /* mỗi dòng: tỉ lệ thành công %, vàng, đá, tinh hoa, điểm bảo hiểm mỗi lần hỏng (đủ 100 điểm thì lần sau chắc chắn thành công) */
  row: [
    [100, 120, 1, 0, 100], [100, 240, 2, 0, 100], [100, 420, 3, 0, 100], [90, 800, 4, 0, 50], [80, 1400, 6, 0, 40],
    [70, 2600, 7, 0, 34], [60, 4600, 8, 0, 30], [52, 8000, 10, 0, 26], [45, 14000, 11, 0, 24], [40, 22000, 12, 0, 22],
    [35, 36000, 14, 1, 20], [31, 56000, 16, 1, 18], [28, 88000, 18, 1, 16], [25, 130000, 20, 2, 15], [22, 200000, 22, 2, 14],
    [20, 300000, 25, 3, 13], [18, 440000, 28, 3, 12], [16, 640000, 31, 4, 11], [14.5, 920000, 34, 4, 10], [13, 1300000, 38, 5, 9.5],
    [12, 1800000, 42, 6, 9], [11, 2500000, 46, 7, 8.5], [10, 3400000, 50, 8, 8], [9, 4600000, 55, 9, 7.5], [8, 6200000, 60, 10, 7],
    [7, 8200000, 66, 12, 6.5], [6, 11000000, 72, 14, 6], [5, 14500000, 80, 16, 5.5], [4, 19000000, 90, 18, 5], [3, 25000000, 100, 22, 4.5],
  ],
  /* chỉ số cộng thêm mỗi cấp (% chỉ số gốc của món đồ). Mười cấp đầu giữ đúng 14% như hệ cũ để không ai yếu đi */
  gain: [14, 14, 14, 14, 14, 14, 14, 14, 14, 14, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 8, 8, 8, 8, 8, 9, 9, 10, 10, 12],
  critGain: 8, critCap: 10,
  /* 12 nấc hình ảnh. a, b: hai màu năng lượng. m: kiểu chất liệu trong shader. bl: hình dáng lưỡi */
  st: [
    { lv: 0, n: 'Nguyên Bản', d: 'Hình dáng gốc của vũ khí.', a: '#dfe8f5', b: '#9fb2cc', m: 0, bl: 0 },
    { lv: 4, n: 'Lục Quang', d: 'Viền sáng xanh lục chạy theo lưỡi.', a: '#6dffa0', b: '#1fbf7a', m: 1, bl: 0 },
    { lv: 7, n: 'Lam Linh', d: 'Hạt linh khí xanh lam, vệt chém dài.', a: '#7fd8ff', b: '#2a7dff', m: 2, bl: 1 },
    { lv: 10, n: 'Tử Lôi', d: 'Tia điện tím, cổ tự hiện trên lưỡi.', a: '#d3a0ff', b: '#7a35f0', m: 3, bl: 1 },
    { lv: 13, n: 'Kim Quang', d: 'Ánh kim, vòng phép nhỏ dưới chân.', a: '#ffe48a', b: '#f0941e', m: 4, bl: 2 },
    { lv: 16, n: 'Hỏa Diệm', d: 'Lưỡi rực lửa, để lại tàn ảnh khi lướt.', a: '#ffb347', b: '#ff3d1a', m: 5, bl: 2 },
    { lv: 19, n: 'Xích Lôi', d: 'Sấm đỏ, đòn đánh tạo sóng xung kích.', a: '#ff8a8a', b: '#e0102f', m: 6, bl: 3 },
    { lv: 21, n: 'Lam Kim', d: 'Tinh thể bay quanh, ánh lam viền vàng.', a: '#8fe6ff', b: '#ffcf4a', m: 7, bl: 3 },
    { lv: 24, n: 'Thiên Long', d: 'Tuyệt kỹ gọi hồn rồng lao tới.', a: '#8dffe0', b: '#13a89a', m: 8, bl: 4 },
    { lv: 26, n: 'Hắc Kim', d: 'Không gian méo quanh lưỡi, mảnh vỡ lơ lửng.', a: '#ffd36a', b: '#2b1846', m: 9, bl: 4 },
    { lv: 28, n: 'Thiên Hà', d: 'Dải ngân hà trôi trong lưỡi, sao bay theo quỹ đạo.', a: '#a9b4ff', b: '#ff7ad8', m: 10, bl: 5 },
    { lv: 30, n: 'Vĩnh Hằng', d: 'Rồng hộ thể, vòng phép nhiều tầng, động tác vào trận riêng.', a: '#fff3c4', b: '#ff9ad0', m: 11, bl: 5 },
  ],
  /* phân giải: [đá, tinh hoa] theo phẩm chất; đá còn cộng thêm nửa bậc đồ */
  salv: [[1, 0], [2, 0], [4, 1], [7, 3], [12, 8], [20, 20], [35, 45], [60, 100], [100, 220], [180, 500]],
  /* dung hợp 3 món cùng ô, cùng phẩm chất: tinh hoa cần thêm */
  fuse: [0, 0, 2, 6, 16, 40, 90, 200, 420],
  reroll: [0, 1, 2, 4, 7, 11, 16, 22, 30, 40],
  /* tỉ lệ rơi phẩm chất (cộng dồn từ hiếm nhất), nhân với độ khó của quái */
  drop: [[7, .00004], [6, .00025], [5, .0012], [4, .005], [3, .02], [2, .12], [1, .4]],
};
/* 10 phẩm chất: tên, màu chính, hệ số chỉ số, màu phụ. Bốn bậc đầu giữ nguyên hệ số cũ */
const RARE = [
  ['Thường', '#c9d2e3', 1, '#7f8ba3'], ['Tinh Thông', '#7ddc6a', 1.12, '#2f8f4a'], ['Hiếm', '#5fb8ff', 1.28, '#2563d8'], ['Sử Thi', '#c08bff', 1.5, '#6a2be0'], ['Huyền Thoại', '#ffb52e', 1.75, '#d9610f'],
  ['Thần Thoại', '#ff5a6e', 2.05, '#a80f3c'], ['Cổ Đại', '#4fe3b8', 2.4, '#b98a3a'], ['Thiên Giới', '#a6ecff', 2.8, '#fff2c0'], ['Hỗn Mang', '#f25cff', 3.25, '#2a0f4a'], ['Vĩnh Hằng', '#fff0b0', 3.8, '#ff9ad0'],
];
/* 16 ô: tên, chỉ số hiện ra, chỉ số cộng vào, hệ số gốc, tên bậc cứng hay mềm */
const SLOTS = {
  vk: ['Kiếm', 'Sát thương', 'dmg', t => 2.6 * 2.2 ** t, 1], vk2: ['Khiên', 'Giáp', 'def', t => .8 * 2.1 ** t, 1], mu: ['Mũ', 'HP', 'hp', t => 18 * 2.1 ** t],
  ao: ['Áo', 'Giáp', 'def', t => 1.7 * 2.1 ** t], quan: ['Quần', 'HP', 'hp', t => 60 * 2.1 ** t], gang: ['Găng', 'Sát thương', 'dmg', t => 6 * 2.2 ** t], giay: ['Giày', 'KI', 'ki', t => 40 * 2.05 ** t],
  nhan1: ['Nhẫn Nhật', 'Sát thương', 'dmg', t => .7 * 2.2 ** t, 1], nhan2: ['Nhẫn Nguyệt', 'Chí mạng %', 'crit', t => .8 + t * .3, 1], day: ['Dây Chuyền', 'KI', 'ki', t => 14 * 2.05 ** t, 1], khuyen: ['Khuyên Tai', 'KI', 'ki', t => 9 * 2.05 ** t, 1],
  bua: ['Bùa', 'Chí mạng %', 'crit', t => 3 + t * 1.2, 1], choang: ['Áo Choàng', 'HP', 'hp', t => 16 * 2.1 ** t], canh: ['Cánh', 'HP', 'hp', t => 20 * 2.1 ** t, 1], pbao: ['Hồ Lô', 'Sát thương', 'dmg', t => .8 * 2.2 ** t, 1], tkhi: ['Thần Ấn', 'Sát thương', 'dmg', t => 1.1 * 2.2 ** t, 1],
};
/* năm món cốt lõi: đủ bộ cùng bậc được +10% như trước */
const CORE = ['ao', 'quan', 'gang', 'giay', 'bua'];
/* món cốt lõi và kiếm rơi nhiều hơn phụ kiện */
const SLOT_W = { vk: 12, ao: 12, quan: 12, gang: 12, giay: 12, bua: 10, vk2: 4, mu: 4, nhan1: 3, nhan2: 3, day: 3, khuyen: 3, choang: 3, canh: 2, pbao: 3, tkhi: 2 };
const TIER_H = ['Gỗ Mộc', 'Xương Thú', 'Pha Lê', 'Đồng Cát', 'Thép Xanh', 'Hợp Kim', 'Tuyết Ngân', 'Băng Hồn', 'Hàn Ngọc', 'Tử Tinh', 'Tinh Vân', 'Thất Tinh'];
