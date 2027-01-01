# Nguồn tham khảo và giấy phép

Dữ liệu gốc: `du-lieu/nguon.json` (140 dòng, 13 repo, kiểm ngày 2027-01-01). Mọi repo nguồn chỉ được đọc. Cột "Dòng" là khoảng đã đọc ở đúng commit.

| Trạng thái | Nghĩa | Số dòng |
|---|---|---|
| DA-TICH-HOP | đã nhập, được gọi khi dựng phim và có bài thử đạt | 3 |
| DA-GOI | đã nhập và được gọi khi dựng, chưa có bài thử riêng | 6 |
| DA-NHAP | mã đã có trong kinhdi, chưa nghe hoặc xem kết quả trong phim | 2 |
| CHUA-TICH-HOP | mới đọc, chưa có mã trong kinhdi | 129 |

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
| AFS-01 | `skills/horror-design/references/genre-presets.md` | 11-28 | Bảng tương phản sáng tối 3:1 đến 10:1 và nhiệt độ màu theo loại phòng; vùng tối vẫn phải giữ thông tin | tự viết | dự kiến: qa/sau.py, ky-thuat/anh-sang.js | — | CHUA-TICH-HOP | KT081, KT082, KT088 |
| AFS-02 | `skills/horror-design/references/genre-presets.md` | 34-54 | Tiêu cự theo ý đồ; mối đe dọa dựng bằng vật che và khoảng thiếu thông tin; rủi ro của từng tiểu loại; nguồn tiếng có thật trong cảnh | tự viết | dự kiến: ky-thuat/may-quay.js, ky-thuat/bong-do.js | — | CHUA-TICH-HOP | KT001, KT101, KT233 |
| AFS-03 | `skills/horror-design/references/cinematic-image-direction.md` | 7-19 | Mỗi khung ghi rõ vùng nhìn chính, vùng giấu, thứ tự mắt đi; bóng là khối có biên chứ không phải màu đen đều | tự viết | dự kiến: qa/sau.py (vungNhin của JP01) | — | CHUA-TICH-HOP | KT100, KT108 |
| AFS-04 | `skills/horror-design/references/NEGATIVE-CASE-BOOK.md` | 5-16 | Danh sách kiểu dọa rỗng: lộ sớm, tiếng to thay diễn xuất, mọi góc đều tối | tự viết | dự kiến: tai-lieu/LUAT-KINH-DI.md, qa/truoc.mjs | — | CHUA-TICH-HOP | KT137 |
| AFS-05 | `skills/horror-design/references/COMMON-12-SECTION-PROTOCOL.md` | 28-57 | Mỗi cú ghi khán giả biết gì, nhân vật biết gì, trạng thái vào và ra | tự viết | dự kiến: dong-co/bien-dich.js (suKien), qa/truoc.mjs | — | CHUA-TICH-HOP | KT042, KT240 |
| AFS-06 | `skills/ai-storyboard-director/references/camera-motion-diagnostics.md` | 17-44 | Cách phân biệt đẩy máy với kéo ống kính, trượt ngang với lia, vòng quanh với nghiêng, bằng thị sai trước và sau | tự viết | dự kiến: qa/truoc.mjs: kiểm kiểu máy khai báo khớp chuyển động đo được | — | CHUA-TICH-HOP | — |
| AFS-07 | `skills/ai-storyboard-director/references/framing-and-axis.md` | 22-76 | Cỡ cảnh, chỗ trống trước mặt, trục 180 độ, cắt cùng cỡ dễ thành nhảy hình | tự viết | dự kiến: qa/truoc.mjs | — | CHUA-TICH-HOP | KT128 |
| AFS-08 | `experimental/whitebox-previs-executor/scripts/validate_compiled_previs.py` | 27-220 | Bộ soát: mã không trùng, khóa thời gian tăng dần, các cú phủ kín dòng thời gian không hở không chồng, hiệu ứng trỏ tới vai có thật, tiếp xúc có khung chạm và khoảng giữ | chuyển thể. Nên lấy phần phủ kín dòng thời gian (106-125) và tiếp xúc (199-204); giữ dòng ghi công Apache-2.0 trong file đích | dự kiến: qa/truoc.mjs | — | CHUA-TICH-HOP | — |
| AFS-09 | `skills/ai-storyboard-director/references/fcml-motion-index.md` | 1-20 | Bảng kê chuyển động máy theo nhóm | bỏ. THIRD_PARTY_NOTICES ghi dẫn xuất từ trang ngoài, chưa xác minh quyền phân phối. Giấy phép: KHÔNG RÕ. | — | — | CHUA-TICH-HOP | — |
| AFS-10 | `skills/ai-storyboard-director/assets/fcml-motion-library.json` | 1-5 | Dữ liệu đi kèm bảng trên | bỏ. Như trên. Giấy phép: KHÔNG RÕ. | — | — | CHUA-TICH-HOP | — |

