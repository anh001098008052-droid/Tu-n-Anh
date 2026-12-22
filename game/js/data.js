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
    { n: 'Sóng Lam', t: 'beam', mul: 2.6, ki: .1, cd: 4, sm: 250, range: 330, c: '#5fc8ff', d: 'Luồng năng lượng xuyên mọi quái trên đường bắn.' },
    { n: 'Chớp Thái Dương', t: 'stun', mul: .8, ki: .12, cd: 14, sm: 5000, range: 230, c: '#fff3a0', d: 'Lóa sáng, làm choáng quái xung quanh.' },
    { n: 'Cầu Sinh Mệnh', t: 'bomb', mul: 6.5, ki: .3, cd: 22, sm: 40000, range: 380, c: '#8fe6ff', d: 'Gom năng lượng thành quả cầu lớn rồi giáng xuống mục tiêu.' },
    { n: 'Thăng Hoa', t: 'form', mul: 1.35, ki: .25, cd: 60, sm: 600000, dur: 30, c: '#6fd8ff', d: 'Hóa dạng tóc bạc trong 30 giây, tăng mạnh sát thương.' },
  ],
  luc: [
    { n: 'Roi Dây Leo', t: 'melee', mul: .95, ki: .01, cd: .46, sm: 0, range: 92, c: '#a6f06a', d: 'Quất roi tầm trung, xa hơn đòn đấm.' },
    { n: 'Tia Xoắn', t: 'bolt', mul: 2.4, ki: .07, cd: 3, sm: 250, range: 380, pierce: 5, c: '#d7a6ff', d: 'Tia xoắn xuyên qua tối đa 5 quái.' },
    { n: 'Hồi Xuân', t: 'heal', mul: .3, ki: .16, cd: 14, sm: 5000, range: 0, c: '#7dffb0', d: 'Hồi máu cho bản thân và đệ tử.' },
    { n: 'Rừng Gai', t: 'spikes', mul: 4.6, ki: .26, cd: 18, sm: 40000, range: 300, c: '#8fd14a', d: 'Gai đâm lên dọc mặt đất về hai phía.' },
    { n: 'Thăng Hoa', t: 'form', mul: 1.35, ki: .25, cd: 60, sm: 600000, dur: 30, c: '#a6f06a', d: 'Nở hoa vàng trong 30 giây, tăng mạnh sát thương.' },
  ],
  xich: [
    { n: 'Quyền Hỏa', t: 'melee', mul: 1.08, ki: .012, cd: .48, sm: 0, range: 58, c: '#ff9a3c', d: 'Cú đấm bọc lửa, nặng và chắc.' },
    { n: 'Liên Châu Hỏa', t: 'multi', mul: .8, ki: .1, cd: 4, sm: 250, range: 340, shots: 5, c: '#ff7a3c', d: 'Bắn liên tiếp 5 quả cầu lửa đuổi mục tiêu.' },
    { n: 'Khiên Nhiệt', t: 'shield', mul: .65, ki: .15, cd: 20, sm: 5000, dur: 7, range: 0, c: '#ffc46b', d: 'Giảm 65% sát thương nhận vào trong 7 giây.' },
    { n: 'Bộc Phá', t: 'nova', mul: 5.4, ki: .32, cd: 20, sm: 40000, range: 210, c: '#ff5a3c', d: 'Phát nổ quanh thân, hất văng quái.' },
    { n: 'Thăng Hoa', t: 'form', mul: 1.42, ki: .25, cd: 60, sm: 600000, dur: 30, c: '#ffb52e', d: 'Tóc bùng lửa trong 30 giây, tăng mạnh sát thương.' },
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
};
const MAPS = {
  lam0: { n: 'Làng Gió Biển', th: 'village_lam', w: 1720, village: 1 },
  lam1: { n: 'Đồng Cỏ Lam', th: 'meadow', w: 2200, tier: 0, mobs: ['oc', 'tho'], need: 1 },
  lam2: { n: 'Rừng Nấm Già', th: 'shroom', w: 2400, tier: 1, mobs: ['nam', 'tho'], need: 4 },
  lam3: { n: 'Hang Pha Lê', th: 'crystal', w: 2400, tier: 2, mobs: ['doi', 'cua'], boss: 'cuachua', need: 6 },
  luc0: { n: 'Làng Rễ Cổ', th: 'village_luc', w: 1720, village: 1 },
  luc1: { n: 'Đầm Sen', th: 'swamp', w: 2200, tier: 0, mobs: ['ech', 'oc'], need: 1 },
  luc2: { n: 'Rừng Bào Tử', th: 'spore', w: 2400, tier: 1, mobs: ['bao', 'ruoi'], need: 4 },
  luc3: { n: 'Thung Lũng Dây Leo', th: 'vines', w: 2400, tier: 2, mobs: ['heo', 'reu'], boss: 'namvuong', need: 6 },
  xich0: { n: 'Làng Tro', th: 'village_xich', w: 1720, village: 1 },
  xich1: { n: 'Hẻm Đá Đỏ', th: 'canyon', w: 2200, tier: 0, mobs: ['than', 'oc'], need: 1 },
  xich2: { n: 'Bãi Dung Nham', th: 'lava', w: 2400, tier: 1, mobs: ['bo', 'than'], need: 4 },
  xich3: { n: 'Lò Rèn Cổ', th: 'forge', w: 2400, tier: 2, mobs: ['hoheo', 'daH'], boss: 'golem', need: 6 },
  thiet1: { n: 'Sa Mạc Thép', th: 'desert', w: 2600, tier: 3, mobs: ['bocap', 'drone'], need: 9 },
  thiet2: { n: 'Phố Đổ Nát', th: 'ruins', w: 2600, tier: 4, mobs: ['linh', 'drone'], need: 11 },
  thiet3: { n: 'Căn Cứ Kền Kền', th: 'factory', w: 2600, tier: 5, mobs: ['bot2', 'linh'], boss: 'kenken', need: 12 },
  bang1: { n: 'Đèo Tuyết Trắng', th: 'snow', w: 2600, tier: 6, mobs: ['soi', 'bong'], need: 14 },
  bang2: { n: 'Hồ Gương', th: 'icelake', w: 2600, tier: 7, mobs: ['hon', 'soi'], need: 16 },
  bang3: { n: 'Cung Hàn Nha', th: 'icepal', w: 2600, tier: 8, mobs: ['daB', 'hon'], boss: 'bangde', need: 17 },
  hu1: { n: 'Quần Đảo Trôi', th: 'voidisle', w: 2800, tier: 9, mobs: ['hon2', 'soi2'], need: 19 },
  hu2: { n: 'Phế Tích Sao', th: 'voidruin', w: 2800, tier: 10, mobs: ['mat', 'daV'], need: 21 },
  hai1: { n: 'Vườn San Hô', th: 'reef', w: 2800, tier: 11.2, mobs: ['ca', 'sua', 'cuaB'], need: 24 },
  hai2: { n: 'Vực Sáng', th: 'abyss', w: 2800, tier: 11.5, mobs: ['sua2', 'caD', 'cuaB'], need: 25 },
  hai3: { n: 'Long Cung', th: 'abyss', w: 2600, tier: 11.8, mobs: ['caD', 'sua2'], boss: 'longvuong', need: 26 },
  hu3: { n: 'Đền Thất Tinh', th: 'temple', w: 2600, tier: 11, mobs: ['daV', 'hon2'], boss: 'hacdieu', need: 22 },
  thap: { n: 'Tháp Vô Tận', th: 'temple', w: 1300, tower: 1 },
  vodai: { n: 'Võ Đài', th: 'arena', w: 1040, arena: 1 },
};
for (const p in PLANETS) PLANETS[p].maps.forEach((m, i, a) => Object.assign(MAPS[m], { id: m, planet: p, prev: a[i - 1], next: a[i + 1] }));
MAPS.thap.id = 'thap'; MAPS.vodai.id = 'vodai';

