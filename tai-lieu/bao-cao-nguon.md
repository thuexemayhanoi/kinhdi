# Báo cáo nguồn: lấy gì, tự viết gì, bỏ gì

Ngày 2027-01-01. Dữ liệu từng dòng: `du-lieu/nguon.json` (140 dòng, 13 repo), bản đọc `NGUON.md`, bảng máy đối chiếu: tab `NGUON_TICH_HOP` trong `MASTER-MATRIX.xlsx`.

**Cách đọc.** "Đã dùng" nghĩa là mã nằm trong kinhdi, được gọi khi soát hoặc dựng phim, và có bài thử đạt. `cong-cu/matrix.py` tự kiểm ba điều đó; khai cao hơn điều máy xác nhận được thì hiện ở tab LỖI. Phần lớn là **ý được viết lại**, không phải mã được chép: không dòng nào "dùng nguyên".

## Sáu repo cộng đồng (mục 3A), mỗi repo một thay đổi kiểm được

| Repo, giấy phép | Thay đổi | File đích → chỗ gọi | Cảnh, giây | Chạy lại | Bằng chứng | Còn thiếu |
|---|---|---|---|---|---|---|
| LearnPrompt/awesome-seedance, MIT | Lịch nhịp theo mốc: đổi độ dài một nhịp thì tiếng, đèn, người, máy phía sau dời cùng nhau | `ky-thuat/nhip.js` → lệnh `@nhip` trong `dong-co/bien-dich.js` | Đã dùng trong US01 (C1, 36,1 s): `@nhip giu=duAm:36`, giữ 36 khung sau tiếng gõ cuối, phim 37,58 s, 902 khung. JP01 gọi KT010 cùng nguồn | `node --test thu/nhip.test.js` | Năm ca trên ba phim thật: đúng số khung, hình tại từng mốc giữ nguyên | KD00 và JP01 chưa gọi `@nhip`, chỉ dùng làm phim thử |
| 62656456/ai-film-skills, Apache-2.0 | Soát thứ tự lộ và vùng tối của JP01 | `qa/luat.mjs`, `qa/sau.py` → `kinhdi.mjs` gọi trước và sau khi dựng | JP01 S04, bóng hiện từ 27,2 s | `node --test thu/nguon.test.js`; `python3 thu/qa_sau.py test_bong_doc_ra test_bong_qua_nhat test_bong_lo_som` | Bóng chênh nền 27 đến 32 bậc L* (cần 8). Cho bóng hiện từ giây 24, hoặc bỏ dấu hiệu, thì bị bắt | |
| wuwangzhang1216/DirectorSKILL, MIT | Luật trục máy, hướng mắt, tiếng ngoài khung | `qa/truoc.mjs`, `qa/luat.mjs`; tiếng sau cửa ở `dong-co/bien-dich.js` (`canCua`) | US01 3,55 s: gõ sau cửa đóng, máy không thấy nguồn. US01 27,02 s: núm xoay ngoài hướng nhìn của Mia, khán giả thấy trước, rồi mặt cô quay tới | `node --test thu/nguon.test.js thu/qa.test.js` | US01, JP01 không đổi trục, không mất chủ thể; gây lỗi thì bị bắt | |
| jnMetaCode/ai-shortfilm-prompts, MIT, trừ phần [B] | Góc máy an ninh phụ, dùng đúng dữ liệu diễn của bản chính | `phim/US01/cau-hinh.json` (`gocPhu.cctv`) → `kinhdi.mjs` | US01 26–34 s, 192 khung | `node kinhdi.mjs lam US01` ra `US01-<cỡ>-cctv.mp4`; `node --test thu/nguon.test.js` | Máy đứng chết ở cao 2,42 m, luôn thấy cả hai cửa và Mia | Chưa có giờ chạy, nhiễu theo sự kiện trên khung |
| zhuyansen/awesome-claude-video-skills, CC0 (danh sách) | Chỉ đường tới Emp021/pov-horror-shorts, dùng cho bàn tay KD00 | `hinh/nguoi/ngon.js` → `hinh/nguoi/nguoi.js` | KD00 6,7–9,3 s nắm núm; cả phim cầm đèn | `node --test thu/nguoi.test.js thu/chuyen-dong.test.js` | Ngón khép trong tầm khớp; lưới tay không xuyên đèn và núm quá 3 mm | Ghi nhận cũ nêu chỗ tìm thấy là `README.md:918` ở commit 07d81416, không phải `data/skills.json` |
| FrictionalGames/AmnesiaTheDarkDescent, GPL-3.0 | Tiếng gõ đổi theo khoảng cách và độ mở cửa | `am-thanh/vat_can.py` → `am-thanh/tron.py` | US01 3,55 s (cửa đóng, chắn hết) và 15,5 s | `python3 thu/am_thanh.py`; mẫu nghe: `python3 am-thanh/vat_can.py <thư mục>` | Mở cửa: dải cao to hơn trên 12 dB. Đứng xa 8 m nhỏ hơn 3 m trên 4 dB | CHƯA NGHE bằng tai |

