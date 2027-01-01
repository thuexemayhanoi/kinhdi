# Luật dựng phim kinh dị

Mỗi luật là một phép đo trên `phim.json` (trước khi dựng) hoặc trên MP4 (sau khi dựng). Mã `LC` dùng cho mọi phim, `LM` cho phim Mỹ, `LN` cho phim Nhật, chọn theo `truongPhai`.

- **Mức:** `lỗi` chặn dựng, `cảnh báo` cần người xem quyết.
- **Kiểm ở đâu:** file đã có phép đo này. `chưa` nghĩa là còn phải viết.
- **Gốc:** `đọc` là con số hoặc nguyên tắc rút từ nguồn trong `NGUON.md`. `đặt` là ngưỡng khởi điểm tự chọn, chưa thử trên phim, cần chỉnh lại sau khi xem phim thật.
- Muốn phá một luật có chủ ý thì khai báo tại chỗ (`phanCanh[i].choPhep`, `nguoi.<NV>.nin`…), không hạ ngưỡng chung.

Từ dùng chung: *dấu hiệu* là `suKien` loại `nghe`, `thay` hoặc `cham` trỏ về cùng mối đe dọa; *lộ diện* là `suKien` loại `lo-dien`; *đỉnh* là lần lộ diện cuối; *cú* là một phần tử của `phanCanh`; *máy tĩnh* là cú có vị trí máy dời dưới 2 cm và góc đổi dưới 0,5°.

## Luật chung