### wuwangzhang1216/DirectorSKILL

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| DIR-01 | `references/genre-playbooks.md` | 38-51 | Cẩm nang kinh dị: đẩy máy rất chậm, độ dài cú hai chế độ, tiếng phòng tắt trước khi lộ, kết bằng khoảng rộng, lỗi hay gặp | tự viết | dự kiến: tai-lieu/LUAT-KINH-DI.md, ky-thuat/may-quay.js, ky-thuat/dung-phim.js | — | CHUA-TICH-HOP | KT002, KT013, KT099, KT115, KT121, KT127, KT163, KT179, KT219, KT227 |
| DIR-02 | `references/genre-playbooks.md` | 53-66 | Tâm lý ly kỳ: khung bị chia, thông tin lệch giữa người xem và nhân vật | tự viết | dự kiến: ky-thuat/suspense.js | — | CHUA-TICH-HOP | KT168 |
| DIR-03 | `references/blocking-and-staging.md` | 17-54 | Khoảng cách giữa hai người là nghĩa; ai đứng cao, ai chắn lối thì giữ quyền | tự viết | dự kiến: ky-thuat/dao-dien.js, ky-thuat/tam-ly.js | — | CHUA-TICH-HOP | KT007, KT008, KT016, KT017, KT193, KT198, KT204 |
| DIR-04 | `references/blocking-and-staging.md` | 71-264 | Mẫu dàn người: lộ qua lớp sâu, chờ ở khung rỗng 1,5 đến 4 giây, người vào từ hậu cảnh | tự viết | dự kiến: ky-thuat/may-quay.js, ky-thuat/jumpscare.js | — | CHUA-TICH-HOP | KT027, KT035, KT061, KT114, KT123, KT133, KT141, KT144, KT146, KT160, KT166 |
| DIR-05 | `references/blocking-and-staging.md` | 266-274 | Hướng mắt dẫn người xem tới thứ chưa lộ | tự viết | dự kiến: ky-thuat/dien-xuat.js | — | CHUA-TICH-HOP | KT032, KT052, KT199 |
| DIR-06 | `references/sound-and-dialogue.md` | 7-54 | Tiếng ngoài khung báo trước hình; tiếng sau cửa mất dải cao và nhỏ đi | tự viết. Phần tiếng qua cửa đã có am-thanh/vat_can.py, tự tính từ vật lý phòng | dự kiến: ky-thuat/am-thanh.js | — | CHUA-TICH-HOP | KT011, KT012, KT151, KT171, KT180, KT187, KT189 |
| DIR-07 | `references/sound-and-dialogue.md` | 70-116 | Khoảng lặng có lý do, tiếng cắt trước hoặc kéo sau cú cắt | tự viết | dự kiến: ky-thuat/am-thanh.js, ky-thuat/dung-phim.js | — | CHUA-TICH-HOP | KT003, KT149, KT174, KT175, KT178, KT186, KT229 |
| DIR-08 | `references/lighting-and-color.md` | 37-132 | Đèn có nguồn trong cảnh, tỉ lệ chính phụ, đổi sáng theo trạng thái truyện | tự viết | dự kiến: ky-thuat/anh-sang.js | — | CHUA-TICH-HOP | KT083, KT087, KT092, KT094, KT095, KT096, KT098, KT103, KT150 |
| DIR-09 | `references/cinematic-language.md` | 70-119 | Ống kính và chuyển động máy đều phải có ý: thấp, cao, nghiêng, đẩy, trượt, đứng yên | tự viết | dự kiến: ky-thuat/may-quay.js | — | CHUA-TICH-HOP | KT118, KT119, KT120, KT126, KT131, KT132, KT167, KT214 |
| DIR-10 | `references/cinematic-language.md` | 245-330 | Thông tin được giấu rồi trả theo thứ tự cú; nối hai cú bằng hình, hướng hoặc tiếng | tự viết | dự kiến: ky-thuat/suspense.js, ky-thuat/dung-phim.js | — | CHUA-TICH-HOP | KT156, KT228 |
| DIR-11 | `references/editing-and-assembly.md` | 7-77 | Lý do của mỗi cú cắt; giữ cú sau phản ứng; độ dài cú theo căng thẳng | tự viết | dự kiến: ky-thuat/dung-phim.js | — | CHUA-TICH-HOP | KT091, KT134, KT147, KT194, KT202, KT224, KT225 |
| DIR-12 | `references/editing-and-assembly.md` | 164-215 | Nhịp dựng theo thể loại, cắt theo động tác, nối tiếng | tự viết | dự kiến: ky-thuat/dung-phim.js | — | CHUA-TICH-HOP | KT139, KT154, KT158, KT161, KT220, KT222, KT223, KT230, KT231, KT232 |
| DIR-13 | `references/failure-modes.md` | 216-346 | Bảng lỗi F1 đến F7 kèm cách sửa: mất hướng, mặt bị che, máy đi không lý do | tự viết | dự kiến: qa/truoc.mjs | — | CHUA-TICH-HOP | KT239 |
| DIR-14 | `references/director_styles/44_ari_aster.md` | 1-40 | Nguyên lý chung: máy cân, mối đe dọa nằm trong khung mà không ai chỉ ra | tự viết. Không dùng tên, không nhái cảnh phim nào | dự kiến: ky-thuat/may-quay.js | — | CHUA-TICH-HOP | KT005, KT089, KT157, KT221 |

### LearnPrompt/awesome-seedance

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| SEE-01 | `agents/skills/seedance-horror-suspense/SKILL.md` | 8-45 | Chia nhịp theo giây: dấu hiệu đầu, chờ, phản ứng, lộ diện, dư âm; mỗi nhịp có một thay đổi nhìn thấy được | tự viết | dự kiến: ky-thuat/suspense.js, qa/truoc.mjs (suKien) | — | CHUA-TICH-HOP | KT009, KT010, KT018, KT138, KT165 |
| SEE-02 | `agents/skills/seedance-horror-suspense/references/cases.md` | 16-66 | Cấu trúc thời gian của các ca mẫu | tự viết. Chỉ học cấu trúc; câu chữ thuộc người viết ca, không chép | dự kiến: ky-thuat/suspense.js | — | CHUA-TICH-HOP | — |
| SEE-03 | `agents/skills/seedance-retro-dv-home-video/SKILL.md` | 34-45 | Hình máy quay gia đình cũ: giờ trên khung, lệch màu, rung có nguyên nhân | tự viết | dự kiến: ky-thuat/ky-xao.js | — | CHUA-TICH-HOP | KT213, KT216 |
| SEE-04 | `agents/skills/seedance-storyboard-grid-to-video/SKILL.md` | 34-45 | Từ bảng hình sang cú quay: giữ vật mốc và hướng màn hình qua các ô | tự viết | dự kiến: qa/truoc.mjs | — | CHUA-TICH-HOP | — |
| SEE-05 | `agents/skills/seedance-production-workflow/SKILL.md` | 20-32 | Sửa một đầu vào rồi thử lại, không đổi nhiều thứ cùng lúc | tự viết | dự kiến: tai-lieu/LUAT-KINH-DI.md | — | CHUA-TICH-HOP | — |
| SEE-06 | `agents/skills/seedance-production-workflow/scripts/validate_plan.py` | 25-87 | Bộ soát kế hoạch: các cú nối khít (sai số 1e-6), trạng thái ra của cú trước bằng trạng thái vào của cú sau, tham chiếu không dùng tới bị báo | chuyển thể. Đáng lấy nhất trong repo này; giữ dòng ghi công MIT | dự kiến: qa/truoc.mjs | — | CHUA-TICH-HOP | — |
| SEE-07 | `agents/skills/seedance-production-workflow/references/qa-rubric.md` | 1-15 | Thang chấm 0, 1, 2 từng mục, sửa đúng mục thấp nhất | tự viết. kinhdi đã có phiếu xem–nghe thang 10 trong cong-cu/xuat.mjs, chỉ nên bổ sung căn cứ cho từng mức | dự kiến: phim/<MÃ>/danh-gia.json | — | CHUA-TICH-HOP | — |

