# Báo cáo phần A: Người

## Đã làm
| File | Việc |
|---|---|
| `hinh/nguoi/nguoi.js` | Ghép người, mô phỏng bước cố định 60 Hz. Giao diện giữ nguyên: `new Nguoi(S, hoSo, id)`, `dung(dx, t, tDau)`, `xoa()` |
| `hinh/nguoi/khung-da.js` | Khớp J → ma trận 61 xương (có xương chia xoắn ở cánh tay, cẳng tay, đùi; 15 đốt ngón mỗi tay). Bảng dáng tay `DANG_TAY` |
| `hinh/nguoi/khoi-dac.js` | Tạc khối bằng trường khoảng cách, bọc lưới, trải vân theo đường may, gắn da |
| `hinh/nguoi/than.js`, `vai-ao.js` | Áo len, hoodie, sơ mi, áo phông, cardigan; quần jean, vải, ống rộng; tất, giày, dép, chân trần; váy và tà áo mô phỏng |
| `hinh/nguoi/dau.js`, `ve-mat.js` | Đầu có khe mắt và khe miệng mở thật: mí trượt trên nhãn cầu, hàm quay, răng, lưỡi, lông mày từng túm; da vẽ bằng canvas |
| `hinh/nguoi/toc.js` | `duoingua`, `bob`, `bui`, `bac`, `dai`, `ngan`, `troc` |
| `hinh/nguoi/tay.js`, `chat-lieu.js` | Bàn tay liền khối có móng; vải và da (`MeshStandardMaterial`, da có ánh sáng lọt dưới da) |
| `du-lieu/nguoi.json` | NG01, NG02, NG03, NG04, TT01, TT02 |
| `xem/nguoi.js`, `xem/nguoi.mjs`, `xem/nguoi-toc-do.mjs`, `thu/nguoi.test.js` | Bảng hình, đo tốc độ, bài thử |

Sửa ngoài phần của mình (số liệu, không đổi giao diện):
- `hinh/nguoi/xuong.js`: `mat()` và cầu cản đầu nâng khoảng 3 cm theo đầu thật. Máy quay ngắm `LAN.mat` sẽ trúng mắt.
- `thu-vien/the.js`: thế `bitmieng` đặt lại để bàn tay che miệng. Trước đó tay che mắt.

Bổ sung theo lệnh V2:
- `hinh/nguoi/ngon.js`: `lucNgon(bam, ben, k, { kt, cam })` khép từng đốt tới khi chạm vật (`tru`, `bau`, `hop`) rồi dừng, trong tầm khớp 0–90/105/70°. Chạy trong Node, trả 15 góc, 5 đầu ngón, độ xuyên, khe từng ngón, số ngón chạm. Lòng bàn tay cũng lùi ra cho vừa tì vào vật (tối đa khoảng 13 mm, chỉ ở lưới, khớp J không đổi).
- Lưới đọc các khớp mới `Qeo`, `Qlung`, `Qco`, `Qdon`, `gapMui`; thiếu thì tự nội suy.
- Không dùng MakeHuman: đầu, tay, chân đều tự tạc.

## Cách kiểm
```
node --test thu/nguoi.test.js
node xem/nguoi.mjs than,mat,net NG01,NG02            # ảnh ra tam/nguoi/
node xem/nguoi.mjs tay,khauhinh,ronren,can NG01
DT=DT035,DT093 node xem/nguoi.mjs the NG04           # một tư thế bất kỳ
node xem/nguoi-toc-do.mjs NG01 NG02 NG03
```
Đã mở ảnh xem: toàn thân bốn góc, cận mặt, 8 nét mặt của NG01–NG04, 5 khẩu hình và 5 dáng tay, chuỗi rón rén và quay người của NG01–NG04 và TT02, các thế ngồi, quỳ, ngã, bịt miệng, và cảnh `thu/mau/loi.json` (cầm đèn, bám núm cửa).

