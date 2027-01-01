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
// bỏ chạy, ngoái đầu một lần
@di MAI .10,-11.2 t=7.9 kieu=voi yaw=180 den=14.6
@nhin MAI 0,1.3,-13 t=8.1
@nhin MAI NAM.mat t=11.0 nhanh=1.3
@nhin MAI 0,1.3,-13 t=11.8
@di NAM -.05,-10.0 t=9.1 kieu=voi yaw=180 den=15.9
@nhin NAM MAI.nguc t=9.0
@xoay MAI 20 t=15.0 dai=1.35
@nhin MAI NAM.mat t=15.1
@tho MAI t=14.8 nhip=34 sau=.9
@run MAI t=15 den=20 k=.5
@quay S01 may tu=0 den=5 khoa=-.35,1.45,-5.6,.05,1.15,-1.2,40
@quay S02 may tu=5 den=8.4 khoa=-.62,1.45,-4.6,.12,1.25,-2.9,42
@quay S03 may tu=8.4 den=15 khoa=.30,1.35,-13.2,0,1.0,-6,34
@quay S04 may tu=15 den=20 khoa=-.62,1.5,-12.9,.06,1.25,-10.8,40
