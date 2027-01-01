// TỦ LẠNH cũ bo góc. Gốc ở giữa, sát sàn, mặt trước +z, bản lề bên trái. track.goc: độ mở cửa (dương = mở ra ngoài). Ngăn trong sáng lên khi hé cửa.
import { THREE, ss } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { son, kimLoai, hop, luoi } from '../hinh/vat-lieu.js';
import { hopBo, canHop } from './phu-my.js';
const mac = { rong: .72, cao: 1.66, sau: .66, mau: '#b9c2b0' }, RAD = Math.PI / 180;
export default {
  ma: 'VD21', ten: 'Tủ lạnh cũ bo góc', loai: 'thiet-bi', kich: [.72, 1.66, .7],
  dong: (track = {}) => t => ({ goc: lucKhoa(track.goc, t) ?? 0 }),
  diem(ten, tt, ts) { const o = { ...mac, ...ts }, g = tt.goc * RAD, x = o.rong - .07, z = .115, c = Math.cos(g), s = Math.sin(g); return ten === 'trong' ? { p: [0, 1.1, 0] } : { p: [-o.rong / 2 + x * c + z * s * -1, 1.0, o.sau / 2 - .05 + x * s + z * c], truc: [0, 1, 0], phap: [-s, 0, c] }; },
  can(ts, tt) { const o = { ...mac, ...ts }, g = (tt?.goc || 0) * RAD; return [...canHop(o.rong, o.sau, o.cao), ...(g > .02 ? [{ a: [-o.rong / 2, o.sau / 2], b: [-o.rong / 2 + Math.cos(g) * o.rong, o.sau / 2 + Math.sin(g) * o.rong], day: .08, y: [.1, o.cao] }] : [])]; },
  dung(S, ts) {
    const o = { ...mac, ...ts }, g = new THREE.Group(), m = son(o.mau, { nham: .26, cu: .6, seed: 36 }), k = kimLoai('#a7a79f', { nham: .25 }), tr = new THREE.MeshStandardMaterial({ color: '#cfd6d2', roughness: .5, emissive: '#dfe9ee', emissiveIntensity: 0 }), W = o.rong, H = o.cao, D = o.sau - .07, zt = o.sau / 2 - .07;
    hop(g, [W - .06, .08, D - .06], son('#15171a'), [0, .04, -.035]); for (const x of [-1, 1]) hop(g, [.05, H - .08, D], m, [x * (W / 2 - .025), .08 + (H - .08) / 2, zt - D / 2]); hop(g, [W, .05, D], m, [0, H - .025, zt - D / 2]); hop(g, [W, .05, D], m, [0, .105, zt - D / 2]); hop(g, [W, H - .08, .04], m, [0, .08 + (H - .08) / 2, zt - D + .02]); luoi(g, new THREE.BoxGeometry(W - .112, H - .20, D - .09), (() => { const q = tr; q.side = THREE.BackSide; return q; })(), [0, .08 + (H - .08) / 2, zt - D / 2 + .01], null, 0); for (const y of [.55, .9, 1.25]) hop(g, [W - .12, .008, D - .14], son('#b9c0bd', { nham: .4 }), [0, y, zt - D / 2 - .01], null, 0);
    const c = new THREE.Group(); c.position.set(-W / 2, 0, zt + .006); g.add(c); hopBo(c, [W, H - .1, .075], .055, m, [W / 2, .09 + (H - .1) / 2, .037]); hop(c, [W - .05, H - .17, .01], son('#8f9690', { seed: 4 }), [W / 2, .09 + (H - .1) / 2, -.003], null, 0); hopBo(c, [.022, .24, .022], .008, k, [W - .07, 1.0, .11]); for (const y of [.9, 1.1]) hop(c, [.018, .018, .035], k, [W - .07, y, .09]); hopBo(c, [.16, .035, .008], .01, k, [W / 2, 1.42, .078]); hop(c, [W - .12, .006, .004], k, [W / 2, 1.3, .077], null, 0);
    return { g, cap(tt) { c.rotation.y = -tt.goc * RAD; tr.emissiveIntensity = .85 * ss(.5, 3, tt.goc); } };
  },
};
