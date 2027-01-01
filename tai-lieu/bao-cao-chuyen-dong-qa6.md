# Báo cáo chuyển động QA6

Gói bổ sung xương và chuyển động. Mốc đạt riêng của gói: mỗi nhóm A–E từ 6/10. Người chấm là tác nhân dựng phim; cột duyệt của chủ kênh vẫn để trống.

| | |
|---|---|
| Trước | `98e76f0` |
| Sau | `b455c5d` (mã dựng) |
| Phim đo | KD00: 12 s, 24 fps, 288 khung, cùng seed, diễn viên và máy quay |
| Kết luận | Cả năm nhóm đạt. Không còn lỗi nghiêm trọng |

## Điểm từng nhóm

| Nhóm | Điểm | Thấy gì, ở giây nào |
|---|---|---|
| A. Bàn chân, trọng tâm | 7 | KD00 0–4 s và 10–12 s: gót chạm trước, mũi bẻ khi nhấc, hông dồn sang chân trụ. JP01 1–5 s: hết dáng ngồi xổm. Trừ: bước nhỏ khi xoay tại chỗ còn hơi cứng |
| B. Bàn tay, đồ vật | 7 | KD00 6–9,3 s, góc cận tay: ngón xòe khi với, khép quanh núm, xoay, kéo hé, buông. Đèn pin theo cổ tay. Trừ: bàn tay khuất sau mép cửa 8–9 s |
| C. Thân, cổ, khớp | 7 | KD00 9,7–10,3 s: mắt → đầu → vai → hông → chân. Trừ: lúc nghe ngóng 4–6 s thân hơi tĩnh |
| D. Mặt, khẩu hình | 7 | US01 12,95–14,4 s: ngậm, hé, mở, bè, ngậm; có chớp mắt. Dáng tròn không có trong câu này, xem ở ảnh thử cận mặt `bon-khau-hinh.jpg` |
| E. Tiếp xúc khác | 7 | TX01: ngồi 1 s, đứng 5 s, nhặt đèn 8,4 s, chống tường 16–18 s. JP01 14–21 s: giữ rồi buông ghế bập bênh. Trừ: buông ghế xong tay treo khoảng nửa giây |

## Số đo

Đơn vị cm, giá trị lớn nhất trên cả phim, kèm khung. Ngưỡng nằm trong `qa/chuyen-dong.mjs`, không đổi.

| | Ngưỡng | KD00 | US01 | JP01 | TX01 |
|---|---|---|---|---|---|
| Trượt mỗi pha chân trụ | 3 | 0,03 (k234) | 0,06 (k80) | 0,04 (k284) | 0,04 (k324) |
| Đế lún sàn | 0,5 | 0 | 0 | 0 | 0 |
| Hai chân cùng rời sàn | 1 | 0 | 0 | 0 | 0 |
| Lệch điểm nắm | 2 | 1,15 (k159) | 0,52 (k475) | 0,71 (k140) | 1,27 (k201) |
| Ngón xuyên vật | 0,3 | 0 | 0 | 0 | 0 |
| Khớp nhảy | 1 | 0,73 (k66) | 0,47 (k514) | 0,51 (k29) | 0,49 (k226) |
| Số khung khớp nhảy | 0 | 0 | 0 | 0 | 0 |
| Số pha chân trụ | | 14 | 41 | 41 | 14 |

So với trước, trên KD00: trượt 0,11 → 0,03; mũi chân lún sàn 2,0 (k81) → 0; cổ tay gập 83,7° → trong giới hạn; đèn pin cắt vào cẳng tay 5,4 → cách 1,39. Trên JP01, hông nhấp nhô khi đi 13 → 3.

**Tiếng bước chân** so với lúc đế còn cách sàn 5 mm: KD00 lệch không quá 2 ms, US01 từ −19 tới 10 ms, JP01 từ −24 tới 10 ms. Một khung hình dài 42 ms.

**Ca lỗi cố ý** trên KD00, cả bốn đều bị báo KHÔNG ĐẠT:

| Gài | Máy báo |
|---|---|
| Trượt chân | trượt tới 9,87 cm, khung 8–287 |
| Tuột tay | lệch điểm nắm 65 khung, 159–223 |
| Giật khuỷu | 23 khung khớp nhảy |
| Đèn cắt tay | 78 khung, 156–287 |

**Dựng lại:** KD00 và US01 dựng xuôi, dựng ngược và dựng lẻ từng khung ra cùng tư thế và cùng điểm ảnh, kể cả ở chỗ nối khi chia hai luồng (lệch 0).

## Lỗi còn lại

| Phim, giây | Lỗi |
|---|---|
| KD00 4–6 | nghe ngóng hơi tĩnh |
| US01 23,7–27 | mặt nghiêng chìm trong tối, khó đọc nét sợ |
| JP01 21,8 | buông ghế xong bàn tay dừng trên không khoảng nửa giây |
| JP01 27,4–33,8 | người đứng gần như im; có chủ ý, máy vẫn cảnh báo |
| Mọi phim | khẩu hình suy từ âm thanh của câu (độ mở, bề rộng, độ tròn), không căn theo từng âm vị |
| Âm thanh | CHƯA NGHE; chỉ có số đo |

## Đã sửa ở đâu

- `dong-co/dien-xuat.js`: hông theo mốc bàn chân, dồn trọng tâm, thứ tự giật mình, tránh tay và đèn.
- `hinh/nguoi/`: ngón tay, khớp, mặt, môi, bàn chân.
- `hinh/phim.js`: đèn theo cổ tay, ánh đèn hắt lại người cầm.
- `phim/TX01`, `phim/US01`, `phim/JP01`: dùng các động tác mới từ kịch bản.
- `qa/chuyen-dong.mjs`, `thu/chuyen-dong.test.js`: phép đo và ca lỗi cố ý.

`thu/hoi-quy-xuong.test.js` và mẫu gốc giữ nguyên.

## Chạy lại

```
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci
npm run thu
node kinhdi.mjs lam KD00 --den soat
node kinhdi.mjs lam KD00 --rong 854 --luong 2     # kèm góc ngang và cận tay
node qa/chuyen-dong.mjs ra/KD00/KD00-854.phim.json
node qa/chuyen-dong.mjs ra/KD00/KD00-854.phim.json --loi truot   # tuot | nhay | den
node qa/dao-khung.mjs ra/KD00/KD00-854.phim.json
```

## Checkpoint

Mở xem được: `KD00`, `KD00-ngang`, `KD00-tay`, `TX01`, `US01`, `US01-cctv`, `JP01`, `KD00-AB` (trước | sau). Trong `KD00-AB`, bản trước còn dùng thân tạm chưa có mặt, nên khác biệt gồm cả phần da thịt chứ không riêng chuyển động. MP4, ảnh và dữ liệu đo nằm ở `ra/` và artifact của workflow `dung`, không có trong git. Bản chốt 1280x720: artifact `phim-KD00-1280`, `phim-US01-1280`, `phim-JP01-1280` của lượt [53126514631](https://github.com/thuexemayhanoi/kinhdi/actions/runs/53126514631), giữ 14 ngày; máy đo đạt cả ba.

Việc kế tiếp, không bắt buộc: thêm đèn phụ cho mặt ở US01 23,7–27 s; cho tay hạ liền khi buông ghế ở JP01.
