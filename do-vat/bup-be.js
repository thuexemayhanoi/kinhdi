// BÚP BÊ VẢI CŨ, thiết kế riêng: đầu vải bố có đường khâu dọc, hai cúc áo khác cỡ làm mắt, tóc len, váy ca-rô bạc. Ngồi, gốc ở điểm ngồi, mặt +z.
// track.dau: độ quay đầu quanh trục đứng; track.nghieng: độ nghẹo cổ; track.ngoi: 1 ngồi … 0 đổ nghiêng sang bên.
import { THREE, hatGiong } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { son, luoi, tru, veVan, hop } from '../hinh/vat-lieu.js';
import { vai, cau, ong } from './phu-my.js';
const RAD = Math.PI / 180;
export default {
  ma: 'VD22', ten: 'Búp bê vải cũ', loai: 'bup-be', kich: [.24, .40, .30],
  dong: (track = {}, ts = {}) => t => ({ dau: lucKhoa(track.dau, t) ?? ts.dau ?? 0, nghieng: lucKhoa(track.nghieng, t) ?? ts.nghieng ?? 9, ngoi: lucKhoa(track.ngoi, t) ?? 1 }),
  diem: ten => ({ p: ten === 'mat' ? [0, .31, .07] : [0, .15, .05], truc: [0, 1, 0], phap: [0, 0, 1] }), can: () => [{ a: [-.1, .04], b: [.1, .04], day: .26, y: [0, .4] }],
  dung(S, ts) {
    const g = new THREE.Group(), q = new THREE.Group(), da = vai('#b59e7b', { seed: 41, lap: [5, 5] }), len = vai('#4a2e20', { seed: 42, lap: [1, 6] }), chi = son('#3b2118'), r = hatGiong(77); g.add(q);
    const ca = veVan('ca-ro', 128, 128, (x, w) => { x.fillStyle = '#8c8f86'; x.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) { x.globalAlpha = .5; x.fillStyle = '#5a3030'; x.fillRect(i * 32, 0, 15, w); x.fillRect(0, i * 32, w, 15); x.globalAlpha = .6; x.fillStyle = '#d2c9b2'; x.fillRect(i * 32 + 22, 0, 2, w); x.fillRect(0, i * 32 + 22, w, 2); } x.globalAlpha = 1; }); if (ca) ca.repeat.set(5, 2); const vay = new THREE.MeshStandardMaterial({ color: ca ? '#c9c2b4' : '#7a5a50', map: ca, roughness: .96, side: THREE.DoubleSide });
    const dang = [[.058, .215], [.066, .17], [.078, .12], [.105, .07], [.128, .03], [.136, .006]], L = new THREE.LatheGeometry(new THREE.SplineCurve(dang.map(a => new THREE.Vector2(...a))).getPoints(14), 48), P = L.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(x, z), k = 1 + .09 * Math.sin(a * 11) * (1 - y / .22); P.setXYZ(i, x * k, y, z * k + (z > 0 ? .03 * (1 - y / .22) : 0)); } L.computeVertexNormals(); luoi(q, L, vay); cau(q, .05, da, [0, .205, 0], [1, .8, .8]);
    for (const s of [-1, 1]) { ong(q, [[s * .05, .03, .06], [s * .06, .045, .14], [s * .075, .025, .21]], .021, da, { n: 12 }); cau(q, .027, son('#2a1d18', { nham: .6 }), [s * .078, .032, .228], [.85, 1.2, 1.1]); ong(q, [[s * .05, .195, 0], [s * .1, .15, .02], [s * .108, .09, .06], [s * .085, .055, .10]], .0165, da, { n: 14 }); cau(q, .019, da, [s * .082, .05, .108]); luoi(q, new THREE.TorusGeometry(.019, .006, 6, 16), vay, [s * .07, .182, .008], [0, .9 * s, .9 * s]); }
    const co = new THREE.Group(); co.position.set(0, .23, 0); q.add(co); cau(co, .076, da, [0, .07, 0], [1, 1.06, .88], 1, 28);
    // tóc len: nhiều sợi uốn từ đường ngôi xuống hai bên và sau gáy
    for (let i = 0; i < 46; i++) { const a = -2.5 + 5 * (i / 45) + (r() - .5) * .08, sx = Math.sin(a + Math.PI), sz = Math.cos(a + Math.PI), d = .09 + r() * .07; if (sz > .55) continue; ong(co, [[sx * .012, .152, sz * .01], [sx * .066, .125, sz * .058], [sx * .083, .07, sz * .074], [sx * (.086 + r() * .012), .07 - d * .6, sz * .078 + (r() - .5) * .02], [sx * (.082 + r() * .02), .07 - d, sz * .07 + (r() - .5) * .02]], .0052, len, { n: 10, canh: 5 }); } for (let i = 0; i < 9; i++) { const x = (i - 4) * .0125; ong(co, [[x * .6, .15, .01], [x, .138, .045], [x * 1.1, .108 - r() * .008, .066]], .0052, len, { n: 7, canh: 5 }); }
    const cuc = (x, R, m, xo) => { const c = new THREE.Group(); c.position.set(x, .078, .0645); c.rotation.set(-.05, x * 4.5, xo); co.add(c); tru(c, R, R, .005, m, [0, 0, .003], [Math.PI / 2, 0, 0], 1, 20); luoi(c, new THREE.TorusGeometry(R * .88, .0016, 6, 20), m, [0, 0, .0058], null, 0); for (const s of [-1, 1]) hop(c, [R * .85, .0016, .0016], chi, [0, 0, .0066], [0, 0, s * .785], 0); }; cuc(.027, .0135, son('#15120f', { nham: .18 }), .2); cuc(-.028, .0105, son('#4a3a2c', { nham: .3 }), .7);
    ong(co, [[-.030, .040, .0585], [-.012, .034, .0665], [.012, .034, .0665], [.030, .043, .058]], .0014, chi, { n: 14, canh: 4 }); for (let i = 0; i < 6; i++) { const x = (i - 2.5) * .0105; hop(co, [.0014, .011, .0014], chi, [x, .036 + Math.abs(x) * .12, .0675 - Math.abs(x) * .22], [0, 0, (r() - .5) * .5], 0); } for (let i = 0; i < 6; i++) hop(co, [.009, .0013, .0013], chi, [.0 + (r() - .5) * .002, .095 + i * .0075, .0665 - i * i * .0006], [0, 0, (r() - .5) * .5], 0);
    return { g, cap(tt) { co.rotation.set(.06, tt.dau * RAD, -tt.nghieng * RAD, 'YXZ'); q.rotation.z = (1 - tt.ngoi) * 1.35; q.position.y = (1 - tt.ngoi) * .05; } };
  },
};