### jnMetaCode/ai-shortfilm-prompts

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| JNM-01 | `templates/found-footage-horror.md` | 38-64 | Máy giám sát: góc cao cố định, khung hình tự diễn, giờ trên khung, nhiễu theo sự kiện | tự viết. MQ18 đã có góc máy; phần hậu kỳ giờ và nhiễu chưa có | dự kiến: ky-thuat/ky-xao.js, góc CCTV phụ của US01 | — | CHUA-TICH-HOP | KT124, KT211, KT217 |
| JNM-02 | `templates/found-footage-horror.md` | 66-111 | Lộ trình nhận ra: người xem thấy trước, nhân vật thấy sau; lỗi hay gặp của thể loại | tự viết | dự kiến: ky-thuat/dao-dien.js, ky-thuat/ky-xao.js | — | CHUA-TICH-HOP | KT004, KT210 |
| JNM-03 | `templates/genre-camera-sop.md` | 45-65 | Quy trình máy cho phim kinh dị: thấp, tĩnh, chừa chỗ trống | tự viết | dự kiến: ky-thuat/may-quay.js | — | CHUA-TICH-HOP | KT034, KT116, KT117, KT135, KT136 |
| JNM-04 | `templates/genre-camera-sop.md` | 120-140 | Quy trình máy cho phim hồi hộp: theo sau, che rồi lộ | tự viết | dự kiến: ky-thuat/may-quay.js | — | CHUA-TICH-HOP | KT125 |
| JNM-05 | `templates/camera-move-library.md` | 37-126 | Mô tả từng chuyển động máy kèm lúc nên dùng và dễ sai ở đâu | tự viết | dự kiến: ky-thuat/may-quay.js | — | CHUA-TICH-HOP | KT122, KT130, KT226 |
| JNM-06 | `scripts/render_cut.py` | 107-207 | Ghép cú đúng từng khung: đồng hồ cộng dồn theo số khung, cắt tiếng theo mẫu, đếm lại khung sau khi ghép, xuất SRT | chuyển thể. kinhdi đã ghép theo số khung (KD00 đo lại đủ 288 khung); chỉ cần lấy phép đếm lại sau ghép nếu phần QA còn thiếu | dự kiến: kinhdi.mjs, cong-cu/xuat.mjs | — | CHUA-TICH-HOP | — |
| JNM-07 | `templates/atmosphere-prefabs.md` | 3-6 | Khối không khí dựng sẵn | bỏ. File tự ghi soạn từ tư liệu Mx-Shell, mâu thuẫn với NOTICE. Giấy phép: KHÔNG RÕ. | — | — | CHUA-TICH-HOP | — |
| JNM-08 | `prompts/` | — | Lời nhắc có nhãn mx-shell | bỏ. NOTICE [B]: giữ mọi quyền. Giấy phép: Mọi quyền được giữ (Mx-Shell). | — | — | CHUA-TICH-HOP | — |

### zhuyansen/awesome-claude-video-skills

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| ZHU-01 | `README.md` | 918 | Danh mục trỏ tới Emp021/pov-horror-shorts, nguồn hợp nhất với phim kinh dị 3D | tự viết. Đã mở repo gốc, xem các dòng của Emp021 bên dưới. Danh mục chỉ có giá trị chỉ đường | dự kiến: xem nhóm Emp021 | — | CHUA-TICH-HOP | — |
| ZHU-02 | `README.md` | 65-75 | Tiêu chí nhận repo và chấm bằng máy đọc README, không đọc mã | bỏ. Nhãn SAFE không phải kết quả soát mã hay giấy phép; không dựa vào đó để cài | — | — | CHUA-TICH-HOP | — |
| ZHU-03 | `README.md` | 75-83 | Thử 16 skill cùng một đề, chỉ kiểm phát được, đúng dài, đọc được chữ, có chuyển động | bỏ. Phép thử không đo diễn xuất hay nỗi sợ; qa/sau.py của kinhdi đã kiểm sâu hơn | — | — | CHUA-TICH-HOP | — |
| ZHU-04 | `README.md` | 149 | Moessif/code-video-showcase: Three.js dựng từng khung, nhạc numpy, ghép FFmpeg | bỏ. Trùng luồng đã có; chưa mở repo gốc nên không nhận gì. Giấy phép: MIT theo data/skills.json, chưa đọc LICENSE gốc. | — | — | CHUA-TICH-HOP | — |
| ZHU-05 | `README.md` | 154 | squall01337/mixamo-llm-mocap: lấy chuyển động từ video sang khung Mixamo bằng GVHMR | bỏ. Cần card đồ họa, khung Mixamo khác hệ, giấy phép không xác định; trái yêu cầu giữ rig wuxia. Giấy phép: KHÔNG RÕ (NOASSERTION trong data/skills.json). | — | — | CHUA-TICH-HOP | — |
| ZHU-06 | `README.md` | 169 | matinsizen/ai-3d-animator-skill: 5 mẫu người có khung, 14 kiểu hình | bỏ. Hệ khung khác, không ghép hai bộ xương. Giấy phép: MIT theo data/skills.json, chưa đọc LICENSE gốc. | — | — | CHUA-TICH-HOP | — |
| ZHU-07 | `README.md` | 195 | krisuuu2/code-animation-skill: mười kiểu hình bằng mã | bỏ. Kiểu đồ họa chuyển động, không phải diễn xuất 3D. Giấy phép: MIT theo data/skills.json, chưa đọc LICENSE gốc. | — | — | CHUA-TICH-HOP | — |
| ZHU-08 | `README.md` | 205 | kmilo93sd/agent-video-editor: 128 tiếng CC0 và phép đo nhịp dựng | bỏ. kinhdi tự tổng hợp mọi tiếng nên không cần; nếu sau này cần tiếng thu thật thì đây là chỗ nên kiểm đầu tiên, từng file một. Giấy phép: MIT theo data/skills.json; 128 tiếng ghi CC0, chưa kiểm nguồn gốc. | — | — | CHUA-TICH-HOP | — |
| ZHU-09 | `README.md` | 235 | sb-dev/video-production-skills: soát phim theo từng khâu | bỏ. Trùng với qa/truoc.mjs và qa/sau.py; chưa mở repo gốc. Giấy phép: Apache-2.0 theo assets/previews/NOTICE.md, chưa đọc LICENSE gốc. | — | — | CHUA-TICH-HOP | — |
| ZHU-10 | `data/skills.json` | 1-20 | 803 mục có cột giấy phép và nhãn an toàn, dùng để lọc ứng viên | tự viết. Chỉ là bước tra cứu; đã lọc theo three.js, tiếng, dựng, QA | dự kiến: không cần file đích | — | CHUA-TICH-HOP | — |

