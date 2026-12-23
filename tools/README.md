# Công cụ

- `hero/`: cắt nhân vật chính từ tranh gốc.
- `art/`: dựng cảnh, quái, biểu tượng (chạy một lần, giữ để truy nguồn gốc).
- `test/`: kiểm thử tự động bằng Playwright. Mỗi tệp chạy riêng: `node newA.js`. Dòng `ok` hoặc `ĐẠT` là qua, `SAI` là lỗi. Chạy tối đa 3 tệp cùng lúc trên máy 4 nhân, nhiều hơn dễ quá giờ.
- `kiem_ke.py`: lập lại `ASSET_INVENTORY.csv` sau khi thêm hoặc đổi ảnh.
- `nano_banana.py`: vẽ ảnh bằng Nano Banana, có tính phí. Mặc định chỉ báo giá. Cách phối hợp ở `BA_MODEL.md`.
- `test/cloud.mjs`: đồng bộ bản lưu với máy chủ thật, `node --no-warnings cloud.mjs`. `test/luu.js`: mã lưu. `test/lo_ren.js`: đo trận golem lò rèn. `test/moc_xich3.js`: sức mạnh của người chơi khi tới Lò Rèn Cổ. `test/doi_chung.js`: đối chứng trận golem có và không có quái thường.
- `art/lap_anh.py`: kiểm tra và lắp một ảnh mới vào game, xem `YEU_CAU_ANH.md`.
- `test/dai_vong.js`: ấn Đài Vọng, đổi màu, tải lại, qua cổng, lỗi ghi, dữ liệu hỏng.
- `test/sua_luu.js`: `fixSave` với hồ sơ cũ và dữ liệu sai kiểu.
- `test/mau_quai.js`: máu quái và boss theo bậc bản đồ, sàn máu khi mặc đồ thần, tháp và võ đài giữ thang riêng.
- `test/ngoc_giua_tran.js <bản dựng>`: bấm nút ngọc +8% thật giữa trận, máu quái không bị đặt lại.
- `test/nhip_dau.js [hệ số] [số lượt]`: nhiệm vụ 5 con quái đầu tiên với hồ sơ mới tinh, so hệ số máu quái trên cùng hạt ngẫu nhiên.
- `test/dau_than.js [kho]`: Đấu Thần (thắng, thua, kỷ lục, không rơi đồ) và menu Bắc Đẩu ở năm cỡ màn hình. Thêm `kho` để xem thời gian hạ thần ở hai mức sức mạnh.
- `test/chieu_than.js`: chiêu riêng của bốn vị thần và Đêm Trắng, né đúng thì không mất máu, không né thì trúng.
- `test/quyen2.js [lam|luc|xich]`: đi hết 30 nhiệm vụ quyển hai. `test/phim2.js [phim,phim]`: xem hết và bỏ qua từng phim quyển hai. Thêm `GAME=<bản dựng>` để thử bản khác.
- `test/nhip_khung.js`, `test/fps_that.js`, `test/chi_phi.js`: bộ tự chỉnh độ nét, thời gian khung thật và chi phí từng khâu vẽ. Thêm `GPU=1` trên máy có GPU.
- `test/ba_cau_hinh.js`, `test/chon_tay.js`: đối chứng các bộ tự giảm chất lượng; mức đồ họa chọn tay phải được giữ.
- `ban_thu.py`: gộp hai nhánh trên bản sao tạm và dựng bản thử Lò Rèn Cổ.
