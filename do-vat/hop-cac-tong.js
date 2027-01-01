// HỘP CÁC-TÔNG. Gốc ở giữa đáy. track.nap: 0 kín … 1 mở bung bốn nắp.
import { THREE, hatGiong } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { hop, luoi, veVan } from '../hinh/vat-lieu.js';
import { canHop } from './phu-my.js';
const mac = { rong: .46, sau: .36, cao: .32, mau: '#a07d54', nap: 0, seed: 1, chu: '' };
export default {
  ma: 'VD16', ten: 'Hộp các-tông', loai: 'do-chua', kich: [.46, .32, .36],
  dong: (track = {}, ts = {}) => t => ({ nap: lucKhoa(track.nap, t) ?? ts.nap ?? 0 }),
  diem(ten, tt, ts) { const o = { ...mac, ...ts }; return { p: ten === 'nap' ? [0, o.cao, o.sau / 2] : [0, o.cao / 2, o.sau / 2], truc: [1, 0, 0], phap: [0, 0, 1] }; },
  can: ts => { const o = { ...mac, ...ts }; return canHop(o.rong, o.sau, o.cao); },
  dung(S, ts) {
    const o = { ...mac, ...ts }, g = new THREE.Group(), bia = chu => new THREE.MeshStandardMaterial({ color: o.mau, roughness: .92, map: veVan(`bia${o.seed}|${chu}`, 256, 192, (x, w, h) => { const r = hatGiong(o.seed * 41); x.fillStyle = '#eee4d4'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 4) { x.globalAlpha = .05 + r() * .05; x.fillStyle = '#5a3d20'; x.fillRect(i, 0, 1.5, h); } for (let i = 0; i < 26; i++) { x.globalAlpha = .04 + r() * .09; x.fillRect(r() * w, r() * h, r() * 60, 1 + r() * 5); } x.globalAlpha = .55; x.fillStyle = '#c9ad7a'; x.fillRect(0, 0, w, 15); if (chu) { x.globalAlpha = .75; x.fillStyle = '#2b2018'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center'; x.fillText(chu, w / 2, h * .6); } x.globalAlpha = 1; }) }), m = bia(''), mc = bia(o.chu), W = o.rong, D = o.sau, H = o.cao, d = .005;
    hop(g, [W, d, D], m, [0, d / 2, 0]); for (const s of [-1, 1]) { hop(g, [W, H, d], mc, [0, H / 2, s * (D / 2 - d / 2)]); hop(g, [d, H, D], m, [s * (W / 2 - d / 2), H / 2, 0]); }
    const nap = []; for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(0, H + .001, s * D / 2); g.add(a); hop(a, [W, d * .8, D / 2 - .001], m, [0, 0, -s * D / 4]); const b = new THREE.Group(); b.position.set(s * W / 2, H - .004, 0); g.add(b); hop(b, [D / 2, d * .8, D], m, [-s * D / 4, 0, 0]); nap.push([a, 'x', s], [b, 'z', -s]); } luoi(g, new THREE.PlaneGeometry(W, .05).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#b59a6a', roughness: .35, transparent: true, opacity: o.nap || 0 ? 0 : .8 }), [0, H + .0045, 0], null, 0);
    return { g, cap(tt) { nap.forEach(([q, tr, s], i) => { q.rotation[tr] = s * tt.nap * (2.3 + .25 * (i % 3)); }); } };
  },
};
