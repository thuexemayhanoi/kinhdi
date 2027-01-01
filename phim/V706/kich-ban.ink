// V706 — BÀN TAY: nắm núm cửa, xoay, đẩy hé, kéo khép, buông, rồi vịn và buông lưng ghế. 15 giây.
@canh C1 BC00 dai=15 mau=my
@vat ghe VD13 -.95,0,1.05,20
@nen nha-ngoai-o vol=-8
@den tran 0:.62 8.1:.62 8.2:.40
@den trang 0:3.4
@den nen 0:2.3
@vao LAN -1.1 .5 110 net=binh
@tho LAN t=0 nhip=14 sau=.4
@nhin LAN cua1.tay t=0
@di LAN .14,-.42 t=.1 kieu=thuong yaw=182
// tay trái nắm núm, vặn, đẩy hé, kéo khép
@tay LAN L cua1.tay t=2.9 den=7.2 vao=.7 ra=.5 nghieng=30
@keo cua1.tay 3.7:0 4.1:52:mem 6.0:50 6.3:0:mem
@keo cua1.goc 4.2:0 5.2:10:mem 6.2:10 7.0:0:mem
@nhin LAN boi.khe t=4.4
@net LAN longo t=4.5 k=.7
@nghe LAN t=5.2 tu=boi.trong muc=.4 dang=0
@net LAN binh t=7.4 k=.7
// buông tay, quay đi, tới vịn lưng ghế rồi buông
@nhin LAN ghe.lung t=7.5
@di LAN -.90,.42 t=7.9 kieu=cham yaw=-5
@tay LAN R ghe.lung t=11.0 den=12.9 vao=.7 ra=.6
@tho LAN t=11.6 nhip=13 sau=.7
@nhin LAN boi.sau t=12.9
@quay S01 may tu=0 den=8.2 khoa=1.75,1.4,-.1,.16,1.05,-.75,36
@quay S02 may tu=8.2 den=15 khoa=.75,1.35,1.75,-.8,1.0,.62,40
