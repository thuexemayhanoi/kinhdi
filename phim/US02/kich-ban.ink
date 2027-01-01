// US02 — SHE LEFT LATE. Ba mươi giây, một cảnh liền, năm cú máy. Không lời.
// Ảnh trong gương chậm dần so với Mia. Cô bỏ đi, người trong gương còn đứng lại, rồi làm nốt cái liếc mắt của cô: lần này cái liếc ấy rơi đúng vào khán giả.
@canh C1 BC01 dai=30 mau=my
@kythuat KT023 canh=C1
@vat guong1 VD90 .45,1.50,.03,0 rong=.66 cao=.96 cu=.25 net=1500
@nen nha-ngoai-o vol=-6
// tranh cũ đã hạ xuống đất, gương treo vào chỗ của nó
@keo tranh.cho 0,1.02,1.56,0,0
@keo tranh.roi -9:1:giu
@vao MIA 1.75 1.45 250 net=binh
@tho MIA t=0 nhip=14 sau=.35
@di MIA .42,.58 t=.1 kieu=cham yaw=180
@nhin MIA guong1.mat t=1.2
// chạm tay lên mặt kính: tay trong gương tới sau
@tay MIA R .36,1.40,.035 t=6.2 den=8.8 kieu=mo vao=.9 ra=.7 nghieng=-40
@am tay-cham t=7.1 tai=guong1.mat vol=-6
@net MIA nghi t=7.9 k=1 dai=.6
// hiểu ra hai bàn tay không khớp: nghi ngờ ngả sang lo
@net MIA longo t=9.9 k=.85 dai=.8
// tiếng sàn phía sau lưng; cô nhìn qua gương ra sau mình
@am go-ket t=11.6 tai=-.3,0,2.1 vol=-5 ten=ket
@net MIA binh t=ket+.3 k=1
// người trong gương không chớp mắt khi nhìn ra
@chop MIA t=12.2 den=13.7 kieu=mo
@nhin MIA -.08,1.53,-1.15 t=ket+.35 nhanh=.8
@xoay MIA 268 t=14.0 dai=1.1
@nhin MIA -2.4,1.3,.9 t=13.7
@nhin MIA -6.6,1.4,.7 t=16.0
@di MIA -5.3,.68 t=15.2 qua=-2.4,.95;-4.0,.72 kieu=thuong yaw=270
// cô đã ra hẳn: cửa bếp khép lại ở ngoài khung
// dây trầm vào đúng lúc khán giả thấy người trong gương còn đứng lại
@nhac day-tram t=15.8 den=30 vol=-11
@am cua-khep t=22.4 tai=-6.2,1.2,.7 vol=-3
@am tho-sat-kinh t=28.3 tai=guong1.mat vol=-8
@ht HT04 tre t=0 nv=MIA tre=0:0;6.0:0;7.0:.45;8.7:.55;9.8:1.25;11.2:1.25;24.4:13.2:deu;26.4:13.4:deu;30:16.6:deu
@quay S01 boi.rong tu=0 den=5.4
@quay S02 may tu=5.4 den=11.2 khoa=-.28,1.56,1.70,.42,1.44,0,34
@quay S03 may tu=11.2 den=15.6 khoa=1.25,1.5,1.35,.2,1.42,.5,38
@quay S04 boi.rong tu=15.6 den=20.4
@quay S05 may tu=20.4 den=30 khongNguoi=1 khoa=-.28,1.56,1.70,.36,1.46,0,34>.04,1.53,.72,.265,1.505,0,27
