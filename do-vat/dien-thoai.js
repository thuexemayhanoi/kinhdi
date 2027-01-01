// ĐIỆN THOẠI BÀN quay số, có dây xoắn. Gốc ở đáy máy, mặt số về +z. track.nhac: 0 gác máy … 1 nhấc hẳn; track.rung: máy rung khi đổ chuông.
import { THREE, lerp } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { son, hop, tru, kimLoai, luoi } from '../hinh/vat-lieu.js';
import { cau, ong } from './phu-my.js';
const nhacO = k => [lerp(0, -.02, k), .118 + .22 * k, .12 * k];
export default {
  ma: 'VD17', ten: 'Điện thoại bàn quay số', loai: 'thiet-bi', kich: [.22, .14, .2],
  dong: (track = {}) => t => { const r = lucKhoa(track.rung, t) ?? 0; return { nhac: lucKhoa(track.nhac, t) ?? 0, rung: r * Math.sin(t * 2 * Math.PI * 20) }; },
  diem: (ten, tt) => ({ p: nhacO(tt.nhac), truc: [1, 0, 0], phap: [0, 1, 0] }),
  can: () => [{ a: [-.11, 0], b: [.11, 0], day: .2, y: [0, .15] }],
  dung(S, ts) {
    const g = new THREE.Group(), q = new THREE.Group(), m = son(ts.mau || '#23211f', { nham: .24, cu: .15, seed: 12 }), k = kimLoai('#a39a86'), sang = son('#cfc6ae', { nham: .5, seed: 6 }); g.add(q);
    // thân vát: mặt cắt hình thang kéo theo x
    const s = new THREE.Shape(); s.moveTo(-.09, 0); s.lineTo(.10, 0); s.lineTo(.10, .022); s.lineTo(.02, .088); s.lineTo(-.06, .092); s.lineTo(-.09, .05); const geo = new THREE.ExtrudeGeometry(s, { depth: .17, bevelEnabled: true, bevelSize: .006, bevelThickness: .008, bevelSegments: 3 }); geo.translate(0, 0, -.085); geo.rotateY(-Math.PI / 2); luoi(q, geo, m);
    const n = -Math.atan2(.08, .066), D = new THREE.Group(); D.position.set(0, .058, .064); D.rotation.x = n + .0; q.add(D); tru(D, .05, .052, .008, k, [0, 0, 0], [Math.PI / 2 + .0, 0, 0], 1, 30); D.rotation.x = -.88; tru(D, .047, .047, .004, sang, [0, 0, .005], [Math.PI / 2, 0, 0], 0, 30); tru(D, .019, .019, .006, m, [0, 0, .008], [Math.PI / 2, 0, 0], 0, 20); for (let i = 0; i < 10; i++) { const a = 1.1 + i * .52; tru(D, .0068, .0068, .003, m, [Math.cos(a) * .034, Math.sin(a) * .034, .0075], [Math.PI / 2, 0, 0], 0, 12); }
    for (const x of [-.055, .055]) for (const z of [-.055, -.005]) hop(q, [.012, .026, .012], m, [x, .10, z]);
    const H = new THREE.Group(); g.add(H); tru(H, .0125, .0125, .15, m, [0, .012, 0], [0, 0, Math.PI / 2]); for (const x of [-1, 1]) { cau(H, .030, m, [x * .088, 0, 0], [1, .62, 1]); tru(H, .029, .026, .018, m, [x * .088, -.014, 0]); }
    const P = [], N = 180; for (let i = 0; i <= N; i++) { const u = i / N, a = u * Math.PI * 34; P.push([-.10 - Math.sin(u * Math.PI) * .07, lerp(.10, .016, Math.min(1, u * 2.2)) + Math.cos(a) * .006, lerp(.0, .075, u) + Math.sin(a) * .006]); } ong(g, P, .0019, m, { n: 420, canh: 5 });
    return { g, cap(tt) { const p = nhacO(tt.nhac); H.position.set(p[0], p[1] + Math.abs(tt.rung) * .0016, p[2] - .03 * (1 - tt.nhac)); H.rotation.z = tt.nhac * .25; q.rotation.z = tt.rung * .004; } };
  },
};
