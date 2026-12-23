import test from 'node:test';
import assert from 'node:assert/strict';
import { boot } from './chung.js';
import * as eco from '../src/economy.js';
import { ENH } from '../src/gamecfg.js';
import { loadConfig } from '../src/config.js';

test('tài khoản: đăng ký, đăng nhập, mật khẩu không lưu thô', async t => {
  const s = await boot(); t.after(s.close); const a = await s.nguoi('a');
  assert.equal((await a.go('GET', '/api/toi')).b.id, a.id);
  assert.equal((await s.call('POST', '/api/dang-ky', { email: 'A@vidu.test', password: 'mat-khau-dai-1', name: 'Bé', terms: true })).st, 409);
  assert.equal((await s.call('POST', '/api/dang-ky', { email: 'b@vidu.test', password: 'ngan', name: 'Bé', terms: true })).st, 400);
  assert.equal((await s.call('POST', '/api/dang-ky', { email: 'b@vidu.test', password: 'mat-khau-dai-1', name: 'Bé' })).b.error, 'dieu_khoan');
  assert.equal((await s.call('POST', '/api/dang-nhap', { email: 'a@vidu.test', password: 'sai-mat-khau' })).st, 401);
  const r = await s.call('POST', '/api/dang-nhap', { email: 'a@vidu.test', password: 'mat-khau-dai-1' }); assert.equal(r.st, 200); assert.equal(r.b.token, undefined); assert.match(r.ck[0], /HttpOnly; SameSite=Strict/);
  const dump = JSON.stringify([s.db.prepare('SELECT * FROM accounts').all(), s.db.prepare('SELECT * FROM sessions').all()]); assert.ok(!dump.includes('mat-khau-dai-1') && !dump.includes(a.h.authorization.slice(7)));
});
test('chặn dò mật khẩu và yêu cầu từ trang lạ', async t => {
  const s = await boot(); t.after(s.close); await s.nguoi('a'); let st; for (let i = 0; i < 10; i++) st = (await s.call('POST', '/api/dang-nhap', { email: 'a@vidu.test', password: 'x' })).st; assert.equal(st, 429);
  assert.equal((await s.call('POST', '/api/dang-ky', { email: 'c@vidu.test' }, { h: { origin: 'http://ke-xau.test' } })).st, 403);
  assert.equal((await s.call('POST', '/api/dang-ky', 'khong phai json')).st, 400); assert.equal((await s.call('GET', '/api/toi')).st, 401);
});
test('máy người chơi không tự đặt được tiền, đồ, giá', async t => {
  const s = await boot(); t.after(s.close); const a = await s.nguoi('a'), b = await s.nguoi('b');
  await a.go('POST', '/api/ban-luu', { slot: 0, rev: 0, data: { slot: 0, race: 'lam', gold: 1e12, gem: 1e9 } }); assert.deepEqual((await a.go('GET', '/api/toi')).b.wallet, { vang: 0, ngoc: 0, da: 0, tinh: 0 });
  const it = eco.giveItem(s.db, b.id, { slot: 'vk', tier: 1, rar: 1 }, 'thu'); assert.equal((await a.go('POST', '/api/mac', { item: it })).st, 404);
  const o = await a.go('POST', '/api/don-hang', { sku: 'canh_giay', idem: 'donhang001', price: 1, amount: 1 }); assert.equal(o.b.amount, 59000);
  assert.equal((await b.go('POST', '/api/sandbox/tra-tien', { order: o.b.id })).st, 404);
});
test('cường hóa: trừ đúng giá, gửi lặp không trừ hai lần, bảo hiểm 100 điểm chắc chắn thành công', async t => {
  const s = await boot(); t.after(s.close); const a = await s.nguoi('a'), it = eco.giveItem(s.db, a.id, { slot: 'vk', tier: 2, rar: 2 }, 'thu');
  assert.equal((await a.go('POST', '/api/cuong-hoa', { slot: 'vk', idem: 'lanthu001' })).b.error, 'trong'); await a.go('POST', '/api/mac', { item: it });
  assert.equal((await a.go('POST', '/api/cuong-hoa', { slot: 'vk', idem: 'lanthu001' })).b.error, 'khong_du');
  eco.move(s.db, a.id, 'vang', 5e7, 'thu', null, 'thu'); eco.move(s.db, a.id, 'da', 5000, 'thu', null, 'thu'); eco.move(s.db, a.id, 'tinh', 500, 'thu', null, 'thu');
  const x = (await a.go('POST', '/api/cuong-hoa', { slot: 'vk', idem: 'lanthu002' })).b, y = (await a.go('POST', '/api/cuong-hoa', { slot: 'vk', idem: 'lanthu002' })).b; assert.equal(x.to, 1); assert.equal(y.again, true); assert.equal(y.wallet.vang, 5e7 - ENH.row[0][1]);
  for (let i = 0; i < 2; i++) eco.enhance(s.db, a.id, 'vk', 'tay-' + i + '-xxxx', () => 0); let n = 0, r; do { r = eco.enhance(s.db, a.id, 'vk', 'hong-' + n + '-xxxx', () => 99.9); n++; } while (!r.ok); assert.equal(r.sure, true); assert.equal(n, Math.ceil(100 / ENH.row[3][4]) + 1);
  assert.equal(eco.reconcile(s.db).length, 0); assert.throws(() => s.db.exec('UPDATE ledger SET delta=1'), /chi ghi them/); assert.throws(() => s.db.exec('DELETE FROM ledger'), /chi ghi them/);
});
test('cường hóa: tỉ lệ thật khớp bảng', () => { /* 40.000 lần quay của nguồn ngẫu nhiên mật mã */
  return import('../src/crypto.js').then(({ roll100 }) => { for (const r of [22, 50, 3]) { let k = 0; for (let i = 0; i < 40000; i++) k += roll100() < r; const p = r / 100, sd = Math.sqrt(p * (1 - p) / 40000); assert.ok(Math.abs(k / 40000 - p) < 5 * sd, `${r}% đo được ${k / 400}%`); } });
});
test('cửa hàng Sandbox: chữ ký, giao một lần, hoàn thì thu lại', async t => {
  const s = await boot(); t.after(s.close); const { signEvent, webhook, refund } = await import('../src/shop.js'); const a = await s.nguoi('a');
  const o = (await a.go('POST', '/api/don-hang', { sku: 'bp_mua1', idem: 'donhang002' })).b, raw = JSON.stringify({ id: 'e1', type: 'paid', order: o.id, amount: o.amount, currency: 'VND' }), hook = (r, g) => s.call('POST', '/webhook/sandbox', r, { h: { 'x-signature': g } });
  assert.equal((await hook(raw, 't=1,v1=' + '0'.repeat(64))).st, 401); assert.equal((await hook(raw.replace('99000', '1'), signEvent(s.cfg.sandboxSecret, raw))).st, 401); assert.equal((await hook(raw, signEvent(s.cfg.sandboxSecret, raw, Date.now() - 6e5))).st, 401);
  const low = raw.replace('99000', '1').replace('e1', 'e0'); assert.equal((await hook(low, signEvent(s.cfg.sandboxSecret, low))).b.error, 'so_tien');
  assert.equal((await hook(raw, signEvent(s.cfg.sandboxSecret, raw))).st, 200); assert.equal((await hook(raw, signEvent(s.cfg.sandboxSecret, raw))).b.again, true); assert.equal((await a.go('GET', '/api/toi')).b.owned.length, 1);
  assert.equal(webhook(s.db, s.cfg, raw.replace('e1', 'e2'), signEvent(s.cfg.sandboxSecret, raw.replace('e1', 'e2'))).ok, true); assert.equal((await a.go('GET', '/api/toi')).b.owned.length, 1); refund(s.db, o.id); assert.equal((await a.go('GET', '/api/toi')).b.owned.length, 0);
});
test('bản lưu: máy cũ không ghi đè bản mới, giữ 10 bản', async t => {
  const s = await boot(); t.after(s.close); const a = await s.nguoi('a'); for (let i = 0; i < 13; i++) assert.equal((await a.go('POST', '/api/ban-luu', { slot: 1, rev: i, data: { slot: 1, race: 'lam', i } })).b.rev, i + 1);
  assert.equal((await a.go('POST', '/api/ban-luu', { slot: 1, rev: 4, data: { slot: 1, race: 'lam' } })).st, 409); assert.equal((await a.go('GET', '/api/ban-luu')).b[0].data.i, 12); assert.equal(s.db.prepare('SELECT COUNT(*) c FROM saves').get().c, 10);
});
const LUU = (slot, o = {}) => ({ v: 1, slot, race: 'xich', name: 'Khoai', sm: 10, q: 2, ...o });
test('bản lưu: hồ sơ thử của Codex không lên được máy chủ', async t => {
  const s = await boot(); t.after(s.close); const a = await s.nguoi('a'), put = d => a.go('POST', '/api/ban-luu', { slot: 0, rev: 0, data: d });
  for (const d of [LUU('forgePilot2', { forgeBeatV1: 5 }), LUU(0, { thu: 1 }), LUU(1), LUU(undefined)]) { const r = await put(d); assert.equal(r.st, 422); assert.equal(r.b.error, 'ban_thu'); }
  assert.equal((await a.go('POST', '/api/ban-luu', { slot: 'forgePilot2', rev: 0, data: LUU('forgePilot2') })).st, 400); assert.equal((await put(LUU(0, { race: 'la' }))).st, 400);
  for (const v of ['abc', 99, -1, 1.5, null]) assert.equal((await put(LUU(0, { forgeBeatV1: v }))).st, 400); assert.equal(s.db.prepare('SELECT COUNT(*) c FROM saves').get().c, 0); assert.equal((await put(LUU(0, { forgeBeatV1: 4 }))).b.rev, 1);
});
test('bản lưu: hai máy xung đột, gửi lại, khôi phục', async t => {
  const s = await boot(); t.after(s.close); const a = await s.nguoi('a'), b = await s.nguoi('b'), put = (rev, o) => a.go('POST', '/api/ban-luu', { slot: 0, rev, data: LUU(0, o) });
  assert.equal((await put(0, { sm: 100 })).b.rev, 1); assert.equal((await put(1, { sm: 200 })).b.rev, 2);
  const x = await put(1, { sm: 150 }); assert.equal(x.st, 409); assert.deepEqual([x.b.server.rev, x.b.server.sm, x.b.server.name], [2, 200, 'Khoai']); assert.equal((await a.go('GET', '/api/ban-luu')).b[0].data.sm, 200);
  const again = await put(1, { sm: 200 }); assert.deepEqual([again.st, again.b.rev, again.b.again], [200, 2, true]); assert.equal((await put(9, {})).st, 409);
  const both = await Promise.all([put(2, { sm: 301 }), put(2, { sm: 302 })]); assert.deepEqual(both.map(r => r.st).sort(), [200, 409]);
  const h = (await a.go('GET', '/api/ban-luu/lich-su?slot=0')).b; assert.deepEqual(h.map(r => r.rev), [3, 2, 1]); assert.equal(h[2].sm, 100);
  const k = await a.go('POST', '/api/ban-luu/khoi-phuc', { slot: 0, rev: 3, from: 1 }); assert.deepEqual([k.b.rev, k.b.data.sm], [4, 100]); assert.equal((await a.go('GET', '/api/ban-luu/lich-su?slot=0')).b.length, 4);
  assert.equal((await a.go('POST', '/api/ban-luu/khoi-phuc', { slot: 0, rev: 2, from: 1 })).st, 409); assert.equal((await a.go('POST', '/api/ban-luu/khoi-phuc', { slot: 0, rev: 4, from: 77 })).st, 404);
  assert.equal((await b.go('GET', '/api/ban-luu/lich-su?slot=0')).b.length, 0); assert.equal((await b.go('POST', '/api/ban-luu/khoi-phuc', { slot: 0, rev: 0, from: 1 })).st, 404);
});
test('dữ liệu cá nhân: tải về, xóa', async t => {
  const s = await boot(); t.after(s.close); const a = await s.nguoi('a'); eco.move(s.db, a.id, 'vang', 5, 'thu', null, 'thu'); assert.equal((await a.go('GET', '/api/du-lieu-cua-toi')).b.tai_khoan.email, 'a@vidu.test');
  assert.equal((await a.go('POST', '/api/xoa-tai-khoan', { password: 'sai' })).st, 401); assert.equal((await a.go('POST', '/api/xoa-tai-khoan', { password: 'mat-khau-dai-1' })).st, 200); assert.equal((await a.go('GET', '/api/toi')).st, 401); assert.ok(!JSON.stringify(s.db.prepare('SELECT * FROM accounts').all()).includes('a@vidu'));
});
test('tệp tĩnh: chơi được game, không lọt ra ngoài thư mục', async t => {
  const s = await boot(); t.after(s.close); assert.match((await s.call('GET', '/')).b, /Thất Tinh/); for (const p of ['/%2e%2e/server/src/server.js', '/..%2fserver/package.json', '/README.md', '/%00']) assert.ok([400, 404, 500].includes((await s.call('GET', p)).st), p);
});
test('cấu hình: từ chối thanh toán thật và khóa thiếu', () => {
  const k = c => c.repeat(64), ok = { ADMIN_ENC_KEY: k('a'), SANDBOX_SECRET: k('b'), HASH_PEPPER: k('c') }; loadConfig(ok); assert.throws(() => loadConfig({ ...ok, PAYMENT_MODE: 'live' }), /chưa được chủ dự án phê duyệt/); assert.throws(() => loadConfig({}), /ADMIN_ENC_KEY/); assert.throws(() => loadConfig({ ...ok, NODE_ENV: 'production' }), /https/);
});
