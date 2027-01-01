// MÁY GIẶT / MÁY SẤY cũ. ts.kieu: 'tren' = cửa trên, 'truoc' = cửa tròn phía trước có kính. Gốc ở giữa, sát sàn, mặt trước +z.
// track.rung: 0..1 rung lắc khi vắt; track.nap: độ mở nắp/cửa; track.quay: số vòng lồng đã quay.
import { THREE, nhieu } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { son, kimLoai, hop, tru, luoi } from '../hinh/vat-lieu.js';
import { hopBo, canHop } from './phu-my.js';
const mac = { kieu: 'tren', mau: '#c9c6b8', rong: .68, cao: .92, sau: .64 };
export default {
  ma: 'VD20', ten: 'Máy giặt, máy sấy cũ', loai: 'thiet-bi', kich: [.68, 1.1, .64],
  dong: (track = {}) => t => { const r = lucKhoa(track.rung, t) ?? 0; return { nap: lucKhoa(track.nap, t) ?? 0, quay: lucKhoa(track.quay, t) ?? 0, x: r * .006 * (Math.sin(t * 2 * Math.PI * 9.3) + .5 * nhieu(t * 14, 3)), z: r * .004 * Math.cos(t * 2 * Math.PI * 9.3), ng: r * .006 * Math.sin(t * 2 * Math.PI * 4.65) }; },
  diem(ten, tt, ts) { const o = { ...mac, ...ts }; return ten === 'num' ? { p: [.2, o.cao + .1, -.22], truc: [0, 1, 0], phap: [0, 0, 1] } : o.kieu === 'truoc' ? { p: [.2, .52, o.sau / 2 + .035], truc: [0, 1, 0], phap: [0, 0, 1] } : { p: [0, o.cao + .02, o.sau / 2 - .06], truc: [1, 0, 0], phap: [0, 0, 1] }; },
  can: ts => { const o = { ...mac, ...ts }; return canHop(o.rong, o.sau, o.cao); },
  dung(S, ts) {
    const o = { ...mac, ...ts }, g = new THREE.Group(), q = new THREE.Group(), m = son(o.mau, { nham: .3, cu: .75, seed: 34 }), k = kimLoai('#8f9296', { nham: .3 }), toi = son('#17181a', { nham: .6 }), W = o.rong, H = o.cao, D = o.sau; g.add(q); let nap, long;
    for (const x of [-1, 1]) for (const z of [-1, 1]) tru(q, .022, .026, .04, toi, [x * (W / 2 - .06), .02, z * (D / 2 - .06)]);
    hopBo(q, [W, H - .06, D], .018, m, [0, (H - .06) / 2 + .035, 0]); hop(q, [W - .03, .05, .01], toi, [0, .07, D / 2 - .002], null, 0); hopBo(q, [W + .008, D + .008, .03], .02, m, [0, H - .012, 0], [-Math.PI / 2, 0, 0]);
    // bảng điều khiển nghiêng phía sau
    const b = new THREE.Group(); b.position.set(0, H + .08, -D / 2 + .075); b.rotation.x = -.22; q.add(b); hopBo(b, [W - .01, .17, .07], .02, m, [0, 0, 0]); hop(b, [W - .07, .11, .004], son('#3a3d3f', { nham: .35, cu: .5, seed: 3 }), [0, .005, .036], null, 0); for (const [x, r] of [[.2, .034], [.07, .02], [-.02, .02]]) { tru(b, r, r * 1.08, .026, k, [x, .005, .05], [Math.PI / 2, 0, 0], 1, 24); hop(b, [.004, r * 1.5, .004], toi, [x, .005, .0645], null, 0); } for (let i = 0; i < 5; i++) hop(b, [.05, .004, .002], son('#b9b4a2'), [-.22 + (i % 3) * .062, .025 - (i > 2) * .03, .039], null, 0);
    if (o.kieu === 'tren') { nap = new THREE.Group(); nap.position.set(0, H + .004, -.1); q.add(nap); hopBo(nap, [W - .14, D - .26, .016], .03, m, [0, .006, (D - .26) / 2], [-Math.PI / 2, 0, 0]); hop(nap, [.16, .012, .02], k, [0, .014, D - .29]); }
    else { const t = new THREE.Group(); t.position.set(0, .50, D / 2); q.add(t); luoi(t, new THREE.TorusGeometry(.205, .022, 12, 48), k, [0, 0, .006]); luoi(t, new THREE.CircleGeometry(.2, 40), toi, [0, 0, .003], null, 0); long = new THREE.Group(); long.position.z = .004; t.add(long); for (let i = 0; i < 3; i++) { const a = i * 2.094; hop(long, [.03, .11, .004], k, [Math.sin(a) * .13, Math.cos(a) * .13, 0], [0, 0, -a], 0); } for (let i = 0; i < 40; i++) { const a = i * 2.399, r = .03 + .16 * Math.sqrt(i / 40); tru(long, .0045, .0045, .002, son('#4a4d50'), [Math.cos(a) * r, Math.sin(a) * r, .001], [Math.PI / 2, 0, 0], 0, 6); }
      nap = new THREE.Group(); nap.position.set(-.215, .50, D / 2 + .016); q.add(nap); luoi(nap, new THREE.TorusGeometry(.18, .026, 12, 44), m, [.215, 0, .01]); luoi(nap, new THREE.SphereGeometry(.2, 30, 12, 0, 7, 0, 1.0).rotateX(Math.PI / 2).scale(.95, .95, .3), new THREE.MeshStandardMaterial({ color: '#56656e', transparent: true, opacity: .38, roughness: .08, metalness: .3, depthWrite: false }), [.215, 0, -.012], null, 0); hop(nap, [.02, .09, .03], k, [.412, 0, .025]); }
    return { g, cap(tt) { q.position.set(tt.x, 0, tt.z); q.rotation.z = tt.ng; if (o.kieu === 'tren') nap.rotation.x = -tt.nap * Math.PI / 180; else { nap.rotation.y = -tt.nap * Math.PI / 180; long.rotation.z = -tt.quay * Math.PI * 2; } } };
  },
};
