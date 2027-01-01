# Báo cáo Kỹ thuật 1 (phiên D)

Cả 116 kỹ thuật của sáu nhóm đều có mã chạy được và qua bài thử. Đã xem ảnh 89 kỹ thuật, còn 27 CHƯA XEM. Mọi tiếng động do kỹ thuật thêm vào đều CHƯA NGHE.

| Nhóm | ID | Số | Sửa đề | Đã xem ảnh | Tự chấm |
|---|---|---|---|---|---|
| dao-dien | KT001–KT020 | 20 | 14 | 8 | 7 |
| dien-xuat | KT021–KT042 | 22 | 10 | 13 | 7.5 |
| hanh-vi-ma | KT043–KT062 | 20 | 14 | 16 | 7.5 |
| chuyen-dong-la | KT063–KT080 | 18 | 13 | 17 | 8 |
| suspense | KT151–KT170 | 20 | 14 | 20 | 7.5 |
| tam-ly | KT191–KT206 | 16 | 14 | 15 | 8 |

Điểm do người viết tự chấm, chưa ai khác duyệt. Nhóm dao-dien thấp nhất vì mới xem 8 trên 20.

## Đã làm
- **Khung dùng chung:** `ky-thuat/tro-ly.js` sửa phim, `do.js` đo phim, `kho.js` nạp và áp, `chung.js` gom hàm hay dùng. Cách viết kỹ thuật mới ở `ky-thuat/HUONG-DAN.md`.
- **Mã sáu nhóm:** mỗi nhóm một file trong `ky-thuat/`, mỗi kỹ thuật một cơ chế và một phép đo riêng.
- **Sửa đề:** 79 đề được sửa cho làm được, giữ nguyên ID. Lý do nằm ở trường `suaDe` trong `du-lieu/ky-thuat-de-bai.json`.
- **Lõi mở rộng, phim cũ vẫn chạy:** thêm các track `gio`, `cao`, `nga`, `nhayCho`, `di.don`, `ts.thang`, `soi.tuTay`. Đã ghi trong `tai-lieu/KIEN-TRUC.md`.
- **Lỗi lõi đã sửa:** mắt rung khi liếc nhanh, mắt và đèn pin lệch đích khi thân xoắn, người khai trước không nhìn thấy người khai sau, đùi duỗi quá tầm khi rẽ gắt lúc đang bước (lộ ra khi KT023 áp vào JP01).
- **Bảy đồ vật mới** VD81–VD87: ghế, bóng, chuông, đồng hồ, nến, tranh, vết chân.

## Bổ sung V2
- **Lập nhịp `@nhip`** (`ky-thuat/nhip.js`): khai dấu hiệu, phản ứng, lộ diện, dư âm và số khung giữ sau mỗi mốc; mọi tín hiệu phía sau dời cùng nhau. Đã thử trên KD00, US01, JP01, cả kéo dài lẫn rút ngắn (`thu/nhip.test.js`). Ba clip chưa dùng lệnh này, ai giữ clip thì quyết độ dài.
- **Lỗi kéo giãn cảnh đã sửa:** trước đây ngồi, dời chỗ tức thì, khóa của hiện tượng (cửa thứ hai, bóng người), lực đẩy ghế và luật sửa tiếng đứng yên khi cảnh đổi độ dài.
- **Mã kỹ thuật sai** báo lỗi ngay, liệt kê mọi mã sai cùng lúc.
- **Bật/tắt cùng seed:** từng kỹ thuật đã có phép thử áp và chưa áp trên cùng phim mẫu; thêm phép thử cả phim JP01.
- **KT132:** máy chọn bên theo hướng hông dời thật, kể cả nhịp dồn hông lúc dừng. Ngưỡng đo giữ nguyên.

## Cách kiểm
```
node --test thu/ky-thuat-1.test.js thu/ky-thuat-1-*.test.js
```
Mỗi kỹ thuật phải qua năm việc:
1. Áp vào phim mẫu, phim vẫn hợp lệ.
2. Phép đo `kiem` đạt.
3. Áp lại từ đầu ra đúng kết quả cũ.
4. Tham số ở hai biên không làm hỏng phim. Kỹ thuật được từ chối bằng câu báo lỗi rõ, tối đa nửa số biên.
5. Thử ngược: phim chưa áp thì `kiem` phải báo lỗi.

Kết quả thử và xem của từng kỹ thuật ở `ky-thuat/bang-chung.json`.

## Còn lại
- **CHƯA XEM:** KT001–003, 005, 008, 010, 012, 014–018, 021, 023, 024, 028, 030, 031, 038, 040, 041, 043, 052, 054, 056, 074, 203.
- **CHƯA NGHE:** nỗi sợ của KT151, 155, 162, 192, 205 nằm chủ yếu ở tiếng, nên phải nghe rồi mới biết có đạt không.
- **Thiếu giọng:** KT159 và KT200 thêm câu thoại mới (`trangThai: 'thieu-giong'`). `bienDich` hiện gán giọng trước khi áp kỹ thuật, nên cần chạy bước giọng sau khi áp thì hai kỹ thuật này mới có lời.
- **Hình còn yếu:** cận mặt ở phía phòng để hở có nền đen trống (KT195, 196, 199). KT164 để góc bị chừa trong khung nhưng khung không thấy luồng đèn lia sang các góc khác. KT197 siết ống kính nhẹ, khó thấy trên ảnh tĩnh.
- **Phạm vi:** mới thử trên phim mẫu ngắn và phòng BC00. Phòng khác có thể thiếu chỗ đứng hoặc thiếu mốc; khi đó kỹ thuật báo lỗi chứ không dựng sai.
