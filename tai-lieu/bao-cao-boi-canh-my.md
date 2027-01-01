# Báo cáo phần B: bối cảnh Mỹ

## Đã làm
| Mã | Nội dung | Tự chấm | Lý do |
|---|---|---|---|
| BC01 | Hành lang nhà ngoại ô, kho sâu 1.1 m, mảng tường trống, cầu thang, bếp tối có trăng | 8/10 | Hai cửa, tranh lệch, vệt ố và đèn bàn đọc rõ ở 854×480, có ba lớp chiều sâu. Trừ điểm: góc trần phía bếp tối, áo treo còn đơn giản |
| HT01 | Cánh cửa thứ hai: ố viền → khung lồi → cánh → núm; hoặc có sẵn từ đầu cú máy | 8.5/10 | Dùng lại chính lưới VD01 nên giống hệt cửa kho, cỡ cửa trên 8% khung ở góc rộng, không cần chớp sáng |
| BC02 | Tầng hầm giặt: cầu thang hở bậc, máy giặt và máy sấy, nồi nước nóng, dây phơi ga, bóng dây kéo | 8/10 | Vật liệu và dầm trần ra nhà thật, có chỗ nấp sau tấm ga. Trừ điểm: dây kéo bóng đèn còn đứt nét khi nhìn xa |
| BC03 | Phòng khách: sofa nhìn ti vi, lối tối sau lưng, lò sưởi, đồng hồ cây | 7.5/10 | Bố cục dùng được ngay cho cảnh "có người sau lưng". Trừ điểm: gạch lò hơi đỏ, góc phải của góc rộng tối |

Đạo cụ (18): VD10 đèn bàn, VD11 đèn cây, VD12 khung tranh, VD13 ghế gỗ, VD14 bàn console, VD15 giá kho, VD16 hộp các-tông, VD17 điện thoại quay số, VD18 đồng hồ quả lắc, VD19 công tắc, VD20 máy giặt/máy sấy (`kieu`), VD21 tủ lạnh, VD22 búp bê vải, VD23 xe nôi, VD24 hộp nhạc, VD25 sofa/ghế bành (`cho`), VD26 ti vi, VD28 đèn trần (`kieu`: chup, day). Còn trống VD27, VD29. Track và tham số ghi ở đầu mỗi file.

## Dùng cho US01
- Máy: `BOI_CANH.BC01.may` có `rong, quaVai, canTay, tuGia, cuaHai, tayHai, dauBep`, dạng `[px,py,pz, tx,ty,tz, fov]`. `quaVai` ở sau vai trái để thấy trọn giá trống.
- Cửa kho `cuaKho` mở vào trong, `goc` 0..94. Buông tay trước khi cửa mở quá khoảng 12°, vì núm đi xa khỏi tầm với.
- HT01: `ts = { dat: CUA_HAI, cua: TS_CUA, hien, tay, goc }`, hai hằng lấy từ `canh/BC01.js`. Bỏ `hien` thì cửa có sẵn. `goc` dương là cửa hé ra hành lang, sau cánh là bóng đen.
- Tranh `tranh` treo đúng chỗ cửa mọc. Khi cửa có sẵn: `"track": { "cho": [[0,[1.0,1.56,0,0]]], "roi": [[-9,1]] }` để tranh tựa chân tường cạnh cửa. Khi cửa mọc dần: cho `roi` trước lúc `hien` ≈ 0.55.
- Ví dụ chạy được: `thu/mau/bc01.json`.

## Sửa vào lõi
- `hinh/phim.js`: gọi `cap(tt, t, muc)`, `muc` là mức đèn theo track và nháy, để chao đèn tối theo ánh sáng.
- `dong-co/canh-song.js`: đèn bối cảnh có `theo: 'idDen'` là ánh hắt, mức nhân theo đèn gốc.
- `do-vat/cua.js`: thêm rãnh và gờ quanh ô ván. Không đổi điểm chạm hay vật cản.

