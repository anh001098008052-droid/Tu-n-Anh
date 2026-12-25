# Nguồn gốc và giấy phép tài nguyên

Lập ngày 23/12/2026 từ các tệp thật trong `game/`, lịch sử git và nhật ký làm việc. Danh sách từng tệp kèm mã SHA-256: `ASSET_INVENTORY.csv` (tạo lại bằng `python3 tools/kiem_ke.py`).

Đây là bản kiểm kê kỹ thuật, không phải ý kiến pháp lý.

## Tóm tắt: 144 mục

| Trạng thái | Số mục | Nghĩa |
|---|---|---|
| ĐỦ ĐIỀU KIỆN | 16 | Viết riêng cho dự án, hoặc có giấy phép mở cho phép thương mại |
| CẦN CHỦ DỰ ÁN XÁC NHẬN | 20 | Có nguồn rõ, còn thiếu bằng chứng phía chủ dự án |
| CHƯA XÁC MINH | 108 | Không có bằng chứng quyền sử dụng. **Phải thay hoặc bổ sung bằng chứng trước khi phát hành** |

## A. Chưa xác minh: cắt từ hai ảnh mẫu

Hai ảnh `e88d9499-image.png` và `3cb5a49e-image.png` do chủ dự án gửi ngày 22/12/2026. Không có thông tin tác giả, công cụ tạo hay giấy phép đi kèm.

| Nhóm | Số ảnh | Mã |
|---|---|---|
| 10 cảnh, mỗi cảnh 3 đến 4 lớp, và ảnh nhỏ | 48 | `b_ bl_ bm_ bf_ t_` với `m1` đến `m4`, `n1` đến `n6` |
| Icon chiêu | 28 | `i_*` |
| Quái, NPC | 17 | `m_bunny`, `m_wolf`, `m_elder`, `m_spider`, … |
| Mặt đất, bục, cây, tháp | 15 | `g_*`, `p_*`, `o_*` |

Cắt, phóng nét hay tách nền không làm phát sinh quyền sở hữu với ảnh gốc.

## B. Cần chủ dự án xác nhận

| Mục | Nguồn | Cần bổ sung |
|---|---|---|
| Nhân vật chính (`h3`) | `tools/hero/thiet-ke-goc.png`, gửi 23/12/2026 | Ai vẽ hoặc công cụ AI nào tạo, tài khoản nào, câu lệnh, ngày tạo, điều khoản lúc đó |
| 3 tộc cũ, 8 quái và NPC, 2 cảnh Làng và Võ Đài (19 mục) | Canva AI, tài khoản của chủ dự án, 22/12/2026 | Chụp lại lịch sử tạo ảnh và điều khoản áp dụng cho gói đang dùng |

Điều khoản AI của Canva ghi người dùng sở hữu kết quả trong quan hệ với Canva và được dùng cho mục đích hợp pháp, tự chịu rủi ro; kết quả có thể không độc nhất. Việc ảnh AI có được bảo hộ bản quyền hay không tùy luật từng nước. Đọc bản hiện hành: https://www.canva.com/policies/ai-product-terms/

## C. Đủ điều kiện

- **Chuyển động nhân vật game 3D:** không phải tự viết; lấy từ CMU Motion Capture Database và KayKit (xem `THIRD_PARTY_NOTICES.md`).
- **Mã nguồn, animation của bản 2D, shader, mô hình 3D dựng bằng mã, trang bị, tinh linh:** viết riêng cho dự án với trợ giúp của AI viết mã.
- **Âm thanh, nhạc nền, giọng nói:** tổng hợp bằng mã WebAudio, không có tệp ghi âm.
- **Cốt truyện, lời thoại:** viết riêng, có trợ giúp của AI.
- **three.js, Baloo 2, Bungee:** xem `THIRD_PARTY_NOTICES.md`.

Dự án không có tệp mô hình Blender, glTF hay tệp nhạc nào.

## D. Công cụ và mô hình AI đã dùng

| Công cụ | Việc | Giấy phép của công cụ | Có nằm trong game không |
|---|---|---|---|
| Canva AI | Tạo ảnh mục B | Điều khoản Canva | Chỉ có ảnh kết quả |
| Nano Banana (Gemini) | Đã có công cụ `tools/nano_banana.py`, chưa tạo ảnh nào | Điều khoản Google | Chưa |
| Claude | Viết mã, cốt truyện, vẽ bằng mã | Điều khoản Anthropic | Không |
| Real-ESRGAN | Phóng nét | BSD-3-Clause | Không |
| LaMa (`big-lama`) | Xóa vật thể khỏi phông | Apache-2.0 | Không |
| IS-Net, bản anime và bản chung | Tách nền | Apache-2.0 | Không |

Giấy phép của mô hình cho phép dùng công cụ, không cấp quyền với ảnh đầu vào.

## E. Tham khảo không dùng làm tài nguyên

`LoRen.mp4` và ảnh mẫu giao diện lò rèn chỉ dùng để xem bố cục, không cắt hình nào vào game.
