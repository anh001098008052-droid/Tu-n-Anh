/* Lấy bảng cường hóa từ chính tệp của game để hai bên không lệch số */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { ROOT } from './config.js';
const src = fs.readFileSync(path.join(ROOT, '../game/js/enhcfg.js'), 'utf8');
export const { ENH, SLOTS, RARE } = vm.runInNewContext(src + ';({ENH,SLOTS,RARE})', Object.create(null), { timeout: 500 });
export const isSlot = s => typeof s === 'string' && Object.hasOwn(SLOTS, s);
