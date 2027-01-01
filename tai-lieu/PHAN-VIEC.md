# Phân việc cho các phiên làm song song

Đọc `tai-lieu/KIEN-TRUC.md` trước. Sáu phiên và phiên chính cùng đẩy lên nhánh `studio/kinhdi-3d`, mỗi phiên chỉ ghi trong phần file của mình.

## Luật chung
- Chỉ đẩy lên `studio/kinhdi-3d`. Trước khi đẩy: `git pull --rebase origin studio/kinhdi-3d`. Không force push, không tạo PR, không gộp `main`, không đăng YouTube, không sửa repo khác.
- Repo công khai: không commit khóa, video, âm thanh, model, `node_modules`, `tam/`, `ra/`, dữ liệu cá nhân. Không dùng tài sản hay nhân vật có bản quyền, mặt hoặc giọng người thật. Không dùng API trả phí.
- File gom chung (`*/kho.js`, `du-lieu/nguoi.json`, `package.json`): chỉ thêm dòng của mình; xung đột thì giữ cả hai bên.
- Cần đổi lõi (`dong-co/`, `hinh/san-khau.js`, `hinh/phim.js`, `hinh/nguoi/xuong.js`): sửa lỗi nhỏ thì làm và ghi rõ trong commit; đổi giao diện thì ghi vào `tai-lieu/de-nghi-<phần>.md`.
- Mọi kết quả phải chạy thật. Dựng hình rồi mở ảnh ra xem trước khi nói là xong. Ghi CHƯA XEM / CHƯA NGHE khi chưa làm. Phần tự chấm dưới 7/10 thì sửa tiếp. Phần từ 7/10 thì commit và đẩy ngay, không cần hỏi.
- Người trong phim phải là người: không hình que, không ma-nơ-canh, không đồ kiếm hiệp. Người lớn. Không máu me cận cảnh.
- Mã tiếng Việt không dấu, chạy tất định, phần tính toán chạy được trong Node. Chú thích ngắn. Commit tiếng Việt.
- Xong việc: viết `tai-lieu/bao-cao-<phần>.md` (đã làm, cách kiểm, điểm tự chấm kèm lý do, còn lỗi gì), đẩy lên.

## Chạy thử nhanh
```
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci
node cong-cu/anh.mjs thu/mau/loi.json tam/loi 854 480 0:20 0:175 0:280   # ảnh JPG của phân cảnh 0, khung 20, 175, 280
```

## Các phần
| Phần | File được ghi | Việc |
|---|---|---|
| A. Người | `hinh/nguoi/` (trừ `xuong.js`), `du-lieu/nguoi.json`, `xem/nguoi*`, `thu/nguoi.test.js` | Thay lưới tạm bằng người thật: thân, tay có ngón, đầu 3D có mắt mí môi, tóc và áo có độ trễ, quần áo hiện đại |
| B. Bối cảnh Mỹ | `canh/BC01*`…`BC10*`, đạo cụ `do-vat/` phía Mỹ, `hien-tuong/cua-thu-hai.js` | Nhà ngoại ô cho US01, đạo cụ, hiện tượng cánh cửa thứ hai |
| C. Bối cảnh Nhật | `canh/BC11*`…`BC20*`, đạo cụ phía Nhật, `do-vat/ghe-dua.js`, `do-vat/cua-truot.js`, `hien-tuong/bong-nguoi.js` | Nhà Nhật cũ cho JP01, ghế đung đưa có vật lý, bóng người ngồi |
| D. Kỹ thuật 1 | `ky-thuat/tro-ly.js`, `ky-thuat/kho.js`, nhóm dao-dien, dien-xuat, hanh-vi-ma, chuyen-dong-la, tam-ly, suspense, `thu/ky-thuat-1.test.js` | Mã chạy được cho từng kỹ thuật trong `du-lieu/ky-thuat-de-bai.json` |
| E. Kỹ thuật 2 | nhóm anh-sang, bong-do, may-quay, jumpscare, am-thanh, ky-xao, dung-phim, qa, `dong-co/may-quay.js`, `thu/ky-thuat-2.test.js` | Như trên |
| F. QA và vận hành | `qa/`, `cong-cu/matrix.py`, `du-lieu/danh-muc/`, `.github/workflows/`, `cai-dat.sh`, `thu/qa*.test.js`, `AGENTS.md`, `CLAUDE.md`, `tai-lieu/huong-dan/` | Đo máy, bài thử cố tình gây lỗi, Master Matrix, Actions, tài liệu |
| Chính | `dong-co/`, `thu-vien/`, `phim/`, `kinhdi.mjs`, `cong-cu/`, `README.md` | Biên dịch kịch bản, đạo diễn, ba clip, ghép, nghiệm thu |
Âm thanh (`am-thanh/`) và nghiên cứu nguồn (`NGUON.md`, `du-lieu/ky-thuat-de-bai.json`, `tai-lieu/LUAT-KINH-DI.md`) đang có người làm, sẽ được đẩy lên nhánh.

## BỔ SUNG V2 (chủ kênh gửi bản lệnh mới) — ưu tiên khi xếp thứ tự việc
Bốn nguồn mới, đều đọc công khai được, giấy phép MIT ở gốc tại đúng mốc dưới đây (tài sản, font, âm thanh bên trong phải kiểm riêng). Tải về thư mục tạm ngoài repo, chỉ đọc, không chạy bộ cài, không cài skill của họ.