| Mã | Luật | Cách đo | Mức | Kiểm ở đâu | Gốc |
|---|---|---|---|---|---|
| LC01 | Mối đe dọa có ít nhất 2 dấu hiệu sớm trước khi lộ diện | đếm dấu hiệu có `t` nhỏ hơn `lo-dien.t`, cách nhau ≥ 1 s, khác `loai` hoặc khác nơi | lỗi | chưa | đọc AFS-04, SEE-01 |
| LC02 | Mọi biến cố có nguyên nhân | `suKien` khác dấu hiệu đầu phải có `nguyenNhan` trỏ tới mục có thật và sớm hơn | lỗi | chưa | đọc AFS-05 |
| LC03 | Người phản ứng đúng thứ tự: mắt, đầu, vai, rồi chân | giờ bắt đầu đổi hướng của mắt < đầu < vai < bước chân, lệch nhau ≥ 0,04 s | lỗi | chưa | đọc EMP-16 |
| LC04 | Phản ứng trễ như người thật | 0,12 đến 0,9 s sau nguyên nhân nghe hoặc thấy | cảnh báo | chưa | đặt |
| LC05 | Sau mỗi lần lộ diện có khoảng hậu quả | cú tiếp theo còn mặt hoặc thân nhân vật ≥ 1,2 s, không có `suKien` mới | cảnh báo | chưa | đọc DIR-01 |
| LC06 | Đèn đổi mạnh tối đa 3 lần trong một giây bất kỳ | đổi quá 35% mức đèn, hoặc đổi sáng toàn khung trên MP4 | lỗi | `qa/truoc.mjs`, `qa/sau.py` | yêu cầu dự án |
| LC07 | Không dùng tiếng to đột ngột thay diễn xuất | mức đỉnh ngắn hạn trong 0,5 s sau lộ diện ≤ mức thoại + 6 dB; không có bước tăng âm lượng trên bản trộn | lỗi | chưa | yêu cầu dự án |
| LC08 | Bản tổng nhắm −14 LUFS nhưng không ép: có lời −20…−11, không lời −32…−11; đỉnh thật ≤ −1 dBTP | đo trên MP4 đã mã hóa | lỗi | `qa/sau.py` `[do-to]`, `[dinh]` | chủ kênh chê bước chân quá to do ép đủ −14 |
| LC08b | Bước chân, vải, hơi thở tự sinh: trung vị ≤ −32 LUFS khi đo riêng; bước đứng riêng thấp hơn chỗ to nhất phim ít nhất 10 dB | độ to 400 ms, trên lớp cử động của bộ trộn và trên MP4 | lỗi | `qa/sau.py` `[cu-dong-to]`, `tron.json` `cuDong` | chủ kênh |
| LC09 | Tối nhưng vẫn đọc được | trong khung có lộ diện, vùng mối đe dọa chênh nền ≥ 8 bậc L*, khung thu về rộng 360 điểm ảnh | lỗi | chưa. `qa/sau.py` mới đo độ sáng cả khung | đọc AFS-01, AFS-03, ngưỡng đặt |
| LC10 | Mọi đèn có nguồn trong cảnh | mỗi đèn của bối cảnh gắn một đạo cụ, cửa sổ hoặc khe; đèn `vom` ≤ 0,12 | cảnh báo | chưa | đọc DIR-08, ngưỡng đặt |
| LC11 | Người không đứng hình khi nền đang động | xem ngưỡng `nangLuong`, `nin` | lỗi | `qa/truoc.mjs`, `qa/sau.py` | đọc MV6-01 |
| LC12 | Chân trụ trôi ≤ 2 cm, tay cách điểm nắm ≤ 3,5 cm; riêng KD00 ≤ 2 cm khi đang giữ tay nắm | đo trên xương từng khung | lỗi | `qa/truoc.mjs`. Ngưỡng 2 cm của KD00 phải đặt riêng | yêu cầu V2 |
| LC13 | Hai cú liền cùng cảnh không đảo trục và không quá giống nhau | góc máy đổi ≥ 30° hoặc cỡ cảnh đổi ≥ 2 nấc | cảnh báo | đảo trục: `qa/truoc.mjs`. Phần 30°: chưa | đọc AFS-07, ngưỡng đặt |
| LC14 | Trạng thái đồ vật khớp qua cú cắt | cửa, đèn, tay cầm ở cuối cú trước bằng đầu cú sau khi giờ cảnh liền nhau | lỗi | `qa/truoc.mjs` | đọc SEE-06 |
| LC15 | Các cú phủ kín phim | `k0` cú sau = `k0` + `n` cú trước | lỗi | `qa/truoc.mjs` | đọc AFS-08, SEE-06 |
| LC16 | Dựng khung nào trước cũng ra cùng kết quả | khung 0, 48, 96, 144, 192, 240, 287 dựng xuôi, ngược, riêng lẻ | lỗi | chưa | đọc CHS-01 |
| LC17 | Tiếng báo động nghe được trên nền | ít nhất một dải cao hơn nền 6 dB tại lúc đó; mục gắn `ngam` được miễn | cảnh báo | chưa | đọc EMP-13, ngưỡng đặt |
| LC18 | Mỗi kiểu dọa chỉ dùng một lần trong phim dưới 3 phút | không có hai kỹ thuật nhóm `jumpscare` cùng mã | cảnh báo | chưa | đặt |
| LC19 | Máy chuyển động phải có lý do | cú máy động có `may.ma` và một `suKien` hoặc hướng nhìn trong khoảng đó | cảnh báo | chưa | đọc DIR-11, DIR-13 |
| LC20 | Không máu me, không nhân vật hay cảnh của phim có sẵn | người xem ghi vào phiếu xem–nghe | lỗi | người xem | yêu cầu dự án |

## Phim Mỹ

Ý chính: nhân vật đi về phía nguy hiểm vì có việc phải làm, khán giả biết trước một chút, áp lực dồn rồi vỡ ở một khoảnh khắc rõ.

