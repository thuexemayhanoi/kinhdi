// TOÀN THÂN: ngã, chống tay, bò, trườn, chui, ngồi dậy, đứng dậy, phản ứng, thực thể (phiên B). Bộ kênh và các thế ở ./san/
//   @nga MIA t= kieu=truoc|sap|sau|nghieng|truot|vap|loang [ben=L|R] [chong=0|1] [nhanh=1]     truoc/vap: chong=0 thì ngã sấp hẳn · loang: loạng choạng không ngã · vap giu=1: vấp nhẹ, lấy lại thăng bằng
//   @dungday MIA t= [toi=ngoi|bo|quy|sap|khuyu|dung] [nhanh=1]                                       đổi thế, mặc định đứng hẳn dậy
//   @bo MIA x,z t= kieu=goi|nhanh|lui|chui|truon|ma [yaw=] [toc=1]                              đang đứng hay nằm thì tự chuyển sang thế bò trước
//   @phan MIA kieu=<xem PHAN_UNG> t= [tu=điểm] [muc=.7] [dai=]                                   phản ứng ngắn
//   @thuc MA kieu=troi|cham|khung|theodoi|dautre t= [den=]                                       thực thể, chỉ khi kịch bản khai
import { THREE, V, cl, lerp, ss, nhieu, PI } from '../../hinh/nen.js';
import { lapBuoc } from '../dien-xuat.js';
import { kepThan } from '../../hinh/nguoi/khop.js';
import { Dai, KENH, moRong, latKhoa, raThe, quay, RAD } from './san/kenh.js';
import { THE, CHUYEN, TOI, duong, than } from './san/the-san.js';
import { DO } from '../../hinh/nguoi/xuong.js';
import { gocVe, KIEU_BO, keHoach, vietBo } from './san/bo.js';
import { layThe, tronThe, dungJ, giaiKenh, tachHong, tachE, v3 } from './san/giai.js';
import { tiepXuc, apDau, chonTayChe } from './san/tiep-xuc.js';
import { PHAN_UNG, phanTruoc, giatHuong, giatHa, nguLucGiu } from './san/phan-ung.js';
const TEN = 'toan-than', r4 = v => +v.toFixed(4), ghep = ([X, Z, Y], [x, z, y], k) => { const [a, b] = quay(x * k, z * k, Y * RAD); return [r4(X + a), r4(Z + b), r4(Y + y)]; };
const caoNguoi = (cx, nv) => { const h = cx.tv?.nguoi?.[cx.film.vai[nv]?.nguoi] || {}; return (h.cao || (h.nu ? 1.64 : 1.76)) / 1.76; };
// chỗ đứng, hướng và vận tốc lúc t theo các lệnh đi, xoay, dời chỗ đã có
export function neo(n, t, k) {
  const L = lapBuoc({ ...n, di: [...n.di].sort((a, b) => a.t0 - b.t0), xoay: [...n.xoay].sort((a, b) => a.t0 - b.t0) }, k), cho = u => { let p = n.dat.slice(0, 2), moi = -1; for (const q of n.nhayCho || []) if (q.t <= u && q.t >= moi) { p = q.dat.slice(0, 2); moi = q.t; } for (const q of L.duong) { if (u < q.t0 || q.t0 < moi - 1e-6) continue; if (u >= q.t1) { p = q.taiS(q.tong); moi = q.t1; } else { const M = q.mocHong; let s = M[M.length - 1][1]; if (u <= M[0][0]) s = 0; else for (let i = 1; i < M.length; i++) if (u < M[i][0]) { s = lerp(M[i - 1][1], M[i][1], (u - M[i - 1][0]) / (M[i][0] - M[i - 1][0])); break; } p = q.taiS(s); moi = u; } } return p; };
  let y = L.yaw0; for (const [a, ya, b, yb] of L.yaw) { if (t >= b) y = yb; else { if (t > a) y = ya + (yb - ya) * (t - a) / (b - a); break; } } const a = cho(t), b = cho(t - .12), [, v] = quay((a[0] - b[0]) / .12, (a[1] - b[1]) / .12, -y); return { dat: [r4(a[0]), r4(a[1]), r4(y / RAD)], v: r4(cl(v, 0, 1.4)) };
}
// không ghi giờ thì nối ngay sau lần đổi thế trước
const noiTiep = (n, o, t) => o.t == null && cuoiSan(n) ? Math.max(t, cuoiSan(n).t + cuoiSan(n).dai) : t;
const cuoiSan = n => n.san?.[n.san.length - 1], theLuc = n => cuoiSan(n)?.toi || 'dung';
// ghi một đoạn chuyển thế nối sau đoạn trước
// rời thế đứng mà tay còn cầm đồ: bàn tay phải mở ra để chống, nên vật văng ra ngoài và ra trước, không kẹp giữa tay với sàn. Hông, thân còn đang đổ thì vật đã rời tay
function buongDo(n, t, hat) { for (const b of ['L', 'R']) { const c = (n.cam || []).filter(q => q.ben === b && q.t <= t).sort((x, y) => x.t - y.t).at(-1); if (c?.vat) { n.cam.push({ t: r4(t - .05), ben: b, vat: null, hat }); n._cam = null; } } }
function themChuyen(n, c, t, k, o = {}) { const tr = cuoiSan(n), tu = o.tu || tr.ra, C = CHUYEN[c], lat = o.lat ?? tr?.lat ?? 0, sg = C.sang(o), toc = o.toc || 1, q = { t: r4(t), c, tu, ra: ghep(tu, lat ? [-sg[0], sg[1], -sg[2]] : sg, k), toi: TOI[c], dai: r4(C.dai / toc), toc }; if (lat) q.lat = 1; if (o.v) q.v = o.v; (n.san ||= []).push(q); if (q.toi === 'dung') (n.nhayCho ||= []).push({ t: r4(t + q.dai - .32), dat: q.ra }); return t + q.dai; }
function chuyenToi(n, x, t, k, toc, nv, cx) { const a = theLuc(n); if (cuoiSan(n) && t < cuoiSan(n).t + cuoiSan(n).dai - 1e-6) throw Error(`${nv} còn đang đổi thế tới ${(cuoiSan(n).t + cuoiSan(n).dai).toFixed(2)} s`); for (const c of duong(a, x)) { const o = { toc }; if (theLuc(n) === 'dung') { buongDo(n, t, [.35, 0, .2]); const N = neo(n, t, k); o.tu = N.dat; o.lat = 0; } if (TOI[c] === 'dung') o.lat = undefined; tieng(cx, c, t, nv, toc); t = themChuyen(n, c, t, k, o); } return t; }
// tiếng chạm sàn: [giây sau khi bắt đầu, mã tiếng, chỗ, độ to]
const TIENG = { 'nga-truoc': [[.43, 'vat-roi', 'hong', -9], [.55, 'tay-cham', 'tayL', -8], [.60, 'tay-cham', 'tayR', -9], [.05, 'vai', 'nguc', -20]], 'nga-sap': [[.42, 'vat-roi', 'hong', -10], [.61, 'tay-cham', 'tayL', -9], [.69, 'vat-roi', 'nguc', -5]], 'nga-sau': [[.50, 'vat-roi', 'hong', -6], [.54, 'tay-cham', 'tayL', -10]], truot: [[.05, 'xuong-rac', 'chan', -24], [.49, 'vat-roi', 'hong', -6], [.60, 'vat-roi', 'nguc', -7]], 'nga-nghieng': [[.51, 'vat-roi', 'hong', -6], [.60, 'tay-cham', 'tayL', -10]], 'quy-dung': [[.3, 'vai', 'nguc', -26]], 'bo-quy': [[.3, 'vai', 'nguc', -26]], 'sap-bo': [[.3, 'vai', 'nguc', -24]], 'dung-quy': [[.76, 'tay-cham', 'hong', -17]], 'quy-bo': [[.6, 'tay-cham', 'tayR', -16], [.68, 'tay-cham', 'tayL', -16]] };
const tieng = (cx, c, t, nv, toc = 1) => { if (cx?.c?.am) for (const [d, id, cho, vol] of TIENG[c] || []) if (id !== 'xuong-rac') cx.c.am.push({ t: r4(t + d / toc), id, vol, tai: nv + '.' + cho, ts: {} }); };
const suKien = (cx, t, nv, gi) => cx.su({ t: r4(t), loai: 'cham', ai: nv, gi });
export const lenh = {
  nga(n, { x, o, t }, cx) { t = noiTiep(n, o, t);
    const nv = x[0], k = caoNguoi(cx, nv), kieu = o.kieu || 'truoc', N = neo(n, t, k), toc = o.nhanh ? 1 : 1; if (theLuc(n) !== 'dung') throw Error(`${nv} đang ở thế ${theLuc(n)}, không ngã được nữa`);
    const mat = (...L) => L.forEach(([d, ten, kk, dai]) => n.net.push({ t: r4(t + d), ten, k: kk, dai })), tho = (d, nhip, sau) => n.tho.push({ t: r4(t + d), nhip, sau });
    if (kieu === 'loang' || (kieu === 'vap' && o.giu)) return nguLucGiu(n, kieu, t, N, k, o, cx, nv);
    const c = { truoc: +(o.chong ?? 1) ? 'nga-truoc' : 'nga-sap', vap: +(o.chong ?? 1) ? 'nga-truoc' : 'nga-sap', sap: 'nga-sap', sau: 'nga-sau', ngua: 'truot', truot: 'truot', nghieng: 'nga-nghieng' }[kieu]; if (!c) throw Error('kiểu ngã lạ ' + kieu);
    buongDo(n, t, kieu === 'sau' || c === 'truot' ? [.9, .5, -.3] : [.9, .6, .8]); const e = themChuyen(n, c, t, k, { tu: N.dat, v: N.v, lat: o.ben === 'R' ? 1 : 0, toc }); tieng(cx, c, t, nv); mat([.06, 'ngac', .9, .18], [.53, 'dau', .7, .26], [1.3, 'so', .6, .6]); tho(.05, 2, .1); tho(.75, 30, .9); tho(3.2, 24, .7); suKien(cx, t + .48, nv, 'san'); return e;
  },
  dungday(n, { x, o, t }, cx) { t = noiTiep(n, o, t); const nv = x[0], k = caoNguoi(cx, nv), toi = o.toi || 'dung'; if (toi !== 'dung' && !THE[toi] && toi !== 'khuyu') throw Error('thế lạ ' + toi); return chuyenToi(n, toi, t, k, +(o.nhanh || 1), nv, cx); },
  bo(n, { x, o, t }, cx) { t = noiTiep(n, o, t);
    const nv = x[0], k = caoNguoi(cx, nv), kieu = o.kieu || 'goi', den = cx.dich(x[1]); if (!KIEU_BO[kieu]) throw Error('kiểu bò lạ ' + kieu); t = chuyenToi(n, kieu === 'truon' ? 'khuyu' : 'bo', t, k, +(o.vao || (kieu === 'nhanh' ? 1.35 : 1)), nv, cx);
    const tu = cuoiSan(n).ra, KH = keHoach(kieu, tu, den, k, { yaw: o.yaw, toc: o.toc }); n.san.push({ t: r4(t), c: 'bo', kieu, tu, den, ra: KH.ra, toi: kieu === 'truon' ? 'khuyu' : 'bo', dai: KH.dai, ...(o.yaw != null ? { yaw: o.yaw } : {}), ...(o.toc ? { nhip: o.toc } : {}), ...(cuoiSan(n).lat ? { lat: 1 } : {}) }); for (let u = .36; u < KH.dai - .1; u += KH.T / 2) cx.c.am.push({ t: r4(t + u), id: kieu === 'truon' ? 'vai' : 'tay-cham', vol: kieu === 'nhanh' ? -15 : kieu === 'truon' ? -20 : -20, tai: nv + '.nguc', ts: {} }); return t + KH.dai;
  },
  phan(n, { x, o, t }, cx) { const f = PHAN_UNG[o.kieu]; if (!f) throw Error(`phản ứng lạ ${o.kieu}. Đang có: ${Object.keys(PHAN_UNG).join(', ')}`); return f(n, { ...o, t, nv: x[0], tu: o.tu != null ? cx.dich(o.tu) : undefined, neo: () => neo(n, t, caoNguoi(cx, x[0])).dat }, cx); },
  thuc(n, { x, o, t }, cx) { const t1 = o.den ? cx.gio(o.den) : t + (o.dai || 3); if (!['troi', 'cham', 'khung', 'theodoi', 'dautre'].includes(o.kieu)) throw Error('kiểu thực thể lạ ' + o.kieu); (n.thuc ||= []).push({ t, t1, kieu: o.kieu, k: o.k ?? 1, ...(o.nhin ? { nhin: cx.dich(o.nhin) } : {}) }); return t1; },
};
// ——— lúc dựng ———
// nhóm các đoạn liền nhau từ lúc rời thế đứng tới lúc đứng lại
function nhomDoan(S) { const r = []; let g = null; for (const q of S || []) { if (!g) r.push(g = { ds: [], a: q.t, b: 1e9 }); g.ds.push(q); if (q.toi === 'dung') { g.b = q.t + q.dai; g = null; } } return r; }
const RA = .34;   // giây trộn về thế đứng thường
function chuanBi(dx) { chonTayChe(dx);
  const S = dx.T.san, B = dx.bo[TEN] = { nhom: nhomDoan(S), than: than(dx.X.v) }; if (!S?.length) return; const k = dx.X.k; for (const g of B.nhom) for (const q of g.ds) if (Math.abs((dx.X.san?.(q.ra[0], q.ra[1]) || 0) - caoSan(dx, g)) > .02) dx.loi.push(`${q.c} lúc ${q.t} s: bò hay lăn qua chỗ sàn đổi độ cao chưa làm được, đổi đích về cùng một mặt sàn`);
  for (const g of B.nhom) { const KH = {}; g.KH = KH; g.ds.forEach((q, i) => { if (q.c === 'bo') KH[i] = keHoach(q.kieu, q.tu, q.den, k, { yaw: q.yaw, toc: q.nhip }); }); }
  // gốc người đi theo thân, để hướng nhìn, bóng và người khác hỏi chỗ đứng đều đúng
  if (dx.G.san !== S) { const G0 = dx.G, G = dx.G = { ...G0, x: Float64Array.from(G0.x), z: Float64Array.from(G0.z), yaw: Float64Array.from(G0.yaw), san: S }, ha = Float64Array.from(G0.ha), F = dx.F = { L: [...dx.F.L], R: [...dx.F.R] };
    for (const g of B.nhom) for (let j = Math.ceil(g.a * 60); j < dx.n && j / 60 < g.b; j++) { const t = j / 60; let p = null; for (const [i, q] of g.ds.entries()) if (t >= q.t) { const u = cl((t - q.t) / q.dai), e = ss(0, 1, u); p = q.c === 'bo' ? g.KH[i].F((t - q.t) / g.KH[i].T) : [lerp(q.tu[0], q.ra[0], e), lerp(q.tu[1], q.ra[1], e), lerp(q.tu[2], q.ra[2], e)]; } if (!p) continue; const w = ss(g.a, g.a + .3, t); if (g.b - t < .3) { const q = g.ds[g.ds.length - 1].ra; p = q; } G.x[j] = lerp(G0.x[j], p[0], w); G.z[j] = lerp(G0.z[j], p[1], w); const y = p[2] * RAD; let d = y - G0.yaw[j]; d -= Math.round(d / (2 * PI)) * 2 * PI; G.yaw[j] = G0.yaw[j] + d * w; for (const s of ['L', 'R']) F[s][j] = { ...F[s][j], tru: 0 }; }
    for (const g of B.nhom) if (g.b < 1e8) { for (let j = Math.ceil((g.b - .32) * 60); j < dx.n && j < (g.b + .2) * 60; j++) ha[j] = Math.min(ha[j], .03); } G.ha = ha;
    // dời chỗ của riêng lớp này không phải cú cắt: tóc và vải không được đặt lại
    const cua = (dx.T.nhayCho || []).filter(q => S.some(x => x.toi === 'dung' && Math.abs(x.t + x.dai - .32 - q.t) < 1e-3)).map(q => q.t); dx.L = { ...dx.L, nhay: dx.L.nhay.filter(q => !cua.some(t => Math.abs(t - q.t) < 1e-6)) }; dx.catCho = dx.catCho.filter(j => !cua.some(t => Math.ceil(t * 60 - 1e-6) === j)); dx.chopThem = [...(dx.chopThem || [])]; dx.tinhNhin(); }
}
const nhomLuc = (dx, t) => { for (const g of dx.bo[TEN]?.nhom || []) if (t >= g.a && t < g.b + .04) return g; return null; };
// mức đang ở trên sàn, cho các phép đo chung: 0 đứng thường, 1 do lớp này dựng
export const mucSan = (dx, t) => { const g = nhomLuc(dx, t); return !g ? 0 : g.b > 1e8 ? 1 : 1 - ss(g.b - RA, g.b + .04, t); };
// lấy thế đứng lúc bắt đầu làm khóa đầu, kèm đà, nên vào ngã không khựng
// Mặt sàn của cả đoạn: sàn có thềm, có bậc thì lấy độ cao ở chỗ người đáp xuống. Kênh và bộ giải viết theo sàn 0, cộng độ cao này vào sau cùng
const caoSan = (dx, g) => g.caoSan ??= dx.X.san?.(g.ds[0].ra[0], g.ds[0].ra[1]) || 0;
const nangThe = (T, y) => { if (y) { T.hong.y += y; for (const b of ['L', 'R']) for (const k of ['ct', 'kh', 'mc', 'go']) T[b][k].y += y; } return T; };
function chup(dx, t, g) { dx.boQuaSan = 1; try { const s = dx.lucGoc(t), T = layThe(s.J, dx.X); T.P = s.P; return nangThe(T, -caoSan(dx, g)); } finally { dx.boQuaSan = 0; } }
const raKhoa = (T, dx, khung, xoan) => { const k = dx.X.k, Y = khung[2], iqc = T.Qc.clone().invert(), o = { h: T.hong.toArray(), p: tachHong(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -Y * RAD).multiply(T.Qh), xoan), s: tachE(T.Qh.clone().invert().multiply(T.Qc)), d: tachE(iqc.clone().multiply(T.Qd)), nh: [0] }; o.p[1] += Y; if (xoan) { while (o.p[1] - Y > 180 - xoan * 0 && o.p[1] > Y + 180) o.p[1] -= 360; while (o.p[1] < Y - 180) o.p[1] += 360; }
  for (const s of ['L', 'R']) { const B = T[s], d = s === 'L' ? 1 : -1, vai = V(d * (dx.X.v.vx - Math.max(0, B.vn) * .25), .238 + B.vn, 0).multiplyScalar(k).applyQuaternion(T.Qc), nguc = V(0, .215 * k, 0).applyQuaternion(T.Qh.clone().slerp(T.Qc, .5)).add(T.hong); vai.add(nguc); const e = B.kh.clone().sub(vai.clone().lerp(B.ct, .5)).normalize(), Z = V(0, 0, 1).applyQuaternion(B.Qf), fy = Math.atan2(Z.x, Z.z) / RAD, fp = Math.asin(cl(-Z.y, -1, 1)) / RAD, mui = V(0, -.085 * k, (.006 + .115) * k).applyQuaternion(B.Qf).add(B.mc), hg = V(d * .088 * (dx.X.v.hong[0] / .15), -.02, 0).multiplyScalar(k).applyQuaternion(T.Qh).add(T.hong);
    Object.assign(o, { ['a' + s]: B.ct.toArray(), ['e' + s]: e.toArray(), ['t' + s]: B.ct.clone().sub(vai).applyQuaternion(iqc).divideScalar(k).toArray(), ['eb' + s]: e.clone().applyQuaternion(iqc).toArray(), ['m' + s]: [0], ['op' + s]: [0], ['gy' + s]: [Y], ['E' + s]: B.kh.toArray(), ['r' + s]: [0], ['vn' + s]: [B.vn], ['T' + s]: mui.toArray(), ['fy' + s]: [fy], ['fp' + s]: [fp], ['n' + s]: B.go.clone().sub(hg.lerp(B.mc, .5)).normalize().toArray(), ['K' + s]: B.go.toArray(), ['g' + s]: [Y], ['q' + s]: [0] }); (o.Qt ||= {})[s] = iqc.clone().multiply(B.Qt); } return o; };
