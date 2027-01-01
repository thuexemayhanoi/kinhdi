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

Đèn của bối cảnh: `{ loai: 'diem|chum|huong|vom', p, huong|den, mau, cuong, tam, goc, mem, bong }`; `cuong` là mức khi track = 1.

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
