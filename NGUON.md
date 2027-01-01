# Nguồn tham khảo và giấy phép

Dữ liệu gốc: `du-lieu/nguon.json` (140 dòng, 13 repo, kiểm ngày 2027-01-01). Mọi repo nguồn chỉ được đọc. Cột "Dòng" là khoảng đã đọc ở đúng commit.

| Trạng thái | Nghĩa | Số dòng |
|---|---|---|
| DA-TICH-HOP | đã nhập, được gọi khi dựng phim và có bài thử đạt | 31 |
| DA-GOI | đã nhập và được gọi khi dựng, chưa có bài thử riêng | 6 |
| DA-NHAP | mã đã có trong kinhdi, chưa nghe hoặc xem kết quả trong phim | 46 |
| CHUA-TICH-HOP | mới đọc, chưa có mã trong kinhdi | 57 |

"Dự kiến" là gợi ý nơi đặt mã, không phải việc đã làm.

## Giấy phép

| Repo | Commit | Giấy phép | Ngoại lệ |
|---|---|---|---|
| 62656456/ai-film-skills | `5fda5740` | Apache-2.0 | THIRD_PARTY_NOTICES.md: font DejaVu giấy phép riêng; fcml-motion-index.md và fcml-motion-library.json lấy từ trang ngoài, CHƯA xác minh quyền phân phối; web-design-director có phần MIT; xianxia-visual-director bị tách ra. Dùng lại phải kèm giấy phép và ghi rõ đã sửa (COMMERCIAL_USE.md). |
| wuwangzhang1216/DirectorSKILL | `dbe209a9` | MIT (c) 2026 wangzhang-wu | references/director_styles/ viết theo phong cách đạo diễn đang sống: chỉ lấy nguyên lý chung, không nhắc tên, không nhái cảnh. |
| LearnPrompt/awesome-seedance | `29bdd200` | MIT (mã và cấu trúc skill) | agents/skills/seedance-horror-suspense/SKILL.md:91 ghi lời nhắc trong các ca mẫu thuộc về người viết: không chép câu chữ trong references/cases.md. |
| jnMetaCode/ai-shortfilm-prompts | `ae65e468` | MIT | NOTICE phần [B]: tư liệu Mx-Shell giữ mọi quyền. NOTICE xếp templates/ vào MIT nhưng templates/atmosphere-prefabs.md:3-6 tự ghi là soạn từ tư liệu Mx-Shell, nên loại luôn. |
| zhuyansen/awesome-claude-video-skills | `07d81416` | CC0-1.0 (chỉ bản danh sách) | Mỗi dự án trong danh sách có giấy phép riêng; ảnh xem trước theo giấy phép dự án gốc (assets/previews/NOTICE.md). Cột license trong data/skills.json là máy đọc, phải mở LICENSE ở repo gốc trước khi lấy mã. |
| FrictionalGames/AmnesiaTheDarkDescent | `acc95cde` | GPL-3.0 | Chỉ nguyên lý. Không chép mã, hằng số, tên lớp, màn chơi, hình hay tiếng. Người viết mã trong kinhdi làm theo đề bài bằng lời, không mở mã game. |
| Emp021/pov-horror-shorts | `8dd316ce` | MIT | THIRD_PARTY_NOTICES.md: Hash without Sine (MIT), three.js (MIT), Mulberry32 (CC0), FNV-1a (công cộng), Poppins (OFL); dữ liệu cử động CMU cấm bán lại nên không lấy. |
| sorryimbusybro/create-rule-horror-video | `0e1d5826` | MIT (c) 2026 Manish | assets/sfx/licenses.txt bỏ trống nguồn và giấy phép của nhiều tiếng; scripts/scene/vendor/three.module.min.js là three.js r160 (MIT), không đưa bản thứ hai vào kinhdi. |
| vermarishi-lab/claude-3d-horror-shorts | `c2220edb` | MIT (c) 2026 vermarishi-lab | THIRD_PARTY_NOTICES.md: src/anim.js, render.mjs và vòng khung trong src/main.js bắt nguồn từ artemnovitckii/claude-animation-skills (MIT (c) 2026 Artem Novitckii), phải giữ cả hai tên. Mặt trong assets/cast/ nặn từ lưới MakeHuman CC0 nhưng nhân vật thành phẩm là của họ. Font Hind, Montserrat OFL. |
| moh4696/open-3d-skills | `abb53d23` | MIT (c) 2026 exploraX | Không thấy NOTICE hay giấy phép thư mục con. |
| thuexemayhanoi/hoathinh | `da9bdd0b` | Cùng chủ kênh (không có LICENSE ở gốc) | Không lấy vũ trụ truyện, nhân vật, giọng riêng của kênh cũ. |
| thuexemayhanoi/youtube-phimtruong | `e85c0dec` | Cùng chủ kênh (không có LICENSE ở gốc) | Dữ liệu cử động 100STYLE CC BY 4.0, CMU cấm bán lại, ảnh Muse chưa xác minh: không lấy dữ liệu, chỉ lấy cách đo. |
| thuexemayhanoi/video-youtube | `74f6f0e1` | Cùng chủ kênh (không có LICENSE ở gốc) | Khác hệ trục và phiên bản three.js, không nhập thẳng. |

## Mã nên chuyển thể trước

1. `autogrip.ts` và `grip_test.mjs` (Emp021): bàn tay khép theo vật, kèm phép đo lún và hở.
2. `check_shots.mjs` (vermarishi-lab): dựng xuôi rồi ngược, mặt lưới lộn trong ra ngoài.
3. `compare.py` (moh4696): ghép hai bản cùng giờ cho KD00-AB.
4. `validate_plan.py` (awesome-seedance) và `validate_compiled_previs.py` (ai-film-skills): trạng thái vào ra, tiếp xúc, phủ kín thời gian.
5. `wallWithHoles` và `room` (create-rule-horror-video), `sweep` (open-3d-skills): dựng phòng mới nhanh.

File nào nhận mã chuyển thể phải ghi ở đầu: tên repo, commit, đường dẫn, giấy phép, đã sửa gì. Apache-2.0 và MIT đều đòi giữ dòng bản quyền.

## Sáu nguồn chính