| Mã | Luật | Cách đo | Mức | Gốc |
|---|---|---|---|---|
| LM01 | Việc đang làm rõ trong 15% đầu phim | có `tay`, `di` hoặc `thoai` hướng tới một đích; không có cú chỉ để đứng chờ | cảnh báo | đọc EMP-19 |
| LM02 | Dấu hiệu dồn nhanh dần về đỉnh | khoảng cách trung bình giữa các dấu hiệu ở nửa sau ≤ 0,8 lần nửa đầu | cảnh báo | đọc DIR-01, ngưỡng đặt |
| LM03 | Độ dài cú có hai chế độ | cú dồn căng trung vị 3 đến 8 s; cú lúc vỡ 0,5 đến 1,5 s; không cú nào dưới 10 khung | cảnh báo | đọc DIR-01 |
| LM04 | Có khoảng yên trước đỉnh | 0,8 đến 3 s ngay trước lộ diện không có `am` mới, nền hạ ≥ 6 dB | lỗi | đọc DIR-01, ngưỡng đặt |
| LM05 | Đẩy máy phải chậm | cỡ chủ thể tăng ≤ 25% trong ≥ 6 s, trừ cú lộ diện | cảnh báo | đọc DIR-01 |
| LM06 | Lộ diện nhanh và đọc được ngay | từ lộ dưới 20% tới trên 60% diện tích trong ≤ 0,6 s, sau đó giữ trong khung ≥ 0,7 s | cảnh báo | đặt |
| LM07 | Lộ diện không đến đúng chỗ nhân vật đang canh | góc giữa hướng nhìn và mối đe dọa ≥ 60° ngay trước lúc lộ, hoặc khoảng cách trên khung ≥ 0,35 bề ngang | cảnh báo | đặt |
| LM08 | Giật mình giả tối đa một lần và phải có nguồn thật | lần giả gắn với đạo cụ đang chuyển động, cách lần thật 4 đến 15 s | cảnh báo | đặt |
| LM09 | Tỉ lệ sáng tối trên mặt 3:1 đến 10:1 | độ rọi hai bên má ở cú cận; cảnh ban ngày được miễn | cảnh báo | đọc AFS-01 |
| LM10 | Kết để lại mối đe dọa còn đó | cú cuối có đạo cụ hoặc hiện tượng đổi trạng thái khi không còn ai nhìn | cảnh báo | đọc EMP-19 |

US01 *The Second Door*: cửa thật có tiếng gõ và cửa trống đáp lại là hai dấu hiệu của LC01. Cửa thứ hai mọc lên lúc nhân vật quay lưng, khán giả thấy trước nhân vật.

## Phim Nhật

Ý chính: căn phòng vẫn như cũ, chỉ sai một chỗ. Máy đứng yên, người xem tự tìm ra. Sợ vì thời gian kéo dài, không phải vì bị đánh úp.

| Mã | Luật | Cách đo | Mức | Gốc |
|---|---|---|---|---|
| LN01 | Cú máy tĩnh trung vị ≥ 5 s | trung vị độ dài các cú máy tĩnh | lỗi | yêu cầu dự án |
| LN02 | Máy tĩnh chiếm phần lớn phim | tổng thời lượng máy tĩnh ≥ 70% | cảnh báo | đặt |
| LN03 | Máy đi thì đi thật chậm | vận tốc ≤ 0,12 m/s, góc quay ≤ 4°/s | cảnh báo | đặt |
| LN04 | Mối đe dọa có mặt trong khung trước khi được chú ý | nằm trong khung ≥ 1,5 s trước `thay` của nhân vật, không có `am` nào chỉ vào nó | cảnh báo | đọc EMP-18, DIR-04, ngưỡng đặt |
| LN05 | Một lần chỉ sai một chi tiết | số đạo cụ hoặc hiện tượng đổi khác thường trong mỗi cú ≤ 1 | lỗi | đọc CRH-16 |
| LN06 | Sai lệch lớn dần | độ dời trên khung của các lần sai tăng, tỉ số liên tiếp ≥ 1,3 | cảnh báo | đặt |
| LN07 | Nền bớt dần chứ không thêm | số lớp `nen` và mức tổng lúc đỉnh thấp hơn đầu phim; trước đỉnh có ≥ 2 s chỉ còn tiếng phòng | lỗi | đọc DIR-07, ngưỡng đặt |
| LN08 | Không nhạc báo trước | không có `nhac` bắt đầu trong 3 s trước và 1 s sau lộ diện | lỗi | đặt |
| LN09 | Thực thể chậm và đều | vận tốc thân ≤ 0,35 m/s, góc đầu ≤ 65°/s; động tác giật khung phải do kỹ thuật khai báo | cảnh báo | đặt |
| LN10 | Không cho thấy rõ mặt thực thể | mặt bị tóc, bóng hoặc mép khung che ≥ 50%, trừ tối đa một cú | cảnh báo | đặt |
| LN11 | Chừa chỗ trống có nghĩa | ở cú rộng, người chiếm ≤ 25% diện tích khung; vùng trống chứa vật sẽ đổi | cảnh báo | đọc DIR-04, ngưỡng đặt |
| LN12 | Nhìn từ thấp trong phòng chiếu | máy cao 0,5 đến 1,1 m ở cú rộng trong phòng chiếu | cảnh báo | đặt |
| LN13 | Kết không đóng | cú cuối máy tĩnh ≥ 4 s, không lời, không `suKien` mới ở 2 s cuối | cảnh báo | đọc EMP-19, ngưỡng đặt |