### FrictionalGames/AmnesiaTheDarkDescent

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| AMN-01 | `amnesia/src/game/LuxInsanityHandler.cpp` | 634-662 | Tiếng bước chân không có chủ vang lên khi nhân vật căng thẳng | tự viết. Chỉ đọc để hiểu nguyên lý, mô tả lại bằng lời | dự kiến: ky-thuat/hanh-vi-ma.js, ky-thuat/suspense.js, ky-thuat/am-thanh.js | — | CHUA-TICH-HOP | KT045, KT155, KT176 |
| AMN-02 | `amnesia/src/game/LuxPlayerHelpers.cpp` | 190-430 | Gục xuống theo nhiều nhịp; đầu chao vì cái nhìn đuổi theo chậm | tự viết. Chỉ đọc để hiểu nguyên lý, mô tả lại bằng lời | dự kiến: ky-thuat/dien-xuat.js | — | CHUA-TICH-HOP | KT031, KT040 |
| AMN-03 | `amnesia/src/game/LuxPlayerHelpers.cpp` | 1055-1120 | Ép cái nhìn hướng dần về vật quan trọng rồi trả lại | tự viết. Chỉ đọc để hiểu nguyên lý, mô tả lại bằng lời | dự kiến: ky-thuat/may-quay.js | — | CHUA-TICH-HOP | — |
| AMN-04 | `amnesia/src/game/LuxPlayerHelpers.cpp` | 1260-1400 | Nỗi sợ tích dần theo thời gian nhìn thấy và khoảng cách, hình ảnh méo theo mức đó | tự viết. Chỉ đọc để hiểu nguyên lý, mô tả lại bằng lời | dự kiến: ky-thuat/tam-ly.js | — | CHUA-TICH-HOP | KT197 |
| AMN-05 | `amnesia/src/game/LuxPlayerHelpers.cpp` | 1535-1650 | Thở dốc ở nhịp ngẫu nhiên khi căng; hồi lại chậm hơn lúc tăng | tự viết. Chỉ đọc để hiểu nguyên lý, mô tả lại bằng lời | dự kiến: ky-thuat/tam-ly.js | — | CHUA-TICH-HOP | KT203 |
| AMN-06 | `amnesia/src/game/LuxPlayerHelpers.cpp` | 1672-1730 | Đèn cầm tay lên và xuống dần chứ không bật tắt tức thì, nhiên liệu hao theo giờ | tự viết. Chỉ đọc để hiểu nguyên lý, mô tả lại bằng lời | dự kiến: ky-thuat/anh-sang.js | — | CHUA-TICH-HOP | KT093 |
| AMN-07 | `amnesia/src/game/LuxPlayerHelpers.cpp` | 2737-2980 | Đo độ sáng nơi nhân vật đứng bằng nhiều điểm; giữ một chút sáng riêng để mắt quen bóng tối | tự viết. Chỉ đọc để hiểu nguyên lý, mô tả lại bằng lời | dự kiến: ky-thuat/anh-sang.js, ky-thuat/suspense.js, qa/sau.py | — | CHUA-TICH-HOP | KT051, KT086, KT164 |
| AMN-08 | `amnesia/src/game/LuxEnemy.cpp` | 1376-1480 | Kẻ săn phải thấy nhiều lần liên tiếp mới xác nhận, có ngưỡng vào và ngưỡng ra khác nhau | tự viết. Chỉ đọc để hiểu nguyên lý, mô tả lại bằng lời | dự kiến: ky-thuat/hanh-vi-ma.js | — | CHUA-TICH-HOP | KT050, KT056 |
| AMN-09 | `amnesia/src/game/LuxEnemy.cpp` | 1501-1700 | Nhớ chỗ thấy lần cuối, tới đó tìm; viền người hiện nhẹ trong tối | tự viết. Chỉ đọc để hiểu nguyên lý, mô tả lại bằng lời | dự kiến: ky-thuat/hanh-vi-ma.js | — | CHUA-TICH-HOP | KT054, KT055 |
| AMN-10 | `amnesia/src/game/LuxEnemy.cpp` | 2145-2205 | Thực thể biết khi nào nó bị nhìn | tự viết. Chỉ đọc để hiểu nguyên lý, mô tả lại bằng lời | dự kiến: ky-thuat/chuyen-dong-la.js | — | CHUA-TICH-HOP | KT075 |
| AMN-11 | `amnesia/src/game/LuxMusicHandler.cpp` | 246-325 | Nhạc nguy hiểm vào và ra ở hai ngưỡng khác nhau để không bật tắt liên tục | tự viết. Chỉ đọc để hiểu nguyên lý, mô tả lại bằng lời | dự kiến: ky-thuat/am-thanh.js | — | CHUA-TICH-HOP | — |
| AMN-12 | `amnesia/src/game/` | — | Khái niệm âm thanh theo không gian và vật cản (mục 3A.6 của bản lệnh V2): tiếng gõ đổi theo khoảng cách và độ mở cửa | tự viết. Mã tự viết từ định luật khối lượng và nhiễu xạ khe cửa; đầu file ghi rõ không lấy từ game. Mẫu cửa đóng và mở: python3 am-thanh/vat_can.py <thư mục ra> | `am-thanh/vat_can.py` | US01. thu/xuat.test.js — "cửa mở rộng dần thì tiếng bớt bị chắn; cửa lạ phải báo lỗi". ĐẠT ngày 2027-01-01 cho phần tính mức chắn khi biên dịch. Chưa có bản US01 kèm tiếng để nghe. Bằng chứng: ra/US01/US01-854.phim.json (cục bộ): go-cua-go lúc 3,55 s và 4,10 s có can=1, go-cua-trong lúc 15,5 s có can=0 | DA-NHAP | — |

## Bốn nguồn của bản lệnh V2

