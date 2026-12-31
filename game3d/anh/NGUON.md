# Nguồn ảnh bề mặt

Tất cả đều là giấy phép CC0 (dùng tự do, kể cả thương mại), lấy từ gói npm `aframe-enviropacks` 0.10.0. Readme của gói ghi: ảnh từ Texture Haven và CC0 Textures, CC0.

| Tệp | Ảnh gốc | Nguồn |
| --- | --- | --- |
| co | aerial_grass_rock | Texture Haven |
| dat | forrest_ground_03 | Texture Haven |
| da | rock_05 | Texture Haven |
| cat | sandstone_cracks | Texture Haven |
| tuyet | Snow003 | CC0 Textures |
| reu | mossy_rock | Texture Haven |
| vo | bark_brown_02 | Texture Haven |
| van | brown_planks_04 | Texture Haven |

Ảnh đã được thu về 1024 điểm và chia cho màu trung bình bằng `tools/lam_be_mat.py`.

## Bầu trời (`troi.webp`)

Độ phủ và sáng tối của mây tách từ hai ảnh trời HDR của Poly Haven, giấy phép CC0: `kloofendal_48d_partly_cloudy_puresky` (mây cụm) và `overcast_soil_puresky` (mây âm u), lấy từ bản sao GitHub `zuujis-cc0/polyhaven-hdris-pure-skies`. Xử lý bằng `tools/quet/may.py`; màu trời do game tự tính theo giờ và thời tiết.

## Vật quét thật (`ho/quet.glb`)

Mô hình quét ngoài đời của Poly Haven, giấy phép CC0, lấy từ các kho `zuujis-cc0/polyhaven-models-nature`, `-nature-3`, `-nature-5` và `-containers-and-storage` trên GitHub, rút gọn lưới bằng `tools/quet/rut_gon.py`:
rock_moss_set_01, rock_moss_set_02, boulder_01, namaqualand_boulder_02, namaqualand_boulder_04, coast_rocks_05, coastal_cliff_02, tree_stump_01, dead_tree_trunk, wine_barrel_01, wooden_crate_01, wooden_crate_02, wooden_bucket_01, wooden_bucket_02, wicker_basket_01, wicker_basket_02, treasure_chest.

## Người dân (`ho/dan.glb`)

Lưới cơ thể, ảnh da mặt, mắt, lông mày và tóc: MakeHuman base mesh và tài nguyên đi kèm (Data Collection AB, Joel Palmius, Jonas Hauquier), giấy phép CC0 1.0, lấy từ gói npm `ara3d-data` 1.4.0. Áo quần, giáp, khăn, nón và việc ghép vào bộ xương: tự làm, dựng bằng `tools/nguoi/dan_nguoi.py`. Các gương mặt là khuôn chung, không phải người thật.

## Khói, lửa, bụi, vết đất (`khoi/`)

Tự làm. `no`, `bui`, `khoi`, `lua` là ảnh động 64 khung nướng từ mô phỏng chất lỏng 3D viết trong `tools/khoi/mophong.py`; mỗi khung lưu độ sáng theo từng hướng nên khói ăn theo nắng trong game. `vet.jpg` (đất nứt, cháy sém, sương giá, vết chém) sinh bằng `tools/khoi/vet.py`. Không dùng ảnh của bên thứ ba.

## Núi, tường vữa và lá cây

