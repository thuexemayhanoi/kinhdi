// KHUNG TRANH treo tường. Gốc ở tâm tranh khi treo thẳng, lưng áp mặt phẳng z = 0 của gốc.
// track.lech = độ nghiêng; track.roi = [[t, 1]]: đứt dây lúc t, rơi tự do, nảy nhẹ rồi tựa chân tường. ts.cao = độ cao tâm so với sàn.
import { THREE, hatGiong, cl } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { go, hop, luoi, veVan, son } from '../hinh/vat-lieu.js';
const mac = { rong: .50, dai: .62, cao: 1.55, vien: .045, tranh: 'canh-dong', mauKhung: '#4a3122', lech: 0, seed: 1 }, G = 9.81, RAD = Math.PI / 180;
// các tranh nguyên bản; không vẽ mặt người
const VE = {
  'canh-dong'(x, w, h, r) { const a = x.createLinearGradient(0, 0, 0, h); a.addColorStop(0, '#6e7c80'); a.addColorStop(.5, '#b9a987'); a.addColorStop(.52, '#5f5c3d'); a.addColorStop(1, '#3b3a26'); x.fillStyle = a; x.fillRect(0, 0, w, h); for (let i = 0; i < 240; i++) { x.globalAlpha = .12 + r() * .2; x.fillStyle = r() > .5 ? '#8d8455' : '#2e2e1e'; const y = h * (.52 + r() * .48); x.fillRect(r() * w, y, 2 + r() * 26, 1 + r() * 3); } x.globalAlpha = 1; x.fillStyle = '#2c241d'; x.fillRect(w * .58, h * .38, w * .17, h * .15); x.beginPath(); x.moveTo(w * .55, h * .385); x.lineTo(w * .665, h * .27); x.lineTo(w * .78, h * .385); x.fill(); x.fillStyle = '#d9b36a'; x.fillRect(w * .635, h * .43, w * .025, h * .04); x.strokeStyle = '#251f19'; x.lineWidth = 3; for (let k = 0; k < 7; k++) { x.beginPath(); x.moveTo(w * .25, h * .54); x.quadraticCurveTo(w * (.25 + (r() - .5) * .1), h * .36, w * (.25 + (r() - .5) * .3), h * (.14 + r() * .12)); x.stroke(); } },
  'hoa-kho'(x, w, h, r) { x.fillStyle = '#c9bb98'; x.fillRect(0, 0, w, h); for (let k = 0; k < 9; k++) { const X = w * (.5 + (r() - .5) * .55), Y = h * (.16 + r() * .3); x.strokeStyle = '#5d5b3c'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(w * .5, h * .86); x.quadraticCurveTo(w * .5, h * .5, X, Y); x.stroke(); for (let i = 0; i < 9; i++) { x.fillStyle = r() > .5 ? '#7d4a3a' : '#8f6b4a'; x.beginPath(); x.ellipse(X + Math.cos(i * .7) * 11, Y + Math.sin(i * .7) * 11, 9, 4, i * .7, 0, 7); x.fill(); } } },
  'nha'(x, w, h, r) { x.fillStyle = '#a79c85'; x.fillRect(0, 0, w, h); x.fillStyle = '#7f7764'; x.fillRect(0, h * .72, w, h); x.fillStyle = '#4c463b'; x.fillRect(w * .2, h * .36, w * .6, h * .38); x.beginPath(); x.moveTo(w * .14, h * .37); x.lineTo(w * .5, h * .15); x.lineTo(w * .86, h * .37); x.fill(); for (const a of [.28, .62]) { x.fillStyle = '#c6b994'; x.fillRect(w * a, h * .45, w * .1, h * .12); } x.fillStyle = '#211d18'; x.fillRect(w * .45, h * .52, w * .1, h * .22); },
  'bien'(x, w, h, r) { const a = x.createLinearGradient(0, 0, 0, h); a.addColorStop(0, '#8b9290'); a.addColorStop(.45, '#a8a794'); a.addColorStop(.46, '#4d605f'); a.addColorStop(1, '#2b3637'); x.fillStyle = a; x.fillRect(0, 0, w, h); for (let i = 0; i < 130; i++) { x.globalAlpha = .15; x.fillStyle = r() > .5 ? '#c3c8bd' : '#1f2a2b'; x.fillRect(r() * w, h * (.47 + r() * .53), 10 + r() * 40, 1.5); } x.globalAlpha = 1; x.fillStyle = '#26241f'; x.beginPath(); x.moveTo(w * .4, h * .47); x.lineTo(w * .56, h * .47); x.lineTo(w * .53, h * .51); x.lineTo(w * .43, h * .51); x.fill(); x.fillRect(w * .475, h * .3, 3, h * .17); },
};
export default {
  ma: 'VD12', ten: 'Khung tranh treo tường', loai: 'trang-tri', kich: [.5, .62, .03],
  dong(track = {}, ts = {}) {
    const o = { ...mac, ...ts }, K = (track.roi || []).find(q => q[1] >= 1), t0 = K ? K[0] : null, l0 = t => lucKhoa(track.lech, t) ?? o.lech, h = o.cao - o.dai / 2, T = Math.sqrt(2 * h / G), v = G * T;
    return t => {
      if (t0 == null || t <= t0) return { lech: l0(t), y: 0, z: 0, nga: 0, roi: 0 }; const u = t - t0, a0 = l0(t0);
      // rơi tự do, sau đó hai lần nảy tắt dần (hệ số nảy 0.22)
      let y; if (u < T) y = -G * u * u / 2; else { let w = u - T, vn = v * .22; y = -h; for (let i = 0; i < 2; i++) { const d = 2 * vn / G; if (w < d) { y = -h + vn * w - G * w * w / 2; break; } w -= d; vn *= .22; } }
      const s = Math.max(0, u - T), tat = Math.exp(-s * 5), xoay = a0 + Math.sign(a0 || 1) * 13 * Math.min(1, u / T), dao = xoay * tat * Math.cos(s * 17) ; const dung = 1 - Math.exp(-s * 7);
      return { lech: u < T ? xoay : dao, y, z: .10 * cl(u / T, 0, 1), nga: 9 * dung, roi: u >= T ? 1 : u / T };
    };
  },
  diem: () => ({ p: [0, 0, .03], truc: [0, 1, 0], phap: [0, 0, 1] }),
  dung(S, ts) {
    const o = { ...mac, ...ts }, g = new THREE.Group(), q = new THREE.Group(), m = go(o.mauKhung, { seed: 30 + o.seed, nham: .42, dam: .5 }), W = o.rong, H = o.dai, b = o.vien; g.add(q);
    const map = veVan(`tranh|${o.tranh}|${o.seed}`, 256, 320, (x, w, h) => { const r = hatGiong(o.seed * 13 + 1); (VE[o.tranh] || VE['canh-dong'])(x, w, h, r); x.globalAlpha = .22; x.fillStyle = '#6b5130'; x.fillRect(0, 0, w, h); x.globalAlpha = 1; });
    for (const s of [-1, 1]) { hop(q, [b, H, .026], m, [s * (W / 2 - b / 2), 0, .015]); hop(q, [W, b, .026], m, [0, s * (H / 2 - b / 2), .0152]); hop(q, [.008, H - b * 2, .03], son('#a58d57', { nham: .4, seed: 6 }), [s * (W / 2 - b - .004), 0, .014], null, 0); hop(q, [W - b * 2, .008, .03], son('#a58d57', { nham: .4, seed: 6 }), [0, s * (H / 2 - b - .004), .014], null, 0); }
    hop(q, [W - b, H - b, .006], son('#b8ad93', { seed: 7 }), [0, 0, .006]); luoi(q, new THREE.PlaneGeometry(W - b * 2 - .07, H - b * 2 - .07), new THREE.MeshStandardMaterial({ color: map ? '#ffffff' : '#777', map, roughness: .45 }), [0, 0, .0105], null, 0);
    // dây treo và đinh: ở lại trên tường khi tranh rơi
    const day = new THREE.Group(); g.add(day); const ld = .5 * W * .7, hd = .09; for (const s of [-1, 1]) hop(q, [Math.hypot(ld, hd), .0022, .0022], son('#3a3128'), [s * ld / 2, H / 2 + hd / 2 - .005, .006], [0, 0, -s * Math.atan2(hd, ld)], 0); hop(day, [.007, .007, .02], son('#57503f', { nham: .3 }), [0, H / 2 + hd - .003, .008], null, 0);
    return { g, cap(tt) { q.position.set(0, 0, 0); q.rotation.set(0, 0, 0); // xoay quanh đinh khi treo, quanh tâm khi rơi
      const a = tt.lech * RAD; if (!tt.roi) { const d = H / 2 + hd; q.position.set(Math.sin(a) * d, d - Math.cos(a) * d, 0); q.rotation.z = a; } else { const d = Math.abs(Math.sin(a)) * W / 2; q.position.set(0, tt.y + d * (tt.roi >= 1 ? 1 : 0), tt.z); q.rotation.set(-tt.nga * RAD, 0, a, 'YXZ'); } } };
  },
};
