# Thêm động tác

Mỗi động tác là một dòng trong `thu-vien/dong-tac.txt`:
```
DT055 | Kéo cửa về phía mình | tương tác | 1.40 | 0 thu B:nhien ; .5 thu R:dotim L:nhien ng6 @mem ; 1.4 thu R:giat L:nhien ng-3 @mem
```
Mã, tên, nhóm, số giây, rồi các khóa cách nhau bằng ` ; `. `lap` ở cuối nghĩa là lặp.

Một khóa: giờ, thế thân (`dung thu co nep xom ngoighe…`), tay (`R:` phải, `L:` trái, `B:` cả hai), rồi:

| Viết | Nghĩa |
|---|---|
| `ng6` `ng-3` | ngả trước, ngả sau, độ |
| `ngh8` | nghiêng người |
| `tw10` | vặn ngực |
| `gat5` `qd20` `nd10` | cúi, quay, nghẹo đầu |
| `vs.5` | nhô vai, 0 đến 1,2 |
| `ha.05` | hạ hông, mét |
| `@mem @nhanh @vao @ra @deu @giat` | đường cong đi tới khóa này |

Tên thế thân ở bảng `TAN`, tên thế tay ở bảng `TAY` trong `thu-vien/the.js`.

- Không ghi chân. Bộ lập bước khóa bàn chân vào sàn. Chỉ thế quỳ, ngồi, ngã mới có chân riêng (`chan: 1`).
- Động tác lặp phải có khóa cuối giống khóa đầu.
- Thêm hơi thở nhỏ cho động tác đứng lâu, nếu không QA báo `dung-hinh`.

Kiểm: `node qa/kiem-ke.mjs --thu --chi DT055` đo trượt chân, hụt chân, nhảy hình, góc khuỷu và gối. Rồi dựng ra xem; số đẹp không có nghĩa là dáng đẹp.
