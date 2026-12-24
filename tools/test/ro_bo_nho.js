/* Đi vòng qua nhiều bản đồ rồi về màn hình chính: số lượt giữ ảnh, lưới, ảnh trên card đồ họa không được tăng dần.
   GAME=<thư mục game> node tools/test/ro_bo_nho.js   (khoảng 40 giây) */
const { chromium } = require('playwright'), path = require('path'), GAME = process.env.GAME || path.join(__dirname, '../../game');
(async () => {
  const het = setTimeout(() => { console.log('QUÁ GIỜ'); process.exit(1); }, 110000), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] }), p = await b.newPage({ viewport: { width: 320, height: 180 } }), loi = []; p.on('pageerror', e => loi.push(e.message));
  await p.goto('file://' + GAME + '/index.html'); await p.waitForFunction(() => typeof titleScene !== 'undefined' && titleScene || typeof P !== 'undefined' && P && P1, null, { timeout: 60000 });
  const r = await p.evaluate(() => {
    UI.daily = () => {}; UI.fade = f => f(); window.requestAnimationFrame = () => 0; const s = newSave('lam', 'Thử', 2); s.cn.p0 = 1; s.q = QUESTS.length - 1; s.sm = 6e8; s.des = Object.keys(DE).map(k => ({ k, sm: 5e4 })); s.deo = ['da', 'bup', 'sam']; if (P1) showTitle(); startGame(s);
    const ref = () => Object.values(ART.tex).reduce((n, t) => n + (t.ref || 0), 0), kq = [], ids = (window.IDS || ['lam1', 'lam3', 'luc2', 'xich2']);
    for (let n = 0; n < 9; n++) { for (const id of ids) { enterMap(id); for (let i = 0; i < 22; i++) { UI.modal = null; P1.hp = ST.hp; update(1 / 60); } drawFrame(); } const sv = P; showTitle(); drawFrame(); kq.push([ref(), R3.info.memory.geometries, R3.info.memory.textures, scene.children.length]); startGame(sv); UI.modal = null; } return kq; });
  /* ba vòng đầu còn nạp ảnh mới; từ đó tới vòng cuối phải đứng yên (lưới và ảnh cho dao động nhỏ vì quái ngẫu nhiên) */
  const a = r[3], z = r.at(-1), dat = z[0] <= a[0] && z[1] <= a[1] + 12 && z[2] <= a[2] + 8 && z[3] <= a[3] + 6 && !loi.length;
  console.log('mỗi vòng [lượt giữ ảnh, lưới, ảnh trên card, vật trong cảnh]:', JSON.stringify(r)); console.log(dat ? 'ĐẠT HẾT' : 'HỎNG', loi.join('; ') || 'không lỗi trang'); clearTimeout(het); await b.close(); process.exit(dat ? 0 : 1);
})().catch(e => { console.log('LỖI', e.message); process.exit(1); });