JP01 *Chiếc ghế trong phòng trống*: BC11 khai báo `vungNhin: { ghe, bong, nen }`. LC09 chạy trên ba khung trước, đúng lúc và sau lúc bóng hiện. LN05 tính ghế tự đung đưa và bóng người là hai lần sai riêng, không nằm chung một cú.

## Khi hai luật chống nhau

1. Yêu cầu dự án (LC06, LC07, LC08, LC20) luôn thắng.
2. Kỹ thuật có khai báo thắng luật nhịp trong đúng khoảng của nó.
3. Luật trường phái thắng luật chung loại `cảnh báo`.

## Dữ liệu mà 240 đề bài giả định

`tacDong` trong `du-lieu/ky-thuat-de-bai.json` viết trước khi các phần của engine xong, nên một số tên khác với mã hiện có. Người viết kỹ thuật đổi theo cột giữa. Dòng `chưa có` phải dựng thêm trước khi nhận kỹ thuật là xong.

| Tên trong đề bài | Hiện có trong engine (đối chiếu ngày 2027-01-01) | Kỹ thuật dùng |
|---|---|---|
| `HT-cua` | `HT01`, ts: `dat, cua, hien, tay, goc, mauTuong` | KT208 |
| `HT-bong` | `HT02`, ts: `ghe, dang, hien, dat, cao, toc`. Chưa thấy: bóng lên tường theo dáng người khác, trễ nhịp, lệch hướng đèn, xóa bóng của người thật | KT049, 101, 102, 104, 105, 107, 109, 110, 111, 113 |
| `HT-hoi` | chưa có. Cần `loai: hoi, ban-tay, ban-chan-uot`, mặt kính hoặc sàn, track độ đậm và cỡ | KT165, 207, 212 |
| `HT-guong` | có đạo cụ gương, chưa có hiện tượng phản chiếu sai. Cần: thực thể chỉ có trong gương, trễ nhịp, bỏ bớt kênh của người, ẩn người | KT142, 150, 209, 218 |
| `hau.may = { loai: 'an-ninh' hoặc 'hong-ngoai' }` | `phanCanh[].hau.may` có trong hợp đồng, bộ dựng chưa thấy xử lý | KT124, 210, 211, 217 |
| `hau.phoi` theo thời gian | bộ dựng nhận một giá trị cho cả cú (`hau.ev`, `hau.phoi`), chưa nhận chuỗi khóa | KT213 |
| kiểu nội suy `bac` | `giu` | KT005, 075, 092 |
| `hs.chop = 0` | track `chop`, hàm `cx.nguoi().chop` và `moMat` | KT043 |
| `di.ts.thang = 1` (đi đều, không tăng giảm tốc ở hai đầu) | chưa thấy trong `dong-co/dien-xuat.js` | KT071, 143 |
| `am` qua vật cản | trường `can` (số hoặc chuỗi khóa), `xa`, `pan`, `vang` ở cấp `am`, không nằm trong `ts` | nhóm âm thanh |
| `am.ts.loc`, `ts.kho`, `ts.dai`, nguồn tiếng di chuyển, đảo ngược | bộ trộn chưa đọc chung cho mọi tiếng; từng tiếng có `ts` riêng trong `am-thanh/tieng.py` | KT169, 175, 180 và vài mục nhóm âm thanh |
| đồng hồ riêng của người | `gio`, `cao`, `dau` đã có | nhóm chuyển động lạ |
