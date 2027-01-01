// TG08 — BẢN THỬ KỸ THUẬT, KHÔNG PHẢI PHIM. 12 cảnh x 40 giây = 480 giây = 11520 khung, 48 phân cảnh.
// Mục đích: kiểm tra lịch, số khung, chia khúc, ghép. Diễn xuất chỉ đủ để mỗi khung có việc đang xảy ra. Không có cốt truyện.
// 01. hành lang: đi vào, thử núm cửa kho, nhìn lại (lệch giờ 0.5 s)
@canh C01 BC01 dai=40 mau=my
@nen nha-ngoai-o vol=-8
@vao LAN 1.55 1.22 262 net=binh
@tho LAN t=0 nhip=14 sau=.4
@di LAN -.42,1.12 t=0.5 kieu=cham yaw=258
@di LAN -1.10,.64 t=9.5 kieu=cham yaw=182
@nhin LAN cuaKho.tay t=12.5
@tay LAN R cuaKho.tay t=14.5 den=16.8 vao=.7 ra=.5
@keo cuaKho.tay 15.4:0 15.8:50 16.4:50 16.7:0
@xoay LAN 96 t=18.5 dai=1.2
@nhin LAN boi.tuongTrong t=18.5
@di LAN -.3,1.25 t=21.5 kieu=cham yaw=90
@nhin LAN boi.cuaBep t=26.5
@quay T01A boi.rong tu=0 den=11
@quay T01B boi.dauBep tu=11 den=19.25
@quay T01C boi.rong tu=19.25 den=30
@quay T01D boi.cuaHai tu=30 den=40
// 02. tầng hầm: kéo dây đèn, xem máy sấy (lệch giờ 0.5 s)
@canh C02 BC02 dai=40 mau=my
@nen nha-ngoai-o vol=-8
@vao LAN .9 1.3 215 net=binh
@tho LAN t=0 nhip=14 sau=.4
@di LAN .22,.68 t=0.5 kieu=thuong yaw=180
@nhin LAN denTran.day t=0.5
@tay LAN R denTran.day t=3.5 den=5.5 vao=.8 ra=.5
@keo denTran.sang 4.7:1 4.75:.15:giu 5.4:.15 5.45:1:giu
@nhin LAN boi.cuaMaySay t=7.5
@di LAN .9,-1.05 t=10.5 kieu=cham yaw=170
@keo mayGiat.rung 12.5:0 14.5:1 20.5:1 22.5:0
@xoay LAN 20 t=20.5 dai=1.2
@nhin LAN boi.gocToi t=22.5
@di LAN .9,.5 t=24.5 kieu=cham yaw=20
@quay T02A boi.rong tu=0 den=8
@quay T02B boi.tuThang tu=8 den=21
@quay T02C boi.rong tu=21 den=29.5
@quay T02D boi.khePhiaSau tu=29.5 den=40
// 03. phòng khách: tắt đèn cây, ra sau sofa (lệch giờ 0.5 s)
@canh C03 BC03 dai=40 mau=my
@nen nha-ngoai-o vol=-8
@vao LAN 1.9 -1.75 -90 net=binh
@tho LAN t=0 nhip=14 sau=.4
@di LAN .78,-1.72 t=0.5 kieu=thuong yaw=-90
@nhin LAN denCay.day t=0.5
@tay LAN R denCay.day t=3.7 den=5.3 vao=.8 ra=.5
@keo denCay.sang 4.7:1 4.75:0:giu 17.5:0 17.6:1:giu
@nhin LAN boi.manHinh t=7.5
@di LAN 1.85,-1.72 t=10.5 kieu=cham yaw=60
@di LAN 1.62,0 t=15.5 kieu=cham yaw=-90
@nhin LAN boi.khungCua t=21.5
@nhin LAN boi.manHinh t=25.5
@xoay LAN -40 t=32.3 dai=1.4
@nhin LAN boi.khungCua t=34.8
@quay T03A boi.rong tu=0 den=9.5
@quay T03B boi.tuTivi tu=9.5 den=20
@quay T03C boi.rong tu=20 den=31
@quay T03D boi.tuTivi tu=31 den=40
// 04. nhà Nhật: đi ngang cửa trượt, nhìn ghế (lệch giờ 0.5 s)
@canh C04 BC11 dai=40 mau=nhat
@nen nha-nhat-cu vol=-8
@vat cuaTruot VD31 0,0,.018,0 mo=.62
@vat cuaTruotTrai VD31 0,0,.018,0 mo=.58
@vat ghe VD30
@vao YUKI -2.55 .66 90 the=DT001 net=binh
@tho YUKI t=0 nhip=13 sau=.4
@nhin YUKI 1.5,1.35,.7 t=0
@khoang ghe.ma 0.5,30,7
@di YUKI 0,.52 t=0.5 kieu=cham yaw=128
@xoay YUKI 180 t=8.5 dai=1.2
@nhin YUKI ghe.lung t=9.5
@xoay YUKI 90 t=18.5 dai=1.2
@nhin YUKI boi.vuon t=20.5
@di YUKI .9,.62 t=24.5 kieu=cham yaw=90
@quay T04A boi.tinh tu=0 den=11
@quay T04B boi.nguoc tu=11 den=19.25
@quay T04C boi.tinh tu=19.25 den=30
@quay T04D boi.nguoc tu=30 den=40
// 05. hành lang: đi vào, thử núm cửa kho, nhìn lại (lệch giờ 1.25 s)
@canh C05 BC01 dai=40 mau=my
@nen nha-ngoai-o vol=-8
@vao LAN 1.55 1.22 262 net=binh
@tho LAN t=0 nhip=14 sau=.4
@di LAN -.42,1.12 t=1.25 kieu=cham yaw=258
@di LAN -1.10,.64 t=10.25 kieu=cham yaw=182
@nhin LAN cuaKho.tay t=13.25
@tay LAN R cuaKho.tay t=15.25 den=17.55 vao=.7 ra=.5
@keo cuaKho.tay 16.15:0 16.55:50 17.15:50 17.45:0
@xoay LAN 96 t=19.25 dai=1.2
@nhin LAN boi.tuongTrong t=19.25
@di LAN -.3,1.25 t=22.25 kieu=cham yaw=90
@nhin LAN boi.cuaBep t=27.25
@quay T05A boi.rong tu=0 den=8
@quay T05B boi.dauBep tu=8 den=21
@quay T05C boi.rong tu=21 den=29.5
@quay T05D boi.cuaHai tu=29.5 den=40
// 06. tầng hầm: kéo dây đèn, xem máy sấy (lệch giờ 1.25 s)
@canh C06 BC02 dai=40 mau=my
@nen nha-ngoai-o vol=-8
@vao LAN .9 1.3 215 net=binh
@tho LAN t=0 nhip=14 sau=.4
@di LAN .22,.68 t=1.25 kieu=thuong yaw=180
@nhin LAN denTran.day t=1.25
@tay LAN R denTran.day t=4.25 den=6.25 vao=.8 ra=.5
@keo denTran.sang 5.45:1 5.5:.15:giu 6.15:.15 6.2:1:giu
@nhin LAN boi.cuaMaySay t=8.25
@di LAN .9,-1.05 t=11.25 kieu=cham yaw=170
@keo mayGiat.rung 13.25:0 15.25:1 21.25:1 23.25:0
@xoay LAN 20 t=21.25 dai=1.2
@nhin LAN boi.gocToi t=23.25
@di LAN .9,.5 t=25.25 kieu=cham yaw=20
@quay T06A boi.rong tu=0 den=9.5
@quay T06B boi.tuThang tu=9.5 den=20
@quay T06C boi.rong tu=20 den=31
@quay T06D boi.khePhiaSau tu=31 den=40
// 07. phòng khách: tắt đèn cây, ra sau sofa (lệch giờ 1.25 s)
@canh C07 BC03 dai=40 mau=my
@nen nha-ngoai-o vol=-8
@vao LAN 1.9 -1.75 -90 net=binh
@tho LAN t=0 nhip=14 sau=.4
@di LAN .78,-1.72 t=1.25 kieu=thuong yaw=-90
@nhin LAN denCay.day t=1.25
@tay LAN R denCay.day t=4.45 den=6.05 vao=.8 ra=.5
@keo denCay.sang 5.45:1 5.5:0:giu 18.25:0 18.35:1:giu
@nhin LAN boi.manHinh t=8.25
@di LAN 1.85,-1.72 t=11.25 kieu=cham yaw=60
@di LAN 1.62,0 t=16.25 kieu=cham yaw=-90
@nhin LAN boi.khungCua t=22.25
@nhin LAN boi.manHinh t=26.25
@xoay LAN -40 t=33.05 dai=1.4
@nhin LAN boi.khungCua t=35.55
@quay T07A boi.rong tu=0 den=11
@quay T07B boi.tuTivi tu=11 den=19.25
@quay T07C boi.rong tu=19.25 den=30
@quay T07D boi.tuTivi tu=30 den=40
// 08. nhà Nhật: đi ngang cửa trượt, nhìn ghế (lệch giờ 1.25 s)
@canh C08 BC11 dai=40 mau=nhat
@nen nha-nhat-cu vol=-8
@vat cuaTruot VD31 0,0,.018,0 mo=.62
@vat cuaTruotTrai VD31 0,0,.018,0 mo=.58
@vat ghe VD30
@vao YUKI -2.55 .66 90 the=DT001 net=binh
@tho YUKI t=0 nhip=13 sau=.4
@nhin YUKI 1.5,1.35,.7 t=0
@khoang ghe.ma 1.25,30,7
@di YUKI 0,.52 t=1.25 kieu=cham yaw=128
@xoay YUKI 180 t=9.25 dai=1.2
@nhin YUKI ghe.lung t=10.25
@xoay YUKI 90 t=19.25 dai=1.2
@nhin YUKI boi.vuon t=21.25
@di YUKI .9,.62 t=25.25 kieu=cham yaw=90
@quay T08A boi.tinh tu=0 den=8
@quay T08B boi.nguoc tu=8 den=21
@quay T08C boi.tinh tu=21 den=29.5
@quay T08D boi.nguoc tu=29.5 den=40
// 09. hành lang: đi vào, thử núm cửa kho, nhìn lại (lệch giờ 2 s)
@canh C09 BC01 dai=40 mau=my
@nen nha-ngoai-o vol=-8
@vao LAN 1.55 1.22 262 net=binh
@tho LAN t=0 nhip=14 sau=.4
@di LAN -.42,1.12 t=2.0 kieu=cham yaw=258
@di LAN -1.10,.64 t=11.0 kieu=cham yaw=182
@nhin LAN cuaKho.tay t=14.0
@tay LAN R cuaKho.tay t=16.0 den=18.3 vao=.7 ra=.5
@keo cuaKho.tay 16.9:0 17.3:50 17.9:50 18.2:0
@xoay LAN 96 t=20.0 dai=1.2
@nhin LAN boi.tuongTrong t=20.0
@di LAN -.3,1.25 t=23.0 kieu=cham yaw=90
@nhin LAN boi.cuaBep t=28.0
@quay T09A boi.rong tu=0 den=9.5
@quay T09B boi.dauBep tu=9.5 den=20
@quay T09C boi.rong tu=20 den=31
@quay T09D boi.cuaHai tu=31 den=40
// 10. tầng hầm: kéo dây đèn, xem máy sấy (lệch giờ 2 s)
@canh C10 BC02 dai=40 mau=my
@nen nha-ngoai-o vol=-8
@vao LAN .9 1.3 215 net=binh
@tho LAN t=0 nhip=14 sau=.4
@di LAN .22,.68 t=2.0 kieu=thuong yaw=180
@nhin LAN denTran.day t=2.0
@tay LAN R denTran.day t=5.0 den=7.0 vao=.8 ra=.5
@keo denTran.sang 6.2:1 6.25:.15:giu 6.9:.15 6.95:1:giu
@nhin LAN boi.cuaMaySay t=9.0
@di LAN .9,-1.05 t=12.0 kieu=cham yaw=170
@keo mayGiat.rung 14.0:0 16.0:1 22.0:1 24.0:0
@xoay LAN 20 t=22.0 dai=1.2
@nhin LAN boi.gocToi t=24.0
@di LAN .9,.5 t=26.0 kieu=cham yaw=20
@quay T10A boi.rong tu=0 den=11
@quay T10B boi.tuThang tu=11 den=19.25
@quay T10C boi.rong tu=19.25 den=30
@quay T10D boi.khePhiaSau tu=30 den=40
// 11. phòng khách: tắt đèn cây, ra sau sofa (lệch giờ 2 s)
@canh C11 BC03 dai=40 mau=my
@nen nha-ngoai-o vol=-8
@vao LAN 1.9 -1.75 -90 net=binh
@tho LAN t=0 nhip=14 sau=.4
@di LAN .78,-1.72 t=2.0 kieu=thuong yaw=-90
@nhin LAN denCay.day t=2.0
@tay LAN R denCay.day t=5.2 den=6.8 vao=.8 ra=.5
@keo denCay.sang 6.2:1 6.25:0:giu 19.0:0 19.1:1:giu
@nhin LAN boi.manHinh t=9.0
@di LAN 1.85,-1.72 t=12.0 kieu=cham yaw=60
@di LAN 1.62,0 t=17.0 kieu=cham yaw=-90
@nhin LAN boi.khungCua t=23.0
@nhin LAN boi.manHinh t=27.0
@xoay LAN -40 t=33.8 dai=1.4
@nhin LAN boi.khungCua t=36.3
@quay T11A boi.rong tu=0 den=8
@quay T11B boi.tuTivi tu=8 den=21
@quay T11C boi.rong tu=21 den=29.5
@quay T11D boi.tuTivi tu=29.5 den=40
// 12. nhà Nhật: đi ngang cửa trượt, nhìn ghế (lệch giờ 2 s)
@canh C12 BC11 dai=40 mau=nhat
@nen nha-nhat-cu vol=-8
@vat cuaTruot VD31 0,0,.018,0 mo=.62
@vat cuaTruotTrai VD31 0,0,.018,0 mo=.58
@vat ghe VD30
@vao YUKI -2.55 .66 90 the=DT001 net=binh
@tho YUKI t=0 nhip=13 sau=.4
@nhin YUKI 1.5,1.35,.7 t=0
@khoang ghe.ma 2.0,30,7
@di YUKI 0,.52 t=2.0 kieu=cham yaw=128
@xoay YUKI 180 t=10.0 dai=1.2
@nhin YUKI ghe.lung t=11.0
@xoay YUKI 90 t=20.0 dai=1.2
@nhin YUKI boi.vuon t=22.0
@di YUKI .9,.62 t=26.0 kieu=cham yaw=90
@quay T12A boi.tinh tu=0 den=9.5
@quay T12B boi.nguoc tu=9.5 den=20
@quay T12C boi.tinh tu=20 den=31
@quay T12D boi.nguoc tu=31 den=40
