# Báo cáo chuyển động V7

Kết quả: 20/20 nhóm đạt từ 7/10, không lấy trung bình. Điểm do tác nhân chấm sau khi xem khung hình dựng thật. Chủ kênh chưa duyệt. Tiếng: CHƯA NGHE, chỉ có số đo.

## Điểm từng nhóm
Cột "trước" là điểm chủ kênh cho trên video; nhóm nào chủ kênh chưa cho điểm thì ghi "chưa chấm".

| Nhóm | Hạng mục | Trước | Sau | Trạng thái | Đã xem ở |
|---|---|---|---|---|---|
| 01 | Xương và giới hạn khớp | 7,5 | 7,5 | PASS | V704, V705, V714, TX01 |
| 02 | Đi bộ và rón rén | 6 | 7 | PASS | V701, V717, KD00 |
| 03 | Xoay người và bước lùi | 6 | 7 | PASS | V702, KD00 |
| 04 | Trọng lượng và quán tính | chưa chấm | 7 | PASS | V716, V719, V703 |
| 05 | Chạy trốn | chưa chấm | 7,5 | PASS | V703, V719 |
| 06 | Vấp ngã và đứng dậy | chưa chấm | 7,5 | PASS | V704 |
| 07 | Bò và trườn | chưa chấm | 7,5 | PASS | V705, V714 |
| 08 | Bàn tay và ngón tay | 7 | 7,5 | PASS | JP01, V706, V710, V701, US02, V718 |
| 09 | Tương tác đồ vật | 7,5 | 7,5 | PASS | V711, V706 |
| 10 | Biểu cảm khuôn mặt | 5,5 | 7,5 | PASS | V708, US01, US02 |
| 11 | Chuyển động ánh mắt | chưa chấm | 7 | PASS | V708, V707, V716 |
| 12 | Khẩu hình | 6 | 7,5 | PASS | V709, US01 |
| 13 | Chuyển động khi đứng yên | 5,5 | 7 | PASS | V707, US01, V703 |
| 14 | Phản ứng kinh dị | 7 | 7 | PASS | V714, V704, V715 |
| 15 | Tương tác hai nhân vật | chưa chấm | 7,5 | PASS | V710, V711, V713, V718 |
| 16 | Chuyển động tóc | chưa chấm | 7,5 | PASS | V712, KD00, V714, V704 |
| 17 | Chuyển động quần áo | chưa chấm | 7,5 | PASS | V712, KD00, V714, V704, V705 |
| 18 | Chuyển tiếp giữa các động tác | chưa chấm | 7 | PASS | V703, V702 |
| 19 | Liên tục giữa các cảnh | chưa chấm | 7,5 | PASS | V715, US01 |
| 20 | Tự nhiên tổng thể | 6,5 | 7 | PASS | V715, V711, US01, JP01 |

Nguồn điểm: `du-lieu/qa-v7/<nhóm>.json`, mỗi phiếu ghi phim, giây và điều nhìn thấy. Cổng `node qa/v7.mjs` giữ nhóm ở HOLD khi máy còn bắt được lỗi, dù phiếu đủ điểm.

## Lỗi chủ kênh đã chỉ
| Phim | Chỗ | Giờ ra sao |
|---|---|---|
| KD00 | 0–4 s | rón rén hết khuỵu sâu, tay trái không vung ra sau |
| KD00 | 4–6 s | có nhịp nghe ngóng, mắt đi trước đầu |
| KD00 | 9–12 s | xoay và lùi bằng bước chân, giữ cách nắm cửa và cầm đèn |
| US01 | 12,3–15,2 s | khẩu hình theo âm, mày và mí đổi nét |
| US01 | 23,7–27 s | ánh phụ nhẹ, đọc được nét sợ, góc phòng vẫn tối |
| US01 | 28 s | khựng, liếc trước, rồi người mới xoay về cánh cửa thứ hai |
| JP01 | 20,4–22 s | ngón nhả ghế, tay hạ cạnh người rồi mới quay đi |
| JP01 | 27–34 s | giữ đứng im có chủ ý |
| US02 | soi gương | nét nghi ngờ rõ hơn, phản chiếu trễ giữ nguyên |
| TX01 | ngồi, đứng, nhặt đồ | nghiêng người trước khi đứng, gối và hông cùng hạ |

