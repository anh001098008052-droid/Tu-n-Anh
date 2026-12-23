# Công cụ

- `hero/`: cắt nhân vật chính từ tranh gốc.
- `art/`: dựng cảnh, quái, biểu tượng (chạy một lần, giữ để truy nguồn gốc).
- `test/`: kiểm thử tự động bằng Playwright. Mỗi tệp chạy riêng: `node newA.js`. Dòng `ok` hoặc `ĐẠT` là qua, `SAI` là lỗi. Chạy tối đa 3 tệp cùng lúc trên máy 4 nhân, nhiều hơn dễ quá giờ.
- `kiem_ke.py`: lập lại `ASSET_INVENTORY.csv` sau khi thêm hoặc đổi ảnh.
