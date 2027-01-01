// V713 — RƯỢT ĐUỔI. 20 giây trong hành lang dài: bị bám theo, bị chộp vai từ sau, quay lại đẩy ra, bỏ chạy, ngoái đầu, bị đuổi tới cuối hành lang.
@canh C1 BC12 dai=20 mau=nhat
@nen nha-nhat-cu vol=-6
@vao MAI .05 -.6 180 net=longo k=.5
@vao NAM .10 1.0 180 net=vocam
@tho MAI t=0 nhip=16 sau=.5
@nhin MAI 0,1.3,-9 t=0
@nhin NAM MAI.nguc t=0
@di MAI .05,-3.2 t=.4 kieu=cham yaw=180 den=5.2
@di NAM .08,-2.62 t=1.0 kieu=thuong yaw=180 den=5.0
// chộp vai từ phía sau: cô giật mình, quay lại
@chamvai NAM MAI t=5.1 den=6.3 tay=R vai=R k=.9 vao=.38
@xoay MAI 8 t=6.0 dai=.75
@net MAI so t=6.3 k=.9
// đẩy ra
@day MAI NAM t=7.15 xa=.7
@net NAM gian t=8.1 k=.7
// bỏ chạy hết hành lang, ngoái đầu một lần
@di MAI .24,-11.3 t=7.9 kieu=hoang yaw=180 ten=chay
@nhin MAI 0,1.3,-13 t=8.1
@nhin MAI NAM.mat t=9.5 nhanh=1.4
@nhin MAI 0,1.3,-13 t=10.1
@di NAM -.26,-7.6 t=8.9 kieu=chay yaw=180
@nhin NAM MAI.nguc t=8.9
// hết đường: cô quay lại, lùi từng bước; hắn không chạy nữa, đi tới
@xoay MAI 8 t=12.0 dai=1.3
@nhin MAI NAM.mat t=12.1
@net MAI hoangloan t=12.4 k=.8
@tho MAI t=11.8 nhip=34 sau=.9
@run MAI t=12.5 den=20 k=.5
@di NAM -.02,-10.98 t=12.9 kieu=cham yaw=180
@di MAI .12,-11.65 t=14.6 kieu=lui yaw=8 mat=8
// chộp cổ tay
@nhin NAM MAI.cangtayR t=18.0
@tay NAM R MAI.cangtayR t=18.2 den=21 vao=.4
@giat MAI t=18.5 k=.6 tu=-.04,1.2,-10.9
@nhin MAI NAM.tayR t=18.8
@quay S01 may tu=0 den=5 khoa=-.35,1.45,-5.6,.05,1.15,-1.2,40
@quay S02 may tu=5 den=8.3 khoa=-.70,1.45,-3.7,.1,1.2,-2.85,62
@quay S03 may tu=8.3 den=11.9 khoa=.34,1.2,-7.0,.05,1.0,-3.6,44>.30,1.2,-13.3,.05,1.0,-10.6,44
@quay S04 may tu=11.9 den=20 khoa=-.60,1.5,-12.9,.06,1.2,-10.9,46
