// JP01 — CHIẾC GHẾ TRONG PHÒNG TRỐNG. 40 giây, một cảnh liền, năm cú máy tĩnh.
// Không lời. Người xem thấy bóng trước Yuki; kết ở tiếng gỗ rất nhỏ, không hù.
@canh C1 BC11 dai=40 mau=nhat
// cửa hé sẵn một gang: trăng và tiếng ghế lọt qua khe
@vat cuaTruot VD31 0,0,.018,0 mo=.09
@vat cuaTruotTrai VD31 0,0,.018,0 mo=.09
@vat ghe VD30
@nen nha-nhat-cu vol=-4
@vao YUKI -2.55 .66 90 the=DT001 net=binh
@tho YUKI t=0 nhip=13 sau=.35
@nhin YUKI 1.5,1.35,.7 t=0
// ghế đã tự đưa từ trước khi có người nghe thấy
@khoang ghe.ma 0,15.3,7
@di YUKI 0,.52 t=.2 den=3.9 kieu=cham yaw=128
@xoay YUKI 180 t=3.95 dai=.95
@nghe YUKI t=2.3 tu=.0,1.1,-.9 muc=.45 dang=0
// kéo hai cánh cửa, dừng khi thấy
@nhin YUKI 0,1.2,-.3 t=4.7
@tay YUKI L cuaTruotTrai.mep t=5.1 den=7.75 kieu=mo vao=.7 ra=.5
@tay YUKI R cuaTruot.mep t=5.2 den=7.75 kieu=mo vao=.7 ra=.5
@keo cuaTruot.mo 6.1:.09 7.7:.40:vao 8.9:.62:ra
@keo cuaTruotTrai.mo 6.15:.09 7.7:.40:vao 8.8:.58:ra
@nhin YUKI ghe.lung t=6.9
@net YUKI nghi t=7.4 k=.6
// vào phòng, ra sau ghế, giữ lại
@di YUKI -.67,-1.42 t=9.6 qua=-.04,-.20;-.62,-.80 den=13.2 kieu=cham yaw=160
@xoay YUKI 112 t=13.25 dai=.95
@tay YUKI R ghe.lung t=14.6 den=20.4 vao=.8 ra=.6
@khoang ghe.giu 15.4,20.4,1
@dang YUKI DT053 t=14.7 tron=.7 den=20.3
@net YUKI camlang t=15.4 k=.6
@tho YUKI t=16 nhip=10 sau=.3
@dang YUKI DT054 t=20.4 tron=.4 den=21.8
@tho YUKI t=20.6 nhip=12 sau=.7
// ra hành lang, đứng quay lưng với căn phòng
@xoay YUKI 55 t=21.1 dai=.8
@di YUKI -.74,.66 t=22.0 qua=-.64,-.85;-.30,-.35;-.34,.20 den=25.9 kieu=cham yaw=-20
@xoay YUKI 20 t=25.95 dai=.8
@nhin YUKI boi.vuon t=23.0
@net YUKI binh t=22.5 k=.5
// đứng im có chủ ý: khán giả nhìn bóng trên sàn, Yuki không được nhúc nhích
@yen YUKI t=26.6 den=35.4 kieu=im
// bóng người ngồi hiện trên sàn: người xem thấy trước
@ht HT02 bong t=27.2 dang=ngoi cho=boi.bongDau hien=27.2:0;28.8:1
// gỗ nhúc nhích một lần
@khoang ghe.day 35.2,.5
@nghe YUKI t=35.5 tu=ghe.lung muc=.35 dang=0 tre=.45
@net YUKI so t=36.4 k=.55
@tho YUKI t=36.0 nhip=.01 sau=.06
@quay S01 boi.tinh tu=0 den=9.5
@quay S02 boi.nguoc tu=9.5 den=22
@quay S03 boi.tinh tu=22 den=27
@quay S04 boi.nguoc tu=27 den=34.5
@quay S05 boi.tinh tu=34.5 den=40
// kỹ thuật trong thư viện, áp lúc biên dịch: dồn trọng tâm trước bước, nín thở lúc giữ ghế, kết ở chiếc ghế còn lay
@kythuat KT023 canh=C1
@kythuat KT022 canh=C1 t=15.6
@kythuat KT010 canh=C1 vat=ghe
