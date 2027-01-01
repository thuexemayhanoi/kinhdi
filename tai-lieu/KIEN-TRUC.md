# Kiến trúc phim trường kinh dị 3D

Hợp đồng chung giữa các phần. Ai sửa định dạng ở đây thì sửa luôn mã và bài thử liên quan.

## Quy ước
- Đơn vị mét, giây. Trục y hướng lên. Người quay yaw = 0 thì mặt nhìn +z, tay trái ở +x. Góc trong kịch bản và `phim.json` là độ, trong mã là radian.
- Mọi hàm tất định: cùng `phim.json` cho cùng khung hình trên mọi máy. Cấm `Math.random`, `Date.now`; dùng `hatGiong(seed)`, `nhieu(t, s)` trong `hinh/nen.js`.
- Phần tính toán (xương, diễn xuất, đạo cụ, máy quay, ánh sáng theo thời gian) chạy được trong Node, không cần WebGL. Chỉ phần dựng lưới cần trình duyệt. Nhờ vậy QA đo được khớp xương mà không cần đoán từ điểm ảnh.
- Tên biến tiếng Việt không dấu. Chú thích ngắn, nói lý do.

## Luồng
`phim/<MÃ>/cau-hinh.json + kich-ban.ink` → `dong-co/bien-dich.js` (Ink/Yarn → lệnh → phim) → áp kỹ thuật `ky-thuat/` → `phim.json` → kiểm tra → khung thô → quay từng phân cảnh (`cong-cu/quay.mjs` + `hinh/phim.js`) → tiếng (`am-thanh/`) → ghép → QA → `ra/<MÃ>/`.