### 62656456/ai-film-skills

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| AFS-01 | `skills/horror-design/references/genre-presets.md` | 11-28 | Bảng tương phản sáng tối 3:1 đến 10:1 và nhiệt độ màu theo loại phòng; vùng tối vẫn phải giữ thông tin | tự viết | ky-thuat/anh-sang.js:13, ky-thuat/anh-sang.js:16, ky-thuat/anh-sang.js:36 | thu/ky-thuat-2.test.js · ĐẠT 2027-01-01: KT081, KT082, KT088 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT081, KT082, KT088 |
| AFS-02 | `skills/horror-design/references/genre-presets.md` | 34-54 | Tiêu cự theo ý đồ; mối đe dọa dựng bằng vật che và khoảng thiếu thông tin; rủi ro của từng tiểu loại; nguồn tiếng có thật trong cảnh | tự viết | ky-thuat/dao-dien.js:11, ky-thuat/bong-do.js:21, ky-thuat/qa.js:36 | thu/ky-thuat-1-dao-dien.test.js, thu/ky-thuat-2.test.js · ĐẠT 2027-01-01: KT001, KT101, KT233 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT001, KT101, KT233 |
| AFS-03 | `skills/horror-design/references/cinematic-image-direction.md` | 7-19 | Mỗi khung ghi rõ vùng nhìn chính, vùng giấu, thứ tự mắt đi; bóng là khối có biên chứ không phải màu đen đều | tự viết | qa/sau.py:153, canh/BC11.js:47 | JP01 (S04, 27,2–34,5 s) · thu/qa_sau.py, thu/boi-canh-nhat.test.js · ĐẠT 2027-01-01: JP01 bóng chênh nền 27 đến 32 bậc L*, cần 8; bóng nhạt hoặc lộ sớm thì báo | DA-TICH-HOP | KT100, KT108 |
| AFS-04 | `skills/horror-design/references/NEGATIVE-CASE-BOOK.md` | 5-16 | Danh sách kiểu dọa rỗng: lộ sớm, tiếng to thay diễn xuất, mọi góc đều tối | tự viết | qa/luat.mjs:19 | JP01 (C1, 27,2 s), US01 (C1, 21,9 s) · thu/nguon.test.js, thu/qa-luat.test.js · ĐẠT 2027-01-01: JP01 và US01 không lộ sớm; cho bóng hiện từ giây 24 thì bị bắt | DA-TICH-HOP | KT137 |
| AFS-05 | `skills/horror-design/references/COMMON-12-SECTION-PROTOCOL.md` | 28-57 | Mỗi cú ghi khán giả biết gì, nhân vật biết gì, trạng thái vào và ra | tự viết | qa/luat.mjs:3, ky-thuat/dao-dien.js:103 | US01 (C1), JP01 (C1) · thu/nguon.test.js, thu/ky-thuat-1-dao-dien.test.js · ĐẠT 2027-01-01: bỏ dấu hiệu thì báo LC01 | DA-TICH-HOP | KT042, KT240 |
| AFS-06 | `skills/ai-storyboard-director/references/camera-motion-diagnostics.md` | 17-44 | Cách phân biệt đẩy máy với kéo ống kính, trượt ngang với lia, vòng quanh với nghiêng, bằng thị sai trước và sau | tự viết | dự kiến: qa/truoc.mjs: kiểm kiểu máy khai báo khớp chuyển động đo được | — | CHUA-TICH-HOP | — |
| AFS-07 | `skills/ai-storyboard-director/references/framing-and-axis.md` | 22-76 | Cỡ cảnh, chỗ trống trước mặt, trục 180 độ, cắt cùng cỡ dễ thành nhảy hình | tự viết | qa/truoc.mjs:126, qa/truoc.mjs:130 | US01, JP01, KD00 (soát trước khi dựng) · thu/qa.test.js, thu/nguon.test.js · ĐẠT 2027-01-01: đổi trục bị bắt; US01, JP01 không có | DA-TICH-HOP | KT128 |
| AFS-08 | `experimental/whitebox-previs-executor/scripts/validate_compiled_previs.py` | 27-220 | Bộ soát: mã không trùng, khóa thời gian tăng dần, các cú phủ kín dòng thời gian không hở không chồng, hiệu ứng trỏ tới vai có thật, tiếp xúc có khung chạm và khoảng giữ | tự viết | qa/truoc.mjs:36 | US01, JP01, KD00 (soát trước khi dựng) · thu/qa.test.js · ĐẠT 2027-01-01: số khung, k0, chồng giờ, mã sai, tay hụt điểm nắm đều bị bắt | DA-TICH-HOP | — |
| AFS-09 | `skills/ai-storyboard-director/references/fcml-motion-index.md` | 1-20 | Bảng kê chuyển động máy theo nhóm | bỏ | — | — | CHUA-TICH-HOP | — |
| AFS-10 | `skills/ai-storyboard-director/assets/fcml-motion-library.json` | 1-5 | Dữ liệu đi kèm bảng trên | bỏ | — | — | CHUA-TICH-HOP | — |

### wuwangzhang1216/DirectorSKILL

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| DIR-01 | `references/genre-playbooks.md` | 38-51 | Cẩm nang kinh dị: đẩy máy rất chậm, độ dài cú hai chế độ, tiếng phòng tắt trước khi lộ, kết bằng khoảng rộng, lỗi hay gặp | tự viết | ky-thuat/dao-dien.js:24, ky-thuat/dao-dien.js:98, ky-thuat/anh-sang.js:75, ky-thuat/may-quay.js:21, ky-thuat/may-quay.js:39, ky-thuat/may-quay.js:58, ky-thuat/suspense.js:78, ky-thuat/am-thanh.js:49, ky-thuat/dung-phim.js:30, ky-thuat/dung-phim.js:54 | thu/ky-thuat-1-dao-dien.test.js, thu/ky-thuat-2.test.js, thu/ky-thuat-1-suspense.test.js · ĐẠT 2027-01-01: KT002, KT013, KT099, KT115, KT121, KT127, KT163, KT179, KT219, KT227 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT002, KT013, KT099, KT115, KT121, KT127, KT163, KT179, KT219, KT227 |
| DIR-02 | `references/genre-playbooks.md` | 53-66 | Tâm lý ly kỳ: khung bị chia, thông tin lệch giữa người xem và nhân vật | tự viết | ky-thuat/suspense.js:104 | thu/ky-thuat-1-suspense.test.js · ĐẠT 2027-01-01: KT168 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT168 |
| DIR-03 | `references/blocking-and-staging.md` | 17-54 | Khoảng cách giữa hai người là nghĩa; ai đứng cao, ai chắn lối thì giữ quyền | tự viết | ky-thuat/dao-dien.js:59, ky-thuat/dao-dien.js:68, ky-thuat/dao-dien.js:114, ky-thuat/dao-dien.js:119, ky-thuat/tam-ly.js:26, ky-thuat/tam-ly.js:54, ky-thuat/tam-ly.js:87 | thu/ky-thuat-1-dao-dien.test.js, thu/ky-thuat-1-tam-ly.test.js · ĐẠT 2027-01-01: KT007, KT008, KT016, KT017, KT193, KT198, KT204 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT007, KT008, KT016, KT017, KT193, KT198, KT204 |
| DIR-04 | `references/blocking-and-staging.md` | 71-264 | Mẫu dàn người: lộ qua lớp sâu, chờ ở khung rỗng 1,5 đến 4 giây, người vào từ hậu cảnh | tự viết | ky-thuat/dien-xuat.js:51, ky-thuat/dien-xuat.js:97, ky-thuat/hanh-vi-ma.js:120, ky-thuat/bong-do.js:61, ky-thuat/may-quay.js:45, ky-thuat/may-quay.js:76, ky-thuat/jumpscare.js:48, ky-thuat/jumpscare.js:57, ky-thuat/jumpscare.js:63, ky-thuat/suspense.js:61, ky-thuat/suspense.js:93 | thu/ky-thuat-1-dien-xuat.test.js, thu/ky-thuat-1-hanh-vi-ma.test.js, thu/ky-thuat-2.test.js, thu/ky-thuat-1-suspense.test.js · ĐẠT 2027-01-01: KT027, KT035, KT061, KT114, KT123, KT133, KT141, KT144, KT146, KT160, KT166 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT027, KT035, KT061, KT114, KT123, KT133, KT141, KT144, KT146, KT160, KT166 |
| DIR-05 | `references/blocking-and-staging.md` | 266-274 | Hướng mắt dẫn người xem tới thứ chưa lộ | tự viết | ky-thuat/dien-xuat.js:80, ky-thuat/hanh-vi-ma.js:69, ky-thuat/tam-ly.js:60 | thu/ky-thuat-1-dien-xuat.test.js, thu/ky-thuat-1-hanh-vi-ma.test.js, thu/ky-thuat-1-tam-ly.test.js · ĐẠT 2027-01-01: KT032, KT052, KT199 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT032, KT052, KT199 |
| DIR-06 | `references/sound-and-dialogue.md` | 7-54 | Tiếng ngoài khung báo trước hình; tiếng sau cửa mất dải cao và nhỏ đi | tự viết | dong-co/bien-dich.js:91, am-thanh/vat_can.py:31 | US01 (C1, 3,55 s và 27,02 s) · thu/nguon.test.js, thu/am_thanh.py · ĐẠT 2027-01-01: gõ sau cửa đóng bị chắn hết; tiếng núm ở 27,02 s vang ngoài chỗ Mia nhìn rồi mặt cô mới quay tới | DA-TICH-HOP | KT011, KT012, KT151, KT171, KT180, KT187, KT189 |
| DIR-07 | `references/sound-and-dialogue.md` | 70-116 | Khoảng lặng có lý do, tiếng cắt trước hoặc kéo sau cú cắt | tự viết | ky-thuat/dao-dien.js:29, ky-thuat/jumpscare.js:72, ky-thuat/am-thanh.js:34, ky-thuat/am-thanh.js:37, ky-thuat/am-thanh.js:46, ky-thuat/am-thanh.js:70, ky-thuat/dung-phim.js:60 | thu/ky-thuat-1-dao-dien.test.js, thu/ky-thuat-2.test.js · ĐẠT 2027-01-01: KT003, KT149, KT174, KT175, KT178, KT186, KT229 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT003, KT149, KT174, KT175, KT178, KT186, KT229 |
| DIR-08 | `references/lighting-and-color.md` | 37-132 | Đèn có nguồn trong cảnh, tỉ lệ chính phụ, đổi sáng theo trạng thái truyện | tự viết | ky-thuat/anh-sang.js:19, ky-thuat/anh-sang.js:31, ky-thuat/anh-sang.js:53, ky-thuat/anh-sang.js:59, ky-thuat/anh-sang.js:63, ky-thuat/anh-sang.js:66, ky-thuat/anh-sang.js:72, ky-thuat/bong-do.js:27, ky-thuat/jumpscare.js:75 | thu/ky-thuat-2.test.js · ĐẠT 2027-01-01: KT083, KT087, KT092, KT094, KT095, KT096, KT098, KT103, KT150 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT083, KT087, KT092, KT094, KT095, KT096, KT098, KT103, KT150 |
| DIR-09 | `references/cinematic-language.md` | 70-119 | Ống kính và chuyển động máy đều phải có ý: thấp, cao, nghiêng, đẩy, trượt, đứng yên | tự viết | ky-thuat/may-quay.js:30, ky-thuat/may-quay.js:33, ky-thuat/may-quay.js:36, ky-thuat/may-quay.js:55, ky-thuat/may-quay.js:70, ky-thuat/may-quay.js:73, ky-thuat/suspense.js:99, ky-thuat/ky-xao.js:41 | thu/ky-thuat-2.test.js, thu/ky-thuat-1-suspense.test.js · ĐẠT 2027-01-01: KT118, KT119, KT120, KT126, KT131, KT132, KT167, KT214 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT118, KT119, KT120, KT126, KT131, KT132, KT167, KT214 |
| DIR-10 | `references/cinematic-language.md` | 245-330 | Thông tin được giấu rồi trả theo thứ tự cú; nối hai cú bằng hình, hướng hoặc tiếng | tự viết | ky-thuat/suspense.js:40, ky-thuat/dung-phim.js:57 | thu/ky-thuat-1-suspense.test.js, thu/ky-thuat-2.test.js · ĐẠT 2027-01-01: KT156, KT228 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT156, KT228 |
| DIR-11 | `references/editing-and-assembly.md` | 7-77 | Lý do của mỗi cú cắt; giữ cú sau phản ứng; độ dài cú theo căng thẳng | tự viết | ky-thuat/anh-sang.js:50, ky-thuat/may-quay.js:79, ky-thuat/jumpscare.js:66, ky-thuat/tam-ly.js:32, ky-thuat/tam-ly.js:77, ky-thuat/dung-phim.js:45, ky-thuat/dung-phim.js:48 | thu/ky-thuat-2.test.js, thu/ky-thuat-1-tam-ly.test.js · ĐẠT 2027-01-01: KT091, KT134, KT147, KT194, KT202, KT224, KT225 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT091, KT134, KT147, KT194, KT202, KT224, KT225 |
| DIR-12 | `references/editing-and-assembly.md` | 164-215 | Nhịp dựng theo thể loại, cắt theo động tác, nối tiếng | tự viết | ky-thuat/jumpscare.js:42, ky-thuat/suspense.js:29, ky-thuat/suspense.js:50, ky-thuat/suspense.js:67, ky-thuat/dung-phim.js:33, ky-thuat/dung-phim.js:39, ky-thuat/dung-phim.js:42, ky-thuat/dung-phim.js:63, ky-thuat/dung-phim.js:66, ky-thuat/dung-phim.js:69 | thu/ky-thuat-2.test.js, thu/ky-thuat-1-suspense.test.js · ĐẠT 2027-01-01: KT139, KT154, KT158, KT161, KT220, KT222, KT223, KT230, KT231, KT232 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT139, KT154, KT158, KT161, KT220, KT222, KT223, KT230, KT231, KT232 |
| DIR-13 | `references/failure-modes.md` | 216-346 | Bảng lỗi F1 đến F7 kèm cách sửa: mất hướng, mặt bị che, máy đi không lý do | tự viết | qa/truoc.mjs:104, qa/luat.mjs:29 | US01, JP01, KD00 (soát trước khi dựng) · thu/qa.test.js, thu/nguon.test.js · ĐẠT 2027-01-01: mất chủ thể, mặt bị che, đổi trục bị bắt | DA-TICH-HOP | KT239 |
| DIR-14 | `references/director_styles/44_ari_aster.md` | 1-40 | Nguyên lý chung: máy cân, mối đe dọa nằm trong khung mà không ai chỉ ra | tự viết | ky-thuat/dao-dien.js:44, ky-thuat/anh-sang.js:44, ky-thuat/suspense.js:45, ky-thuat/dung-phim.js:36 | thu/ky-thuat-1-dao-dien.test.js, thu/ky-thuat-2.test.js, thu/ky-thuat-1-suspense.test.js · ĐẠT 2027-01-01: KT005, KT089, KT157, KT221 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT005, KT089, KT157, KT221 |

