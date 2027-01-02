// V713 — RƯỢT ĐUỔI. 20 giây trong hành lang BC04: bị bám theo, bị chộp vai từ sau, đẩy ra, chạy tới cùng đường, bị dồn, đẩy lần nữa rồi chạy vòng lại.
@canh C1 BC04 dai=20 mau=my
@nen nha-ngoai-o vol=-8
@den cuaSo 0:1.7
@den nen 0:1.5
@den tran1 0:.7
@den tran2 0:.7
@vao MAI -3.9 .85 90 net=longo k=.5
@vao NAM -5.9 .80 90 net=vocam
@tho MAI t=0 nhip=16 sau=.5
@nhin MAI 6,1.3,.8 t=0
@nhin NAM MAI.nguc t=0
@di MAI -2.2,.85 t=.3 kieu=cham yaw=90 den=3.3
@di NAM -2.78,.82 t=.2 kieu=thuong yaw=90 den=3.5
// chộp vai từ phía sau: cô giật mình, quay lại
@chamvai NAM MAI t=3.6 den=4.8 tay=R vai=R k=.9 vao=.38
@xoay MAI 278 t=4.4 dai=.75
@net MAI so t=4.7 k=.9
@day MAI NAM t=5.45 xa=.7
@net NAM gian t=6.4 k=.7
// bỏ chạy, ngoái đầu một lần
@di MAI 5.15,1.15 t=6.2 kieu=hoang yaw=90
@nhin MAI 6,1.3,1.1 t=6.4
@nhin MAI NAM.mat t=7.6 nhanh=1.4
@nhin MAI 6,1.3,1.1 t=8.2
@di NAM 3.0,.65 t=7.1 kieu=chay yaw=90
@nhin NAM MAI.nguc t=7.0
// cùng đường: cô quay lại; hắn không chạy nữa, đi tới
@xoay MAI 278 t=10.0 dai=1.1
@am cua-sap t=9.8 tai=6.6,1.1,1.1 vol=-6 ten=sap1
@nhin MAI NAM.mat t=10.1
@net MAI hoangloan t=10.4 k=.8
@tho MAI t=10 nhip=34 sau=.9
@run MAI t=10.4 den=13.4 k=.5
@di NAM 4.66,1.08 t=10.7 kieu=cham yaw=90
// đẩy lần nữa rồi lách qua hắn chạy ngược lại
@day MAI NAM t=14.4 xa=.75
@di MAI -3.6,1.75 t=15.5 qua=4.6,1.95;3.4,1.95 kieu=hoang yaw=-90
@nhin MAI -6,1.3,1.7 t=15.5
@xoay NAM 275 t=15.95 dai=1.0
@nhin NAM MAI.nguc t=15.6
@di NAM -2.1,1.1 t=16.95 kieu=chay yaw=-90
@quay S01 may tu=0 den=3.5 khoa=-.3,1.35,3.5,-3.3,1.0,.8,40>.5,1.35,3.2,-2.4,1.1,.8,40
@quay S02 may tu=3.5 den=6.5 khoa=-1.9,1.45,2.9,-2.5,1.2,.84,42
@quay S03 may tu=6.5 den=9.9 khoa=-.6,1.15,5.2,-1.4,.92,.9,44>2.6,1.15,5.2,1.8,.92,.9,44>5.4,1.15,5.2,4.3,.92,.9,44
@quay S04 may tu=9.9 den=15.6 khoa=3.9,1.45,3.9,4.7,1.1,1.0,42
@quay S05 may tu=15.6 den=20 khoa=4.3,1.25,5.7,3.9,.95,1.3,46>.6,1.25,6.3,.3,.95,1.3,48>-1.0,1.25,6.3,-1.5,.95,1.3,48>-1.6,1.25,5.6,-2.5,.95,1.3,46
