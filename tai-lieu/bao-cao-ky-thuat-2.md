# Báo cáo Kỹ thuật 2, máy quay, ánh sáng (phiên E)

Đủ 24 kiểu máy quay và 124 kỹ thuật của tám nhóm, tất cả qua bài thử. Đã xem ảnh 103 kỹ thuật, 5 cái CHƯA XEM, 16 kỹ thuật âm thanh không có hình riêng. Mọi tiếng đều CHƯA NGHE.

| Nhóm | ID | Số | Sửa đề | Đã xem ảnh | Tự chấm | Vì sao chấm vậy |
|---|---|---|---|---|---|---|
| Kiểu máy | MQ01–MQ24 | 24 | – | 24 | 8 | Dựng lại với người thật, khung nào cũng đọc ra ý. MQ19 còn tối |
| anh-sang | KT081–KT100 | 20 | 13 | 20 | 7,5 | KT083, KT095 rất tốt. KT092 nháy quá nhẹ, KT099 tối |
| bong-do | KT101–KT114 | 14 | 7 | 14 | 7 | Bóng đổ thật, đúng hướng đèn. KT105, KT110 nhạt, KT106 khó thấy qua cửa |
| may-quay | KT115–KT136 | 22 | 11 | 22 | 8 | Không cú nào xuyên tường hay mất chủ thể |
| jumpscare | KT137–KT150 | 14 | 8 | 14 | 8 | Cú nào cũng có hai dấu hiệu sớm và hậu quả. KT144 tay hơi cao hơn vai |
| am-thanh | KT171–KT190 | 20 | 11 | 4 | 7 | Đo trên sóng đạt cả 20, nhưng chưa ai nghe |
| ky-xao | KT207–KT218 | 12 | 9 | 12 | 8 | KT207, KT214, KT215 rất tốt. KT212 dấu tay lẫn với người đứng sau |
| dung-phim | KT219–KT232 | 14 | 6 | 12 | 7 | Hai bên vết cắt đúng ý. KT219 thấy gáy nhiều hơn mặt |
| qa | KT233–KT240 | 8 | 5 | 5 | 7 | Bắt và sửa được lỗi gài sẵn. Chưa chạy trên phim dài |

Điểm do người viết tự chấm, chưa ai khác duyệt. Kết quả từng mục ở `ky-thuat/bang-chung-2.json`.

## Đã làm
- **Máy quay:** `dong-co/may-quay.js` tự tìm chỗ đặt máy, tránh tường và đồ đạc, chạy cho cả 16:9 và 9:16.
- **Kỹ xảo hình:** hiện tượng HT03–HT08 và HT10, gương, vách nan, màn giấy, mờ ngoài nét, méo ống kính, sương trong chùm đèn. Mặc định tắt. Mỗi thứ tốn tối đa 39 ms một khung 854×480.
- **Mã tám nhóm:** mỗi nhóm một file trong `ky-thuat/`, phần dùng chung ở `chung-2.js`.
- **Sửa đề:** 70 đề được sửa cho làm được, giữ nguyên ID. Lý do nằm ở `suaDe` trong `du-lieu/ky-thuat-de-bai.json`.
- **Hai phim nền mới để thử:** hành lang dài, và một phim cố ý có lỗi cho nhóm QA.

## Lỗi chỉ lộ ra khi xem ảnh hoặc đo sóng
- Tóc và váy bay ngang một hai giây khi nhân vật dời chỗ tức thì. Đã sửa ở lõi.
- KT146 đặt nó kẹt trong cánh cửa đóng, bài thử vẫn đạt. Đã sửa cách chọn chỗ đứng và thêm phép đo.
- KT183 đuôi tiếng ngược tới sớm vì bộ trộn lùi theo lúc va chạm. Đã sửa.

## Cách kiểm
```
node cong-cu/thu.mjs ky-thuat-2 may-quay ky-xao   # NHOM=jumpscare để thử một nhóm
python3 thu/am_thanh_2.py                          # trộn thật 20 kỹ thuật rồi đo, khoảng 30 giây
node cong-cu/thu-kt.mjs KT083 KT142                # thử nhanh vài mã
node cong-cu/to-nhieu.mjs tam/xem KT142:13,14,15   # ảnh trước và sau
```

## Còn lại
- **CHƯA XEM:** KT230, KT231, KT234, KT238, KT240 mới đo bằng số.
- **CHƯA NGHE:** mọi tiếng, kể cả tiếng mới `buoc-nuoc`.
- **Nhóm QA có thứ tự:** chạy KT239 trước KT237, vì trả đồ vật về chỗ cũ có thể làm máy chạm lại.
- **KT238** so độ to chung, chưa so từng dải tần trên loa điện thoại.
- **Viền sáng li ti** quanh tóc khi có ánh hắt ngược từ gương (KT142, KT209, KT218).
- **Dáng đi** nhìn từ sau trong hành lang còn hơi khuỳnh gối (KT214). Việc này thuộc phần người.

Trường dữ liệu mới của lõi: `tai-lieu/de-nghi-ky-thuat-2.md`.