## Lỗi còn lại
| Phim | Giây | Lỗi |
|---|---|---|
| JP01 | 16 | tóc mái che mày Yuki, cảm xúc chỉ đọc qua mắt và miệng |
| US01 | 13,1 | vệt xám nhỏ ở răng dưới khi phóng to bản 1080 |
| US01 | 13,5 | mặt nhỏ trong khung lúc nói, khó thấy hết nét |
| US01 | 28 | cú toàn, mặt quá nhỏ để đọc nét |
| US01 | 29 | mắt nhỏ trong cú toàn, chỉ đọc được hướng đầu |
| US02 | 24 | dồn chân của ảnh gương rất nhẹ, gần như không thấy |
| V704 | 0,94 | ngoái lại lúc chạy: đầu lệch 106° so với hông, sát tầm |
| V704 | 10,1 | vạt áo len hở khe ở lưng khi ngồi bệt |
| V704 | 11,2 | ngồi bệt thở gần 1,5 s, tay và chân ít nhúc nhích |
| V705 | 4,7 | đầu lẹm 4 cm vào mép bàn lúc bắt đầu chui |
| V707 | 10 | liếc nhỏ lúc sợ khó thấy ở cỡ trung cảnh |
| V707 | 11 | hai tay co khá giống nhau hai bên, ngón chưa diễn |
| V709 | 18,3 | nói to: khe môi đổi tới 18 mm một khung, hơi gắt |
| V709 | 18,9 | ph trong 'phòng' dính vào chỗ khép môi của 'trong' |
| V712 | 2,0 | tay áo khoác và tay áo người cũ chưa có độ trễ riêng, chỉ tay loe là vải thật |
| V712 | 4,65 | vệt quần xanh chừng 2 cm lọt qua tà áo ở gối đang nhấc, khoảng hai khung |
| V712 | 5,9 | mái ngắn ép lên trán hơi vón khi chạy |
| V714 | 1,8 | nét mặt MIA đầu phim hơi như cười (phần nét mặt) |
| V714 | 9,6 | đầu gối thực thể lộ ra ngoài váy lúc quỳ xuống |
| V714 | 9,75 | bàn tay thực thể tì gối chìm vào váy, chỉ thấy đầu ngón |
| V714 | 16,9 | thực thể đứng im hơn 1,2 s ở cuối phim |
| V715 | 17,5 | chống tay trên sàn gần 3 s ít cử động, đầu chưa ngoái lại tìm cái bóng |
| V716 | 22 | bước trên chiếu nghỉ hơi dè dặt |

Chưa làm được: bò qua chỗ sàn đổi độ cao (máy báo lỗi lúc dựng), ngã khi đang ôm vật bằng hai tay.

## Kiểm
- `npm run thu` 606 đạt, 0 trượt; bốn bài Python, `kiem` mọi phim, kiểm kê 330/330 mục, cổng V7 20/20: đạt ở `915c93a`. Bảng điểm cũng nằm ở trang "CHUYỂN ĐỘNG V7" của MASTER-MATRIX.
- `qa/chuyen-dong.mjs`: 25 phim đạt, khớp nhảy dưới 1 cm, dựng ngược thứ tự lệch 0.
- Không nới ngưỡng nào. Hai phép đo được sửa vì đo sai chỗ: cổng V7 trước đó không đọc phép đo khớp nhảy; kiểm kê hiệu ứng chỉ nhìn cú máy đầu.
- Lỗi chỉ thấy khi xem hình: tay bịt miệng cách mặt vài cm nhìn từ sau vai. Đã sửa và thêm phép đo `qa/v7/ap-mat.mjs`.

## Tiếng cử động
Lượt dựng 1280×720 đầu tiên trượt ở V715 vì tiếng vải -29,6 LUFS (trần -32). Lần ra hai lỗi ở bộ trộn:
- Tiếng vải và bàn tay do lớp ngã, bò tự gắn bị coi là tiếng người viết đặt nên không bị ghìm.
- Phim không có tiếng kể chuyện bị nâng tới 50–117 dB vì trần nâng bỏ quên lớp môi trường; ván sàn cót két dưới chân thành tiếng to nhất phim.

Đã sửa trong `am-thanh/tron.py`, thêm hai bài thử. 24 phim trộn lại ở `f31327c` đều đạt `qa/sau.py`: tiếng cử động từ -32,7 LUFS trở xuống, trừ hai cú chống tay lúc ngã ở V715 (-26,4, cổng chỉ xét từ ba cú trở lên). Ngưỡng giữ nguyên. CHƯA NGHE.

## Bản 1280×720

Đã xem cả 24 phim, máy đo sau dựng đạt cả 24. Chưa nghe bằng tai. Khung nhỏ 854 giấu hai lỗi áo, tới cỡ này mới thấy:

| Chỗ | Nguyên nhân | Sửa |
|---|---|---|
| V710, V711, V713, V718: gáy áo sơ mi của NG03 lỗ chỗ chấm đen | vành cổ xòe cách lưng hơn 4 cm, đâm ra ngoài hộp tạc nên lưới bị cắt cụt | vành xuôi theo lưng, hộp rộng hơn |
| V709, JP01: cổ áo len của NG02 lởm chởm | viền cổ dừng ở hai bên, hở mép áo phía trước | viền chạy liền vòng xuống nẹp, mép áo bo tròn |
| V712, V714: cổ tay áo NG26, NG27, TT02 | cùng kiểu cắt cụt, nhỏ | hộp tạc xuống quá cổ tay |

`thu/nguoi.test.js` có thêm bài kiểm mọi món đồ là lưới kín. Tám phim trên đã dựng lại và xem lại. Mười sáu phim còn lại không có nhân vật nào mặc các món này; khung mẫu của KD00, TX01, US01, US02 trước và sau giống hệt từng byte.

## Chi phí dựng
Cùng khung, cùng máy bốn nhân, 854×480, chạy lần lượt; "trước" là `8ade1aa`.

| Phim | Trước | Sau | RAM Node |
|---|---|---|---|
| KD00, 14 khung | 386 ms | 386 ms | 187 MB, không đổi |
| US01, 42 khung | 366 ms | 379 ms | 188 MB, không đổi |

Số là trung vị mỗi khung. RAM chưa gồm phần trình duyệt.

## Video
Không nằm trong git. Bản 1280×720 tải ở mục Artifacts của workflow `dung`, mỗi phim một gói `phim-<MÃ>-1280`, giữ 14 ngày. Dựng lại: sửa `phim/_yeu-cau.json` rồi đẩy lên `studio/kinhdi-3d`.

Cách dùng: `tai-lieu/huong-dan/chuyen-dong-v7.md`. Việc từng nhóm: `tai-lieu/v7/`.
