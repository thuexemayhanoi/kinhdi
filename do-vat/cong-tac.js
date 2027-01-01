// CÔNG TẮC TƯỜNG kiểu Mỹ (cần gạt). Gốc ở tâm mặt công tắc, lưng áp tường. track.bat: 1 = gạt lên.
import { THREE } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { son, hop, tru, kimLoai } from '../hinh/vat-lieu.js';
import { hopBo } from './phu-my.js';
export default {
  ma: 'VD19', ten: 'Công tắc tường cần gạt', loai: 'thiet-bi', kich: [.07, .115, .02],
  dong: (track = {}) => t => ({ bat: lucKhoa(track.bat, t) ?? 1 }),
  diem: (ten, tt) => ({ p: [0, (tt.bat - .5) * .018, .02], truc: [1, 0, 0], phap: [0, 0, 1] }),
  dung(S, ts) { const g = new THREE.Group(), m = son(ts.mau || '#e2d9c2', { nham: .35, cu: .35, seed: 8 }); hopBo(g, [.072, .116, .007], .006, m, [0, 0, .0035]); hop(g, [.012, .026, .002], son('#8c8470'), [0, 0, .0075], null, 0); const c = new THREE.Group(); c.position.z = .006; g.add(c); hop(c, [.008, .010, .018], m, [0, 0, .008]); for (const s of [-1, 1]) tru(g, .003, .003, .002, kimLoai('#9a927e'), [0, s * .042, .0075], [Math.PI / 2, 0, 0], 0, 8); return { g, cap(tt) { c.rotation.x = (.5 - tt.bat) * 1.0; } }; },
};
