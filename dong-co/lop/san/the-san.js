// CÁC THẾ TRÊN SÀN và cách đi từ thế này sang thế kia. Số đo viết cho người k = 1 (cao 1,76 m), trong khung riêng của thế: z là hướng mặt, x là bên trái.
// Gốc khung: 'dung' giữa hai bàn chân · 'bo', 'quy', 'sap' giữa hai gối (trên sàn) · 'nghieng' như 'sap' nhưng z là hướng đầu · 'ngoi', 'ngua' dưới hông.
import { latKhoa, moRong } from './kenh.js';
const GIU = ['giu'];   // giữ nguyên trị đang có
const GOI = .055, TAY = .030;
export const than = v => ({ hr: v.hong[1] + .008, nr: v.nguc[1] + .006, hx: v.hong[0], vr: v.vai[1] + .02, day: v.nguc[1] - .108 });
// chân chống gối: cẳng chân duỗi sau, mu bàn chân là sàn
const goi = (x, z, fp = 138, g = -3) => ({ K: [x, GOI, z], g, q: 1, T: [x, fp > 118 ? .05 : .034, z - (fp > 118 ? .573 : .515)], fp, fy: g, n: [x * 1.2, .1, 1] });
const ben = (o, s) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k + s, v]));
const phai = o => latKhoa(moRong(ben(o, 'L')));   // viết cho bên trái, lật sang phải
const tayDat = (x, z, gy = 8, o = {}) => ({ a: [x, TAY, z], m: 0, op: 1, gy, e: [.45, .25, -1], ...o });
const tayBuong = (o = {}) => ({ m: 1, t: [.075, -.505, .075], eb: [.35, -.2, -1], op: 0, ...o });
export const THE = {
  bo: () => ({ h: [0, .487, .02], p: [81, 0, 0, 0], s: [1, 0, 0], d: [-30, 0, 0], nh: .8, vn: 0, ...goi(.095, 0), r: 0, ...tayDat(.165, .505) }),
  sap: b => ({ h: [0, b.hr + .014, .425], p: [90, 0, 0, 0], s: [-5, 0, 0], d: [-14, 0, 0], nh: .25, vn: 0, ...goi(.10, 0, 140, -6), r: 0, ...tayDat(.29, .75, -4, { e: [1, .22, -.4] }) }),
  chongkhuyu: b => ({ h: [0, b.hr + .022, .425], p: [84, 0, 0, 0], s: [-22, 0, 0], d: [-38, 0, 0], nh: .7, vn: .01, ...goi(.10, 0, 140, -6), q: 0, r: 1, E: [.19, .045, .97], a: [.10, TAY, 1.20], m: 0, op: 1, gy: -14, e: [.5, -.4, -.7] }),
  quy: () => ({ h: [0, .492, .035], p: [9, 0, 0, 0], s: [9, 0, 0], d: [-3, 0, 0], nh: .6, vn: 0, r: 0, q: 0, ...moRong({ KL: [.10, .5, .42], gL: 4, qL: 0, TL: [.118, 0, .519], fyL: 9, fpL: 0, nL: [.12, .3, 1] }), ...phai(goi(.095, 0, 95)), ...moRong({ aL: [.10, .585, .345], eL: [.8, -.3, -.7], mL: 0, opL: .9, gyL: 4, tL: [.0, -.30, .36], ebL: [.6, -.5, -.8] }), ...phai(tayBuong({ a: [.17, .45, .12], e: [.4, 0, -1], gy: 0 })) }),
  ngoi: b => ({ h: [0, b.hr + .022, 0], p: [-36, 0, 0, 0], s: [9, 0, 0], d: [14, 0, 0], nh: .7, vn: .03, r: 0, q: 0, K: [.13, .42, .22], g: 5, T: [.118, 0, .539], fy: 9, fp: 0, n: [.25, 1, .2], ...tayDat(.235, -.335, 55, { e: [.35, .2, -1] }) }),
  ngua: b => ({ h: [0, b.hr + .034, 0], p: [-88, 0, 0, 0], s: [-2, 0, 0], d: [3, 0, 0], nh: .2, vn: 0, r: 0, q: 0, K: [.13, .42, .22], g: 5, T: [.15, 0, .52], fy: 12, fp: 0, n: [.3, 1, .1], a: [.36, TAY + .01, -.20], m: 0, op: .9, gy: 30, e: [1, .1, -.3] }),
  // ngã nghiêng về bên trái (bản phải lấy gương): người quay mặt về −x của khung, chống khuỷu trái
  nghieng: b => ({ h: [0, b.hx + .046, .41], p: [83, 0, 0, -90], s: [22, 0, 27], d: [-4, 0, 16], nh: .5, vn: .01, ...moRong({ qL: 0, KL: [-.25, .06, .02], gL: -60, TL: [-.06, .045, -.17], fyL: -150, fpL: 40, nL: [-1, .05, .35], qR: 0, KR: [-.3, .16, .12], gR: -60, TR: [-.17, .05, -.10], fyR: -120, fpR: 45, nR: [-1, .32, .5], rL: 1, EL: [-.05, .045, .90], aL: [-.30, TAY, .93], mL: 0, opL: .9, gyL: -85, eL: [1, -.2, -.1], rR: 0, ER: [0, .1, .9], aR: [-.31, TAY, .76], mR: 0, opR: 1, gyR: -70, eR: [.1, 1, -.2] }) }),
};
// rơi tự do từ A xuống B: độ cao theo bình phương thời gian, tiến ngang hơi sớm hơn. Giữa hai giờ phải đủ dài để gia tốc không quá 9,8 m/s²
const roi = (D, a, b, A, B) => { const g = 2 * (A[1] - B[1]) / (b - a) ** 2; if (g > 9.9) throw Error(`rơi nhanh hơn rơi tự do: ${g.toFixed(1)} m/s²`); for (let i = 0; i <= 8; i++) { const u = i / 8, w = u ** 1.35; D(a + (b - a) * u, { h: [A[0] + (B[0] - A[0]) * w, A[1] + (B[1] - A[1]) * u * u, A[2] + (B[2] - A[2]) * w] }); } };
const TIEP = { p: [25, 0, 0, 0], s: [15, 0, 0], d: [-20, 0, 0] };   // đứng dậy một mạch: qua thế quỳ mà không dựng thẳng lưng rồi mới chồm lại
// ——— chuyển thế: mỗi mục { sang: [dời x, z, xoay] của khung mới trong khung cũ, dai, viet(D, b, o) } ; D(t, khóa, va) ———
// o.v = vận tốc tới (m/s) theo hướng mặt, o.manh = độ mạnh 0..1
const tayVung = (D, t, x, y, z, e = [.6, -.2, -.6]) => D(t, { a: [x, y, z], m: 0, op: 0, e });
export const CHUYEN = {
  // ngã sấp chống tay: gối chạm trước, rồi hai bàn tay, khuỷu gập đỡ lực, đầu gục theo rồi mới ngóc
  'nga-truoc': { sang: o => [0, .60 + .28 * (o.v || 0), 0], dai: 1.45, viet(D, b, o) {
    const Z = .60 + .28 * (o.v || 0), t1 = .43, t2 = .56, B = THE.bo(), dz = q => q.map((v, i) => i === 2 ? v + Z : v);
    D(.10, { p: [7, 0, 2, 0], s: [-2, 0, 0], d: [4, 0, 0], fp: 14 }); roi(D, .13, t1, [0, .895, .07 + .05 * (o.v || 0)], [0, .508, Z - .045]); D(.12, { q: 0, r: 0, op: 0, m: .6, a: [.22, .92, .30], t: [.10, -.34, .30], eb: [.7, -.4, -.6], e: [.7, -.4, -.6], vn: .01 });
    D(.27, { p: [26, 0, 1, 0], s: [8, 2, 0], d: [-18, 0, 0], fp: 52 }); D(.30, { a: [.21, .62, Z * .42 + .52], m: 0, e: [.6, .1, -.8], vn: .025 });
    D(t1, { p: [53, 0, 0, 0], s: [9, 0, 0], K: [.10, GOI, Z], q: 1, T: [.10, .034, Z - .515], fp: 97, fy: -3, g: -3 }, { K: 1.8, p: 1.5 });
    D(t1 + .05, { opL: 1, gyL: -4, gyR: 4, opR: 1 }); D(t2 - .03, { aL: [.17, TAY, Z + .515] }, { a: 1.8 }); D(t2 + .03, { aR: [-.185, TAY, Z + .475] }, { a: 1.8 });
    D(t2 + .02, { h: [0, .475, Z + .0], p: [84, 0, 0, 0], s: [3, 0, 0], d: [-22, 3, 0], vn: .03 }, { p: 1.5 });
    D(t2 + .17, { h: [0, .46, Z + .03], p: [93, 0, -1, 0], s: [4, -2, 1], d: [14, 2, 0], vn: .045, e: [.75, .35, -.8] }); D(t2 + .20, { fp: 138, T: [.10, .05, Z - .573] });
    D(t2 + .42, { p: [80, 0, 1, 0], s: [1, 0, 0], h: [0, .487, Z + .015] }); D(t2 + .46, { d: [18, 1, 0], vn: .01, e: [.5, .25, -1] });
    D(1.45, { ...moRong({ h: dz(B.h), p: B.p, s: [5, 0, 0], d: [8, 0, 0], nh: .15, vn: .012, K: dz(B.K), q: 1, aL: [.17, TAY, Z + .515], aR: [-.185, TAY, Z + .475], m: 0, op: 1, gyL: -4, gyR: 4, e: [.45, .25, -1], T: [.10, .05, Z - .573], fp: 138, fy: -3, g: -3 }) }); } },
  // ngã sấp không kịp chống: gối, hông, ngực, rồi bàn tay đập xuống hai bên; mặt ngoảnh sang một bên
  'nga-sap': { sang: o => [0, .60 + .28 * (o.v || 0), 0], dai: 1.35, viet(D, b, o) {
    const Z = .60 + .28 * (o.v || 0), S = THE.sap(b); roi(D, .11, .42, [0, .90, .07], [0, .46, Z + .06]); roi(D, .425, .69, [0, .455, Z + .065], [0, b.hr + .01, Z + .425]); D(.10, { p: [9, 0, 2, 0], s: [-3, 0, 0], d: [5, 0, 0], fp: 16, q: 0, op: 0, r: 0 }); D(.14, { m: 1, t: [.16, -.40, .22], eb: [.8, -.3, -.5], a: [.3, .9, .3], e: [.8, 0, -.5] });
    D(.27, { p: [28, 0, 2, 0], s: [6, 0, 0], d: [-20, 0, 0], fp: 52 }); D(.32, { a: [.30, .55, Z + .25], m: 0, e: [.9, .4, -.5] });
    D(.42, { p: [58, 0, 0, 0], s: [4, 0, 0], K: [.10, GOI, Z], q: 1, T: [.10, .034, Z - .515], fp: 97, fy: -6, g: -6 }, { K: 1.8, p: 1.4 });
    D(.56, { a: [.29, TAY, Z + .75], op: 1, gy: -6 }, { a: 1.8 }); D(.69, { p: [91, 0, 0, 0], s: [-9, 0, 0], d: [-30, 14, 0] }, { p: 1.5 });
    D(.76, { h: [0, b.hr + .024, Z + .425], s: [-4, 0, 0] }); D(.79, { d: [-20, 40, 8] }); D(.90, { h: [0, b.hr + .014, Z + .425], fp: 140, T: [.10, .05, Z - .573] }); D(1.35, { ...moRong(Object.fromEntries(Object.entries({ ...S, d: [-12, 48, 10], nh: 0 }).map(([c, v]) => [c, 'haTK'.includes(c) ? [v[0], v[1], v[2] + Z] : v]))) }); } },
  // ngã ngửa: gót ghim, hông lùi và rơi, mông chạm, hai tay chống sau lưng, thân còn đà ngả thêm rồi bật lại
  'nga-sau': { sang: o => [0, -.44 - .25 * (o.v || 0), 0], dai: 1.25, viet(D, b, o) {
    const Z = -.44 - .25 * (o.v || 0), S = THE.ngoi(b); roi(D, .10, .50, [0, .905, -.07], [0, b.hr + .010, Z]); D(.10, { p: [-9, 0, 2, 0], s: [14, 0, 0], d: [10, 0, 0], fp: -10, q: 0, r: 0, op: 0 }); D(.14, { a: [.30, 1.12, .40], m: 0, e: [.7, -.7, -.3], vn: .05 });
    D(.30, { p: [-14, 3, 1, 0], s: [22, 0, 0], d: [8, 0, 0], fp: 0, n: [.25, .6, 1] }); D(.32, { a: [.36, .62, Z * .4], e: [.5, .2, -1] });
    D(.50, { p: [-24, 0, 0, 0], s: [16, 0, 0], T: GIU, fy: 9, n: [.25, 1, .2] }); D(.55, { aL: [.235, TAY, Z - .335], opL: 1, gyL: 55 }, { a: 1.5 }); D(.62, { aR: [-.245, TAY, Z - .30], opR: 1, gyR: -48 }, { a: 1.7 }); D(.52, { d: [12, 0, 0] });
    D(.64, { h: [0, b.hr + .021, Z] }); D(.58, { T: [.118, .05, .115], fp: -12 }); D(.76, { p: [-42, 0, 1, 0], s: [13, 0, 0], d: [28, 0, 0], e: [.6, .2, -1] }); D(.74, { h: [0, b.hr + .022, Z], T: [.118, 0, .099], fp: 0 }, { T: 1.6 }); D(1.02, { p: [-33, 0, 0, 0], s: [10, 0, 0], d: [10, 0, 0] });
    D(1.25, { ...moRong({ h: [0, S.h[1], Z], p: S.p, s: S.s, d: S.d, nh: .7, vn: .03, T: [.118, 0, .099], fy: 9, fp: 0, n: S.n, q: 0, K: [.13, .42, Z + .22], g: 5, aL: [.235, TAY, Z - .335], aR: [-.245, TAY, Z - .30], gyL: 55, gyR: -48, m: 0, op: 1, e: S.e }) }); } },
  // trượt chân: bàn chân vọt ra trước, người rơi ngửa; mông, lưng rồi hai tay đập sàn, cằm thu để đầu không đập
  truot: { sang: o => [0, -.06 + .30 * (o.v || 0), 0], dai: 1.5, viet(D, b, o) {
    const Z = -.06 + .30 * (o.v || 0), S = THE.ngua(b); roi(D, .08, .49, [0, .90, 0], [0, b.hr + .024, Z]); D(.09, { p: [-6, 0, 3, 0], s: [8, 0, 0], d: [6, 0, 0], q: 0, r: 0, op: 0 }); D(.12, { TR: [-.12, .02, .36], fpR: -16, TL: [.11, 0, .16], fpL: 6, nL: [.2, .2, 1] }); D(.14, { a: [.42, 1.10, .22], m: 0, e: [.3, -1, -.3], vn: .05 });
    D(.27, { p: [-27, 0, 3, 0], s: [16, 0, 0], d: [14, 0, 0], TR: [-.14, .30, .82], fpR: -35, TL: [.14, .06, .62], fpL: -10 }); D(.33, { a: [.52, .62, -.10], e: [.3, .2, -1] });
    D(.49, { p: [-46, 0, 0, 0], s: [20, 0, 0], d: [28, 0, 0], TR: [-.16, .42, .86], TL: [.15, .22, .80], fpL: -28 }); D(.55, { a: [.50, TAY + .01, Z - .22], op: .9, gy: 60 }, { a: 1.8 });
    D(.60, { h: [0, b.hr + .046, Z], p: [-86, 0, 0, 0], s: [3, 0, 0], d: [38, 0, 0] }, { p: 1.7 }); D(.72, { h: [0, b.hr + .034, Z], TR: [-.17, .36, .78] }); D(.95, { TL: [.15, 0, Z + .60], fpL: 0, n: [.3, 1, .1] }, { T: 1.5 }); D(1.02, { TR: [-.15, 0, Z + .52], fpR: 0 }, { T: 1.5 }); D(.95, { d: [3, 0, 0] });
    D(1.5, { ...moRong(Object.fromEntries(Object.entries({ ...S, a: [.50, TAY + .01, -.22], gy: 60 }).map(([c, v]) => [c, 'haK'.includes(c) ? [v[0], v[1], v[2] + Z] : v]))), TL: [.15, 0, Z + .60], TR: [-.15, 0, Z + .52], p: [-87, 0, 0, 0] }); } },
  // ngã nghiêng sang trái: gối trái khuỵu, hông trái chạm, khuỷu trái đỡ, tay phải chống trước ngực. Khung mới quay theo hướng đầu
  'nga-nghieng': { sang: () => [.34, 0, 90], dai: 1.35, xoan: -90, viet(D, b, o) {   // viết trong khung MỚI (z = hướng ngã): gốc đứng cũ ở z = −.34
    const S = THE.nghieng(b); roi(D, .11, .51, [0, .895, -.27], [0, b.hx + .036, .40]); D(.12, { p: [8, 0, 0, -90], s: [0, 0, -12], d: [0, 0, -14], q: 0, r: 0, op: 0, T: GIU, fpL: 4 }); D(.15, { aL: [-.10, 1.02, .16], aR: [-.25, 1.15, -.50], m: 0, e: [.3, -.6, -.4], vn: .03 });
    D(.32, { p: [34, 0, 0, -90], s: [0, 0, 6], d: [-4, 0, 10], nL: [-1, .2, .7], nR: [-1, .3, .5] }); D(.33, { aL: [-.20, .42, .62], aR: [-.35, .75, .30], eL: [.6, .6, -.4], eR: [-.2, .6, -.7] });
    D(.51, { p: [66, 0, 0, -90], s: [4, 0, 20], d: [-6, 0, 22], TL: [-.03, .045, -.24], fyL: -130, fpL: 30 }, { p: 1.4 }); D(.50, { aL: [-.30, TAY, .93], opL: .9, gyL: -85 }, { a: 1.7 }); D(.58, { aR: [-.31, TAY, .76], opR: 1, gyR: -70 }, { a: 1.7 });
    D(.70, { h: [0, b.hx + .047, .41] }); D(.62, { EL: [-.05, .045, .90], rL: 1, p: [86, 0, 0, -90], s: [18, 0, 21], d: [-4, 0, 6], eL: [1, -.2, -.1] }, { p: 1.3 }); D(.72, { TR: [-.17, .05, -.10], fyR: -120, fpR: 45 }); D(.85, { s: [23, 0, 29] }); D(1.35, S); } },
  // ——— đứng dậy ———
  'quy-dung': { sang: () => [0, .385, 0], dai: 1.35, viet(D, b, o) { const z = .385;   // thân chồm trước cho trọng tâm vượt lên bàn chân trước, tay đẩy gối, rồi chân mới duỗi
    D(.10, { h: [0, .485, .0] }); D(.36, { h: [.012, .505, .12], p: [34, 0, 0, 0], s: [16, 0, 0], d: [-24, 0, 0], aL: [.10, .575, .36], opL: .9, qR: 1 }); D(.40, { KR: GIU, fpR: 97, TR: [-.095, .034, -.515] });
    D(.66, { h: [.022, .665, .27], p: [38, 0, -1, 0], s: [14, 0, 0], d: [-24, 0, 0], aL: [.105, .60, .40], mL: 0, opL: .8, qR: 0, nR: [-.1, .1, 1], tR: [-.10, -.42, .20], ebR: [-.5, -.2, -1] }); D(.56, { TR: [-.095, .0, -.50], fpR: 82 }); D(.72, { TR: [-.095, .01, -.46], fpR: 66 });
    D(.95, { h: [.015, .835, .345], p: [20, 0, -1, 0], s: [9, 0, 0], d: [-12, 0, 0], TR: [-.10, .085, z - .05], fpR: 24, mL: 1, tL: [.08, -.48, .12] }); D(1.12, { TR: [-.118, 0, z + .094], fpR: 0, fyR: -9 }, { T: 1.4 }); D(1.14, { h: [0, .905, .375], p: [5, 0, 0, 0], s: [4, 0, 0], d: [-4, 0, 0] });
    D(1.35, { ...moRong({ h: [0, .922, z], p: [0, 0, 0, 0], s: [1, 0, 0], d: [0, 0, 0], nh: 0, vn: 0, TL: [.118, 0, .519], TR: [-.118, 0, z + .094], fyL: 9, fyR: -9, fp: 0, n: [.12, .05, 1], q: 0, r: 0, op: 0, gy: 0, ...tayBuong() }) }); } },
  'bo-quy': { sang: () => [0, 0, 0], dai: 1.05, viet(D, b, o) { const Qy = THE.quy();   // dồn sang gối phải, rút chân trái qua giữa hai tay, tay rời sàn sau cùng
    D(.14, { h: [-.03, .49, .0], p: [80, 0, -4, 0] }); D(.10, { qL: 1, fpL: 130 }); D(.34, { h: [-.035, .50, -.01], p: [75, -6, -6, 0], s: [14, 0, 0], d: [-26, 0, 0], KL: [.14, .20, .12], TL: [.13, .05, -.20], fpL: 70, qL: .25, nL: [.35, .2, 1] }); D(.44, { opL: 1, aL: GIU, mL: 0 });
    D(.58, { TL: [.118, .0, .519], fpL: 0, fyL: 9, qL: 0 }, { T: 1.3 }); D(.46, { aR: GIU, opR: 1, mR: 0 }); D(.56, { h: [-.015, .49, .01], p: [56, 0, -2, 0], s: [22, 0, 0], d: [-22, 0, 0] }); D(.62, { aL: [.15, .22, .46], opL: .2 }); D(.60, { fpR: 97, TR: [-.095, .034, -.515] });
    D(.80, { aL: [.10, .60, .35], opL: .7, aR: [-.2, .40, .40], opR: 0, mR: .6, tR: [-.1, -.45, .2], h: [0, .492, .03], p: [24, 0, 0, 0], s: [14, 0, 0] }); D(1.05, { ...moRong(Qy), KR: GIU, gR: GIU, ...(o.tiep ? TIEP : {}) }); } },
  'sap-bo': { sang: () => [0, .235, 0], dai: 1.3, viet(D, b, o) { const Z = .235, B = THE.bo();   // tay đẩy ngực lên trước, hông nhấc, từng gối rút lên
    D(.22, { d: [-32, 8, 0], s: [-16, 0, 0], p: [86, 0, 0, 0], h: [0, b.hr + .03, .42], a: GIU, op: 1, e: [.9, .5, -.6], vn: .02 }); D(.25, { K: [.10, GOI, 0], q: 1 });
    D(.34, { KR: [-.10, GOI, 0], TR: [-.10, .05, -.573], KL: [.10, GOI, 0], TL: [.10, .05, -.573] }); D(.46, { h: [0, .30, .36], p: [72, 0, 0, 0], s: [-6, 0, 0], d: [-26, 0, 0] }); D(.68, { h: [.03, .465, .155], p: [82, 0, 3, 0], s: [0, 0, 0], KR: GIU, TR: GIU, qR: 1, a: GIU });
    D(.78, { KR: [-.10, .088, Z * .5], TR: [-.10, .055, Z * .5 - .573] }); D(.90, { KR: [-.095, GOI, Z], TR: [-.095, .05, Z - .573], KL: GIU, TL: GIU, h: [-.025, .475, .15], p: [80, 0, -3, 0] }); D(1.02, { KL: [.10, .088, Z * .5], TL: [.10, .055, Z * .5 - .573] }); D(1.14, { KL: [.095, GOI, Z], TL: [.095, .05, Z - .573], qL: 1, h: [0, .482, Z - .02] });
    D(1.3, { ...moRong({ h: [0, .487, Z + .02], p: B.p, s: B.s, d: B.d, nh: .8, vn: 0, K: [.095, GOI, Z], T: [.095, .05, Z - .573], g: -3, fy: -3, fp: 138, q: 1, a: GIU, op: 1, gy: -6, m: 0, r: 0, e: [.45, .25, -1] }) }); } },
  'bo-sap': { sang: () => [0, 0, 0], dai: 1.15, viet(D, b, o) { const S = THE.sap(b);
    D(.10, { aR: GIU }); D(.22, { aR: [-.24, .09, .66], h: [.03, .48, .05], p: [84, 0, 3, 0] }); D(.34, { aR: [-.29, TAY, .78] }); D(.36, { aL: GIU }); D(.47, { aL: [.24, .08, .66], h: [-.02, .40, .18], p: [86, 0, -3, 0] }); D(.58, { aL: [.29, TAY, .75] }); D(.55, { h: [0, .31, .31], p: [90, 0, 0, 0], s: [-2, 0, 0], d: [-20, 0, 0], K: [.10, GOI, 0], q: 1, e: [.9, .6, -.5] });
    D(.90, { h: [0, b.hr + .016, .425], p: [90, 0, 0, 0], s: [-9, 0, 0], d: [-26, 0, 0] }); D(1.15, { ...moRong(S), aR: [-.29, TAY, .78] }); } },
  'sap-khuyu': { sang: () => [0, 0, 0], dai: .75, viet(D, b) { const S = THE.chongkhuyu(b); D(.12, { r: 0, aR: GIU }); D(.30, { h: [0, b.hr + .02, .425], p: [86, 0, 0, 0], s: [-16, 0, 0], d: [-32, 0, 0], a: [.17, .05, 1.0], E: [.20, .07, .95], r: .6, op: .8 }); D(.52, { E: S.E, a: S.a, r: 1, op: 1 }); D(.75, S); } },
  'khuyu-sap': { sang: () => [0, 0, 0], dai: .7, viet(D, b) { const S = THE.sap(b); D(.20, { r: 1, q: 0 }); D(.42, { r: .2, a: [.24, .07, .92], h: [0, b.hr + .012, .425], p: [87, 0, 0, 0], s: [-14, 0, 0], K: S.K, q: 1 }); D(.7, { ...moRong(S), r: 0 }); } },
  'ngua-ngoi': { sang: () => [0, 0, 0], dai: 1.2, viet(D, b, o) { const S = THE.ngoi(b);   // thu cằm, gập bụng, chống khuỷu rồi duỗi tay đẩy lưng lên
    D(.16, { d: [26, 0, 0], s: [4, 0, 0] }); D(.30, { a: [.235, TAY, -.335], op: 1, gy: 55, e: [1, .25, -.4] }); D(.30, { p: [-80, 0, 0, 0], s: [14, 0, 0], d: [34, 0, 0] }); D(.66, { p: [-58, 4, 0, 0], s: [24, 0, 0], d: [24, 0, 0], h: [0, b.hr + .016, 0], e: [.7, .2, -1], vn: .04 }); D(.95, { p: [-31, 0, 0, 0], s: [14, 0, 0], d: [12, 0, 0] }); D(1.2, { ...moRong(S), ...moRong({ a: [.235, TAY, -.335], T: GIU, fy: GIU }) }); } },
  // ngồi bệt → quỳ một gối: chồm tới, gối phải ngả xuống sàn, cẳng chân gấp ngang dưới người; tay phải vươn trước giữ thăng bằng, hông lăn qua gối phải, chân trái bước lên một nhịp
  'ngoi-quy': { sang: () => [-.06, .37, 0], dai: 1.6, viet(D, b, o) { const Qy = THE.quy(), Z = .37, X = -.06, KR = [-.20, GOI, .37];
    D(.12, { p: [-40, 0, 0, 0], opR: 1, aR: GIU, TR: GIU, KR: GIU, qR: 0 }); D(.24, { TL: GIU }); D(.28, { TR: [-.08, .09, .36], fpR: 40 });
    D(.44, { h: [.03, b.hr + .03, .0], p: [-10, 0, 5, 0], s: [28, 0, 0], d: [-10, 0, 0], KR, gR: -46, qR: 1, fpR: 140, TR: [.02, .06, .22], aR: [-.30, .30, .42], opR: .3, eR: [-.7, .1, -.8], nR: [-1, .5, .6] }); D(.20, { aL: GIU, opL: 1, mL: 0 }); D(.44, { aL: [.29, .15, -.20], opL: .15, eL: [.5, .2, -1] });
    D(.78, { aR: [-.27, .36, .56], opR: .2, mR: 0 }); D(.74, { h: [-.05, .30, .05], p: [44, -8, 4, 0], s: [30, 0, 0], d: [-26, 0, 0], gR: -30, aL: [.28, .26, .05], opL: .1 });
    D(.94, { h: [-.11, .46, .22], p: [66, -6, 0, 0], s: [22, 0, 0], gR: -10, TL: GIU, fpL: 8, aL: [.24, .42, .40], opL: 0 }); D(1.06, { TL: [X + .125, .07, .73], fpL: 12 }); D(1.0, { aR: [-.25, .44, .58] }); D(1.20, { TL: [X + .118, 0, Z + .519], fyL: 9, fpL: 0, gR: 3, h: [X - .03, .487, Z], p: [42, 0, 0, 0], s: [20, 0, 0], fpR: 97 }, { T: 1.2 });
    D(1.26, { aR: [-.26, .26, .55], opR: .2, aL: [X + .11, .56, Z + .31], opL: .7 }); D(1.6, { ...moRong(Object.fromEntries(Object.entries(Qy).map(([c, v]) => [c, 'haTK'.includes(c[0]) && Array.isArray(v) ? [v[0] + X, v[1], v[2] + Z] : v]))), KR: GIU, ...(o.tiep ? TIEP : {}) }); } },
  // nằm nghiêng (ngã trái) → chống tay, xoay người úp xuống bốn điểm
  'nghieng-bo': { sang: () => [0, .08, 0], dai: 1.25, viet(D, b, o) { const B = THE.bo(), Z = .08;
    D(.20, { rL: 1, d: [-8, 0, 20], s: [22, 0, 27] }); D(.24, { aR: [-.31, TAY, .76], opR: 1 }); D(.52, { h: [-.04, .36, .32], p: [75, 0, 0, -34], s: [6, 0, 12], d: [-22, 0, 8], rL: .0, KL: [-.02, .080, .0], qL: .8, KR: [-.22, .090, .03], qR: .7, TL: [-.04, .06, -.40], TR: [-.28, .06, -.34], fp: 125, fyL: -12, fyR: 12, gL: -8, gR: 10, eL: [.7, .4, -.8] });
    D(.44, { aL: [-.10, TAY, .88], opL: 1, gyL: -30 }); D(.60, { aL: [.0, .07, .80] }); D(.72, { aL: [.13, TAY, Z + .505], gyL: 4 }); D(.66, { aR: [-.31, TAY, .76], gyR: -40 }); D(.68, { p: [79, 0, 0, -10], h: [-.05, .455, .14] }); D(.86, { aR: [-.26, .07, .70], h: [-.05, .475, Z + .05], p: [80, 0, 0, -4], s: [3, 0, 2], KL: [.06, GOI, Z], qL: 1, KR: [-.16, GOI, Z], qR: 1 }); D(.94, { aR: [-.20, TAY, Z + .505], gyR: -6 });
    D(1.25, { ...moRong({ h: [-.03, .487, Z + .02], p: [81, 0, 0, 0], s: B.s, d: B.d, nh: .8, vn: 0, r: 0, KL: [.06, GOI, Z], KR: [-.16, GOI, Z], TL: [.06, .05, Z - .573], TR: [-.16, .05, Z - .573], g: -2, fy: -2, fp: 138, q: 1, aL: [.13, TAY, Z + .505], aR: [-.20, TAY, Z + .505], gyL: 4, gyR: -6, op: 1, m: 0, e: [.45, .25, -1] }) }); } },
  // đứng → quỳ một gối: lui chân phải, hạ hông thẳng xuống
  'dung-quy': { sang: () => [0, -.385, 0], dai: 1.0, viet(D, b, o) { const Qy = THE.quy(), Z = -.385;
    D(.12, { h: [.03, .905, -.01], p: [4, 0, 0, 0], s: [4, 0, 0] }); D(.14, { TL: [.118, .008, .125] }); D(.22, { TL: [.118, 0, .134], fyL: 9, fpL: 0 }); D(.34, { TR: [-.10, .05, -.24], fpR: 45, h: [.03, .80, -.10], p: [14, 0, 0, 0], s: [12, 0, 0], d: [4, 0, 0], q: 0, r: 0 }); D(.48, { TR: [-.095, .034, Z - .50], fpR: 72 }, { T: 1.3 }); D(.62, { h: [.01, .60, Z + .10], p: [20, 0, 0, 0], s: [14, 0, 0], aL: [.10, .62, Z + .345], mL: 0, opL: .8 });
    D(.76, { KR: [-.095, GOI, Z], qR: 1, h: [0, .495, Z + .045], fpR: 95, TR: [-.095, .034, Z - .515], gR: 3, fyR: 3 }, { K: 1.3 }); D(1.0, { ...moRong(Object.fromEntries(Object.entries(Qy).map(([c, v]) => [c, 'haTK'.includes(c[0]) && Array.isArray(v) ? [v[0], v[1], v[2] + Z] : v]))), TL: [.118, 0, .134] }); } },
  'quy-bo': { sang: () => [0, 0, 0], dai: 1.0, viet(D, b, o) { const B = THE.bo();   // hạ nốt gối trái rồi mới chồm đặt hai tay, tay phải chạm trước
    D(.10, { TL: GIU, fpL: 6, qL: 0 }); D(.16, { h: [-.02, .49, .01], p: [26, 0, 0, 0], s: [14, 0, 0], aL: [.16, .50, .40], opL: 0 }); D(.30, { TL: [.12, .07, .06], fpL: 62, KL: [.11, .16, .18], qL: .2, nL: [.35, .2, 1] }); D(.48, { KL: [.095, GOI, 0], qL: 1, TL: [.095, .05, -.52], fpL: 122, gL: -3, fyL: -3 });
    D(.40, { p: [46, 0, -2, 0], s: [18, 0, 0], d: [-16, 0, 0], h: [-.015, .49, .01], aR: [-.18, .26, .50], mR: 0, aL: [.18, .34, .50], e: [.45, .25, -1] }); D(.60, { aR: [-.165, TAY, .505], opR: 1, gyR: -8, p: [74, 0, -2, 0], s: [10, 0, 0], d: [-26, 0, 0], h: [0, .487, .02] }, { a: 1.3 }); D(.68, { aL: [.165, TAY, .505], opL: 1, gyL: 8, mL: 0 }, { a: 1.3 }); D(.74, { p: [85, 0, 0, 0], s: [3, 0, 0] }); D(1.0, { ...moRong(B), KR: GIU, gR: GIU }); } },
};
// đường đi ngắn nhất giữa hai thế
const CANH = { 'dung>quy': ['dung-quy'], 'dung>bo': ['dung-quy', 'quy-bo'], 'quy>bo': ['quy-bo'], 'quy>dung': ['quy-dung'], 'bo>quy': ['bo-quy'], 'bo>dung': ['bo-quy', 'quy-dung'], 'bo>sap': ['bo-sap'], 'sap>bo': ['sap-bo'], 'sap>khuyu': ['sap-khuyu'], 'khuyu>sap': ['khuyu-sap'], 'ngua>ngoi': ['ngua-ngoi'], 'ngoi>quy': ['ngoi-quy'], 'nghieng>bo': ['nghieng-bo'] };
export function duong(a, b) { if (a === b) return []; const Q = [[a, []]], thay = new Set([a]); while (Q.length) { const [x, L] = Q.shift(); for (const k in CANH) { const [u, v] = k.split('>'); if (u !== x || thay.has(v)) continue; const M = [...L, ...CANH[k]]; if (v === b) return M; thay.add(v); Q.push([v, M]); } } throw Error(`không có đường từ thế ${a} tới ${b}`); }
export const TOI = { 'nga-truoc': 'bo', 'nga-sap': 'sap', 'nga-sau': 'ngoi', truot: 'ngua', 'nga-nghieng': 'nghieng', 'quy-dung': 'dung', 'bo-quy': 'quy', 'sap-bo': 'bo', 'bo-sap': 'sap', 'sap-khuyu': 'khuyu', 'khuyu-sap': 'sap', 'ngua-ngoi': 'ngoi', 'ngoi-quy': 'quy', 'nghieng-bo': 'bo', 'dung-quy': 'quy', 'quy-bo': 'bo' };
