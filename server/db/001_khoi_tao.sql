-- Lược đồ gốc. Thời gian là mili giây UTC. Tiền thật là số nguyên đồng (VND), không dùng số thực.
CREATE TABLE accounts (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE,                 -- NULL sau khi người chơi xóa tài khoản
  name TEXT NOT NULL,
  pass TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','locked','deleted')),
  lock_reason TEXT,
  terms_ver TEXT NOT NULL,
  created_at INTEGER NOT NULL
) STRICT;

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,       -- chỉ lưu mã băm, lộ cơ sở dữ liệu cũng không dùng được phiên
  account_id TEXT NOT NULL REFERENCES accounts(id),
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
) STRICT;
CREATE INDEX sessions_acc ON sessions(account_id);

CREATE TABLE staff (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner','admin','gm','support','readonly')),
  pass TEXT NOT NULL,
  totp_enc TEXT,                     -- bí mật xác thực hai bước, mã hóa AES-256-GCM
  totp_on INTEGER NOT NULL DEFAULT 0,
  totp_step INTEGER NOT NULL DEFAULT 0, -- chặn dùng lại cùng một mã
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','disabled')),
  created_at INTEGER NOT NULL
) STRICT;
-- cả hệ thống chỉ có đúng một chủ dự án
CREATE UNIQUE INDEX one_owner ON staff(role) WHERE role = 'owner';

CREATE TABLE staff_sessions (
  token_hash TEXT PRIMARY KEY,
  staff_id TEXT NOT NULL REFERENCES staff(id),
  csrf TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
) STRICT;

CREATE TABLE wallets (
  account_id TEXT NOT NULL REFERENCES accounts(id),
  cur TEXT NOT NULL CHECK (cur IN ('vang','ngoc','da','tinh')),
  balance INTEGER NOT NULL DEFAULT 0 CHECK (balance >= 0),
  PRIMARY KEY (account_id, cur)
) STRICT;

-- sổ cái: chỉ ghi thêm. Số dư luôn dựng lại được từ đây
CREATE TABLE ledger (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id TEXT NOT NULL REFERENCES accounts(id),
  cur TEXT NOT NULL,
  delta INTEGER NOT NULL CHECK (delta <> 0),
  after INTEGER NOT NULL,
  reason TEXT NOT NULL,
  ref TEXT,
  actor TEXT NOT NULL,
  at INTEGER NOT NULL
) STRICT;
CREATE INDEX ledger_acc ON ledger(account_id, id);
CREATE TRIGGER ledger_no_update BEFORE UPDATE ON ledger BEGIN SELECT RAISE(ABORT, 'so cai chi ghi them'); END;
CREATE TRIGGER ledger_no_delete BEFORE DELETE ON ledger BEGIN SELECT RAISE(ABORT, 'so cai chi ghi them'); END;

CREATE TABLE items (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id),
  slot TEXT NOT NULL,
  tier INTEGER NOT NULL CHECK (tier BETWEEN 0 AND 11),
  rar INTEGER NOT NULL CHECK (rar BETWEEN 0 AND 9),
  source TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  removed_at INTEGER,
  removed_why TEXT
) STRICT;
CREATE INDEX items_acc ON items(account_id);

-- cấp cường hóa gắn với ô, giống trong game
CREATE TABLE slots (
  account_id TEXT NOT NULL REFERENCES accounts(id),
  slot TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 0 CHECK (level BETWEEN 0 AND 30),
  pity REAL NOT NULL DEFAULT 0,
  item_id TEXT REFERENCES items(id),
  PRIMARY KEY (account_id, slot)
) STRICT;

CREATE TABLE enhance_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id TEXT NOT NULL,
  slot TEXT NOT NULL,
  level INTEGER NOT NULL,
  rate REAL NOT NULL,
  roll REAL NOT NULL,
  sure INTEGER NOT NULL,
  ok INTEGER NOT NULL,
  idem TEXT NOT NULL,
  at INTEGER NOT NULL,
  UNIQUE (account_id, idem)
) STRICT;