### sorryimbusybro/create-rule-horror-video

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| CRH-01 | `scripts/scene/src/builders.js` | 21-29 | Đèn có nguồn trong phòng, bóng giới hạn gần và xa theo cỡ phòng | tự viết | dự kiến: hinh/san-khau.js | — | CHUA-TICH-HOP | — |
| CRH-02 | `scripts/scene/src/builders.js` | 92-107 | Ánh cửa sổ: tầm bóng mặc định quá dài làm mất độ chính xác, phải thu còn cỡ phòng | tự viết | dự kiến: canh/BC11 (Nhật) | — | CHUA-TICH-HOP | — |
| CRH-03 | `scripts/scene/src/builders.js` | 155-215 | hallway: 2,35 × 11 × 2,65 m, hai cửa hông lệch nhau, cửa cuối hé, gờ chân tường, nhiều bóng đèn cho khỏi đen đầu gần | tự viết. BC01 đã dựng riêng; chỉ đối chiếu tỷ lệ và mật độ đèn. Cửa của họ là tấm trang trí liền tường, không có bản lề | dự kiến: canh/BC01.js (đối chiếu) | — | CHUA-TICH-HOP | — |
| CRH-04 | `scripts/scene/src/builders.js` | 440-477 | basement: 4,6 × 5,2 × 2,3 m, ống, cầu thang, thùng, một bóng đèn; trả về giới hạn phòng và điểm đặt máy | tự viết | dự kiến: canh/BC02.js | — | CHUA-TICH-HOP | — |
| CRH-05 | `scripts/scene/src/util.js` | 69-130 | Tường đục lỗ bằng Shape có lỗ rồi đùn dày, phòng khai báo ô cửa theo từng mặt | chuyển thể. Gọn và đúng nhất trong repo này cho việc làm phòng mới; đổi vật liệu sang kho vân của kinhdi | dự kiến: hinh/vat-lieu.js | — | CHUA-TICH-HOP | — |
| CRH-06 | `scripts/scene/src/util.js` | 19-36 | Kho vật liệu nhớ theo màu, không có lối dọn | bỏ. hinh/vat-lieu.js đã có kho nhớ theo khóa | — | — | CHUA-TICH-HOP | — |
| CRH-07 | `scripts/scene/src/util.js` | 128-233 | Khung cửa, luồng sáng, bụi bay theo seed | tự viết | dự kiến: ky-thuat/ky-xao.js | — | CHUA-TICH-HOP | — |
| CRH-08 | `scripts/scene/src/runtime.js` | 92 | Chọn bối cảnh theo mã; mã sai tự rơi về hallway (dòng 92) | bỏ. Hành vi sai: kinhdi báo lỗi mã lạ | — | — | CHUA-TICH-HOP | — |
| CRH-09 | `scripts/scene/src/runtime.js` | 106-176 | Đặt máy từ chiều cao chủ thể và tỉ lệ khung, kẹp máy trong phòng rồi mở ống kính để giữ cỡ | tự viết. Bộ giải MQ01–MQ24 đã tự viết cách làm tương đương, không lấy mã từ đây | dự kiến: dong-co/may-quay.js | — | CHUA-TICH-HOP | — |
| CRH-10 | `scripts/scene/src/fx.js` | 52-89 | Bụi là hàm của thời gian; hạt phim dùng Math.random | bỏ. Hạt phim không tất định giữa các luồng, trái yêu cầu dựng song song | — | — | CHUA-TICH-HOP | — |
| CRH-11 | `scripts/scene/src/figure.js` | 264-272 | Người ghép viên nhộng; updateFigure cộng dồn góc đầu và độ cao thân mỗi lần gọi | bỏ. Kết quả phụ thuộc thứ tự khung; walk chỉ là dáng đứng. Giữ rig wuxia | — | — | CHUA-TICH-HOP | — |
| CRH-12 | `scripts/scene/driver.mjs` | 195-338 | Mở trình duyệt qua cổng gỡ lỗi, quay từng cú, ghi luồng H.264; tắt cả cây tiến trình bằng taskkill | bỏ. taskkill chỉ có trên Windows, trên Linux sẽ để sót tiến trình; cong-cu/quay.mjs đã đủ | — | — | CHUA-TICH-HOP | — |
| CRH-13 | `scripts/visual_ops.py` | 213-235 | Mã băm của một cú từ cảnh, chữ, độ dài, cỡ khung, để khỏi quay lại | bỏ. cong-cu/quay.mjs đã băm cả dữ liệu lẫn mã dựng; bản của họ bỏ sót mã dựng | — | — | CHUA-TICH-HOP | — |
| CRH-14 | `scripts/audio_ops.py` | 80-330 | Ngưỡng lặng thích nghi, rút bớt chỗ nghỉ của giọng, nén nhẹ, tiếng phòng che chỗ cắt | tự viết. Chỉ cần khi có giọng thu; phần nén dùng vòng lặp từng mẫu nên chậm | dự kiến: am-thanh/tron.py | — | CHUA-TICH-HOP | — |
| CRH-15 | `scripts/video_pipeline.py` | 1245-1307 | Hạ nền theo giọng, chuẩn độ to, chừa thêm 0,5 dB vì AAC làm đỉnh vọt lên | tự viết. Ý chừa đỉnh cho AAC đáng kiểm lại trên MP4 sau mã hóa; am-thanh/do.py đã đo được trên MP4 | dự kiến: am-thanh/tron.py | — | CHUA-TICH-HOP | — |
| CRH-16 | `references/story-engine.md` | 1-155 | Vật quen, lệch nhỏ, việc gấp, mục đích giấu; mỗi luật có nhân quả; mỗi bậc chỉ đổi một biến | tự viết | dự kiến: ky-thuat/dao-dien.js | — | CHUA-TICH-HOP | — |
| CRH-17 | `references/format-dna.md` | 1-107 | Phân tích công thức của một kênh có thật | bỏ. Mô phỏng kênh người khác, không theo | — | — | CHUA-TICH-HOP | — |
| CRH-18 | `assets/sfx/licenses.txt` | 1-60 | Bảng nguồn tiếng | bỏ. Nguồn và giấy phép của cửa, khóa, bước chân… để trống; không lấy file tiếng nào. Giấy phép: KHÔNG RÕ. | — | — | CHUA-TICH-HOP | — |
| CRH-19 | `scripts/scene/vendor/three.module.min.js` | 1-6 | three.js r160 đóng gói sẵn | bỏ. kinhdi chỉ dùng một bản three.js theo package-lock.json. Giấy phép: MIT (three.js). | — | — | CHUA-TICH-HOP | — |

### vermarishi-lab/claude-3d-horror-shorts

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| CHS-01 | `skills/horror-shorts/template/tools/check_shots.mjs` | 1-84 | Bốn phép thử: dựng cú xuôi rồi ngược và so điểm ảnh; tay lọt trong áo; ngón xuyên bát; mặt lưới lộn trong ra ngoài bằng thể tích có dấu | chuyển thể. Nên lấy order() và shells(). Cho điểm ảnh lệch nhỏ vì nén và phép tính song song | dự kiến: qa/ (phép thử đảo thứ tự khung 0, 48, 96, 144, 192, 240, 287 của KD00; kiểm mặt lưới người) | — | CHUA-TICH-HOP | — |
| CHS-02 | `skills/horror-shorts/template/src/main.js` | 42-61 | Đầu mỗi khung trả đèn về đúng vị trí và màu lúc dựng, gọi reset(t) của bối cảnh, rồi mới tính cú | tự viết. kinhdi tính lại mọi trạng thái từ phim.json mỗi khung nên đã cùng tính chất; giữ làm điều kiện cho bài thử đảo thứ tự | dự kiến: hinh/phim.js | — | CHUA-TICH-HOP | — |
| CHS-03 | `skills/horror-shorts/template/src/human.js` | 9-21 | Thiếu nhân vật thì báo lỗi rõ thay vì thay bằng người khác | tự viết. kinhdi đã báo lỗi mã người lạ (thu/qa.test.js, tự viết từ trước) | dự kiến: dong-co/bien-dich.js | — | CHUA-TICH-HOP | — |
| CHS-04 | `skills/horror-shorts/template/src/human.js` | 25-40 | Biến dạng mặt trên CPU có nhớ theo khóa; bản đồ bán kính đầu để khăn, tóc không lọt | tự viết | dự kiến: hinh/nguoi/nguoi.js | — | CHUA-TICH-HOP | — |
| CHS-05 | `skills/horror-shorts/template/src/anim.js` | 13-75 | Khóa giá trị theo thời gian, rung bằng sin, tay hai đốt có cực khuỷu | bỏ. Trùng IK hai đốt của rig wuxia đang dùng; không ghép hai hệ. Giấy phép: MIT (c) 2026 Artem Novitckii và (c) 2026 vermarishi-lab. | — | — | CHUA-TICH-HOP | — |
| CHS-06 | `skills/horror-shorts/template/src/cast.js` | 1-60 | Giao diện diễn: nắm thanh tròn, véo, chạm đầu ngón; đầu người sống giữ trong khoảng 0,4 radian | tự viết. Chỉ học tên và phân loại kiểu nắm | dự kiến: hinh/nguoi/ (bàn tay) | — | CHUA-TICH-HOP | — |
| CHS-07 | `skills/horror-shorts/template/src/sets.js` | 10-218 | Mỗi bối cảnh trả scene, lights, props, tick, reset, mood | tự viết. Bối cảnh làng Ấn Độ không hợp; chỉ học ranh giới reset và tick | dự kiến: canh/ | — | CHUA-TICH-HOP | — |
| CHS-08 | `skills/horror-shorts/template/tools/mix.py` | 1-125 | Tiếng neo vào cú hoặc chữ, căn khoảnh khắc to nhất của tiếng vào sự kiện, báo tiếng thiếu, cảnh báo khi hiệu ứng lấn giọng | tự viết. Đáng lấy nhất: căn đỉnh của cú đập vào đúng khung hình | dự kiến: am-thanh/tron.py | — | CHUA-TICH-HOP | — |
| CHS-09 | `skills/horror-shorts/template/tools/check_script.py` | 1-44 | Soát kịch bản trước khi đọc giọng và bảng gieo trước, gặt sau theo mã câu | tự viết. Ý gieo và gặt nối được với luật hai dấu hiệu sớm | dự kiến: qa/truoc.mjs | — | CHUA-TICH-HOP | — |
| CHS-10 | `skills/horror-shorts/template/render.mjs` | 1-44 | Máy chủ chỉ nghe trong máy, kiểm đường dẫn, đẩy ảnh vào FFmpeg, ghi nhãn màu bt709 | bỏ. cong-cu/trinh-duyet.mjs và quay.mjs đã có; nên kiểm nhãn màu bt709 trong file ra. Giấy phép: MIT (c) 2026 Artem Novitckii và (c) 2026 vermarishi-lab. | — | — | CHUA-TICH-HOP | — |
| CHS-11 | `skills/horror-shorts/template/assets/cast/` | — | Nhân vật thành phẩm | bỏ. Bản lệnh cấm lấy nguyên nhân vật; nếu cần lưới người, lấy thẳng lưới gốc MakeHuman CC0 và tự nặn | — | — | CHUA-TICH-HOP | — |
| CHS-12 | `THIRD_PARTY_NOTICES.md` | 1-40 | Bảng nguồn phụ: mã của Artem Novitckii, MakeHuman, font, giọng | tự viết. Đã đọc để xác định ngoại lệ | dự kiến: NGUON.md | — | CHUA-TICH-HOP | — |