### LearnPrompt/awesome-seedance

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| SEE-01 | `agents/skills/seedance-horror-suspense/SKILL.md` | 8-45 | Chia nhịp theo giây: dấu hiệu đầu, chờ, phản ứng, lộ diện, dư âm; mỗi nhịp có một thay đổi nhìn thấy được | tự viết | ky-thuat/dao-dien.js:78, ky-thuat/nhip.js:5 | JP01 (C1, KT010), US01 (C1, 36,1 s: @nhip giu=duAm:36) · thu/nhip.test.js, thu/ky-thuat-1-dao-dien.test.js · ĐẠT 2027-01-01: đổi độ dài một nhịp thì tiếng, đèn, người, máy phía sau dời cùng nhau, đúng số khung, trên KD00, US01, JP01 | DA-TICH-HOP | KT009, KT010, KT018, KT138, KT165 |
| SEE-02 | `agents/skills/seedance-horror-suspense/references/cases.md` | 16-66 | Cấu trúc thời gian của các ca mẫu | tự viết | dự kiến: ky-thuat/suspense.js | — | CHUA-TICH-HOP | — |
| SEE-03 | `agents/skills/seedance-retro-dv-home-video/SKILL.md` | 34-45 | Hình máy quay gia đình cũ: giờ trên khung, lệch màu, rung có nguyên nhân | tự viết | ky-thuat/ky-xao.js:38, ky-thuat/ky-xao.js:47 | thu/ky-thuat-2.test.js · ĐẠT 2027-01-01: KT213, KT216 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT213, KT216 |
| SEE-04 | `agents/skills/seedance-storyboard-grid-to-video/SKILL.md` | 34-45 | Từ bảng hình sang cú quay: giữ vật mốc và hướng màn hình qua các ô | tự viết | qa/truoc.mjs:114 | US01, JP01, KD00 (soát trước khi dựng) · thu/qa.test.js, thu/nguon.test.js · ĐẠT 2027-01-01: đổi hướng đi trên màn hình, đổi trục bị bắt | DA-TICH-HOP | — |
| SEE-05 | `agents/skills/seedance-production-workflow/SKILL.md` | 20-32 | Sửa một đầu vào rồi thử lại, không đổi nhiều thứ cùng lúc | tự viết | dự kiến: tai-lieu/LUAT-KINH-DI.md | — | CHUA-TICH-HOP | — |
| SEE-06 | `agents/skills/seedance-production-workflow/scripts/validate_plan.py` | 25-87 | Bộ soát kế hoạch: các cú nối khít (sai số 1e-6), trạng thái ra của cú trước bằng trạng thái vào của cú sau, tham chiếu không dùng tới bị báo | tự viết | qa/truoc.mjs:115 | US01, JP01, KD00 (soát trước khi dựng) · thu/qa.test.js, thu/thoi-gian-dai.test.js · ĐẠT 2027-01-01: cửa, đèn pin đổi qua cú cắt bị bắt; phân cảnh không khít bị bắt | DA-TICH-HOP | — |
| SEE-07 | `agents/skills/seedance-production-workflow/references/qa-rubric.md` | 1-15 | Thang chấm 0, 1, 2 từng mục, sửa đúng mục thấp nhất | tự viết | cong-cu/xuat.mjs:10 | mọi phim khi chạy lệnh xuat · thu/xuat.test.js · ĐẠT 2027-01-01: một mục dưới 7 là không đạt, không lấy trung bình | DA-NHAP | — |

