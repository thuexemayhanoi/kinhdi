# Báo cáo phần C: bối cảnh Nhật

## Đã làm
| Mã | File | Nội dung |
|---|---|---|
| BC11 | `canh/BC11.js` | Nhà Nhật cho JP01: phòng sáu chiếu, hành lang gỗ, tokonoma, cửa sổ giấy có trăng, vườn đêm. Năm máy: `tinh`, `hanhLang`, `nguoc`, `san`, `sanNgoai` |
| BC12 | `canh/BC12.js` | Hành lang nhà trọ 15 m, thảm đỏ, lồng đèn; phòng `cuaTruot` mở ra được |
| BC13 | `canh/BC13.js` | Phòng tắm gạch, bồn gỗ, bóng đèn trần, cửa sổ cao |
| VD30 | `do-vat/ghe-dua.js` | Ghế bập bênh, vật lý lăn không trượt 480 Hz. Track `day`, `giu`, `ma`; `suKien(track, ts, dai)` cho bộ tiếng |
| VD31 | `do-vat/cua-truot.js` | Cửa trượt shoji, fusuma; track `mo` (mét), điểm `tay`, `tay2` |
| VD32–VD44 | `do-vat/do-nhat-phong.js` | Andon, bàn thấp, đệm, tủ tansu, chuông gió, búp bê gỗ, gương phủ vải, ấm gang, bình phong, ô giấy, guốc, lồng đèn, hoành trống |
| HT02 | `hien-tuong/bong-nguoi.js` | Người vô hình chỉ đổ bóng; dáng `ngoi`, `dua-tay`, `dung`; track `hien`; `luc()`, `bongTrenSan()` cho QA |

`canh/BC11-chung.js` là vật liệu dùng chung (chiếu, giấy, tường đất, gỗ). Lõi thêm tham số đèn `canGan` trong `hinh/san-khau.js`: mặt cắt gần của bản đồ bóng, cần khi đèn đặt xa, không đổi độ suy giảm.

## Dùng cho JP01
- Cú lộ bóng: `may.nguoc` hoặc `may.san`, nhìn từ trong phòng ra nên bóng đứng thẳng. Ở `tinh` và `sanNgoai` bóng lộn ngược, đọc chậm.
- Giữ ghế ở `diem.sauGhe`, yaw 112. Ra ngoài đứng ở `diem.ngoaiCua`; gần hơn thì dễ tưởng bóng là của cô.
- Phim mẫu đủ diễn biến 36 giây: `thu/mau/bc11.json`.

## Cách kiểm
- `node --test thu/boi-canh-nhat.test.js`: 15 bài. Ghế tất định, năng lượng chỉ giảm khi không đẩy, giữ thì dưới 0,2°, lăn không trượt; chỗ diễn cách vật cản; bóng người lọt đúng ô trăng và đi theo ghế.
- `node qa/truoc.mjs` cho `bc11`, `bc12`, `bc13`: 0 lỗi, còn vài cảnh báo (phần lớn do nối các cú máy thử cạnh nhau).
- Đã dựng ảnh 854×480 và mở xem ba cảnh, bộ đạo cụ, đoạn bóng hiện dần. Khung 110–280 ms khi chạy một tiến trình, phần lớn dưới 180 ms; khung đầu khoảng 1 giây vì nạp.
- Hai lượt tác tử AI xem ảnh độc lập, không được báo trước nội dung. Đây không phải người xem thật. Lượt một chê vệt lưng ghế và mảng sáng trên cửa, đã sửa. Lượt hai: nhận ra người búi tóc đang ngồi 85 % ở `san`, 75 % ở `nguoc`, 35 % ở `tinh`.

## Bổ sung V2
- `BC11.vungNhin = { ghe, bong, nen }`. `ghe.hop` là hộp thế giới. `bong` và `nen` có cặp vùng `dau` (trên ván) và `than` (trên chiếu), ghi bằng đa giác `san: [[x, z]]` ở y = 0, cùng chất liệu, cùng trong mảng trăng. Chiếu lên màn hình bằng `CanhSong.chieu`. Số đo chỉ đúng khi ghế gần như đứng yên.
- `node thu/do-vung-nhin.mjs` đo trên ảnh thu về 427 px, tỷ lệ sáng nền/bóng (1 = không phân biệt được):

| Máy | Vùng | Trước (24,5 s) | Lúc hiện đủ (26,7 s) | Sau (29 s) |
|---|---|---|---|---|
| `nguoc` | đầu | 0,98 | 2,71 | 2,73 |
| `san` | đầu | 0,99 | 2,77 | 2,75 |
| `tinh` | đầu | 1,10 | 6,85 | 6,83 |

  Tương phản cao chưa chắc dễ hiểu: `tinh` tương phản nhất nhưng bóng lộn ngược nên người xem vẫn khó nhận ra.
- `xoa` cho BC11, BC12, BC13, dùng chung `donNhom` của phần B (đã thêm trả vật liệu đổ bóng riêng `customDepthMaterial`). BC11: bộ nhớ từ 248 xuống 1 lưới, 59 xuống 7 vân; dựng lại ra ảnh giống hệt từng điểm.

## Tự chấm
| Phần | Điểm | Lý do |
|---|---|---|
| BC11 | 8 | Bố cục nhiều lớp, sáng có nguồn. Tác tử xem độc lập chấm 6–7 |
| Ghế | 8 | Chuyển động và bóng nan lưng thuyết phục; chưa có vết mòn riêng ở tay vịn |
| HT02 | 7,5 | Đọc nhanh ở góc trong phòng, yếu ở góc ngoài |
| Cửa trượt | 7,5 | Chạy đúng, đã dựng; chưa diễn cảnh tay người kéo cửa |
| Đạo cụ | 7,5 | Nhận ra ngay, hoa văn tự vẽ |
| BC12 | 7,5 | Chiều sâu tốt; vách gần máy còn phẳng |
| BC13 | 7 | Đủ chất cũ; phản chiếu trên nước và gương là vẽ sẵn |

## Còn lại
- Lúc bóng người đang mờ dần còn hạt nhẹ trong khoảng 1,5 giây.
- Tia trăng hắt một mảng sáng nhỏ lên nẹp cửa hai bên khi nhìn từ trong phòng.
- Dáng `dua-tay` đọc rất rõ ở `san`. Dáng `dung` và tóc xõa đã xem; tóc xõa khó nhận ra hơn búi tóc.
- CHƯA XEM: `ts.phu: 0` của gương; ngăn kéo tủ lúc mở; clip chạy liên tục (mới xem khung rời).
- Người trong ảnh thử là lưới tạm của phần A. Cần xem lại chỗ tay nắm lưng ghế khi có lưới thật.
- BC12: nhấp nháy đèn gần thì phải đặt cùng đợt cho `gan` và `longDen1`. BC13: cho `bong` và `hat`.
