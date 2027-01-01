# V7 phần A: bước chân

Nhóm 02, 03, 04, 05, 18. Người chấm là tác nhân dựng phim, không phải chủ kênh. Tiếng: CHƯA NGHE.

| Nhóm | Điểm | Xem ở đâu |
|---|---|---|
| 02 Đi, rón rén | 7 | V701 cả phim; V717 0–8,6 s và cảnh C2, C3; KD00 0–4 s |
| 03 Xoay, lùi | 7 | V702 0,5–4,5 s xoay 45/90/180°; 6–8,9 s lùi; KD00 9,4–11,7 s |
| 04 Trọng lượng | 7 | V716 9–10,5 s bước qua gỗ; 13–16 s và 25–28 s cầu thang; V717 cảnh C3 xách nặng |
| 05 Chạy | 7,5 | V703 0,9–3,8 s lấy đà, pha bay, hãm; 8–9,9 s chạy hoảng, ngoái đầu, rẽ |
| 18 Chuyển tiếp | 7 | V703 3,1–4,2 s dừng còn đà; 12,9–15 s chống gối thở; V702 9–12 s đi có rẽ gắt |

## Đổi gì trong đường mặc định (kịch bản cũ tự hưởng)
- Gót chạm trước rồi bàn chân lăn xuống; gót nhấc vừa đủ để hông khỏi phải hạ, nên gối duỗi gần thẳng khi đi.
- Hông đi trước, ngực trễ 45 ms, tay trễ 70 ms. Tay vung tới thì gập khuỷu, vung lui thì duỗi.
- Quán tính giải sẵn ở 60 Hz: ngực là con lắc ngược trên hông. Hãm thì còn chồm tới rồi mới lắng, rẽ thì ngả vào trong.
- Xoay tại chỗ: 2, 3 hoặc 4 bước tùy góc và giờ; mắt, đầu, vai đi trước; hông quay theo từng chân đặt xuống.
- Đi xong thì nghỉ dần lên một chân. Góc ngoặt của đường đi được bo tròn.
- Xoay bàn tay vào điểm nắm đi theo tầm xoay cổ tay, không lật đường tắt.
- Thực thể (`thucThe`) giữ cách đi, cách xoay cũ.

## Lệnh kịch bản mới
```
@di LAN x,z kieu=<kiểu>     thuong cham nhanh ronren so tham lui ngang khap voi chay hoang bac
@di … kieu=ngang mat=0      đi ngang, mặt giữ hướng 0°
@di … kieu=khap dau=L       chân đau là L
@di … vuot=x,z,cao,dày      bước qua vật ở x,z
@mang LAN nang=.9 ben=R t=0 den=7     ben: L, R, LR (ôm hai tay)
```
- `chay`, `hoang` có pha bay; tự lấy đà hai bước đầu, hãm hai bước cuối.
- Bậc thềm, cầu thang: bối cảnh khai `san(x, z)` trả độ cao sàn (mẫu: `canh/BC04.js`), bộ lập bước tự đặt mỗi mặt bậc một bàn chân. Nên dùng `kieu=bac`.
- Ngoái đầu khi chạy: dùng `@nhin` như thường.

## Cho phiên khác
- Chữ ký hàm lớp không đổi. `dx.bayLuc(t)` = đang ở pha bay; `dx.G.chay` 0–1 = mức đang chạy; `dx.L.xoay` = các đoạn xoay; `dx.G.cao` = độ cao sàn dưới hông.
- `dx.L.duong[i].kieu` = tên kiểu đi.

## Cách kiểm
```
node --test thu/v7-buoc-chan.test.js
node kinhdi.mjs lam V703 --rong 854 && node qa/chuyen-dong.mjs ra/V703/V703-854.phim.json
```
Phép đo mũi chân: hai chân rời sàn chỉ được bỏ qua khi CẢ HAI đang trong bước chạy, và khi đó có giới hạn riêng (≤ 12 cm, ≤ 0,2 s). Ngưỡng đi bộ giữ nguyên; có phép gài lỗi chứng minh.

Khớp nhảy lớn nhất giảm so với mốc: KD00 0,73 → 0,35 cm. Mọi phim cũ và mới đạt ngưỡng.

## Lỗi còn lại
| Phim, giây | Lỗi |
|---|---|
| V717 4–8,4 | HOLD riêng kiểu khập khiễng: nhịp lệch đọc được ở góc chéo, nhìn chính diện thân đổ còn nhẹ, chừng 6/10 |
| V717 cảnh C1, V703 | bàn tay buông và bàn tay chạy xòe thẳng, chưa nắm hờ (phần của phiên E) |
| V703 4–5 | đứng sau khi dừng chạy, lồng ngực thở chưa đủ mạnh (phần của phiên C) |
| V716 20–24 | đi trên chiếu nghỉ bằng bước ngắn `bac`, hơi dè dặt |
| chưa có phim thử | chạy trong hành lang hẹp, chạy cầm đèn, ôm vật hai tay (`ben=LR`): mã có, CHƯA XEM |