### jnMetaCode/ai-shortfilm-prompts

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| JNM-01 | `templates/found-footage-horror.md` | 38-64 | Máy giám sát: góc cao cố định, khung hình tự diễn, giờ trên khung, nhiễu theo sự kiện | tự viết | phim/US01/cau-hinh.json:34, kinhdi.mjs:24 | US01 (góc cctv, 26–34 s) · thu/nguon.test.js · ĐẠT 2027-01-01: máy đứng chết ở 2,42 m, thấy cả hai cửa và Mia, cùng dữ liệu diễn với bản chính | DA-TICH-HOP | KT124, KT211, KT217 |
| JNM-02 | `templates/found-footage-horror.md` | 66-111 | Lộ trình nhận ra: người xem thấy trước, nhân vật thấy sau; lỗi hay gặp của thể loại | tự viết | ky-thuat/dao-dien.js:34, ky-thuat/ky-xao.js:29 | thu/ky-thuat-1-dao-dien.test.js, thu/ky-thuat-2.test.js · ĐẠT 2027-01-01: KT004, KT210 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT004, KT210 |
| JNM-03 | `templates/genre-camera-sop.md` | 45-65 | Quy trình máy cho phim kinh dị: thấp, tĩnh, chừa chỗ trống | tự viết | ky-thuat/dien-xuat.js:92, ky-thuat/may-quay.js:24, ky-thuat/may-quay.js:27, ky-thuat/may-quay.js:82, ky-thuat/may-quay.js:85 | thu/ky-thuat-1-dien-xuat.test.js, thu/ky-thuat-2.test.js · ĐẠT 2027-01-01: KT034, KT116, KT117, KT135, KT136 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT034, KT116, KT117, KT135, KT136 |
| JNM-04 | `templates/genre-camera-sop.md` | 120-140 | Quy trình máy cho phim hồi hộp: theo sau, che rồi lộ | tự viết | ky-thuat/may-quay.js:52 | thu/ky-thuat-2.test.js · ĐẠT 2027-01-01: KT125 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT125 |
| JNM-05 | `templates/camera-move-library.md` | 37-126 | Mô tả từng chuyển động máy kèm lúc nên dùng và dễ sai ở đâu | tự viết | ky-thuat/may-quay.js:42, ky-thuat/may-quay.js:67, ky-thuat/dung-phim.js:51 | thu/ky-thuat-2.test.js · ĐẠT 2027-01-01: KT122, KT130, KT226 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT122, KT130, KT226 |
| JNM-06 | `scripts/render_cut.py` | 107-207 | Ghép cú đúng từng khung: đồng hồ cộng dồn theo số khung, cắt tiếng theo mẫu, đếm lại khung sau khi ghép, xuất SRT | tự viết | kinhdi.mjs:21, cong-cu/xuat.mjs:9 | KD00, US01, JP01 · thu/xuat.test.js, thu/thoi-gian-dai.test.js · ĐẠT 2027-01-01: chia khúc rồi ghép đủ từng khung, SRT không vượt cuối phim | DA-TICH-HOP | — |
| JNM-07 | `templates/atmosphere-prefabs.md` | 3-6 | Khối không khí dựng sẵn | bỏ | — | — | CHUA-TICH-HOP | — |
| JNM-08 | `prompts/` | — | Lời nhắc có nhãn mx-shell | bỏ | — | — | CHUA-TICH-HOP | — |

### zhuyansen/awesome-claude-video-skills

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| ZHU-01 | `README.md` | 918 | Danh mục trỏ tới Emp021/pov-horror-shorts, nguồn hợp nhất với phim kinh dị 3D | tự viết | dự kiến: xem nhóm Emp021 | — | CHUA-TICH-HOP | — |
| ZHU-02 | `README.md` | 65-75 | Tiêu chí nhận repo và chấm bằng máy đọc README, không đọc mã | bỏ | — | — | CHUA-TICH-HOP | — |
| ZHU-03 | `README.md` | 75-83 | Thử 16 skill cùng một đề, chỉ kiểm phát được, đúng dài, đọc được chữ, có chuyển động | bỏ | — | — | CHUA-TICH-HOP | — |
| ZHU-04 | `README.md` | 149 | Moessif/code-video-showcase: Three.js dựng từng khung, nhạc numpy, ghép FFmpeg | bỏ | — | — | CHUA-TICH-HOP | — |
| ZHU-05 | `README.md` | 154 | squall01337/mixamo-llm-mocap: lấy chuyển động từ video sang khung Mixamo bằng GVHMR | bỏ | — | — | CHUA-TICH-HOP | — |
| ZHU-06 | `README.md` | 169 | matinsizen/ai-3d-animator-skill: 5 mẫu người có khung, 14 kiểu hình | bỏ | — | — | CHUA-TICH-HOP | — |
| ZHU-07 | `README.md` | 195 | krisuuu2/code-animation-skill: mười kiểu hình bằng mã | bỏ | — | — | CHUA-TICH-HOP | — |
| ZHU-08 | `README.md` | 205 | kmilo93sd/agent-video-editor: 128 tiếng CC0 và phép đo nhịp dựng | bỏ | — | — | CHUA-TICH-HOP | — |
| ZHU-09 | `README.md` | 235 | sb-dev/video-production-skills: soát phim theo từng khâu | bỏ | — | — | CHUA-TICH-HOP | — |
| ZHU-10 | `data/skills.json` | 1-20 | 803 mục có cột giấy phép và nhãn an toàn, dùng để lọc ứng viên | tự viết | dự kiến: không cần file đích | — | CHUA-TICH-HOP | — |