-- bản lưu tiến trình do máy người chơi gửi lên: KHÔNG phải nguồn đáng tin cho tiền tệ hay đồ trả phí
CREATE TABLE saves (
  account_id TEXT NOT NULL REFERENCES accounts(id),
  slot INTEGER NOT NULL CHECK (slot BETWEEN 0 AND 2),
  rev INTEGER NOT NULL,
  data TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (account_id, slot, rev)
) STRICT;

CREATE TABLE products (
  sku TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('trang_phuc','thu_cuoi','pet','canh','hieu_ung','battle_pass','ve_thang')),
  name TEXT NOT NULL,
  descr TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price > 0),
  days INTEGER,                      -- NULL: dùng mãi
  active INTEGER NOT NULL DEFAULT 0
) STRICT;

CREATE TABLE orders (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id),
  sku TEXT NOT NULL REFERENCES products(sku),
  amount INTEGER NOT NULL,
  provider TEXT NOT NULL CHECK (provider = 'sandbox'),  -- gỡ ràng buộc này chỉ khi chủ dự án duyệt thanh toán thật
  status TEXT NOT NULL CHECK (status IN ('pending','fulfilled','refunded','cancelled')),
  idem TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (account_id, idem)
) STRICT;

CREATE TABLE payment_events (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  type TEXT NOT NULL,
  at INTEGER NOT NULL
) STRICT;

CREATE TABLE entitlements (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id),
  sku TEXT NOT NULL REFERENCES products(sku),
  source TEXT NOT NULL,
  granted_at INTEGER NOT NULL,
  expires_at INTEGER,
  revoked_at INTEGER
) STRICT;
CREATE INDEX ent_acc ON entitlements(account_id);

-- nhật ký quản trị: mỗi dòng chứa mã băm của dòng trước, sửa một dòng là đứt chuỗi
CREATE TABLE audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at INTEGER NOT NULL,
  actor_id TEXT NOT NULL,
  actor TEXT NOT NULL,
  role TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT,
  reason TEXT,
  detail TEXT,
  prev TEXT NOT NULL,
  hash TEXT NOT NULL
) STRICT;
CREATE TRIGGER audit_no_update BEFORE UPDATE ON audit BEGIN SELECT RAISE(ABORT, 'nhat ky chi ghi them'); END;
CREATE TRIGGER audit_no_delete BEFORE DELETE ON audit BEGIN SELECT RAISE(ABORT, 'nhat ky chi ghi them'); END;

INSERT INTO products (sku, kind, name, descr, price, days, active) VALUES
 ('tp_lam_tinh',  'trang_phuc', 'Áo Choàng Lam Tinh', 'Đổi ngoại hình, không cộng chỉ số.', 49000, NULL, 1),
 ('tc_ho_van',    'thu_cuoi',   'Vân Hổ', 'Thú cưỡi, tốc độ bằng thú cưỡi có sẵn trong game.', 79000, NULL, 1),
 ('pet_den_long', 'pet',        'Đèn Lồng Nhỏ', 'Bay theo người, không tham gia đánh.', 39000, NULL, 1),
 ('canh_giay',    'canh',       'Cánh Giấy Dó', 'Diện mạo cánh, giữ chỉ số của cánh đang mặc.', 59000, NULL, 1),
 ('hu_muc',       'hieu_ung',   'Vệt Mực Tàu', 'Đổi hình vệt chém, không đổi sát thương hay tầm đánh.', 45000, NULL, 1),
 ('bp_mua1',      'battle_pass','Sổ Hành Trình Mùa 1', 'Mở nhánh phần thưởng ngoại hình trong 60 ngày.', 99000, 60, 1),
 ('ve_thang',     've_thang',   'Vé Tháng', 'Đổi khung tên và biểu cảm trong 30 ngày.', 49000, 30, 1);
