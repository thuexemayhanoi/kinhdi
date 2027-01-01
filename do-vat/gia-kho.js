// GIÁ KHO gỗ thô áp tường. Gốc ở giữa, sát sàn, lưng về −z. Mặc định trống; ts.bui = vệt sạch giữa lớp bụi nơi từng đặt đồ.
import { THREE, hatGiong } from '../hinh/nen.js';
import { go, hop, luoi, veVan } from '../hinh/vat-lieu.js';
import { canHop } from './phu-my.js';
const mac = { rong: 1.2, sau: .28, cao: 1.86, tang: [.16, .58, 1.0, 1.42, 1.84], mau: '#9a7b56', bui: 1 };
export default {
  ma: 'VD15', ten: 'Giá kho gỗ', loai: 'noi-that', kich: [1.2, 1.86, .28], dong: () => () => ({}),
  diem(ten, tt, ts) { const o = { ...mac, ...ts }, i = +(/\d+/.exec(ten)?.[0] ?? 2); return { p: [0, o.tang[Math.min(i, o.tang.length - 1)] + .012, 0], truc: [1, 0, 0], phap: [0, 0, 1] }; },
  can: ts => { const o = { ...mac, ...ts }; return canHop(o.rong, o.sau, o.cao); },
  dung(S, ts) {
    const o = { ...mac, ...ts }, g = new THREE.Group(), m = go(o.mau, { seed: 17, nham: .78, dam: .6 }), W = o.rong, D = o.sau, r = hatGiong(5);
    for (const x of [-1, 1]) for (const z of [-1, 1]) hop(g, [.038, o.cao + .05, .038], m, [x * (W / 2 - .02), (o.cao + .05) / 2, z * (D / 2 - .02)]);
    const bui = veVan('bui-gia', 512, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(206,198,182,.55)'; x.fillRect(0, 0, w, h); const q = hatGiong(9); x.globalCompositeOperation = 'destination-out'; for (const [a, b, c, d] of [[40, 22, 96, 84], [210, 30, 70, 70], [360, 14, 110, 92]]) { x.fillStyle = 'rgba(0,0,0,.95)'; x.fillRect(a, b, c, d); } for (let i = 0; i < 200; i++) { x.fillStyle = `rgba(0,0,0,${q() * .3})`; x.fillRect(q() * w, q() * h, 2 + q() * 9, 1 + q() * 2); } });
    for (const y of o.tang) { for (let i = 0; i < 3; i++) { const t = new THREE.Group(); t.rotation.z = Math.PI / 2; t.position.set((r() - .5) * .008, y, (i - 1) * D / 3); g.add(t); hop(t, [.018, W, D / 3 - .007], m); } for (const x of [-1, 1]) hop(g, [.022, .04, D], m, [x * (W / 2 - .05), y - .028, 0]); hop(g, [W, .032, .016], m, [0, y - .012, D / 2 + .004]); if (bui && o.bui) luoi(g, new THREE.PlaneGeometry(W - .05, D - .02).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: bui, transparent: true, opacity: .5 * o.bui, roughness: 1, depthWrite: false }), [0, y + .0105, 0], null, 0); }
    return { g, cap() {} };
  },
};
