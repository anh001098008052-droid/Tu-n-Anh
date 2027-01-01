/* DỮ LIỆU GAME: sửa cân bằng, tên gọi, bản đồ, nhiệm vụ ở file này. */
const INK = '#1d1330';
const TAU = Math.PI * 2;

/* ---------- Tộc và kỹ năng ---------- */
const RACES = {
  lam: {
    name: 'Nhân Tộc', planet: 'Lam Tinh', home: 'lam', col: '#2f8fe0',
    desc: 'Cân bằng công thủ. Sóng năng lượng tầm xa, làm choáng cả đám quái.',
    mul: { hp: 1, ki: 1, dmg: 1 },
    look: { skin: '#f6c79a', hair: 'tousle', hairC: '#33241f', top: '#2f8fe0', pants: '#f4f1e8', belt: '#ffb52e', scarf: '#ff5a3c', boot: '#3a2b52' },
    up: { hairC: '#a8e4ff', aura: '#6fd8ff' },
  },
  luc: {
    name: 'Mộc Tộc', planet: 'Lục Tinh', home: 'luc', col: '#3cab5a',
    desc: 'KI dồi dào, tự hồi máu và chữa cho đệ tử. Đòn xuyên nhiều mục tiêu.',
    mul: { hp: .95, ki: 1.35, dmg: .95 },
    look: { skin: '#a9d98a', hair: 'leaf', hairC: '#2f8f4e', top: '#7a4bb0', pants: '#e9dfc4', belt: '#ffd23f', scarf: null, cape: '#f4f1e8', boot: '#6b4a2b' },
    up: { hairC: '#ffd94a', aura: '#a6f06a' },
  },
  xich: {
    name: 'Hỏa Tộc', planet: 'Xích Tinh', home: 'xich', col: '#e0452f',
    desc: 'Sát thương cao nhất, máu dày. Bật khiên rồi lao vào giữa bầy quái.',
    mul: { hp: 1.1, ki: .85, dmg: 1.12 },
    look: { skin: '#c98257', hair: 'flame', hairC: '#7a1d2a', top: '#3a2b52', pants: '#3a2b52', belt: '#e0452f', scarf: null, plate: '#e8dcc0', horn: '#f6e7c0', boot: '#e0452f' },
    up: { hairC: '#ff7a1a', aura: '#ffb52e' },
  },
};
/* t: loại đòn. mul: hệ số sát thương. ki: % KI tối đa. cd: hồi chiêu (giây). sm: sức mạnh cần để mở */
const SKILLS = {
  lam: [
    { n: 'Liên Hoàn Quyền', t: 'melee', mul: 1, ki: .01, cd: .42, sm: 0, range: 58, c: '#ffe28a', d: 'Đấm nhanh ở cự ly gần. Tự lướt tới mục tiêu.' },
    { n: 'Sóng Lam', t: 'beam', mul: 2.6, ki: .1, cd: 4, sm: 0, range: 330, c: '#5fc8ff', d: 'Luồng năng lượng xuyên mọi quái trên đường bắn.' },
    { n: 'Chớp Thái Dương', t: 'stun', mul: .8, ki: .12, cd: 14, sm: 0, range: 230, c: '#fff3a0', d: 'Lóa sáng, làm choáng quái xung quanh.' },
    { n: 'Cầu Sinh Mệnh', t: 'bomb', mul: 6.5, ki: .3, cd: 22, sm: 300, range: 380, c: '#8fe6ff', d: 'Gom năng lượng thành quả cầu lớn rồi giáng xuống mục tiêu.' },
    { n: 'Thăng Hoa', t: 'form', mul: 1.35, ki: .25, cd: 60, sm: 60000, dur: 30, c: '#6fd8ff', d: 'Hóa dạng tóc bạc trong 30 giây, tăng mạnh sát thương.' },
    { n: 'Khiên Sao', t: 'shield', mul: .65, ki: .13, cd: 20, sm: 0, dur: 6, range: 0, c: '#8fc8ff', d: 'Dựng khiên sao, giảm 65% sát thương nhận vào.' },
    { n: 'Phong Long', t: 'tornado', mul: 3.4, ki: .15, cd: 9, sm: 1500, range: 380, c: '#8df07a', d: 'Thả lốc xoáy chạy dọc mặt đất, cuốn quái đi theo.' },
    { n: 'Hố Đen', t: 'hole', mul: 5.2, ki: .24, cd: 18, sm: 8000, range: 360, c: '#c07aff', d: 'Mở hố đen hút quái vào giữa rồi nổ tung.' },
    { n: 'Vạn Kiếm', t: 'swords', mul: 5.6, ki: .2, cd: 12, sm: 25000, range: 430, c: '#8fd8ff', d: 'Gọi 9 thanh kiếm sáng, tự phóng vào từng quái.' },
    { n: 'Ảo Ảnh Trảm', t: 'ghost', mul: 6.4, ki: .24, cd: 17, sm: 180000, range: 330, c: '#a8b8ff', d: 'Thoắt hiện sau lưng từng quái, chém 6 nhát. Bất tử khi đang chém.' },
    { n: 'Sóng Thần', t: 'tide', mul: 5.8, ki: .28, cd: 22, sm: 800000, range: 460, c: '#3fa8f0', d: 'Ngọn sóng cao quét cả màn, đẩy quái dạt về trước.' },
    { n: 'Ngân Hà Giáng Thế', t: 'meteor', mul: 11, ki: .4, cd: 38, sm: 4e6, range: 420, c: '#7fb0ff', d: 'Năm sao băng mở đường, rồi một ngôi sao lớn rơi xuống.' },
  ],
  luc: [
    { n: 'Roi Dây Leo', t: 'melee', mul: .95, ki: .01, cd: .46, sm: 0, range: 92, c: '#a6f06a', d: 'Quất roi tầm trung, xa hơn đòn đấm.' },
    { n: 'Tia Xoắn', t: 'bolt', mul: 2.4, ki: .07, cd: 3, sm: 0, range: 380, pierce: 5, c: '#d7a6ff', d: 'Tia xoắn xuyên qua tối đa 5 quái.' },
    { n: 'Hồi Xuân', t: 'heal', mul: .3, ki: .16, cd: 14, sm: 0, range: 0, c: '#7dffb0', d: 'Hồi máu cho bản thân và đệ tử.' },
    { n: 'Rừng Gai', t: 'spikes', mul: 4.6, ki: .26, cd: 18, sm: 300, range: 300, c: '#8fd14a', d: 'Gai đâm lên dọc mặt đất về hai phía.' },
    { n: 'Thăng Hoa', t: 'form', mul: 1.35, ki: .25, cd: 60, sm: 60000, dur: 30, c: '#a6f06a', d: 'Nở hoa vàng trong 30 giây, tăng mạnh sát thương.' },
    { n: 'Địa Chấn', t: 'quake', mul: 2.2, ki: .14, cd: 11, sm: 0, range: 190, stun: 1.6, c: '#e0a85a', d: 'Dậm đất dựng đá nhọn, làm choáng quái xung quanh.' },
    { n: 'Mầm Nổ', t: 'multi', mul: .75, ki: .12, cd: 7, sm: 1500, range: 340, shots: 6, c: '#a6f06a', d: 'Bắn 6 hạt mầm tự tìm mục tiêu rồi phát nổ.' },
    { n: 'Thủy Long', t: 'tornado', mul: 5, ki: .24, cd: 16, sm: 8000, range: 420, c: '#5fc8ff', d: 'Gọi vòi rồng nước cuốn phăng quái trên đường đi.' },
    { n: 'Rễ Trói', t: 'bind', mul: 4.6, ki: .18, cd: 13, sm: 25000, range: 300, c: '#9fe05a', d: 'Rễ gai mọc dưới chân quái, giữ chặt và rút máu 2,6 giây.' },
    { n: 'Bão Lá', t: 'orbit', mul: 7.5, ki: .22, cd: 18, sm: 180000, dur: 6, range: 110, c: '#7fd84a', d: 'Tám chiếc lá sắc xoay quanh người trong 6 giây.' },
    { n: 'Hút Sinh Khí', t: 'drain', mul: 5, ki: .24, cd: 20, sm: 800000, range: 320, c: '#b8ff7a', d: 'Rút sinh khí của 5 quái, hồi tới 35% máu cho bạn.' },
    { n: 'Thần Mộc Chưởng', t: 'palm', mul: 10.5, ki: .4, cd: 36, sm: 4e6, range: 420, c: '#c8e85a', d: 'Bàn tay khổng lồ giáng từ trời, làm choáng cả vùng.' },
  ],
  xich: [
    { n: 'Quyền Hỏa', t: 'melee', mul: 1.08, ki: .012, cd: .48, sm: 0, range: 58, c: '#ff9a3c', d: 'Cú đấm bọc lửa, nặng và chắc.' },
    { n: 'Liên Châu Hỏa', t: 'multi', mul: .8, ki: .1, cd: 4, sm: 0, range: 340, shots: 5, c: '#ff7a3c', d: 'Bắn liên tiếp 5 quả cầu lửa đuổi mục tiêu.' },
    { n: 'Khiên Nhiệt', t: 'shield', mul: .65, ki: .15, cd: 20, sm: 0, dur: 7, range: 0, c: '#ffc46b', d: 'Giảm 65% sát thương nhận vào trong 7 giây.' },
    { n: 'Bộc Phá', t: 'nova', mul: 5.4, ki: .32, cd: 20, sm: 300, range: 210, c: '#ff5a3c', d: 'Phát nổ quanh thân, hất văng quái.' },
    { n: 'Thăng Hoa', t: 'form', mul: 1.42, ki: .25, cd: 60, sm: 60000, dur: 30, c: '#ffb52e', d: 'Tóc bùng lửa trong 30 giây, tăng mạnh sát thương.' },
    { n: 'Lôi Liên Kích', t: 'chain', mul: 2.6, ki: .12, cd: 8, sm: 0, range: 320, jumps: 6, c: '#c07aff', d: 'Sét tím đánh mục tiêu rồi lan sang quái gần đó.' },
    { n: 'Băng Trụ', t: 'quake', mul: 3, ki: .16, cd: 13, sm: 1500, range: 220, stun: 2.2, c: '#7fd8ff', d: 'Trụ băng trồi lên quanh người, đóng băng quái.' },
    { n: 'Hỏa Long Kích', t: 'rush', mul: 4.8, ki: .22, cd: 15, sm: 8000, range: 340, c: '#ff8a3c', d: 'Hóa rồng lửa lao xuyên qua cả hàng quái.' },
    { n: 'Liệt Hỏa Trảm', t: 'crescent', mul: 5.4, ki: .19, cd: 11, sm: 25000, range: 360, c: '#ff6a2c', d: 'Ba lưỡi liềm lửa bay thẳng, xuyên quái và gây bỏng.' },
    { n: 'Vòng Hỏa Ngục', t: 'orbit', mul: 7.8, ki: .23, cd: 18, sm: 180000, dur: 6, range: 110, c: '#ff8a2c', d: 'Năm quả cầu lửa xoay quanh người trong 6 giây.' },
    { n: 'Lôi Vực', t: 'field', mul: 7.4, ki: .28, cd: 22, sm: 800000, dur: 4.4, range: 380, c: '#b07aff', d: 'Dựng vùng sét, đánh liên tục trong hơn 4 giây.' },
    { n: 'Thiên Thạch', t: 'meteor', mul: 11.5, ki: .42, cd: 38, sm: 4e6, range: 420, c: '#ff7a2c', d: 'Mưa đá lửa rồi một khối thiên thạch rơi xuống.' },
  ],
};
const SKILL_MAX = 7;
const REALMS = [
  [0, 'Tân Thủ'], [1500, 'Tập Sự'], [8000, 'Võ Sinh'], [40000, 'Võ Sư'], [180000, 'Cao Thủ'], [800000, 'Tông Sư'],
  [4e6, 'Chiến Thần'], [18e6, 'Siêu Phàm'], [8e7, 'Bán Thần'], [36e7, 'Thần Tướng'], [16e8, 'Thần Vương'], [7e9, 'Thất Tinh Đế'],
];

