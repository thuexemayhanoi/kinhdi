// KD00 — 12 giây, 288 khung. 0–4 rón rén tới cửa · 4–6 dừng nghe · 6–9 nắm rồi hé cửa · 9–12 nghe tiếng sau lưng, buông, quay lại, lùi một bước.
@canh C1 BC01 dai=12 mau=my
@vat den1 VD02
@keo denTran.sang 0:.15
@nen nha-ngoai-o vol=-7
@vao LAN -1.99 2.02 152 cam=R:den1 the=DT011 net=longo k=.6
@tho LAN t=0 nhip=14 sau=.4
@nhin LAN cuaKho.tay t=0
@di LAN -1.10,.66 t=.15 kieu=ronren yaw=184 den=3.9
// 4–6: thân khựng trước, tai nghiêng về phía cánh cửa
@am go-gian t=4.1 tai=boi.sauKho qua=cuaKho vol=-10 ten=tieng1
@nghe LAN t=tieng1 tu=cuaKho.matTruoc muc=.4 dang=0 tre=.18
@dang LAN DT010 t=4.2 tron=.5
// 6–9: tay trái với, chạm núm, xoay, đẩy hé
@nhin LAN cuaKho.tay t=5.75
@tay LAN L cuaKho.tay t=6.0 den=9.3 vao=.7 ra=.35
@keo cuaKho.tay 6.85:0 7.25:52:mem 9.05:50 9.25:0:mem
@keo cuaKho.goc 7.35:0 8.55:16:mem
@nhin LAN cuaKho.khe t=7.5
@net LAN longo t=7.4 k=.9
// 9–12: tiếng chân sau lưng
@am buoc-go-cu t=9.0 tai=-.07,1.0,4.2 vol=-4 ten=sau1
@nhin LAN -.07,1.0,4.2 t=sau1+.10
@giat LAN t=sau1 k=.75 tu=-.07,1.0,4.2
@xoay LAN 14 t=9.5 dai=1.1
@net LAN so t=10.2 k=.75
@dang LAN DT014 t=9.6 tron=.6
@di LAN -1.13,.36 t=10.75 kieu=lui den=11.7 yaw=12
@run LAN t=10.4 den=12 k=.45
@quay S01 may tu=0 den=12 khoa=1.45,1.38,2.27,-1.24,.88,.94,42
