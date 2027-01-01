// HÀNH VI của người thường khi có chuyện. Mỗi hành vi mở ra thành nhiều track nhỏ lệch nhau: mắt trước, rồi thở, rồi vai, rồi mới tới chân.
// Thay cho cây hành vi chiến đấu của nguồn. Mỗi hàm nhận (n = track của người, v = lệnh, cx) và trả giờ kết thúc.
import { hatGiong } from '../hinh/nen.js';
const so = (v, k, m) => v[k] ?? m;
export const HANH_VI = {
  // nghe thấy: khựng lại, mắt liếc về phía tiếng, nín thở; đầu chỉ quay theo sau một nhịp
  nghe(n, v, cx) { const t = v.t, tre = so(v, 'tre', .22), muc = so(v, 'muc', .6); cx.su({ t, loai: 'nghe', ai: v.nv, gi: v.gi || v.tu }); n.net.push({ t: t + tre, ten: 'langnghe', k: .55 + muc * .45, dai: .3 }); n.tho.push({ t: t + tre * .8, nhip: 2, sau: .12 }, { t: t + tre + 1.6 + muc, nhip: 20, sau: .45 + muc * .2 }); if (v.tu) n.nhin.push({ t: t + tre, dich: v.tu, nhanh: .8 + muc * .8, dau: so(v, 'dau', 1) }); if (so(v, 'dang', 1)) n.dang.push({ t: t + tre + .08, ma: n._cam ? 'DT010' : 'DT020', tron: .4 }); if (muc > .75) n.giat.push({ t: t + tre * .6, k: muc * .7, tu: undefined }); return t + tre + 1.2; },
  // dò tìm: mắt quét nhiều điểm, mỗi điểm dừng dài ngắn khác nhau, đèn đi theo sau
  do(n, v, cx) { const D = (v.diem || '').split(';').filter(Boolean), r = hatGiong(cx.seed + Math.round(v.t * 100)); let t = v.t; const T = so(v, 'dai', D.length * .9) / (D.length || 1); for (const d of D) { n.nhin.push({ t, dich: /^-?[\d.]+,/.test(d) ? d.split(',').map(Number) : d, nhanh: .7 + r() * .4 }); t += T * (.75 + r() * .5); } n.net.push({ t: v.t, ten: 'nghi', k: .6 }); return t; },
  // do dự: định làm rồi dừng, thân dồn về sau, tay khựng
  dodu(n, v) { const t = v.t, d = so(v, 'dai', 1.2); n.net.push({ t, ten: 'longo', k: .8 }); n.tho.push({ t, nhip: 17, sau: .6 }); n.dang.push({ t, ma: n._cam ? 'DT010' : 'DT041', tron: .5, k: .5 }); return t + d; },
  // xác nhận: đã hiểu điều mình thấy. Mặt đổi chậm, hơi thở ngưng rồi mới gấp
  xacnhan(n, v, cx) { const t = v.t; cx.su({ t, loai: 'thay', ai: v.nv, gi: v.gi }); if (v.dich) n.nhin.push({ t, dich: v.dich, nhanh: .55 }); n.net.push({ t: t + .25, ten: 'camlang', k: .7, dai: .5 }, { t: t + 1.1, ten: 'so', k: so(v, 'muc', .8), dai: .7 }); n.tho.push({ t: t + .1, nhip: 1.5, sau: .05 }, { t: t + 1.5, nhip: 27, sau: .8 }); n.run.push({ t0: t + 1.2, t1: t + so(v, 'dai', 4), k: .5 * so(v, 'muc', .8) }); return t + 1.6; },
  // giật mình rồi mới quay về phía tiếng
  giat(n, v, cx) { const t = v.t, k = so(v, 'k', .8); cx.su({ t, loai: 'nghe', ai: v.nv, gi: v.gi || v.tu }); n.giat.push({ t: t + .17, k, tu: Array.isArray(v.tu) ? v.tu : cx.diem(v.tu, t) }); n.net.push({ t: t + .15, ten: 'ngac', k: .6 + .4 * k, dai: .12 }, { t: t + .9, ten: 'so', k: .55 * k + .2, dai: .6 }); n.tho.push({ t: t + .15, nhip: 3, sau: .9 }, { t: t + .8, nhip: 26, sau: .7 }); if (v.tu) n.nhin.push({ t: t + .13, dich: v.tu, nhanh: 1.7 }); return t + .5; },   // mắt trước (0,13 s), rồi mặt, vai và đầu rụt (0,17 s); hông và chân do @xoay, @di sau đó
  hoitinh(n, v) { const t = v.t; n.net.push({ t, ten: 'met', k: .5, dai: 1 }, { t: t + 2, ten: 'binh', k: 1, dai: 1.5 }); n.tho.push({ t, nhip: 16, sau: .9 }, { t: t + 3.5, nhip: 13, sau: .45 }); n.dang.push({ t: t + .2, ma: 'DT080', tron: .7 }); return t + 2.4; },
};