/* ---------- Quái ---------- [tên, dáng, màu chính, màu phụ, bay?, hung dữ?] */
const MOBS = {
  oc: ['Ốc Cỏ', 'snail', '#ffb45c', '#8fd14a'], tho: ['Bông Xù', 'puff', '#fff2dc', '#ff8fa3'], nam: ['Nấm Lùn', 'shroom', '#ff5a5a', '#fff2dc'],
  doi: ['Dơi Pha Lê', 'bat', '#7a5cd6', '#8ff0ff', 1], cua: ['Cua Tinh Thể', 'crab', '#38a3d8', '#c9f6ff'],
  ech: ['Bọt Đầm', 'slime', '#5cc9a0', '#e2ffd0'], ruoi: ['Bướm Phấn', 'bat', '#d678c8', '#ffe28a', 1], bao: ['Bào Tử', 'shroom', '#8a5cd0', '#e2ffd0'], reu: ['Đá Rêu', 'golem', '#7d9468', '#b8e06a'], heo: ['Heo Rễ', 'boar', '#8a6a45', '#8fd14a'],
  than: ['Than Hồng', 'slime', '#e0452f', '#ffd23f'], bo: ['Bọ Dung Nham', 'crab', '#a83232', '#ffb52e'], hoheo: ['Heo Tro', 'boar', '#6b4a52', '#ff7a3c'], daH: ['Đá Lửa', 'golem', '#7a4a45', '#ff8a3c'],
  bocap: ['Bọ Sa Mạc', 'crab', '#c98a3c', '#ffe28a'], drone: ['Mắt Bay', 'drone', '#8d9ab0', '#ff4f4f', 1], linh: ['Lính Thép', 'bot', '#6f86a8', '#ffb52e', 0, 1], bot2: ['Máy Ủi', 'bot', '#c98a3c', '#ff4f4f', 0, 1],
  ca: ['Cá Nóc Gai', 'fish', '#ffb84a', '#fff2dc', 1], sua: ['Sứa Hồng', 'jelly', '#ff8fc0', '#fff0fa', 1], cuaB: ['Cua Biển', 'crab', '#e0567a', '#ffe28a'], caD: ['Cá Đèn', 'fish', '#2f5a9a', '#8ffff0', 1, 1], sua2: ['Sứa Điện', 'jelly', '#5a7cff', '#c8fff8', 1],
  maytho: ['Thỏ Mây', 'puff', '#fff0fa', '#ffb0d8'], sao2: ['Sao Lạc', 'wisp', '#ffe48a', '#ffffff', 1, 1], bongV: ['Bóng Đói', 'wolf', '#3a2068', '#ff6ab0', 0, 1],
  soi: ['Sói Tuyết', 'wolf', '#dbe9f7', '#6fa8e0', 0, 1], bong: ['Bông Tuyết', 'puff', '#ffffff', '#6fc8ff'], hon: ['Hồn Băng', 'wisp', '#8fdcff', '#ffffff', 1, 1], daB: ['Đá Băng', 'golem', '#7fb2dc', '#e6fbff'],
  hon2: ['Bóng Hư Không', 'wisp', '#a05cff', '#ffd6ff', 1, 1], soi2: ['Sói Sao', 'wolf', '#4a3a8a', '#ffd23f', 0, 1], daV: ['Thủ Vệ Đền', 'golem', '#5b4a9a', '#ff9af0', 0, 1], mat: ['Mắt Hư Vô', 'drone', '#5a2f7a', '#7dffea', 1, 1],
};