## phim.json
```jsonc
{ "phienBan": 1, "ma": "KD00", "ten": "...", "fps": 24, "seed": 7, "truongPhai": "my|nhat", "khung": 288, "dai": 12,
  "vai": { "LAN": { "nguoi": "NG01", "giong": "en-nu-1", "hs": {} } },
  "canh": { "C1": {                      // một cảnh = một dòng thời gian liên tục; các phân cảnh chỉ là cửa sổ nhìn vào
      "boi": "BC01", "dai": 12, "khiQuyen": { "toi": 1, "suong": 0.02, "mauSac": "lanh" },
      "nguoi": { "LAN": {
          "dat": [x, z, yaw], "an": [[t, 0|1]],
          "di":   [{ "t0", "t1", "den": [x,z], "qua": [[x,z]], "kieu": "ronren|thuong|lui|voi|ma", "yaw": 90, "don": 0.35 }],   // don: dồn trọng tâm sang chân trụ trước bước đầu bao lâu
          "xoay": [{ "t0", "t1", "yaw": 180 }],
          "dang": [{ "t", "ma": "DT001", "tron": 0.3, "toc": 1, "k": 1, "den": 5.2, "tu": 0, "lat": 0 }],   // tu: bắt đầu từ giây nào của động tác; toc 0 = đứng hình ở đó; lat: lật trái phải
          "nhin": [{ "t", "dich": [x,y,z] | "cua1.tay" | "MAI.mat" | null, "nhanh": 1, "dau": 1 }],
          "tay":  [{ "ben": "R", "t0", "t1", "dich": "cua1.tay", "kieu": "nam|mo|long", "vao": 0.4, "ra": 0.35 }],
          // kieu nam = nắm thanh, mo = áp lòng bàn tay, long = cầm hờ; ngonLen 1: ngón hướng lên; tua 0..1: dồn sức vào tay, dùng cho tựa tường
          "ngoi": [{ "t", "den", "dich": "ghe1.ngoi" }],   // hạ hông vào mặt ghế, hai bàn chân khóa sàn
          "cam":  [{ "t", "ben": "R", "vat": "den1" | null }],
          "net":  [{ "t", "ten": "so", "k": 0.6, "dai": 0.4 }],
          "tho":  [{ "t", "nhip": 14, "sau": 0.5 }],
          "giat": [{ "t", "k": 1, "tu": [x,y,z] }], "run": [{ "t0","t1","k" }],
          "dau":  [{ "t", "goc": [cúi, quay trái, nghiêng], "dai": 0.5, "den": 6 }],   // ép góc đầu, độ
          "soi":  [{ "t", "dich", "dai": 0.5, "tuTay": 1 }], "chop": [4.2, { "t0","t1","kieu": "mo", "k": 0 }],
          "gio":  [[t cảnh, t diễn, "deu"|"giu"|"nghi"]],   // đồng hồ riêng: khựng, tua ngược, giật khung; "nghi" = đoạn này chạy giờ thường
          "nhayCho": [{ "t", "dat": [x, z, yaw] }],         // dời chỗ tức thì, dùng đúng lúc cắt cảnh hoặc lúc bị che
          "nga":  [[t, [độ về trước, độ sang bên], "mem"]], // cả thân đổ quanh bàn chân như cột (thực thể)
          "cao":  [[t, mét, "mem"]] } },                    // nhấc gốc khỏi sàn
      "vat": { "cua1": { "loai": "VD01", "dat": [x,y,z,yaw], "ts": {}, "track": { "goc": [[t, độ, "mem"]], "tay": [[t, độ, "mem"]] } } },
      "den": { "tran": [[t, mức, "deu"]] }, "nhay": [{ "den": "tran", "t0", "t1", "kieu": "hong|nen|tat", "k": 0.5 }],
      "hienTuong": [{ "ma": "HT01", "id": "ht1", "t0", "t1", "ts": {} }],
      "am": [{ "t", "id": "go-cua-go", "vol": 0, "tai": [x,y,z] | "cua1", "ts": {}, "ngheThay": ["LAN"] }],
      "nen": [{ "t0","t1","id": "phong-dem","vol": 0 }],
      "suKien": [{ "t", "loai": "nghe|thay|cham|tha|lo-dien", "ai": "LAN", "gi": "ht1", "nguyenNhan": "sk3" }] } },
  "phanCanh": [{ "id": "S01", "canh": "C1", "tu": 0, "den": 12, "n": 288, "k0": 0,
                 "may": { "khoa": [[t, px,py,pz, tx,ty,tz, fov, nghieng, net]], "e": "mem", "lac": 0.1, "ma": "MQ01" },
                 "hau": { "hat": 1, "toiGoc": 1, "phoi": 0, "may": null } }],
  "thoai": [{ "id": "L01", "canh": "C1", "t": 14, "nv": "LAN", "chu": "...", "ngonNgu": "en", "giong": "...", "wav": null, "dai": 1.4, "khau": [[t, mo, rong, tron]] }],
  "nhac": [{ "t0","t1","id","vol" }],        // giờ phim
  "am":   [{ "t", "id", "vol", "pan", "xa", "vang", "ts" }],   // giờ phim, bộ biên dịch tự sinh từ canh.am + chân + cửa
  "kyThuat": [{ "id": "KT001", "canh": "C1", "ts": {} }] }
```
`t` trong `canh.*` là giờ của cảnh. `t` trong `thoai/am/nhac` cấp phim: `am`, `nhac` là giờ phim, `thoai.t` là giờ cảnh (kèm `tPhim` do bộ biên dịch điền).

