import crypto from 'node:crypto';
import { createApp } from '../src/server.js';
import { openDb } from '../src/db.js';
import { createStaff } from '../src/admin.js';
import { totpAt } from '../src/crypto.js';
export const h32 = () => crypto.randomBytes(32).toString('hex');
export async function boot(extra = {}) {
  const cfg = { origin: 'http://game.thu', encKey: h32(), sandboxSecret: h32(), pepper: h32(), payMode: 'sandbox', log: false, trustProxy: true, ...extra };
  const db = openDb(':memory:'), app = createApp(cfg, db); await new Promise(r => app.srv.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${app.srv.address().port}`; let ipN = 0;
  const call = async (m, p, b, o = {}) => { const r = await fetch(base + p, { method: m, redirect: 'manual', headers: { ...(m !== 'GET' ? { 'content-type': 'application/json', origin: 'http://game.thu' } : {}), 'x-forwarded-for': o.ip || `10.0.${ipN >> 8}.${ipN++ & 255}`, ...o.h }, body: m === 'GET' ? undefined : typeof b === 'string' ? b : JSON.stringify(b || {}) }); const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t; } return { st: r.status, b: j, ck: r.headers.getSetCookie(), hd: r.headers }; };
  const nguoi = async (n = 'a') => { const r = await call('POST', '/api/dang-ky', { email: `${n}@vidu.test`, password: 'mat-khau-dai-1', name: 'Bé ' + n, terms: true, app: true }); const h = { authorization: 'Bearer ' + r.b.token }; return { id: r.b.id, h, go: (m, p, b) => call(m, p, b, { h }) }; };
  const nhansu = async (role) => {
    await createStaff(db, cfg, { email: role + '@vidu.test', name: 'NS ' + role, role, password: 'mat-khau-rat-dai' }, role === 'owner' ? null : { id: 'x', name: 'x', role: 'owner' });
    const a = await call('POST', '/admin/api/vao', { email: role + '@vidu.test', password: 'mat-khau-rat-dai' }), c = await call('POST', '/admin/api/ma', { ticket: a.b.ticket, code: totpAt(a.b.secret, Math.floor(Date.now() / 30000)) });
    const h = { cookie: c.ck[0].split(';')[0], 'x-csrf': c.b.csrf }; return { secret: a.b.secret, h, perms: c.b.perms, go: (m, p, b) => call(m, p, b, { h }), act: (act, b) => call('POST', '/admin/api/lam', { act, reason: 'kiểm thử tự động', ...b }, { h }) };
  };
  return { cfg, db, srv: app.srv, port: app.srv.address().port, call, nguoi, nhansu, close: () => { app.srv.closeAllConnections(); app.srv.close(); db.close(); } };
}