## Bổ sung V2
| Bối cảnh Mỹ | Số | Mã |
|---|---|---|
| Dựng được mô hình | 3 | BC01, BC02, BC03 |
| Đã xuất ảnh và mở xem | 3 | BC01, BC02, BC03 |
| Có diễn viên tương tác với đạo cụ | 3 | BC01 xoay núm cửa kho; BC02 kéo dây bóng đèn, đèn tắt rồi bật; BC03 tắt đèn cây, chỉ còn ti vi |

Cả ba dùng người tạm, chưa có lưới người thật của phần A. Mã BC04–BC10 chưa làm.

- Dọn bộ nhớ: mỗi bối cảnh có `xoa(nhóm)`; `taoPhim(...)` trả thêm `xoa(mã cảnh)` gọi tới hàm đó, kèm trả bản đồ bóng của đèn. Chưa có chỗ nào trong dây chuyền quay tự gọi, chỉ bài kiểm gọi.
- `node thu/boi-canh-my-dung.mjs` (trình duyệt thật): dựng, dọn, dựng lại 4 lần, ảnh trùng từng điểm, bộ nhớ không tăng. BC01 từ 434 lưới và 50 vân còn 1 lưới và 7 vân của chính bộ dựng hình.
- ID bối cảnh sai: báo `cảnh C1: không có bối cảnh BC99`, có bài thử trong Node và trong trình duyệt.
- Tỷ lệ: cửa 2.04 m với người 1.66 m là 1.23 lần; núm cao 1.0 m, lệch hông dưới 20 cm.
- Máy không nằm trong tường; tay nắm không bị tường, đồ đạc hay thân người che ở các góc chính lúc đang chạm.
- **BỊ CHẶN, CHƯA ĐỐI CHIẾU:** cách dựng hallway, basement của create-rule-horror-video @ 0e1d5826. Chế độ tự động của phiên không cho gắn repo ngoài, nên chưa đọc dòng mã nào của repo đó. BC01, BC02 là tự viết, không lấy gì từ đó.

## Cách kiểm
- `node --test thu/boi-canh-my.test.js`: 17 bài. Gồm vật cản hợp lệ, điểm diễn và máy không kẹt, cửa kho quét hết cung không quệt giá, mảng trống ≥ 1.3 m, hai cửa trọn trong góc rộng, HT01 tất định, chu kỳ quả lắc, tranh rơi đúng √(2h/g), ánh hắt theo đèn gốc, ≤ 5 đèn và ≤ 2 đèn có bóng.
- `node qa/truoc.mjs` trên ba phim thử `thu/mau/bc01..03.json`: 0 lỗi, còn cảnh báo liên tục vì các phân cảnh thử cùng xem lại một đoạn thời gian.
- Đã mở ảnh tĩnh mọi góc máy của BC02, BC03, các góc chính của BC01 và 15 đạo cụ trong `thu/mau/dao-cu-my.json`.
- Tốc độ sau khung đầu: BC01 khoảng 190 ms, BC02 khoảng 175 ms, BC03 khoảng 220 ms ở 854×480. Khung đầu mất khoảng 1.1 s để dựng vân.

## Còn lỗi, chưa làm
- CHƯA XEM dạng video: mọi chuyển động (cửa mọc, tranh rơi, quả lắc, máy giặt rung, ti vi nhiễu) mới xem qua ảnh tĩnh hoặc đo bằng số.
- CHƯA XEM với lưới người thật của phần A: ảnh kiểm dùng người tạm.
- CHƯA XEM: HT01 với `goc` (cửa thứ hai hé mở); máy giặt mở nắp; xe nôi gập mui; búp bê đổ; ghế đổ.
- VD01 mở vào trong thì mép cánh lẹm khoảng 4 cm vào nẹp phía bản lề, vì trục quay đặt ở mặt trước cánh. Các góc máy gợi ý không thấy. Sửa phải dời trục, sẽ đổi tọa độ núm, nên để phiên chính quyết.