## Mô-đun
| Phần | File | Xuất ra |
|---|---|---|
| Toán | `hinh/nen.js` | `V, cl, lerp, ss, EASE, nhieu, hatGiong, h1` |
| Xương | `hinh/nguoi/xuong.js` | `class Xuong { xuong(P, goc, yaw) → J; ik; huongTay; vatCan; vatCanTren }`, `day, tronP, guong, DUNG, VOC` |
| Diễn xuất | `dong-co/dien-xuat.js` | `new DienXuat(track, hoSo, tra)` → `.luc(t)` trả `{ P, goc, yaw, J, net, nhin, chop, tho, khau }` |
| Lớp diễn V7 | `dong-co/lop/*.js`, gom ở `dong-co/lop/kho.js` | `{ ten, lenh, chuanBi, truoc, giai, sau }`: bước chân, toàn thân, đứng yên, tương tác, mắt, khẩu hình. Chỉ phụ thuộc track và `t`, không nhớ khung trước |
| Đo V7 | `qa/v7.mjs`, `qa/v7/*.mjs`, phiếu `du-lieu/qa-v7/<nhóm>.json` | cổng 20 nhóm, không lấy trung bình |
| Khớp | `hinh/nguoi/khop.js` | thêm khớp dẫn xuất (thắt lưng, xương đòn, đốt cổ, gót, mũi chân) từ `J` mà không đổi bộ xương gốc; `doKhop(J)` góc từng khớp, `quaTam(r)` khớp vượt tầm, `dayKhoiThan` tay lấn thân |
| Lưới người | `hinh/nguoi/nguoi.js` | `class Nguoi { constructor(S, hoSo); dung(dx, t, tDau); xoa() }` với `dx` là `DienXuat` |
| Hồ sơ người | `du-lieu/nguoi.json` | `{ NG01: { ten, nu, cao, voc, tuoi, da, mat, toc, ao, ... } }` |
| Đạo cụ | `do-vat/<tên>.js`, gom ở `do-vat/kho.js` | `{ ma, ten, kich: [dx,dy,dz], dong(track, ts, dai) → f(t) trạng thái, diem(ten, tt, ts) → { p, truc, phap }, dung(S, ts) → { g, cap(tt, t) }, can?(ts, tt) → hộp }` |
| Bối cảnh | `canh/<MÃ>.js`, gom ở `canh/kho.js` | `{ ma, ten, den: {...}, vat: {...}, can: [[x0,z0,x1,z1,y0,y1]], diem: {...}, nen: 'san-go', dung(S) → Group }` |
| Hiện tượng | `hien-tuong/<tên>.js`, gom ở `hien-tuong/kho.js` | `{ ma, ten, phamVi, dung(S, ts, cx) → { g, cap(u, t) }, doVao }` |
| Máy quay | `dong-co/may-quay.js` | `mayLuc(may, t)`, `KIEU_MAY[ma](cx, ts) → khoa` |
| Sân khấu | `hinh/san-khau.js` | `taoSanKhau({W,H})` → `{ scene, camera, renderer, den, cam, ve }` |
| Kỹ thuật | `ky-thuat/<nhóm>.js`, gom ở `ky-thuat/kho.js` | xem dưới |

Điểm gọi tên trong thế giới: `cua1.tay` (đạo cụ.điểm), `LAN.mat|nguc|tayR`, `boi.khe` (điểm của bối cảnh). Hàm `tra(ten, t)` trả `{ p:[x,y,z], truc, phap }`.

Điểm tiếp xúc của đạo cụ: `p` là tâm chỗ nắm, `truc` là trục thanh nắm (phía ngón cái), `phap` là pháp tuyến hướng ra khỏi mặt vật về phía người.

`hinh: { loai: 'tru|cau', r, dai }` cho ngón tay biết phải khép tới cỡ nào. `phap` nhìn theo hướng lòng bàn tay áp vào: muốn đẩy mép cửa trượt thì dùng điểm `mep`, không dùng hõm kéo.

`luc(t)` của diễn viên còn trả `bam.L|R = { dich, w }` (đang giữ gì, mức giữ), `ngoi` (0..1), `chan`. Bóng, ảnh gương và bản sao phải dùng `nhipCua` để đi cùng nhịp với chủ.

Ánh điểm trong mắt đọc mức đèn quanh mặt, nên mọi lớp vẽ người phải cập nhật sau khi đèn đã vào chỗ của khung đó. Làm trước là hình phụ thuộc thứ tự dựng khung.