| Mã | Repo @ mốc | Đọc gì | Lưu ý đã kiểm trong mã |
|---|---|---|---|
| A | sorryimbusybro/create-rule-horror-video @ 0e1d58265a7ff2aab52a07214825e630e703e595 | scripts/scene/src/{builders,util,runtime,fx}.js, driver.mjs | `runtime.js:92` ID bối cảnh sai tự rơi về hallway: bên mình phải BÁO LỖI. `figure.js` walk chỉ là dáng đứng, `updateFigure` cộng dồn mỗi lần gọi: không dùng. `assets/sfx/licenses.txt` bỏ trống giấy phép nhiều tiếng: không lấy tiếng |
| B | vermarishi-lab/claude-3d-horror-shorts @ c2220edb57538ff7e53cb1ce5c8f642d36ac3bb0 | THIRD_PARTY_NOTICES.md; trong skills/horror-shorts/template: src/{cast,human,anim,sets}.js, tools/check_shots.mjs, render.mjs | check_shots có phép thử dựng xuôi rồi ngược, mặt lưới lộn trong ra ngoài |
| C | Emp021/pov-horror-shorts @ 8dd316ce20c97680e4e88aa99fe563051f1bc778 | templates/src/pov/{autogrip.ts,hands.ts,flashlight.tsx}, engine/core/aim.ts, templates/plan/{grip_test,hands_check}.mjs | autogrip: ngón khép từng đốt tới khi chạm trường khoảng cách của vật |
| D | Moh4696/open-3d-skills @ abb53d2322de84e18c644c4fb43bbddd2cb6ca7e | skills/frame-capture/scripts/{record,compare}.py | ghép hai bản cạnh nhau cùng timecode |

Mốc KD00 mới: 0–4 giây rón rén · 4–6 dừng nghe · 6–9 nắm rồi hé cửa · 9–12 nghe tiếng sau lưng, buông, quay, lùi một bước. 288 khung (0–287), máy tĩnh, góc 3/4 và góc ngang cùng dữ liệu. Chân trụ trượt ≤ 3 cm mỗi pha, điểm nắm lệch ≤ 2 cm suốt lúc giữ.

- **A (Người):** bàn tay nắm núm cửa và cán đèn pin phải khép từng đốt theo vật (ý của autogrip.ts, viết lại cho lưới mình), không xuyên vật; đo khe hở và độ xuyên. Đầu, tay, chân được phép đi từ lưới gốc MakeHuman CC0 (tự kiểm giấy phép ở nguồn gốc, tự nặn mặt riêng, tệp gọn); KHÔNG lấy nguyên nhân vật trong `assets/cast` của repo B. Mặt lưới không lộn trong ra ngoài.
- **B (Mỹ):** đối chiếu cách dựng hallway, basement của repo A với BC01, BC02. Mỗi bối cảnh có hàm dựng và hàm dọn bộ nhớ (`xoa`), điểm đứng, vùng va chạm. Kiểm: người 1,66 m đứng cạnh cửa đúng tỷ lệ, máy không xuyên tường, tay nắm không khuất. Báo riêng số bối cảnh dựng được mô hình, số đã xuất ảnh, số có diễn viên tương tác.
- **C (Nhật):** JP01 khai báo `vungNhin: { ghe, bong, nen }` trong BC11 để QA đo độ rõ của bóng so với nền trên màn hình nhỏ (khung trước, đúng lúc, sau).
- **D + E (Kỹ thuật):** ID sai phải báo lỗi rõ. Mỗi kỹ thuật có phép thử bật/tắt cùng seed. Ưu tiên theo lô, làm trước phần ba clip cần: lập nhịp theo khung (dấu hiệu, khoảng chờ, phản ứng, lộ diện, dư âm; đổi độ dài cảnh thì mọi tín hiệu dịch theo nhau), vùng tối và thứ tự tiết lộ, chọn góc/chỗ đứng/hướng nhìn, cho khán giả biết trước nhân vật. Chỉ tính số đã làm được thật, không đếm đổi tên, đổi màu, đổi seed.
- **E:** preset máy an ninh cố định (MQ24) dùng cho một đoạn US01 quay thêm từ cùng cảnh 3D, giữ nguyên thời điểm sự kiện. Không dùng phần bị giới hạn trong NOTICE của jnMetaCode.
- **F (QA):** thêm (1) phép thử đảo thứ tự khung 0, 48, 96, 144, 192, 240, 287: dựng tăng, giảm, riêng lẻ, rồi so khớp, đèn, đạo cụ, máy và điểm ảnh trước khi nén; so chỗ nối một luồng với hai luồng; (2) CSV/JSON từng khung: hông, hai chân, hai tay, núm cửa, góc cửa, hướng đèn, kèm sai số lớn nhất và khung gây lỗi; (3) ca cố tình sai: khóa chân mà máy quay chạy, tay tuột khỏi núm; (4) `cong-cu/so-sanh.py` ghép hai bản cùng timecode; (5) cảnh báo máy lộ bí mật quá sớm hoặc người che chi tiết chính; (6) tab `NGUON_TICH_HOP` trong MASTER-MATRIX: repo + SHA → file nguồn → quyết định (dùng nguyên / chuyển thể / tự viết / bỏ) → file đích → mã cảnh → test → kết quả → bằng chứng; đếm riêng đã đọc, đã nhập, đã gọi khi chạy, đã kiểm chứng, HOLD. File chưa được gọi khi chạy ghi CHƯA TÍCH HỢP; (7) lệnh kiểm tra tích hợp chạy trên bản cài sạch.
- **Âm thanh:** tiếng gõ đổi theo khoảng cách và độ mở cửa (tự viết), xuất hai mẫu cùng chỗ nghe: cửa đóng và cửa mở.

Lệnh đã có: `node kinhdi.mjs lam KD00 --rong 854 --luong 2` (biên dịch → soát → quay → ghép, kèm góc ngang). Kịch bản: `phim/<MÃ>/kich-ban.ink` + `cau-hinh.json`; cú pháp lệnh xem `dong-co/bien-dich.js`.
