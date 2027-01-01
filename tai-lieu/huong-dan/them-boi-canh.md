# Thêm bối cảnh và đạo cụ

## Bối cảnh: `canh/BCxx.js`
Xuất mặc định một đối tượng:

| Trường | Ý nghĩa |
|---|---|
| `ma, ten, nen` | `nen` là loại sàn, quyết định tiếng bước chân |
| `kich: [x0, x1, z0, z1]` | trong lòng phòng, máy quay không ra ngoài |
| `den` | đèn có tên; `cuong` là mức khi track bằng 1. Đèn nào cũng phải có nguồn nhìn thấy được |
| `vat` | đạo cụ có sẵn: `{ cua1: { loai: 'VD01', dat: [x, y, z, yaw] } }` |
| `can` | tường và khối đặc `[x0, z0, x1, z1, y0, y1]`. Thiếu ở đâu thì QA mù ở đó |
| `diem` | điểm gọi tên trong kịch bản: `boi.sauKho` |
| `dung(S)` | trả `THREE.Group`; `xoa` dọn bộ nhớ |

Rồi thêm một dòng vào `canh/kho.js`.

## Đạo cụ: `do-vat/<tên>.js`
`{ ma, ten, kich, dong(track, ts) → f(t), diem(ten, tt, ts), dung(S, ts) → { g, cap(tt, t) }, can?(ts, tt) }`, thêm vào `do-vat/kho.js`.
- `dong` là hàm thuần của `t`, chạy trong Node. Vật có vật lý thì giải trước cả quãng rồi tra.
- Điểm tay chạm phải có `p`, `truc` (trục thanh nắm) và `phap` (hướng ra khỏi mặt vật). Thiếu `phap` thì bàn tay bị đoán hướng, QA báo `thieu-phap`.

## Kiểm
```
node qa/kiem-ke.mjs --thu --chi BC04,VD52
node qa/truoc.mjs thu/mau/<phim thử>.json
```
Người cao 1,66 m đứng cạnh cửa phải đúng tỉ lệ. Máy ở mọi góc định dùng không được ở trong tường. Sửa vật liệu chung (`hinh/vat-lieu.js`) làm mọi đạo cụ tụt về BUILT cho tới khi thử lại, đó là chủ ý.
