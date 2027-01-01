// CỬA BẢN LỀ. Gốc ở bản lề sát sàn, cánh đóng trải dọc +x, mặt trước là +z. Góc dương = cánh mở về phía −z (đẩy ra xa người đứng mặt trước).
import { THREE, V, lerp } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { go, son, kimLoai, hop, tru } from '../hinh/vat-lieu.js';
const RAD = Math.PI / 180, mac = { rong: .86, cao: 2.04, day: .042, mau: '#8d8271', o: 6, mauTay: '#8c7a4e', tayCao: 1.0, chieu: 1, khung: 1 };
// bán trục núm theo [truc, phap × truc, phap]
export const HINH_NUM = { loai: 'bau', r: [.0265 * .84, .0265 * 1.45, .0265 * .78] };
export default {
  ma: 'VD01', ten: 'Cửa bản lề nhà ngoại ô', loai: 'cua', kich: [.9, 2.1, .1],
  dong: (track = {}) => t => ({ goc: lucKhoa(track.goc, t) ?? 0, tay: lucKhoa(track.tay, t) ?? 0 }),
  // điểm theo hệ của cửa: tay (núm trước), tay2 (núm sau), mep (mép cánh ngang ngực), khe (giữa khung)
  diem(ten, tt, ts) {
    const o = { ...mac, ...ts }, g = tt.goc * RAD * o.chieu, c = Math.cos(g), s = Math.sin(g), q = ([x, y, z]) => [x * c + z * s, y, -x * s + z * c], x = o.rong - .072, r = tt.tay * RAD;
    const truc = k => q([Math.sin(r) * k, Math.cos(r), 0]);
    switch (ten) { case 'tay': return { p: q([x, o.tayCao, .062]), truc: truc(1), phap: q([0, 0, 1]), hinh: HINH_NUM }; case 'tay2': return { p: q([x, o.tayCao, -.062 - o.day]), truc: truc(-1), phap: q([0, 0, -1]), hinh: HINH_NUM };
      case 'mep': return { p: q([o.rong, 1.15, -.02]), truc: [0, 1, 0], phap: q([1, 0, 0]) }; case 'matTruoc': return { p: q([x - .16, 1.28, .012]), truc: [0, 1, 0], phap: q([0, 0, 1]) }; case 'khe': return { p: [o.rong * .5, 1.3, 0] }; case 'trong': return { p: [o.rong * .5, 1.2, -.9] }; default: return { p: [o.rong / 2, 1, 0] }; }
  },
  can(ts, tt) { const o = { ...mac, ...ts }, g = tt.goc * RAD * o.chieu; return [{ a: [0, 0], b: [Math.cos(g) * o.rong, -Math.sin(g) * o.rong], day: o.day, y: [0, o.cao] }]; },
  dung(S, ts) {
    const o = { ...mac, ...ts }, g = new THREE.Group(), canh = new THREE.Group(), m = son(o.mau, { nham: .62, cu: o.cu ?? .35, seed: 3 }), k = kimLoai(o.mauTay); g.add(canh); const W = o.rong, H = o.cao, D = o.day;
    // cánh: khung bốn thanh + ô lõm để ánh sáng xiên bắt được gờ
    hop(canh, [W - .004, H, D * .55], m, [W / 2, H / 2, -D / 2]); const gd = .105, oo = o.o === 6 ? [[.60, .30], [.96, .60], [.0, .0]] : []; const tam = o.o === 6 ? [[.13, .50], [.72, 1.30], [1.52, 1.90]] : [[.14, 1.0], [1.14, H - .14]];
    for (const z of [0, -1]) { const zz = z === 0 ? -.0045 : -D + .0045; for (const [a, b] of [[0, tam[0][0]], ...tam.slice(1).map((q, i) => [tam[i][1], q[0]]), [tam[tam.length - 1][1], H]]) hop(canh, [W - .004, b - a, .011], m, [W / 2, (a + b) / 2, zz]); for (const x of [gd / 2, W / 2, W - gd / 2]) hop(canh, [gd, H, .0112], m, [x, H / 2, zz]); }
    // gờ quanh ô: rãnh tối sát đố cửa và mặt ô nhô nhẹ, để ô ván còn đọc được khi xem nhỏ trên điện thoại
    const mr = son('#' + new THREE.Color(o.mau).multiplyScalar(.34).getHexString(), { nham: .9, cu: .4, seed: 3 }); for (const [a, b] of tam) for (const [x0, x1] of [[gd, W / 2 - gd / 2], [W / 2 + gd / 2, W - gd]]) for (const s of [0, 1]) { const zz = s ? -D + .0078 : -.0078, cx = (x0 + x1) / 2, cy = (a + b) / 2, w = x1 - x0, h = b - a; hop(canh, [w, h, .004], mr, [cx, cy, zz], null, 0); hop(canh, [w - .018, h - .018, .006], m, [cx, cy, zz], null, 0); hop(canh, [w - .066, h - .066, .0125], m, [cx, cy, zz], null, 0); }
    const num = z => { const n = new THREE.Group(); n.position.set(W - .072, o.tayCao, z > 0 ? 0 : -D); if (z < 0) n.rotation.y = Math.PI; tru(n, .030, .030, .006, k, [0, 0, .004], [Math.PI / 2, 0, 0]); tru(n, .010, .012, .045, k, [0, 0, .026], [Math.PI / 2, 0, 0]); const b = new THREE.Mesh(new THREE.SphereGeometry(.0265, 24, 16).scale(1.45, .84, .78) /* núm bầu dục: xoay là thấy ngay, núm tròn xoay không ai nhận ra */, k); b.position.z = .060; b.castShadow = true; n.add(b); hop(n, [.004, .020, .003], kimLoai('#4a4028'), [0, 0, .0815]); canh.add(n); return n; };
    const n1 = num(1), n2 = num(-1); for (const y of [.22, 1.02, 1.82]) tru(g, .008, .008, .09, k, [0, y, .004]);
    if (o.khung) { const f = son(o.mauKhung || '#b9b2a3', { nham: .6, cu: .25, seed: 9 }); for (const x of [-.045, W + .045]) hop(g, [.082, H + .06, .16], f, [x, (H + .06) / 2, -.05]); hop(g, [W + .172, .085, .16], f, [W / 2, H + .0435, -.05]); }
    return { g, cap(tt) { canh.rotation.y = tt.goc * RAD * o.chieu; n1.rotation.z = -tt.tay * RAD; n2.rotation.z = tt.tay * RAD; } };
  },
};
