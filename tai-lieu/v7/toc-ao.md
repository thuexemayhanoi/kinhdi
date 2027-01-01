# V7 phiên F: tóc và quần áo (nhóm 16, 17)

## Đã làm
- **Mô phỏng liền mạch cả cảnh.** Trước đây mỗi phân cảnh khởi động lại dây và vải từ nửa giây trước chỗ cắt: cùng khung thì dựng thứ tự nào cũng ra như nhau, nhưng cắt máy là tóc và váy mất đà. Nay bước 60 Hz luôn tính từ đầu cảnh (hoặc từ lần `nhayCho` gần nhất), cất mốc mỗi nửa giây. Dựng xuôi, ngược, lẻ, chia luồng ra y hệt từng đỉnh; cắt máy giữa lúc chạy tóc và váy vẫn đang bay.
- **Khởi động rủ hẳn nếp** (170 bước hãm dần), hết cảnh váy xẹp xuống trong nửa giây đầu.
- **Tóc** (`hinh/nguoi/chum-toc.js`): sợi dẫn Verlet, mỗi sợi kéo 3–4 lọn con mảnh, sợi kề níu nhau nên tóc đi thành mảng. Một chùm là một lưới. Tóc buông mọc từ đường rẽ, che hết chân tóc; `mai` = tóc mái; `phu` = phủ mặt; đuôi ngựa dày và dài tùy ý.
- **Vật cản bám đúng áo thật** (`hinh/nguoi/vat-can.js`): dò mặt trước, mặt sau, ngực của chính chiếc áo lúc nghỉ rồi gắn theo xương. Cúi, ngồi, bò, nằm vẫn đúng chỗ. Có sàn, lấy theo chỗ thấp nhất dưới hai bàn chân (`san` của bối cảnh, không có thì `J.R.y`).
- **Vải** (`hinh/nguoi/vai-ao.js`): một lớp `VaiRu` dùng cho váy, tà áo khoác, ống quần rộng, tay loe, khăn quàng. Mỗi nút có dây giữ: gần đường may thì sát, xuống gấu thì thả rộng; ngồi hoặc bò thì thu ngắn lại nên vải không lọt qua đùi, không trượt khỏi gối. Bàn tay luôn ở ngoài tà áo.
- **Gấu áo thường** (len, sơ mi, áo phông của mọi người mẫu cũ): xương `gau` trễ theo hông, lệch tối đa 1,2 cm, xoắn tối đa 9°. Không phải khai gì.

## Người mẫu và cách khai
`NG26` tóc buông có mái, áo khoác dài, khăn, quần rộng. `NG27` đuôi ngựa dài, váy liền, tay loe. Khai trong `du-lieu/nguoi.json` hoặc `vai.<TÊN>.hs` của phim:

| Khóa | Nghĩa |
|---|---|
| `toc: { kieu: "dai", dai: .36, mai: .044, phu: 1 }` | dài tính từ ngang tai (m), dài mái, phủ mặt |
| `toc: { kieu: "duoingua", dai: .40, to: 1.25 }` | đuôi ngựa dài, độ dày |
| `ao: { loai: "khoac", ta: .72, taCao: .085, taXoe: .12 }` | áo khoác, dài tà, chỗ may so với hông, độ xòe |
| `ao: { tayLoe: { dai: .25, xoe: .065 } }` | tay loe may dưới khuỷu |
| `quan: { loai: "rong", xoe: .05 }` | ống quần rộng bằng vải thật |
| `khan: { mau, so, dai: .46 }` | khăn quàng, màu sọc, dài mỗi đầu |

Không có lệnh kịch bản mới: tóc áo tự theo động tác.

## Kiểm
```
node --test thu/v7-toc-ao.test.js
node qa/v7/toc-ao.mjs ra/V712/V712-854.phim.json            # --loi xuyen | cung | rung | san để gài lỗi
node cong-cu/do-vai.mjs ra/V712/V712-854.phim.json 48 0 90  # giá mỗi khung
node cong-cu/dai-xem.mjs ra/V712/V712-854.phim.json tam/x.jpg 0 84-112:4 4
```
Giá mỗi khung 854x480, trước → sau, máy 4 nhân, đo hai lượt:

| Cảnh | Trước (ms) | Sau (ms) | Riêng tóc áo |
|---|---|---|---|
| KD00, một người | 328 / 342 | 335 / 342 | 0,7 → 1,1 |
| JP01, một người | 283 / 282 | 285 / 276 | 3,0 → 4,2 |
| Bốn người cũ cùng cảnh | 363 / 364 | 378 / 371 (+2…4%) | 19 → 10 |
| V712, áo khoác + khăn + quần rộng | chưa có | 216 | 10 (5% khung) |

Trang mới mở vào giữa cảnh phải chạy từ đầu cảnh tới đó: chừng 0,2 s cho mỗi giây cảnh với người mặc nhiều vải nhất, 0,05 s với người cũ; chỉ tốn một lần cho mỗi luồng.

## Điểm (người chấm: tác nhân dựng phần F, đã mở hình xem)
- **16 tóc: 7,5.** V712 3,5–4,2 s tóc buông quất qua mặt rồi dạt ra sau khi quay; 4,8–6,2 s bay theo đà chạy; 6,3–7 s dừng thì đổ về trước, lắng trong nửa giây. 11,9–14 s đuôi ngựa văng, nảy theo nhịp chân.
- **17 quần áo: 7,5.** V712 1–3 s tà áo và váy lê sau bước; 4,8–6,2 s tà áo, ống quần, khăn cùng bay; 12–14 s váy ôm gối trước, đuôi váy kéo dài phía sau. Thử thêm ngồi ghế, ngã ngồi chống tay, khom bò, ngồi thụp: vải nằm trên đùi, trải ra sàn, không lọt.

- **Ngã, bò, trườn, ôm đầu (V704, V705, V714 của phần B)**: đã xem, thử thêm với NG26 và NG27 mặc vào cùng động tác. Tóc rũ theo trọng lực, khăn vắt qua lưng, váy và áo khoác trải trên sàn. Gối từng chui lọt giữa các nút vải (V714 9,7 s); nay tâm mỗi ô vải cũng va chạm, và phép đo xét cả mặt vải.

## Còn lại
| Phim, giây | Lỗi |
|---|---|
| V712 4,65 | một vệt quần xanh chừng 2 cm lọt qua tà áo ở gối đang nhấc, khoảng hai khung |
| V712 5,8–6,1 | mái ngắn bị gió ép cuộn lên trán hơi vón khi chạy |
| V712 1–3 | tay áo khoác là lưới gắn da, chỉ tay loe của NG27 mới là vải thật |
| Mọi phim | áo len, sơ mi cũ chỉ có gấu trễ; ống tay cũ chưa có độ trễ riêng |
| V714 9,7–9,8 | thực thể tì tay lên gối, bàn tay chìm vào váy, chỉ thấy đầu ngón |

Vải không chạm đồ đạc (ghế, tường) và không chạm người khác.
