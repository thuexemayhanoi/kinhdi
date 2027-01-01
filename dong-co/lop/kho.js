// LỚP DIỄN XUẤT V7: mỗi nhóm một file, cắm vào DienXuat và bộ biên dịch ở vài chỗ cố định, nên nhiều người sửa song song được.
// Một lớp = { ten, lenh, chuanBi, truoc, giai, sau }; mọi hàm đều tùy chọn, chỉ phụ thuộc track + t (không nhớ khung trước).
//   lenh: { ten(n, { x, o, t }, cx) → giờ kết thúc }   lệnh kịch bản mới; n = track của người, x/o = tham số, cx = { c, film, seed, gio(s), dich(s), su(e) }
//   chuanBi(dx)        một lần khi dựng cảnh, sau khi đã có bước chân và hướng nhìn; cất bảng vào dx.bo[ten]
//   truoc(dx, c)       ngay sau khi trộn thư viện động tác. c = { t, P, x, z, yaw, caoY, chan, chanP, tho } sửa tại chỗ được (chan 1 + chanP {fL,fR} = tự đặt bàn chân trong hệ gốc)
//   giai(dx, c)        ngay trước khi giải xương lần cuối, c như trên; c.O = danh sách ràng buộc tay
//   sau(dx, s, t)      sau khi giải xong; s = { P, J, net, nhin, chop, tho, khau, bam… } sửa tại chỗ được
import buocChan from './buoc-chan.js';
import toanThan from './toan-than.js';
import dungYen from './dung-yen.js';
import matSong from './mat-song.js';
import khau from './khau.js';
import tuongTac from './tuong-tac.js';
// Lập danh sách ở lần gọi đầu, không lập lúc nạp file: toan-than.js cần lapBuoc của dien-xuat.js, mà dien-xuat.js lại nạp file này.
// Ai nạp toan-than.js trước thì lúc nạp file này các lớp còn chưa sẵn sàng.
let B, LENH;
const LOP = () => [buocChan, toanThan, dungYen, tuongTac, matSong, khau];
export const lenhLop = ten => (LENH ||= Object.assign(Object.create(null), ...LOP().map(l => l.lenh || {})))[ten];
const lap = () => Object.fromEntries(['chuanBi', 'truoc', 'giai', 'sau'].map(k => [k, LOP().filter(l => l[k])]));
export const chayLop = (k, dx, c, t) => { for (const l of (B ||= lap())[k]) l[k](dx, c, t); return c; };
