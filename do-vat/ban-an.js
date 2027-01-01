// BÀN ĂN GỖ chân vuông, đủ cao và rộng để người chui lọt. Gốc ở giữa, sát sàn. ts: dai (x), sau (z), cao.
import { THREE } from '../hinh/nen.js';
import { go, hop } from '../hinh/vat-lieu.js'; import { hopBo, canHop } from './phu-my.js';
const so = ts => ({ W: ts?.dai ?? 1.5, D: ts?.sau ?? .85, H: ts?.cao ?? .76 });
export default {
  ma: 'VD29', ten: 'Bàn ăn gỗ', loai: 'noi-that', kich: [1.5, .76, .85],
  dong: () => () => ({}),
  diem: (ten, tt, ts) => { const { W, D, H } = so(ts); return ten === 'gam' ? { p: [0, .35, 0] } : ten === 'mep' ? { p: [0, H - .02, D / 2], truc: [1, 0, 0], phap: [0, 0, 1] } : { p: [0, H, 0], truc: [1, 0, 0], phap: [0, 1, 0] }; },
  can: ts => { const { W, D, H } = so(ts), r = (rong, sau, cao, cx, cz, y0) => canHop(rong, sau, cao, cx, cz, y0), L = [...r(W, D, H, 0, 0, H - .11)]; for (const x of [-1, 1]) for (const z of [-1, 1]) L.push(...r(.07, .07, H, x * (W / 2 - .06), z * (D / 2 - .06), 0)); return L; },
  dung(S, ts) { const { W, D, H } = so(ts), g = new THREE.Group(), m = go(ts?.mau || '#5f4028', { van: 6, seed: 47, nham: .5 }); hopBo(g, [W, D, .034], .03, m, [0, H - .017, 0], [-Math.PI / 2, 0, 0]); for (const z of [-1, 1]) hop(g, [W - .16, .075, .022], m, [0, H - .072, z * (D / 2 - .07)]); for (const x of [-1, 1]) { hop(g, [.022, .075, D - .16], m, [x * (W / 2 - .07), H - .072, 0]); for (const z of [-1, 1]) hop(g, [.062, H - .034, .062], m, [x * (W / 2 - .06), (H - .034) / 2, z * (D / 2 - .06)]); } return { g, cap() {} }; },
};
