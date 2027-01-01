// US01 — THE SECOND DOOR. Một cảnh liền 37 giây, sáu cú máy nhìn vào cùng một dòng thời gian.
// Người xem biết trước Mia: bức tranh lệch trên mảng tường trống ở cú đầu, tới cú rộng thứ hai chỗ đó là một cánh cửa.
@canh C1 BC01 dai=37 mau=my
@vat den1 VD02
@nen nha-ngoai-o vol=-6
@vao MIA 1.55 1.22 262 cam=L:den1 net=binh
@tho MIA t=0 nhip=14 sau=.35
@soi MIA boi.dauBep t=0
@di MIA -.42,1.12 t=.1 kieu=cham yaw=258
// hai tiếng gõ đầu tiên từ cửa kho
@am go-cua-go t=3.55 tai=boi.sauKho qua=cuaKho vol=-2 ten=go1
@am go-cua-go t=4.1 tai=boi.sauKho qua=cuaKho vol=-3
@nghe MIA t=go1 tu=cuaKho.matTruoc muc=.6 tre=.26
@soi MIA cuaKho.tay t=5.0 dai=.7
@di MIA -1.10,.64 t=5.35 kieu=cham yaw=194
// mở kho: chạm núm, xoay, đẩy, cửa tự trôi nốt theo đà
@nhin MIA cuaKho.tay t=7.3
@tay MIA R cuaKho.tay t=7.75 den=9.75 vao=.65 ra=.45
@keo cuaKho.tay 8.5:0 8.95:55:mem 9.6:52 9.85:0:mem
@di MIA -1.06,.30 t=8.95 kieu=cham yaw=190
@keo cuaKho.goc 9.0:0 9.75:22:vao 11.3:80:ra
// soi từng ngăn: chỉ có giá trống
@soi MIA boi.giaTrong t=9.9 dai=.6
@nhin MIA boi.giaTrong t=9.8
@soi MIA boi.sauKho t=11.2 dai=.7
@nhin MIA boi.sauKho t=11.0
@soi MIA boi.trongKho t=12.3 dai=.6
@nhin MIA boi.trongKho t=12.1
@net MIA nghi t=10.6 k=.6
@tho MIA t=12.2 nhip=13 sau=.6
MIA (t=13.0 net=longo): There's nothing in here.
// có tiếng đáp lại từ chính cái kho trống
@am go-cua-trong t=15.5 tai=boi.sauKho qua=cuaKho vol=1 ten=dap1
@am go-cua-trong t=16.15 tai=boi.sauKho qua=cuaKho vol=1
@am go-cua-trong t=16.8 tai=boi.sauKho qua=cuaKho vol=2 ten=dap3
@giat MIA t=dap1 k=.55 tu=boi.sauKho
@xacnhan MIA t=dap3 dich=boi.sauKho gi=dap muc=.9 dai=5
// bước tới, với núm, lùi ra và kéo cửa đóng lại
@di MIA -1.10,-.06 t=18.4 kieu=cham yaw=190
@nhin MIA cuaKho.tay t=18.9
@tay MIA R cuaKho.tay t=19.25 den=27.0 vao=.6 ra=.55
@di MIA -1.10,.60 t=20.05 kieu=lui yaw=184 den=21.45
@keo cuaKho.goc 19.95:80 21.45:0:mem
@soi MIA cuaKho.matTruoc t=20.4 dai=.8
// giữ cửa, nghe; tưởng đã yên
@nhin MIA cuaKho.matTruoc t=21.8
@tho MIA t=22.2 nhip=25 sau=.7
@tho MIA t=24.6 nhip=15 sau=.7
@net MIA camlang t=21.6 k=.6
@net MIA met t=24.4 k=.5 dai=1.2
// ánh đèn pin dội từ mặt cửa sơn trắng lên má, chỉ trong cú cận: đủ thấy mắt và miệng, phòng vẫn tối
@denphu hatMat -2.05,1.22,-.02 -1.12,1.45,.52 tu=23.7 den=27.03 cuong=1.25 mau=#dcc09a goc=34 tam=2
// cánh cửa thứ hai đã ở đó từ đầu cú máy; núm của nó xoay đúng lúc tay Mia rời núm thật
@ht HT01 cua2 t=21.9 dat=-.10,0,.02,0 cuaNhu=cuaKho tay=27.0:0;27.75:52;28.7:52;29.1:0;29.9:0;30.7:60;33.9:60;34.3:0 goc=32.4:0;34.2:7
@keo tranh.cho 21.8,.34,1.56,0,0 21.85,1.0,1.56,0,0
@keo tranh.roi 21.8:0 21.85:1:giu
@am tay-nam-xoay t=27.02 tai=boi.tayHai vol=-4 dai=.7 ten=xoay2
@nghe MIA t=xoay2+.15 tu=boi.tayHai muc=.95 dau=.55
// không quay ngay: khựng, mắt liếc trước, đầu theo nửa chừng; biết chắc rồi người mới xoay, tay rút về ngực
@net MIA sonhe t=28.0 k=1 dai=.5
@dang MIA DT010 t=27.9 tron=.8 lat=1
@nhin MIA boi.tayHai t=28.35 nhanh=.5
@xoay MIA 138 t=28.75 dai=1.15
@net MIA so t=29.0 k=1 dai=.5
@soi MIA boi.tayHai t=28.8 dai=1.1
@am tay-nam-xoay t=29.92 tai=boi.tayHai vol=-2 dai=.8
@net MIA kinhhoang t=30.6 k=.7 dai=.9
@run MIA t=29 den=37 k=.6
@am ban-le-rit t=32.45 tai=boi.tayHai vol=-6 dai=1.8
@di MIA -1.95,1.05 t=32.3 kieu=lui yaw=96
// tiếng gõ cuối cùng từ cửa kho, ngay sau lưng
@am go-cua-go t=35.0 tai=boi.sauKho qua=cuaKho vol=0
@am go-cua-go t=35.55 tai=boi.sauKho qua=cuaKho vol=0
@am go-cua-go t=36.1 tai=boi.sauKho qua=cuaKho vol=1
@chop MIA t=35.3 den=35.7
@quay S01 boi.rong tu=0 den=7.5
@quay S02 may tu=7.5 den=12.3 khoa=-1.62,1.74,1.62,-1.28,1.24,-.9,41
// nhìn từ trong kho ra: thấy mặt và môi cô lúc nói
@quay S02b boi.tuGia tu=12.3 den=15.15
// quay lại sau vai: khán giả thấy kho trống đúng lúc có tiếng gõ đáp
@quay S02c may tu=15.15 den=17.3 khoa=-1.62,1.74,1.62,-1.28,1.24,-.9,41
@quay S03 boi.tuGia tu=17.3 den=21.9
@quay S04 boi.rong tu=21.9 den=29.7
@quay S05 boi.tayHai tu=29.7 den=31.8 khongNguoi=1
@quay S06 boi.rong tu=31.8 den=37
// kỹ thuật trong thư viện, áp lúc biên dịch
@kythuat KT014 canh=C1
@kythuat KT023 canh=C1
@kythuat KT030 canh=C1 t=24
@kythuat KT140 canh=C1 nv=MIA t=25.8
// lịch nhịp: giữ 36 khung sau tiếng gõ cuối; đổi số này thì người, máy, tiếng tự dời theo
@nhip dauHieu=dap1 loDien=xoay2 phanUng=27.17 duAm=36.1 giu=duAm:36
