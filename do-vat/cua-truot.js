// CỬA TRƯỢT shoji / fusuma trên ray. Gốc ở chân cạnh khép, cánh đóng trải dọc +x, mặt trước là +z. `mo` = mét đã trượt về +x (chieu −1: về −x).
import { THREE, cl } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { kimLoai, tru } from '../hinh/vat-lieu.js';
import { canhCua } from '../canh/BC11-chung.js';
export const mac = { kieu: 'shoji', rong: .91, cao: 1.80, day: .030, mo: 0, moMax: .88, chieu: 1, tayCao: .92, seed: 1, rung: 1 };
const lay = ts => ({ ...mac, ...ts });
export default {
  ma: 'VD31', ten: 'Cửa trượt shoji, fusuma', loai: 'cua', kich: [.91, 1.8, .03],
  // mo: mét; kenh: cánh lệch ray (độ, rất nhỏ) lúc đang chạy, để cửa cũ không trượt như trên băng
  dong(track = {}, ts = {}) { const o = lay(ts), f = t => cl(lucKhoa(track.mo, t) ?? o.mo, 0, o.moMax); return t => { const mo = f(t), v = (f(t + .02) - f(t - .02)) / .04; return { mo, vt: v, kenh: o.rung * cl(Math.abs(v), 0, .6) * .35 * Math.sin(mo * 61) + cl(v * .25, -.15, .15) }; }; },
  // tay: hõm kéo mặt trước; tay2: mặt sau; mep: cạnh khép ngang ngực; khe: giữa khoảng đã mở; giua: giữa cánh
  diem(ten, tt, ts) { const o = lay(ts), s = o.chieu, x = d => s * (tt.mo + d), z = o.day / 2; switch (ten) { case 'tay': case '': return { p: [x(.075), o.tayCao, z + .004], truc: [0, 1, 0], phap: [0, 0, 1] }; case 'tay2': return { p: [x(.075), o.tayCao, -z - .004], truc: [0, 1, 0], phap: [0, 0, -1] }; case 'mep': return { p: [x(0), 1.12, 0], truc: [0, 1, 0], phap: [-s, 0, 0] }; case 'khe': return { p: [s * tt.mo / 2, 1.2, 0] }; default: return { p: [x(o.rong / 2), o.cao * .6, z] }; } },
  can(ts, tt) { const o = lay(ts), s = o.chieu; return [{ a: [s * tt.mo, 0], b: [s * (tt.mo + o.rong), 0], day: o.day, y: [0, o.cao] }]; },
  dung(S, ts) {
    const o = lay(ts), g = new THREE.Group(), c = canhCua({ ...o, loai: o.kieu }); g.add(c);
    // hikite: chén đồng lõm, ngón tay móc vào
    const k = kimLoai('#5d4a2c', { nham: .5, kim: .7 }), t = kimLoai('#17120c', { nham: .8, kim: .2 }); for (const z of [1, -1]) { const X = -o.chieu * (o.rong / 2 - .075), d = z * (o.kieu === 'fusuma' ? o.day * .36 : o.day / 2), r = o.kieu === 'fusuma' ? .030 : .0145; tru(c, r, r, .003, k, [X, o.tayCao, d + z * .001], [Math.PI / 2, 0, 0], 0, 24).scale.z = o.kieu === 'fusuma' ? 1 : 2.6; tru(c, r * .78, r * .78, .003, t, [X, o.tayCao, d + z * .0016], [Math.PI / 2, 0, 0], 0, 24).scale.z = o.kieu === 'fusuma' ? 1 : 2.7; }
    return { g, cap(tt) { c.position.x = o.chieu * (tt.mo + o.rong / 2); c.rotation.z = tt.kenh * Math.PI / 180; } };
  },
};
