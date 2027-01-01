// KD00 — 12 giây, 288 khung. 0–4 rón rén tới cửa · 4–6 dừng nghe · 6–9 nắm rồi hé cửa · 9–12 nghe tiếng sau lưng, buông, quay lại, lùi một bước.
@canh C1 BC00 dai=12 mau=my
@vat den1 VD02
@nen phong-dem vol=-8
@vao LAN -.72 1.0 152 cam=R:den1 the=DT011 net=longo k=.6
@tho LAN t=0 nhip=14 sau=.4
@nhin LAN cua1.tay t=0
@di LAN .17,-.36 t=.15 kieu=ronren yaw=184 den=3.9
// 4–6: thân khựng trước, tai nghiêng về phía cánh cửa
@am go-gian t=4.1 tai=boi.trong vol=-10 ten=tieng1
@nghe LAN t=tieng1 tu=cua1.matTruoc muc=.4 dang=0 tre=.18
@dang LAN DT010 t=4.2 tron=.5
// 6–9: tay trái với, chạm núm, xoay, đẩy hé
@nhin LAN cua1.tay t=5.75
@tay LAN L cua1.tay t=6.0 den=9.3 vao=.7 ra=.35
@keo cua1.tay 6.85:0 7.25:52:mem 9.05:50 9.25:0:mem
@keo cua1.goc 7.35:0 8.55:16:mem
@nhin LAN cua1.khe t=7.5
@net LAN longo t=7.4 k=.9
// 9–12: tiếng chân sau lưng
@am buoc-go-cu t=9.0 tai=boi.sau vol=-4 ten=sau1
@giat LAN t=sau1 k=.75 tu=boi.sau
@xoay LAN 14 t=9.5 dai=1.1
@net LAN so t=10.2 k=.75
@dang LAN DT014 t=9.6 tron=.6
@di LAN .14,-.66 t=10.75 kieu=lui den=11.7 yaw=12
@run LAN t=10.4 den=12 k=.45
@quay S01 may tu=0 den=12 khoa=2.72,1.38,1.25,-.02,.86,-.06,42
