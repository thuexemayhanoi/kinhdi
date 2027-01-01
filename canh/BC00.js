// BC00 — PHÒNG THỬ KỸ THUẬT: một bức tường có lỗ cửa, sàn ván, hành lang tối phía sau. Dùng cho KD00 và các bài thử hồi quy.
import { THREE } from '../hinh/nen.js';
import { go, son, hop } from '../hinh/vat-lieu.js';
export default {
  ma: 'BC00', ten: 'Phòng thử kỹ thuật', nen: 'go', vang: 'phong-khach', kich: [-3, 3, -3.2, 3.4], ho: ['x1', 'z1'],
  den: {
    tran: { loai: 'vom', p: [-.6, 2.5, 1.0], den: [-.6, 0, .8], mau: '#ffd9a8', cuong: 20, tam: 7, goc: 62, mem: .9, bong: 1 },
    trang: { loai: 'huong', p: [4, 4.5, 3.5], den: [0, .6, 0], mau: '#8fb0e8', cuong: .55, bong: 0 },
    nen: { loai: 'bau', mau: '#5d6c8c', dat: '#3a3027', cuong: .55 },
  },
  vat: { cua1: { loai: 'VD01', dat: [-.43, 0, -1, 0] } },
  can: [[-3, -1.14, -.5, -1, 0, 2.7], [.5, -1.14, 3, -1, 0, 2.7], [1.14, -3.3, 1.26, -1.14, 0, 2.7], [-1.26, -3.3, -1.14, -1.14, 0, 2.7]], diem: { khe: [0, 1.3, -1.05], trong: [0, 1.2, -2.2], sau: [1.2, 1.4, 3.2], goc: [-2.4, 1.2, 2.6], giua: [0, 1.1, 1.0], goc1: [-2.8, 1.0, -.75], goc2: [2.8, 1.0, -.75], goc3: [2.8, 1.0, 3.1], goc4: [-2.8, 1.0, 3.1], trongXa: [0, 1.3, -2.9] },
  dung() {
    const g = new THREE.Group(), t = son('#8f8a7c', { cu: .5, seed: 2, lap: [2, 1.4] }), chan = son('#c9c2b2', { cu: .3, seed: 4 }); const san = new THREE.Mesh(new THREE.PlaneGeometry(6, 7.6).rotateX(-Math.PI / 2), go('#8a6a4a', { van: 8, seed: 5, lap: [1.4, 1.4], nham: .5 })); san.receiveShadow = true; san.position.z = .0; g.add(san);
    hop(g, [2.5, 2.7, .14], t, [-1.755, 1.35, -1.07]); hop(g, [2.5, 2.7, .14], t, [1.755, 1.35, -1.07]); hop(g, [1.02, .58, .14], t, [0, 2.41, -1.07]); for (const x of [-1.77, 1.77]) hop(g, [2.46, .11, .02], chan, [x, .055, -.99]);
    hop(g, [.12, 2.7, 7], t, [-3.06, 1.35, .2]); hop(g, [6, 2.7, .12], t, [0, 1.35, -3.3]); hop(g, [.12, 2.7, 2.2], t, [1.2, 1.35, -2.2]); hop(g, [.12, 2.7, 2.2], t, [-1.2, 1.35, -2.2]); return g;
  },
};