### FrictionalGames/AmnesiaTheDarkDescent

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| AMN-01 | `amnesia/src/game/LuxInsanityHandler.cpp` | 634-662 | Tiếng bước chân không có chủ vang lên khi nhân vật căng thẳng | tự viết | ky-thuat/hanh-vi-ma.js:28, ky-thuat/suspense.js:34, ky-thuat/am-thanh.js:40 | thu/ky-thuat-1-hanh-vi-ma.test.js, thu/ky-thuat-1-suspense.test.js, thu/ky-thuat-2.test.js · ĐẠT 2027-01-01: KT045, KT155, KT176 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT045, KT155, KT176 |
| AMN-02 | `amnesia/src/game/LuxPlayerHelpers.cpp` | 190-430 | Gục xuống theo nhiều nhịp; đầu chao vì cái nhìn đuổi theo chậm | tự viết | ky-thuat/dien-xuat.js:75, ky-thuat/dien-xuat.js:127 | thu/ky-thuat-1-dien-xuat.test.js · ĐẠT 2027-01-01: KT031, KT040 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT031, KT040 |
| AMN-03 | `amnesia/src/game/LuxPlayerHelpers.cpp` | 1055-1120 | Ép cái nhìn hướng dần về vật quan trọng rồi trả lại | tự viết | dự kiến: ky-thuat/may-quay.js | — | CHUA-TICH-HOP | — |
| AMN-04 | `amnesia/src/game/LuxPlayerHelpers.cpp` | 1260-1400 | Nỗi sợ tích dần theo thời gian nhìn thấy và khoảng cách, hình ảnh méo theo mức đó | tự viết | ky-thuat/tam-ly.js:49 | thu/ky-thuat-1-tam-ly.test.js · ĐẠT 2027-01-01: KT197 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT197 |
| AMN-05 | `amnesia/src/game/LuxPlayerHelpers.cpp` | 1535-1650 | Thở dốc ở nhịp ngẫu nhiên khi căng; hồi lại chậm hơn lúc tăng | tự viết | ky-thuat/tam-ly.js:82 | thu/ky-thuat-1-tam-ly.test.js · ĐẠT 2027-01-01: KT203 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT203 |
| AMN-06 | `amnesia/src/game/LuxPlayerHelpers.cpp` | 1672-1730 | Đèn cầm tay lên và xuống dần chứ không bật tắt tức thì, nhiên liệu hao theo giờ | tự viết | ky-thuat/anh-sang.js:56 | thu/ky-thuat-2.test.js · ĐẠT 2027-01-01: KT093 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT093 |
| AMN-07 | `amnesia/src/game/LuxPlayerHelpers.cpp` | 2737-2980 | Đo độ sáng nơi nhân vật đứng bằng nhiều điểm; giữ một chút sáng riêng để mắt quen bóng tối | tự viết | ky-thuat/hanh-vi-ma.js:63, ky-thuat/anh-sang.js:28, ky-thuat/suspense.js:83 | thu/ky-thuat-1-hanh-vi-ma.test.js, thu/ky-thuat-2.test.js, thu/ky-thuat-1-suspense.test.js · ĐẠT 2027-01-01: KT051, KT086, KT164 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT051, KT086, KT164 |
| AMN-08 | `amnesia/src/game/LuxEnemy.cpp` | 1376-1480 | Kẻ săn phải thấy nhiều lần liên tiếp mới xác nhận, có ngưỡng vào và ngưỡng ra khác nhau | tự viết | ky-thuat/hanh-vi-ma.js:57, ky-thuat/hanh-vi-ma.js:91 | thu/ky-thuat-1-hanh-vi-ma.test.js · ĐẠT 2027-01-01: KT050, KT056 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT050, KT056 |
| AMN-09 | `amnesia/src/game/LuxEnemy.cpp` | 1501-1700 | Nhớ chỗ thấy lần cuối, tới đó tìm; viền người hiện nhẹ trong tối | tự viết | ky-thuat/hanh-vi-ma.js:80, ky-thuat/hanh-vi-ma.js:85 | thu/ky-thuat-1-hanh-vi-ma.test.js · ĐẠT 2027-01-01: KT054, KT055 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT054, KT055 |
| AMN-10 | `amnesia/src/game/LuxEnemy.cpp` | 2145-2205 | Thực thể biết khi nào nó bị nhìn | tự viết | ky-thuat/chuyen-dong-la.js:86 | thu/ky-thuat-1-chuyen-dong-la.test.js · ĐẠT 2027-01-01: KT075 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT075 |
| AMN-11 | `amnesia/src/game/LuxMusicHandler.cpp` | 246-325 | Nhạc nguy hiểm vào và ra ở hai ngưỡng khác nhau để không bật tắt liên tục | tự viết | dự kiến: ky-thuat/am-thanh.js | — | CHUA-TICH-HOP | — |
| AMN-12 | `amnesia/src/game/` | — | Khái niệm âm thanh theo không gian và vật cản (mục 3A.6 của bản lệnh V2): tiếng gõ đổi theo khoảng cách và độ mở cửa | tự viết | am-thanh/vat_can.py, dong-co/bien-dich.js:91 | US01 (C1, 3,55 s và 15,5 s) · thu/am_thanh.py, thu/xuat.test.js, thu/nguon.test.js · ĐẠT 2027-01-01: mở cửa thì dải cao to hơn trên 12 dB, đứng xa 8 m nhỏ hơn 3 m trên 4 dB; cửa đóng ở 3,55 s có can = 1 | DA-TICH-HOP | — |

## Bốn nguồn của bản lệnh V2

### sorryimbusybro/create-rule-horror-video

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| CRH-01 | `scripts/scene/src/builders.js` | 21-29 | Đèn có nguồn trong phòng, bóng giới hạn gần và xa theo cỡ phòng | tự viết | dự kiến: hinh/san-khau.js | — | CHUA-TICH-HOP | — |
| CRH-02 | `scripts/scene/src/builders.js` | 92-107 | Ánh cửa sổ: tầm bóng mặc định quá dài làm mất độ chính xác, phải thu còn cỡ phòng | tự viết | dự kiến: canh/BC11 (Nhật) | — | CHUA-TICH-HOP | — |
| CRH-03 | `scripts/scene/src/builders.js` | 155-215 | hallway: 2,35 × 11 × 2,65 m, hai cửa hông lệch nhau, cửa cuối hé, gờ chân tường, nhiều bóng đèn cho khỏi đen đầu gần | tự viết | canh/BC01.js | KD00, US01 · thu/boi-canh-my.test.js · ĐẠT 2027-01-01: góc rộng thấy trọn hai cửa, người 1,66 m đúng tỷ lệ cạnh cửa | DA-TICH-HOP | — |
| CRH-04 | `scripts/scene/src/builders.js` | 440-477 | basement: 4,6 × 5,2 × 2,3 m, ống, cầu thang, thùng, một bóng đèn; trả về giới hạn phòng và điểm đặt máy | tự viết | canh/BC02.js | thu/boi-canh-my.test.js · ĐẠT 2027-01-01: đủ trường, điểm diễn không kẹt, máy gợi ý không ở trong tường | DA-NHAP | — |
| CRH-05 | `scripts/scene/src/util.js` | 69-130 | Tường đục lỗ bằng Shape có lỗ rồi đùn dày, phòng khai báo ô cửa theo từng mặt | chuyển thể | dự kiến: hinh/vat-lieu.js | — | CHUA-TICH-HOP | — |
| CRH-06 | `scripts/scene/src/util.js` | 19-36 | Kho vật liệu nhớ theo màu, không có lối dọn | bỏ | — | — | CHUA-TICH-HOP | — |
| CRH-07 | `scripts/scene/src/util.js` | 128-233 | Khung cửa, luồng sáng, bụi bay theo seed | tự viết | dự kiến: ky-thuat/ky-xao.js | — | CHUA-TICH-HOP | — |
| CRH-08 | `scripts/scene/src/runtime.js` | 92 | Chọn bối cảnh theo mã; mã sai tự rơi về hallway (dòng 92) | bỏ | — | — | CHUA-TICH-HOP | — |
| CRH-09 | `scripts/scene/src/runtime.js` | 106-176 | Đặt máy từ chiều cao chủ thể và tỉ lệ khung, kẹp máy trong phòng rồi mở ống kính để giữ cỡ | tự viết | dong-co/may-quay.js:156 | Các góc dùng kiểu MQ · thu/may-quay.test.js · ĐẠT 2027-01-01: máy không ở trong tường, giữ chủ thể | DA-TICH-HOP | — |
| CRH-10 | `scripts/scene/src/fx.js` | 52-89 | Bụi là hàm của thời gian; hạt phim dùng Math.random | bỏ | — | — | CHUA-TICH-HOP | — |
| CRH-11 | `scripts/scene/src/figure.js` | 264-272 | Người ghép viên nhộng; updateFigure cộng dồn góc đầu và độ cao thân mỗi lần gọi | bỏ | — | — | CHUA-TICH-HOP | — |
| CRH-12 | `scripts/scene/driver.mjs` | 195-338 | Mở trình duyệt qua cổng gỡ lỗi, quay từng cú, ghi luồng H.264; tắt cả cây tiến trình bằng taskkill | bỏ | — | — | CHUA-TICH-HOP | — |
| CRH-13 | `scripts/visual_ops.py` | 213-235 | Mã băm của một cú từ cảnh, chữ, độ dài, cỡ khung, để khỏi quay lại | bỏ | — | — | CHUA-TICH-HOP | — |
| CRH-14 | `scripts/audio_ops.py` | 80-330 | Ngưỡng lặng thích nghi, rút bớt chỗ nghỉ của giọng, nén nhẹ, tiếng phòng che chỗ cắt | tự viết | dự kiến: am-thanh/tron.py | — | CHUA-TICH-HOP | — |
| CRH-15 | `scripts/video_pipeline.py` | 1245-1307 | Hạ nền theo giọng, chuẩn độ to, chừa thêm 0,5 dB vì AAC làm đỉnh vọt lên | tự viết | am-thanh/tron.py:44 | KD00, US01, JP01 · thu/am_thanh.py · ĐẠT 2027-01-01: JP01 sau khi nén AAC còn −14,1 LUFS, đỉnh thật −1,9 dBTP | DA-TICH-HOP | — |
| CRH-16 | `references/story-engine.md` | 1-155 | Vật quen, lệch nhỏ, việc gấp, mục đích giấu; mỗi luật có nhân quả; mỗi bậc chỉ đổi một biến | tự viết | dự kiến: ky-thuat/dao-dien.js | — | CHUA-TICH-HOP | — |
| CRH-17 | `references/format-dna.md` | 1-107 | Phân tích công thức của một kênh có thật | bỏ | — | — | CHUA-TICH-HOP | — |
| CRH-18 | `assets/sfx/licenses.txt` | 1-60 | Bảng nguồn tiếng | bỏ | — | — | CHUA-TICH-HOP | — |
| CRH-19 | `scripts/scene/vendor/three.module.min.js` | 1-6 | three.js r160 đóng gói sẵn | bỏ | — | — | CHUA-TICH-HOP | — |

