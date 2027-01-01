# Báo cáo phần F: QA, Master Matrix, vận hành

Ngày 2027-01-01. Mọi con số dưới đây là kết quả chạy thật trên nhánh `studio/kinhdi-3d`, ghi kèm commit vì các phần khác vẫn đang đẩy.

## Tình trạng
- `npm run thu` tại 9c33683: 379 đạt, **3 trượt**, đều ngoài phần F: KT106, KT132 (kỹ thuật 2) và "JP01: không khớp nào quá tầm ở mọi khung". Đã báo phiên chính.
- Thử riêng từng mục trong kho: chỉ còn HT06 và KT106 trượt.
- JP01 dựng nháp 640x360 tại 2604433, `qa/sau.py` chấm đạt: −14,1 LUFS, đỉnh thật −1,9 dBTP, tiếng lệch hình khoảng 13 ms, bóng người chênh nền 27 đến 32 bậc L* (cần 8). Đã xem tờ khung, **CHƯA NGHE**, chưa xem cả phim chạy.
- QA video `thu/qa_sau.py`: 17/17.
- Workflow `dung` chạy trọn trên máy GitHub: soát, quay, ghép KD00 640x360, lượt 53112100397 xanh.
- Workflow `kiem` chạy được và báo đúng, nhưng **chưa lượt nào xanh**. Lượt 53116234566 (4898085) đỏ vì ba bài KT nói trên, vì JP01 đang soạn dở có tay hụt cửa 5,5 cm, và vì một bài của phần F quá giờ; bài này đã làm nhẹ từ bảy trang trình duyệt xuống bốn.
- **CHƯA NGHE** tiếng của bất kỳ phim nào. Phần tiếng mới được đo bằng máy.

## Đã làm
| Việc | File | Kiểm bằng |
|---|---|---|
| Soát trước khi dựng | `qa/truoc.mjs`, `qa/do.mjs` | `thu/qa.test.js`, 32 bài, trong đó 26 ca cố tình gây lỗi, ca nào cũng bị bắt |
| Luật kinh dị đo được, báo lộ sớm, che chi tiết | `qa/luat.mjs` | `thu/qa-luat.test.js` |
| Đảo thứ tự khung, chỗ nối hai luồng | `qa/dao-khung.mjs` | khớp, đạo cụ, đèn, máy lệch 0; điểm ảnh xem bảng dưới |
| Bảng số từng khung CSV và JSON | `qa/bang-khung.mjs` | nêu khung gây sai số lớn nhất |
| Chấm MP4 thật, tờ khung có mốc giây | `qa/sau.py`, `qa/hop.mjs` | `thu/qa_sau.py` tạo MP4 hỏng rồi đo |
| Hồi quy bộ xương với bản gốc hoathinh da9bdd0 | `thu/hoi-quy-xuong.test.js`, mẫu `thu/mau/xuong-goc.json` | 2 vóc × 137 khung × 11 khớp, lệch dưới 0,1 mm |
| Kiểm kê và thử riêng từng mục | `qa/kiem-ke.mjs`, `qa/kiem_tieng.py` | `du-lieu/bang-chung.json` |
| Master Matrix 240 + 240 + tích hợp nguồn | `cong-cu/matrix.py`, `du-lieu/danh-muc/` | đếm bằng công thức, trạng thái tính từ kho |
| Ghép hai bản cùng mốc giây | `cong-cu/so-sanh.py` | đã xem khung mẫu |
| Cài đặt, kiểm trên bản cài sạch | `cai-dat.sh`, `qa/cai-sach.sh` | chạy trong container này và máy GitHub |
| Actions | `.github/workflows/kiem.yml`, `dung.yml` | xem mục Tình trạng |
| Tài liệu | `AGENTS.md`, `CLAUDE.md`, `tai-lieu/huong-dan/` | ví dụ trong tài liệu được biên dịch tự động |

## QA đã tìm ra lỗi thật
| Lỗi | Trị đo | Kết cục |
|---|---|---|
| Bàn tay lật khi trộn hai động tác | ngón tay nhảy 8–22 cm trong một khung, ở 10 động tác | đã sửa trong `xuong.js` |
| Bàn chân nhảy khi vào thế ngồi, quỳ, ngã | tới 35 cm | đã sửa trong `dien-xuat.js` |
| Tay hụt núm khi cửa mở xa (phim mẫu `loi.json`) | 7,4 cm | phiên chính đã giảm còn 12 mm ở KD00 |
| Mắt hụt đích khi ngoái −110° sau khi gộp hai phần | 21,5° | đã sửa trong `khop.js`: kẹp đúng góc cổ thật |
| HT06 bụi trong chùm sáng gần như vô hình | bật, tắt khác 9 điểm ảnh, tối đa 5/255 ở 854x480 | **còn**, đã báo phiên chính |

## Giới hạn, nên biết khi đọc số
- Bài đảo thứ tự khung: lúc đầu khung 287 của KD00 lệch tới 4/255; từ 0c665d5 (phần Người sửa) cả bảy khung và chỗ nối hai luồng giống hệt nhau. Bài thử nay chỉ cho lệch 1/255.
- `qa/luat.mjs` mới đo 12 luật: LC01, 04, 05, 18, 19, LM02, 03, 04, LN01, 02, 03, 08, 13 cùng ba phép đo lộ diện. Các luật còn lại trong `LUAT-KINH-DI.md` chưa có phép đo. Tất cả chỉ là cảnh báo, kể cả luật ghi mức "lỗi", vì ngưỡng chưa được đối chiếu với phim thật.
- Va chạm người với tường, đồ đạc chỉ đúng khi bối cảnh và đạo cụ khai đủ `can`. Khối thân là các quả cầu, chưa đo ngón tay xuyên vật.
- Lệch tiếng hình đo bằng khớp giờ các tiếng ngắn; cần ít nhất 3 tiếng rõ mới có kết luận.
- Người đứng xa, chỉ thở nhẹ dưới một điểm ảnh thì báo `nguoi-gan-nhu-im` ở mức lưu ý, không phải lỗi.
- REVIEWED trong matrix do tác nhân phiên F xem **một khung tĩnh 400x226** cho mỗi mục, không phải xem trong phim. Cột "Chủ kênh duyệt" để trống hoàn toàn.
- Kiểm kê băm cả mã dùng chung, nên sửa lõi là hàng trăm mục tụt về BUILT. Chạy `node qa/kiem-ke.mjs --thu` để thử lại; CI tự làm việc này trước khi lập matrix.
- Lượt `kiem` đang chờ bị lượt mới hơn thay thế khi nhiều phiên đẩy dồn dập, đó là cách GitHub xếp hàng, không phải lỗi.
- Nút Run workflow của `dung` chỉ hiện khi file có ở nhánh mặc định. Hiện dùng `phim/_yeu-cau.json`.

## Tự chấm
| Phần | Điểm | Lý do |
|---|---|---|
| QA trước khi dựng | 8,5 | bắt lỗi thật nhiều lần, có thử ngược; trừ vì chưa đo ngón tay, mới 12 luật |
| QA sau khi dựng | 8 | 17 ca gây lỗi đều bắt; ngưỡng cháy sáng, quá tối chưa chỉnh theo phim thật |
| Hồi quy xương | 9 | so trực tiếp với bản gốc chạy trong trình duyệt |
| Master Matrix | 8 | trạng thái trung thực, tự tụt hạng; phần xem mới dừng ở ảnh tĩnh |
| Actions, cài đặt | 8 | đã chạy thật; `dung` mới thử với KD00, một khúc |
| Tài liệu | 8 | ví dụ được thử tự động |