/* ---------- Công thức theo bậc ---------- */
const F = {
  mobHp: t => 45 * 2.55 ** t, mobDmg: t => 12 * 2.5 ** t, mobTn: t => 26 * 4.5 ** t, mobGold: t => 14 * 2 ** t,
  stat: { hp: n => 120 * 1.08 ** n, ki: n => 80 * 1.08 ** n, dmg: n => 12 * 1.08 ** n },
  statCost: n => Math.round(15 * (1 + n * .04) * 1.08 ** (2 * n)),
  skillCost: (i, lv) => Math.round([60, 200, 2500, 20000, 300000][i] * 3.2 ** lv),
  gear: { ao: t => 1.7 * 2.1 ** t, quan: t => 60 * 2.1 ** t, gang: t => 6 * 2.2 ** t, giay: t => 40 * 2.05 ** t, bua: t => 3 + t * 1.2 },
  gearPrice: t => Math.round(120 * 2.3 ** t / 10) * 10,
  upCost: (t, p) => Math.round(60 * 2 ** t * (1 + p)), upStone: p => 1 + Math.floor(p * 1.3), upRate: p => [1, .9, .8, .65, .5, .4, .3, .22, .16, .12][p],
};
const PLUS_MAX = 10;
const SLOTS = { ao: ['Áo', 'Giáp'], quan: ['Quần', 'HP'], gang: ['Găng', 'Sát thương'], giay: ['Giày', 'KI'], bua: ['Bùa', 'Chí mạng %'] };
const TIER_N = ['Vải Thô', 'Da Thú', 'Pha Lê', 'Đồng Cát', 'Thép Xanh', 'Hợp Kim', 'Tuyết Tơ', 'Băng Hồn', 'Hàn Ngọc', 'Tử Tinh', 'Tinh Vân', 'Thất Tinh'];
const TIER_C = ['#c9b08a', '#b8713f', '#4fb8e8', '#d8963c', '#4a7fd0', '#8d9ab0', '#eaf4ff', '#7fd0ff', '#4a68d8', '#a05cff', '#ff7ad0', '#ffd23f'];
const RARE = [['Thường', '#e6e0f0', 1], ['Tốt', '#7ddc6a', 1.12], ['Hiếm', '#5fb8ff', 1.28], ['Thần', '#ffb52e', 1.5]];
const OPTS = { hp: 'HP', ki: 'KI', dmg: 'Sát thương', crit: 'Chí mạng', gold: 'Vàng rơi', exp: 'Tiềm năng' };

