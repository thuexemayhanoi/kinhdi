# Phim trường kinh dị 3D: cho tác nhân làm tiếp

Kịch bản Ink hoặc Yarn → `phim.json` → soát → dựng trên CPU bằng Chromium → trộn tiếng → MP4 → đo lại. Không GPU, không API trả phí.

## Bắt đầu
```
bash cai-dat.sh                          # cài và kiểm phụ thuộc, chạy lại được
node kinhdi.mjs kiem                     # soát mọi phim, vài giây
node kinhdi.mjs lam KD00 --rong 640      # ra ra/KD00/*.mp4 kèm kết quả đo
npm run thu                              # bài thử Node; python3 thu/<tên>.py cho bài thử Python
bash qa/cai-sach.sh                      # mọi thứ ở trên, trên một bản cài mới tinh
```

## Đọc theo việc
| Việc | Đọc |
|---|---|
| Hiểu cấu trúc, định dạng `phim.json` | `tai-lieu/KIEN-TRUC.md` |
| Viết hoặc sửa phim | `tai-lieu/huong-dan/viet-kich-ban.md`, `tai-lieu/LUAT-KINH-DI.md` |
| Cho nhân vật đi, chạy, ngã, bò, nói, chạm nhau | `tai-lieu/huong-dan/chuyen-dong-v7.md` |
| Thêm người, phòng, đồ vật, động tác | `tai-lieu/huong-dan/them-*.md` |
| Viết kỹ thuật KTxxx | `ky-thuat/HUONG-DAN.md` |
| Nhận việc đang dở | `tai-lieu/huong-dan/tiep-tuc-sau-gian-doan.md` |
| Ai giữ file nào | `tai-lieu/PHAN-VIEC.md` |

## Không được làm
- Không commit khóa, MP4, WAV, model, `node_modules`, `tam/`, `ra/`. Repo công khai.
- Không mặt, giọng người thật, không nhân vật có bản quyền, không máu me cận cảnh, không trẻ em bị hại.
- Không đăng YouTube, không mở PR, không gộp `main`, không force push khi chủ kênh chưa bảo.
- Không dùng `Math.random`, `Date.now` trong phần dựng. Cùng `phim.json` phải ra cùng hình.
- Không tắt, không nới bài thử để qua. Muốn phá luật có chủ ý thì khai `choPhep`, `nin` ngay trong phim.
- Không tự điền cột "Chủ kênh duyệt". Chưa xem, chưa nghe thì ghi CHƯA XEM, CHƯA NGHE.

## Nói "xong" khi
1. `node kinhdi.mjs kiem` và `npm run thu` đạt trên commit đó.
2. Đã mở ảnh hoặc video ra xem, không chỉ đọc số.
3. Trạng thái trong MASTER-MATRIX do `cong-cu/matrix.py` tính, không ai sửa tay.

Mã viết bằng tiếng Việt không dấu, chú thích ngắn nói lý do, commit tiếng Việt.