`gocPhu` trong `cau-hinh.json`: `{ "<tên>": { canh, tu, den, khoa: [x,y,z, tx,ty,tz, fov], hau } }`, dựng thêm một góc máy từ cùng dòng thời gian, ra `<MÃ>-<rộng>-<tên>.mp4`.

`khungDoc` trong `cau-hinh.json`: máy riêng cho bản 9:16, `{ "S01": [px,py,pz, tx,ty,tz, fov], "goc.<tên góc phụ>": [...] }`. Ghi nhiều khóa thì chia đều trong cú. Chỉ thay máy, diễn xuất và số khung giữ nguyên. Mã lạ báo lỗi. Cú không khai thì dùng máy `boi.*` có `doc`, hoặc máy MQ tự dàn theo `tile`.

Cỡ khung đặt sẵn (`du-lieu/co-khung.json`): `--co nhap | hd | doc-nhap | doc-hd`; `hd` là 1920x1080, `doc-hd` là 1080x1920. `chiKhiGoi: true` trong `cau-hinh.json`: phim chỉ dựng, xuất khi gọi đúng mã.

Đèn của bối cảnh: `{ loai: 'diem|chum|huong|vom', p, huong|den, mau, cuong, tam, goc, mem, bong }`; `cuong` là mức khi track = 1.

Đèn cầm tay (`camTay`, loại `chum`) tự có ánh hắt lại: chín tia trong chùm tìm chỗ rọi trúng, từ đó tỏa ngược nửa cầu về người cầm, cường độ tính từ quang thông và độ phản xạ .5 (`hatLai` trong `hinh/phim.js`). Kịch bản không phải khai gì.

## Kỹ thuật (`ky-thuat/`)
Kỹ thuật chạy lúc biên dịch, nhận phim và sửa dữ liệu. Dữ liệu sửa ra phải là thứ bộ dựng thật sự đọc.
```js
{ id: 'KT001', ten, truongPhai: 'my|nhat|chung', nhom, moTa,
  nguon: { repo, duong, giayPhep, kieu: 'chuyen-the|y-tuong|tu-viet' },
  thamSo: { t: { kieu: 'giay', macDinh: 2, min: 0 }, ... },
  ap(cx, ts) {},                 // cx: trợ lý sửa phim, xem ky-thuat/tro-ly.js
  kiem(truoc, sau, ts, do) {},   // trả mảng lỗi; đo bằng số, không chỉ xem có gọi hàm
  viDu: '@kythuat KT001 t=4.2 nv=LAN' }
```

## Lệnh thô cho vật có vật lý
`@khoang ghe.ma 0,15.3,7` ghi thẳng bộ số vào track, số đầu là giờ hoặc mốc. Ghế `VD30`: `ma` [t0, t1, biên độ độ] tự đưa, `giu` [t0, t1, độ cứng] có tay giữ, `day` [t, N·s] một cú đẩy. Ghế tự phát tiếng kẹt và lăn theo chuyển động đã giải.

## Hợp đồng tiếng
- `am[].can`: 0..1, hoặc `[[giờ phim, can], …]`, hoặc mã cửa. 1 = bị chắn kín.
- `am[].vol`: từ −11 trở lên là tương đối so với mức tự nhiên của tiếng đó; từ −12 trở xuống là mức tuyệt đối. Tiếng tự sinh có `pc` luôn là tuyệt đối. `am[].muc` (dB) ghi đè `vol`.
- Nền từ −20 trở xuống là LUFS thật.
- `thoai[].kieu`: thuong, cham, so, gap, yeu, thi-tham.
- `giong.py` luôn thoát mã 0 để phim vẫn dựng được khi thiếu giọng; muốn biết giọng đọc đúng chữ chưa thì đọc `kiem.dungChu`.
Chi tiết: `tai-lieu/AM-THANH.md`.