### vermarishi-lab/claude-3d-horror-shorts

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| CHS-01 | `skills/horror-shorts/template/tools/check_shots.mjs` | 1-84 | Bốn phép thử: dựng cú xuôi rồi ngược và so điểm ảnh; tay lọt trong áo; ngón xuyên bát; mặt lưới lộn trong ra ngoài bằng thể tích có dấu | tự viết | qa/dao-khung.mjs:12 | KD00 (khung 0, 48, 96, 144, 192, 240, 287) · thu/qa-luat.test.js · ĐẠT 2027-01-01: bảy khung và chỗ nối hai luồng giống hệt từng điểm ảnh | DA-NHAP | — |
| CHS-02 | `skills/horror-shorts/template/src/main.js` | 42-61 | Đầu mỗi khung trả đèn về đúng vị trí và màu lúc dựng, gọi reset(t) của bối cảnh, rồi mới tính cú | tự viết | hinh/phim.js:26 | KD00, US01, JP01 · thu/qa-luat.test.js · ĐẠT 2027-01-01: dựng xuôi, ngược, riêng lẻ ra cùng hình | DA-TICH-HOP | — |
| CHS-03 | `skills/horror-shorts/template/src/human.js` | 9-21 | Thiếu nhân vật thì báo lỗi rõ thay vì thay bằng người khác | tự viết | qa/truoc.mjs:42, dong-co/bien-dich.js:18 | US01, JP01, KD00 (soát trước khi dựng) · thu/qa.test.js, thu/boi-canh-my.test.js · ĐẠT 2027-01-01: mã người, bối cảnh, đạo cụ, động tác sai đều báo lỗi, không tự thay | DA-TICH-HOP | — |
| CHS-04 | `skills/horror-shorts/template/src/human.js` | 25-40 | Biến dạng mặt trên CPU có nhớ theo khóa; bản đồ bán kính đầu để khăn, tóc không lọt | tự viết | dự kiến: hinh/nguoi/nguoi.js | — | CHUA-TICH-HOP | — |
| CHS-05 | `skills/horror-shorts/template/src/anim.js` | 13-75 | Khóa giá trị theo thời gian, rung bằng sin, tay hai đốt có cực khuỷu | bỏ | — | — | CHUA-TICH-HOP | — |
| CHS-06 | `skills/horror-shorts/template/src/cast.js` | 1-60 | Giao diện diễn: nắm thanh tròn, véo, chạm đầu ngón; đầu người sống giữ trong khoảng 0,4 radian | tự viết | dự kiến: hinh/nguoi/ (bàn tay) | — | CHUA-TICH-HOP | — |
| CHS-07 | `skills/horror-shorts/template/src/sets.js` | 10-218 | Mỗi bối cảnh trả scene, lights, props, tick, reset, mood | tự viết | dự kiến: canh/ | — | CHUA-TICH-HOP | — |
| CHS-08 | `skills/horror-shorts/template/tools/mix.py` | 1-125 | Tiếng neo vào cú hoặc chữ, căn khoảnh khắc to nhất của tiếng vào sự kiện, báo tiếng thiếu, cảnh báo khi hiệu ứng lấn giọng | tự viết | dự kiến: am-thanh/tron.py | — | CHUA-TICH-HOP | — |
| CHS-09 | `skills/horror-shorts/template/tools/check_script.py` | 1-44 | Soát kịch bản trước khi đọc giọng và bảng gieo trước, gặt sau theo mã câu | tự viết | dự kiến: qa/truoc.mjs | — | CHUA-TICH-HOP | — |
| CHS-10 | `skills/horror-shorts/template/render.mjs` | 1-44 | Máy chủ chỉ nghe trong máy, kiểm đường dẫn, đẩy ảnh vào FFmpeg, ghi nhãn màu bt709 | bỏ | — | — | CHUA-TICH-HOP | — |
| CHS-11 | `skills/horror-shorts/template/assets/cast/` | — | Nhân vật thành phẩm | bỏ | — | — | CHUA-TICH-HOP | — |
| CHS-12 | `THIRD_PARTY_NOTICES.md` | 1-40 | Bảng nguồn phụ: mã của Artem Novitckii, MakeHuman, font, giọng | tự viết | dự kiến: NGUON.md | — | CHUA-TICH-HOP | — |

