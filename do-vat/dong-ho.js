// ĐỒNG HỒ CÂY QUẢ LẮC. Gốc ở giữa, sát sàn, lưng về −z. Quả lắc là con lắc đơn dài L: chu kỳ 2π√(L/g), có bù biên độ lớn.
// ts.gio = giờ lúc t = 0 (ví dụ 3.1); track.dung = [[t, 1]]: kim và quả lắc đứng dần; track.nguoc: 1 = kim chạy ngược;
// track.toc = [[t, k]]: từ t kim chạy nhanh gấp k lần (âm là lùi), nối liền với chỗ đang đứng, không nhảy.
import { THREE } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { go, hop, kimLoai, tru, luoi, veVan } from '../hinh/vat-lieu.js';
import { canHop } from './phu-my.js';
const mac = { L: .994, bien: 3.2, gio: 2.95, mau: '#4b2c1a' }, RAD = Math.PI / 180;
export const chuKy = (L, bien) => { const a = bien * RAD; return 2 * Math.PI * Math.sqrt(L / 9.81) * (1 + a * a / 16); };
const tichToc = (K, t) => { let s = Math.min(t, K[0][0]); K.forEach((k, i) => { const a = k[0], b = Math.min(t, K[i + 1]?.[0] ?? 1e9); if (b > a) s += (b - a) * k[1]; }); return s; };
export default {
  ma: 'VD18', ten: 'Đồng hồ cây quả lắc', loai: 'noi-that', kich: [.46, 2.02, .27],
  dong(track = {}, ts = {}) { const o = { ...mac, ...ts }, T = chuKy(o.L, o.bien), K = (track.dung || []).find(q => q[1] >= 1), td = K ? K[0] : 1e9; return t => { const s = Math.max(0, t - td), a = o.bien * Math.exp(-s / 1.1), chay = t < td ? t : td, d = (lucKhoa(track.nguoc, t) ?? 0) ? -1 : 1, gio = o.gio + d * Math.floor(chay / (T / 2)) * (T / 2) / 3600; return { lac: a * Math.cos(2 * Math.PI * t / T), gio: track.toc ? o.gio + tichToc(track.toc, chay) / 3600 : gio }; }; },
  diem: ten => ({ p: ten === 'mat' ? [0, 1.68, .15] : [0, 1.0, .14], truc: [0, 1, 0], phap: [0, 0, 1] }), can: () => canHop(.46, .27, 2.02),
  dung(S, ts) {
    const o = { ...mac, ...ts }, g = new THREE.Group(), m = go(o.mau, { seed: 23, nham: .34 }), d = kimLoai('#b08d4c', { nham: .3 }), toi = go('#22140c', { seed: 24, nham: .7 });
    hop(g, [.46, .10, .27], m, [0, .05, 0]); hop(g, [.42, .40, .24], m, [0, .30, 0]); hop(g, [.28, .24, .012], m, [0, .31, .124]); hop(g, [.46, .03, .27], m, [0, .515, 0]);
    hop(g, [.34, .92, .03], toi, [0, .99, -.10]); for (const s of [-1, 1]) { hop(g, [.035, .92, .22], m, [s * .1675, .99, 0]); hop(g, [.03, .92, .022], m, [s * .137, .99, .105]); } hop(g, [.30, .05, .022], m, [0, .555, .105]); hop(g, [.30, .06, .022], m, [0, 1.42, .105]);
    hop(g, [.46, .03, .27], m, [0, 1.462, 0]); hop(g, [.42, .40, .24], m, [0, 1.68, 0]); hop(g, [.48, .035, .29], m, [0, 1.89, 0]); const c = new THREE.Shape(); c.moveTo(-.22, 0); c.quadraticCurveTo(-.10, .02, -.05, .09); c.lineTo(.05, .09); c.quadraticCurveTo(.10, .02, .22, 0); luoi(g, new THREE.ExtrudeGeometry(c, { depth: .03, bevelEnabled: false }), m, [0, 1.905, .105]); tru(g, .012, .02, .05, d, [0, 2.01, .12]);
    const mat = veVan('matdh', 256, 256, (x, w) => { x.fillStyle = '#d9cba6'; x.fillRect(0, 0, w, w); x.translate(128, 128); x.strokeStyle = '#4b3b22'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 118, 0, 7); x.stroke(); x.fillStyle = '#2a2016'; x.font = 'bold 25px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { const a = i * Math.PI / 6; x.save(); x.translate(Math.sin(a) * 95, -Math.cos(a) * 95); x.rotate(a); x.fillText(s, 0, 0); x.restore(); }); for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30; x.beginPath(); x.moveTo(Math.sin(a) * 112, Math.cos(a) * 112); x.lineTo(Math.sin(a) * 118, Math.cos(a) * 118); x.stroke(); } x.setTransform(1, 0, 0, 1, 0, 0); });
    luoi(g, new THREE.CircleGeometry(.155, 48), new THREE.MeshStandardMaterial({ color: '#ffffff', map: mat, roughness: .5 }), [0, 1.68, .1215], null, 0); luoi(g, new THREE.TorusGeometry(.158, .009, 8, 48), d, [0, 1.68, .123]);
    const kim = (L, r) => { const q = new THREE.Group(); q.position.set(0, 1.68, .125 + r * .001); hop(q, [.007, L, .002], go('#1a120b', { seed: 2 }), [0, L / 2 - .015, 0], null, 0); hop(q, [.014, .03, .002], go('#1a120b', { seed: 2 }), [0, L * .62, 0], [0, 0, .78], 0); g.add(q); return q; }, kg = kim(.085, 1), kp = kim(.128, 3);
    const lac = new THREE.Group(); lac.position.set(0, .70 + o.L * .72, -.02); g.add(lac); const Lh = o.L * .72 + .0; hop(lac, [.008, Lh, .003], d, [0, -Lh / 2, 0], null, 0); tru(lac, .062, .062, .012, d, [0, -Lh, 0], [Math.PI / 2, 0, 0], 1, 30); for (const s of [-1, 1]) { tru(g, .018, .018, .15, d, [s * .075, 1.12 + s * .09, -.045]); tru(g, .0015, .0015, .3, d, [s * .075, 1.30 + s * .05, -.045], null, 0, 5); }
    const kinh = new THREE.MeshStandardMaterial({ color: '#9fb2c0', transparent: true, opacity: .10, roughness: .05, metalness: .2, depthWrite: false }); luoi(g, new THREE.PlaneGeometry(.245, .82), kinh, [0, .985, .112], null, 0);
    return { g, cap(tt) { lac.rotation.z = tt.lac * RAD; kg.rotation.z = -tt.gio * Math.PI / 6; kp.rotation.z = -(tt.gio % 1) * Math.PI * 2; } };
  },
};
