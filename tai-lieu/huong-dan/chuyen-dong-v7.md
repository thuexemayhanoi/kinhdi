# Chuyển động V7: dùng thế nào

Phim cũ và phim mới tự hưởng phần lớn V7, không cần khai gì. Chỉ viết lệnh khi kịch bản thật sự cần động tác đó.

## Tự có, không phải viết
- Bước chân: dồn trọng lượng trước khi bước, gót chạm trước, hông vai ngược nhịp, dừng còn đà, xoay người bằng bước chân.
- Mặt: mắt đi trước, rồi đầu, rồi vai. Chớp không đều, nét mặt chuyển dần, hơi lệch hai bên. Chạy xong tự thở dốc.
- Miệng: khẩu hình theo âm của câu thoại, M, B, P có khép môi. Nhạc và tiếng động không làm miệng mở.
- Đứng yên: máy chọn trạng thái theo cảm xúc và tình huống. Đoạn khai `nin` hoặc `kieu=im` thì thân đứng im.
- Tóc, tay áo, gấu áo, váy, khăn theo quán tính, không xuyên người, dựng ngược thứ tự vẫn ra cùng hình.

## Viết khi cần

| Muốn | Lệnh |
|---|---|
| Dáng đi | `@di TÊN x,z kieu=thuong,cham,nhanh,ronren,so,tham,lui,ngang,khap,voi,chay,hoang,bac,le,ma`, thêm `vuot=`, `mat=`, `dau=L` |
| Mang đồ | `@mang TÊN nang=.9 ben=LR` hoặc `vat=id` |
| Ngã, dậy | `@nga TÊN kieu=truoc,sap,sau,nghieng,truot,vap,loang chong=1`, `@dungday TÊN` |
| Bò, trườn, chui | `@bo TÊN x,z kieu=goi,nhanh,lui,chui,truon` |
| Phản ứng | `@phan TÊN kieu=chemieng,bittai,omdau,ne,khung,nintho,run,lui,nghetuong,nhinkhe,lan,hoang tu=điểm` |
| Đứng yên có chủ ý | `@yen TÊN kieu=binh,cho,canhgiac,lo,so,kietsuc,nghe,nghi,tron,soc,im,tat den=` |
| Hai người | `@quayve`, `@doithoai`, `@dicanh`, `@ditheo`, `@chamvai`, `@namtay`, `@keotay`, `@diu`, `@doday`, `@trao`, `@om`, `@day`, `@tranhduong` |
| Thực thể | `@thuc TÊN kieu=troi,cham,khung,theodoi,dautre`, `@di … kieu=ma`, `@bo … kieu=ma` |
| Thấy rõ mặt trong tối | `@denphu tên x,y,z tx,ty,tz tu= den= cuong=` |

`kieu=` chỉ nhận một giá trị. Chi tiết và giới hạn từng lệnh: `tai-lieu/v7/` (`buoc-chan`, `toan-than`, `mat-dung-yen`, `khau-hinh`, `hai-nguoi`, `toc-ao`).

## Dễ sai
- `@day` là **đẩy**, `@dungday` là **đứng dậy**.
- `@an TÊN t=5` mà không có `@hien TÊN t=0` thì người đó ẩn từ đầu cảnh.
- `@doithoai`, `@dicanh`, `@ditheo`, `@tranhduong` viết sau thoại hoặc sau `@di` của người kia.
- `@om`: hai người đứng cách nhau 0,36 đến 0,4 m, mặt đối mặt.
- `@nhin` vào một điểm sát đầu người nhìn làm đầu giật. Đặt điểm xa hơn nửa mét.
- Đổi kiểu đi phải chờ đoạn trước xong. Máy báo "chồng thời gian" kèm giờ xong.
- Đừng viết động tác thừa để "cho có". Cảnh kinh dị cần lúc không ai nhúc nhích.

## Kiểm
```
node kinhdi.mjs lam V701 --den soat              # soát dàn cảnh
node qa/chuyen-dong.mjs ra/V701/V701-854.phim.json   # trượt, lún, khớp nhảy, nắm vật
node qa/v7.mjs --phim V701                       # cổng 20 nhóm, không lấy trung bình
```
Nhóm chưa có phiếu ghi UNTESTED, còn lỗi máy thì HOLD dù điểm phiếu đủ 7. Điểm chỉ điền sau khi đã mở hình ra xem.

Phim thử `V7xx` có `chiKhiGoi: true` nên không lẫn vào lượt dựng thường. Mỗi phim giữ một nhóm động tác, sửa động cơ xong thì chạy lại phim của nhóm đó.
