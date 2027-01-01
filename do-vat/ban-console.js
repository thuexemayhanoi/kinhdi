// BÀN CONSOLE hẹp kê sát tường. Gốc ở giữa, sát sàn, lưng về −z (mép sau tại z = −sau/2).
import { THREE } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { go, hop, kimLoai } from '../hinh/vat-lieu.js';
import { tien, cau, canHop } from './phu-my.js';
const mac = { rong: 1.0, sau: .34, cao: .79, mau: '#5a3a24' };
export default {
  ma: 'VD14', ten: 'Bàn console gỗ', loai: 'noi-that', kich: [1, .79, .34],
  dong: (track = {}) => t => ({ ngan: lucKhoa(track.ngan, t) ?? 0 }),
  diem(ten, tt, ts) { const o = { ...mac, ...ts }; return ten === 'ngan' ? { p: [-o.rong / 4, o.cao - .1, o.sau / 2 + .02 + tt.ngan * .2], truc: [1, 0, 0], phap: [0, 0, 1] } : { p: [0, o.cao, 0], truc: [1, 0, 0], phap: [0, 1, 0] }; },
  can: ts => { const o = { ...mac, ...ts }; return canHop(o.rong, o.sau, o.cao); },
  dung(S, ts) {
    const o = { ...mac, ...ts }, g = new THREE.Group(), m = go(o.mau, { seed: 11, nham: .36 }), W = o.rong, D = o.sau, H = o.cao, k = kimLoai('#8c7544');
    const mat = new THREE.Group(); mat.rotation.z = Math.PI / 2; g.add(mat); mat.position.y = H - .013; hop(mat, [.026, W, D], m); hop(g, [W - .05, .012, D - .03], m, [0, H - .032, 0]); hop(g, [W - .09, .13, D - .07], m, [0, H - .10, -.008]);
    const ng = []; for (const s of [-1, 1]) { const q = new THREE.Group(); g.add(q); hop(q, [W / 2 - .085, .10, .016], m, [s * W / 4 * .96, H - .10, D / 2 - .036]); cau(q, .011, k, [s * W / 4 * .96, H - .10, D / 2 - .016], [1, 1, .8], 1, 12); ng.push(q); }
    for (const x of [-1, 1]) for (const z of [-1, 1]) { const X = x * (W / 2 - .05), Z = z * (D / 2 - .045); hop(g, [.045, .15, .045], m, [X, H - .11, Z]); tien(g, [[.012, 0], [.015, .02], [.011, .05], [.016, .30], [.021, .50], [.014, .535], [.022, .55], [.016, .57], [.022, .61]], m, [X, 0, Z], { n: 14 }); }
    hop(g, [W - .1, .018, D - .09], m, [0, .16, 0]); return { g, cap(tt) { ng[0].position.z = tt.ngan * .2; } };
  },
};
