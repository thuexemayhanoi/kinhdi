// TX01 — 20 giây kiểm thử tiếp xúc, không phải phim: ngồi xuống, đứng dậy, cúi nhặt đèn trên sàn, tựa tay vào tường.
@canh C1 BC01 dai=20 mau=my
@vat ghe1 VD13 1.0,0,2.75,180
@vat den1 VD02 .62,.075,1.72,0
@keo den1.sang 0:0 9.6:0 9.66:1:giu
@nen nha-ngoai-o vol=-8
@vao LAN 1.0 2.28 182 net=binh
@nhin LAN .6,1.1,0 t=0
// ngồi rồi đứng dậy, bàn chân khóa nguyên chỗ
@ngoi LAN ghe1.ngoi t=.6 dai=1.6 den=4.3
@dang LAN DT080 t=2.2 tron=.6 den=4.0
@am go-gian t=3.4 tai=boi.dauBep vol=-8 ten=k1
@nghe LAN t=k1 tu=boi.dauBep muc=.5 dang=0
// cúi nhặt đèn
@nhin LAN den1.dau t=5.9
@di LAN .74,2.00 t=6.0 kieu=cham yaw=198 den=7.2
@tay LAN R den1.than t=7.4 den=8.75 vao=1.05 ra=.4
@cam LAN R den1 t=8.7
@dang LAN DT010 t=8.8 tron=.9
@nhin LAN boi.dauBep t=9.3
// tựa tường nghe ngóng
@di LAN -.20,.50 t=9.9 kieu=ronren yaw=208
@dang LAN DT013 t=14.6 tron=.7
@tua LAN L -.46,1.40,0,0,0,1 t=15.2 den=18.2
@nghe LAN t=15.9 tu=boi.dauBep muc=.5 dang=0
@tho LAN t=16 nhip=22 sau=.6
@giat LAN t=18.0 k=.8 tu=boi.dauBep
@quay S01 may tu=0 den=9.5 khoa=-.95,1.35,1.25,.86,.86,2.15,47
@quay S02 may tu=9.5 den=20 khoa=-1.95,1.5,2.05,-.18,1.0,.40,42
