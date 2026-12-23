#!/usr/bin/env python3
"""Dựng bản thử riêng: gộp nhánh đang mở với nhánh Codex trên một bản sao tạm, không sửa nhánh nào.
  python3 tools/ban_thu.py <thư mục ra> [nhánh Codex, mặc định origin/codex/forge-pilot-01]
Khác với hai nhánh: luôn mở thẳng Lò Rèn Cổ, người bị nhốt là cháu gái, chỉ dùng bộ tự chỉnh đồ họa của main.js,
bật sẵn dòng hình/giây, có nút chơi lại từ đầu. Mỗi chỗ thay phải khớp đúng một lần, không thì dừng."""
import os, re, shutil, subprocess, sys, tempfile
if len(sys.argv) < 2: print(__doc__); sys.exit(2)
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ra = os.path.abspath(sys.argv[1]); cx = sys.argv[2] if len(sys.argv) > 2 else 'origin/codex/forge-pilot-01'
if os.path.exists(ra) and os.listdir(ra): sys.exit('Thư mục ra phải trống: ' + ra)
g = lambda *a, d=R: subprocess.run(['git', *a], cwd=d, check=True, capture_output=True, text=True).stdout.strip()
t = os.path.join(tempfile.mkdtemp(), 'gop'); g('worktree', 'add', '-q', '--detach', t, 'HEAD')
try:
    g('merge', '-q', '--no-commit', '--no-ff', cx, d=t); a, b = g('rev-parse', '--short', 'HEAD'), g('rev-parse', '--short', cx)
    shutil.copytree(t + '/game', ra, dirs_exist_ok=True, ignore=shutil.ignore_patterns('*.md', 'LoRen.html', 'cloud.js'))
finally: subprocess.run(['git', 'worktree', 'remove', '--force', t], cwd=R)
p = ra + '/index.html'; s = open(p, encoding='utf-8').read()
def doi(x, y):
    global s
    if s.count(x) != 1: sys.exit(f'Codex đã đổi chỗ này, cần xem lại ({s.count(x)} lần): {x}')
    s = s.replace(x, y)
doi('if(new URLSearchParams(location.search).get("thu")==="lo-ren"){', 'if(true){')
doi('Con gái ta vẫn ở dưới lò!', 'Cháu gái ta vẫn ở dưới lò!'); doi('Em gái trao ấn Đồng Vọng.', 'Cô bé trao ấn Đồng Vọng.')
doi('  if(stalls>=10)lite=true\n', '')
# hồ sơ mới đủ sức mạnh mà chiêu vẫn khóa tới khi tải lại
doi('if(!existing){s.sm=27440;', 'if(!existing){s.sm=27440;SKILLS.lam.forEach((k,i)=>{if(!s.sk[i]&&s.sm>=k.sm)s.sk[i]=1});')
s, n = re.subn(r'<title>[^<]*</title>', '<title>Thất Tinh: bản thử Lò Rèn Cổ</title>\n<meta name="claude:search" content="Bản thử nội bộ của game nhập vai màn hình ngang Thất Tinh Truyền Kỳ: nhiệm vụ Lò Rèn Cổ sáu bước, trận đấu với golem theo nhịp, ấn đổi màu. Chơi bằng cảm ứng hoặc bàn phím.">', s, count=1); assert n == 1
i = s.rindex('</script>'); s = s[:i + 9] + f"""
<style>#fps{{left:14px!important;right:auto!important;top:auto!important;bottom:calc(4px + env(safe-area-inset-bottom))!important}}#lai{{position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:40;display:none;min-height:44px;padding:8px 16px;border-radius:12px;border:1px solid #ffc275;background:#132433;color:#ffe2b5;font:600 15px/1.3 system-ui}}body:has(#top.opened) #lai,#lai[data-chac]{{display:block}}</style>
<button id="lai">Chơi lại nhiệm vụ từ đầu</button>
<script>
/* chỉ có ở bản thử {a} + {b} */
if (!store.get('thattinh.opt')) OPT.fps = 1;
$('lai').onclick = e => {{ const b = e.target; if (!b.dataset.chac) {{ b.dataset.chac = 1; b.textContent = 'Bấm lần nữa để xóa tiến trình thử'; setTimeout(() => {{ delete b.dataset.chac; b.textContent = 'Chơi lại nhiệm vụ từ đầu'; }}, 4000); return; }} save = () => {{}}; store.del(SKEY + 'forgePilot2'); location.reload(); }};
</script>""" + s[i + 9:]
open(p, 'w', encoding='utf-8').write(s); print(f'Đã dựng {ra} từ {a} + {b}')
