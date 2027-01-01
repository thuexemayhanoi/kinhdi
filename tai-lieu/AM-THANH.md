# Âm thanh

Toàn bộ tiếng và nhạc được tính ra bằng numpy, scipy ở 48 kHz. Không dùng file ghi âm. Cùng seed thì ra cùng tiếng. **Chất tiếng CHƯA NGHE bằng tai**: mới kiểm bằng phổ đồ, đường bao và số đo.

## Lệnh

| Việc | Lệnh |
|---|---|
| Trộn phim | `python3 am-thanh/tron.py <phim.json> <thư mục hoặc ra.wav> --stem` |
| Đọc lời | `python3 am-thanh/giong.py <thoai.json> <giong.json> [--khong-nghe-lai] [--lam-lai]` |
| Đo WAV hoặc MP4 | `python3 am-thanh/do.py <file>` (in JSON, `dat` là kết luận) |
| Mẫu cửa đóng, mở | `python3 am-thanh/vat_can.py <thư mục>` |
| Lập lại danh mục | `python3 am-thanh/danh_muc.py` |
| Bài thử | `python3 thu/am_thanh.py [--kem-giong]` |

`tron.py` xuất `tong.wav` và năm stem: `thoai`, `moi-truong`, `dong-bo`, `hieu-ung`, `nhac`. Cộng năm stem lại thì đúng bằng `tong`. Nó cũng ghi số đo (`tron.json`) và phụ đề. Mã thoát 2 nghĩa là có mã tiếng lạ hoặc thiếu WAV đã khai. Câu chưa có giọng chỉ ghi vào `thieuGiong`, phim vẫn trộn.

## Một mục trong `am[]`

`{ t, id, vol, muc, pan, xa, vang, can, ts }`

- `vol` (dB): từ -11 trở lên là lệch so với mức tự nhiên của mã, 0 là tự nhiên. Từ -12 trở xuống là mức thật. Tiếng bộ biên dịch tự sinh (có `pc`) luôn là mức thật. Nền từ -20 trở xuống là LUFS thật.
- `muc` (dB): đặt thẳng độ to của tiếng, thắng `vol`. Cùng thước với `mucDb` trong `danh-muc.json`.
- `pan` -1..1. `xa` tính bằng mét: xa gấp đôi thì nhỏ đi khoảng 4,2 dB, mất tiếng cao, thêm vang.
- `vang`: `kho-nho`, `phong-khach`, `hanh-lang`, `nha-go`, `ngoai-troi`.
- `can`: vật cản. 0 là thoáng, 1 là cửa đóng kín. Nhận một số, `[[giây phim, can], ...]`, hoặc mã cửa (`"cua1"`) để tự theo góc cửa trong cảnh.
- `ts`: tham số riêng của mã. `luc` 0..1 là lực (nhỏ là rón rén), `dai` là giây, `so` và `nhip` là số lần và khoảng cách. Tham số mã không dùng thì có cảnh báo.

`canh.*.nen` nhận mã nền, và cả tiếng có tham số `dai` (ví dụ `u-tram`). Nhạc `im-lang` là hạ nền có chủ ý.

## Mã có sẵn: 93 tiếng, 7 nền, 12 nhạc

Trong ngoặc là tham số. Mô tả từng mã nằm ở `am-thanh/danh-muc.json`. Một số mã chỉ là tên khác của mã có sẵn với tham số riêng, mô tả ghi "Như ...".

