# Toàn thân (phiên B): nhóm 01, 06, 07, 14

Chấm trên commit `e48e90c`. Đã xem ảnh và dải khung, CHƯA NGHE.

| Nhóm | Điểm | Trạng thái |
|---|---|---|
| 01 Xương và khớp | 7,5 | PASS |
| 06 Ngã, đứng dậy | 7,5 | PASS |
| 07 Bò, trườn | 7,5 | PASS |
| 14 Phản ứng | 7 | PASS |

## Lệnh mới
```
@nga MIA t= kieu=truoc|sap|sau|nghieng|truot|vap|loang [ben=L|R] [chong=0|1] [giu=1]
@dungday MIA t= [toi=...] [nhanh=]
@bo MIA x,z t= kieu=goi|nhanh|lui|chui|truon|ma [toc=] [vao=]
@phan MIA kieu=chemieng|bittai|omdau|ne|khung|nintho|run|lui|nghetuong|nhinkhe|lan|hoang t= tu=
@thuc MA kieu=troi|cham|khung|theodoi|dautre t= den=
```
- Đề bài ghi `@day` cho động tác dậy. Tên đó trùng với `@day A B` (đẩy) của phần hai người, nên đổi thành `@dungday`.
- `@giat`, ngồi, đứng, tựa tường cũ không đổi lệnh, phim cũ tự hưởng.

## Cách làm
- Mỗi đoạn trên sàn là một dãy khóa nung thành bảng 60 Hz. Hai khóa bằng nhau thì điểm chống đứng yên tuyệt đối. Không nhớ khung trước, tua ngược ra cùng số.
- Hông rơi theo rơi tự do, tới sàn còn nguyên đà. Gối, khuỷu đã chống thì hông, vai nhường theo.
- Giật mình: đầu trước, vai sau 0,03 s trở lên, hông sau nữa, cả người né ra xa nguồn. Có người đỡ thì phần tự chồm và tay chống gối nhả ra.

- `DT023` (che miệng): tay áp theo đầu thật, tự dùng tay bên kia hướng nhìn. Quay lưng hẳn lại điểm đang nhìn trong lúc che thì tay hở miệng khoảng 6 cm lúc đang xoay.

- Rời thế đứng (`@nga`, `@bo`) khi tay còn cầm đồ: tay mở ra để chống, vật rơi xuống sàn theo đà tay, nảy nhỏ, lăn rồi nằm yên. Đèn vẫn sáng. Sau đó tay trống, muốn có lại thì `@cam` sau khi với tới `den1`.
- `@tha` giữa không trung: vật rơi như trên. Chỗ nằm (`dat`) cách tay dưới 35 cm, hoặc vật có track `cho`, thì hiểu là đặt xuống như cũ.
- Sàn có thềm, bậc: cả đoạn lấy độ cao chỗ người đáp xuống. Bò qua chỗ sàn đổi độ cao chưa làm, lúc dựng sẽ báo lỗi.

- Tay áp lên đầu (`chemieng`, `nintho`, `bittai`, `omdau`, `DT023`, `@chemieng`): `hinh/nguoi/ap-mat.js` đặt lòng tay chạm mặt da thật của từng người rồi khép ngón ôm theo. Đổi chỗ áp thì sửa bảng `CHO` trong `dong-co/lop/san/tiep-xuc.js`; độ xa máy tự tính.

## Cách kiểm
```
node qa/v7.mjs --phim V704,V705,V714
node --test thu/v7-toan-than.test.js
```
- Trên sàn không có chân trụ, nên đo trượt của tay, gối, khuỷu, mũi chân (≤ 3 cm), lún (≤ 0,5 cm), độ hở, gia tốc rơi. Ngưỡng của đoạn đi giữ nguyên.
- Góc xoay đùi trên sàn đọc từ cẳng chân vì công thức cũ vô nghĩa khi đùi gập ngang: trần 62°, lúc hông sát sàn 95°.
- `qa/v7/khop-nhay.mjs` đưa nguyên kết quả `qa/chuyen-dong.mjs` (khớp nhảy trên 1 cm, khớp quá tầm, trượt chân) vào nhóm 01, 18, và 06 nếu phim có ngã. Lượt mặc định đo cả TG08.
- `qa/v7/ap-mat.mjs` (nhóm 08, 14): khe lòng tay ≤ 1 cm, môi tới tay ≤ 1 cm, lún ≤ 0,5 cm, ngón hở ≤ 1,5 cm. Gài lỗi: `--loi ho|lun|ngon`.
- Giật mình đo bằng hiệu hai lần dựng có và không có cú giật. Cú chạm vai nhẹ (k < 0,3) chỉ cần nhúc nhích.
- Gài lỗi: `--loi truot|lun|noi|gay|saiHuong|yeu`, lỗi nào cũng bị bắt.

## Còn lại
- V705 4,65–4,85 s: đầu lẹm 4 cm vào mép bàn.
- V714 9,95 s và 10,95 s: váy thực thể xuyên người 1,4–2,1 cm; 9,6 s gối lộ ngoài váy; 14,9 s tóc MIA giãn 8,8 cm lúc ôm đầu (phần tóc áo).
- `kieu=nghieng` chưa có trong phim thử: cổ tay lún 0,8 cm lúc chống dậy, hông khép 33° trong một khung. `kieu=sap`: mũi chân lún 0,6 cm hai khung.
- Đỡ dậy từ sàn có hai người: chưa làm.

Sửa nhỏ ở file người khác: `qa/v7/mat-dung-yen.mjs` (không coi lúc ngã là đứng yên), `bien-dich.js` (bỏ tiếng bước khi ở trên sàn), `qa/do.mjs`, `qa/chuyen-dong.mjs` (biết đoạn trên sàn), `thu-vien/the.js`, `do-vat/kho.js` (bàn VD29).
