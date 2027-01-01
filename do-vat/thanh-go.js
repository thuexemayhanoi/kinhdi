// THANH GỖ CHẮN LỐI nằm trên sàn. Gốc ở giữa, mặt dưới chạm sàn. ts: dai (dọc x), cao, day
import { THREE } from '../hinh/nen.js';
import { go, hop } from '../hinh/vat-lieu.js';
const mac = { dai: 1.1, cao: .16, day: .16 };
export default {
  ma: 'VD89', ten: 'Thanh gỗ chắn lối', loai: 'vat-can', kich: [1.1, .16, .16], dong: () => () => ({ goc: 0 }),
  diem: (ten, tt, ts) => ({ p: [0, (ts.cao ?? mac.cao), 0], truc: [1, 0, 0], phap: [0, 1, 0] }), can: () => [],
  dung(S, ts) { const o = { ...mac, ...ts }, g = new THREE.Group(), m = go('#6a4e35', { van: 3, seed: 12, lap: [1, .25], nham: .8 }); hop(g, [o.dai, o.cao, o.day], m, [0, o.cao / 2, 0]); return { g, cap() {} }; },
};
