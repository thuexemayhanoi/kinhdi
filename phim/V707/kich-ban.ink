// V707 — ĐỨNG YÊN: 15 giây, nghe ngóng, nín thở, run, rồi thở ra. Trung cảnh, người không rời chỗ.
// Lớp đứng yên tự chọn trạng thái; kịch bản chỉ ghi chuyện xảy ra.
@canh C1 BC00 dai=15 mau=my
@den tran 0:.8
@den trang 0:3
@nen nha-ngoai-o vol=-6
@vao MIA .1 .5 14 net=binh
@tho MIA t=0 nhip=14 sau=.4
@nhin MIA .9,1.35,3 t=0
// tiếng ván ở phía phải sau lưng
@am go-ket t=3.0 tai=-2.2,0,-.6 vol=-6 ten=ket
@nghe MIA t=ket tu=-1.9,1.3,1.6 muc=.6 dang=0 dau=.6
@net MIA longo t=5.6 k=.9 dai=.7
@tho MIA t=5.8 nhip=21 sau=.6
@am go-ket t=7.6 tai=-2.0,0,.2 vol=-3 ten=ket2
@nhin MIA -1.7,1.1,1.6 t=ket2+.2 nhanh=1.3 dau=.7
@net MIA ninhtho t=ket2+.25 k=1 dai=.3
@tho MIA t=ket2+.25 nhip=1.5 sau=.05
@net MIA so t=9.6 k=.9 dai=.6
@run MIA t=9.3 den=12.3 k=.6
@tho MIA t=9.5 nhip=27 sau=.8
// không có gì: thở ra, vai buông
@nhin MIA .5,1.2,3 t=11.9 nhanh=.7
@net MIA nhenhom t=12.1 k=1 dai=.8
@tho MIA t=12.1 nhip=10 sau=1
@quay S01 may tu=0 den=15 khoa=-.15,1.36,2.75,.09,1.24,.45,25