## Số đo
- Đế chân: đứng yên lệch sàn dưới 2 mm cả sáu người; rón rén và lùi (NG01) trong khoảng −4 đến +6 mm.
- Nắm đèn pin và núm cửa (NG01–NG03, cảnh `loi.json`, lúc đã nắm chặt): đỉnh lưới lún vào vật nhiều nhất 1,4 mm. Với trụ r 15 và 19 mm, núm bầu dục, ba cỡ tay: luôn có ít nhất 3 ngón chạm. Lúc tay đang khép (w từ 0,8 tới 1) chưa đo.
- Phần tính toán mỗi khung: trung vị 1 ms; lúc độ nghiêng cán đèn đổi, khung nặng nhất 21 ms.
- Tất định: dựng thẳng tới t và dựng qua khung khác rồi tới t lệch dưới 1e-6 (NG02, TT02).
- Lưới đầu dưới 12 000 tam giác, không kể tóc. Cả người 66 000–121 000.
- Dựng một người lúc nạp: 0,6–1,2 giây.
- Thời gian cộng thêm mỗi khung, 854×480, SwiftShader, máy 4 nhân, cảnh `loi.json`, trung vị:

| NG01 | NG02 | NG03 | NG04 | TT01 | TT02 |
|---|---|---|---|---|---|
| 49 ms | **65 ms** | 60 ms | 57 ms | 40 ms | 58 ms |

NG02 vượt mức 60 ms khoảng 5 ms. Cỡ cận chưa đo riêng.

## Tự chấm
| Hạng mục | Điểm | Lý do |
|---|---|---|
| Toàn thân, dáng đi | 8 | Liền khối, khớp không vỡ, vải và tóc có trễ |
| Bàn tay | 8 | Đủ đốt, móng, gân mu; ngón ôm đúng đèn và núm cửa |
| Mặt NG01, NG03 | 7,5–8 | Mắt có hồn, nét mặt đọc rõ |
| Mặt NG02, NG04 | 7–7,5 | Ra đúng tuổi và gốc người; má NG02 còn phẳng |
| TT02 | 7,5 | Tóc phủ mặt, khi quay nhanh có kẽ hở |
| TT01 | 7 | Khối tối không mặt; chỉ hợp cỡ xa và ngược sáng |
| Váy khi ngồi | 7 | Phủ đúng lên gối |
| Váy khi ngồi xổm sâu hoặc ngã | 5 | Xem dưới |

## Còn lỗi
1. **NG04 và TT02 mặc váy, thế DT035, DT036, DT052**: một hoặc hai gối lộ ra khỏi váy. Tránh quay gần các thế này; NG01–NG03 không bị.
2. Cổ sơ mi NG03 và cổ cardigan: mép hơi răng cưa ở cỡ cận sát.
3. Tóc TT02 ở cỡ cận sát thấy gấp khúc nhẹ trên đỉnh đầu; vài sợi sau gáy bay cao khi bắt đầu bước.
4. Khoanh tay chéo sát người (DT023, DT032): vùng sau nách có mảng tối lởm chởm.
5. Nước mắt (`le`) chưa có hình, mới có ửng đỏ.
6. Hoodie đã xem trên NG01 ở cỡ trung, chưa nhân vật nào mặc; chưa có dây rút mũ.

## Thêm người mới
Chép một mục trong `du-lieu/nguoi.json`, đổi `mat` (khuôn mặt, tham số ở `KHUON` trong `dau.js`), `toc.kieu`, `ao.loai`, `quan.loai`, `chan.kieu`, `hat`. Chạy `node xem/nguoi.mjs than,mat <MÃ>` rồi mở ảnh xem.

## Nguồn
Ý "lọn tóc ống dẹt thuôn hai đầu" chuyển thể từ `hoathinh/modules/wuxia/hinh/nhan-vat/toc.js` (da9bdd0). Ý khép ngón theo trường khoảng cách từ `Emp021/pov-horror-shorts` autogrip.ts (8dd316ce, MIT), tự viết lại. Cả hai ghi trong chú thích mã; phần còn lại viết mới. Không dùng ảnh, mô hình hay mặt người thật.
