# V7 phần E: hai người và vật (nhóm 08, 09, 15)

## Cách giải, đọc trước khi sửa
Người A hỏi tay người B mà B lại hỏi A thì thành vòng. Nay mỗi tư thế có **mức giải** (`DienXuat.lucMuc(t, m)`):
- mức 0: tư thế thô, bỏ mọi ràng buộc với người khác và không đọc vật trong tay người khác;
- mức m: chỉ hỏi người khác ở mức m−1. Hỏi từ ngoài (dựng hình, máy quay, QA) là mức 2.

Mỗi tầng hỏi lồng nhau có bộ xương riêng nên không ghi đè khớp đang giải dở. Điểm hẹn của hai bàn tay (`chung.*`) tính từ tư thế thô của **cả hai**, hai người tự đưa tay tới. Vì vậy hỏi ai trước, tua ngược hay chia luồng đều ra đúng từng số (`thu/v7-hai-nguoi.test.js`). Bảng tính sẵn (`neDen`, `chotTay`) luôn tính ở mức 0. Biến tạm giữa `truoc`, `giai`, `sau` phải cất vào `c` hoặc theo `dx.tang`, không cất thẳng vào `dx`: người kia có thể hỏi lại người này ở giờ khác khi đang giải dở. Không thêm bộ nhớ kiểu "giá trị hỏi lần trước": nó làm kết quả phụ thuộc thứ tự.


Khi có người ở trên sàn, lớp ngã dựng lại cả người nên tay nắm được đặt lại sau nó (`tayTrenSan`), và điểm hẹn lấy trung bình ±0,14 s từ bảng 60 Hz để tay không giật theo cú đổi thế.

## Điểm trên người, dùng với `@tay`, `@nhin`
`NV.vaiL/R` vai · `gayL/R` cầu vai · `lungL/R`, `lungGiuaL/R`, `lungThapL/R` lưng · `suonL/R` mạn sườn sau · `eoL/R` · `ngucL/R` · `cangtayL/R`, `baptayL/R`. Đều có pháp tuyến và hướng ngón.

## Lệnh
| Lệnh | Việc |
|---|---|
| `@quayve B A` | B nghe gọi: mắt, rồi đầu, rồi cả người quay về A |
| `@doithoai A B den=` | viết **sau** các câu thoại; nhìn người nói, người nói đưa mắt đi rồi về, người nghe gật |
| `@dicanh B A ben=L xa=.55` · `@ditheo B A tre=.6 xa=1` | viết **sau** `@di A` |
| `@chamvai A B den= [tay= vai= k=]` | `k` là độ giật mình của B (0,25 quen, 0,9 bị chộp) |
| `@namtay A B den=` · `@keotay A B den=` | kéo thì viết kèm `@di A`, `@ditheo B A tre=.2 xa=.74` |
| `@diu A B den= ben=L` | kèm `@di A kieu=le`, `@dicanh B A xa=.41` |
| `@doday A B` | B đang `@ngoi` hoặc vừa `@nga`: tự đứng lên khi bị kéo. Từ sàn: cho A đứng trước mặt B chừng 0,8 m; lệnh tự cho A cúi, nắm tay trái B rồi lùi theo nhịp. Đừng viết thêm `@dungday` |
| `@trao A B vat` | đổi chủ lúc t+1,25 khi hai tay cùng chạm; B nắm khúc dưới, lệch `lech` mét |
| `@om A B den=` | đứng cách nhau 0,36–0,4 m, mặt đối mặt |
| `@chemieng A den= [tay=R]` | bịt miệng mình; tay bám miệng thật nên đầu quay vẫn đúng. Dùng thay DT023/DT024 khi thân vặn |
| `@tranhduong A B t=` | viết sau `@di` của cả hai; tự tìm lúc sát nhau nhất, nghiêng vai nhường |
| `@day A B xa=.55` | B ngửa ra rồi mới lùi |

`@tay … buong=giu`: giữ tay trên cao sau khi nhả. Mặc định, động tác bắt đầu trong 0,15 s quanh lúc nhả chỉ tác động lên thân, còn tay vừa nhả thì rơi về cạnh người và đong đưa tắt dần; nhả khỏi mặt nằm ngang thì nhấc lên rồi mới rút.

## Kiểm
`node --test thu/v7-hai-nguoi.test.js` (4 ca gài lỗi) · `qa/v7/hai-nguoi.mjs` · `node cong-cu/dai-khung.mjs ra/a.jpg V711 1:4.7:.4 canh=C2` để ra dải khung nhìn bằng mắt, kèm `may=` hoặc `theo=` để soi góc khác.

## Trạng thái
- **08 bàn tay, 7,5**: JP01 20,4–22 s hết treo tay, hết ngửa cổ tay; V706 nắm, vặn, khép, buông núm và lưng ghế.
- **09 đồ vật, 7,5**: V711 trao đèn ở giây phim 6,4–8,4, vật không nhảy (0,03 cm), hai lòng bàn tay cách trục vật tối đa 1,2 cm.
- **15 hai người, 7,5**: phần đã xem đạt (gọi và quay lại, đối thoại, chạm vai, ôm, kéo, dìu, đỡ dậy từ ghế và từ sàn, chộp vai, đẩy ra, rượt đuổi, trốn–tìm, nhường đường, đối mặt thực thể trong V718). Xuyên thân lớn nhất 2,3 cm (ngưỡng 2,5).

## Checkpoint: còn lại
1. V710 4,4–9,3 s: chấm nhiễu ở cổ áo sơ mi NG03 khi nhìn từ sau (phần F). V713 8,2 s: đuôi ngựa vắt qua mặt khi quay nhanh (phần F).
