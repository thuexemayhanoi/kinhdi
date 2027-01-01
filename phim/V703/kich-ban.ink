// V703 — 15 giây: chạy hoảng dọc hành lang, dừng gấp, ngoái lại, chạy tiếp có ngoái đầu, đổi hướng.
@canh C1 BC04 dai=15 mau=my
@nen nha-ngoai-o vol=-8
@vao LAN -4.0 .9 90 net=so
@nhin LAN 6,1.35,.9 t=0
@tho LAN t=0 nhip=26 sau=.8
@di LAN 1.9,.9 t=.9 kieu=chay yaw=90
@nhin LAN -6,1.3,.9 t=4.6
@xoay LAN -70 t=5.3 dai=1.25
@net LAN kinhhoang t=5.0 k=.8
@di LAN -3.6,2.0 t=7.4 qua=-.6,.7 kieu=hoang yaw=-90
@nhin LAN 5,1.3,.8 t=8.3 nhanh=1.4
@nhin LAN -6,1.3,1.8 t=9.1 nhanh=1.4
@nhin LAN 5,1.3,.8 t=10.9
@xoay LAN 80 t=11.6 dai=1.3
@tho LAN t=12 nhip=32 sau=.95
@dang LAN DT081 t=12.9 tron=.9
@quay S01 may tu=0 den=4.5 khoa=-2.6,1.15,5.0,-3.2,.88,.85,42>-.2,1.15,4.9,-.4,.88,.85,42>2.2,1.15,4.7,1.5,.88,.85,40
@quay S02 may tu=4.5 den=7.3 khoa=4.4,1.35,3.5,1.9,.95,.9,34
@quay S03 may tu=7.3 den=10.5 khoa=1.9,1.25,4.7,1.5,.90,.9,42>-.5,1.25,5.0,-.9,.90,1.0,42>-2.6,1.25,5.6,-3.3,.90,1.9,40
@quay S04 may tu=10.5 den=15 khoa=-2.5,1.25,4.9,-3.55,.92,2.0,38