/* ---------- Boss ---------- */
const BOSSES = {
  cuachua: { n: 'Cua Chúa Pha Lê', kind: 'crab', c1: '#2f7fd0', c2: '#d8fbff', s: 3, col: '#8ff0ff' },
  namvuong: { n: 'Nấm Vương', kind: 'shroom', c1: '#8a3cc0', c2: '#ffe9a0', s: 3, col: '#d7a6ff' },
  golem: { n: 'Lò Rèn Sống', kind: 'golem', c1: '#6b3a3a', c2: '#ffb52e', s: 2.8, col: '#ff8a3c' },
  kenken: { n: 'Đại Tá Kền Kền', s: 1.45, col: '#ff5a5a', look: { skin: '#d9a27a', hair: 'cap', hairC: '#3f4a34', top: '#55663f', pants: '#3f4a34', belt: '#1d1330', scarf: '#c62f3a', boot: '#22202c', plate: '#8d9ab0', beard: '#5b4033' } },
  bangde: { n: 'Băng Đế Hàn Nha', s: 1.55, col: '#8fe6ff', look: { skin: '#cfe6f7', hair: 'crown', hairC: '#5a78d0', top: '#28356e', pants: '#1f2856', belt: '#c9f6ff', cape: '#5a78d0', boot: '#c9f6ff', eye: '#2f6fe0' } },
  hacdieu: { n: 'Hắc Diệu', s: 1.7, col: '#d06cff', look: { skin: '#8d86a8', hair: 'long', hairC: '#f0e6ff', top: '#2a1745', pants: '#1c1030', belt: '#ff4fa0', cape: '#5a1f6a', boot: '#1c1030', horn: '#ff4fa0', eye: '#ff2f6f' } },
  longvuong: { n: 'Long Vương Hải Uyên', s: 1.7, col: '#5fffe0', look: { skin: '#5fb8b0', hair: 'crown', hairC: '#ffd23f', top: '#0f5a7a', pants: '#0b3350', belt: '#ffd23f', cape: '#1fa89a', boot: '#ffd23f', horn: '#ffb0a0', eye: '#ffd23f', beard: '#dffff6', plate: '#ffd23f' } },
  voanh: { n: 'Vô Ảnh', s: 1.75, col: '#c88aff', look: { skin: '#2a1a4a', hair: 'long', hairC: '#c8a0ff', top: '#120822', pants: '#120822', belt: '#ff7ac8', cape: '#5a2aa8', boot: '#2a1a4a', eye: '#ffffff', horn: '#c8a0ff', plate: '#3a1f6a' } },
  thosan: { n: 'Thợ Săn Ngọc', s: 1.25, col: '#ffd23f', look: { skin: '#e8b58a', hair: 'nonla', hairC: '#2a2030', top: '#444a5e', pants: '#2b2f40', belt: '#ffd23f', cape: '#8a2f3a', boot: '#2b2f40', mask: '#1d1330' } },
};