### Emp021/pov-horror-shorts

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| EMP-01 | `templates/src/pov/autogrip.ts` | 19-146 | Ngón khép từng bậc 1,25 độ tới khi khoảng cách có dấu tới vật chạm ngưỡng; đốt chạm thì dừng nó và các đốt trước, đốt sau khép tiếp; lòng bàn tay trượt vào trước, ngón cái tìm chỗ đối diện | chuyển thể. Nên làm trước tiên. Viết lại cho lưới tay của kinhdi; giữ dòng ghi công MIT. Khi bắt đầu viết bảng này hinh/nguoi/nguoi.js còn là bản tạm | dự kiến: hinh/nguoi/ (bàn tay): nắm núm cửa VD01, cán đèn pin VD02 | — | CHUA-TICH-HOP | — |
| EMP-02 | `templates/plan/grip_test.mjs` | 5-14 | Thử mọi vật, hai tay, 17 mức khép: không lún quá 0,5 mm, khép hết thì hở dưới 3 mm | chuyển thể | dự kiến: thu/ (bài thử bàn tay) | — | CHUA-TICH-HOP | — |
| EMP-03 | `templates/plan/hands_check.mjs` | 8-28 | Quét 60 lần mỗi giây cả phim, đo đỉnh lưới tay so với vật cản, báo giờ và điểm xấu nhất | chuyển thể. Hiện QA đo điểm lòng bàn tay tới tay nắm, chưa đo lưới tay xuyên vật | dự kiến: qa/truoc.mjs | — | CHUA-TICH-HOP | — |
| EMP-04 | `templates/src/pov/flashlight.tsx` | 6-16 | Đèn chiếu dọc cán, tâm sáng lùi sau đầu đèn để vệt gần không quá nhỏ | tự viết. hinh/san-khau.js đã tự giải bằng tham số `gan`; đối chiếu độ rộng vệt | dự kiến: do-vat/den-pin.js | — | CHUA-TICH-HOP | — |
| EMP-05 | `templates/src/pov/hands.ts` | 21-176 | Dựng ngón, đệm thịt, móng bằng mã; các kiểu nắm điện thoại, tay gạt, thanh tròn, chốt, bấm nút | tự viết | dự kiến: hinh/nguoi/ (bàn tay) | — | CHUA-TICH-HOP | — |
| EMP-06 | `templates/src/engine/core/aim.ts` | 4-8 | Độ hạ điểm nhìn để chủ thể nằm đúng phần cao của khung: tan((0,5 − tỉ lệ) × góc mở) × khoảng cách | tự viết. Hàm ngam của kinhdi đã đặt điểm đúng chỗ trên khung, có bài thử riêng, tự viết | dự kiến: dong-co/may-quay.js | — | CHUA-TICH-HOP | — |
| EMP-07 | `templates/src/engine/core/contact.ts` | 1-99 | Giữ điểm chạm gắn vào vật, tách êm khi nhả | tự viết | dự kiến: dong-co/dien-xuat.js | — | CHUA-TICH-HOP | KT026 |
| EMP-08 | `templates/src/engine/core/keepApart.ts` | 1-149 | Đẩy hai thân hoặc thân và đồ vật rời nhau êm qua thời gian | tự viết | dự kiến: qa/truoc.mjs | — | CHUA-TICH-HOP | KT237 |
| EMP-09 | `templates/src/library/stage.tsx` | 44-53 | Sáu cách lộ mặt: nhìn rồi cười, lao tới, tối rồi gần hơn, ló ra, trồi lên, biến mất; mỗi cách là một hàm theo giây | tự viết | dự kiến: ky-thuat/hanh-vi-ma.js, ky-thuat/jumpscare.js | — | CHUA-TICH-HOP | KT044, KT143 |
| EMP-10 | `templates/src/pov/life.ts` | 12-18 | Thân luôn sống: thở, chao, mắt nhảy, ba nhịp không cùng chu kỳ | tự viết | dự kiến: ky-thuat/dien-xuat.js, ky-thuat/tam-ly.js | — | CHUA-TICH-HOP | KT030, KT039, KT072, KT195, KT196 |
| EMP-11 | `templates/src/pov/fp.tsx` | 15-45 | Cái nhìn theo đích bằng lò xo, vượt nhẹ rồi về | tự viết | dự kiến: ky-thuat/chuyen-dong-la.js | — | CHUA-TICH-HOP | KT065 |
| EMP-12 | `templates/plan/space.py` | 16-84 | Hướng, khoảng cách và lớp phòng của mỗi tiếng trên tai nghe | chuyển thể. Mã số học thuần, dễ chuyển; so với pan và vang đang có trước khi thay | dự kiến: am-thanh/tron.py | — | CHUA-TICH-HOP | KT172, KT182 |
| EMP-13 | `templates/plan/heard.py` | 19-40 | Kiểm tiếng quan trọng có thật sự nghe được trên nền tại lúc đó | chuyển thể | dự kiến: am-thanh/do.py | — | CHUA-TICH-HOP | KT238 |
| EMP-14 | `templates/plan/tension.py` | 30-58 | Đường căng thẳng từ các số đo, tìm đoạn phẳng | chuyển thể | dự kiến: qa/truoc.mjs | — | CHUA-TICH-HOP | KT170 |
| EMP-15 | `templates/plan/flicker.py` | 35-55 | Đếm đổi sáng trong một giây trên video đã dựng | chuyển thể. qa/sau.py đã có ngưỡng chớp tối đa 3 lần mỗi giây, tự viết; so công thức nếu có báo nhầm | dự kiến: qa/sau.py | — | CHUA-TICH-HOP | KT234 |
| EMP-16 | `references/first-person.md` | 4-51 | Tay bám đạo cụ, phản ứng khi nghe, đèn và mắt lệch nhịp, không lắc vô cớ | tự viết | dự kiến: ky-thuat/dien-xuat.js | — | CHUA-TICH-HOP | KT025, KT041, KT069, KT084, KT129 |
| EMP-17 | `references/sound.md` | 21-76 | Khoảng cách kể bằng tiếng; tiếng nhà bình thường là nền cho tiếng lạ; im lặng trước biến cố | tự viết | dự kiến: ky-thuat/am-thanh.js, ky-thuat/suspense.js | — | CHUA-TICH-HOP | KT074, KT112, KT140, KT148, KT153, KT159, KT169, KT173, KT177, KT184, KT185 |
| EMP-18 | `references/look.md` | 3-41 | Vùng tối có lớp, thực thể đứng yên trong nền đủ lâu mới được nhận ra | tự viết | dự kiến: ky-thuat/hanh-vi-ma.js, ky-thuat/bong-do.js | — | CHUA-TICH-HOP | KT036, KT043, KT048, KT049, KT085, KT106, KT142, KT152, KT207, KT235 |
| EMP-19 | `references/story.md` | 13-96 | Nhân vật có việc đang làm; kết bằng hình ảnh để lại câu hỏi | tự viết | dự kiến: ky-thuat/tam-ly.js | — | CHUA-TICH-HOP | KT006, KT191, KT192, KT206 |