- **Bước chân** (7): `buoc-go` (luc, chan), `buoc-chieu` (luc, chan), `buoc-tham` (luc, chan), `buoc-gach` (luc, chan), `buoc-be-tong` (luc, chan), `buoc-go-cu` (luc, chan, ket), `buoc-tran` (luc, chan, ket)
- **Cơ thể** (21): `vai` (luc, dai), `tho-vao` (luc, dai), `tho-ra` (luc, dai, run), `tho-gap` (luc, so, nhip), `nin-tho` (luc), `nuot-khan` (luc), `tim` (luc, so, nhip), `co-nhe` (luc, dai), `tay-cham` (luc), `go-ngon` (luc, so, nhip), `mong-tay-go` (luc, dai), `tay-cham-tuong` (luc), `vai-cham` (luc), `vai-co-vach` (luc, dai), `tho-ra-run` (luc, dai, run), `hoi-tac` (luc, dai), `tho-sau-cua` (luc, dai), `tho-sat-tai` (luc, dai), `tho-sat-kinh` (luc, dai), `tho-trong` (luc, so, nhip), `mau-tai` (luc, so)
- **Cửa, khóa** (15): `tay-nam-xoay` (luc, dai), `tay-nam-nha` (luc, dai), `khoa-cua` (luc), `ban-le-rit` (luc, dai, cao, goc), `cua-khep` (luc), `cua-sap` (luc), `cua-truot` (luc, dai, cu, quang), `rung-tay-nam` (luc, dai), `chia-cham` (luc), `ban-le` (luc, dai, goc), `cua-dap` (luc), `khoa-mo` (luc), `khoa-dong` (luc, dai), `lo-xo-khoa` (luc, dai), `cach` (luc)
- **Gõ cửa** (4): `go-cua-go` (luc, so, nhip), `go-cua-trong` (luc, so, nhip, can), `go-tuong` (luc, so, nhip), `chuong-cua` (luc)
- **Đồ vật** (17): `ghe-ket` (luc, dai, chieu), `go-gian` (luc, nhe), `ong-nuoc` (luc, so), `dong-ho` (luc, dai, nhip), `vat-roi` (luc, loai), `keo-le` (luc, dai), `co-mong` (luc, dai), `rung-kinh` (luc, dai), `xe-giay` (luc, dai), `keo-ghe` (luc, dai), `lan-go` (luc, dai), `vo-go` (luc), `khan-kinh` (luc, dai), `bui-roi` (luc, dai), `nhac-may` (luc), `go-ket` (luc), `go-vo` (luc)
- **Điện** (11): `cong-tac-den` (luc), `cong-tac-tuong` (luc), `den-chay` (luc), `den-ron` (luc, dai, chap), `nhieu-song` (luc, dai), `dien-cup` (luc), `dien-len` (luc), `cong-tac` (luc), `cong-tac-nang` (luc), `o-dien-re` (luc, dai, chap), `cao-tan` (luc, dai)
- **Môi trường** (7): `tu-lanh` (luc, dai, ngat), `gio-khe` (luc, dai, cao), `mua` (luc, dai), `con-trung` (luc, dai), `giot-nuoc` (luc, so, nhip), `sam` (luc, dai, gan), `xe-qua` (luc, dai)
- **Hiện tượng** (8): `thi-tham` (luc, dai), `ha-thanh` (luc, dai), `cu-trieu` (luc), `hut-gio` (luc, dai), `u-tai` (luc, dai), `xuong-rac` (luc, dai), `hong-rung` (luc, dai), `u-tram` (luc, dai, goc)
- **Nhạc cụ gõ, dây** (3): `day-cang` (luc, dai), `furin` (luc, so), `mo-go` (luc, so, nhip, don)
- **Nền lặp liền mạch** (7): `phong-dem` (dai), `nha-ngoai-o` (dai), `nha-nhat-cu` (dai), `mua-ngoai` (dai), `hanh-lang` (dai), `phong-trong` (dai), `phong-ngay` (dai)
- **Nhạc** (12): `im-lang` (ha), `day-tram` (goc), `day-rit` (goc, siet), `col-legno` (goc, mat_do), `piano-lac` (goc, cach), `shakuhachi` (goc, cach), `koto` (goc, cach), `sho` (goc), `riser` (goc), `cu-roi` (goc), `hop-nhac` (goc, cach), `hoi-tinh` (goc)

## Thêm một tiếng

Viết trong `am-thanh/tieng.py`, mã phải nằm ngay đầu dòng vì bộ kiểm phim dò theo dòng:

```python
@tieng("ma-moi", "Tên", "hieu-ung", "do-vat", -28, "Mô tả", ts=dict(luc=.5))
def ma_moi(ts, seed):
    return ...   # mảng một hoặc hai kênh, 48 kHz
```

Số -28 là độ to tự nhiên; thư viện tự cân mức, bỏ thành phần một chiều và vuốt hai đầu. Sau đó chạy `danh_muc.py` rồi `thu/am_thanh.py`.

## Giọng

