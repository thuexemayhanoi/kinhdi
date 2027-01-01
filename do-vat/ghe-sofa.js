// SOFA / GHẾ BÀNH vải nhung cũ. ts.cho = số chỗ (1 = ghế bành, 3 = sofa). Gốc ở giữa, sát sàn, mặt ngồi về +z. track.lun: 0..1 đệm giữa lún như có người ngồi.
import { THREE } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { go, luoi } from '../hinh/vat-lieu.js';
import { vai, hopBo, tien, canHop } from './phu-my.js';
const mac = { cho: 3, mau: '#6b5a3c', oRong: .60 }, rongO = o => o.cho * o.oRong + .36;
export default {
  ma: 'VD25', ten: 'Sofa và ghế bành', loai: 'noi-that', kich: [2.16, .86, .9],
  dong: (track = {}) => t => ({ lun: lucKhoa(track.lun, t) ?? 0 }),
  diem(ten, tt, ts) { const o = { ...mac, ...ts }; return ten === 'ngoi' ? { p: [0, .46, .1], truc: [1, 0, 0], phap: [0, 1, 0] } : ten === 'sauLung' ? { p: [0, .86, -.42], truc: [1, 0, 0], phap: [0, 0, -1] } : { p: [rongO(o) / 2 - .09, .62, .25], truc: [0, 0, 1], phap: [0, 1, 0] }; },
  can: ts => canHop(rongO({ ...mac, ...ts }), .88, .84),
  dung(S, ts) {
    const o = { ...mac, ...ts }, g = new THREE.Group(), m = vai(o.mau, { seed: 61, lap: [5, 5], nham: .9 }), W = rongO(o), t = go('#3b2617', { seed: 9 }); for (const x of [-1, 1]) for (const z of [-1, 1]) tien(g, [[.016, 0], [.03, .05], [.026, .1]], t, [x * (W / 2 - .09), 0, z * .36], { n: 12, tron: 8 });
    hopBo(g, [W - .04, .22, .80], .04, m, [0, .20, 0]); const b = hopBo(g, [W - .06, .60, .20], .09, m, [0, .56, -.335], [-.16, 0, 0]); for (const s of [-1, 1]) { hopBo(g, [.16, .44, .80], .05, m, [s * (W / 2 - .09), .33, .01]); luoi(g, new THREE.CylinderGeometry(.095, .095, .81, 24), m, [s * (W / 2 - .09), .55, .01], [Math.PI / 2, 0, 0]); } const dem = [];
    for (let i = 0; i < o.cho; i++) { const x = (i - (o.cho - 1) / 2) * o.oRong; dem.push(hopBo(g, [o.oRong - .012, .58, .16], .06, m, [x, .385, .10], [-Math.PI / 2, 0, (i % 2 - .5) * .02])); hopBo(g, [o.oRong - .02, .42, .15], .08, m, [x, .645, -.215], [-.2, 0, (i - 1) * .015]); }
    return { g, cap(tt) { const k = dem[(o.cho - 1) >> 1]; k.scale.z = 1 - .32 * tt.lun; k.position.y = .385 - .03 * tt.lun; } };
  },
};
