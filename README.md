# kinhdi

Phim kinh dị

## Kênh YouTube

**[Ma & Kinh Dị – Không Nên Xem, Bí Ẩn](https://youtube.com/@bianmakinhdi)** (`@bianmakinhdi`)

Kể truyện ma Việt Nam và thế giới bằng hoạt hình, từ truyện dân gian đến hồ sơ bí ẩn có thật.

- **Làng Ven Đê:** series truyện ma làng quê, xem theo thứ tự từ Tập 1.
- **Truyện ma Á Đông:** Truyền Kỳ Mạn Lục, Liêu Trai Chí Dị, truyện ma Nhật Bản.
- **Kinh dị kinh điển:** Bàn Chân Khỉ, Carmilla, Edgar Allan Poe.
- **Bí ẩn có thật:** phim tài liệu tái dựng 3D về những hồ sơ chưa có lời giải, sự kiện lịch sử và bí ẩn khoa học.
- **Bí Ẩn Sau Nửa Đêm:** Shorts truyện ma ngắn và trích đoạn phim dài.

Hình ảnh, âm thanh và giọng kể tạo bằng công nghệ AI. Nội dung kinh dị, không phù hợp với trẻ em hoặc người nhạy cảm.

## Phim trường 3D

Viết kịch bản bằng chữ, máy dựng thành phim kinh dị 3D có tiếng. Chạy trên CPU, không cần GPU, không dùng API trả phí.

```
bash cai-dat.sh                          # cài và kiểm phụ thuộc
node kinhdi.mjs kiem                     # soát mọi kịch bản, vài giây
node kinhdi.mjs lam KD00 --rong 854      # dựng bản nháp vào ra/KD00/
node kinhdi.mjs lam US01 --co hd         # bản 1920x1080; --co doc-hd cho Shorts dọc
node kinhdi.mjs xuat --chi US01          # gói MP4, ảnh bìa, phụ đề, mô tả
```

| Phim | Nội dung | Dài |
|---|---|---|
| `US01` The Second Door | kiểu Mỹ: trông nhà một mình, tiếng gõ từ cánh cửa thứ hai | 37 giây |
| `US02` She Left Late | kiểu Mỹ, không lời: soi gương rồi bỏ đi, người trong gương còn đứng lại | 30 giây |
| `JP01` Chiếc ghế trong phòng trống | kiểu Nhật: ghế bập bênh tự đưa, cái bóng ngồi trên ghế trống | 40 giây |
| `KD00`, `TX01` | bài thử chuyển động, tay chân chạm đồ vật | 12 và 20 giây |
| `TG08` | bài thử kỹ thuật dài 8 phút, không phải phim để đăng | 8 phút |

Trong kho: 240 kỹ thuật kinh dị có mã và phép thử riêng, kèm diễn viên, phòng, đồ vật, tiếng động và góc máy. Mục nào đã thử, mục nào mới lên kế hoạch xem ở `MASTER-MATRIX.xlsx`.

- Viết phim mới: `tai-lieu/huong-dan/viet-kich-ban.md`
- Cho nhân vật cử động: `tai-lieu/huong-dan/chuyen-dong-v7.md`
- Cấu trúc mã: `tai-lieu/KIEN-TRUC.md`
- Nguồn tham khảo và giấy phép: `NGUON.md`
- Dựng trên GitHub: sửa `phim/_yeu-cau.json`, đẩy lên, tải phim ở mục Artifacts của workflow `dung`

Video không nằm trong git. Mọi phim đều phải được chủ kênh xem và duyệt trước khi đăng.
