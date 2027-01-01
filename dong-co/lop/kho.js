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
export const LOP = [buocChan, toanThan, dungYen, tuongTac, matSong, khau];
export const LENH_LOP = Object.assign({}, ...LOP.map(l => l.lenh || {}));
const co = k => LOP.filter(l => l[k]);
const B = { chuanBi: co('chuanBi'), truoc: co('truoc'), giai: co('giai'), sau: co('sau') };
export const chayLop = (k, dx, c, t) => { for (const l of B[k]) l[k](dx, c, t); return c; };
