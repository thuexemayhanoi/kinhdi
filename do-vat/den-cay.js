// ĐÈN CÂY phòng khách. Gốc ở đáy. Chùm vòm hướng xuống có bóng; chao sáng theo mức đèn.
import { THREE } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { kimLoai, son, luoi, tru } from '../hinh/vat-lieu.js';
import { tien, ong, vai } from './phu-my.js';
const mac = { cuong: 11, tam: 6, goc: 76, mem: .8, bong: 1, mauDen: '#ffbd78', chao: '#ffc98a' };
export default {
  ma: 'VD11', ten: 'Đèn cây chao vải', loai: 'den', kich: [.44, 1.62, .44],
  dong: (track = {}) => t => ({ sang: lucKhoa(track.sang, t) ?? 1 }),
  diem: () => ({ p: [.06, 1.16, 0], truc: [0, 1, 0], phap: [1, 0, 0] }), can: () => [{ a: [-.14, 0], b: [.14, 0], day: .28, y: [0, 1.62] }],
  den: ts => { const o = { ...mac, ...ts }; return { loai: 'vom', p: [0, 1.50, 0], huong: [0, -1, 0], mau: o.mauDen, cuong: o.cuong, tam: o.tam, goc: o.goc, mem: o.mem, bong: o.bong, boBong: 2048, lechBong: -.0022, lechPhap: .035 }; },
  dung(S, ts) {
    const o = { ...mac, ...ts }, g = new THREE.Group(), d = kimLoai('#6f5c38', { nham: .45 }); tien(g, [[0, 0], [.15, .004], [.152, .018], [.11, .032], [.04, .045], [.02, .08], [.014, .12]], d, null, { n: 32, tron: 30, bong: 0 }); tru(g, .0115, .0115, 1.3, d, [0, .75, 0], null, 0); for (const y of [.5, 1.0]) tien(g, [[.011, 0], [.022, .012], [.011, .03]], d, [0, y, 0], { n: 16, tron: 10, bong: 0 });
    const mc = vai('#d8c29a', { seed: 5, lap: [8, 3], them: { side: THREE.DoubleSide, emissive: new THREE.Color(o.chao) } }); mc.emissiveMap = mc.map; luoi(g, new THREE.CylinderGeometry(.12, .215, .26, 44, 1, true), mc, [0, 1.49, 0], null, 0); for (const [y, r] of [[1.361, .215], [1.619, .121]]) luoi(g, new THREE.TorusGeometry(r, .0035, 6, 44).rotateX(Math.PI / 2), son('#8d7650', { seed: 3 }), [0, y, 0], null, 0);
    ong(g, [[.03, 1.36, .0], [.06, 1.28, 0], [.06, 1.15, 0]], .0013, d, { n: 10, canh: 4, bong: 0 }); return { g, cap(tt, t, muc = 1) { mc.emissiveIntensity = 1.35 * tt.sang * muc; } };
  },
};