### Emp021/pov-horror-shorts

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| EMP-01 | `templates/src/pov/autogrip.ts` | 19-146 | Ngón khép từng bậc 1,25 độ tới khi khoảng cách có dấu tới vật chạm ngưỡng; đốt chạm thì dừng nó và các đốt trước, đốt sau khép tiếp; lòng bàn tay trượt vào trước, ngón cái tìm chỗ đối diện | chuyển thể | hinh/nguoi/ngon.js:11, hinh/nguoi/nguoi.js:33 | KD00 (S01, 6,7–9,3 s nắm núm; cả phim cầm đèn), US01 (8,4 s, 19,85 s) · thu/nguoi.test.js, thu/chuyen-dong.test.js · ĐẠT 2027-01-01: ngón khép trong tầm khớp, đủ ngón chạm; đỉnh lưới tay không xuyên đèn pin và núm quá 3 mm | DA-TICH-HOP | — |
| EMP-02 | `templates/plan/grip_test.mjs` | 5-14 | Thử mọi vật, hai tay, 17 mức khép: không lún quá 0,5 mm, khép hết thì hở dưới 3 mm | tự viết | thu/nguoi.test.js:25 | KD00, US01 (bài thử) · thu/nguoi.test.js · ĐẠT 2027-01-01 với ngưỡng 3 mm trên đỉnh lưới, rộng hơn mức 0,5 mm của nguồn | DA-NHAP | — |
| EMP-03 | `templates/plan/hands_check.mjs` | 8-28 | Quét 60 lần mỗi giây cả phim, đo đỉnh lưới tay so với vật cản, báo giờ và điểm xấu nhất | tự viết | qa/chuyen-dong.mjs:7 | KD00, TX01 (bài thử), US01 (đèn cắt tay) · thu/chuyen-dong.test.js · ĐẠT 2027-01-01: đạt mọi ngưỡng; gài trượt chân, tuột tay, nhảy khớp, đèn cắt tay đều bị bắt | DA-NHAP | — |
| EMP-04 | `templates/src/pov/flashlight.tsx` | 6-16 | Đèn chiếu dọc cán, tâm sáng lùi sau đầu đèn để vệt gần không quá nhỏ | tự viết | do-vat/den-pin.js:9 | KD00, US01 · thu/qa-luat.test.js · Bài thử chỉ chứng minh đèn dựng tất định. Độ rộng vệt sáng mới xem bằng mắt trên tờ khung KD00 | DA-TICH-HOP | — |
| EMP-05 | `templates/src/pov/hands.ts` | 21-176 | Dựng ngón, đệm thịt, móng bằng mã; các kiểu nắm điện thoại, tay gạt, thanh tròn, chốt, bấm nút | tự viết | dự kiến: hinh/nguoi/ (bàn tay) | — | CHUA-TICH-HOP | — |
| EMP-06 | `templates/src/engine/core/aim.ts` | 4-8 | Độ hạ điểm nhìn để chủ thể nằm đúng phần cao của khung: tan((0,5 − tỉ lệ) × góc mở) × khoảng cách | tự viết | dong-co/may-quay.js:37 | Các góc dùng kiểu MQ; ba phim hiện đặt máy bằng khóa hoặc góc của bối cảnh · thu/may-quay.test.js · ĐẠT 2027-01-01: điểm ngắm rơi đúng chỗ trên khung, kể cả khi máy nghiêng | DA-TICH-HOP | — |
| EMP-07 | `templates/src/engine/core/contact.ts` | 1-99 | Giữ điểm chạm gắn vào vật, tách êm khi nhả | tự viết | dong-co/dien-xuat.js:214 | KD00 (6,7–9,3 s), US01, JP01 · thu/chuyen-dong.test.js, thu/qa-luat.test.js · ĐẠT 2027-01-01: tay giữ núm lệch không quá 2 cm kể cả lúc cửa xoay; tay tuột bị bắt | DA-TICH-HOP | KT026 |
| EMP-08 | `templates/src/engine/core/keepApart.ts` | 1-149 | Đẩy hai thân hoặc thân và đồ vật rời nhau êm qua thời gian | tự viết | qa/truoc.mjs:89 | US01, JP01, KD00 (soát trước khi dựng) · thu/qa.test.js · ĐẠT 2027-01-01 cho phần phát hiện người lún vào tường, đồ vật | DA-TICH-HOP | KT237 |
| EMP-09 | `templates/src/library/stage.tsx` | 44-53 | Sáu cách lộ mặt: nhìn rồi cười, lao tới, tối rồi gần hơn, ló ra, trồi lên, biến mất; mỗi cách là một hàm theo giây | tự viết | ky-thuat/hanh-vi-ma.js:20, ky-thuat/jumpscare.js:54 | thu/ky-thuat-1-hanh-vi-ma.test.js, thu/ky-thuat-2.test.js · ĐẠT 2027-01-01: KT044, KT143 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT044, KT143 |
| EMP-10 | `templates/src/pov/life.ts` | 12-18 | Thân luôn sống: thở, chao, mắt nhảy, ba nhịp không cùng chu kỳ | tự viết | ky-thuat/dien-xuat.js:69 | KT030: US01 (C1, 24 s) · thu/ky-thuat-1-dien-xuat.test.js · ĐẠT 2027-01-01: KT030 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-TICH-HOP | KT030, KT039, KT072, KT195, KT196 |
| EMP-11 | `templates/src/pov/fp.tsx` | 15-45 | Cái nhìn theo đích bằng lò xo, vượt nhẹ rồi về | tự viết | ky-thuat/chuyen-dong-la.js:32 | thu/ky-thuat-1-chuyen-dong-la.test.js · ĐẠT 2027-01-01: KT065 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT065 |
| EMP-12 | `templates/plan/space.py` | 16-84 | Hướng, khoảng cách và lớp phòng của mỗi tiếng trên tai nghe | chuyển thể | ky-thuat/am-thanh.js:28, ky-thuat/am-thanh.js:58 | thu/ky-thuat-2.test.js · ĐẠT 2027-01-01: KT172, KT182 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT172, KT182 |
| EMP-13 | `templates/plan/heard.py` | 19-40 | Kiểm tiếng quan trọng có thật sự nghe được trên nền tại lúc đó | chuyển thể | ky-thuat/qa.js:51 | thu/ky-thuat-2.test.js · ĐẠT 2027-01-01: KT238 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT238 |
| EMP-14 | `templates/plan/tension.py` | 30-58 | Đường căng thẳng từ các số đo, tìm đoạn phẳng | chuyển thể | ky-thuat/suspense.js:115 | thu/ky-thuat-1-suspense.test.js · ĐẠT 2027-01-01: KT170 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT170 |
| EMP-15 | `templates/plan/flicker.py` | 35-55 | Đếm đổi sáng trong một giây trên video đã dựng | tự viết | qa/sau.py:30 | Mọi MP4 đã dựng · thu/qa_sau.py · ĐẠT 2027-01-01: chớp dồn dập bị bắt, một lần sáng lên không bị báo oan | DA-TICH-HOP | KT234 |
| EMP-16 | `references/first-person.md` | 4-51 | Tay bám đạo cụ, phản ứng khi nghe, đèn và mắt lệch nhịp, không lắc vô cớ | tự viết | ky-thuat/dien-xuat.js:39, ky-thuat/dien-xuat.js:132, ky-thuat/chuyen-dong-la.js:53, ky-thuat/anh-sang.js:22, ky-thuat/may-quay.js:64 | thu/ky-thuat-1-dien-xuat.test.js, thu/ky-thuat-1-chuyen-dong-la.test.js, thu/ky-thuat-2.test.js · ĐẠT 2027-01-01: KT025, KT041, KT069, KT084, KT129 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT025, KT041, KT069, KT084, KT129 |
| EMP-17 | `references/sound.md` | 21-76 | Khoảng cách kể bằng tiếng; tiếng nhà bình thường là nền cho tiếng lạ; im lặng trước biến cố | tự viết | ky-thuat/jumpscare.js:45 | KT140: US01 (C1, 25,8 s) · thu/ky-thuat-2.test.js · ĐẠT 2027-01-01: KT140 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-TICH-HOP | KT074, KT112, KT140, KT148, KT153, KT159, KT169, KT173, KT177, KT184, KT185 |
| EMP-18 | `references/look.md` | 3-41 | Vùng tối có lớp, thực thể đứng yên trong nền đủ lâu mới được nhận ra | tự viết | ky-thuat/dien-xuat.js:103, ky-thuat/hanh-vi-ma.js:14, ky-thuat/hanh-vi-ma.js:46, ky-thuat/hanh-vi-ma.js:52, ky-thuat/anh-sang.js:25, ky-thuat/bong-do.js:38, ky-thuat/jumpscare.js:51, ky-thuat/suspense.js:18, ky-thuat/ky-xao.js:20, ky-thuat/qa.js:42 | thu/ky-thuat-1-dien-xuat.test.js, thu/ky-thuat-1-hanh-vi-ma.test.js, thu/ky-thuat-2.test.js, thu/ky-thuat-1-suspense.test.js · ĐẠT 2027-01-01: KT036, KT043, KT048, KT049, KT085, KT106, KT142, KT152, KT207, KT235 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT036, KT043, KT048, KT049, KT085, KT106, KT142, KT152, KT207, KT235 |
| EMP-19 | `references/story.md` | 13-96 | Nhân vật có việc đang làm; kết bằng hình ảnh để lại câu hỏi | tự viết | ky-thuat/dao-dien.js:49, ky-thuat/tam-ly.js:16, ky-thuat/tam-ly.js:21, ky-thuat/tam-ly.js:99 | thu/ky-thuat-1-dao-dien.test.js, thu/ky-thuat-1-tam-ly.test.js · ĐẠT 2027-01-01: KT006, KT191, KT192, KT206 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT006, KT191, KT192, KT206 |

### moh4696/open-3d-skills

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| O3D-01 | `skills/frame-capture/scripts/compare.py` | 33-120 | Hai video cùng cỡ, cùng fps, ghép cạnh nhau hoặc chồng dọc; clip ngắn giữ khung cuối; nhãn vẽ bằng Pillow nên không cần FFmpeg có drawtext | tự viết | cong-cu/so-sanh.py:20 | KD00 (góc 3/4 cạnh góc ngang) · thu/so_sanh.py · ĐẠT 2027-01-01: đủ khung, chỉ đúng khung lệch nhất, kéo hai bản về cùng mốc | DA-NHAP | — |
| O3D-02 | `skills/frame-capture/scripts/record.py` | 41-166 | Đồng hồ ảo thay giờ thật trong trang, tua từng khung, chụp lại khi ảnh trùng | tự viết | dự kiến: cong-cu/quay.mjs | — | CHUA-TICH-HOP | — |
| O3D-03 | `skills/frame-capture/scripts/record.py` | 169-228 | Tìm Chromium trong kho máy, ghi nhãn màu bt709 | tự viết | dự kiến: cong-cu/quay.mjs | — | CHUA-TICH-HOP | — |
| O3D-04 | `skills/motion-assets/scripts/loop_check.py` | 1-99 | Chấm chỗ nối vòng lặp: lệch trung bình dưới 3 không thấy, trên 8 là giật; phát hiện đuôi chậm dần | chuyển thể | dự kiến: qa/sau.py | — | CHUA-TICH-HOP | — |
| O3D-05 | `skills/threejs-scene/references/lighting.md` | 23-41 | Phơi sáng theo cảnh chứ không tăng đèn; ánh nền phải có màu; ẩn đèn cường độ 0 vì vẫn tốn lượt vẽ bóng | tự viết | dự kiến: hinh/san-khau.js | — | CHUA-TICH-HOP | — |
| O3D-06 | `skills/threejs-scene/references/performance.md` | 19-28 | Gộp vật tĩnh, dùng bản sao hàng loạt, chỉ bật bóng cho vật cần; đèn điểm vẽ bóng sáu lần | tự viết | dự kiến: hinh/, canh/ | — | CHUA-TICH-HOP | — |
| O3D-07 | `skills/threejs-scene/assets/starter/kit.js` | 38-130 | Bộ gom bản sao theo tên, quét biên dạng dọc đường gấp có góc vát: phào, chân tường, ray cửa | chuyển thể | dự kiến: hinh/vat-lieu.js | — | CHUA-TICH-HOP | — |
| O3D-08 | `skills/render-reel/scripts/study_reference.py` | 1-184 | Đo nhịp cắt và màu của một video mẫu | bỏ | — | — | CHUA-TICH-HOP | — |
| O3D-09 | `skills/site-check/scripts/check.py` | 1-205 | Chụp và đo trang web ở nhiều góc | bỏ | — | — | CHUA-TICH-HOP | — |

