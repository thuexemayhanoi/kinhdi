// GIẢI TƯ THẾ CHẠM SÀN: từ bộ kênh (kenh.js) ra khung xương J. Chiều dài xương luôn đúng; gối, khuỷu đang chống thì hông, vai phải nhường theo.
import { THREE, V, cl, lerp, ss } from '../../../hinh/nen.js';
import { DO } from '../../../hinh/nguoi/xuong.js';
import { khopPhu, thuCoTay } from '../../../hinh/nguoi/khop.js';
// khớp giữa không được thấp hơn sàn: giữ độ dài xương, đẩy khớp ra xa theo phương ngang
const khongLun = (G, goc, l, cao, ra) => { const sau = cao - G.y, dy = goc.y - cao; if (sau <= 0 || dy <= 0 || dy >= l) return G; const u = Math.min(.05, sau * 8), x = G.x - goc.x + ra.x * u, z = G.z - goc.z + ra.z * u, m = Math.sqrt(l * l - dy * dy) / (Math.hypot(x, z) || 1); return G.set(goc.x + x * m, cao, goc.z + z * m); };
const RAD = Math.PI / 180, Q = () => new THREE.Quaternion(), E = new THREE.Euler(), TREN = V(0, 1, 0), q = Q(), M4 = new THREE.Matrix4(), M3 = new THREE.Matrix3();
const eu = (x, y, z, r = Q()) => r.setFromEuler(E.set(x * RAD, y * RAD, z * RAD, 'YXZ')), v3 = a => V(a[0], a[1], a[2]);
// hướng hông: nghiêng tới `p[0]` về phía `p[1]`, lắc `p[2]`, xoay quanh trục thân `p[3]`
export const qHong = p => eu(p[0], p[1], p[2]).multiply(q.setFromAxisAngle(TREN, (p[3] || 0) * RAD));
export const tachHong = (Qh, xoan) => { const r = Q().copy(Qh).multiply(q.setFromAxisAngle(TREN, -xoan * RAD)); E.setFromQuaternion(r, 'YXZ'); return [E.x / RAD, E.y / RAD, E.z / RAD, xoan]; };
const tachE = R => { E.setFromQuaternion(R, 'YXZ'); return [E.x / RAD, E.y / RAD, E.z / RAD]; };
// bàn tay áp sàn: ngón chỉ hướng gy (độ), chúc hay ngửa `ng` độ
const tayOp = (s, gy, ng = 0) => { const Z = V(Math.sin(gy * RAD), 0, Math.cos(gy * RAD)), X = V(0, s === 'R' ? -1 : 1, 0), Y = V().crossVectors(Z, X); return Q().setFromRotationMatrix(M4.makeBasis(X, Y, Z)).premultiply(q.setFromAxisAngle(V().crossVectors(TREN, Z), ng * RAD)); };
// hình dung thân: mọi thứ cần để dựng lại J
export function layThe(J, X) { const T = { hong: J.hong.clone(), Qh: J.Qh.clone(), Qc: J.Qc.clone(), Qd: J.Qd.clone() }, iq = Q().copy(J.Qc).invert(); for (const s of ['L', 'R']) T[s] = { ct: J['co_tay' + s].clone(), kh: J['khuyu' + s].clone(), Qt: J.Qtay[s].clone(), vn: J['vai' + s].clone().sub(J.nguc).applyQuaternion(iq).y / X.k - .238, mc: J['mc2' + s].clone(), go: J['goi' + s].clone(), Qf: J['Qf' + s].clone(), gm: J.gapMui?.[s] || 0, ng: 0 }; return T; }
export const tronThe = (A, B, w) => { const T = { hong: V().lerpVectors(A.hong, B.hong, w), Qh: A.Qh.clone().slerp(B.Qh, w), Qc: A.Qc.clone().slerp(B.Qc, w), Qd: A.Qd.clone().slerp(B.Qd, w) }; for (const s of ['L', 'R']) { const a = A[s], b = B[s]; T[s] = { ct: V().lerpVectors(a.ct, b.ct, w), kh: V().lerpVectors(a.kh, b.kh, w), Qt: a.Qt.clone().slerp(b.Qt, w), vn: lerp(a.vn, b.vn, w), mc: V().lerpVectors(a.mc, b.mc, w), go: V().lerpVectors(a.go, b.go, w), Qf: a.Qf.clone().slerp(b.Qf, w), gm: lerp(a.gm, b.gm, w) }; } return T; };
const khungThan = (J, X, T) => { const k = X.k, v = X.v; J.hong.copy(T.hong); J.Qh.copy(T.Qh); J.Qc.copy(T.Qc); J.Qm.copy(T.Qh).slerp(T.Qc, .5); J.Qa.copy(T.Qc); J.nguc.set(0, DO.hongNguc * k, 0).applyQuaternion(J.Qm).add(J.hong); J.co.set(0, DO.nguCo * k, 0).applyQuaternion(J.Qc).add(J.nguc); for (const s of ['L', 'R']) { const d = s === 'L' ? 1 : -1, n = T[s].vn; J['vai' + s].set(d * (v.vx - Math.max(0, n) * .25), .238 + n, 0).multiplyScalar(k).applyQuaternion(J.Qc).add(J.nguc); J['hg' + s].set(d * .088 * (v.hong[0] / .15), -.02, 0).multiplyScalar(k).applyQuaternion(J.Qh).add(J.hong); } };
// dựng J từ hình dung thân
export function dungJ(J, X, T, P) {
  const k = X.k; khungThan(J, X, T); J.Qd.copy(T.Qd); J.dau.set(0, (X.nu ? .008 : .014) * k, .010 * k).applyQuaternion(q.copy(J.Qc).slerp(J.Qd, .5)).add(J.co);
  for (const s of ['L', 'R']) { const B = T[s]; J['cuc' + s].copy(B.kh).sub(V().copy(J['vai' + s]).lerp(B.ct, .5)); X.ik(J['vai' + s], B.ct, DO.canhTay * k, DO.cangTay * k, J['cuc' + s], J['khuyu' + s], J['co_tay' + s]); J['dich' + s].copy(B.ct); J.Qtay[s].copy(B.Qt); J.nghieng[s] = 0; J['hutTay' + s] = 0; J['cham' + s] = null;
    J['cg' + s].copy(B.go).sub(V().copy(J['hg' + s]).lerp(B.mc, .5)); X.ik(J['hg' + s], B.mc, DO.dui * k, DO.cang * k, J['cg' + s], J['goi' + s], J['mc2' + s]); J['Qf' + s].copy(B.Qf); J['mat_ca' + s].copy(J['mc2' + s]); J['hut' + s] = J['mc2' + s].distanceTo(B.mc); J['ban' + s].set(0, -DO.matCa * k, .006 * k).applyQuaternion(B.Qf).add(J['mc2' + s]); J['mui' + s].set(0, 0, DO.muiChan * k).applyQuaternion(B.Qf).add(J['ban' + s]); const f = P['f' + s]; f[4] = Math.asin(cl(-V(0, 0, 1).applyQuaternion(B.Qf).y, -1, 1)); }
  khopPhu(J, X, P); for (const s of ['L', 'R']) { J.gapMui[s] = T[s].gm; J.daMui[s].set(0, Math.sin(T[s].gm), Math.cos(T[s].gm)).multiplyScalar(.066 * k).applyQuaternion(J['Qf' + s]).add(J['mui' + s]); }
  return J;
}
// cực tiểu |(x − x0)·tl|² + Σ W·e(x)²: Gauss–Newton có lùi bước, giá luôn giảm nên lời giải trôi liên tục theo thời gian. f(x) đặt thẳng trạng thái và trả sai số e
function giamNho(x0, tl, f, W, bien, h) {
  const n = x0.length, x = [...x0], kep = i => { x[i] = cl(x[i], bien[i][0], bien[i][1]); }, tinh = () => { const e = f(x); let g = 0; for (let i = 0; i < n; i++) g += ((x[i] - x0[i]) * tl[i]) ** 2; for (let j = 0; j < e.length; j++) g += W[j] * e[j] * e[j]; return [e, g]; }; let [e0, gia] = tinh();
  for (let lan = 0; lan < 30 && gia > 1e-10; lan++) { const cu = [...x], G = x.map((_, i) => { x[i] += h[i]; const e = f(x); x[i] = cu[i]; return e.map((v, j) => (v - e0[j]) / h[i]); }), A = Array.from({ length: n }, (_, i) => Array.from({ length: n + 1 }, (_, j) => j === n ? -(x[i] - x0[i]) * tl[i] * tl[i] - W.reduce((a, w, q) => a + w * G[i][q] * e0[q], 0) : (i === j ? tl[i] * tl[i] : 0) + W.reduce((a, w, q) => a + w * G[i][q] * G[j][q], 0)));
    for (let i = 0; i < n; i++) { let m = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r; [A[i], A[m]] = [A[m], A[i]]; for (let r = 0; r < n; r++) if (r !== i) { const q = A[r][i] / A[i][i]; for (let j = i; j <= n; j++) A[r][j] -= q * A[i][j]; } }
    let m = 1, ok = 0; for (let b = 0; b < 10; b++, m *= .5) { for (let i = 0; i < n; i++) { x[i] = cu[i] + m * A[i][n] / A[i][i]; kep(i); } const [e1, g1] = tinh(); if (g1 < gia) { ok = gia - g1 > 1e-9 ? 1 : 2; e0 = e1; gia = g1; break; } } if (!ok) for (let i = 0; i < n; i++) x[i] = cu[i]; if (ok !== 1) break; }
  f(x);
}
// bộ kênh → hình dung thân. `tho` = độ nâng ngực khi thở (rad)
export function giaiKenh(c, J, X, P, o = {}) { let T = giai1(c, J, X, P, o, 0, 0), a = 0; for (let i = 0; i < 2; i++) { const e = T.gapQua; if (e < .15) break; a += e; T = giai1(c, J, X, P, o, a); } return T; }
// `ngua` độ: gối co quá tầm hông thì xương chậu ngửa ra, lưng cong bù lại nên vai gần như giữ chỗ
function giai1(c, J, X, P, o, ngua) {
  const k = X.k, T = { hong: v3(c.h), Qh: qHong([c.p[0] - ngua, c.p[1], c.p[2], c.p[3]]), Qc: Q(), Qd: Q(), L: { vn: c.vnL[0] + (o.vs || 0) }, R: { vn: c.vnR[0] + (o.vs || 0) } }, S = [...c.s]; S[0] = Math.max(S[0], Math.min(62, S[0] + ngua)) - (o.tho || 0) / RAD; const ben = ['L', 'R'];
  // hông nhường theo gối đang chống. Bình phương tối thiểu có trọng số: mức chống 1 là khớp hẳn, nhả dần thì hông về dần chỗ đã định, không bật
  // Xương chậu còn được nghiêng bên này bên kia: hai gối cùng chống mà chậu cứng thì hông phải xô ngang cả tấc mới khớp độ dài hai đùi
  let lac = 0, xoay = 0; const Q0 = T.Qh.clone(), TIEN = V(Math.sin(c.p[1] * RAD), 0, Math.cos(c.p[1] * RAD)); /* nghiêng quanh hướng đi, xoay quanh trục đứng: đúng cả khi thân nằm ngang */ const nang = w => w / (1.0003 - w), dat = () => { T.Qh.copy(Q0); if (lac) T.Qh.premultiply(q.setFromAxisAngle(TIEN, lac * RAD)); if (xoay) T.Qh.premultiply(q.setFromAxisAngle(TREN, xoay * RAD)); T.Qc.copy(T.Qh).multiply(eu(S[0], S[1], S[2])); khungThan(J, X, T); }; dat();
  { const h0 = T.hong.clone(), W = ben.map(s => nang(c['q' + s][0] * ss(.040, .0, c['K' + s][1] / k - .055))); if (W[0] + W[1] > 1e-3) giamNho([0, 0, 0, 0, 0], [1, 1, 1, .0012, .0012], x => { T.hong.set(h0.x + x[0], h0.y + x[1], h0.z + x[2]); lac = x[3]; xoay = x[4]; dat(); return ben.map(s => J['hg' + s].distanceTo(v3(c['K' + s])) - DO.dui * k); }, W, [[-9, 9], [-9, 9], [-9, 9], [-14, 14], [-12, 12]], [.002, .002, .002, .5, .5]); }
  // vai nhường theo khuỷu đang chống hoặc bàn tay chống mà với không tới: gập, ưỡn và nghiêng ngực, cùng kiểu trọng số
  const tamTay = (DO.canhTay + DO.cangTay) * k * .965, mem0 = v => v > .12 ? v : .007 * Math.log1p(Math.exp(v / .007)); /* ngưỡng tròn, không gãy góc */ if (c.rL[0] + c.rR[0] + c.opL[0] + c.opR[0] > .01) { const W = ben.map(s => Math.max(nang(c['r' + s][0] * ss(.040, .0, c['E' + s][1] / k - .045)), .1 * nang((1 - c['m' + s][0]) * c['op' + s][0] * ss(.14, .0, c['a' + s][1] / k - .030)))), rr = ben.map(s => c['r' + s][0]);
    if (W[0] + W[1] > 1e-3) giamNho([...S], [.004, .004, .004], x => { S[0] = x[0]; S[1] = x[1]; S[2] = x[2]; dat(); return ben.map((s, j) => rr[j] * (J['vai' + s].distanceTo(v3(c['E' + s])) - DO.canhTay * k) + (1 - rr[j]) * mem0(J['vai' + s].distanceTo(v3(c['a' + s])) - tamTay)); }, W, [[-28, 64], [-38, 38], [-30, 30]], [.2, .2, .2]); }
  const D0 = eu(c.d[0], c.d[1], c.d[2]); T.Qd.copy(T.Qc).multiply(D0); J.Qd.copy(T.Qd); J.dau.copy(J.co);
  for (const s of ben) { const B = T[s], d = s === 'L' ? 1 : -1, vai = J['vai' + s], hg = J['hg' + s];
    // tay
    const m = c['m' + s][0], dich = v3(c['a' + s]).lerp(v3(c['t' + s]).multiplyScalar(k).applyQuaternion(T.Qc).add(vai), m), cuc = v3(c['e' + s]).lerp(v3(c['eb' + s]).applyQuaternion(T.Qc), m); J['cuc' + s].copy(cuc); 
    // đặt tay tới điểm A; khuỷu đang chống thì ghim khuỷu, cẳng tay quay quanh nó
    const r = c['r' + s][0], datTay = A => { X.ik(vai, A, DO.canhTay * k, DO.cangTay * k, cuc, J['khuyu' + s], J['co_tay' + s]); if (r > .001) { const u = V().copy(J['khuyu' + s]).lerp(v3(c['E' + s]), r).sub(vai).setLength(DO.canhTay * k).add(vai); khongLun(u, vai, DO.canhTay * k, (.043 - .03 * r * ss(.040, .0, c['E' + s][1] / k - .045)) * k, V(d, 0, 0).applyQuaternion(T.Qc)); J['co_tay' + s].sub(u).setLength(DO.cangTay * k).add(u); J['khuyu' + s].copy(u); } }; datTay(dich);
    const op = c['op' + s][0], huong = () => { const A = X.huongTay(s, P, 'xuoi').clone(); return op > .001 && !X.nam[s] ? X.tronTay(s, A, tayOp(s, c['gy' + s][0], Math.min(32, Math.max(0, c['a' + s][1] / k - .03) * 420)), ss(0, 1, op)).clone() : A; }, Qt = huong(); const gioiHan = () => { const f = V().copy(J['co_tay' + s]).sub(J['khuyu' + s]).normalize(), z = V(0, 0, 1).applyQuaternion(Qt), g = z.angleTo(f) / RAD, TR = 74; if (g > TR - 6) { const g2 = TR - 6 * Math.exp(-(g - TR + 6) / 6), n = V().crossVectors(z, f); if (n.lengthSq() > 1e-8) Qt.premultiply(q.setFromAxisAngle(n.normalize(), (g - g2) * RAD)); } };
    if (!X.nam[s]) for (let i = 0; i < 4; i++) { gioiHan();
      // cổ tay hết tầm ngửa thì gót bàn tay nhấc lên, các ngón vẫn nằm trên sàn
      const chuc = op * (1 - ss(.1, .7, r)) * ss(.05, .0, c['a' + s][1] / k - .03) * .135 * k * Math.max(0, -V(0, 0, 1).applyQuaternion(Qt).y); if (i === 3) break; datTay(V(dich.x, dich.y + chuc * (1 - m), dich.z)); Qt.copy(huong()); }
    B.ct = J['co_tay' + s].clone(); B.kh = J['khuyu' + s].clone(); B.Qt = Qt;
    // chân theo mũi
    const fp = c['fp' + s][0], Qf = eu(fp, c['fy' + s][0], 0), ban = V(0, 0, -DO.muiChan * k).applyQuaternion(Qf).add(v3(c['T' + s])), mc = V(0, DO.matCa * k, -.006 * k).applyQuaternion(Qf).add(ban), g = V(), mc2 = V(); { const d = V().copy(mc).sub(hg), l = d.length(), m = .298 * k; if (l < m && l > 1e-4) mc.addScaledVector(d.divideScalar(l), (m - l) * ss(.0, .02, c['T' + s][1] / k)); } X.ik(hg, mc, DO.dui * k, DO.cang * k, v3(c['n' + s]), g, mc2);
    const w = c['q' + s][0]; if (w > .001) { const go = khongLun(v3(c['K' + s]).sub(hg).setLength(DO.dui * k).add(hg), hg, DO.dui * k, (.053 - .03 * ss(.040, .0, c['K' + s][1] / k - .055)) * k, V(d, 0, 0).applyQuaternion(T.Qh)), y = c['g' + s][0] * RAD, chuc = .01, A1 = V(-Math.sin(y) * Math.cos(chuc), chuc, -Math.cos(y) * Math.cos(chuc)).multiplyScalar(DO.cang * k).add(go), yc = .062 + .076 * ss(122, 96, fp); A1.y = yc * k; A1.sub(go).setLength(DO.cang * k).add(go); const ge = V().lerpVectors(g, go, w).sub(hg).setLength(DO.dui * k).add(hg), A = V().lerpVectors(mc2, A1, w).sub(ge).setLength(DO.cang * k).add(ge); const a = hg.clone().sub(ge).normalize(), b = A.clone().sub(ge).normalize(), ga = a.angleTo(b), it = 41 * RAD; if (ga < it) { const n = V().crossVectors(a, b); if (n.lengthSq() > 1e-8) A.sub(ge).applyAxisAngle(n.normalize(), it - ga).add(ge); } g.copy(ge); mc2.copy(A); Qf.slerp(eu(fp, c['g' + s][0], 0), w); }
    const san = .046 * k * ss(0, .02, c['T' + s][1]); if (mc2.y < san) { mc2.y = san; mc2.sub(g).setLength(DO.cang * k).add(g); }
    // mũi chân không cắm xuống sàn khi chân đang chống bằng gối hoặc đang co
    for (let i = 0; i < 3; i++) { const Z = V(0, 0, 1).applyQuaternion(Qf), y = mc2.y + V(0, -DO.matCa * k, (.006 + DO.muiChan) * k).applyQuaternion(Qf).y, th = Math.min(.012 * k, c['T' + s][1]) - y; if (th <= 0) break; const up = V(0, 1, 0).applyQuaternion(Qf).y; Qf.multiply(q.setFromAxisAngle(V(1, 0, 0), cl(-up * 4, -1, 1) * Math.min(.5, th / (.13 * k * Math.max(.35, Math.hypot(Z.x, Z.z)))))); }
    // mắt cá không gập quá tầm: bàn chân đi theo cẳng chân
    { const u = V().copy(g).sub(mc2).applyQuaternion(Q().copy(Qf).invert()), a = Math.atan2(u.z, u.y) / RAD, du = a > 32 ? a - 32 : a < -49 ? a + 49 : 0; if (du) Qf.multiply(q.setFromAxisAngle(V(1, 0, 0), du * RAD)); }
    B.mc = mc2; B.go = g; B.Qf = Qf; const cuiMui = -V(0, 0, 1).applyQuaternion(Qf).y; B.gm = Math.max(0, cl(fp * (1 - ss(100, 128, fp)) - 8, 0, 60) * RAD * ss(.10, .02, c['T' + s][1] / k)) * cl(cuiMui * 3); }
  { const iq = T.Qh.clone().invert(); T.gapQua = Math.max(0, ...ben.map(s => { const v = T[s].go.clone().sub(J['hg' + s]).applyQuaternion(iq); return Math.atan2(v.z, -v.y) / RAD - 119; })); if (T.gapQua > 100) T.gapQua = 0; }
  T.S = S; return T;
}
export { tachE, eu, v3 };
