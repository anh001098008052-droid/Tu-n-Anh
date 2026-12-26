# Thông báo về phần mềm và font của bên thứ ba

## three.js 0.170.0

Nằm trong `game/vendor/three.bundle.js`, gồm cả các mô-đun hậu kỳ của three.js.

```
The MIT License

Copyright © 2010-2024 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

## Font chữ (tải từ Google Fonts lúc chạy)

- **Baloo 2**, Copyright 2019 The Baloo 2 Project Authors (Ek Type), SIL Open Font License 1.1, https://github.com/EkType/Baloo2
- **Bungee**, Copyright 2008 The Bungee Project Authors (david@djr.com), SIL Open Font License 1.1, https://github.com/djrrb/Bungee

OFL cho phép dùng thương mại và nhúng vào ứng dụng, không được bán riêng font. Khi đóng gói font vào ứng dụng Android, iOS hoặc PC, phải kèm tệp `OFL.txt` của từng font.

## Công cụ dùng lúc phát triển, không phát hành kèm game

esbuild (MIT), Playwright (Apache-2.0), Real-ESRGAN (BSD-3-Clause), LaMa (Apache-2.0), IS-Net (Apache-2.0), ONNX Runtime (MIT), OpenCV (Apache-2.0), NumPy và SciPy (BSD-3-Clause), Pillow (MIT-CMU).

## Chuyển động nhân vật 3D (`game3d/js/dong.js`)

- **CMU Graphics Lab Motion Capture Database**, https://mocap.cs.cmu.edu, tạo với tài trợ của NSF EIA-0196217: chuyển động quay từ người thật cho đi, chạy, nước rút, đi lùi, đứng, thủ thế, nhảy, trên không, tiếp đất, đá. Được dùng trong sản phẩm thương mại và phi thương mại; không được bán riêng dữ liệu chuyển động, kể cả khi đã chuyển định dạng. Lấy qua hai gói npm: `ara3d` 0.34.0 (mã MIT) và `jp.keijiro.cmu-mocap` 1.0.1. Chuyển sang khung xương của game bằng `tools/mocap/`; nước rút và dáng trên không là bước chạy gốc được khuếch biên độ và chỉnh khớp, nhịp thở khi đứng là do mã thêm vào.
- **KayKit Adventurers 1.0** của Kay Lousberg, CC0 1.0: các đòn kiếm, né, trúng đòn, ngã, ngồi.