/* ---------- Cảnh ---------- */
const THEMES = {
  village_lam: { sky: ['#3aa7e8', '#9fe0f5', '#fff0c9'], sun: '#fff6d0', far: ['karst', '#7cc3d8'], mid: ['karst', '#4a9fae'], near: ['hills', '#5fbf6a'], gnd: ['#7ed957', '#b0713f', '#7d4a2e'], deco: ['palm', 'grass', 'rock', 'flower'], fx: 'leaf', sea: '#48b8d8' },
  meadow: { sky: ['#4db4ee', '#b4e9f2', '#fdf3c4'], sun: '#fff6d0', far: ['karst', '#8fcbd8'], mid: ['hills', '#6dbb8a'], near: ['trees', '#3f9a5c'], gnd: ['#8be05a', '#b87a45', '#85502f'], deco: ['tree', 'grass', 'flower', 'rock'], fx: 'leaf' },
  shroom: { sky: ['#2c6f8f', '#74bfae', '#e6f0b0'], sun: '#f6ffd0', far: ['trees', '#4f9a94'], mid: ['shrooms', '#377a78'], near: ['shrooms', '#24595f'], gnd: ['#5cc27a', '#7d5a4a', '#523a38'], deco: ['mush', 'grass', 'tree', 'mush'], fx: 'spore' },
  crystal: { sky: ['#1b1748', '#3d3a90', '#7a6fd0'], far: ['crystals', '#4a48a8'], mid: ['crystals', '#353488'], near: ['cave', '#201d58'], gnd: ['#8ff0ff', '#4b4a90', '#2d2b62'], deco: ['crystal', 'rock', 'crystal'], fx: 'star', dark: 1 },
  village_luc: { sky: ['#2f9a8a', '#9be0b0', '#f7f5b8'], sun: '#fffbd0', far: ['roots', '#6cc0a0'], mid: ['trees', '#3f9a78'], near: ['shrooms', '#2c7a5c'], gnd: ['#a8e04a', '#8a6242', '#5e3f2c'], deco: ['tree', 'flower', 'grass', 'mush'], fx: 'spore' },
  swamp: { sky: ['#3f8a8f', '#a8d8a0', '#f0eeb0'], sun: '#fdffd8', far: ['trees', '#79b894'], mid: ['roots', '#4a8a70'], near: ['trees', '#2f6a55'], gnd: ['#79c25a', '#6d5540', '#46362b'], deco: ['lotus', 'grass', 'tree', 'lotus'], fx: 'spore', sea: '#5aa890' },
  spore: { sky: ['#4a2f7a', '#b070b8', '#ffd0b8'], sun: '#ffe9d8', far: ['shrooms', '#9a68b0'], mid: ['shrooms', '#6d4890'], near: ['roots', '#48306a'], gnd: ['#d78ae0', '#6a4a70', '#43304c'], deco: ['mush', 'flower', 'mush'], fx: 'spore' },
  vines: { sky: ['#175a4a', '#4fa070', '#d8e890'], far: ['roots', '#3f8a68'], mid: ['roots', '#28684e'], near: ['cave', '#174236'], gnd: ['#8fd14a', '#5a4636', '#382b24'], deco: ['mush', 'grass', 'rock', 'tree'], fx: 'leaf' },
  village_xich: { sky: ['#c2452f', '#f59a4a', '#ffe2a0'], sun: '#fff0c0', far: ['mesa', '#d8794a'], mid: ['volcano', '#a84a3a'], near: ['mesa', '#7d3434'], gnd: ['#f0a04a', '#9a4a38', '#662f2c'], deco: ['cactus', 'rock', 'bone'], fx: 'ember' },
  canyon: { sky: ['#d05a3a', '#f7b060', '#ffeab0'], sun: '#fff4d0', far: ['mesa', '#e08a55'], mid: ['mesa', '#b85a40'], near: ['mesa', '#8a3d35'], gnd: ['#f5b35a', '#a8553c', '#70352e'], deco: ['cactus', 'rock', 'bone', 'rock'], fx: 'dust' },
  lava: { sky: ['#3a1230', '#a02f35', '#ff8a3c'], far: ['volcano', '#8a2f38'], mid: ['volcano', '#5f2030'], near: ['mesa', '#3d1628'], gnd: ['#ff8a3c', '#4d2530', '#2f1622'], deco: ['rock', 'vent', 'bone'], fx: 'ember', dark: 1 },
  forge: { sky: ['#250f28', '#6a2434', '#d8552f'], far: ['pipes', '#6a2836'], mid: ['pipes', '#481c2e'], near: ['cave', '#2a1020'], gnd: ['#ffb52e', '#4a3038', '#2b1b24'], deco: ['vent', 'pipe', 'rock'], fx: 'ember', dark: 1 },
  arena: { sky: ['#2f86d8', '#a8e0f8', '#fff0c0'], sun: '#fff6d0', far: ['karst', '#8fcbd8'], mid: ['crowd', '#c98a6a'], near: ['crowd', '#d8744a'], gnd: ['#e8cf9a', '#b0713f', '#7d4a2e'], deco: ['grass'], fx: 'leaf' },
  reef: { sky: ['#0b4a86', '#2aa6c4', '#a8f5e0'], sun: '#e8fff4', far: ['corals', '#5cc0cc'], mid: ['corals', '#3a94b4'], near: ['corals', '#c9687e'], gnd: ['#ffe2a8', '#4a8a96', '#2b5a74'], deco: ['coral', 'kelp', 'shell', 'coral', 'kelp'], fx: 'bubble', water: 1 },
  abyss: { sky: ['#030d28', '#0d3a6c', '#2fc0b8'], far: ['corals', '#1f6a90'], mid: ['corals', '#1a4a78'], near: ['cave', '#0b2348'], gnd: ['#5fe8d0', '#2a4678', '#16294e'], deco: ['coral', 'kelp', 'crystal', 'shell'], fx: 'bubble', dark: 1, water: 1 },
  desert: { sky: ['#3f9ad0', '#f2dfa8', '#ffd48a'], sun: '#ffffff', far: ['dunes', '#eabf7a'], mid: ['ruins', '#c99a62'], near: ['dunes', '#b8804a'], gnd: ['#ffdf8a', '#c98f52', '#8f6038'], deco: ['cactus', 'bone', 'gear', 'rock'], fx: 'dust' },
  ruins: { sky: ['#4a5a80', '#b8a8a8', '#ffd0a0'], sun: '#ffe8c8', far: ['city', '#94899a'], mid: ['city', '#6b6480'], near: ['ruins', '#484560'], gnd: ['#b8b0a0', '#6d6474', '#45404f'], deco: ['lamp', 'gear', 'rock', 'pipe'], fx: 'dust' },
  factory: { sky: ['#1b2338', '#44506a', '#d8804a'], far: ['pipes', '#4c5570'], mid: ['pipes', '#353d58'], near: ['city', '#222840'], gnd: ['#ffb52e', '#4d566e', '#2f354a'], deco: ['pipe', 'gear', 'lamp', 'vent'], fx: 'ember', dark: 1 },
  snow: { sky: ['#5a9ad8', '#c4e4f8', '#ffffff'], sun: '#ffffff', far: ['mount', '#a4c8e6'], mid: ['pines', '#7aa8cc'], near: ['pines', '#4f82ac'], gnd: ['#ffffff', '#7f9cc0', '#55708f'], deco: ['pine', 'rock', 'pine', 'crystal'], fx: 'snow' },
  icelake: { sky: ['#1f3a78', '#5fa0d0', '#e0c8f0'], sun: '#fff0ff', far: ['mount', '#7ea6d8'], mid: ['crystals', '#5a86c4'], near: ['pines', '#355c94'], gnd: ['#c9f6ff', '#5a80b4', '#3a5684'], deco: ['crystal', 'pine', 'rock'], fx: 'snow' },
  icepal: { sky: ['#0f1a48', '#2f58a0', '#8fd0f0'], far: ['pillars', '#3f6cb4'], mid: ['crystals', '#2c4f92'], near: ['pillars', '#1b3268'], gnd: ['#e6fbff', '#40609c', '#283f70'], deco: ['crystal', 'column', 'crystal'], fx: 'snow', dark: 1 },
  voidisle: { sky: ['#140a30', '#4a2078', '#d060a8'], moon: '#ffd6ff', far: ['isles', '#6a3a98'], mid: ['isles', '#4a2878'], near: ['crystals', '#2e1754'], gnd: ['#ff9af0', '#50357a', '#301f50'], deco: ['crystal', 'column', 'flower'], fx: 'star', dark: 1 },
  voidruin: { sky: ['#0d0a28', '#2b2a78', '#5ab8c8'], moon: '#d8fff6', far: ['isles', '#3f489a'], mid: ['pillars', '#2f3480'], near: ['isles', '#1d1f58'], gnd: ['#7dffea', '#413f80', '#262552'], deco: ['column', 'crystal', 'rock'], fx: 'star', dark: 1 },
  cloud: { sky: ['#3f8fe8', '#a8dcff', '#ffe6d0'], sun: '#fff8e0', far: ['isles', '#f0b8e0'], mid: ['cumulus', '#ffd8ec'], near: ['cumulus', '#fff6fc'], gnd: ['#ffffff', '#c9d4f8', '#9fb0e8'], deco: ['puff', 'column', 'puff', 'flower'], fx: 'star' },
  garden: { sky: ['#2a2a78', '#8a68c8', '#ffc0b0'], moon: '#fff4d0', far: ['cumulus', '#8a78c8'], mid: ['isles', '#c890f0'], near: ['cumulus', '#f0a8e8'], gnd: ['#f4c8ff', '#8a68d0', '#5a42a0'], deco: ['startree', 'flower', 'startree', 'puff'], fx: 'star', dark: 1 },
  rift: { sky: ['#08041a', '#2a1258', '#e05a90'], far: ['isles', '#4a2a78'], mid: ['isles', '#3a1f60'], near: ['crystals', '#7a2ad8'], gnd: ['#b088ff', '#3f2870', '#241548'], deco: ['crystal', 'column', 'crystal'], fx: 'star', dark: 1, rift: 1 },
  temple: { sky: ['#1a0628', '#6a1450', '#ffb060'], moon: '#ffe9b0', far: ['pillars', '#702458'], mid: ['pillars', '#4c1844'], near: ['isles', '#2e0e30'], gnd: ['#c868a8', '#5c2a55', '#381838'], deco: ['column', 'lamp', 'column'], fx: 'star', dark: 1 },
};

