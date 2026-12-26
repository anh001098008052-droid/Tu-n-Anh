/* Cấu hình đọc từ biến môi trường. Thiếu khóa bí mật thì dừng, không tự đặt giá trị mặc định. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function readEnvFile(file = path.join(ROOT, '.env')) {
  if (!fs.existsSync(file)) return {};
  const o = {};
  for (const l of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = /^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/.exec(l);
    if (m) o[m[1]] = m[2];
  }
  return o;
}

export function loadConfig(env = { ...readEnvFile(), ...process.env }) {
  const err = [];
  const hex = k => { const v = env[k] || ''; if (!/^[0-9a-f]{64}$/i.test(v)) err.push(`${k} phải là 64 ký tự hex (openssl rand -hex 32)`); return v; };
  const c = {
    prod: env.NODE_ENV === 'production',
    port: +(env.PORT || 8787),
    host: env.HOST || '127.0.0.1',
    db: path.resolve(ROOT, env.DB_PATH || './data/game.db'),
    origin: (env.ORIGIN || 'http://localhost:8787').replace(/\/$/, ''),
    encKey: hex('ADMIN_ENC_KEY'),
    sandboxSecret: hex('SANDBOX_SECRET'),
    pepper: hex('HASH_PEPPER'),
    payMode: env.PAYMENT_MODE || 'sandbox',
    trustProxy: env.TRUST_PROXY === '1',
  };
  if (c.payMode !== 'sandbox') err.push('PAYMENT_MODE chỉ nhận "sandbox". Thanh toán thật chưa được chủ dự án phê duyệt.');
  if (c.prod && !c.origin.startsWith('https://')) err.push('Chạy thật thì ORIGIN phải là https://');
  if (new Set([c.encKey, c.sandboxSecret, c.pepper]).size < 3) err.push('Ba khóa bí mật phải khác nhau');
  if (err.length) throw new Error('Cấu hình chưa đúng:\n- ' + err.join('\n- '));
  return c;
}
