// HỘP NHẠC gỗ tay quay, trong nắp có chim giấy xoay. Gốc ở giữa đáy, mặt trước +z. track.nap: độ mở nắp 0..105; track.quay: số vòng trục đã quay (trục, chim và tay quay khớp nhau theo tỉ số răng).
import { THREE, hatGiong } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { go, hop, tru, kimLoai, luoi, son } from '../hinh/vat-lieu.js';
import { cau } from './phu-my.js';
const W = .17, D = .12, H = .075;
export default {
  ma: 'VD24', ten: 'Hộp nhạc tay quay', loai: 'do-choi', kich: [.2, .08, .12],
  dong: (track = {}) => t => ({ nap: lucKhoa(track.nap, t) ?? 0, quay: lucKhoa(track.quay, t) ?? 0 }),
  diem: (ten, tt) => { const a = tt.quay * Math.PI * 2 * 3; return ten === 'nap' ? { p: [0, H + .004, D / 2], truc: [1, 0, 0], phap: [0, 0, 1] } : { p: [W / 2 + .045, .038 + Math.cos(a) * .028, Math.sin(a) * .028], truc: [1, 0, 0], phap: [1, 0, 0] }; }, can: () => [{ a: [-.1, 0], b: [.1, 0], day: .12, y: [0, .08] }],
  dung() {
    const g = new THREE.Group(), m = go('#8a5532', { seed: 51, nham: .3 }), d = kimLoai('#b8964f', { nham: .28 }), nhung = son('#7a2f38', { nham: 1, cu: .1 }), r = hatGiong(6), t = .008; hop(g, [W, t, D], m, [0, t / 2, 0]); for (const s of [-1, 1]) { hop(g, [W, H, t], m, [0, H / 2, s * (D / 2 - t / 2)]); hop(g, [t, H, D], m, [s * (W / 2 - t / 2), H / 2, 0]); } hop(g, [W - .016, .003, D - .016], nhung, [0, .034, 0], null, 0);
    const T = new THREE.Group(); T.position.set(-.018, .052, .012); g.add(T); tru(T, .014, .014, .075, d, null, [0, 0, Math.PI / 2], 1, 28); for (let i = 0; i < 90; i++) { const a = r() * 6.28, x = (r() - .5) * .07; hop(T, [.0012, .0022, .0012], d, [x, Math.cos(a) * .0148, Math.sin(a) * .0148], [a, 0, 0], 0); } for (let i = 0; i < 16; i++) hop(g, [.0036, .0012, .034 + i * .0006], kimLoai('#b7bcc0', { nham: .25 }), [-.053 + i * .0047, .057, .045], [.05, 0, 0], 0); hop(g, [.085, .006, .012], d, [-.018, .055, .054 - .004]);
    const C = new THREE.Group(); C.position.set(.052, .036, -.012); g.add(C); tru(C, .002, .002, .05, d, [0, .025, 0], null, 0, 8); const giay = new THREE.MeshStandardMaterial({ color: '#d6cbb0', roughness: .9, side: THREE.DoubleSide }); const tam = (P) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); q.computeVertexNormals(); luoi(C, q, giay); }; tam([[0, .05, -.018], [0, .056, .016], [.030, .070, 0]]); tam([[0, .05, -.018], [-.030, .070, 0], [0, .056, .016]]); tam([[0, .052, .01], [0, .068, .024], [.003, .054, .016]]); tam([[0, .068, .024], [0, .062, .033], [0, .062, .024]]); tam([[0, .05, -.01], [.008, .058, -.034], [-.008, .058, -.034]]);
    const N = new THREE.Group(); N.position.set(0, H, -D / 2); g.add(N); hop(N, [W + .006, .012, D + .006], m, [0, .006, D / 2]); hop(N, [W - .02, .002, D - .02], nhung, [0, -.0005, D / 2], null, 0); hop(N, [.10, .001, .004], d, [0, .0125, D / 2], null, 0); hop(N, [.004, .001, .06], d, [0, .0125, D / 2], null, 0); hop(N, [.014, .012, .004], d, [0, .002, D + .004]);
    const Q = new THREE.Group(); Q.position.set(W / 2, .038, 0); g.add(Q); tru(Q, .004, .004, .03, d, [.014, 0, 0], [0, 0, Math.PI / 2]); hop(Q, [.004, .034, .007], d, [.028, .014, 0]); tru(Q, .0055, .0055, .022, m, [.041, .028, 0], [0, 0, Math.PI / 2]); cau(Q, .0062, m, [.053, .028, 0]);
    return { g, cap(tt) { N.rotation.x = -tt.nap * Math.PI / 180; const a = tt.quay * Math.PI * 2; T.rotation.x = a; C.rotation.y = a * 1.5; Q.rotation.x = a * 3; } };
  },
};
