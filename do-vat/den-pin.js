// ĐÈN PIN cầm tay. Gốc ở chỗ nắm, thân dọc theo +y của bàn tay (trục cầm), chùm sáng ra phía +y.
import { THREE } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { kimLoai, tru, phatSang } from '../hinh/vat-lieu.js';
export default {
  ma: 'VD02', ten: 'Đèn pin kim loại', loai: 'den', camTay: 1, kich: [.04, .2, .04], roi: { nua: [.075, .121], r: .0262 },
  dong: (track = {}) => t => ({ sang: lucKhoa(track.sang, t) ?? 1 }),
  diem(ten) { return { p: ten === 'dau' ? [0, .13, 0] : [0, 0, 0], truc: [0, 1, 0], phap: [0, 0, 1], hinh: { loai: 'tru', r: .0150, dai: .13, tuDo: 1 } }; },
  // tâm sáng lùi .42 m sau đầu đèn: soi sát cửa vẫn là một vầng rộng, không cháy thành đốm (ý từ Emp021/pov-horror-shorts flashlight.tsx, MIT, tự viết lại); `gan` để tay và thân đèn không tự che
  den: ts => ({ loai: 'chum', p: [0, .135 - .42, 0], huong: [0, 1, 0], mau: '#ffe9c8', cuong: ts.cuong ?? 15, tam: 11, goc: ts.goc ?? 21, mem: .7, giam: 1.35, gan: .46, bong: 1, chum: 1 }),
  dung(S, ts) { const g = new THREE.Group(), k = kimLoai('#2b2d31', { nham: .42 }), v = kimLoai('#73767c'); tru(g, .0145, .0145, .13, k, [0, -.01, 0]); for (let i = 0; i < 6; i++) tru(g, .0156, .0156, .004, k, [0, -.06 + i * .012, 0]); tru(g, .024, .0155, .038, k, [0, .074, 0]); tru(g, .0255, .0255, .026, k, [0, .105, 0]); tru(g, .0262, .0262, .004, v, [0, .119, 0]); const kinh = phatSang('#fff0d0', 1); tru(g, .0215, .0215, .002, kinh, [0, .1195, 0], null, 0); return { g, cap(tt) { kinh.color.set('#fff0d0').multiplyScalar(.05 + 5 * tt.sang); } }; },
};
