// BC04 — HÀNH LANG KHU TẬP THỂ CŨ: dài 13 m, có thềm thấp, cầu thang năm bậc và chiếu nghỉ. Dùng cho bài thử đi, chạy, rượt đuổi, lên xuống bậc.
// Hệ trục: dọc theo x, tường chính ở z = -1.4, phía z dương để hở cho máy quay. Cầu thang áp tường chính, lên về phía +x; lối dưới thang (z > .2) thông suốt.
// `san(x, z)` = độ cao mặt sàn; bộ lập bước đọc hàm này để đặt chân đúng bậc.
import { THREE } from '../hinh/nen.js';
import { go, son, hop } from '../hinh/vat-lieu.js';
import { donNhom } from './BC01-phu.js';
export const X0 = -6.6, X1 = 6.6, ZT = -1.4, Z1 = 3.2, ZB = .1, BAC = { x0: 3.0, sau: .30, cao: .165, n: 5 }, THEM = { x1: -4.4, cao: .13 };
const XN = BAC.x0 + BAC.sau * (BAC.n - 1), CN = BAC.cao * BAC.n;   // mép và độ cao chiếu nghỉ
export const san = (x, z) => x < THEM.x1 ? THEM.cao : z < ZB && x >= BAC.x0 ? BAC.cao * Math.min(BAC.n, Math.floor((x - BAC.x0) / BAC.sau) + 1) : 0;
export default {
  ma: 'BC04', ten: 'Hành lang khu tập thể cũ có thềm và cầu thang', nen: 'go', vang: 'hanh-lang', kich: [X0, X1, ZT, Z1], ho: ['z1'], san,
  den: {
    tran1: { loai: 'vom', p: [-2.7, 2.85, 1.0], den: [-2.6, 0, .55], mau: '#ffdcae', cuong: 21, tam: 9, goc: 74, mem: .9, bong: 1 },
    tran2: { loai: 'vom', p: [2.1, 2.85, 1.1], den: [2.1, 0, .5], mau: '#ffd6a2', cuong: 21, tam: 9, goc: 74, mem: .9, bong: 1 },
    cuaSo: { loai: 'huong', p: [3.5, 4.2, 6], den: [0, .8, 0], mau: '#b4c6ea', cuong: 1.7, bong: 0 },
    nen: { loai: 'bau', mau: '#6d7c9a', dat: '#4a3e33', cuong: 1.7 },
  },
  vat: {},
  can: [[X0, ZT - .14, X1, ZT, 0, 3], [X0 - .14, ZT, X0, Z1, 0, 3], [X1, ZT, X1 + .14, Z1, 0, 3]],
  diem: { dauTrai: [-6.3, 1.4, .8], dauPhai: [6.4, 1.3, 1.2], giua: [0, 1.2, .6], chanThang: [2.6, 0, -.65], dauThang: [5.4, CN + 1.4, -.65], tuong: [0, 1.4, ZT] },
  may: { ngang: [0, 1.2, 6.2, 0, .9, .3, 46], cheo: [4.6, 1.5, 2.9, .4, .95, .2, 42], thang: [1.6, 1.35, 3.0, 4.2, 1.0, -.6, 44], dauTrai: [-6.2, 1.5, 1.6, 0, .95, .5, 44] },
  xoa: donNhom,
  dung() {
    const g = new THREE.Group(), tuong = son('#8b8c7b', { cu: .6, seed: 41, lap: [5, 1.2] }), duoi = son('#4f5f58', { cu: .55, seed: 42, lap: [5, .6] }), nep = son('#b9b29f', { cu: .35, seed: 43 }), bac = go('#7d6044', { van: 2, seed: 44, lap: [1, .4], nham: .5 }), cua = son('#5d4a3a', { cu: .4, seed: 45 });
    const s = new THREE.Mesh(new THREE.PlaneGeometry(X1 - THEM.x1, Z1 - ZT + 3).rotateX(-Math.PI / 2), go('#806343', { van: 8, seed: 46, lap: [2.6, 1.6], nham: .5 })); s.receiveShadow = true; s.position.set((X1 + THEM.x1) / 2, 0, (Z1 + ZT + 3) / 2); g.add(s);
    hop(g, [X1 - X0 + .3, 1.9, .14], tuong, [0, 2.05, ZT - .07]); hop(g, [X1 - X0 + .3, 1.1, .15], duoi, [0, .55, ZT - .07]); hop(g, [X1 - X0 + .3, .05, .18], nep, [0, 1.12, ZT - .065]); hop(g, [X1 - X0 + .3, .12, .18], nep, [0, .06, ZT - .06]);
    for (const x of [X0 - .07, X1 + .07]) hop(g, [.14, 3, Z1 - ZT + .3], tuong, [x, 1.5, (Z1 + ZT) / 2]); hop(g, [X1 - X0 + .3, .1, Z1 - ZT], nep, [0, 3.05, (Z1 + ZT) / 2]);
    for (const x of [-5.5, -2.2, 1.0]) { const y = san(x, 0); hop(g, [1.0, 2.12, .05], nep, [x, y + 1.06, ZT + .015]); hop(g, [.84, 2.02, .06], cua, [x, y + 1.01, ZT + .025]); hop(g, [.05, .05, .07], nep, [x + .33, y + 1.0, ZT + .07]); }
    hop(g, [THEM.x1 - X0, THEM.cao, Z1 - ZT + 3], bac, [(THEM.x1 + X0) / 2, THEM.cao / 2, (Z1 + ZT + 3) / 2]);
    for (let i = 0; i < BAC.n; i++) { const a = BAC.x0 + i * BAC.sau, b = X1, h = BAC.cao; hop(g, [b - a, h - .012, ZB - ZT], i % 2 ? bac : nep, [(a + b) / 2, h * (i + .5) - .006, (ZB + ZT) / 2]); /* thấp hơn mặt ván 12 mm, hai mặt trùng nhau thì nhấp nháy */ hop(g, [i < BAC.n - 1 ? BAC.sau + .02 : b - a + .02, .025, ZB - ZT + .02], bac, [i < BAC.n - 1 ? a + BAC.sau / 2 - .01 : (a + b) / 2 - .01, h * (i + 1) - .0125, (ZB + ZT) / 2]); }
    return g;
  },
};
