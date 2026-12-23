import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { loadConfig, ROOT } from './config.js';
import { openDb } from './db.js';
import { Bad, need } from './errors.js';
import * as auth from './auth.js';
import * as eco from './economy.js';
import * as shop from './shop.js';
import * as adm from './admin.js';

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const GAME = path.join(ROOT, '../game'), ADM = path.join(ROOT, 'public/admin');

export function createApp(cfg, db = openDb(cfg.db)) {
  const tickets = new Map(), hits = new Map(), stat = { start: Date.now(), req: 0, err: 0, c4: 0, ms: 0 };
  /* giới hạn tần suất theo IP và nhóm đường dẫn */
  const limit = (key, max, ms) => { const n = Date.now(); let h = hits.get(key); if (!h || h.r < n) hits.set(key, h = { c: 0, r: n + ms }); need(++h.c <= max, 429, 'cham_lai', 'Thao tác quá nhanh. Chờ một lát rồi thử lại.'); };
  const sweep = setInterval(() => { const n = Date.now(); for (const [k, v] of hits) if (v.r < n) hits.delete(k); }, 6e4); sweep.unref();
  const cookie = (n, v, age, p = '/') => `${n}=${v}; Path=${p}; HttpOnly; SameSite=Strict; Max-Age=${age}${cfg.origin.startsWith('https') ? '; Secure' : ''}`;
  const readBody = req => new Promise((ok, no) => { const L = []; let n = 0; req.on('data', c => { n += c.length; if (n > 500000) { no(new Bad(413, 'lon', 'Dữ liệu quá lớn.')); req.destroy(); } else L.push(c); }); req.on('end', () => ok(Buffer.concat(L).toString('utf8'))); req.on('error', no); });

  const P = { /* đường dẫn người chơi: [phương thức, cần đăng nhập, hàm] */
    'POST /api/dang-ky': [0, async (c) => { limit('dk' + c.ip, 10, 36e5); return c.enter(await auth.register(db, cfg, c.b)); }],
    'POST /api/dang-nhap': [0, async (c) => { limit('dn' + c.ip, 20, 6e5); limit('dn@' + String(c.b.email).toLowerCase().slice(0, 200), 8, 6e5); return c.enter(await auth.login(db, cfg, c.b)); }],
    'POST /api/dang-xuat': [0, c => { auth.logout(db, c.tok); c.set('tt_s', '', 0); return { ok: true }; }],
    'GET /api/toi': [1, c => ({ id: c.a.id, name: c.a.name, email: c.a.email, wallet: eco.wallet(db, c.a.id), items: eco.items(db, c.a.id), slots: eco.slots(db, c.a.id), owned: shop.owned(db, c.a.id) })],
    'POST /api/doi-mat-khau': [1, async c => { limit('mk' + c.a.id, 6, 6e5); return c.enter({ id: c.a.id, ...await auth.changePass(db, cfg, c.a, c.b) }); }],
    'GET /api/du-lieu-cua-toi': [1, c => auth.exportMe(db, c.a)],
    'POST /api/xoa-tai-khoan': [1, async c => { limit('xoa' + c.a.id, 6, 6e5); const r = await auth.deleteMe(db, cfg, c.a, c.b); c.set('tt_s', '', 0); return r; }],
    'POST /api/mac': [1, c => eco.equip(db, c.a.id, c.b.item)],
    'POST /api/cuong-hoa': [1, c => { limit('ch' + c.a.id, 120, 6e4); return eco.enhance(db, c.a.id, c.b.slot, c.b.idem); }],
    'GET /api/ban-luu': [1, c => eco.getSaves(db, c.a.id)],
    'POST /api/ban-luu': [1, c => { limit('bl' + c.a.id, 30, 6e4); return eco.putSave(db, c.a.id, c.b.slot, c.b.rev, c.b.data); }],
    'GET /api/ban-luu/lich-su': [1, c => eco.saveHistory(db, c.a.id, Number(c.q.get('slot')))],
    'POST /api/ban-luu/khoi-phuc': [1, c => { limit('bl' + c.a.id, 30, 6e4); return eco.restoreSave(db, c.a.id, c.b.slot, c.b.rev, c.b.from); }],
    'GET /api/cua-hang': [0, () => ({ sandbox: true, products: shop.products(db) })],
    'POST /api/don-hang': [1, c => shop.order(db, c.a.id, c.b.sku, c.b.idem)],
    /* đóng vai cổng thanh toán: chỉ tồn tại ở chế độ Sandbox, đi qua đúng đường webhook có chữ ký */
    'POST /api/sandbox/tra-tien': [1, c => { const o = need(db.prepare('SELECT * FROM orders WHERE id=? AND account_id=?').get(String(c.b.order || ''), c.a.id), 404, 'don', 'Không có đơn này.'); const raw = JSON.stringify({ id: 'sb_' + o.id + (c.b.cancel ? '_huy' : ''), type: c.b.cancel ? 'cancelled' : 'paid', order: o.id, amount: o.amount, currency: 'VND' }); shop.webhook(db, cfg, raw, shop.signEvent(cfg.sandboxSecret, raw)); return db.prepare('SELECT * FROM orders WHERE id=?').get(o.id); }],
  };
  const A = {
    'POST /admin/api/vao': [0, async c => { limit('ad' + c.ip, 10, 6e5); limit('ad@' + String(c.b.email).toLowerCase().slice(0, 200), 6, 6e5); return adm.staffLogin1(db, cfg, tickets, c.b); }],
    'POST /admin/api/ma': [0, c => { limit('ma' + c.ip, 20, 6e5); const r = adm.staffLogin2(db, cfg, tickets, c.b); c.set('tt_ad', r.token, 28800, '/admin'); return { csrf: r.csrf, ...r.staff }; }],
    'POST /admin/api/ra': [1, c => { adm.staffLogout(db, c.at); c.set('tt_ad', '', 0, '/admin'); return { ok: true }; }],
    'GET /admin/api/toi': [1, c => adm.me(c.s)],
    'GET /admin/api/tong-quan': ['read', () => ({ ...adm.overview(db), chay_giay: Math.round((Date.now() - stat.start) / 1000), yeu_cau: stat.req, loi_may_chu: stat.err })],
    'GET /admin/api/nguoi-choi': ['read', c => adm.findPlayers(db, c.s, c.q.get('q'))],
    'GET /admin/api/nguoi-choi/mot': ['read', c => adm.playerView(db, c.s, c.q.get('id'))],
    'GET /admin/api/don-hang': ['order', () => adm.orderList(db)],
    'GET /admin/api/san-pham': ['read', () => shop.products(db, 1)],
    'GET /admin/api/nhat-ky': ['audit', c => ({ check: adm.auditCheck(db), rows: adm.auditList(db, +c.q.get('truoc')) })],
    'GET /admin/api/nhan-su': ['staff', () => adm.staffList(db)],
    'POST /admin/api/nhan-su': ['staff', async c => ({ id: await adm.createStaff(db, cfg, c.b, c.s) })],
    'POST /admin/api/lam': [1, c => { need(Object.hasOwn(adm.ACTS, c.b.act), 400, 'lenh', 'Lệnh không có.'); return adm.ACTS[c.b.act](db, c.s, c.b) || { ok: true }; }],
  };
  function file(res, base, rel) {
    const f = path.normalize(path.join(base, rel)); if (!f.startsWith(base + path.sep) || !MIME[path.extname(f)]) return false; let s; try { s = fs.statSync(f); } catch { return false; } if (!s.isFile()) return false;
    res.writeHead(200, { 'content-type': MIME[path.extname(f)], 'content-length': s.size, 'cache-control': 'no-cache' }); fs.createReadStream(f).pipe(res); return true;
  }
  const srv = http.createServer(async (req, res) => {
    const t0 = performance.now(), u = new URL(req.url, 'http://x'), key = `${req.method} ${u.pathname}`, rid = crypto.randomUUID(); stat.req++;
    const isA = u.pathname.startsWith('/admin'), out = []; res.setHeader('x-request-id', rid); res.setHeader('x-content-type-options', 'nosniff'); res.setHeader('referrer-policy', 'same-origin'); res.setHeader('x-frame-options', 'DENY');
    if (cfg.origin.startsWith('https')) res.setHeader('strict-transport-security', 'max-age=31536000');
    if (isA) { res.setHeader('content-security-policy', "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; form-action 'none'; base-uri 'none'; frame-ancestors 'none'"); res.setHeader('x-robots-tag', 'noindex'); }
    const send = (st, o) => { res.writeHead(st, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...(out.length ? { 'set-cookie': out } : {}) }); res.end(JSON.stringify(o)); };
    try {
      if (key === 'GET /healthz') { db.prepare('SELECT 1').get(); return send(200, { ok: true }); }
      const ip = cfg.trustProxy ? String(req.headers['x-forwarded-for'] || '').split(',').pop().trim() || req.socket.remoteAddress : req.socket.remoteAddress; limit('all' + ip, 600, 6e4);
      if (key === 'POST /webhook/sandbox') return send(200, shop.webhook(db, cfg, await readBody(req), req.headers['x-signature']));
      const R = isA ? A[key] : P[key];
      if (!R) { if (req.method === 'GET' && !u.pathname.includes('/api/')) { const p = decodeURIComponent(u.pathname); if (p === '/admin') { res.writeHead(302, { location: '/admin/' }); return res.end(); } if (isA ? file(res, ADM, p.slice(7) || 'index.html') : file(res, GAME, p === '/' ? 'index.html' : p)) return; } throw new Bad(404, 'khong_co', 'Không có trang này.'); }
      const ck = Object.fromEntries((req.headers.cookie || '').split(/;\s*/).map(x => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; })), bear = /^Bearer (\S+)$/.exec(req.headers.authorization || '')?.[1], write = req.method !== 'GET';
      if (write) { need((req.headers['content-type'] || '').startsWith('application/json'), 415, 'kieu', 'Cần gửi JSON.'); if (req.headers.origin || !bear) need(req.headers.origin === cfg.origin, 403, 'nguon', 'Yêu cầu đến từ trang lạ.'); }
      const c = { ip, q: u.searchParams, b: {}, tok: bear || ck.tt_s, at: ck.tt_ad, set: (n, v, a, p) => out.push(cookie(n, v, a, p)) };
      c.enter = r => { if (c.b.app === true) return { id: r.id, token: r.token }; c.set('tt_s', r.token, 2592000); return { id: r.id }; }; /* ứng dụng điện thoại tự giữ mã phiên, trình duyệt dùng cookie HttpOnly */
      if (write) { let b; try { b = JSON.parse(await readBody(req) || '{}'); } catch (e) { if (e instanceof Bad) throw e; throw new Bad(400, 'json', 'Nội dung không đọc được.'); } need(b && typeof b === 'object' && !Array.isArray(b), 400, 'json', 'Nội dung không đọc được.'); c.b = b; }
      if (R[0]) { if (isA) { c.s = adm.staffOf(db, c.at, req.headers['x-csrf'], write); if (typeof R[0] === 'string') adm.allow(c.s, R[0]); } else c.a = auth.player(db, c.tok); }
      send(200, await R[1](c));
    } catch (e) {
      if (e instanceof Bad) { stat.c4++; if (!res.headersSent) send(e.status, { error: e.code, message: e.message, ...e.info }); }
      else { stat.err++; console.error(JSON.stringify({ at: new Date().toISOString(), rid, key, err: String(e?.stack || e).slice(0, 1500) })); if (!res.headersSent) send(500, { error: 'may_chu', message: 'Lỗi máy chủ. Mã tra cứu: ' + rid }); }
    } finally { if (cfg.log !== false && u.pathname.includes('/api/')) console.log(JSON.stringify({ at: new Date().toISOString(), rid, key, st: res.statusCode, ms: +(performance.now() - t0).toFixed(1) })); }
  });
  srv.requestTimeout = 15000; srv.headersTimeout = 10000; srv.on('close', () => clearInterval(sweep));
  return { srv, db, stat };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let cfg; try { cfg = loadConfig(); } catch (e) { console.error(e.message); process.exit(1); }
  const { srv, db } = createApp(cfg); srv.listen(cfg.port, cfg.host, () => console.log(`Máy chủ chạy tại ${cfg.origin}\nTrang quản trị: ${cfg.origin}/admin/\nThanh toán: Sandbox, không thu tiền thật`));
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => srv.close(() => { db.close(); process.exit(0); }));
}