/* ---------- Bản đồ ---------- tier quyết định sức mạnh quái và cấp đồ rơi. need: số nhiệm vụ chính đã xong để vào */
const PLANETS = {
  lam: { n: 'Lam Tinh', c: '#38a3e8', maps: ['lam0', 'lam1', 'lam2', 'lam3'] },
  luc: { n: 'Lục Tinh', c: '#5cc26a', maps: ['luc0', 'luc1', 'luc2', 'luc3'] },
  xich: { n: 'Xích Tinh', c: '#e8603c', maps: ['xich0', 'xich1', 'xich2', 'xich3'] },
  thiet: { n: 'Thiết Tinh', c: '#d8a04a', maps: ['thiet1', 'thiet2', 'thiet3'] },
  bang: { n: 'Băng Tinh', c: '#8fd8f8', maps: ['bang1', 'bang2', 'bang3'] },
  hu: { n: 'Hư Không', c: '#b060e8', maps: ['hu1', 'hu2', 'hu3'] },
  hai: { n: 'Hải Tinh', c: '#22b8b0', maps: ['hai1', 'hai2', 'hai3'] },
  troi: { n: 'Thiên Không', c: '#ffd9f0', maps: ['troi1', 'troi2', 'troi3'] },
  than: { n: 'Bốn Góc Trời', c: '#ffc85a', maps: ['than1', 'than2', 'than3', 'than4', 'than5'] },
};
const MAPS = {
  lam0: { n: 'Làng Gió Biển', th: 'village_lam', w: 1720, village: 1 },
  lam1: { n: 'Đồng Cỏ Lam', th: 'meadow', w: 2200, tier: 0, mobs: ['oc', 'tho'] },
  lam2: { n: 'Rừng Nấm Già', th: 'shroom', w: 2400, tier: 1, mobs: ['nam', 'tho'] },
  lam3: { n: 'Hang Pha Lê', th: 'crystal', w: 2400, tier: 2, mobs: ['doi', 'cua'], boss: 'cuachua' },
  luc0: { n: 'Làng Rễ Cổ', th: 'village_luc', w: 1720, village: 1 },
  luc1: { n: 'Đầm Sen', th: 'swamp', w: 2200, tier: 0, mobs: ['ech', 'oc'] },
  luc2: { n: 'Rừng Bào Tử', th: 'spore', w: 2400, tier: 1, mobs: ['bao', 'ruoi'] },
  luc3: { n: 'Thung Lũng Dây Leo', th: 'vines', w: 2400, tier: 2, mobs: ['heo', 'reu'], boss: 'namvuong' },
  xich0: { n: 'Làng Tro', th: 'village_xich', w: 1720, village: 1 },
  xich1: { n: 'Hẻm Đá Đỏ', th: 'canyon', w: 2200, tier: 0, mobs: ['than', 'oc'] },
  xich2: { n: 'Bãi Dung Nham', th: 'lava', w: 2400, tier: 1, mobs: ['bo', 'than'] },
  xich3: { n: 'Lò Rèn Cổ', th: 'forge', w: 2400, tier: 2, mobs: ['hoheo', 'daH'], boss: 'golem' },
  thiet1: { n: 'Sa Mạc Thép', th: 'desert', w: 2600, tier: 3, mobs: ['bocap', 'drone'] },
  thiet2: { n: 'Phố Đổ Nát', th: 'ruins', w: 2600, tier: 4, mobs: ['linh', 'drone'] },
  thiet3: { n: 'Căn Cứ Kền Kền', th: 'factory', w: 2600, tier: 5, mobs: ['bot2', 'linh'], boss: 'kenken' },
  bang1: { n: 'Đèo Tuyết Trắng', th: 'snow', w: 2600, tier: 6, mobs: ['soi', 'bong'] },
  bang2: { n: 'Hồ Gương', th: 'icelake', w: 2600, tier: 7, mobs: ['hon', 'soi'] },
  bang3: { n: 'Cung Hàn Nha', th: 'icepal', w: 2600, tier: 8, mobs: ['daB', 'hon'], boss: 'bangde' },
  hu1: { n: 'Quần Đảo Trôi', th: 'voidisle', w: 2800, tier: 9, mobs: ['hon2', 'soi2'] },
  hu2: { n: 'Phế Tích Sao', th: 'voidruin', w: 2800, tier: 10, mobs: ['mat', 'daV'] },
  hai1: { n: 'Vườn San Hô', th: 'reef', w: 2800, tier: 11.2, mobs: ['ca', 'sua', 'cuaB'] },
  hai2: { n: 'Vực Sáng', th: 'abyss', w: 2800, tier: 11.5, mobs: ['sua2', 'caD', 'cuaB'] },
  hai3: { n: 'Long Cung', th: 'abyss', w: 2600, tier: 11.8, mobs: ['caD', 'sua2'], boss: 'longvuong' },
  troi1: { n: 'Biển Mây', th: 'cloud', w: 2800, tier: 12, mobs: ['maytho', 'sao2'] },
  troi2: { n: 'Vườn Sao', th: 'garden', w: 2800, tier: 12.3, mobs: ['sao2', 'bongV'] },
  troi3: { n: 'Vết Nứt', th: 'rift', w: 2600, tier: 12.1, mobs: ['bongV', 'mat'], boss: 'voanh' },
  than1: { n: 'Đỉnh Không Đêm', th: 'nhat', w: 2800, tier: 12.4, mobs: ['maytho', 'sao2'], boss: 'kimo' },
  than2: { n: 'Ải Trăng Đứng', th: 'nguyet', w: 2800, tier: 12.5, mobs: ['soi2', 'hon2'], boss: 'nguyet' },
  than3: { n: 'Bãi Sấm', th: 'sam', w: 2800, tier: 12.6, mobs: ['mat', 'daV'], boss: 'loichan' },
  than4: { n: 'Khúc Sông Mây', th: 'song', w: 2800, tier: 12.7, mobs: ['ca', 'cuaB', 'caD'], boss: 'thanhlong' },
  than5: { n: 'Cổng Trời', th: 'cong', w: 2800, tier: 12.8, mobs: ['bongV', 'maytho'], boss: 'demtrang' },
  hu3: { n: 'Đền Thất Tinh', th: 'temple', w: 2600, tier: 10.4, mobs: ['daV', 'hon2'], boss: 'hacdieu' },
  thap: { n: 'Tháp Vô Tận', th: 'temple', w: 1300, tower: 1 },
  vodai: { n: 'Võ Đài', th: 'arena', w: 1040, arena: 1 },
};
for (const p in PLANETS) PLANETS[p].maps.forEach((m, i, a) => Object.assign(MAPS[m], { id: m, planet: p, prev: a[i - 1], next: a[i + 1] }));
MAPS.thap.id = 'thap'; MAPS.vodai.id = 'vodai';

