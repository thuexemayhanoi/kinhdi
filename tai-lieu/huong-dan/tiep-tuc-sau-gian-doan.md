# Tiếp tục sau gián đoạn

Mọi bước đều chạy lại được. Không có trạng thái nào chỉ nằm trong đầu phiên trước.

1. Lấy bản mới nhất và cài:
   ```
   git fetch origin studio/kinhdi-3d && git checkout studio/kinhdi-3d && git pull --rebase
   bash cai-dat.sh
   ```
2. Xem đang ở đâu:
   ```
   git log --oneline -20
   node kinhdi.mjs kiem
   python3 cong-cu/matrix.py          # in bảng đếm, ra MASTER-MATRIX.xlsx (tab TIẾN ĐỘ, LỖI, QA)
   ls tai-lieu/bao-cao-*.md           # từng phần đã làm gì, còn lỗi gì
   ```
3. Dựng dở: gọi lại đúng lệnh cũ. Mỗi phân cảnh lưu thành file tên theo mã băm nội dung và mã nguồn dựng. File đủ khung được dùng lại, file hỏng bị xóa và quay lại.
   Muốn chia máy: `node kinhdi.mjs lam US01 --khuc 2/4`, rồi chạy không `--khuc` để ghép.
4. Dựng trên GitHub: sửa `phim/_yeu-cau.json` (tăng `lan` nếu các ô khác giữ nguyên), commit, đẩy. `ma` nhận một phim hoặc danh sách phim. Workflow `dung` cài giọng, chia khúc, ghép, đo, để kết quả ở artifact 14 ngày. Khi `dung.yml` đã có ở nhánh mặc định thì dùng được nút Run workflow.
5. Mục nào trong matrix tụt từ TESTED về BUILT nghĩa là mã của nó vừa đổi: `node qa/kiem-ke.mjs --thu` thử lại đúng những mục đó rồi commit `du-lieu/bang-chung.json`.

Sự cố hay gặp:
| Thấy | Làm |
|---|---|
| `Không thấy Chromium` | `bash cai-dat.sh`, hoặc đặt `KINHDI_CHROME` |
| `ModuleNotFoundError` | `python3 -m pip install -r requirements.txt` |
| Hết dung lượng | xóa `tam/` và `ra/*/canh-*` của cỡ không dùng nữa |
| Đẩy bị từ chối | `git pull --rebase origin studio/kinhdi-3d` rồi đẩy lại; không force push |
| `thieu-giong` | phim vẫn dựng, câu thoại chưa có tiếng; cài giọng theo `am-thanh/` |
