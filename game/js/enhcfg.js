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
/* ĐỒ THẦN: 4 bộ, mỗi bộ đủ 16 món cho 16 ô. mul: nhân chỉ số gốc; tinh, da: giá Thăng Thần một món Thần Thoại; boss, lord: tỉ lệ rơi.
   Màu: a sáng, b đậm, m kim loại, p tấm giáp, n vải chính, s khăn đai, i áo trong, q quần, g giày, k màu tay. pc: chỉ số cộng khi đủ GODM món. */
const GODC = { mul: 1.3, tinh: 30, da: 60, boss: .08, lord: .2, cd: 4 };
const GODS = {
  duong: { n: 'Thái Dương', a: '#ffc23a', b: '#ff5a1e', m: '#ffe9ae', p: '#f2b233', n1: '#f3ead6', s: '#d8362a', i: '#fff6e0', q: '#7a1d2b', g: '#efe2c6', k: '#7a2a22', bl: 5, bt: 11,
    it: { vk: 'Nhật Luân', mu: 'Miện Thái Dương', ao: 'Giáp Kim Ô', quan: 'Quần Xích Vân', gang: 'Găng Liệt Nhật', giay: 'Hài Truy Nhật', canh: 'Cánh Kim Ô', tkhi: 'Ấn Thái Dương',
      vk2: 'Thuẫn Kim Ô', nhan1: 'Nhẫn Xích Nhật', nhan2: 'Nhẫn Hoàng Hôn', day: 'Liên Nhật Quang', khuyen: 'Khuyên Hỏa Vũ', bua: 'Phù Thiêu Dương', choang: 'Choàng Xích Hà', pbao: 'Hồ Lô Chân Hỏa' },
    pc: [{ dmg: 10 }, { dmg: 10, hp: 8 }, { dmg: 15, hp: 12, ki: 12 }, { dmg: 12, crit: 4 }, { dmg: 20, hp: 15, ki: 15 }], sk: ['Nhật Bạo', 'Đánh trúng làm mặt trời nổ tung, gây 260% sát thương quanh mục tiêu.'] },
  bang: { n: 'Huyền Băng', a: '#8fe9ff', b: '#3a8dff', m: '#f0f7ff', p: '#8cc8f0', n1: '#d3e6f6', s: '#5fc4f5', i: '#ffffff', q: '#3f62a6', g: '#c4ddf2', k: '#3a5f9a', bl: 7, bt: 7,
    it: { vk: 'Hàn Nguyệt', mu: 'Miện Tuyết Nguyệt', ao: 'Giáp Huyền Băng', quan: 'Quần Băng Vân', gang: 'Găng Sương Hoa', giay: 'Hài Đạp Tuyết', canh: 'Cánh Bạch Hạc', tkhi: 'Ấn Huyền Băng',
      vk2: 'Thuẫn Huyền Kính', nhan1: 'Nhẫn Hàn Tinh', nhan2: 'Nhẫn Tàn Nguyệt', day: 'Liên Băng Lệ', khuyen: 'Khuyên Tuyết Rơi', bua: 'Phù Đông Miên', choang: 'Choàng Bạch Sương', pbao: 'Hồ Lô Hàn Khí' },
    pc: [{ hp: 12 }, { hp: 12, ki: 10 }, { hp: 18, dmg: 10, ki: 12 }, { hp: 14, ki: 10 }, { hp: 22, dmg: 15, ki: 15 }], sk: ['Băng Phong', 'Đánh trúng đóng băng quái quanh mục tiêu 1,2 giây, gây 170% sát thương.'] },
  loi: { n: 'Lôi Đình', a: '#d9a0ff', b: '#7a2dff', m: '#c9b6ff', p: '#4a3390', n1: '#2b2050', s: '#8a36f0', i: '#46347e', q: '#1f1838', g: '#33265e', k: '#2a1f4a', bl: 6, bt: 9,
    it: { vk: 'Tử Điện', mu: 'Miện Lôi Vương', ao: 'Giáp Thiên Lôi', quan: 'Quần Phong Vân', gang: 'Găng Phích Lịch', giay: 'Hài Tật Phong', canh: 'Cánh Lôi Bằng', tkhi: 'Ấn Lôi Đình',
      vk2: 'Thuẫn Thiên Cổ', nhan1: 'Nhẫn Chớp Rạng', nhan2: 'Nhẫn Tử Vân', day: 'Liên Lôi Châu', khuyen: 'Khuyên Điện Vũ', bua: 'Phù Kinh Lôi', choang: 'Choàng Dạ Phong', pbao: 'Hồ Lô Tích Điện' },
    pc: [{ crit: 6 }, { crit: 6, dmg: 8 }, { crit: 8, dmg: 14, ki: 10 }, { crit: 6, dmg: 8 }, { crit: 10, dmg: 18, hp: 12 }], sk: ['Lôi Liên', 'Đánh trúng phóng sét lan qua tối đa 5 quái, mỗi con chịu 150% sát thương.'] },
  long: { n: 'Long Hồn', a: '#6dffc0', b: '#0fa07a', m: '#e9bf5c', p: '#1d8f6c', n1: '#12594a', s: '#1fb585', i: '#efe6c8', q: '#133a3a', g: '#155e4e', k: '#124a40', bl: 8, bt: 11,
    it: { vk: 'Long Nha', mu: 'Miện Long Giác', ao: 'Giáp Long Lân', quan: 'Quần Long Vân', gang: 'Găng Long Trảo', giay: 'Hài Long Hành', canh: 'Cánh Thanh Long', tkhi: 'Ấn Long Hồn',
      vk2: 'Thuẫn Long Quy', nhan1: 'Nhẫn Long Nhãn', nhan2: 'Nhẫn Thủy Triều', day: 'Liên Long Châu', khuyen: 'Khuyên Lân Quang', bua: 'Phù Long Ấn', choang: 'Choàng Vân Long', pbao: 'Hồ Lô Tứ Hải' },
    pc: [{ hp: 8, dmg: 5 }, { hp: 8, dmg: 8 }, { hp: 14, dmg: 12, ki: 12 }, { hp: 12, dmg: 8 }, { hp: 18, dmg: 18, ki: 15 }], sk: ['Long Trảo', 'Đánh trúng gọi vuốt rồng gây 210% sát thương và hồi 6% HP.'] },
};
const GODM = [2, 4, 8, 12, 16];
const GODK = Object.keys(GODS), GODP = Object.keys(GODS.duong.it), godOk = (t, s) => !!(typeof t === 'string' && Object.hasOwn(GODS, t) && GODP.includes(s));
