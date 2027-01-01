// VÁCH NAN GỖ đứng: các thanh dọc cách đều, ánh sáng phía sau lọt thành vạch. Gốc giữa mép dưới, mặt trước +z.
import { THREE } from '../hinh/nen.js';
import { go, hop } from '../hinh/vat-lieu.js';
const mac = { rong: .98, cao: 2.02, so: 8, day: .03, hep: .5 };
// tâm các khe theo x, trái sang phải, và bề rộng khe
export const khe = ts => { const o = { ...mac, ...ts }, b = o.rong / o.so; return { x: Array.from({ length: o.so - 1 }, (_, i) => -o.rong / 2 + b * (i + 1)), rong: b * (1 - o.hep) }; };
export default {
  ma: 'VD91', ten: 'Vách nan gỗ', loai: 'vach', kich: [.98, 2.02, .03], dong: () => () => ({}), diem: () => ({ p: [0, 1.2, 0], truc: [0, 1, 0], phap: [0, 0, 1] }), khe,
  can: ts => { const o = { ...mac, ...ts }; return [{ a: [-o.rong / 2, 0], b: [o.rong / 2, 0], day: o.day, y: [0, o.cao] }]; },
  dung(S, ts) { const o = { ...mac, ...ts }, g = new THREE.Group(), m = go(ts.mau || '#4c3626', { seed: 21 }), b = o.rong / o.so; for (let i = 0; i < o.so; i++) hop(g, [b * o.hep, o.cao, o.day], m, [-o.rong / 2 + b * (i + .5), o.cao / 2, 0]); for (const y of [.04, o.cao * .5, o.cao - .04]) hop(g, [o.rong, .05, o.day * .8], m, [0, y, 0]); return { g, cap() {} }; },
};
