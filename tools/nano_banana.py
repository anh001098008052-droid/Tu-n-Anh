#!/usr/bin/env python3
"""Vẽ ảnh cho game bằng Nano Banana (Gemini API của Google). DỊCH VỤ TÍNH PHÍ: mặc định chỉ báo giá, không gọi.
  python3 tools/nano_banana.py "mô tả" -o anh.png                       xem giá và nội dung sẽ gửi
  python3 tools/nano_banana.py "mô tả" -o anh.png --chi 0.10            gọi thật, dừng nếu dự tính quá 0,10 USD
Tùy chọn: --mau a.png b.png (ảnh mẫu, chỉ dùng ảnh mình có quyền)  --ti-le 3:4  --co 1K|2K|4K  --nen trong|dac  --so 2  --model ...
Khóa: máy chủ trung gian của môi trường tự gắn (mục Network secrets), hoặc biến GEMINI_API_KEY. Không ghi khóa vào mã hay vào kho.
Mỗi ảnh kèm tệp .json ghi mô tả, mô hình, ngày, giá dự tính và mã băm ảnh mẫu, để sau này chứng minh nguồn gốc."""
import argparse, base64, datetime, hashlib, json, mimetypes, os, sys, urllib.error, urllib.request
# USD cho một ảnh, theo trang giá của Google tra ngày 23/12/2026; chưa gồm phí "suy nghĩ" nếu mô hình tính thêm
GIA = {'gemini-nano-banana-3': {'1K': .034, '2K': .050, '4K': .113}, 'gemini-nano-banana-2.1': {'1K': .034, '2K': .050, '4K': .113}, 'gemini-3-pro-image': {'1K': .134, '2K': .134, '4K': .24}}
API = os.environ.get('NANO_API', 'https://generativelanguage.googleapis.com') + '/v1beta/models/{}:generateContent'

def than(a):
    parts = [{'text': a.mo_ta}]
    for f in a.mau: parts.append({'inlineData': {'mimeType': mimetypes.guess_type(f)[0] or 'image/png', 'data': base64.b64encode(open(f, 'rb').read()).decode()}})
    ic = {'aspectRatio': a.ti_le, 'imageSize': a.co}
    if a.nen: ic['background'] = {'trong': 'TRANSPARENT', 'dac': 'OPAQUE'}[a.nen]
    return {'contents': [{'role': 'user', 'parts': parts}], 'generationConfig': {'responseModalities': ['TEXT', 'IMAGE'], 'imageConfig': ic}}

def goi(a):
    r = urllib.request.Request(API.format(a.model), json.dumps(than(a)).encode(), {'Content-Type': 'application/json', 'x-goog-api-key': os.environ.get('GEMINI_API_KEY') or 'proxy'})
    try: d = json.load(urllib.request.urlopen(r, timeout=180))
    except urllib.error.HTTPError as e: sys.exit(f'Google từ chối ({e.code}): {e.read().decode(errors="replace")[:600]}')
    c = (d.get('candidates') or [{}])[0]; L = [p['inlineData'] for p in c.get('content', {}).get('parts', []) if 'inlineData' in p and not p.get('thought')]
    if not L: sys.exit(f"Không có ảnh trả về ({c.get('finishReason') or d.get('promptFeedback')}). Lần gọi này có thể vẫn bị tính phí.")
    return L[-1], d.get('usageMetadata', {})

def main():
    q = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    q.add_argument('mo_ta'); q.add_argument('-o', '--ra', required=True); q.add_argument('--mau', nargs='*', default=[]); q.add_argument('--ti-le', default='3:4'); q.add_argument('--co', default='1K', choices=['1K', '2K', '4K'])
    q.add_argument('--nen', choices=['trong', 'dac']); q.add_argument('--so', type=int, default=1); q.add_argument('--model', default='gemini-nano-banana-3', choices=GIA); q.add_argument('--chi', type=float, default=0, help='mức chi tối đa cho lần chạy này, USD'); a = q.parse_args()
    if a.so < 1: q.error('--so phải từ 1')
    g, tong = GIA[a.model][a.co], GIA[a.model][a.co] * a.so; print(f'{a.so} ảnh {a.co} bằng {a.model}: dự tính {tong:.3f} USD, {len(a.mau)} ảnh mẫu')
    if not a.chi: print('Chưa gọi gì. Thêm --chi <USD> để gọi thật.\nMô tả sẽ gửi: ' + a.mo_ta); return
    if tong > a.chi + 1e-9: sys.exit(f'Dừng: vượt mức cho phép {a.chi} USD')
    goc = os.path.splitext(a.ra)[0]
    for i in range(a.so):
        im, u = goi(a); ten = f"{goc}{'_' + str(i + 1) if a.so > 1 else ''}"; f = ten + (mimetypes.guess_extension(im.get('mimeType', 'image/png')) or '.png')
        if os.path.exists(f): f = ten + datetime.datetime.now().strftime('_%H%M%S%f') + os.path.splitext(f)[1]
        b = base64.b64decode(im['data']); open(f, 'wb').write(b)
        json.dump({'mo_ta': a.mo_ta, 'model': a.model, 'ngay': datetime.date.today().isoformat(), 'co': a.co, 'ti_le': a.ti_le, 'gia_du_tinh_usd': g, 'token': u, 'sha256': hashlib.sha256(b).hexdigest(), 'mau': [{'tep': os.path.basename(m), 'sha256': hashlib.sha256(open(m, 'rb').read()).hexdigest()} for m in a.mau], 'ghi_chu': 'Ảnh do AI tạo, có dấu SynthID'}, open(os.path.splitext(f)[0] + '.json', 'w'), ensure_ascii=False, indent=1); print('Đã lưu', f, f'{len(b) // 1024} KB')
if __name__ == '__main__': main()