Ba nguồn đều của Poly Haven, giấy phép CC0 (https://polyhaven.com/license), lấy từ bản sao GitHub https://github.com/zuujis-cc0/cc0-catalog

- `nui.webp`, `nui_n.webp`: aerial_rocks_02, làm bằng `tools/lam_be_mat.py`
- `vua.webp`, `vua_n.webp`: painted_plaster_wall, làm bằng `tools/lam_be_mat.py`
- `la.webp`: ảnh lá của island_tree_01, cắt bằng `tools/quet/la.py`

## Cây thật (`ho/cay.glb`, `ho/cay-nhe.glb`)

Rút gọn và nướng lại từ mô hình cây quét của Poly Haven, giấy phép CC0, lấy từ các kho `zuujis-cc0/polyhaven-models-nature*` trên GitHub, bằng `tools/quet/nuong_cay.py`, `tools/quet/nuong_dat.py` và `tools/quet/dong_cay.py`. `cay-nhe.glb` là bản nhẹ cho điện thoại.

# Bản hành động (`hanhdong.html`)

## Xe (`ho/pho/xe.glb`)

"Asia 3D Assets" của PandhuWibowo, https://github.com/PandhuWibowo/asia-3d-assets, giấy phép CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Đã chỉnh sửa: lật gương xe bốn bánh cho đường đi bên phải, bỏ chữ gốc và vẽ lại sơn, biển số, giảm lưới thành bốn mức, thay chất liệu. Sedan, hatchback và SUV nặn lại từ xe bảy chỗ của kho này. Làm bằng `tools/xe/dong_xe.py`. Khi chạy, `js/hd/xekieu.js` sửa tiếp bốn xe con: bỏ lưới tản nhiệt gốc, thay mặt trước, đèn, ốp, thanh nóc và lốp dự phòng tự dựng. Biển số trong game là số ngẫu nhiên.

## Người phố (`ho/pho/nguoi.glb`, `nguoi-nhe.glb`)

Microsoft Rocketbox Avatar Library, https://github.com/microsoft/Microsoft-Rocketbox, giấy phép MIT, Copyright (c) Microsoft Corporation. Đã chỉnh sửa: chọn hai mươi người, đổi sắc da, tóc và áo, giảm lưới ba mức, gộp ảnh, rút bộ xương còn 29 khớp, lấy mẫu lại cử động. Làm bằng `tools/pho/nguoi_luoi.py` và `nguoi_dong.py`.

## Bề mặt phố (`anh/pho/`)

Poly Haven (asphalt_04, asphalt_02, painted_plaster_wall, damaged_plaster, plastered_wall_04, clay_roof_tiles_02, terracotta_floor_tiles) và ambientCG (PavingStones002, PavingStones003, CorrugatedSteel005), đều CC0, lấy từ bản sao `zuujis-cc0` trên GitHub. Làm bằng `tools/pho/be_mat.py`.

Nhà cửa, biển hiệu, đường sá, đồ đạc và luật giao thông: tự làm bằng mã. Tên cửa hàng trên biển là tên đặt ra.

## Thuyền (`ho/pho/tau.glb`)

Hai mô hình lấy qua kho https://github.com/bob6664569/open-water, giấy phép CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/):

- "ZEFIRO" của angelo raffaele catalano, https://sketchfab.com/3d-models/zefiro-5c29921a556346f09684eadfbc51a91d
- "Boat" của Firdaus Sahak, https://sketchfab.com/3d-models/boat-dc676eac5985450a9271f9b31eb47778

Đã chỉnh sửa: đổi kích thước, màu và chất liệu, giảm lưới thành bốn mức. Trực thăng trong cùng tệp do dự án tự dựng bằng `tools/tau/dong_tau.py`.

## Chuyển động nhân vật (`ho/pho/cudong.glb`)

- Microsoft Rocketbox Avatar Library (như trên), giấy phép MIT: đứng, đi, chạy, xoay người, bơi, đấm đá.
- CMU Graphics Lab Motion Capture Database, http://mocap.cs.cmu.edu, bản BVH của Bruce Hahne lấy qua https://github.com/una-dinosauria/cmu-mocap. Trang gốc ghi dữ liệu được dùng tự do cho nghiên cứu và dự án thương mại trên toàn thế giới. Lời ghi nguồn theo yêu cầu: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217."

Đã chỉnh sửa: chuyển sang bộ xương 29 khớp, lấy mẫu 30 hình mỗi giây, lật gương, tính sẵn đặc trưng để tìm chuyển động khớp nhất. Làm bằng `tools/pho/cudong/`.

## Chữ và ảnh màn tải

Barlow Condensed (`css/chuhd.css`), The Barlow Project Authors, https://github.com/jpt/barlow, giấy phép SIL OFL 1.1. `anh/bia.jpg` chụp từ chính cảnh trong game.

## Khuôn mặt sống (ho/pho/mat-*.glb)

- Ảnh da, bản đồ gồ ghề, độ bóng của đầu và 22 dáng biểu cảm của 20 nhân vật: Microsoft Rocketbox Avatar Library, giấy phép MIT, (c) 2020 Microsoft. https://github.com/microsoft/Microsoft-Rocketbox
- Đã chỉnh màu da, tóc, mắt và nén lại bằng `tools/pho/mat_chinh.py`. Không có dữ liệu khuôn mặt của người thật ngoài thư viện này.

## Nhân vật kiểu tranh vẽ (`game3d/ho/tranh/nguoi.glb`)

- Nguồn: các mẫu VRoid Studio bản beta của VRoid Project (Victoria Rubin, Vivi, Sendagaya Shino, Sendagaya Shibu, Sakurada Fumiriya, HairSample Female, HairSample Male), lấy từ kho công khai `madjin/vrm-samples`, thư mục `vroid/beta`.
- Giấy phép: siêu dữ liệu trong từng tệp VRM ghi `licenseName: CC0`, `allowedUserName: Everyone`, `commercialUssageName: Allow`. Các mẫu AvatarSample A, B, C có điều kiện riêng nên KHÔNG dùng.
- Đã đổi: ghép đầu, tóc, thân giữa các mẫu; nhuộm màu tóc, áo, quần; cắt tay áo; bỏ da khuất dưới vải; gắn lại vào bộ xương 29 khớp của game; giảm lưới ba mức. Công cụ: `tools/tranh/nguoi_tranh.py`, `tools/tranh/gop.py`.
- Cây, mây, cỏ, nét cọ của kiểu tranh vẽ do mã của dự án tự vẽ, không dùng ảnh ngoài. Không lấy tài nguyên của trò chơi khác.