Riêng Amnesia: chỉ học nguyên lý. Công thức tự viết từ định luật khối lượng và nhiễu xạ khe cửa, không mở mã, không lấy hằng số, hình hay tiếng của game.

## Bốn repo ưu tiên

| Repo, giấy phép | Đã dùng | Tự viết, không lấy mã | Bỏ và vì sao |
|---|---|---|---|
| Emp021/pov-horror-shorts, MIT | Khép ngón từng đốt theo vật (`hinh/nguoi/ngon.js`); tâm sáng đèn pin lùi sau đầu đèn (`do-vat/den-pin.js`, KD00 và US01); thân luôn sống KT030 (US01, 24 s); im lặng trước biến cố KT140 (US01, 25,8 s) | Phép đo tay xuyên vật, giữ điểm chạm, đếm chớp sáng, đặt điểm ngắm trên khung | Dữ liệu cử động CMU: cấm bán lại. Kiểm tiếng nghe được trên nền: KT238 có mã, chưa phim nào gọi |
| sorryimbusybro/create-rule-horror-video, MIT | Đối chiếu tỷ lệ hành lang với BC01 (KD00, US01), loại đồ vật hầm với BC02 | Cách đặt máy theo cỡ chủ thể, chừa đỉnh cho AAC | Mã bối cảnh sai tự rơi về hallway: bên mình phải báo lỗi. Hạt phim dùng số ngẫu nhiên, người cộng dồn theo lượt gọi: khung phụ thuộc thứ tự dựng. Bảng giấy phép tiếng để trống: không lấy tiếng nào |
| vermarishi-lab/claude-3d-horror-shorts, MIT | Phép thử dựng xuôi, ngược, riêng lẻ (`qa/dao-khung.mjs`) | Đặt lại mọi trạng thái mỗi khung, báo lỗi khi thiếu nhân vật | Nhân vật thành phẩm: không lấy. Phép đo mặt lưới lộn trong ra ngoài: **CÒN THIẾU** |
| moh4696/open-3d-skills, MIT | Ghép hai bản cùng giờ (`cong-cu/so-sanh.py`, `thu/so_sanh.py`) | Toàn bộ mã ghép | Đo phim người khác để bắt chước, chụp trang web: ngoài phạm vi. `sweep()` cho phào và ray cửa: để sau |

KD00 dựng bảy khung theo ba thứ tự và nối hai luồng: giống hệt từng điểm ảnh. Lệnh: `node qa/dao-khung.mjs ra/KD00/KD00-854.phim.json --rong 320`.

## Kho cùng chủ kênh
Bộ xương, bảng thế, bộ đọc động tác, bộ nối Ink, cách quay theo mã băm, giữ đỉnh âm thanh: chuyển thể từ `thuexemayhanoi/hoathinh`. Xương lệch dưới 0,1 mm so với bản gốc. Chuyển trọng tâm trước bước chân (KT023, US01 và JP01) lấy ý từ `youtube-phimtruong`. KT022 (JP01, 15,6 s) ghi ý từ `video-youtube`.

## Đọc số cho đúng
- KT có mã và phép đo đạt trên phim mẫu nhưng chưa phim giao nào gọi được ghi `DA-NHAP`, không tính là tích hợp.
- Cả sáu thay đổi ở bảng đầu có mặt trong phim hoặc trong lượt soát phim. Lịch nhịp `@nhip` có từ bản US01 ở commit 1904e10.
- "ĐẠT" là máy đo. Chưa ai nghe tiếng của ba phim.
- Dòng không khai tích hợp đều có lý do ngắn ở cột `lyDo`.
