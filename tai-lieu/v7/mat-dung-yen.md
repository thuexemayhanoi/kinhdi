# V7 phần C: mặt, ánh mắt, đứng yên (nhóm 10, 11, 13)

## Đã làm
- **Lưới mặt (`hinh/nguoi/dau.js`)**: đầu mày, giữa mày, đuôi mày, hai bên, mí trên từng mắt, mí dưới, má, cánh mũi, khóe trái/phải, môi trên, môi dưới, cằm đều đi riêng. Trước đây mày nhích 6 mm, mép không kéo ngang, trán và cằm đứng im, nên "lo lắng" gần như trùng mặt thường. Giờ hai cảm xúc bất kỳ trong nhóm lo, nghi, sợ, kinh hoàng, nhẹ nhõm lệch nhau trên 3 mm ở chỗ rõ nhất.
- **Nếp da** có độ cao thật, chia bốn vùng (trán, giữa mày, quanh mắt, rãnh mũi má), hiện theo cơ đang co.
- **Môi và hàm** tách thành `lucMieng(net, khau)` và `bienMoi(i, q, M)`. `khau = { mo, rong, tron, khep, duoiLen, ham }`.
- **24 nét mặt** trong `hinh/nguoi/net.js`. Tên cũ giữ nguyên, số đổi.
- **Mặt sống (`dong-co/lop/mat-song.js`)**: mắt đổi trước, mày theo, miệng sau; trợn mắt tự dịu sau 1–3 giây; chớp không chu kỳ và rơi vào lúc đổi chỗ nhìn, dứt câu, giật mình; liếc nhỏ; vi biểu cảm; nín thở thì mím môi, thở gấp thì môi và cánh mũi theo nhịp; đang run thì mặt không thể vô cảm.
- **Đứng yên (`dong-co/lop/dung-yen.js`)**: 10 trạng thái tự chọn từ nét mặt, hơi thở, run, động tác. Mỗi trạng thái có dáng nền và vài động tác nhỏ, thưa, neo theo việc của nhân vật nên kéo giãn nhịp không đổi dáng ở các mốc. Nín thở thì giữ nguyên dáng đang có. Tay đang nắm vật cố định thì thân không tự nhúc nhích.
- **Thôi nhìn khi đã quay lưng** (`quenNhin` trong `dien-xuat.js`): điểm cố định khai bằng `@nhin` mất hiệu lực khi người đã xoay hay đi về phía khác và để nó lại sau lưng quá 100°. Muốn ngoái lại thì khai `@nhin` mới sau lúc xoay.
- **Mắt hết tầm**: đích quá sau lưng thì mắt dồn vào khóe chừng một giây rồi nới ra, thỉnh thoảng liếc lại.
- **Thở dốc sau khi chạy**: tự có sau kiểu đi `chay`, `hoang`, chạy lâu thì dốc hơn, tắt trong vài giây.
- Thực thể không dùng hai lớp này.

## Lệnh kịch bản
| Lệnh | Nghĩa |
|---|---|
| `@yen MIA t=4 kieu=nghe den=9` | ép trạng thái: `binh cho canhgiac lo so kietsuc nghe nghi tron soc` |
| `@yen MIA t=4 kieu=im den=9` | thân đứng im có chủ ý, vẫn thở và chớp |
| `@yen MIA t=4 kieu=tat` | tắt cả vi biểu cảm trên mặt |
| `@yen MIA t=9 kieu=tudong` | trả lại cho máy chọn |
| `@denphu hat x,y,z tx,ty,tz tu= den= cuong= goc= mau= tam=` | ánh phụ nhẹ cho một đoạn, không bóng, ngoài đoạn thì tắt hẳn |

## Sửa phim cũ
- US01: ánh hắt lên mặt ở giây 23,7–27,03; từ 27 giây khựng, liếc, đầu theo nửa chừng, rồi mới xoay người.
- US02: nghi ngờ rõ hơn ở 7,9 giây, ngả sang lo ở 9,9 giây; ảnh gương trễ giữ nguyên.
- JP01: thêm `@yen … kieu=im` giây 26,6–35,4.
- KT138 (người kể giữ nguyên mặt) và KT062 (đám đông đứng nghiêm) khai `tat`, `im`.

## Cách kiểm
```
node cong-cu/thu.mjs v7-mat                       # bài thử, có gài lỗi
node qa/v7.mjs --phim V707,V708,US01,US02,JP01    # phép đo qa/v7/mat-dung-yen.mjs
node xem/nguoi.mjs net24,moi,netcan NG01 tam/x    # bảng 24 nét, khẩu hình, cận năm cảm xúc
```

## Điểm tự chấm và lỗi còn lại
Người dựng tự chấm, chưa phải chủ kênh. Điểm và bằng chứng nằm trong `du-lieu/qa-v7/10.json`, `11.json`, `13.json`.
- Yuki (NG02) tóc mái che mày: sợ và lo chỉ còn đọc qua mắt và miệng, yếu hơn Mia.
- US01 giây 27–29,7 và 31,8–37: cú toàn, mặt nhỏ, chỉ đọc được bằng dáng người.
- V707 giây 10–12: hai tay co trước bụng lúc sợ còn giống nhau hai bên, ngón tay chưa diễn.
- Động tác nhỏ (dồn chân, tay tìm việc) chỉ hiện khi có quãng lặng trên khoảng 3 giây, nên phim dày việc như US01 hầu như không có.
- Chưa nghe tiếng. Chưa dựng bản 1280 đầy đủ của US01, US02, JP01 với lớp mới; mới xem khung lẻ.
