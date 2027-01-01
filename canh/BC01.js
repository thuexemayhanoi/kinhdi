// BC01 — HÀNH LANG TẦNG TRỆT NHÀ NGOẠI Ô MỸ, BAN ĐÊM. Dành cho US01 "Cánh cửa thứ hai".
// Tường chính: mặt z = 0, chạy dọc x. Từ trái sang phải nhìn từ hành lang: lối sang bếp tối (x −4.6), đồng hồ cây, móc áo, CỬA KHO, công tắc, MẢNG TƯỜNG TRỐNG (tranh lệch + vệt ố), bàn console và đèn.
// Kho sâu 1.1 m sau cửa, cửa mở VÀO kho, giá áp vách trong nên cánh không quệt giá. Hành lang rộng 2.5 m, phía phải mở sang phòng khách (chỗ đặt máy góc rộng).
import { THREE } from '../hinh/nen.js';
import { go, son, hop, tru, luoi, kimLoai } from '../hinh/vat-lieu.js';
import { tien, vai } from '../do-vat/phu-my.js';
import { donNhom, khoi, giay, LAP_GIAY, veO, thamDai, cuaSo, rem, chanTuong, phao, nep, mocAo, aoTreo } from './BC01-phu.js';
export const CAO = 2.6, KHO = [-2.02, -.62, -1.24, -.14];
// cửa kho và cánh cửa thứ hai dùng CHUNG thông số này, nên không thể khác nhau
export const TS_CUA = { mau: '#cfc5ae', mauKhung: '#c9c0ab', mauTay: '#9a7f45', cu: .5 };
export const CUA_KHO = [-1.70, 0, .02, 0], CUA_HAI = [-.10, 0, .02, 0];
const X0 = -4.6, X1 = 3.3, Z1 = 2.5, ZK = 5.0;       // đầu hành lang, tường phải, mặt tường đối diện, vách sau phòng khách
const C0 = -1.75, C1 = -.82, CH = 2.07;              // lỗ cửa kho
export default {
  ma: 'BC01', ten: 'Hành lang nhà ngoại ô Mỹ ban đêm', nen: 'go', nenTai: (x, z) => x > -4.15 && x < 1.45 && z > .59 && z < 1.37 ? 'tham' : 'go', vang: 'hanh-lang', kich: [X0, X1, KHO[2], ZK],
  // nguồn nhìn thấy được: đèn trần, đèn bàn (đạo cụ), cửa sổ bếp có trăng. `bau` là sáng nền yếu giữ chi tiết vùng tối.
  den: {
    trang: { loai: 'vom', p: [-10.4, 3.25, -1.55], den: [-3.4, -.02, .85], mau: '#9dbcf0', cuong: 46, tam: 16, goc: 13, mem: .35, bong: 1, mep: 2 },
    nen: { loai: 'bau', mau: '#6f7f9e', dat: '#3d3026', cuong: .62 },
  },
  vat: {
    cuaKho: { loai: 'VD01', dat: CUA_KHO, ts: TS_CUA },
    denTran: { loai: 'VD28', dat: [-.62, CAO, 1.32, 0], ts: { cuong: 15, tam: 8, goc: 75, mem: .7 } },
    console: { loai: 'VD14', dat: [1.86, 0, .20, 0], ts: { rong: 1.02, sau: .34 } },
    denBan: { loai: 'VD10', dat: [1.58, .79, .20, 0] },
    dienThoai: { loai: 'VD17', dat: [2.06, .79, .21, -8] },
    tranh: { loai: 'VD12', dat: [.34, 1.56, 0, 0], ts: { lech: -6.5, cao: 1.56, tranh: 'canh-dong' } },
    giaKho: { loai: 'VD15', dat: [-1.32, 0, -1.085, 0], ts: { rong: 1.34, sau: .28 } },
    dongHo: { loai: 'VD18', dat: [-3.42, 0, .155, 0], ts: { gio: 2.78 } },
    congTac: { loai: 'VD19', dat: [-.57, 1.22, 0, 0] },
  },
  // tường, cầu thang, tủ bếp; đạo cụ tự khai `can` riêng
  can: [
    [X0, -.14, C0, 0, 0, CAO], [C1, -.14, X1, 0, 0, CAO], [KHO[0] - .1, KHO[2] - .1, KHO[1] + .1, KHO[2], 0, CAO], [KHO[0] - .1, KHO[2], KHO[0], -.14, 0, CAO], [KHO[1], KHO[2], KHO[1] + .1, -.14, 0, CAO],
    [X0 - .12, -.14, X0, .22, 0, CAO], [X0 - .12, 1.12, X0, Z1, 0, CAO], [-7, Z1, -1.1, Z1 + .14, 0, CAO], ...Array.from({ length: 13 }, (_, i) => [-2.67 - i * .25, 1.56, -2.42 - i * .25, Z1, 0, .186 * (i + 1)]), [-2.44, 1.52, -2.32, 1.64, 0, 1.2],
    [X1, 0, X1 + .14, ZK, 0, CAO], [-1.24, Z1 + .14, -1.1, ZK, 0, CAO], [-1.1, ZK, X1, ZK + .14, 0, CAO], [-7.5, -2.3, -6.85, 1.12, 0, .92],
  ],
  // điểm đứng (y = 0), điểm nhìn và điểm chạm
  diem: {
    truocKho: [-1.18, 0, .62], truocTrong: [.34, 0, .78], lechKho: [-.72, 0, .82], giuaHanhLang: [-.3, 0, 1.25], vaoCanh: [2.2, 0, 1.6], dauBep: [-4.1, 0, .72], trongKhoDung: [-1.2, 0, -.5], chanThang: [-2.0, 0, 1.95],
    khe: [-.86, 1.35, .05], trongKho: [-1.3, 1.2, -.72], giaTrong: [-1.32, 1.43, -.93], sauKho: [-1.3, .9, -.9], tuongTrong: [.34, 1.35, .03], tayHai: [.688, 1.0, .082], tranhO: [.34, 1.56, .05], vetO: [.66, 2.1, .03], cuaBep: [-4.55, 1.45, .68], cuaSoBep: [-7.3, 1.6, -.5], dauThang: [-4.4, 2.5, 2.0], den: [1.58, 1.2, .2],
  },
  // máy gợi ý: [px,py,pz, tx,ty,tz, fov]; ghép thành khóa: [t, ...may.rong]
  may: {
    rong: [2.30, 1.52, 3.55, -.62, 1.14, 0, 42], quaVai: [-1.66, 1.62, 1.72, -1.16, 1.20, -.9, 40], canTay: [-.25, 1.22, .85, -.91, 1.0, .03, 30], tuGia: [-.84, 1.38, -.84, -1.32, 1.28, .9, 54], cuaHai: [1.25, 1.32, 1.75, .36, 1.12, 0, 40], tayHai: [1.06, 1.14, .62, .69, 1.0, .06, 30], dauBep: [-4.2, 1.45, 1.1, 0, 1.15, .45, 40],
  },
  xoa: donNhom,   // xoa(nhóm do dung() trả về)
  dung() {
    const g = new THREE.Group(), T = giay(), L = LAP_GIAY, tran = son('#a8a292', { nham: .95, cu: .55, seed: 15, lap: [3, 2] }), vach = son('#8a8271', { nham: .9, cu: .6, seed: 16 }), trim = son('#c3bba8', { nham: .5, cu: .3, seed: 14 });
    // —— sàn gỗ sồi, ván chạy dọc hành lang; thảm dài ——
    const san = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), go('#73563a', { van: 8, seed: 5, lap: [1, 1], nham: .38, dam: .5 })); { const q = san.geometry, a = X0 - .12, b = X1, c = KHO[2], d = ZK, P = q.attributes.position, U = q.attributes.uv; [[a, c], [b, c], [a, d], [b, d]].forEach(([x, z], i) => { P.setXYZ(i, x, 0, z); U.setXY(i, z / .74, x / 2.3); }); q.computeVertexNormals(); } san.receiveShadow = true; g.add(san);
    { const q = new THREE.BoxGeometry(5.6, .008, .78); const U = q.attributes.uv; for (let i = 8; i < 12; i++) U.setX(i, U.getX(i) * 1.6); luoi(g, q, thamDai(), [-1.35, .005, .98], null, 0); for (const x of [-4.15, 1.45]) for (let i = 0; i < 38; i++) hop(g, [.05, .004, .006], vai('#b8a67e', { seed: 2 }), [x + Math.sign(x + 1.3) * .024, .004, .60 + i * .0205], [0, ((i * 37) % 11 - 5) * .04, 0], 0); }
    // —— tường chính có lỗ cửa kho ——
    khoi(g, X0, C0, 0, CAO, -.14, 0, T, L); khoi(g, C1, X1, 0, CAO, -.14, 0, T, L); khoi(g, C0, C1, CH, CAO, -.14, 0, T, L);
    chanTuong(g, 'x', X0, C0 - .065, 0, 1); chanTuong(g, 'x', C1 + .065, X1, 0, 1); phao(g, 'x', X0, X1, 0, 1, CAO);
    // vệt ố nước phía trên mảng tường trống, loang quá mép khung cửa thứ hai nên vẫn còn dấu khi cửa mọc
    luoi(g, new THREE.PlaneGeometry(.86, 1.5), veO('tuong', 3), [.62, CAO - .10 - .75, .0015], null, 0); luoi(g, new THREE.PlaneGeometry(.7, .8), veO('tuong2', 8), [-3.95, CAO - .1 - .4, .0015], null, 0);
    // —— lòng kho ——
    const K = son('#9b917b', { nham: .92, cu: .9, seed: 18 }); khoi(g, KHO[0] - .1, KHO[1] + .1, 0, CAO, KHO[2] - .1, KHO[2], K, [1.3, 1.3]); khoi(g, KHO[0] - .1, KHO[0], 0, CAO, KHO[2], -.14, K, [1.3, 1.3]); khoi(g, KHO[1], KHO[1] + .1, 0, CAO, KHO[2], -.14, K, [1.3, 1.3]); khoi(g, KHO[0] - .1, KHO[1] + .1, 2.42, 2.5, KHO[2], -.14, K, [1, 1]);
    hop(g, [.9, .016, .15], go('#5d4029', { seed: 6 }), [-1.27, .008, -.065], null, 0);
    // —— trần, phào; ô trống trên cầu thang ——
    khoi(g, X0 - .1, X1, CAO, CAO + .1, -.14, 1.56, tran, [1, 1]); khoi(g, -2.0, X1, CAO, CAO + .1, 1.56, ZK, tran, [1, 1]); khoi(g, X0 - 1.2, -1.9, 4.3, 4.4, 1.4, 2.7, tran, [1, 1]); khoi(g, X0 - 1.2, -2.0, CAO, 4.4, 1.44, 1.56, T, L);
    // —— tường đối diện, cầu thang đi lên ——
    khoi(g, -6.2, -1.1, 0, 4.4, Z1, Z1 + .14, T, L); khoi(g, -1.24, -1.1, 0, CAO, Z1 + .14, ZK, vach, [1.3, 1.3]); chanTuong(g, 'x', -2.1, -1.1, Z1, -1);
    const gt = go('#6a452b', { seed: 8, nham: .4 }), r = .186, b = .25, xt = -2.42; for (let i = 0; i < 13; i++) { const x = xt - i * b; khoi(g, x - b, x, 0, r * (i + 1) - .03, 1.6, Z1, trim, [1, 1]); const t = new THREE.Group(); t.rotation.y = Math.PI / 2; t.position.set(x - b / 2 + .015, r * (i + 1) - .015, (1.56 + Z1) / 2); g.add(t); hop(t, [Z1 - 1.56, .03, b + .03], gt, [0, 0, 0]); const c0 = r * (i + 1), h = .86; for (const u of [.25, .75]) tien(g, [[.016, 0], [.016, .1], [.010, .13], [.015, .3], [.010, .5], [.015, .62], [.012, h - .02 + (u > .5 ? r / 2 : 0)]], trim, [x - b * u, c0, 1.625], { n: 8 }); }
    tien(g, [[.055, 0], [.055, .30], [.042, .33], [.050, .42], [.040, .62], [.052, .9], [.055, .94], [.055, 1.05], [.064, 1.07], [.05, 1.10], [.058, 1.15], [.04, 1.205], [0, 1.215]], gt, [-2.38, 0, 1.58], { n: 20 }); { const n = 13 * b, h = 13 * r, t = new THREE.Group(); t.position.set(xt - n / 2, r + .86 + h / 2 - r / 2, 1.625); t.rotation.z = -Math.atan2(h, n) + Math.PI; g.add(t); hop(t, [Math.hypot(n, h), .055, .06], gt); }
    for (const [x, y] of [[-3.0, 1.75], [-3.7, 2.25]]) { hop(g, [.3, .38, .02], go('#3c281a', { seed: 9 }), [x, y, Z1 - .011]); hop(g, [.22, .3, .004], son('#8f866f', { seed: 5 }), [x, y, Z1 - .023], null, 0); }
    // —— cuối hành lang: lỗ cửa sang bếp tối, cửa sổ bếp có trăng ——
    khoi(g, X0 - .12, X0, 0, CAO, -.14, .22, T, L); khoi(g, X0 - .12, X0, 0, CAO, 1.12, Z1, T, L); khoi(g, X0 - .12, X0, 2.1, CAO, .22, 1.12, T, L); nep(g, 'z', .22, 1.12, 2.1, X0, 1); phao(g, 'z', 0, 1.56, X0, 1, CAO);
    const sb = son('#56605f', { nham: .35, cu: .7, seed: 22, lap: [5, 6] }), tb = son('#6b7168', { nham: .8, cu: .5, seed: 23 }), tu = son('#8d8a78', { nham: .5, cu: .5, seed: 24 }); khoi(g, -7.5, X0 - .12, -.02, 0, -2.3, Z1, sb); khoi(g, -7.5, X0, CAO, CAO + .1, -2.3, Z1, tran);
    const s0 = -1.05, s1 = .1, y0 = 1.12, y1 = 2.16; khoi(g, -7.64, -7.5, 0, y0, -2.3, Z1, tb); khoi(g, -7.64, -7.5, y1, CAO, -2.3, Z1, tb); khoi(g, -7.64, -7.5, y0, y1, -2.3, s0, tb); khoi(g, -7.64, -7.5, y0, y1, s1, Z1, tb); khoi(g, -7.5, X0, 0, CAO, -2.4, -2.3, tb); cuaSo(g, 'z', s0, s1, y0, y1, -7.5, 1, 'trang');
    khoi(g, -7.5, -6.9, .1, .88, -2.3, 1.1, tu); khoi(g, -7.5, -6.86, .88, .92, -2.3, 1.12, son('#4a463d', { nham: .3, seed: 2 })); for (let i = 0; i < 6; i++) { khoi(g, -6.9, -6.885, .15, .66, -2.25 + i * .56, -1.75 + i * .56, tu); hop(g, [.02, .012, .09], kimLoai('#8a8472'), [-6.875, .6, -2.0 + i * .56], null, 0); } for (const [a, c] of [[-2.3, -1.2], [.3, 1.1]]) khoi(g, -7.5, -7.15, 1.45, 2.3, a, c, tu);
    const rv = vai('#9aa39a', { seed: 9, lap: [2, 2], them: { side: THREE.DoubleSide, transparent: true, opacity: .82 } }); rem(g, s0 - .05, s0 + .30, y0 + .35, y1 + .03, -7.44, rv, { song: 4, truc: 'z' }); rem(g, s1 - .30, s1 + .05, y0 + .35, y1 + .03, -7.44, rv, { song: 4, truc: 'z' }); tru(g, .008, .008, 1.3, kimLoai('#7d745f'), [-7.44, y1 + .03, (s0 + s1) / 2], [Math.PI / 2, 0, 0]);
    // —— móc áo, khung ảnh cạnh cửa ——
    mocAo(g, -2.42, 1.66, 0, { n: 4, rong: .78 }); aoTreo(g, [-2.63, 1.66, .035], '#3d4034', { dai: 1.0, rong: .46, seed: 2 }); aoTreo(g, [-2.20, 1.65, .035], '#5a3a30', { dai: .74, rong: .38, seed: 5 });
    // —— phòng khách phía máy: dầm, tường phải, cửa sổ có đèn đường qua rèm ——
    khoi(g, -1.1, X1, 2.24, CAO, Z1, Z1 + .14, T, L); khoi(g, X1, X1 + .14, 0, CAO, -.14, ZK, T, L); chanTuong(g, 'z', 0, ZK, X1, -1); phao(g, 'z', 0, Z1, X1, -1, CAO); const w0 = .1, w1 = 1.7; khoi(g, -1.24, w0, 0, CAO, ZK, ZK + .14, T, L); khoi(g, w1, X1, 0, CAO, ZK, ZK + .14, T, L); khoi(g, w0, w1, 0, .75, ZK, ZK + .14, T, L); khoi(g, w0, w1, 2.15, CAO, ZK, ZK + .14, T, L); cuaSo(g, 'x', w0, w1, .75, 2.15, ZK, -1, 'duong'); chanTuong(g, 'x', -1.1, X1, ZK, -1);
    const rd = vai('#6f5a4a', { seed: 11, lap: [3, 3], them: { side: THREE.DoubleSide } }), rm = vai('#c9bfa6', { seed: 12, lap: [3, 3], them: { side: THREE.DoubleSide, transparent: true, opacity: .45, emissive: new THREE.Color('#a07038'), emissiveIntensity: .25 } }); rem(g, w0 - .25, w0 + .32, .12, 2.28, ZK - .09, rd, { song: 5 }); rem(g, w1 - .32, w1 + .25, .12, 2.28, ZK - .09, rd, { song: 5 }); rem(g, w0, w1, .7, 2.2, ZK - .05, rm, { song: 12, sau: .015 }); tru(g, .014, .014, 2.2, go('#3c281a', { seed: 9 }), [(w0 + w1) / 2, 2.3, ZK - .09], [0, 0, Math.PI / 2]);
    // —— cửa chính ở tường phải ——
    { const c = go('#4a2f1e', { seed: 27, nham: .4 }); nep(g, 'z', .95, 1.9, 2.08, X1, -1); khoi(g, X1 - .012, X1, 0, 2.08, .95, 1.9, c, [1, 2]); for (const [a, d] of [[.14, .78], [.92, 1.4]]) for (const z of [1.06, 1.47]) khoi(g, X1 - .022, X1 - .01, a, d, z, z + .32, c, [1, 2]); for (const z of [1.08, 1.28, 1.48, 1.67]) khoi(g, X1 - .016, X1 - .01, 1.55, 1.9, z, z + .12, new THREE.MeshBasicMaterial({ color: '#3a4a63' }), [1, 1], 0); luoi(g, new THREE.SphereGeometry(.032, 16, 12), kimLoai('#9a7f45'), [X1 - .06, 1.0, 1.04]); tru(g, .02, .02, .02, kimLoai('#9a7f45'), [X1 - .02, 1.16, 1.04], [0, 0, Math.PI / 2]); }
    return g;
  },
};
