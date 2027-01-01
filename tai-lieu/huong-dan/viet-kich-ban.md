# Viết kịch bản

Mỗi phim là thư mục `phim/<MÃ>/` gồm `cau-hinh.json` và `kich-ban.ink` (hoặc `.yarn`). Mã có dạng hai chữ hai số, ví dụ `US03`.

```json
{ "ma": "US03", "ten": "Four Seconds Ahead", "nguon": "kich-ban.ink", "seed": 5, "fps": 24, "truongPhai": "my", "ngonNgu": "en", "vai": { "LAN": { "nguoi": "NG01" } } }
```

Ví dụ chạy được (bài thử `thu/huong-dan.test.js` biên dịch đúng đoạn này):
```ink
@canh C1 BC00 dai=9 mau=my
@vat den1 VD02
@nen phong-dem vol=-8
@vao LAN .9 1.2 205 cam=R:den1 net=longo
@nhin LAN cua1.tay t=0
@di LAN .15,-.36 t=.4 kieu=ronren yaw=182
@am go-cua-trong t=4.4 tai=boi.trong qua=cua1 vol=-4 ten=go1
@nghe LAN t=go1 tu=cua1.matTruoc muc=.7
LAN (t=6.6 net=so): Is someone there?
@quay S01 may tu=0 den=4.5 khoa=2.5,1.4,2.3,.2,.95,-.3,40
@quay S02 MQ12 tu=4.5 den=9
```

## Luật viết
- Giờ tính bằng giây của cảnh. Viết được số (`t=3.5`), mốc đã đặt tên (`t=go1`, `t=go1+.4`), hoặc cộng thêm từ việc trước của người đó (`t=+.5`).
- `ten=` đặt tên cho một mốc. Cho phản ứng bám theo mốc của tiếng, sau này dời tiếng thì người dời theo.
- Điểm: `cua1.tay`, `LAN.mat`, `boi.khe` hoặc tọa độ `x,y,z` viết liền. Mét, trục y hướng lên. Yaw 0 là nhìn về +z, góc bằng độ.
- Lời thoại: `TÊN (t=… net=…): câu nói`.

## Lệnh
| Nhóm | Lệnh |
|---|---|
| Cảnh | `@canh MÃ BCxx dai= mau=` · `@vat id VDxx x,y,z,yaw` · `@nen id vol=` · `@moc tên giờ` |
| Người vào, ra | `@vao TÊN x z yaw cam=R:den1 the=DT011 net=` · `@an TÊN t=` · `@hien TÊN t=` |
| Đi đứng | `@di TÊN x,z t= kieu=thuong,cham,ronren,lui,voi,le,ma yaw= qua= den=` · `@xoay TÊN yaw t= dai=` · `@ngoi TÊN ghe.ngoi t= den=` |
| Tay | `@tay TÊN L điểm t= den= vao= ra=` · `@cam TÊN R vật t=` · `@tha TÊN R t=` · `@tua TÊN L x,y,z,nx,ny,nz` |
| Diễn | `@dang TÊN DTxxx t= tron=` · `@nhin TÊN điểm t= nhanh=` · `@soi TÊN điểm t=` (đèn pin) · `@net TÊN so t= k=` · `@tho TÊN t= nhip= sau=` · `@run` · `@chop` · `@dau` |
| Ngã, bò, phản ứng, hai người | xem `chuyen-dong-v7.md` cùng thư mục |
| Phản ứng trọn gói | `@nghe` · `@do` · `@dodu` · `@xacnhan` · `@giat` · `@hoitinh` |
| Đồ vật, đèn | `@keo cua1.goc 7:0 8.5:16:mem` · `@den tran 0:1 5:.2` · `@nhay tran t= den= kieu=hong,nen,tat` |
| Chuyện lạ | `@ht HTxx id t= den= …` · `@kythuat KTxxx t= …` · `@su loại ai gì t=` |
| Nhịp | `@nhip dauHieu=dap1 loDien=xoay2 phanUng=27.17 duAm=36.1 giu=duAm:36` khai bốn mốc của một cú sợ; `giu` là số khung giữ thêm sau mốc, mọi thứ phía sau tự dời. Cần ít nhất hai mốc, dấu hiệu đứng trước lộ diện. Ví dụ: cuối `phim/US01/kich-ban.ink` |
| Tiếng | `@am id t= tai= qua= vol= ten=` · `@nhac id t= den=` |
| Máy | `@quay S01 MQxx tu= den=` hoặc `@quay S01 may khoa=x,y,z,tx,ty,tz,fov>…` |

`kieu=` chỉ nhận một giá trị. Nguồn sự thật của cú pháp là `dichLenh` trong `dong-co/bien-dich.js`; mã sai báo số dòng.

## Vòng làm việc
1. `node kinhdi.mjs lam US03 --den soat` biên dịch và soát, vài giây. Sửa hết LỖI, đọc từng dòng lưu ý.
2. `node cong-cu/anh.mjs ra/US03/US03-854.phim.json tam/us02 854 480 0:20 1:60` xem vài khung.
3. `node kinhdi.mjs lam US03` dựng nháp có tiếng, đọc `*.qa-sau.json`, mở tờ khung `*.qa-sau.jpg`.
4. Xem và nghe hết phim, chấm vào `phim/US03/danh-gia.json`. Điểm chỉ có hiệu lực với đúng bản đã chấm.
5. `node kinhdi.mjs lam US03 --rong 1920` bản phát hành.

QA báo nhầm một việc cố ý thì khai trong phim: `nin` cho người đứng im, `choPhep` cho phân cảnh. Đừng nới ngưỡng chung.
