// V702 — 15 giây: xoay 45, 90, 180 độ tại chỗ, lùi, rồi đi có rẽ gắt.
@canh C1 BC04 dai=15 mau=my
@nen nha-ngoai-o vol=-8
@vao LAN 0 .6 0 net=longo
@xoay LAN 45 t=.5 dai=.75
@xoay LAN -45 t=1.8 dai=.95
@xoay LAN 135 t=3.3 dai=1.25
@am go-gian t=5.0 tai=2.8,1,.5 vol=-8 ten=k1
@giat LAN t=k1 k=.7 tu=2.8,1.0,.5
@net LAN so t=5.3 k=.7
@di LAN -1.15,.62 t=5.7 kieu=lui yaw=100
@nhin LAN 2.8,1.1,.5 t=5.2
@nhin LAN null t=8.9
@di LAN .35,1.9 t=9.1 qua=-.25,.5 kieu=thuong yaw=60
@xoay LAN -60 t=12.4 dai=1.3
@quay S01 may tu=0 den=4.9 khoa=.35,1.25,4.3,0,.88,.6,34
@quay S02 may tu=4.9 den=8.9 khoa=-.2,1.15,4.6,-.45,.88,.6,36
@quay S03 may tu=8.9 den=15 khoa=.2,1.6,5.9,-.1,.85,1.0,36