`python3 am-thanh/giong.py cai en ja vi nghe-lai` cài vào `~/.cache/kinhdi` (khoảng 2,3 GB, đổi chỗ bằng `KINHDI_GIONG`). Phiên bản gói ghim trong `am-thanh/khoa-goi/`, model ghim theo sha256 hoặc commit. Model không nằm trong repo. `giong.py giong` liệt kê giọng, `giong.py may` cho biết bộ nào đã cài.

- `kieu`: `thuong`, `cham`, `so`, `gap`, `yeu`, `thi-tham`, `to`, `het`. Thêm `[nghi 0.8]` trong câu để nghỉ 0,8 giây.
- Có sẵn bản thu thì ghi `wav` trong câu thoại.
- Bộ nghe lại chép lời rồi so với kịch bản, lệch nhiều thì đọc lại. Câu thì thầm được nghe ở bản trước khi đổi thành thì thầm. Vẫn lệch thì ghi `kiem.dungChu: false`.
- Khẩu hình 60 mẫu mỗi giây, `[t, mo, rong, tron, khep, rang, luoi, ham]`; bảng cũ bốn cột vẫn chạy. Giờ từng âm lấy từ chính mô hình giọng (`gio` trong `giong.json`), WAV có sẵn thì căn âm vị vào tiếng. Chi tiết: `tai-lieu/v7/khau-hinh.md`.

## Giấy phép

| Thành phần | Giấy phép | Ở đâu |
|---|---|---|
| Mã tiếng, nhạc, trộn, đo, khẩu hình | tự viết (giữ đỉnh và bảng chữ Việt chuyển từ repo nguồn cùng chủ) | trong repo |
| numpy, scipy, soundfile | BSD | máy |
| Model Kokoro v1.0 | Apache-2.0 | cache |
| kokoro-onnx, pyopenjtalk | MIT | cache |
| misaki | Apache-2.0 | cache |
| phonemizer, espeak-ng (kokoro-onnx cần) | GPL-3.0 | cache |
| VieNeu-TTS v3 Turbo, MOSS codec, sea-g2p | Apache-2.0 | cache |
| faster-whisper, model whisper-small | MIT | cache |

Phần GPL chạy ở tiến trình riêng và không được phát hành kèm repo; đừng chép vào repo. Model VieNeu không công bố rõ người cho giọng mẫu là ai, nên cân nhắc trước khi dùng giọng Việt để kiếm tiền. Âm thanh do AI đọc cần được ghi nhãn khi phát hành.

## Tiếng nào được to tới đâu

Chủ kênh chê bước chân quá to (01/2027). Nguyên nhân: cả phim bị nâng 22 đến 28 dB cho đủ -14 LUFS nên bước chân to ngang cú gõ cửa. Từ đó mỗi hạng tiếng có trần nâng riêng trong `tron.py`:

| Hạng | Trần nâng | Độ to điển hình trong bản cuối |
|---|---|---|
| Cú do người viết đặt, nhạc | 24 dB, hơn nếu còn dư đỉnh | -9 đến -17 LUFS |
| Lời thoại | 9 dB | khoảng -11 đến -14 LUFS |
| Cửa, tay nắm, ghế tự sinh | như trên, đặt thấp hơn 8 dB | -17 đến -25 LUFS |
| Bước chân, vải, hơi thở | 7 dB | -34 đến -44 LUFS |
| Nền | tới -34 LUFS nếu phim có lời, -32 nếu không lời | như trần |

Bước chân còn đổi theo mặt sàn (`nenTai` của bối cảnh), giày và cách đi (`mucBuoc` trong `bien-dich.js`). Muốn một tiếng cơ thể thật rõ có chủ ý thì ghi `muc` cho nó, khi đó nó không bị ghìm. `tron.json` mục `cuDong` ghi độ to đo riêng; `qa/sau.py` báo `[cu-dong-to]` nếu trung vị trên -32 LUFS, hoặc bước đứng riêng cách chỗ to nhất phim dưới 10 dB.

## Giới hạn

- Phim không lời thì thấp hơn -14 LUFS, có chủ ý. YouTube không tự vặn to phim nhỏ.
- Phim 8 phút trộn mất khoảng 2 phút và cần chừng 4 GB RAM.
- Cửa là mô hình đơn giản: truyền qua cánh, lọt khe, và phần mở. Không tính hình phòng hay đường vòng qua phòng khác.