## Kho cùng chủ

### thuexemayhanoi/hoathinh

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| WUX-01 | `modules/wuxia/hinh/nhan-vat/nhan-vat.js` | 1-87 | Bộ xương, IK hai đốt, thứ tự quay | chuyển thể | hinh/nguoi/xuong.js | KD00, US01 · thu/hoi-quy-xuong.test.js · ĐẠT ngày 2027-01-01: khớp lệch dưới 0,1 mm so với bản gốc trên chuỗi SH096 → SH048 → SH045 | DA-TICH-HOP | — |
| WUX-02 | `modules/wuxia/hinh/nhan-vat/mat.js` | 1-56 | Bảng nét mặt | chuyển thể | hinh/nguoi/net.js | KD00, US01 · Chưa có bài thử riêng | DA-GOI | — |
| WUX-03 | `modules/wuxia/thu-vien/the.js` | 1-25 | Bảng thế làm chữ cái cho động tác | chuyển thể | thu-vien/the.js | KD00, US01 · thu/qa.test.js — "mọi động tác trong thư viện: không nhảy hình, không trượt chân, không lỗi khớp" · ĐẠT ngày 2027-01-01 | DA-TICH-HOP | — |
| WUX-04 | `modules/wuxia/thu-vien/doc.js` | 1-11 | Bộ đọc thư viện động tác dạng dòng | chuyển thể | thu-vien/doc.js | KD00, US01 · thu/qa.test.js (như trên) · ĐẠT ngày 2027-01-01 | DA-TICH-HOP | — |
| WUX-05 | `modules/wuxia/thu-vien/sinh-hoat.txt` | 45-101 | Động tác đời thường: lùi sợ, co rúm, giật mình, gõ, nhặt, nấp nhìn, rón rén | chuyển thể | ky-thuat/dien-xuat.js:57, ky-thuat/dien-xuat.js:63, ky-thuat/dien-xuat.js:109 | thu/ky-thuat-1-dien-xuat.test.js · ĐẠT 2027-01-01: KT028, KT029, KT037 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT028, KT029, KT037 |
| WUX-06 | `modules/wuxia/dong-co/noi/ink.js` | 1-10 | Chạy kịch bản Ink bằng inkjs | chuyển thể | dong-co/noi/ink.js | KD00, US01 · Chưa có bài thử riêng cho bộ nối | DA-GOI | — |
| WUX-07 | `modules/wuxia/dong-co/cay-hanh-vi.js` | 1-4 | Cây hành vi | tự viết | dong-co/hanh-vi.js | US01 · Chưa có bài thử riêng | DA-GOI | — |
| WUX-08 | `modules/wuxia/dong-co/ky-uc.js` | 1-13 | Nhân vật nhớ điều đã thấy | tự viết | ky-thuat/hanh-vi-ma.js:109 | thu/ky-thuat-1-hanh-vi-ma.test.js · ĐẠT 2027-01-01: KT059 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT059 |
| WUX-09 | `modules/wuxia/cong-cu/quay.mjs` | 1-13 | Quay từng phân cảnh, đặt tên file theo mã băm để chạy lại không quay thừa | chuyển thể | cong-cu/quay.mjs | KD00, US01 · KD00 ra đủ 288 khung; chưa có bài thử tự động riêng | DA-GOI | — |
| WUX-10 | `phim/may/trinh-duyet.mjs` | 1-7 | Mở Chromium không giao diện, WebGL bằng CPU | chuyển thể | cong-cu/trinh-duyet.mjs | KD00, US01 · Chưa có bài thử riêng | DA-GOI | — |
| WUX-11 | `modules/wuxia/am-thanh/dinh.py` | 1-25 | Giữ đỉnh không bẻ sóng | chuyển thể | am-thanh/dinh.py | KD00 · KD00: −14,1 LUFS, đỉnh thật −1,9 dBTP, méo −78,3 dB | DA-GOI | — |
| WUX-12 | `phim/may/khau_hinh.py` | 1-63 | Bảng khẩu hình tiếng Việt | chuyển thể | am-thanh/khau.py | Chưa có bài thử riêng cho bảng tiếng Việt | DA-NHAP | — |

### thuexemayhanoi/youtube-phimtruong

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| MV6-01 | `motion_v6/check.py` | 280-406 | Đo người đứng hình dù nền đang động; trượt chân; đếm thời gian bất động | tự viết | qa/truoc.mjs:22, qa/sau.py:55 | US01, JP01, KD00 (soát trước khi dựng) · thu/qa.test.js, thu/qa_sau.py · ĐẠT 2027-01-01: người đứng yên trong nền chuyển động và trượt chân đều bị bắt, trên xương lẫn trên MP4 | DA-TICH-HOP | KT236 |
| MV6-02 | `motion_v6/living/gait.py` | — | Chuyển trọng tâm trước khi nhấc chân | tự viết | ky-thuat/dien-xuat.js:28 | KT023: US01, JP01 (C1) · thu/ky-thuat-1-dien-xuat.test.js · ĐẠT 2027-01-01: KT023 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-TICH-HOP | KT023 |
| MV6-03 | `motion_v6/living/play.py` | — | Chuyển động phụ đến sau chuyển động chính | tự viết | ky-thuat/dien-xuat.js:16, ky-thuat/chuyen-dong-la.js:20 | thu/ky-thuat-1-dien-xuat.test.js, thu/ky-thuat-1-chuyen-dong-la.test.js · ĐẠT 2027-01-01: KT021, KT063 đạt phép đo riêng trên phim mẫu, bỏ tác dụng thì trượt | DA-NHAP | KT021, KT063 |
| MV6-04 | `motion_v6/SOURCES.md` | — | Dữ liệu cử động và ảnh tham khảo | bỏ | — | — | CHUA-TICH-HOP | — |

### thuexemayhanoi/video-youtube

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| C3D-01 | `cine3d/engine/cams.js` | 1-52 | Các kiểu máy cơ bản | bỏ | — | — | CHUA-TICH-HOP | — |
| C3D-02 | `cine3d/engine/post.js` | — | Xóa phông nửa độ phân giải, bóng tiếp xúc; ghi nhận giảm 2,44 xuống 1,76 giây mỗi khung, SSIM 0,999 | tự viết | dự kiến: hinh/san-khau.js | — | CHUA-TICH-HOP | — |
| C3D-03 | `cine3d/tools/audio.py` | 24-145 | Tổng hợp tiếng và trộn | bỏ | — | — | CHUA-TICH-HOP | KT022 |
| C3D-04 | `studio/CATALOG.md` | — | Hướng dẫn diễn xuất và máy theo cảnh | tự viết | dự kiến: ky-thuat/dao-dien.js | — | CHUA-TICH-HOP | — |

## Kỹ thuật tự nghĩ, không có nguồn ngoài

KT014, KT015, KT019, KT020, KT024, KT033, KT038, KT046, KT047, KT053, KT057, KT058, KT060, KT062, KT064, KT066, KT067, KT068, KT070, KT071, KT073, KT076, KT077, KT078, KT079, KT080, KT090, KT097, KT102, KT104, KT105, KT107, KT109, KT110, KT111, KT113, KT145, KT162, KT181, KT183, KT188, KT190, KT200, KT201, KT205, KT208, KT209, KT212, KT215, KT218.
