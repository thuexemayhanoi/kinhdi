// V718 — TRỐN TÌM, NHƯỜNG ĐƯỜNG, ĐỐI MẶT THỰC THỂ. 20 giây, ba đoạn.
@canh C1 BC00 dai=7.5 mau=my
@nen nha-ngoai-o vol=-8
@den tran 0:1.1
@den trang 0:2.6
@den nen 0:6
@keo cua1.goc 0:88
// cô áp lưng vào mặt sau bức tường, hắn đi ngang trước cửa, dừng, nhìn vào rồi đi tiếp
@vao MAI .86 -1.38 180 the=DT001 net=hoangloan k=.6
@tho MAI t=0 nhip=26 sau=.5
@vao NAM -1.5 .15 90 net=vocam
@nhin MAI boi.khe t=0
@nhin NAM 2.5,1.3,.1 t=0
@di NAM .02,.02 t=.3 kieu=cham yaw=120 den=3.0
@chemieng MAI t=1.5 den=6.2
@net MAI ninhtho t=1.7 k=.9
@tho MAI t=1.9 nhip=.01 sau=.05
@xoay NAM 172 t=3.1 dai=.8
@am go-ket t=3.0 tai=.02,0,.02 vol=-4 ten=san1
@nhin NAM boi.trongXa t=3.0
@nhin MAI NAM.mat t=2.2 dau=.5
@nhin NAM -.9,1.2,-2.6 t=4.1
@run MAI t=2.5 den=7.5 k=.35
@di NAM 1.9,.3 t=5.0 kieu=cham yaw=85
@nhin NAM 2.6,1.3,.3 t=4.95
@tho MAI t=6.4 nhip=20 sau=1
@dang MAI DT080 t=6.4 tron=.8
@net MAI met t=6.6 k=.6
@quay K01 may tu=0 den=7.5 khoa=.98,1.5,-3.05,.28,1.2,-1.0,58
@canh C2 BC12 dai=6 mau=nhat
@nen nha-nhat-cu vol=-6
@vao MAI .17 -2.0 180 net=binh
@vao NAM -.17 -7.4 0 net=binh
@di MAI .20,-7.4 t=.2 kieu=thuong yaw=180
@di NAM -.20,-1.8 t=.1 kieu=thuong yaw=0
@tranhduong MAI NAM t=.5
@quay K02 may tu=0 den=6 khoa=.10,1.5,-8.6,0,1.1,-4.6,40
@canh C3 BC12 dai=6.5 mau=nhat
@nen nha-nhat-cu vol=-6
@vao MAI .05 -3.3 180 net=longo k=.5
@vao BONG .02 -9.6 0
@di MAI .05,-5.2 t=.1 kieu=cham yaw=180 den=2.6
@nhin MAI 0,1.3,-12 t=0
// nhận ra: khựng, mắt trước, rồi lùi từng bước không dám quay lưng
@xacnhan MAI t=2.5 dich=BONG.mat
@di BONG .02,-8.5 t=3.4 kieu=ma yaw=0
@di MAI .08,-4.0 t=3.9 kieu=lui yaw=180 mat=180
@run MAI t=3.4 den=6.5 k=.6
@quay K03 may tu=0 den=2.5 khoa=-.48,1.62,-2.2,.06,1.3,-7.0,44
@quay K04 may tu=2.5 den=4.6 khoa=-.38,1.5,-7.0,.06,1.42,-5.0,30
@quay K05 may tu=4.6 den=6.5 khoa=-.48,1.62,-1.9,.0,1.25,-7.0,38
