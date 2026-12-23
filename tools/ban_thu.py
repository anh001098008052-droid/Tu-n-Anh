#!/usr/bin/env python3
"""Dựng bản thử riêng: gộp nhánh đang mở với nhánh Codex trên một bản sao tạm, không sửa nhánh nào.
  python3 tools/ban_thu.py <thư mục ra> [nhánh Codex, mặc định origin/codex/forge-pilot-01]
Khác với hai nhánh: luôn mở thẳng Lò Rèn Cổ, người bị nhốt là cháu gái, chỉ dùng bộ tự chỉnh đồ họa của main.js,
bật sẵn dòng hình/giây, có nút chơi lại từ đầu, vào thẳng quyển hai và xem phim quyển hai. Mỗi chỗ thay phải khớp đúng một lần, không thì dừng."""
import os, re, shutil, subprocess, sys, tempfile
if len(sys.argv) < 2: print(__doc__); sys.exit(2)
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ra = os.path.abspath(sys.argv[1]); cx = sys.argv[2] if len(sys.argv) > 2 else 'origin/codex/forge-pilot-01'
if os.path.exists(ra) and os.listdir(ra): sys.exit('Thư mục ra phải trống: ' + ra)
g = lambda *a, d=R: subprocess.run(['git', *a], cwd=d, check=True, capture_output=True, text=True).stdout.strip()
t = os.path.join(tempfile.mkdtemp(), 'gop'); g('worktree', 'add', '-q', '--detach', t, 'HEAD')
try:
    if subprocess.run(['git', 'merge', '-q', '--no-commit', '--no-ff', cx], cwd=t, capture_output=True).returncode:
        # hai nhánh cùng sửa nhịp đứng thở của Nhân Tộc: giữ bản đang mở (biên độ lớn hơn). Xung đột ở chỗ khác thì dừng.
        f = g('diff', '--name-only', '--diff-filter=U', d=t).split(); h = t + '/game/js/hero3.js'; x = open(h, encoding='utf-8').read(); K = re.findall(r'<<<<<<< HEAD\n(.*?)=======\n.*?>>>>>>> [^\n]*\n', x, re.S)
        if f != ['game/js/hero3.js'] or len(K) != 1 or 'const fg = q.fg' not in K[0]: sys.exit('Hai nhánh xung đột, cần gộp tay: ' + ' '.join(f))
        open(h, 'w', encoding='utf-8').write(re.sub(r'<<<<<<< HEAD\n(.*?)=======\n.*?>>>>>>> [^\n]*\n', lambda m: m[1], x, flags=re.S)); print('Nhịp đứng thở: giữ bản đang mở')
    a, b = g('rev-parse', '--short', 'HEAD'), g('rev-parse', '--short', cx)
    shutil.copytree(t + '/game', ra, dirs_exist_ok=True, ignore=shutil.ignore_patterns('*.md', 'LoRen.html', 'cloud.js'))
finally: subprocess.run(['git', 'worktree', 'remove', '--force', t], cwd=R)
p = ra + '/index.html'; s = open(p, encoding='utf-8').read()
def doi(x, y):
    global s
    if s.count(x) != 1: sys.exit(f'Codex đã đổi chỗ này, cần xem lại ({s.count(x)} lần): {x}')
    s = s.replace(x, y)
doi('if(new URLSearchParams(location.search).get("thu")==="lo-ren"){', 'if(true){')
assert 'Cháu gái ta vẫn ở dưới lò!' in s; doi('Em gái trao ấn Đồng Vọng.', 'Cô bé trao ấn Đồng Vọng.')
doi('  if(stalls>=10)lite=true\n', '')
# hồ sơ mới đủ sức mạnh mà chiêu vẫn khóa tới khi tải lại
doi('if(!existing){s.sm=27440;', 'if(!existing){s.sm=27440;SKILLS.lam.forEach((k,i)=>{if(!s.sk[i]&&s.sm>=k.sm)s.sk[i]=1});')
s, n = re.subn(r'<title>[^<]*</title>', '<title>Thất Tinh: bản thử Lò Rèn Cổ</title>\n<meta name="claude:search" content="Bản thử nội bộ của game nhập vai màn hình ngang Thất Tinh Truyền Kỳ: nhiệm vụ Lò Rèn Cổ sáu bước, trận đấu với golem theo nhịp, ấn đổi màu. Chơi bằng cảm ứng hoặc bàn phím.">', s, count=1); assert n == 1
i = s.rindex('</script>'); s = s[:i + 9] + f"""
<style>#fps{{left:14px!important;right:auto!important;top:auto!important;bottom:calc(4px + env(safe-area-inset-bottom))!important}}#lai,#q2,#phim{{position:fixed;left:calc(12px + env(safe-area-inset-left));bottom:calc(112px + env(safe-area-inset-bottom));z-index:40;display:none;min-height:44px;padding:8px 16px;border-radius:12px;border:1px solid #ffc275;background:#132433;color:#ffe2b5;font:600 15px/1.3 system-ui}}#q2{{bottom:calc(164px + env(safe-area-inset-bottom))}}#phim{{bottom:calc(216px + env(safe-area-inset-bottom))}}body:has(#top.opened) :is(#lai,#q2,#phim),#lai[data-chac]{{display:block}}</style>
<button id="phim">Xem 7 phim quyển hai</button>
<button id="q2">Vào thẳng quyển hai</button>
<button id="lai">Chơi lại nhiệm vụ từ đầu</button>
<script>
/* chỉ có ở bản thử {a} + {b} */
if (!store.get('thattinh.opt')) OPT.fps = 1;
$('lai').onclick = e => {{ const b = e.target; if (!b.dataset.chac) {{ b.dataset.chac = 1; b.textContent = 'Bấm lần nữa để xóa tiến trình thử'; setTimeout(() => {{ delete b.dataset.chac; b.textContent = 'Chơi lại nhiệm vụ từ đầu'; }}, 4000); return; }} save = () => {{}}; store.del(SKEY + 'forgePilot2'); location.reload(); }};
/* chiếu liền bảy phim quyển hai; bấm Bỏ qua phim để sang phim sau */
$('phim').onclick = () => {{ if (!P || P1.dead || UI.modal && UI.modal !== 'play') return; $('top').classList.remove('opened'); const L = Object.keys(CINES).filter(k => /^d_/.test(k)), cu = OPT.cut; OPT.cut = 1; const di = () => {{ const k = L.shift(); if (!k) {{ OPT.cut = cu; return UI.quest(); }} UI.modal = null; UI.film(k, () => setTimeout(di, 60)); }}; di(); }};
/* sang chương 10, sức mạnh và đồ đủ để đánh năm boss mới */
$('q2').onclick = () => {{ if (!P || P1.dead) return; if (P.q < QI.i1) {{ P.q = QI.i1; P.qp = 0; }} P.sm = Math.max(P.sm, 6e10); P.st = {{ hp: 144, ki: 100, dmg: 152 }}; SKILLS[P.race].forEach((k, i) => {{ if (!P.sk[i] && P.sm >= k.sm) P.sk[i] = 1; }}); for (const s of GODP) if (!P.eq[s]?.th) P.eq[s] = mkGod(s, 'long', 11); $('top').classList.remove('opened'); UI.close(); recalc(); refreshModel(); enterMap('lam0'); P1.hp = ST.hp; P1.ki = ST.ki; save(); UI.quest(); UI.chapter(9, () => UI.quest()); }};
</script>""" + s[i + 9:]
open(p, 'w', encoding='utf-8').write(s); print(f'Đã dựng {ra} từ {a} + {b}')