/* ---------- Công thức theo bậc ---------- */
const F = {
  mobHp: t => 45 * 2.55 ** t * (1 + .08 * t), mobDmg: t => 12 * 2.5 ** t * (1 + .09 * t), mobTn: t => 26 * 4.5 ** t, mobGold: t => 14 * 2 ** t,
  stat: { hp: n => 120 * 1.08 ** n, ki: n => 80 * 1.08 ** n, dmg: n => 12 * 1.08 ** n },
  statCost: n => Math.round(15 * (1 + n * .04) * 1.08 ** (2 * n)),
  skillCost: (i, lv) => Math.round([60, 200, 1000, 6000, 150000, 400, 3500, 25000, 60000, 400000, 2e6, 1e7][i] * 3.2 ** lv),
  gearPrice: t => Math.round(120 * 2.3 ** t / 10) * 10,
};
const PLUS_MAX = 10;
const TIER_N = ['Vải Thô', 'Da Thú', 'Pha Lê', 'Đồng Cát', 'Thép Xanh', 'Hợp Kim', 'Tuyết Tơ', 'Băng Hồn', 'Hàn Ngọc', 'Tử Tinh', 'Tinh Vân', 'Thất Tinh'];
const TIER_C = ['#c9b08a', '#b8713f', '#4fb8e8', '#d8963c', '#4a7fd0', '#8d9ab0', '#eaf4ff', '#7fd0ff', '#4a68d8', '#a05cff', '#ff7ad0', '#ffd23f'];
const OPTS = { hp: 'HP', ki: 'KI', dmg: 'Sát thương', crit: 'Chí mạng', gold: 'Vàng rơi', exp: 'Tiềm năng' };

