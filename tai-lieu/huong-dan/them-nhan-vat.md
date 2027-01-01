# Thêm nhân vật

1. Chọn mã còn trống trong `du-lieu/danh-muc/dien-vien.json` (NG) hoặc `thuc-the.json` (TT).
2. Thêm một mục vào `du-lieu/nguoi.json`. Tối thiểu:
   ```json
   "NG04": { "ten": "Chị y tá về muộn", "nu": 1, "cao": 1.63, "voc": "nu", "tuoi": 31 }
   ```
   `voc` là một trong `nam vam gay beo nu gia` (bảng `VOC` ở `hinh/nguoi/xuong.js`). Da, tóc, mắt, quần áo: chép cách ghi của các mục sẵn có, phần đọc ở `hinh/nguoi/`.
3. Thực thể thêm `"thucThe": 1`. Khi đó người không thở, không chớp mắt, được phép quay đầu quá góc, và QA không báo các lỗi giải phẫu.
4. Kiểm:
   ```
   node qa/kiem-ke.mjs --thu --chi NG04
   ```
   Lệnh này cho người đứng 5 giây qua bộ soát rồi dựng một khung. Ảnh nằm trong `tam/kk/anh.json`.
5. Xem ở khung lớn hơn trước khi dùng: cho người đó vào một phim rồi `node cong-cu/anh.mjs <phim.json> tam/xem 1280 720 0:40`.

Chỉ dùng mặt tự nặn. Không lấy mặt người thật, không lấy nhân vật của phim khác.
