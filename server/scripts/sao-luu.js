/* Sao lưu nóng, máy chủ vẫn chạy. node scripts/sao-luu.js [thư mục] [số bản giữ lại] */
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { loadConfig, ROOT } from '../src/config.js';
import { sha } from '../src/crypto.js';
const cfg = loadConfig(), dir = path.resolve(process.argv[2] || path.join(ROOT, 'backup')), keep = Math.max(1, +(process.argv[3] || 14)); fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
const f = path.join(dir, `game-${new Date().toISOString().replace(/[:.]/g, '-')}.db`), db = new DatabaseSync(cfg.db); db.prepare('VACUUM INTO ?').run(f); db.close(); fs.chmodSync(f, 0o600);
const t = new DatabaseSync(f, { readOnly: true }), ok = t.prepare('PRAGMA integrity_check').get().integrity_check; t.close(); if (ok !== 'ok') { console.error('Bản sao lưu hỏng:', ok); process.exit(1); }
fs.writeFileSync(f + '.sha256', sha(fs.readFileSync(f)) + '\n'); console.log('Đã sao lưu', f);
const L = fs.readdirSync(dir).filter(x => /^game-[\dTZ-]+\.db$/.test(x)).sort(); for (const x of L.slice(0, -keep)) { fs.unlinkSync(path.join(dir, x)); fs.rmSync(path.join(dir, x + '.sha256'), { force: true }); }