/* ---------- Vật phẩm dùng ---------- */
const ITEMS = {
  hat: { n: 'Hạt Linh', d: 'Hồi 60% HP và KI. Phím K.', price: t => Math.round(30 * 2 ** t) },
  da: { n: 'Đá Cường Hóa', d: 'Dùng ở lò rèn Bác Đe để nâng cấp trang bị.', price: t => 150 },
  tinh: { n: 'Tinh Hoa', d: 'Dùng cho cường hóa từ +11, dung hợp và tẩy luyện. Có từ phân giải đồ Hiếm trở lên, boss và quái Tinh Anh.', price: null },
  no: { n: 'Rượu Cuồng Nộ', d: 'Tăng 60% sát thương trong 3 phút.', price: t => Math.round(150 * 2 ** t), dur: 180 },
  tri: { n: 'Trà Khai Trí', d: 'Nhận gấp đôi sức mạnh, tiềm năng trong 5 phút.', price: t => Math.round(220 * 2 ** t), dur: 300 },
};
/* Thú cưỡi: bay không tốn KI. sp: tốc độ bay thêm (%) */
const MOUNTS = {
  may: { n: 'Mây Ngũ Sắc', d: 'Bay nhanh hơn 15%', sp: 15, gem: 30 },
  sen: { n: 'Lá Sen Thần', d: 'Bay nhanh hơn 25%', sp: 25, gem: 60 },
  kiem: { n: 'Phi Kiếm', d: 'Bay nhanh hơn 40%. Quà cho nhà vô địch Võ Đài', sp: 40, gem: 0 },
};
/* Võ Đài: 8 đối thủ, mạnh dần */
const FIGHTERS = [
  ['Tèo Búa', { skin: '#e8b58a', hair: 'band', hairC: '#3a2418', top: '#8fae5a', pants: '#4a5a3a', belt: '#ffd23f', boot: '#3a2b1a', beard: '#3a2418' }, '#b8e06a'],
  ['Mai Roi Mây', { skin: '#f6c79a', hair: 'long', hairC: '#22202c', top: '#e0567a', pants: '#fff2dc', belt: '#7a1d3a', boot: '#7a1d3a', cape: '#ffb0c8' }, '#ff8fb8'],
  ['Lão Say', { skin: '#eab98c', hair: 'bun', hairC: '#e8e4f0', top: '#6b8a9a', pants: '#3a4a55', belt: '#c98a3c', boot: '#3a2b1a', beard: '#e8e4f0' }, '#ffd98a'],
  ['Gỗ Lim', { skin: '#a9d98a', hair: 'leaf', hairC: '#7a4a2b', top: '#5b3a28', pants: '#e9dfc4', belt: '#a6f06a', boot: '#3a2b1a', cape: '#3f7a4a' }, '#a6f06a'],
  ['Sấm Con', { skin: '#c98257', hair: 'flame', hairC: '#ffd23f', top: '#2b3a8a', pants: '#1f2856', belt: '#ffd23f', boot: '#ffd23f', horn: '#fff6dc' }, '#ffe95a'],
  ['Mặt Nạ Sắt', { skin: '#d9a27a', hair: 'helm', hairC: '#6f7a90', top: '#4a5068', pants: '#2b2f40', belt: '#ff4f4f', boot: '#22202c', plate: '#aab6cc' }, '#ff6a6a'],
  ['Bạch Tuyết Kiếm', { skin: '#f0dcd0', hair: 'crown', hairC: '#f4f6ff', top: '#dbe9f7', pants: '#8fb0e0', belt: '#4a68d8', boot: '#4a68d8', cape: '#ffffff', eye: '#2f6fe0' }, '#a8d8ff'],
  ['Vô Ảnh', { skin: '#8d86a8', hair: 'nonla', hairC: '#1c1030', top: '#2a1745', pants: '#1c1030', belt: '#d06cff', boot: '#1c1030', cape: '#5a1f6a', mask: '#1c1030', eye: '#ff2f6f' }, '#d06cff'],
];
/* Phúc lành ở Tháp Vô Tận: chọn 1 trong 3 sau mỗi 3 tầng, giữ đến khi rời tháp */
const BLESS = [
  ['dmg', 25, 'Lửa Chiến', 'Sát thương +25%'], ['hp', 30, 'Thân Đồng', 'HP +30%'], ['crit', 12, 'Mắt Diều', 'Chí mạng +12%'], ['life', 2, 'Hút Linh', 'Hồi máu bằng 2% sát thương gây ra'],
  ['ki', 40, 'Suối KI', 'KI tối đa +40%'], ['gold', 60, 'Túi Thần Tài', 'Vàng từ quái +60%'], ['exp', 40, 'Ngộ Đạo', 'Tiềm năng nhận +40%'], ['guard', 12, 'Mai Rùa', 'Giảm 12% sát thương phải chịu'],
];
/* Thành tựu: [mã, tên, mô tả, giá trị hiện tại, mốc, hồng ngọc] */
const ACHS = [
  ['nk', 'Người đọc sao', 'Tìm đủ 13 trang nhật ký người canh sao', p => Object.keys(p.nk || {}).length, 13, 60],
  ['k1', 'Ra tay', 'Hạ 100 quái', p => p.kills, 100, 5], ['k2', 'Thợ săn', 'Hạ 1.000 quái', p => p.kills, 1000, 15], ['k3', 'Khắc tinh', 'Hạ 10.000 quái', p => p.kills, 10000, 60],
  ['b1', 'Diệt trùm', 'Hạ 5 boss', p => p.bosses, 5, 10], ['b2', 'Vua diệt trùm', 'Hạ 50 boss', p => p.bosses, 50, 40],
  ['r1', 'Cao thủ', 'Đạt cảnh giới Cao Thủ', p => realm(p.sm), 4, 10], ['r2', 'Bán thần', 'Đạt cảnh giới Bán Thần', p => realm(p.sm), 8, 30], ['r3', 'Đỉnh cao', 'Đạt cảnh giới Thất Tinh Đế', p => realm(p.sm), 11, 80],
  ['t1', 'Leo tháp', 'Qua tầng 10 Tháp Vô Tận', p => p.tower, 10, 10], ['t2', 'Trên mây', 'Qua tầng 30 Tháp Vô Tận', p => p.tower, 30, 40],
  ['e1', 'Săn tinh anh', 'Hạ 20 quái Tinh Anh', p => p.elites, 20, 15], ['e2', 'Khắc tinh của Tinh Anh', 'Hạ 200 quái Tinh Anh', p => p.elites, 200, 50],
  ['d1', 'Né như gió', 'Lướt né trúng 30 đòn', p => p.dodges, 30, 10], ['v1', 'Vô địch', 'Vô địch Võ Đài', p => p.champ, 1, 20], ['v2', 'Bất bại', 'Vô địch Võ Đài 10 lần', p => p.champ, 10, 60],
  ['w1', 'Điều ước', 'Gọi Rồng Mây 1 lần', p => p.wishes, 1, 15], ['s1', 'Chăm chỉ', 'Xong 10 việc vặt', p => p.sides, 10, 15], ['z1', 'Kiếp mới', 'Chuyển sinh 1 lần', p => p.re, 1, 50], ['z2', 'Luân hồi', 'Chuyển sinh 5 lần', p => p.re, 5, 150], ['p1', 'Thầy giỏi', 'Đệ tử đạt Chiến Thần', p => p.pet ? realm(p.pet.sm) : 0, 6, 20],
];
/* Sự kiện Giáng Sinh: 15/12 đến 5/1 */
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const XMAS = (() => { const d = new Date(), m = d.getMonth() + 1, n = d.getDate(); return m === 12 && n >= 15 || m === 1 && n <= 5; })();
const SKINS = {
  nonla: { n: 'Hiệp Khách Nón Lá', gem: 20, b: { dmg: 6 }, look: { hair: 'nonla', top: '#6b4a2b', pants: '#3a2b52', belt: '#ffd23f', scarf: '#2f8f4e', cape: null, plate: null } },
  noel: { n: 'Ông Già Tuyết', gem: 25, b: { gold: 15 }, look: { hair: 'noel', top: '#d8323c', pants: '#d8323c', belt: '#1d1330', scarf: '#ffffff', cape: null, plate: null, beard: '#ffffff' } },
  lan: { n: 'Lân Sư Hội', gem: 35, b: { hp: 12 }, look: { hair: 'lan', hairC: '#ff4f3c', top: '#ffb52e', pants: '#ff4f3c', belt: '#ffffff', scarf: null, cape: '#ff4f3c', plate: null } },
  thep: { n: 'Giáp Thép Xanh', gem: 45, b: { hp: 8, dmg: 8 }, look: { hair: 'helm', hairC: '#4a7fd0', top: '#4a7fd0', pants: '#2b3350', belt: '#8ff0ff', scarf: null, cape: null, plate: '#dbe9f7' } },
  sao: { n: 'Vương Bào Thất Tinh', gem: 0, wish: 1, b: { hp: 15, dmg: 15, ki: 15 }, look: { hair: 'crown', hairC: '#ffd23f', top: '#5b2f9a', pants: '#2a1745', belt: '#ffd23f', scarf: null, cape: '#ff5aa0', plate: '#ffd23f' } },
};

