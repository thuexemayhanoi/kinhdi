// VẬT ĐƠN cho bài thử và cảnh phụ: ghế đung đưa, bóng, chuông gió, đồng hồ treo, nến, khung tranh, vết chân ướt. Bối cảnh thật có bản đẹp hơn thì dùng bản đó.
import { THREE } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { go, son, kimLoai, phatSang, hop, tru } from '../hinh/vat-lieu.js';
const RAD = Math.PI / 180, so = (T, mac) => t => { const r = {}; for (const k in mac) r[k] = lucKhoa(T[k], t) ?? mac[k]; return r; };
const D = (p, phap = [0, 0, 1], truc = [0, 1, 0]) => ({ p, truc, phap });
// quay một điểm quanh trục x tại gốc (ghế đung đưa: góc dương = ngả ra sau)
const ngaX = ([x, y, z], g) => [x, y * Math.cos(g) + z * Math.sin(g) * 1, -y * Math.sin(g) + z * Math.cos(g)];
const ghe = {
  ma: 'VD81', ten: 'Ghế gỗ đung đưa đơn giản', loai: 'ghe', kich: [.56, 1.06, .62], dong: (T = {}) => so(T, { goc: 0 }),
  diem(ten, tt) { const g = tt.goc * RAD, q = p => ngaX(p, g); switch (ten) { case 'ngoi': return D(q([0, .46, .02]), [0, 1, 0], [1, 0, 0]); case 'tua': case 'tay': return D(q([0, 1.02, -.25]), [0, .2, -1], [1, 0, 0]); case 'mat': return D(q([0, 1.14, -.05])); default: return D(q([0, .6, 0])); } },
  dung() { const g = new THREE.Group(), r = new THREE.Group(), m = go('#5b3d28', { van: 5, seed: 31 }); g.add(r); hop(r, [.5, .035, .46], m, [0, .44, .02]); for (const x of [-.22, .22]) { hop(r, [.035, .62, .035], m, [x, .75, -.22], [-.12, 0, 0]); hop(r, [.035, .42, .035], m, [x, .22, .2]); hop(r, [.035, .42, .035], m, [x, .22, -.17]); hop(r, [.035, .03, .46], m, [x, .66, .0]); hop(r, [.03, .22, .03], m, [x, .55, .2]); const c = new THREE.Mesh(new THREE.TorusGeometry(.95, .017, 6, 24, .78), m); c.position.set(x, .965, 0); c.rotation.set(0, Math.PI / 2, 0); c.geometry.rotateZ(-Math.PI / 2 - .39); c.castShadow = true; r.add(c); } for (let i = 0; i < 4; i++) hop(r, [.045, .5, .014], m, [-.14 + i * .093, .74, -.215], [-.12, 0, 0]); hop(r, [.5, .07, .03], m, [0, 1.02, -.25], [-.12, 0, 0]); return { g, cap(tt) { r.rotation.x = -tt.goc * RAD; } }; },
};
const bong = {
  ma: 'VD82', ten: 'Quả bóng cao su cũ', loai: 'bong', kich: [.22, .22, .22], dong: (T = {}) => so(T, { goc: 0 }), diem: (ten, tt, ts) => D([0, ts.r ?? .11, 0]),
  dung(S, ts) { const R = ts.r ?? .11, g = new THREE.Group(), q = new THREE.Group(); q.position.y = R; g.add(q); for (const [a, c] of [[0, '#8e2f2a'], [Math.PI, '#cfc5ae']]) { const m = new THREE.Mesh(new THREE.SphereGeometry(R, 28, 20, a, Math.PI), son(c, { nham: .55, cu: .4, seed: 8 })); m.castShadow = m.receiveShadow = true; q.add(m); } return { g, cap(tt) { q.rotation.x = tt.goc * RAD; } }; },
};
const chuong = {
  ma: 'VD83', ten: 'Chuông gió', loai: 'chuong', kich: [.08, .3, .08], dong: (T = {}) => so(T, { goc: 0 }), diem: (ten, tt) => D([Math.sin(tt.goc * RAD) * .16, -.16 * Math.cos(tt.goc * RAD), 0]),
  dung() { const g = new THREE.Group(), q = new THREE.Group(); g.add(q); tru(q, .002, .002, .1, kimLoai('#555'), [0, -.05, 0]); const m = new THREE.Mesh(new THREE.SphereGeometry(.045, 20, 12, 0, 6.3, 0, 1.9), son('#9fb6b4', { nham: .25, cu: .1, seed: 4 })); m.position.y = -.135; m.castShadow = true; q.add(m); hop(q, [.032, .12, .002], son('#d9d2bd', { seed: 6 }), [0, -.25, 0]); return { g, cap(tt) { q.rotation.z = tt.goc * RAD; } }; },
};
const dongHo = {
  ma: 'VD84', ten: 'Đồng hồ treo tường', loai: 'dong-ho', kich: [.3, .3, .05], dong: (T = {}) => so(T, { kim: 0 }), diem: () => D([0, 0, .03]),
  dung() { const g = new THREE.Group(), k = son('#2c2622', { seed: 5 }), v = son('#d6cdb6', { cu: .5, seed: 12 }); tru(g, .15, .15, .04, k, [0, 0, .02], [Math.PI / 2, 0, 0]); tru(g, .132, .132, .004, v, [0, 0, .042], [Math.PI / 2, 0, 0]); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; hop(g, [.006, .018, .002], k, [Math.sin(a) * .112, Math.cos(a) * .112, .0455], [0, 0, -a]); } const kim = (d, r, m) => { const q = new THREE.Group(); q.position.z = .047; hop(q, [r, d, .002], m, [0, d / 2 - .012, 0]); g.add(q); return q; }, gi = kim(.115, .004, son('#8e2f2a', { seed: 2 })), ph = kim(.1, .007, k), gio = kim(.066, .010, k); return { g, cap(tt) { gi.rotation.z = -tt.kim * RAD; ph.rotation.z = -(40 + tt.kim / 60) * RAD; gio.rotation.z = -(95 + tt.kim / 720) * RAD; } }; },
};
const nen = {
  ma: 'VD85', ten: 'Cây nến trên đĩa', loai: 'nen', kich: [.12, .24, .12], dong: (T = {}) => so(T, { muc: 1, sang: 1 }), diem: (ten, tt) => D(ten === 'lua' ? [0, .05 + .18 * tt.muc, 0] : [0, .02 + .09 * tt.muc, 0]),
  den: ts => ({ loai: 'diem', p: [0, .26, 0], mau: '#ffb061', cuong: ts.cuong ?? 1.6, tam: 4 }),
  dung() { const g = new THREE.Group(), t = new THREE.Group(), s = son('#e2d8bd', { nham: .5, cu: .2, seed: 3 }); tru(g, .055, .045, .012, kimLoai('#6b5a3a'), [0, .006, 0]); g.add(t); tru(t, .016, .018, 1, s, [0, .5, 0]); const l = phatSang('#ffcf85', 6), m = new THREE.Mesh(new THREE.SphereGeometry(.010, 12, 10).scale(1, 2.1, 1), l); g.add(m); return { g, cap(tt, T) { const h = .012 + .18 * Math.max(.02, tt.muc); t.scale.y = h; m.position.y = h + .024; m.visible = tt.sang > .02; m.scale.setScalar(.85 + .1 * Math.sin(T * 9.1) + .07 * Math.sin(T * 15.7)); } }; },
};
const tranh = {
  ma: 'VD86', ten: 'Khung tranh treo tường', loai: 'tranh', kich: [.46, .6, .03], dong: (T = {}) => so(T, { goc: 0, lat: 0 }), diem: () => D([0, 0, .02]),
  dung() { const g = new THREE.Group(), q = new THREE.Group(), k = go('#3a2a1c', { seed: 15 }); g.add(q); hop(q, [.42, .56, .008], son('#7d8378', { cu: .8, seed: 21 }), [0, 0, .008]); hop(q, [.16, .24, .003], son('#2b2d2c', { cu: .3, seed: 22 }), [0, -.06, .0135]); hop(q, [.085, .1, .003], son('#a59784', { cu: .6, seed: 23 }), [0, .1, .0135]); hop(q, [.42, .56, .003], go('#8a7452', { seed: 16 }), [0, 0, -.001]); for (const x of [-.22, .22]) hop(q, [.03, .62, .024], k, [x, 0, .01]); for (const y of [-.295, .295]) hop(q, [.47, .03, .024], k, [0, y, .01]); return { g, cap(tt) { q.rotation.set(0, tt.lat * RAD, tt.goc * RAD); } }; },
};
// dấu chân ướt in trên sàn: `hien` 0 chưa có, 1 đã có
const vetChan = {
  ma: 'VD87', ten: 'Vết bàn chân ướt trên sàn', loai: 'vet', kich: [.2, .01, .28], dong: (T = {}) => so(T, { hien: 1 }), diem: () => D([0, .005, 0], [0, 1, 0]),
  dung(S, ts) { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: '#0d0b09', roughness: .08, metalness: .1, transparent: true, opacity: .72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), t = (x, z, rx, rz) => { const o = new THREE.Mesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2).scale(rx, 1, rz), m); o.position.set(x, .004, z); o.receiveShadow = true; g.add(o); }, d = ts.ben === 'L' ? 1 : -1; t(0, -.085, .030, .038); t(d * .010, -.02, .021, .05); t(0, .055, .040, .038); for (let i = 0; i < 5; i++) t(-d * (.032 - i * .016), .112 - Math.abs(i - 1) * .007, i ? .0075 : .012, i ? .010 : .015); return { g, cap(tt) { m.opacity = .72 * tt.hien; g.visible = tt.hien > .01; } }; },
};
export const VAT_DON = [ghe, bong, chuong, dongHo, nen, tranh, vetChan];
