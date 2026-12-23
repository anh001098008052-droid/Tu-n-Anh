import crypto from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(crypto.scrypt), P = { N: 1 << 15, r: 8, p: 1, maxmem: 64 << 20 };
export const id = p => `${p}_${crypto.randomBytes(12).toString('base64url')}`;
export const token = () => crypto.randomBytes(32).toString('base64url');
export const sha = s => crypto.createHash('sha256').update(s).digest('hex');
export const hmac = (key, s) => crypto.createHmac('sha256', Buffer.from(key, 'hex')).update(s).digest('hex');
export function same(a, b) { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); }

/* mật khẩu: scrypt có muối riêng, trộn thêm khóa nằm ngoài cơ sở dữ liệu */
export async function hashPass(pw, pepper) { const s = crypto.randomBytes(16); return `s1$${s.toString('hex')}$${(await scrypt(hmac(pepper, pw), s, 32, P)).toString('hex')}`; }
export async function checkPass(pw, h, pepper) { const [v, s, d] = String(h).split('$'); if (v !== 's1') return false; return same((await scrypt(hmac(pepper, pw), Buffer.from(s, 'hex'), 32, P)).toString('hex'), d); }

export function seal(key, s) { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', Buffer.from(key, 'hex'), iv), d = Buffer.concat([c.update(s, 'utf8'), c.final()]); return [iv, c.getAuthTag(), d].map(b => b.toString('base64url')).join('.'); }
export function unseal(key, s) { const [iv, t, d] = s.split('.').map(x => Buffer.from(x, 'base64url')), c = crypto.createDecipheriv('aes-256-gcm', Buffer.from(key, 'hex'), iv); c.setAuthTag(t); return Buffer.concat([c.update(d), c.final()]).toString('utf8'); }

/* TOTP theo RFC 6238, dùng được với Google Authenticator, Authy, 1Password */
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function newTotp() { return [...crypto.randomBytes(32)].map(b => B32[b & 31]).join(''); }
export function totpAt(secret, step) {
  let bits = ''; for (const c of secret) bits += B32.indexOf(c).toString(2).padStart(5, '0');
  const k = Buffer.from(bits.match(/.{8}/g).map(b => parseInt(b, 2))), m = Buffer.alloc(8); m.writeBigUInt64BE(BigInt(step));
  const h = crypto.createHmac('sha1', k).update(m).digest(), o = h[19] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, '0');
}
/* trả về bước thời gian khớp, 0 nếu sai. Mã đã dùng thì không nhận lại */
export function totpCheck(secret, code, last = 0, now = Date.now()) { const s = Math.floor(now / 30000); for (const q of [s, s - 1, s + 1]) if (q > last && same(totpAt(secret, q), String(code || ''))) return q; return 0; }

/* số ngẫu nhiên [0, 100) từ nguồn mật mã, dùng cho cường hóa */
export const roll100 = () => crypto.randomInt(0, 1e8) / 1e6;
