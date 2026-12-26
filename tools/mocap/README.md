# Chuyển động quay từ người thật

1. `tach.py <ara3d/dist/index.js> ara.json`: đọc 17 đoạn CMU từ gói npm `ara3d` như dữ liệu văn bản, không chạy mã của gói.
2. `fbx.py -- <x.fbx> <x.npz>` và `base.py -- Base.fbx base.npz` (chạy bằng Python có `bpy`): đọc gói npm `jp.keijiro.cmu-mocap`, các bài quyền 135_01 và 135_02.
3. `nuong.py <thư mục> <dong.js cũ> <dong.js mới>`: đổi sang khung xương của game, khép vòng lặp, ghi độ nhấc hông.

Giấy phép: xem `THIRD_PARTY_NOTICES.md` ở gốc dự án.
