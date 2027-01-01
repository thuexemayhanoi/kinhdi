// GHẾ GỖ tựa nan. Gốc ở giữa, sát sàn, lưng ghế về −z. track.nga: độ ngả ra sau quanh chân sau (0..90), ghế đổ thật.
import { THREE } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { go, hop } from '../hinh/vat-lieu.js';
import { tien, hopBo, canHop } from './phu-my.js';
const S0 = .44, D = .40, W = .42;
export default {
  ma: 'VD13', ten: 'Ghế gỗ tựa nan', loai: 'noi-that', kich: [.44, .96, .48],
  dong: (track = {}) => t => ({ nga: lucKhoa(track.nga, t) ?? 0 }),
  diem: ten => ten === 'ngoi' ? { p: [0, S0 + .015, .02], truc: [1, 0, 0], phap: [0, 1, 0] } : { p: [0, .93, -D / 2 - .05], truc: [1, 0, 0], phap: [0, 0, -1] },
  can: () => [...canHop(W, D, S0), ...canHop(W - .04, .05, .96, 0, -D / 2 - .02, S0)],   // mặt ngồi và lưng ghế riêng, để người ngồi không bị tính là lún vào khối đặc
  dung(S, ts) {
    const g = new THREE.Group(), q = new THREE.Group(), m = go(ts.mau || '#6e4a2d', { seed: 33, nham: .46 }); q.position.z = -D / 2; g.add(q); const Z = D / 2;
    hopBo(q, [W, D + .02, .032], .05, m, [0, S0, Z], [-Math.PI / 2, 0, 0]); for (const x of [-1, 1]) { tien(q, [[.012, 0], [.017, .05], [.014, .12], [.021, .22], [.014, .33], [.018, .42]], m, [x * (W / 2 - .045), 0, Z + D / 2 - .04], { n: 14, tron: 20 }); const c = tien(q, [[.013, 0], [.017, .2], [.018, .44], [.015, .7], [.013, .94], [.0, .955]], m, [x * (W / 2 - .03), 0, .0], { n: 12, tron: 16 }); c.rotation.x = -.06; hop(q, [.016, .016, D - .06], m, [x * (W / 2 - .04), .17, Z]); }
    hop(q, [W - .08, .016, .016], m, [0, .24, Z + D / 2 - .04]); hop(q, [W - .08, .016, .016], m, [0, .20, 0]); hopBo(q, [W - .02, .095, .018], .02, m, [0, .895, -.052], [-.06, 0, 0]); for (let i = 0; i < 5; i++) { const t = tien(q, [[.006, 0], [.010, .2], [.006, .4]], m, [(i - 2) * .068, S0 + .01, -.026], { n: 8, tron: 10 }); t.rotation.x = -.06; }
    return { g, cap(tt) { q.rotation.x = -tt.nga * Math.PI / 180; } };
  },
};
