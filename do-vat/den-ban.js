// ĐÈN BÀN chân gốm, chao vải. Gốc ở đáy chân đèn. Ánh sáng từ bóng trong chao; chao sáng theo đúng mức đèn.
import { THREE } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { son, kimLoai, luoi, tru } from '../hinh/vat-lieu.js';
import { tien, ong, vai } from './phu-my.js';
const mac = { cao: .52, mau: '#47655f', chao: '#ffcf8e', cuong: 5.2, tam: 5.2, giam: 1.35 };
export default {
  ma: 'VD10', ten: 'Đèn bàn chân gốm', loai: 'den', kich: [.3, .52, .3],
  dong: (track = {}) => t => ({ sang: lucKhoa(track.sang, t) ?? 1 }),
  diem: ten => ten === 'cong' ? { p: [0, .30, .05], truc: [0, 1, 0], phap: [0, 0, 1] } : { p: [0, .42, 0], truc: [0, 1, 0], phap: [0, 0, 1] },
  den: ts => { const o = { ...mac, ...ts }; return { loai: 'diem', p: [0, .40, .07], mau: o.mauDen || '#ffb469', cuong: o.cuong, tam: o.tam, giam: o.giam }; },
  can: () => [{ a: [-.14, 0], b: [.14, 0], day: .28, y: [0, .52] }],
  dung(S, ts) {
    const o = { ...mac, ...ts }, g = new THREE.Group(), gom = son(o.mau, { nham: .22, cu: .25, seed: 21 }), dong = kimLoai('#8c7544');
    tru(g, .075, .08, .018, dong, [0, .009, 0], null, 0); tien(g, [[.055, .018], [.082, .05], [.098, .10], [.092, .15], [.060, .20], [.030, .235], [.024, .255], [.03, .262], [.012, .27]], gom, null, { bong: 0, n: 36, tron: 40 }); tru(g, .007, .007, .11, dong, [0, .30, 0], null, 0);
    const mc = vai('#d8c29a', { seed: 5, lap: [6, 2], them: { side: THREE.DoubleSide, emissive: new THREE.Color(o.chao), emissiveIntensity: 1 } }); mc.emissiveMap = mc.map;
    luoi(g, new THREE.CylinderGeometry(.095, .155, .20, 40, 1, true), mc, [0, .40, 0], null, 0); for (const [y, r] of [[.301, .155], [.499, .096]]) luoi(g, new THREE.TorusGeometry(r, .003, 6, 40).rotateX(Math.PI / 2), son('#8d7650', { seed: 3 }), [0, y, 0], null, 0);
    const bong = luoi(g, new THREE.SphereGeometry(.03, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffd9a0' }), [0, .39, 0], null, 0), goc = bong.material.color.clone(); ong(g, [[0, .30, .01], [.01, .28, .03], [.012, .24, .032], [.012, .215, .032]], .0014, dong, { bong: 0, n: 12, canh: 5 });
    return { g, cap(tt, t, muc = 1) { const k = tt.sang * muc; mc.emissiveIntensity = 1.7 * k; bong.material.color.copy(goc).multiplyScalar(.1 + 3 * k); } };
  },
};
