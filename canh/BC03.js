// BC03 — PHÒNG KHÁCH NGOẠI Ô MỸ ban đêm. Sofa quay mặt về ti vi; sau lưng sofa là lối sang hành lang tối, nên khán giả thấy thứ đứng ở cửa trước khi người ngồi thấy.
// Vách sau z = −2.7 (cửa sổ + lối tối bên phải), vách trái x = −3.0 (ti vi), vách phải x = 3.0 (lò sưởi), vách trước z = 2.7.
import { THREE, hatGiong } from '../hinh/nen.js';
import { go, son, hop, tru, luoi, kimLoai, veVan } from '../hinh/vat-lieu.js';
import { vai, tien, cau } from '../do-vat/phu-my.js';
import { donNhom, khoi, giay, LAP_GIAY, cuaSo, rem, chanTuong, phao, nep } from './BC01-phu.js';
const X0 = -3, X1 = 3, Z0 = -2.7, Z1 = 2.7, CAO = 2.55, C0 = 1.45, C1 = 2.45, CH = 2.1, OP = .92;
const gachDo = () => { const map = veVan('gach-lo', 512, 512, (x, w, h) => { const r = hatGiong(401); x.fillStyle = '#6d665b'; x.fillRect(0, 0, w, h); for (let j = 0; j < 10; j++) for (let i = -1; i < 4; i++) { const s = .7 + r() * .45; x.fillStyle = `rgb(${128 * s | 0},${74 * s | 0},${56 * s | 0})`; x.fillRect((i + (j % 2) * .5) * w / 3 + 4, j * h / 10 + 4, w / 3 - 8, h / 10 - 8); } for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(20,14,10,${r() * .2})`; x.fillRect(r() * w, r() * h, 3, 2); } }); return new THREE.MeshStandardMaterial({ color: map ? '#fff' : '#7a4a3a', map, roughness: .95 }); };
export default {
  ma: 'BC03', ten: 'Phòng khách ngoại ô Mỹ ban đêm', nen: 'tham', vang: 'phong-khach', kich: [X0, X1, Z0, Z1],
  den: {
    duong: { loai: 'vom', p: [-2.0, 4.0, -7.2], den: [-.35, .2, -.2], mau: '#8fb0e6', cuong: 150, tam: 15, goc: 15, mem: .4, bong: 1, mep: 2 },
    hat: { loai: 'diem', p: [.55, 1.95, -1.45], mau: '#ffb877', cuong: 2.6, tam: 7, giam: 1.1, theo: 'denCay' },   // ánh chao đèn hắt lên tường, trần
    nen: { loai: 'bau', mau: '#7888a6', dat: '#4c3e31', cuong: .9 },
  },
  vat: {
    sofa: { loai: 'VD25', dat: [.72, 0, .05, -90], ts: { cho: 3, mau: '#6c6547' } }, banh: { loai: 'VD25', dat: [-.55, 0, 1.85, 200], ts: { cho: 1, mau: '#6e4436' } },
    tivi: { loai: 'VD26', dat: [-2.66, 0, -.25, 90], ts: { cuong: 7, tam: 7 } }, denCay: { loai: 'VD11', dat: [.32, 0, -1.75, 0], ts: { cuong: 15 } },
    tuCon: { loai: 'VD14', dat: [.95, 0, 1.52, -90], ts: { rong: .5, sau: .4, cao: .56 } }, dienThoai: { loai: 'VD17', dat: [.93, .56, 1.52, -70] },
    dongHo: { loai: 'VD18', dat: [.98, 0, -2.545, 0], ts: { gio: 2.9 } }, tranh: { loai: 'VD12', dat: [2.56, 1.66, 0, -90], ts: { tranh: 'bien', rong: .72, dai: .52, cao: 1.66, lech: 1.5, seed: 3 } }, bupBe: { loai: 'VD22', dat: [-.55, .47, 1.82, 196], ts: { nghieng: 14 } },
  },
  can: [
    [X0 - .14, Z0 - .14, C0, Z0, 0, CAO], [C1, Z0 - .14, X1 + .14, Z0, 0, CAO], [X0 - .14, Z0, X0, Z1, 0, CAO], [X1, Z0, X1 + .14, Z1, 0, CAO], [X0 - .14, Z1, X1 + .14, Z1 + .14, 0, CAO], [2.58, -.85, X1, .85, 0, CAO], [2.28, -.7, 2.58, .7, 0, .1],
    [C0 - .3, -5.6, C0 - .2, Z0 - .14, 0, CAO], [C1 + .2, -5.6, C1 + .3, Z0 - .14, 0, CAO], [C0 - .3, -5.7, C1 + .3, -5.6, 0, CAO], [2.62, -2.5, X1, -1.35, 0, 1.9],
  ],
  diem: {
    truocSofa: [-.02, 0, .05], sauSofa: [1.62, 0, .0], truocTivi: [-1.75, 0, -.25], cuaToi: [1.95, 0, -2.78], trongToi: [1.95, 0, -4.2], truocCuaSo: [-1.0, 0, -2.25], truocLo: [1.95, 0, 1.3], giuaPhong: [-1.0, 0, .6],
    ngoiSofa: [.62, .47, .05], manHinh: [-2.42, .6, -.18], khungCua: [1.95, 1.55, -2.72], cuaSo: [-1.0, 1.45, -2.6], lo: [2.5, .45, 0], sauVai: [1.3, 1.5, .05],
  },
  may: { rong: [-2.35, 1.5, 2.42, .95, .98, -1.05, 52], tuTivi: [-2.1, 1.05, .2, 1.3, 1.02, -.75, 42], sauVai: [2.1, 1.45, .95, -2.5, .72, -.3, 40], cuaToi: [.15, 1.35, .75, 1.98, 1.3, -3.2, 34], bupBe: [-.95, .82, .85, -.55, .68, 1.85, 32] },
  xoa: donNhom,   // xoa(nhóm do dung() trả về)
  dung() {
    const g = new THREE.Group(), T = giay({ nen: '#9a8a68', soc: '#918160', hoa: '#6d5638', nu: '#7c8260', cu: 1, seed: 4 }), L = LAP_GIAY, trim = son('#a89c84', { nham: .5, cu: .4, seed: 14 }), tran = son('#a8a292', { nham: .95, cu: .5, seed: 15, lap: [3, 3] }), op = go('#6a4a30', { seed: 82, van: 6, nham: .48, dam: .55 });
    // thảm sàn kín kiểu ngoại ô, thảm bông giữa phòng
    khoi(g, X0, X1, -.05, 0, Z0 - 3, Z1, vai('#6a5c48', { seed: 83, lap: [1, 1] }), [.35, .35]); { const m = veVan('tham-bau', 768, 512, (x, w, h) => { const r = hatGiong(84); x.clearRect(0, 0, w, h); for (let i = 0; i < 13; i++) { x.fillStyle = ['#5b2f28', '#a48d62', '#3c4a4c', '#7c4a34'][i % 4]; x.beginPath(); x.ellipse(w / 2, h / 2, w / 2 * (1 - i / 13), h / 2 * (1 - i / 13), 0, 0, 7); x.fill(); } for (let i = 0; i < 9000; i++) { const a = r() * 6.283, d = Math.sqrt(r()), X = w / 2 + Math.cos(a) * d * w / 2, Y = h / 2 + Math.sin(a) * d * h / 2; x.fillStyle = `rgba(${r() > .5 ? '10,8,6' : '225,210,180'},.18)`; x.fillRect(X, Y, 5, 2); } }); luoi(g, new THREE.PlaneGeometry(3.0, 2.1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: m, color: m ? '#fff' : '#5b2f28', transparent: true, alphaTest: .5, roughness: 1 }), [-.95, .006, .1], null, 0); }
    // tường: giấy trên, ván ốp dưới, nẹp ngang
    const w0 = -1.75, w1 = -.25, y0 = .95, y1 = 2.1, d = .14; const mang = (x0, x1, z0, z1) => { khoi(g, x0, x1, 0, OP, z0, z1, op, [.9, 1.4]); khoi(g, x0, x1, OP, CAO, z0, z1, T, L); };
    mang(X0 - d, w0, Z0 - d, Z0); mang(w1, C0, Z0 - d, Z0); mang(C1, X1 + d, Z0 - d, Z0); khoi(g, w0, w1, 0, OP, Z0 - d, Z0, op, [.9, 1.4]); khoi(g, w0, w1, OP, y0, Z0 - d, Z0, T, L); khoi(g, w0, w1, y1, CAO, Z0 - d, Z0, T, L); khoi(g, C0, C1, CH, CAO, Z0 - d, Z0, T, L); mang(X0 - d, X0, Z0, Z1); mang(X1, X1 + d, Z0, Z1); mang(X0 - d, X1 + d, Z1, Z1 + d);
    const nx = (a, b, t, s) => khoi(g, a, b, OP - .02, OP + .035, Math.min(t, t + s * .025), Math.max(t, t + s * .025), trim), nz = (a, b, t, s) => khoi(g, Math.min(t, t + s * .025), Math.max(t, t + s * .025), OP - .02, OP + .035, a, b, trim); nx(X0, w0 - .1, Z0, 1); nx(w1 + .1, C0 - .09, Z0, 1); nx(C1 + .09, X1, Z0, 1); nx(X0, X1, Z1, -1); nz(Z0, Z1, X0, 1); nz(Z0, -.86, X1, -1); nz(.86, Z1, X1, -1);
    chanTuong(g, 'x', X0, C0 - .09, Z0, 1, trim); chanTuong(g, 'x', C1 + .09, X1, Z0, 1, trim); chanTuong(g, 'z', Z0, Z1, X0, 1, trim); chanTuong(g, 'z', Z0, Z1, X1, -1, trim); chanTuong(g, 'x', X0, X1, Z1, -1, trim); phao(g, 'x', X0, X1, Z0, 1, CAO, trim); phao(g, 'x', X0, X1, Z1, -1, CAO, trim); phao(g, 'z', Z0, Z1, X0, 1, CAO, trim); phao(g, 'z', Z0, Z1, X1, -1, CAO, trim); khoi(g, X0 - d, X1 + d, CAO, CAO + .1, Z0 - 3, Z1 + d, tran);
    cuaSo(g, 'x', w0, w1, y0, y1, Z0, 1, 'trang'); const rd = vai('#5d3a30', { seed: 11, lap: [2, 3], them: { side: THREE.DoubleSide } }); rem(g, w0 - .32, w0 + .22, .10, y1 + .16, Z0 + .15, rd, { song: 5, sau: .035 }); rem(g, w1 - .22, w1 + .32, .10, y1 + .16, Z0 + .15, rd, { song: 5, sau: .035 }); tru(g, .015, .015, 2.3, kimLoai('#7d6a45'), [(w0 + w1) / 2, y1 + .18, Z0 + .15], [0, 0, Math.PI / 2]); for (const s of [-1, 1]) cau(g, .03, kimLoai('#7d6a45'), [(w0 + w1) / 2 + s * 1.17, y1 + .18, Z0 + .15]);
    // lối sang hành lang tối: nẹp cửa, hai vách, ô sáng rất yếu cuối lối để bóng người còn tách nền
    nep(g, 'x', C0, C1, CH, Z0, 1, trim); const hl = son('#5f6258', { nham: .9, cu: .6, seed: 86 }); khoi(g, C0 - .3, C0 - .2, 0, CAO, -5.6, Z0 - d, hl); khoi(g, C1 + .2, C1 + .3, 0, CAO, -5.6, Z0 - d, hl); khoi(g, C0 - .3, C1 + .3, 0, CAO, -5.7, -5.6, hl); khoi(g, 1.62, 2.28, .95, 2.0, -5.6, -5.595, new THREE.MeshBasicMaterial({ color: '#2a3a55' }), [1, 1], 0); for (const x of [1.62, 1.95, 2.28]) hop(g, [.035, 1.09, .03], trim, [x, 1.475, -5.59], null, 0); for (const y of [.95, 1.47, 2.0]) hop(g, [.7, .035, .03], trim, [1.95, y, -5.59], null, 0);
    // lò sưởi gạch, bệ, đồ trên bệ
    const gd = gachDo(), lg = [.66, .72]; khoi(g, 2.58, X1, 0, 1.18, -.85, -.42, gd, lg); khoi(g, 2.58, X1, 0, 1.18, .42, .85, gd, lg); khoi(g, 2.58, X1, .78, 1.18, -.42, .42, gd, lg); khoi(g, 2.58, X1, 1.18, CAO, -.85, .85, gd, lg); khoi(g, 2.9, X1, 0, .78, -.42, .42, son('#14110f', { nham: 1 })); khoi(g, 2.28, 2.6, 0, .07, -.7, .7, gd, lg); khoi(g, 2.40, 2.6, 1.18, 1.245, -.98, .98, go('#4a2f1e', { seed: 27, nham: .5 })); for (const [z, a] of [[-.14, .1], [.10, -.12], [0, .5]]) tru(g, .045, .05, .5, go('#4d3826', { seed: 31, nham: 1 }), [2.75, a === .5 ? .2 : .1, z], [Math.PI / 2, 0, a], 1, 10); for (const z of [-.25, .25]) hop(g, [.3, .03, .02], kimLoai('#2b2a29'), [2.72, .05, z]);
    for (const [z, h] of [[-.75, .22], [-.62, .15], [.72, .19]]) { tien(g, [[.035, 0], [.035, .01], [.012, .02], [.012, .05], [.025, .06]], kimLoai('#8a7440'), [2.49, 1.245, z], { n: 16 }); tru(g, .011, .012, h, son('#cfc4a8', { nham: .6 }), [2.49, 1.30 + h / 2, z]); }
    // kệ sách cạnh lối tối
    const ks = go('#54371f', { seed: 28, nham: .5 }), r = hatGiong(87); for (const z of [-2.48, -1.37]) khoi(g, 2.66, X1, 0, 1.9, z - .018, z + .018, ks); for (const y of [.06, .46, .86, 1.26, 1.62, 1.88]) khoi(g, 2.66, X1, y - .014, y + .014, -2.48, -1.37, ks); khoi(g, 2.97, X1, 0, 1.9, -2.48, -1.37, ks); for (const y of [.074, .474, .874, 1.274]) { let z = -2.44; while (z < -1.45) { const w = .018 + r() * .03, h = .2 + r() * .11; if (r() > .13) hop(g, [.17 + r() * .05, h, w], son(['#5a2e26', '#38463f', '#7a6a44', '#3b3a4a', '#8a7f68', '#4a3626'][Math.floor(r() * 6)], { nham: .75 }), [2.83, y + h / 2, z + w / 2], [r() > .88 ? .14 : 0, 0, 0]); z += w + .003 + (r() > .93 ? .07 : 0); } }
    for (const [x, y] of [[-2.5, 1.7], [-.0, 1.68], [.42, 1.5]]) { hop(g, [.3, .38, .022], go('#3c281a', { seed: 9 }), [x, y, Z0 + .012]); hop(g, [.23, .31, .004], son('#9a917a', { seed: 5 }), [x, y, Z0 + .025], null, 0); hop(g, [.12, .16, .004], son('#57503f', { seed: 6, cu: .8 }), [x, y - .02, Z0 + .027], null, 0); } return g;
  },
};
