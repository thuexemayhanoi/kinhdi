// V708 — CẬN MẶT: 20 giây, sáu cảm xúc nối nhau, không lời. Tắt tiếng vẫn phải đọc được từng nét.
@canh C1 BC00 dai=20 mau=my
@den tran 0:.7
@den trang 0:3.4
@nen nha-ngoai-o vol=-6
@vao MIA .1 .5 20 net=binh
@tho MIA t=0 nhip=14 sau=.35
@nhin MIA 1.0,1.5,2.6 t=0
// tò mò rồi nghi ngờ: nhìn sang cửa
@nhin MIA -.5,1.5,2.6 t=2.4 dau=.6
@net MIA tomo t=2.5 k=1
@net MIA nghi t=4.6 k=1 dai=.6
// lo lắng
@net MIA longo t=7.4 k=1 dai=.7
@nhin MIA -.1,1.35,2.6 t=7.6 nhanh=.8 dau=.6
@tho MIA t=7.6 nhip=19 sau=.5
// sợ
@am go-ket t=10.3 tai=-2.0,0,.2 vol=-4 ten=ket
@nhin MIA -.9,1.6,2.2 t=ket+.15 nhanh=1.5
@net MIA so t=ket+.15 k=1 dai=.35
@tho MIA t=ket+.3 nhip=25 sau=.7
// kinh hoàng
@net MIA kinhhoang t=13.3 k=1 dai=.35
@run MIA t=13.5 den=16.3 k=.55
// nhẹ nhõm
@nhin MIA .6,1.3,2.8 t=16.3 nhanh=.7
@net MIA nhenhom t=16.5 k=1 dai=.9
@tho MIA t=16.5 nhip=10 sau=1
@quay S01 may tu=0 den=20 khoa=.34,1.55,2.1,.10,1.49,.52,14
