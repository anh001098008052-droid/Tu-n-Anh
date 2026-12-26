import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { spawnSync } from 'node:child_process';
import { boot, h32 } from './chung.js';
import { auditCheck, createStaff } from '../src/admin.js';
import { totpAt, totpCheck } from '../src/crypto.js';

test('TOTP đúng mẫu thử RFC 6238', () => { const k = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'; assert.equal(totpAt(k, 1), '287082'); assert.equal(totpAt(k, Math.floor(1111111109 / 30)), '081804'); assert.equal(totpCheck(k, '287082', 1, 30000), 0); });
test('đăng nhập hai bước: mật khẩu chưa đủ, mã không dùng lại', async t => {
  const s = await boot(); t.after(s.close); const o = await s.nhansu('owner'); assert.equal((await o.go('GET', '/admin/api/toi')).b.role, 'owner');
  const a = await s.call('POST', '/admin/api/vao', { email: 'owner@vidu.test', password: 'mat-khau-rat-dai' }); assert.equal(a.b.setup, false); assert.equal(a.b.secret, undefined); assert.equal(a.ck.length, 0);
  assert.equal((await s.call('POST', '/admin/api/ma', { ticket: a.b.ticket, code: totpAt(o.secret, Math.floor(Date.now() / 30000)) })).st, 401, 'mã vừa dùng phải bị từ chối'); let st; for (let i = 0; i < 6; i++) st = (await s.call('POST', '/admin/api/ma', { ticket: a.b.ticket, code: '000000' })).st; assert.ok([401, 429].includes(st));
  assert.ok(!JSON.stringify(s.db.prepare('SELECT * FROM staff').all()).includes(o.secret));
});
test('chỉ có một chủ dự án', async t => {
  const s = await boot(); t.after(s.close); const o = await s.nhansu('owner'), ad = await s.nhansu('admin'); await assert.rejects(createStaff(s.db, s.cfg, { email: 'hai@vidu.test', name: 'Hai', role: 'owner', password: 'mat-khau-rat-dai' }), /một chủ dự án/);
  const id = r => s.db.prepare('SELECT id FROM staff WHERE role=?').get(r).id; assert.equal((await o.go('POST', '/admin/api/nhan-su', { email: 'z@vidu.test', name: 'Z z', role: 'owner', password: 'mat-khau-rat-dai' })).st, 403); assert.equal((await ad.act('staffSet', { id: id('owner'), role: 'readonly', status: 'disabled' })).st, 403); assert.equal((await o.act('staffSet', { id: id('admin'), role: 'owner', status: 'active' })).st, 400); assert.equal((await o.act('staffSet', { id: id('admin'), role: 'readonly', status: 'active' })).st, 200); assert.equal((await ad.go('GET', '/admin/api/toi')).st, 401, 'đổi vai trò thì phiên cũ phải mất');
});
test('ma trận quyền: 5 vai trò, mọi lệnh thay đổi', async t => {
  const s = await boot(); t.after(s.close); const a = await s.nguoi('a'), W = {}; for (const r of ['owner', 'admin', 'gm', 'support', 'readonly']) W[r] = await s.nhansu(r);
  const ok = { money: 'owner admin gm', item: 'owner admin gm', kick: 'owner admin support', product: 'owner admin', refund: 'owner admin', staffSet: 'owner', staffResetMfa: 'owner', lock: 'owner admin gm' }, B = { money: { id: a.id, cur: 'vang', delta: 10 }, item: { id: a.id, slot: 'vk', tier: 1, rar: 1 }, kick: { id: a.id }, product: { sku: 'tc_ho_van', price: 80000, active: true }, refund: { order: 'x' }, staffSet: { id: 'x' }, staffResetMfa: { id: 'x' }, lock: { id: 'x' } };
  for (const act in ok) for (const r in W) { const st = (await W[r].act(act, B[act])).st; assert.equal(st === 403, !ok[act].split(' ').includes(r), `${r} ${act} → ${st}`); }
  for (const [p, L] of [['nhan-su', 'owner'], ['nhat-ky', 'owner admin readonly'], ['don-hang', 'owner admin support readonly']]) for (const r in W) assert.equal((await W[r].go('GET', '/admin/api/' + p)).st, L.split(' ').includes(r) ? 200 : 403, `${r} ${p}`);
  assert.equal((await W.gm.act('money', { id: a.id, cur: 'ngoc', delta: 201 })).b.error, 'han_muc'); assert.equal((await W.gm.act('item', { id: a.id, slot: 'vk', tier: 1, rar: 5 })).b.error, 'han_muc'); assert.match((await W.gm.go('GET', '/admin/api/nguoi-choi/mot?id=' + a.id)).b.email, /•••/); assert.equal((await W.support.go('GET', '/admin/api/nguoi-choi/mot?id=' + a.id)).b.email, 'a@vidu.test'); assert.equal((await W.gm.go('GET', '/admin/api/nguoi-choi?q=a@vidu.test')).b.length, 0);
});
test('mọi thay đổi có lý do, có nhật ký, sửa nhật ký bị phát hiện', async t => {
  const s = await boot(); t.after(s.close); const a = await s.nguoi('a'), o = await s.nhansu('owner'); assert.equal((await o.act('lock', { id: a.id, reason: '' })).b.error, 'ly_do'); const n0 = auditCheck(s.db).n;
  assert.equal((await o.act('lock', { id: a.id })).st, 200); assert.equal((await a.go('GET', '/api/toi')).st, 401); await o.act('unlock', { id: a.id }); await o.act('money', { id: a.id, cur: 'vang', delta: 500 }); assert.equal((await o.act('money', { id: a.id, cur: 'vang', delta: -900 })).st, 409);
  const c = auditCheck(s.db); assert.equal(c.ok, true); assert.equal(c.n, n0 + 3, 'lệnh lỗi không được ghi như đã làm'); assert.throws(() => s.db.exec("UPDATE audit SET actor='x'"), /chi ghi them/); s.db.exec("DROP TRIGGER audit_no_update; UPDATE audit SET reason='sửa trộm' WHERE id=2"); assert.deepEqual(auditCheck(s.db).ok, false);
});
test('thiếu mã CSRF thì không sửa được', async t => { const s = await boot(); t.after(s.close); const o = await s.nhansu('owner'); assert.equal((await s.call('POST', '/admin/api/lam', { act: 'lock' }, { h: { cookie: o.h.cookie } })).b.error, 'csrf'); assert.equal((await s.call('GET', '/admin/api/tong-quan')).st, 401); });
test('dòng lệnh: tạo chủ, sao lưu, khôi phục', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'tt-')), env = { ...process.env, DB_PATH: path.join(d, 'g.db'), ADMIN_ENC_KEY: h32(), SANDBOX_SECRET: h32(), HASH_PEPPER: h32() }, run = (f, a = [], input) => spawnSync(process.execPath, ['scripts/' + f, ...a], { env, input, encoding: 'utf8' });
  const inp = 'chu@vidu.test\nChủ dự án\nmat-khau-rat-dai\nmat-khau-rat-dai\n'; let r = run('tao-chu.js', [], inp); assert.equal(r.status, 0, r.stderr); assert.equal(run('tao-chu.js', [], inp).status, 1); r = run('sao-luu.js', [path.join(d, 'b')]); assert.equal(r.status, 0, r.stderr);
  const f = path.join(d, 'b', fs.readdirSync(path.join(d, 'b')).find(x => x.endsWith('.db'))); const x = new DatabaseSync(env.DB_PATH); x.exec("UPDATE staff SET name='Hỏng'"); x.close(); assert.equal(run('khoi-phuc.js', [f]).status, 1); r = run('khoi-phuc.js', [f, '--dong-y']); assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /nguyên vẹn/);
  const y = new DatabaseSync(env.DB_PATH); assert.equal(y.prepare('SELECT name FROM staff').get().name, 'Chủ dự án'); y.close(); assert.equal(run('kiem-nhat-ky.js').status, 0); fs.appendFileSync(f, 'x'); assert.equal(run('khoi-phuc.js', [f, '--dong-y']).status, 1); fs.rmSync(d, { recursive: true });
});
