// V715: cảnh tổng hợp. Rón rén soi đèn · đèn tắt · thấy bóng · lùi, chạy, ngoái, ngã rơi đèn · đứng dậy, bịt miệng nín thở
@canh C1 BC04 dai=30 mau=my
@nen nha-ngoai-o vol=-6
@den tran1 0:.75 15:.75 15.1:.25 22:.25
@den tran2 0:.55 7.2:.55 7.25:.05 9:.05
@den cuaSo 0:1.5
@den nen 0:1.35
@vat den1 VD02
@vao MAI -5.4 .75 90 cam=L:den1 net=longo k=.5
@vao BONG 5.9 .7 -90 an=1
@tho MAI t=0 nhip=17 sau=.45
@nhin MAI 2,1.2,.6 t=0
@soi MAI 1.5,.9,.4 t=0
@di MAI -2.9,.75 t=.2 kieu=ronren yaw=90 den=4.6
@nhin MAI -1.5,1.1,-1.3 t=2.0
@soi MAI -1.5,1.0,-1.3 t=2.3 dai=.7
@nhin MAI 3,1.3,.6 t=3.4
@soi MAI 2.5,1.0,.5 t=3.7 dai=.7
MAI (t=5.0 net=longo): Hello? Is somebody there?
@am cong-tac-den t=7.2 tai=2.1,2.8,1.1 vol=-2 ten=tat
@nghe MAI t=tat tu=2.1,2.4,1.0 muc=.75
@am go-gian t=8.5 tai=5.6,.1,.7 vol=3 ten=san1
@nhin MAI 5.8,1.5,.7 t=8.7 nhanh=.8
@soi MAI 5.8,1.3,.7 t=9.3 dai=1.0
@net MAI so t=9.2 k=.6 dai=.9
@hien BONG t=9.1
@nhin BONG MAI.mat t=9.1
@xacnhan MAI t=10.2 dich=BONG.mat muc=.9 dai=3
@di MAI -3.9,.78 t=11.5 kieu=lui yaw=90 den=13.4
@di BONG 4.95,.7 t=11.9 kieu=ma yaw=-90
@net MAI hoangloan t=13.3 k=.9
@tho MAI t=13.4 nhip=36 sau=.9
@xoay MAI 270 t=13.55 dai=.7
@di MAI -5.0,.85 t=14.3 kieu=hoang yaw=270 den=15.3
@nhin MAI BONG.mat t=14.7 nhanh=1.4
@nga MAI t=15.6 kieu=truoc chong=1
@di BONG 2.8,.75 t=15.2 kieu=ma yaw=-90
@nhin MAI BONG.mat t=17.6 nhanh=.9
@net MAI kinhhoang t=17.7 k=.95
@dungday MAI t=19.0 nhanh=1.15
@nhin MAI -6.2,1.3,1.6 t=20.6 nhanh=1.1
@giat MAI t=22.6 k=.6 tu=BONG.mat
@nhin MAI BONG.mat t=23.0
// quay hẳn lại đối mặt rồi mới bịt miệng: đứng úp mặt vào tường thì không ai thấy phản ứng
@xoay MAI 82 t=22.75 dai=1.3
@phan MAI kieu=chemieng t=24.6 tu=BONG.mat dai=6.5 muc=1
@net MAI ninhtho t=24.8 k=.9
@tho MAI t=24.9 nhip=1 sau=.05
@di BONG .2,.78 t=22.5 kieu=ma yaw=-90
@am go-gian t=25.6 tai=-2,0,.8 vol=2 ten=san2
@quay S01 may tu=0 den=4.8 khoa=-2.6,1.35,3.1,-4.9,1.05,.75,40>-1.3,1.3,3.1,-3.1,1.1,.75,40
@quay S02 MQ05 A=MAI tuCo=lung denCo=trung tu=4.8 den=9.1
@quay S03 may tu=9.1 den=11.4 khoa=-4.0,1.5,1.35,3.5,1.25,.7,30
@quay S04 may tu=11.4 den=15.5 khoa=-2.0,1.3,3.1,-3.8,1.1,.8,46>-2.9,1.2,3.1,-4.4,.95,.8,46
@quay S05 may tu=15.5 den=20.8 khoa=-6.3,.5,2.5,-5.3,.62,.8,54>-6.3,.55,2.45,-5.3,.8,.8,52
@quay S06 may tu=20.8 den=24.4 khoa=-3.1,1.25,2.6,-5.2,1.15,.8,42
@quay S07 may tu=24.4 den=27.4 khoa=-4.3,1.38,1.75,-5.95,1.22,.82,36>-4.5,1.38,1.6,-5.95,1.26,.82,34
@quay S08 may tu=27.4 den=30 khoa=-6.42,1.58,1.25,-3.4,1.28,.72,40>-6.40,1.58,1.22,-3.4,1.30,.72,37