const gan360 = (a, b) => a - Math.round((a - b) / 360) * 360;
// Mỗi mức hỏi (tra.muc) một bảng riêng. Nung ở mức nào thì hỏi người khác ở mức thấp hơn một bậc, nên không vòng lặp, không tùy ai hỏi trước,
// và khóa đầu đúng bằng tư thế đứng mà chính mức đó đang thấy (ngoái nhìn người khác rồi ngã vẫn liền)
function nung(dx, g) { const kho = g.bang ||= new Map(), m = dx.tra.muc; return kho.get(m) || kho.set(m, nungLan(dx, g)).get(m); }
function nungLan(dx, g) {
  const D = new Dai(), B = dx.bo[TEN].than, k = dx.X.k, q0 = g.ds[0], C0 = CHUYEN[q0.c], xoan = C0?.xoan ? C0.xoan * (q0.lat ? -1 : 1) : 0, khung0 = xoan ? q0.ra : q0.tu, a = g.a, T1 = raKhoa(chup(dx, a, g), dx, khung0, xoan), T0 = raKhoa(chup(dx, Math.max(0, a - .03), g), dx, khung0, xoan), them = (t, o, va) => { for (const c in o) if (o[c][0] === 'giu') o[c] = D.cuoi(c); for (const c of ['p', 'gyL', 'gyR', 'fyL', 'fyR', 'gL', 'gR']) if (o[c]) { const v = D.cuoi(c), i = c === 'p' ? 1 : 0; if (v) { o[c] = [...o[c]]; o[c][i] = gan360(o[c][i], v[i]); } } D.them(t, o, va); };
  D.tay0 = { L: T1.Qt.L, R: T1.Qt.R }; delete T1.Qt; delete T0.Qt; D.them(a, T1); for (const c in T1) if (KENH[c][1] !== 'h') D.doc(c, T1[c].map((v, i) => a > .03 && !['m', 'op', 'q', 'r'].includes(c[0]) ? (v - T0[c][i]) / .03 : 0));
  g.ds.forEach((q, i) => { if (q.c === 'bo') { for (const c in D.K) { const v = D.cuoi(c); D.them(q.t, { [c]: v }); } vietBo({ them, cuoi: c => D.cuoi(c) }, g.KH[i], q.t, k, B, dx.sd + i); return; } const C = CHUYEN[q.c], khung = C.xoan ? q.ra : q.tu;
    if (i) for (const c in D.K) D.them(q.t, { [c]: D.cuoi(c) });   // giữ yên tới lúc bắt đầu
    C.viet((t, o, va) => { let m = moRong(o); if (q.lat) m = latKhoa(m); them(q.t + t / q.toc, raThe(m, khung, k), va); }, B, { v: q.v, lat: q.lat, tiep: g.ds[i + 1]?.c === 'quy-dung' && g.ds[i + 1].t - q.t - q.dai < .05 }); });
  // nằm hay quỳ yên một lúc thì mới lấy lại được tầm nhìn: đầu theo mắt dần
  g.ds.forEach((q, i) => { const e = q.t + q.dai, sau = g.ds[i + 1]?.t ?? 1e9; if (q.c !== 'bo' && q.toi !== 'dung' && sau - e > .8) D.them(e + .6, { nh: [q.toi === 'sap' ? .45 : .75] }); });
  const cuoi = Math.max(...Object.values(D.K).map(L => L[L.length - 1].t)); D.nung(a, Math.max(cuoi, g.b > 1e8 ? cuoi : g.b) + .2); D.het = cuoi; return D;
}
// hướng nhìn khi ở trên sàn: đổi đích mượt, trong tầm cổ
// Đích ở sát sau lưng: ngoái bên trái hay bên phải đều được, nhưng phải GIỮ một bên. Bảng 30 Hz cho cả đoạn: chỉ đổi bên khi đích đã sang hẳn bên kia 25°, và đổi dần trong chừng nửa giây
function benNgoai(dx, g, q) {
  const kho = g.ngoai ||= new Map(), kh = dx.tra.muc + '|' + (dx.T.nhin || []).indexOf(q); let A = kho.get(kh); if (A) return A; const D = nung(dx, g), t1 = Math.min(g.b, dx.dai) + .1, n = Math.ceil((t1 - g.a) * 30) + 2, S = []; let ben = 0; const c = {};
  for (let j = 0; j < n; j++) { const t = g.a + j / 30, p = Array.isArray(q.dich) ? q.dich : dx.tra(q.dich, t)?.p; if (p) { D.tai(t, c); const u = c.p[0] * RAD, y = c.p[1] * RAD, r = .5 * dx.X.k * Math.sin(u), v = [p[0] - c.h[0] - r * Math.sin(y), p[2] - c.h[2] - r * Math.cos(y)], l = gocVe(Math.atan2(v[0], v[1]) / RAD - c.p[1] - (c.p[3] || 0) * Math.cos(u)); if (!ben) ben = l < 0 ? -1 : 1; else if (l * ben < 0 && Math.abs(l) < 155) ben = -ben; } S.push(ben || 1); }
  A = S.map((_, j) => { let x = 0, w = 0; for (let i = -8; i <= 8; i++) { const h = 1 - Math.abs(i) / 9; x += h * S[cl(j + i, 0, n - 1)]; w += h; } return x / w; }); A.a = g.a; kho.set(kh, A); return A;
}
function nhinSan(dx, t, J, T, w, k, huong, nh) { if (w < .01) return null; const Q = T.Qc.clone().invert(), mat = V(0, .28 * k, .06 * k).applyQuaternion(T.Qc).add(J.co); let g = null; for (const q of dx.T.nhin || []) { if (t < q.t) break; const p = q.dich == null ? null : Array.isArray(q.dich) ? q.dich : dx.tra(q.dich, t)?.p; const u = ss(0, .5 / (q.nhanh || 1), t - q.t - .08); let m = null; if (p && (q.dau ?? 1) > 0) { // xoay đầu theo một trục duy nhất từ thế cổ thẳng tới hướng nhìn rồi cắt ở tầm cổ: thân nằm ngang mà tách riêng cúi và ngoảnh thì góc ngoảnh vô nghĩa
      const d0 = V(p[0], p[1] - caoSan(dx, nh), p[2]).sub(mat), ngang = Math.hypot(d0.x, d0.z), lech = (g => g - Math.round(g / 360) * 360)(Math.atan2(d0.x, d0.z) / RAD - huong), xa = Math.abs(lech), giuBen = ss(105, 145, xa), kep = 88 * Math.tanh(xa / 88) * (giuBen > 0 ? lerp(Math.sign(lech), (B => { const x = cl((t - B.a) * 30, 0, B.length - 1.001), i = Math.floor(x); return lerp(B[i], B[i + 1], x - i); })(benNgoai(dx, nh, q)), giuBen) : Math.sign(lech)), y = (huong + kep) * RAD /* nhìn ra sau thì chỉ ngoái tới ngang vai, không lật qua đỉnh đầu */, z = V(Math.sin(y) * ngang, d0.y, Math.cos(y) * ngang).normalize(), x = V(0, 1, 0).cross(z); if (x.lengthSq() < 1e-4) x.set(1, 0, 0); x.normalize(); const R = Q.clone().multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, V().crossVectors(z, x), z))); if (R.w < 0) R.set(-R.x, -R.y, -R.z, -R.w); const a = 2 * Math.acos(cl(R.w, -1, 1)) / RAD; const h = Math.hypot(R.x, R.y, R.z) || 1, tran = 1 / Math.hypot(R.x / h / 52, R.y / h / 74, R.z / h / 34) /* cổ ngoảnh được xa hơn ngửa */; { const con = Math.min(1, tran / a) * (1 - ss(118, 172, a)); /* gần nửa vòng thì trục xoay đổi dấu: bỏ dần, đầu xuôi theo thân */ if (con < 1) R.slerp(new THREE.Quaternion(), 1 - con); } const e = tachE(R); m = [cl(e[0], -52, 48), cl(e[1], -74, 74), 1, cl(e[2], -25, 25)]; } const c = m || [g?.[0] || 0, g?.[1] || 0, 0, g?.[3] || 0]; g = g ? g.map((v, i) => lerp(v, c[i], u)) : [c[0], c[1], c[2] * u, c[3]]; } return g; }
