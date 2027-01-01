// V704: chạy vội, ngoái lại, vấp, chống tay, đứng dậy · giật mình, lùi, ngã ngửa, lồm cồm đứng lên
@canh C1 BC00 dai=15 mau=my
@den tran 0:1.25
@den trang 0:2.6
@den nen 0:2.2
@nen nha-ngoai-o vol=-8
@vao MIA 2.75 1.1 -90 net=so k=.7
@tho MIA t=0 nhip=28 sau=.7
@nhin MIA -2,1.3,1.1 t=0
@di MIA -.75,1.15 t=0 kieu=voi den=2.5
@nhin MIA 3.2,1.4,2.6 t=.5 nhanh=1.5
@nhin MIA -1.5,.3,1.1 t=1.3 nhanh=1.5
// vấp giữa bước: gối, hai tay, rồi khuỷu đỡ lực
@nga MIA t=1.5 kieu=vap
@nhin MIA 2.6,1.0,2.9 t=3.1 nhanh=1.1
@dungday MIA t=4.6 nhanh=1.12
@nhin MIA -1.6,1.2,2.6 t=5.6 nhanh=1.1
// đứng vững rồi mới nghe tiếng trước mặt
@am go-cua-trong t=7.3 tai=-2.9,1.2,1.0 vol=-5 ten=go1
@giat MIA t=go1 k=.95 tu=-2.9,1.3,1.1
@phan MIA kieu=lui t=7.7 tu=-2.9,1.3,1.1 xa=.55
@nga MIA t=9.45 kieu=sau
@nhin MIA -2.9,1.1,1.3 t=10.4
@dungday MIA t=11.9 nhanh=1.25
@quay S01 may tu=0 den=4.5 khoa=1.5,1.0,4.3,1.2,.85,1.1,46>.1,.75,3.9,-.1,.6,1.1,40
@quay S02 may tu=4.5 den=7.2 khoa=-1.5,.8,3.5,-.35,.72,1.1,46>-1.5,1.05,3.6,-.5,.95,1.1,44
@quay S03 may tu=7.2 den=15 khoa=-.5,1.05,4.1,-.2,.85,1.1,42>.2,.85,4.0,.0,.70,1.1,42
