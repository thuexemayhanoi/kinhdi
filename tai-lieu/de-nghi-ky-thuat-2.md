# Trường dữ liệu mới do Kỹ thuật 2 thêm vào lõi

Tất cả đều tùy chọn. Không khai thì phim chạy như cũ.

| Ở đâu | Trường | Việc | Đọc ở |
|---|---|---|---|
| người, đạo cụ | `hien` | tách thân, bóng, ảnh trong gương | `hinh/hien.js` |
| người | `matSang` | mắt dội đèn hồng ngoại, khóa theo giờ | `hinh/nguoi/nguoi.js` |
| người, `tay` | `duong`, `phap` | bàn tay đi theo đường, như lau kính | `dong-co/dien-xuat.js` |
| đồng hồ | `track.toc` | kim nhanh, chậm, lùi mà không nhảy | `do-vat/dong-ho.js` |
| khung tranh | `tranh: gia-dinh`, `track.bien` | người trong ảnh quay đầu | `do-vat/khung-tranh.js` |
| HT03 | `r`, `dam`, `lau`, `kieu: hoi` | quầng hơi thở, dải kính đã lau | `hien-tuong/kinh-mo.js` |
| phân cảnh | `lap` | giữ một khung trong n khung | `hinh/phim.js` |
| phân cảnh | `hau.*` dạng khóa | `ev`, `hat`, `mi`… đổi theo giờ cảnh | `hinh/phim.js` |
| tiếng | `xl` | lọc, mức, hướng, đi quanh đầu, đuôi ngược, cắt | `am-thanh/xu_ly.py` |
| tiếng | `id: thoai:<mã câu>` | phát lại đúng câu thoại ở chỗ khác | `am-thanh/tron.py` |
| tiếng | `muc`, `pan`, `xa` | đặt thẳng, không tính từ vị trí | `dong-co/bien-dich.js` |
| tiếng, thoại | `vang: rt:<giây>:<ms>` | phòng vang theo thời gian vang và độ trễ đầu | `am-thanh/phong.py` |
| thoại | `cat` | dừng giọng giữa câu | `am-thanh/tron.py` |
| nền | `xl.muc` | nền vào ra theo đường | `am-thanh/tron.py` |
| cảnh | `bus` | cả thế giới lùi xa, trừ tiếng có `xl.trong` | `am-thanh/tron.py` |
| cảnh | `suaAm` | sửa tiếng máy tự sinh theo nguồn, mã, giờ | `dong-co/bien-dich.js` |
| phim | `qa` | nhật ký những gì nhóm QA đã tự sửa | `ky-thuat/qa.js` |

**Đổi hành vi có sẵn:** `nhayCho` giờ đặt lại tóc và vải ngay tại chỗ mới, không kéo lê theo.