function truoc(dx, c) { if (dx.boQuaSan) return; const g = nhomLuc(dx, c.t); if (g) { nung(dx, g); return; } phanTruoc(dx, c); giatHuong(dx, c); }
function sau(dx, s, t) {
  if (dx.boQuaSan) return; const g = nhomLuc(dx, t); if (!g) return apDau(dx, s, t); const D = nung(dx, g), J = s.J, X = dx.X, k = X.k, w = mucSan(dx, t), P = s.P, A = w < 1 ? layThe(J, X) : null, c = D.tai(t, (g.kq ||= [])[dx.tang ?? 0] ||= {}); /* mỗi tầng hỏi lồng nhau một ô riêng: người kia có thể hỏi lại người này ở giờ khác khi đang giải dở */ const th = dx.thoLuc(t), vaoTho = ss(0, .35, t - g.a) /* thế lúc bắt đầu đã có sẵn nhịp thở, cộng ngay lần nữa thì ngực giật */, tho = vaoTho * (th.v - .45) * th.sau * (.07 + .07 * ss(.5, .9, th.sau)), W = c.nh[0];
  for (const b of ['L', 'R']) { P['f' + b] = [...P['f' + b]]; P['k' + b] = c['op' + b][0] > .4 ? 'mo' : 'long'; }
  for (const q of dx.T.tay || []) if (typeof q.dich === 'string' && q.dich.startsWith('chung.')) { const m = ss(0, .6, cl((t - q.t0) / (q.vao ?? .42))) * (1 - ss(.4, 1, cl((t - q.t1) / (q.ra ?? .38)))); if (m > 0) c['op' + q.ben][0] *= 1 - m; }   // bàn tay được người khác nắm kéo thì thôi chống sàn: vai không bị níu về chỗ chống cũ
  c.d[0] += tho * 30;   // đầu nhấp nhô theo nhịp thở dồn
  // run khi sợ: cả người, nhỏ
  let run = s.run || 0; if (run) { const q = (f, i) => nhieu(t * f, i + dx.sd) * run; c.d[1] += q(14, 1) * .9; c.d[0] += q(13, 2) * .8; c.s[2] += q(11, 3) * .5; c.p[0] += q(10, 4) * .3; }
  const T0 = giaiKenh(c, J, X, P, { tho, vs: vaoTho * (th.v - .45) * th.sau * .022 }), gz = nhinSan(dx, t, J, T0, W, k, c.p[1] + (c.p[3] || 0) * Math.cos(c.p[0] * RAD), g); if (gz && gz[2] > .01) { const m = W * gz[2]; c.d[0] = lerp(c.d[0], gz[0], m); c.d[1] = lerp(c.d[1], gz[1], m); c.d[2] = lerp(c.d[2], gz[3], m); }
  const than = { sr: c.s.map(v => v * RAD), hr: [0, 0, 0], hd: c.d.map(v => v * RAD) }; if (!dx.ma_) { kepThan(than); } T0.Qc.copy(T0.Qh).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(T0.S[0] * RAD, T0.S[1] * RAD, T0.S[2] * RAD, 'YXZ'))); T0.Qd.copy(T0.Qc).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...than.hd, 'YXZ')));
  // bàn tay đang ở hướng nào lúc mất thăng bằng thì rời dần khỏi hướng đó, không lật ngay
  const u0 = ss(0, .30, t - g.a); if (u0 < 1) for (const b of ['L', 'R']) if (!X.nam[b]) T0[b].Qt = T0.Qc.clone().multiply(D.tay0[b]).slerp(T0[b].Qt, u0);
  nangThe(T0, caoSan(dx, g)); dungJ(J, X, A ? tronThe(A, T0, w) : T0, P); if (w > .5) { s.bam = { L: s.bam.L?.w === 1 && X.nam.L ? s.bam.L : null, R: s.bam.R?.w === 1 && X.nam.R ? s.bam.R : null }; s.goc = [dx.lay(dx.G.x, t), s.goc[1], dx.lay(dx.G.z, t)]; }
  // mắt bù phần đầu chưa quay tới
  let p = null, d = null; for (const q of dx.T.nhin || []) if (t >= q.t) d = q; if (d?.dich != null) p = Array.isArray(d.dich) ? d.dich : dx.tra(d.dich, t)?.p; if (p) { const v = V(...p).sub(X.mat()).applyQuaternion(J.Qd.clone().invert()).normalize(); s.nhin = [cl(Math.atan2(v.x, Math.max(.05, v.z)) / .62, -1, 1), cl(Math.asin(cl(v.y, -1, 1)) / .5, -1, 1)]; } else s.nhin = s.nhin.map(v => v * (1 - w));
  s.san = w; s.kenh = c; s.caoSan = caoSan(dx, g);
}
// tay vung quá tầm với: bộ xương cắt cứng ở độ dài tay, khuỷu đang cong bỗng khựng thẳng. Hãm dần trước khi tới tầm
const hamTay = P => { const LT = DO.canhTay + DO.cangTay, e0 = .975 * LT, em = .010 * LT; for (const b of ['L', 'R']) { const a = P['a' + b], l = Math.hypot(...a), x = (e0 - l) / em; if (x > 12) continue; const h = (e0 - em * (x < -30 ? 0 : Math.log1p(Math.exp(x)))) / l; P['a' + b] = a.map(v => v * h); } };
// xương chậu vặn thêm theo nhịp bước ngay lúc đang rẽ gấp thì khớp hông quá tầm: bớt phần vặn đó, ngực xoay bù nên vai và hướng nhìn giữ nguyên
const hamHong = P => { const LIM = 42 * RAD, em = 1.5 * RAD; let bu = 0; for (const b of ['L', 'R']) { const f = P['f' + b]?.[3]; if (f == null) continue; const d = gocVe((P.hr[1] - f) / RAD) * RAD, x = (Math.abs(d) - LIM) / em; if (x < -8 || Math.abs(d) > 1.6) continue; const v = -Math.sign(d) * em * (x > 30 ? x : Math.log1p(Math.exp(x))); if (Math.abs(v) > Math.abs(bu)) bu = v; } if (bu) { P.hr[1] += bu; P.sr[1] -= bu; } };
const giai = (dx, c) => { if (!dx.ma_) { hamTay(c.P); hamHong(c.P); } if (!dx.boQuaSan && !nhomLuc(dx, c.t)) { giatHa(dx, c); tiepXuc(dx, c); } };
export default { ten: TEN, lenh, chuanBi, truoc, giai, sau };