### moh4696/open-3d-skills

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| O3D-01 | `skills/frame-capture/scripts/compare.py` | 33-120 | Hai video cùng cỡ, cùng fps, ghép cạnh nhau hoặc chồng dọc; clip ngắn giữ khung cuối; nhãn vẽ bằng Pillow nên không cần FFmpeg có drawtext | chuyển thể. Thêm số khung và giờ chạy trên nhãn; tách khỏi bản phim sạch | dự kiến: cong-cu/so-sanh.py (KD00-AB.mp4) | — | CHUA-TICH-HOP | — |
| O3D-02 | `skills/frame-capture/scripts/record.py` | 41-166 | Đồng hồ ảo thay giờ thật trong trang, tua từng khung, chụp lại khi ảnh trùng | tự viết. kinhdi dựng theo số khung, không dựa giờ thật; ý "ảnh trùng khung trước thì chụp lại" chưa cần | dự kiến: cong-cu/quay.mjs | — | CHUA-TICH-HOP | — |
| O3D-03 | `skills/frame-capture/scripts/record.py` | 169-228 | Tìm Chromium trong kho máy, ghi nhãn màu bt709 | tự viết. Kiểm nhãn bt709 của MP4 cuối | dự kiến: cong-cu/quay.mjs | — | CHUA-TICH-HOP | — |
| O3D-04 | `skills/motion-assets/scripts/loop_check.py` | 1-99 | Chấm chỗ nối vòng lặp: lệch trung bình dưới 3 không thấy, trên 8 là giật; phát hiện đuôi chậm dần | chuyển thể. Hợp với nền lặp và chỗ nối hai khúc quay song song (một luồng so hai luồng) | dự kiến: qa/sau.py | — | CHUA-TICH-HOP | — |
| O3D-05 | `skills/threejs-scene/references/lighting.md` | 23-41 | Phơi sáng theo cảnh chứ không tăng đèn; ánh nền phải có màu; ẩn đèn cường độ 0 vì vẫn tốn lượt vẽ bóng | tự viết | dự kiến: hinh/san-khau.js | — | CHUA-TICH-HOP | — |
| O3D-06 | `skills/threejs-scene/references/performance.md` | 19-28 | Gộp vật tĩnh, dùng bản sao hàng loạt, chỉ bật bóng cho vật cần; đèn điểm vẽ bóng sáu lần | tự viết. Có lợi rõ trên CPU; đo lại số giây mỗi khung trước và sau | dự kiến: hinh/, canh/ | — | CHUA-TICH-HOP | — |
| O3D-07 | `skills/threejs-scene/assets/starter/kit.js` | 38-130 | Bộ gom bản sao theo tên, quét biên dạng dọc đường gấp có góc vát: phào, chân tường, ray cửa | chuyển thể. sweep() hữu ích cho phào BC01 và ray cửa kéo BC11 | dự kiến: hinh/vat-lieu.js | — | CHUA-TICH-HOP | — |
| O3D-08 | `skills/render-reel/scripts/study_reference.py` | 1-184 | Đo nhịp cắt và màu của một video mẫu | bỏ. Không phân tích phim người khác để nhái; có thể dùng ý đo cho chính phim của mình sau | — | — | CHUA-TICH-HOP | — |
| O3D-09 | `skills/site-check/scripts/check.py` | 1-205 | Chụp và đo trang web ở nhiều góc | bỏ. Phục vụ trang web, ngoài phạm vi | — | — | CHUA-TICH-HOP | — |

## Kho cùng chủ

