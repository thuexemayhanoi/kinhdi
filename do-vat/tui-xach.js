// TÚI XÁCH VẢI BỐ NẶNG. Gốc ở giữa quai; túi treo về phía ngón tay (+z của bàn tay đang buông thõng), quai chạy dọc trục cầm y.
import { THREE } from '../hinh/nen.js';
import { son, hop, kimLoai } from '../hinh/vat-lieu.js';
const mac = { rong: .40, cao: .30, day: .19, mau: '#4d4a3c' };
export default {
  ma: 'VD88', ten: 'Túi vải bố nặng', loai: 'tui', kich: [.19, .40, .36], roi: { xuong: [0, 0, 1], cao: .395 },
  dong: () => () => ({ goc: 0 }),
  diem: () => ({ p: [0, 0, 0], truc: [0, 1, 0], phap: [1, 0, 0] }),
  can: () => [],
  dung(S, ts) {
    const o = { ...mac, ...ts }, g = new THREE.Group(), vai = son(o.mau, { cu: .5, seed: 9, nham: .95 }), quai = son('#2c2620', { cu: .3, seed: 10 }), khoa = kimLoai('#8d8672', { nham: .4 });
    const than = hop(g, [o.day, o.rong, o.cao], vai, [0, 0, .09 + o.cao / 2]); const P = than.geometry.attributes.position; for (let i = 0; i < P.count; i++) if (P.getZ(i) < 0) P.setX(i, P.getX(i) * .45); than.geometry.computeVertexNormals();
    hop(g, [.03, .15, .016], quai, [0, 0, 0]); for (const s of [-1, 1]) { const q = hop(g, [.03, .012, .12], quai, [0, s * .088, .05]); q.rotation.x = -s * .25; hop(g, [.045, .03, .02], khoa, [0, s * .105, .10]); hop(g, [o.day + .006, .03, o.cao * .92], quai, [0, s * .105, .10 + o.cao / 2]); }
    return { g, cap() {} };
  },
};
