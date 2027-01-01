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
