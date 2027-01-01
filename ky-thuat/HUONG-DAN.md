# Viết một kỹ thuật

Mỗi nhóm một file `ky-thuat/<nhóm>.js`, `export default [ {...}, ... ]`. `kho.js` tự gom mọi file trong thư mục, không cần đăng ký.
Hàm dùng chung cho nhiều nhóm để ở `ky-thuat/chung.js`.

```js
{ id, ten, truongPhai, nhom, moTa, nguon, thamSo, ap(cx, ts), kiem(truoc, sau, ts, d), viDu,
  mau: { my: { t: 9 }, nhat: { t: 14 } },   // tham số khi thử trên từng phim nền, không bắt buộc
  phimThu: 'my' }                           // ép thử trên một phim, mặc định theo trường phái (chung = cả hai)
```

- Kiểu tham số: `giay so nguyen goc met dB tile` (có min, max), `chon` (kèm mảng `chon`), `bat`, `nguoi`, `thucThe`, `nguoiBatKy`, `vat`, `cua`, `den`, `diem`, `chu`. Bỏ `macDinh` ở kiểu người, thực thể, cửa, đèn thì kho tự lấy cái đầu tiên có trong cảnh. `tuyChon: 1` cho phép thiếu.
- `cx` là `TroLy`. Giờ luôn là giờ cảnh. `cx.loi('…')` để từ chối tham số không dùng được.
- `d` là `Do` (`do.js`): đo trên `truoc` và `sau`. `kiem(truoc, truoc, …)` phải báo lỗi, bài thử kiểm điều này.
- Bài thử chạy mọi giá trị `min`, `max`, `chon`. Giới hạn nào khai thì phải chạy được thật trên phim nền.

| Việc | Hàm |
|---|---|
| Đèn | `cx.den(id).them([[t,k,e]])`, `.doan(t0,t1,[[t, k hoặc hàm(k cũ), e]])` (tự trả lại), `cx.nhay(...)`, `cx.themDen(id, def)`, `cx.cacDen()` |
| Đạo cụ | `cx.vat(id).khoa('goc').them(...)`, `.trangThai(t)`, `.ts({...})`, `cx.themVat(id, 'VD01', [x,y,z,yaw])`, `cx.cacVat('cua')` |
| Người | `cx.nguoi(ten)`: `nhin net tho soi dang giat run dau chop moMat nhamMat an gio cao tay cam di xoay dungChan ranh viTri quanh yawToi` |
| Tiếng | `cx.am(t, id, {vol, tai})`, `cx.doiAm(t0,t1,f)`, `cx.nen(...)`, `cx.nenDoan(t0,t1,dB hoặc null)`, `cx.nhac(...)` |
| Phân cảnh | `cx.phanCanh.tach / rieng / chen / cat / xoa / tai`, `cx.keoGian(t, giây)` |
| Máy | `cx.may(i).doi(f) / day(dich,k) / dat(khoa) / dung()`, `cx.khungMay(t, pos, dich, fov)`, `cx.hau(i, {ev, hat, toiGoc, mo…})` |
| Chỗ đứng | `cx.trong(x,z)`, `cx.thong(a,b)`, `cx.choDung(x,z)` |

Xem bằng mắt: `node cong-cu/to-anh.mjs tam/x.jpg thu/mau/phim-my.json "@kythuat KT001 t=4" 3,4,5` ra tờ ảnh trước/sau.
Ghi kết quả vào `ky-thuat/bang-chung.json`.

Việc nhỏ trên người (mắt, tay, chân) cần nằm trong khung mới có tác dụng: thêm `xem(ts, cx) → { nv, phan: 'mat|tay|nguoi|chan', thay: [điểm], t0, t1 }`. Máy đang có không thấy rõ thì `chung.js` tự chèn một góc máy, và phép đo đòi người xem thấy việc đó ít nhất 60% thời gian. Đạo diễn tắt bằng `gocMay=giu`.

## Lập nhịp cho cả cảnh: `@nhip`
```
@nhip dauHieu=dap1 loDien=27.02 phanUng=27.17 duAm=36.1 giu=dauHieu:300;phanUng:240
```
- Bốn mốc: `dauHieu`, `phanUng`, `loDien`, `duAm`. Giá trị là giờ hoặc tên mốc đang có trong kịch bản. Dấu hiệu phải đến trước lộ diện. Lộ diện trước phản ứng nghĩa là khán giả biết trước nhân vật.
- `giu` là số khung từ mốc đó tới mốc kế tiếp (hoặc tới hết cảnh). Khoảng chờ chính là `giu=dauHieu:…`.
- Máy chèn hoặc rút ở đoạn lặng giữa hai mốc, không cắt ngang bước chân, lời nói, lúc với tay. Người, tiếng, đèn, đạo cụ, hiện tượng, máy quay, nhạc và giờ ảnh bìa phía sau dời cùng nhau.
- Áp sau mọi `@kythuat`, nên giờ ghi trong kỹ thuật vẫn là giờ gốc.
- Không đủ chỗ lặng để rút, mốc không trùng tín hiệu nào, hay thứ tự sai thì báo lỗi.
- Trường mang giờ mới trong phim phải thêm vào `moiGio` của `tro-ly.js`, nếu không nó sẽ đứng yên khi cảnh đổi độ dài.