/* ---------- Nhân vật phụ ---------- */
const NPCS = {
  truong: { n: 'Già Làng', look: { skin: '#eab98c', hair: 'bun', hairC: '#f1eef5', top: '#8a3b5c', pants: '#4a2b45', belt: '#ffd23f', boot: '#4a2b45', beard: '#f1eef5', staff: '#8a5a34' } },
  shop: { n: 'Cô Mận', look: { skin: '#f6c79a', hair: 'long', hairC: '#4a2a20', top: '#ff8fa3', pants: '#fff2dc', belt: '#c62f5a', boot: '#8a3b5c', eye: '#5a2f1a' } },
  tai: { n: 'Trọng Tài', look: { skin: '#e8b58a', hair: 'band', hairC: '#22202c', top: '#fff2dc', pants: '#22202c', belt: '#e0452f', boot: '#22202c', scarf: '#e0452f' } },
  ren: { n: 'Bác Đe', look: { skin: '#b87a52', hair: 'band', hairC: '#22202c', top: '#5b4a3a', pants: '#3a3040', belt: '#ffb52e', boot: '#22202c', beard: '#22202c', staff: '#8d9ab0' } },
};

const HELP = [
  ['Di chuyển', 'A D hoặc ← →. Trên điện thoại: kéo cần bên trái.'],
  ['Nhảy, bay', 'W hoặc ↑ để nhảy, giữ thêm trên không để bay (tốn KI).'],
  ['Đánh thường', 'J hoặc phím cách, giữ để đánh liên tục.'],
  ['Kỹ năng', 'Phím 1 đến 5 dùng chiêu của bộ đang chọn, Q đổi bộ, R Thăng Hoa. Xếp lại chiêu trong mục Kỹ năng.'],
  ['Hạt Linh', 'K để hồi HP và KI.'],
  ['Nói chuyện, qua cổng', 'E, hoặc chạm vào nhân vật.'],
  ['Lướt né', 'Shift hoặc L. Né đúng lúc sẽ không mất máu.'],
  ['Quái Tinh Anh', 'To hơn, viền vàng, đánh đau hơn. Luôn rơi trang bị, đá và hồng ngọc. Ban đêm xuất hiện nhiều gấp đôi.'],
  ['Liên hoàn', 'Đánh liên tục để tăng chuỗi, tối đa +15% sát thương. Trúng đòn nặng là mất chuỗi.'],
  ['Chuyển sinh', 'Xong hết nhiệm vụ chính rồi gặp Già Làng. Chơi lại từ đầu, giữ hồng ngọc, trang phục, thú cưỡi; mạnh hơn vĩnh viễn.'],
  ['Hợp thể', 'G, khi có đệ tử. Cộng sức hai thầy trò trong 45 giây.'],
  ['Bản đồ', 'Khung nhỏ góc phải. Bấm vào (hoặc phím M) để mở bản đồ lớn, chạm chỗ nào nhân vật tự chạy tới đó.'],
  ['Tinh linh', 'Bay theo bạn, tự đánh quái và tung tuyệt kỹ. Kết bạn với tinh linh hoang ở 6 bản đồ, đủ cấp 15 và 35 thì tiến hóa.'],
  ['Đổi mục tiêu', 'Tab, hoặc chạm vào quái.'],
  ['Tự đánh', 'F. Nhân vật tự tìm quái, dùng chiêu và hồi máu.'],
  ['Mở nhanh', 'C nhân vật, B túi đồ, N kỹ năng, T tinh linh, V nhiệm vụ, M bản đồ, Esc đóng.'],
];

/* ---------- Tiện ích ---------- */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
function rng(seed) { let s = 0; for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function fmt(n) {
  n = Math.floor(n); if (n < 0) return '-' + fmt(-n);
  const f = (v, u) => (v >= 100 ? Math.floor(v) : Math.floor(v * 10) / 10).toString().replace('.', ',') + u;
  return n < 1e4 ? n.toString().replace(/\B(?=(\d{3})+$)/g, '.') : n < 1e6 ? f(n / 1e3, 'k') : n < 1e9 ? f(n / 1e6, 'tr') : n < 1e13 ? f(n / 1e9, ' tỷ') : f(n / 1e12, ' ng.tỷ');
}
function shade(hex, k) { const n = parseInt(hex.slice(1), 16), t = k < 0 ? 0 : 255, p = Math.abs(k), f = v => Math.round(lerp(v, t, p)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; }
function realm(sm) { let i = 0; while (REALMS[i + 1] && sm >= REALMS[i + 1][0]) i++; return i; }