/* ---------- Vật phẩm dùng ---------- */
const ITEMS = {
  hat: { n: 'Hạt Linh', d: 'Hồi 60% HP và KI. Phím K.', price: t => Math.round(30 * 2 ** t) },
  da: { n: 'Đá Cường Hóa', d: 'Dùng ở Thợ Rèn để nâng cấp trang bị.', price: t => 150 },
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
  shop: { n: 'Cô Tạp Hóa', look: { skin: '#f6c79a', hair: 'long', hairC: '#4a2a20', top: '#ff8fa3', pants: '#fff2dc', belt: '#c62f5a', boot: '#8a3b5c', eye: '#5a2f1a' } },
  tai: { n: 'Trọng Tài', look: { skin: '#e8b58a', hair: 'band', hairC: '#22202c', top: '#fff2dc', pants: '#22202c', belt: '#e0452f', boot: '#22202c', scarf: '#e0452f' } },
  ren: { n: 'Thợ Rèn', look: { skin: '#b87a52', hair: 'band', hairC: '#22202c', top: '#5b4a3a', pants: '#3a3040', belt: '#ffb52e', boot: '#22202c', beard: '#22202c', staff: '#8d9ab0' } },
};

/* ---------- Nhiệm vụ chính ---------- map H1..H3 = bản đồ quê nhà. rw: tn, vàng, ngọc, đồ */
const QUESTS = [
  { n: 'Gặp Già Làng', d: 'Nói chuyện với Già Làng trong làng.', t: 'talk', say: 'Tỉnh rồi à? Đêm qua bảy vì sao rơi khỏi trời. Đó là Thất Tinh Ngọc, ai gom đủ sẽ gọi được Rồng Mây. Ta sợ kẻ xấu đang đi tìm chúng trước.', rw: { tn: 120, gold: 100, hat: 5 } },
  { n: 'Khởi động', d: 'Hạ quái ở {H1}.', t: 'kill', map: 'H1', c: 5, say: 'Trước hết phải khỏe đã. Đi về bên phải, qua cổng làng là tới {H1}. Hạ 5 con quái rồi về đây.', rw: { tn: 250, gold: 150 } },
  { n: 'Khai mở tiềm năng', d: 'Mở mục Nhân vật, nâng chỉ số 5 lần.', t: 'stat', c: 5, say: 'Mỗi trận đánh cho con tiềm năng. Mở mục Nhân vật rồi dùng nó để tăng HP, KI hoặc sát thương. Nâng 5 lần xem sao.', rw: { tn: 300, gold: 200, gear: ['gang', 0, 1] } },
  { n: 'Dọn đường', d: 'Hạ quái ở {H1}.', t: 'kill', map: 'H1', c: 15, say: 'Ta tặng con đôi găng, nhớ mặc vào. Quái ngoài kia vẫn còn đông, dân làng không ra đồng được.', rw: { tn: 700, gold: 400, gear: ['ao', 0, 1] } },
  { n: 'Đi sâu hơn', d: 'Hạ quái ở {H2}.', t: 'kill', map: 'H2', c: 20, say: 'Có vệt sáng rơi về phía {H2}. Quái ở đó hung hơn, hãy mang theo Hạt Linh.', rw: { tn: 880, gold: 700, da: 5 } },
  { n: 'Lò rèn đỏ lửa', d: 'Cường hóa trang bị ở Thợ Rèn.', t: 'upgrade', c: 1, say: 'Đây là vài viên Đá Cường Hóa. Mang tới Thợ Rèn, bảo bác ấy nâng cấp một món đồ cho con.', rw: { tn: 1000, gold: 800, gear: ['quan', 1, 1] } },
  { n: 'Tiếng gầm trong hang', d: 'Hạ quái ở {H3}.', t: 'kill', map: 'H3', c: 30, say: 'Mặt đất rung lên từ {H3}. Hãy thăm dò trước, đừng vội chạm mặt kẻ trấn giữ ở cuối đường.', rw: { tn: 3600, gold: 1500, gem: 5 } },
  { n: 'Kẻ trấn giữ', d: 'Đánh bại {BH}.', t: 'boss', boss: 'BH', c: 1, say: 'Giờ con đủ sức rồi. Hạ {BH} ở cuối {H3}. Nó nuốt một viên ngọc nên mới to lớn như vậy.', rw: { tn: 7200, gold: 3000, star: 1 } },
  { n: 'Người đồng hành', d: 'Nói chuyện với Già Làng để nhận đệ tử.', t: 'talk', say: 'Một đứa trẻ tộc khác lạc tới làng, nằng nặc đòi theo con học võ. Hãy nhận nó làm đệ tử. Phi thuyền cũng đã sửa xong, con có thể bay tới Thiết Tinh.', rw: { tn: 3200, gold: 2000, pet: 1 } },
  { n: 'Đoàn quân thép', d: 'Hạ quái ở Sa Mạc Thép.', t: 'kill', map: 'thiet1', c: 35, say: 'Một đội quân máy đang đào bới Sa Mạc Thép để tìm ngọc. Lên phi thuyền, tới đó cản chúng lại.', rw: { tn: 20000, gold: 5000, gear: ['giay', 3, 2] } },
  { n: 'Thử thách tháp', d: 'Vượt tầng 5 Tháp Vô Tận.', t: 'tower', c: 5, say: 'Trong làng có lối vào Tháp Vô Tận. Vượt được tầng 5, con sẽ hiểu mình đang ở đâu.', rw: { tn: 36000, gold: 7000, da: 12, gem: 8 } },
  { n: 'Phố không người', d: 'Hạ quái ở Phố Đổ Nát.', t: 'kill', map: 'thiet2', c: 45, say: 'Dân Phố Đổ Nát bị bắt đi cả. Phá vòng vây của Lính Thép để mở đường vào căn cứ.', rw: { tn: 104000, gold: 11000, gear: ['ao', 4, 2] } },
  { n: 'Đại Tá Kền Kền', d: 'Đánh bại Đại Tá Kền Kền.', t: 'boss', boss: 'kenken', c: 1, say: 'Kẻ chỉ huy là Đại Tá Kền Kền. Hắn bắn rất xa, hãy bay lên để né rồi áp sát.', rw: { tn: 360000, gold: 25000, star: 1, gem: 10 } },
  { n: 'Lời khai', d: 'Nói chuyện với Già Làng.', t: 'talk', say: 'Kền Kền chỉ là tay sai. Hắn khai rằng đã nộp ngọc cho Băng Đế ở Băng Tinh. Mặc ấm vào, chuyến này dài đấy.', rw: { tn: 200000, gold: 15000, no: 2 } },
  { n: 'Bầy sói trắng', d: 'Hạ quái ở Đèo Tuyết Trắng.', t: 'kill', map: 'bang1', c: 45, say: 'Đèo Tuyết Trắng là cửa ngõ Băng Tinh. Sói ở đó tấn công ngay khi thấy người.', rw: { tn: 2e6, gold: 40000, da: 18, gear: ['gang', 6, 2] } },
  { n: 'Rèn tới cùng', d: 'Có một món trang bị đạt +5.', t: 'plus', c: 5, say: 'Vũ khí thường không xuyên nổi lớp băng cổ. Hãy rèn một món lên +5.', rw: { tn: 2.4e6, gold: 50000, da: 25 } },
  { n: 'Mặt hồ nói dối', d: 'Hạ quái ở Hồ Gương.', t: 'kill', map: 'bang2', c: 55, say: 'Hồ Gương giam những linh hồn không về được. Giải thoát cho chúng.', rw: { tn: 9.6e6, gold: 80000, gear: ['quan', 7, 2] } },
  { n: 'Băng Đế Hàn Nha', d: 'Đánh bại Băng Đế Hàn Nha.', t: 'boss', boss: 'bangde', c: 1, say: 'Cung Hàn Nha ở cuối đường. Băng Đế càng mất máu càng đánh nhanh, hãy giữ chiêu mạnh cho đoạn cuối.', rw: { tn: 3.6e7, gold: 160000, star: 1, gem: 15 } },
  { n: 'Kẻ đứng sau', d: 'Nói chuyện với Già Làng.', t: 'talk', say: 'Vậy là Hắc Diệu. Ngày xưa hắn cũng là học trò của ta, muốn dùng điều ước để xóa cả bầu trời. Lỗi này của ta, nhưng ta già rồi.', rw: { tn: 1.6e7, gold: 90000, tri: 2 } },
  { n: 'Vượt Hư Không', d: 'Hạ quái ở Quần Đảo Trôi.', t: 'kill', map: 'hu1', c: 55, say: 'Phi thuyền đã đủ sức vào Hư Không. Đi qua Quần Đảo Trôi để tìm lối tới ngôi đền.', rw: { tn: 2e8, gold: 300000, gear: ['ao', 9, 3] } },
  { n: 'Đỉnh tháp', d: 'Vượt tầng 25 Tháp Vô Tận.', t: 'tower', c: 25, say: 'Hãy lên tầng 25 của tháp. Nơi đó mô phỏng sức ép của Hư Không.', rw: { tn: 2.4e8, gold: 350000, da: 40, gem: 20 } },
  { n: 'Phế tích cuối cùng', d: 'Hạ quái ở Phế Tích Sao.', t: 'kill', map: 'hu2', c: 65, say: 'Chỉ còn Phế Tích Sao chắn giữa con và Hắc Diệu.', rw: { tn: 9.6e8, gold: 600000, gear: ['gang', 10, 3] } },
  { n: 'Hắc Diệu', d: 'Đánh bại Hắc Diệu.', t: 'boss', boss: 'hacdieu', c: 1, say: 'Đi đi con. Nhớ rằng con không đánh để thắng hắn, con đánh để bầu trời còn sao.', rw: { tn: 4e9, gold: 1500000, star: 1, gem: 50 } },
  { n: 'Bầu trời đủ sao', d: 'Nói chuyện với Già Làng.', t: 'talk', say: 'Bảy vì sao đã về trời. Từ nay làng này có người canh giữ rồi. Tháp vẫn còn cao, thợ săn ngọc vẫn còn lảng vảng, con cứ đi tiếp khi nào muốn.', rw: { tn: 4e9, gold: 2000000, gem: 77 } },
  { n: 'Tiếng gọi dưới sâu', d: 'Hạ quái ở Vườn San Hô.', t: 'kill', map: 'hai1', c: 60, say: 'Con tưởng xong rồi à? Ta cũng tưởng thế. Đêm qua biển rút ra xa, dưới đáy có ánh sáng lạ. Phi thuyền giờ lặn được đến Hải Tinh rồi.', rw: { tn: 6e9, gold: 2500000, gem: 20 } },
  { n: 'Vực không đáy', d: 'Hạ quái ở Vực Sáng.', t: 'kill', map: 'hai2', c: 70, say: 'Vực Sáng nằm dưới vườn san hô. Càng xuống sâu càng sáng, nghĩa là có thứ gì đó đang tỉnh dậy.', rw: { tn: 1.2e10, gold: 4000000, gear: ['bua', 11, 3], gem: 20 } },
  { n: 'Long Vương Hải Uyên', d: 'Đánh bại Long Vương Hải Uyên.', t: 'boss', boss: 'longvuong', c: 1, say: 'Long Vương canh ngọc từ trước khi có làng. Ông ấy tin loài người sẽ lại làm vỡ bầu trời. Con phải thắng thì ông ấy mới chịu nghe.', rw: { tn: 3e10, gold: 8000000, star: 1, gem: 60 } },
  { n: 'Lời hẹn với biển', d: 'Nói chuyện với Già Làng.', t: 'talk', say: 'Long Vương đã nhận lời canh biển, còn con canh trời. Đời này con đi hết đường rồi. Nếu muốn đi lại từ đầu, cứ đến nói với ta.', rw: { tn: 1e10, gem: 100 } },
];
const HELP = [
  ['Di chuyển', 'A D hoặc ← →. Trên điện thoại: kéo cần bên trái.'],
  ['Nhảy, bay', 'W hoặc ↑ để nhảy, giữ thêm trên không để bay (tốn KI).'],
  ['Đánh thường', 'J hoặc phím cách, giữ để đánh liên tục.'],
  ['Kỹ năng', 'Phím 2, 3, 4, 5.'],
  ['Hạt Linh', 'K để hồi HP và KI.'],
  ['Nói chuyện, qua cổng', 'E, hoặc chạm vào nhân vật.'],
  ['Lướt né', 'Shift hoặc L. Né đúng lúc sẽ không mất máu.'],
  ['Quái Tinh Anh', 'To hơn, viền vàng, đánh đau hơn. Luôn rơi trang bị, đá và hồng ngọc. Ban đêm xuất hiện nhiều gấp đôi.'],
  ['Liên hoàn', 'Đánh liên tục để tăng chuỗi, tối đa +15% sát thương. Trúng đòn nặng là mất chuỗi.'],
  ['Chuyển sinh', 'Xong hết nhiệm vụ chính rồi gặp Già Làng. Chơi lại từ đầu, giữ hồng ngọc, trang phục, thú cưỡi; mạnh hơn vĩnh viễn.'],
  ['Hợp thể', 'G, khi có đệ tử. Cộng sức hai thầy trò trong 45 giây.'],
  ['Đổi mục tiêu', 'Tab, hoặc chạm vào quái.'],
  ['Tự đánh', 'F. Nhân vật tự tìm quái, dùng chiêu và hồi máu.'],
  ['Mở nhanh', 'C nhân vật, B túi đồ, M bản đồ, Esc đóng.'],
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