### thuexemayhanoi/hoathinh

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| WUX-01 | `modules/wuxia/hinh/nhan-vat/nhan-vat.js` | 1-87 | Bộ xương, IK hai đốt, thứ tự quay | chuyển thể. Nền chuyển động chủ kênh đã chọn; bỏ phần dính binh khí | `hinh/nguoi/xuong.js` | KD00, US01. thu/hoi-quy-xuong.test.js. ĐẠT ngày 2027-01-01: khớp lệch dưới 0,1 mm so với bản gốc trên chuỗi SH096 → SH048 → SH045. Bằng chứng: thu/mau/xuong-goc.json; node --test thu/hoi-quy-xuong.test.js; ra/KD00/KD00-854.mp4 (cục bộ, 854×480, 24 fps, đếm lại 288 khung) | DA-TICH-HOP | — |
| WUX-02 | `modules/wuxia/hinh/nhan-vat/mat.js` | 1-56 | Bảng nét mặt | chuyển thể. Thêm nét cho phim kinh dị | `hinh/nguoi/net.js` | KD00, US01. Chưa có bài thử riêng. Bằng chứng: phim/US01/kich-ban.ink gọi net=binh, nghi, met | DA-GOI | — |
| WUX-03 | `modules/wuxia/thu-vien/the.js` | 1-25 | Bảng thế làm chữ cái cho động tác | chuyển thể. Bỏ tấn, chưởng, thế binh khí | `thu-vien/the.js` | KD00, US01. thu/qa.test.js — "mọi động tác trong thư viện: không nhảy hình, không trượt chân, không lỗi khớp". ĐẠT ngày 2027-01-01. Bằng chứng: node --test thu/qa.test.js | DA-TICH-HOP | — |
| WUX-04 | `modules/wuxia/thu-vien/doc.js` | 1-11 | Bộ đọc thư viện động tác dạng dòng | chuyển thể | `thu-vien/doc.js` | KD00, US01. thu/qa.test.js (như trên). ĐẠT ngày 2027-01-01. Bằng chứng: node --test thu/qa.test.js | DA-TICH-HOP | — |
| WUX-05 | `modules/wuxia/thu-vien/sinh-hoat.txt` | 45-101 | Động tác đời thường: lùi sợ, co rúm, giật mình, gõ, nhặt, nấp nhìn, rón rén | chuyển thể. dong-tac.txt đã có 39 động tác nhưng chưa ghi ánh xạ mã SH sang DT ở file nào tôi tìm thấy, nên chưa khẳng định động tác nào lấy từ đâu | dự kiến: thu-vien/dong-tac.txt | — | CHUA-TICH-HOP | KT028, KT029, KT037 |
| WUX-06 | `modules/wuxia/dong-co/noi/ink.js` | 1-10 | Chạy kịch bản Ink bằng inkjs | chuyển thể | `dong-co/noi/ink.js` | KD00, US01. Chưa có bài thử riêng cho bộ nối. Bằng chứng: phim/KD00/kich-ban.ink biên dịch ra ra/KD00/KD00-854.phim.json (cục bộ) | DA-GOI | — |
| WUX-07 | `modules/wuxia/dong-co/cay-hanh-vi.js` | 1-4 | Cây hành vi | tự viết. Đầu file đích ghi viết thay cho cây hành vi chiến đấu | `dong-co/hanh-vi.js` | US01. Chưa có bài thử riêng. Bằng chứng: phim/US01/kich-ban.ink gọi @nghe, @xacnhan, @soi | DA-GOI | — |
| WUX-08 | `modules/wuxia/dong-co/ky-uc.js` | 1-13 | Nhân vật nhớ điều đã thấy | tự viết | dự kiến: ky-thuat/hanh-vi-ma.js | — | CHUA-TICH-HOP | KT059 |
| WUX-09 | `modules/wuxia/cong-cu/quay.mjs` | 1-13 | Quay từng phân cảnh, đặt tên file theo mã băm để chạy lại không quay thừa | chuyển thể | `cong-cu/quay.mjs` | KD00, US01. KD00 ra đủ 288 khung; chưa có bài thử tự động riêng. Bằng chứng: ra/KD00/KD00-854.mp4 (cục bộ, 854×480, 24 fps, đếm lại 288 khung) | DA-GOI | — |
| WUX-10 | `phim/may/trinh-duyet.mjs` | 1-7 | Mở Chromium không giao diện, WebGL bằng CPU | chuyển thể | `cong-cu/trinh-duyet.mjs` | KD00, US01. Chưa có bài thử riêng. Bằng chứng: ra/KD00/KD00-854.mp4 (cục bộ, 854×480, 24 fps, đếm lại 288 khung) | DA-GOI | — |
| WUX-11 | `modules/wuxia/am-thanh/dinh.py` | 1-25 | Giữ đỉnh không bẻ sóng | chuyển thể. Chưa có bài thử tự động riêng | `am-thanh/dinh.py` | KD00. KD00: −14,1 LUFS, đỉnh thật −1,9 dBTP, méo −78,3 dB. Bằng chứng: ra/KD00/KD00-854-tieng/tron.json (cục bộ) | DA-GOI | — |
| WUX-12 | `phim/may/khau_hinh.py` | 1-63 | Bảng khẩu hình tiếng Việt | chuyển thể. US01 có một câu thoại nhưng chưa có bản trộn tiếng | `am-thanh/khau.py` | Chưa có phim nào có lời đã trộn để kiểm | DA-NHAP | — |

### thuexemayhanoi/youtube-phimtruong

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| MV6-01 | `motion_v6/check.py` | 280-406 | Đo người đứng hình dù nền đang động; trượt chân; đếm thời gian bất động | tự viết. QA của kinhdi đã có lỗi dung-hinh, truot-chan tự viết; chưa thấy ghi nguồn nên không nhận là chuyển thể | dự kiến: qa/truoc.mjs, qa/sau.py | — | CHUA-TICH-HOP | KT236 |
| MV6-02 | `motion_v6/living/gait.py` | — | Chuyển trọng tâm trước khi nhấc chân | tự viết | dự kiến: ky-thuat/dien-xuat.js | — | CHUA-TICH-HOP | KT023 |
| MV6-03 | `motion_v6/living/play.py` | — | Chuyển động phụ đến sau chuyển động chính | tự viết | dự kiến: ky-thuat/dien-xuat.js, ky-thuat/chuyen-dong-la.js | — | CHUA-TICH-HOP | KT021, KT063 |
| MV6-04 | `motion_v6/SOURCES.md` | — | Dữ liệu cử động và ảnh tham khảo | bỏ. CMU cấm bán lại, ảnh chưa xác minh. Giấy phép: Hỗn hợp, xem file. | — | — | CHUA-TICH-HOP | — |

### thuexemayhanoi/video-youtube

| Mã | File nguồn | Dòng | Ý hoặc thuật toán | Quyết định | File đích | Cảnh, bài thử, kết quả | Trạng thái | Kỹ thuật |
|---|---|---|---|---|---|---|---|---|
| C3D-01 | `cine3d/engine/cams.js` | 1-52 | Các kiểu máy cơ bản | bỏ. dong-co/may-quay.js có 24 kiểu, có bài đo | — | — | CHUA-TICH-HOP | — |
| C3D-02 | `cine3d/engine/post.js` | — | Xóa phông nửa độ phân giải, bóng tiếp xúc; ghi nhận giảm 2,44 xuống 1,76 giây mỗi khung, SSIM 0,999 | tự viết. Số đo là của repo đó, chưa đo lại ở kinhdi | dự kiến: hinh/san-khau.js | — | CHUA-TICH-HOP | — |
| C3D-03 | `cine3d/tools/audio.py` | 24-145 | Tổng hợp tiếng và trộn | bỏ. am-thanh/ của kinhdi đã phủ | — | — | CHUA-TICH-HOP | KT022 |
| C3D-04 | `studio/CATALOG.md` | — | Hướng dẫn diễn xuất và máy theo cảnh | tự viết | dự kiến: ky-thuat/dao-dien.js | — | CHUA-TICH-HOP | — |

## Kỹ thuật tự nghĩ, không có nguồn ngoài

KT014, KT015, KT019, KT020, KT024, KT033, KT038, KT046, KT047, KT053, KT057, KT058, KT060, KT062, KT064, KT066, KT067, KT068, KT070, KT071, KT073, KT076, KT077, KT078, KT079, KT080, KT090, KT097, KT102, KT104, KT105, KT107, KT109, KT110, KT111, KT113, KT145, KT162, KT181, KT183, KT188, KT190, KT200, KT201, KT205, KT208, KT209, KT212, KT215, KT218.
