// KHỚP BỔ SUNG: phần người thật có mà bộ xương gốc gộp lại. Chỉ suy ra thêm từ J, không sửa khớp gốc (thu/hoi-quy-xuong vẫn đúng từng số).
// Thắt lưng, cổ, xương đòn, khớp ngón chân cái; bảng giới hạn giải phẫu; giới hạn mềm; đẩy tay khỏi thân.
import { THREE, V, cl, lerp, ss } from '../nen.js';
const RAD = Math.PI / 180, Qn = () => new THREE.Quaternion(), TREN = V(0, 1, 0), t1 = V(), t2 = V(), q1 = Qn();
// Tầm vận động chủ động của người lớn khỏe mạnh, độ. Dùng để kẹp mềm khi diễn và để QA bắt lỗi (QA cho thêm `NOI`).
export const GIOI_HAN = {
  goi: [0, 142], khuyu: [0, 145], coTay: [0, 74], matCa: [-50, 34], muiChan: [-25, 62], hongGap: [-22, 122], hongDang: [-28, 48], hongXoay: [-50, 50],
  eoXoay: [-14, 14], nguCXoay: [-42, 42], lungGap: [-28, 72], lungNghieng: [-32, 32], coXoay: [-80, 80], coGap: [-58, 55], coNghieng: [-42, 42], vaiSau: [-60, 180],
};
export const NOI = 4;   // độ, phần sai số đo và da thịt
// kẹp mềm: trong [lo+m, hi−m] giữ nguyên, ra ngoài tiến dần tới biên chứ không đập vào biên
export const mem = (x, lo, hi, m = .12) => { if (x > hi - m) return hi - m * Math.exp(-(x - hi + m) / m); if (x < lo + m) return lo + m * Math.exp(-(lo + m - x) / m); return x; };
const kep = (v, k, m) => mem(v, GIOI_HAN[k][0] * RAD, GIOI_HAN[k][1] * RAD, m);
// thân và cổ: gọi trên tư thế P trước khi dựng xương. Thực thể được phép bẻ quá tầm nên không gọi cho chúng.
export function kepThan(P) {
  P.sr = [kep(P.sr[0], 'lungGap', .15), mem(P.sr[1], -52 * RAD, 52 * RAD, .15), kep(P.sr[2], 'lungNghieng', .1)];
  // bộ xương cho đầu xoay ngược 0,9 phần thân đã vặn, nên góc cổ thật là hd[1] trừ phần đó; kẹp thẳng hd[1] thì mắt hụt đích khi ngoái xa
  const x = P.hr[1] + P.sr[1], a = Math.abs(x), u = Math.min(1, Math.max(0, (2.3 - a) / 1)), bu = .9 * Math.min(1.1, Math.max(-1.1, x)) * u * u * (3 - 2 * u);
  P.hd = [kep(P.hd[0], 'coGap', .14), kep(P.hd[1] - bu, 'coXoay', .2) + bu, kep(P.hd[2], 'coNghieng', .1)]; return P;
}
// mắt cá: độ ngửa của bàn chân so với cẳng chân. Dương = cẳng chân đổ về trước
export function gocMatCa(J, s) { const u = t1.copy(J['goi' + s]).sub(J['mat_ca' + s]).applyQuaternion(q1.copy(J['Qf' + s]).invert()); return Math.atan2(u.z, u.y); }
export const gocCoTay = (J, s) => t1.set(0, 0, 1).applyQuaternion(J.Qtay[s]).angleTo(t2.copy(J['co_tay' + s]).sub(J['khuyu' + s]));
// kéo bàn tay về phía cẳng tay khi gập quá tầm; `tran` = số radian tối đa được xoay. Trả quaternion mới
export function thuCoTay(J, s, Q, tu, tran) {
  const z = V(0, 0, 1).applyQuaternion(Q), f = V().copy(J['co_tay' + s]).sub(J['khuyu' + s]).normalize(), b = z.angleTo(f); if (b <= tu) return Q.clone();
  const du = b - tu, a = tran * (1 - Math.exp(-du / tran)) * ss(3.1, 2.3, b) /* gần đối đỉnh thì trục xoay đổi dấu, phải tắt về 0 */, n = V().crossVectors(z, f); if (n.lengthSq() < 1e-8) return Q.clone(); return new THREE.Quaternion().setFromAxisAngle(n.normalize(), a).multiply(Q);
}
// tay tự do không được đi vào thân: coi thân là trụ bầu dục trong hệ ngực, trả độ lệch (hệ Qa, mét chưa chia tỉ lệ) cần cộng vào đích cổ tay
export function dayKhoiThan(J, X, s) {
  const k = X.k, v = X.v, d = s === 'L' ? 1 : -1, iq = q1.copy(J.Qc).invert(), ra = V(), gom = V(); let tong = 0;
  for (const [u, r] of [[1.28, .040], [1, .034], [.62, .038], [.30, .042]]) {   // đầu bàn tay, cổ tay, giữa cẳng tay, gần khuỷu
    const p = u > 1 ? t1.set(0, 0, .085 * k).applyQuaternion(J.Qtay[s]).add(J['co_tay' + s]) : t1.copy(J['khuyu' + s]).lerp(J['co_tay' + s], u), q = t2.copy(p).sub(J.nguc).applyQuaternion(iq).divideScalar(k); if (q.y > .24 || q.y < -.36) continue;
    const w = q.y > 0 ? 1 : cl(1 + q.y / .215), a = lerp(v.hong[0], v.nguc[0], w) + r * v.tay, b = lerp(v.hong[1], v.nguc[1], w) + r * v.tay, e = Math.hypot(q.x / a, q.z / b); if (e >= 1) continue;
    const bien = ss(.24, .20, q.y) * ss(-.36, -.30, q.y), sau = (1 - e) * bien; if (e < .05) { ra.x += d * .06 * bien; continue; } const g = Math.hypot(q.x, q.z) * (1 / e - 1) * bien; if (g > 0) { const w4 = g ** 4; tong += w4; gom.addScaledVector(t1.set(q.x, 0, Math.max(q.z, -.02)).normalize(), w4 * g * (u < .7 ? 1.25 : 1)); }
  }
  if (tong > 1e-20) ra.add(gom.divideScalar(tong));   // điểm lún sâu nhất quyết định, nhưng đổi điểm thì đổi dần chứ không bật
  return tong > 1e-20 || ra.x ? ra : null;
}
// hai đoạn thẳng gần nhau nhất: trả [khoảng cách, u trên AB, v trên CD, vectơ từ AB sang CD]
export function ganNhat(A, B, C, D) {
  const d1 = V().subVectors(B, A), d2 = V().subVectors(D, C), r = V().subVectors(A, C), a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r), c = d1.dot(r), b = d1.dot(d2), m = a * e - b * b; let u = m > 1e-9 ? cl((b * f - c * e) / m, 0, 1) : 0, v = (b * u + f) / e; if (v < 0) { v = 0; u = cl(-c / a, 0, 1); } else if (v > 1) { v = 1; u = cl((b - c) / a, 0, 1); }
  const n = C.clone().addScaledVector(d2, v).sub(A).addScaledVector(d1, -u); return [n.length(), u, v, n];
}
// thân đèn pin cầm ở tay o: [đuôi, đầu]; khớp với canh-song.khungVat và do-vat/den-pin.js
export const thanDen = (J, X, o) => { const g = J.nghieng?.[o] || 0, c = V(o === 'R' ? .018 : -.018, 0, .072).multiplyScalar(X.k).applyQuaternion(J.Qtay[o]).add(J['co_tay' + o]), y = V(0, Math.cos(g), Math.sin(g)).applyQuaternion(J.Qtay[o]); return [c.clone().addScaledVector(y, -.08), c.addScaledVector(y, .145)]; };
export const DAY_DEN = { cang: .070, ban: .052 };   // tim đèn tới tim cẳng tay (có tay áo), tới tim bàn tay (m)
// khe giữa đèn ở tay o và tay s: âm = cắt vào nhau. [khe cẳng tay, khe bàn tay]
export function kheDen(J, X, s, o) { const [A, B] = thanDen(J, X, o), w = J['co_tay' + s], t = V(0, 0, .15 * X.k).applyQuaternion(J.Qtay[s]).add(w); return [ganNhat(A, B, J['khuyu' + s], w)[0] - DAY_DEN.cang, ganNhat(A, B, w, t)[0] - DAY_DEN.ban]; }
// khớp phụ cho lưới và QA. Gọi sau khi mọi ràng buộc tay chân đã xong
export function khopPhu(J, X, P) {
  const k = X.k, g = (n, f) => J[n] ||= f(); g('Qeo', Qn).copy(J.Qh).slerp(J.Qc, .34); g('Qlung', Qn).copy(J.Qh).slerp(J.Qc, .72); g('Qco', Qn).copy(J.Qc).slerp(J.Qd, .45);
  g('eo', V).set(0, .105 * k, .004 * k).applyQuaternion(J.Qeo).add(J.hong); J.Qdon ||= { L: Qn(), R: Qn() }; J.gapMui ||= { L: 0, R: 0 }; J.daMui ||= { L: V(), R: V() };
  for (const s of ['L', 'R']) {
    // xương đòn: từ hõm cổ tới khớp vai; nhô vai và với tới trước làm nó xoay
    const d = s === 'L' ? 1 : -1, goc0 = V(d * .02 * k, .225 * k, .045 * k).applyQuaternion(J.Qc).add(J.nguc), n0 = V(d, .06, -.28).normalize().applyQuaternion(J.Qc), voi = V().copy(J['khuyu' + s]).sub(J['vai' + s]).normalize(), n1 = V().copy(J['vai' + s]).sub(goc0).normalize().addScaledVector(voi, .10).normalize(); J.Qdon[s].setFromUnitVectors(n0, n1).multiply(J.Qc);
    // khớp gốc ngón chân: gót nhấc thì ngón nằm lại trên sàn; chân đã rời sàn thì duỗi dần
    const f = P['f' + s], san = X.san ? X.san(J['mui' + s].x, J['mui' + s].z) : J.R.y, y = J['mui' + s].y - san, dai = .066 * k, chuc = f[4] || 0, thap = Math.asin(cl(y / dai, -.35, 1)), huong = chuc > 0 ? Math.min(chuc, Math.max(-.4, thap)) : chuc; J.gapMui[s] = Math.min(chuc - huong, GIOI_HAN.muiChan[1] * RAD);
    J.daMui[s].set(0, -Math.sin(chuc - J.gapMui[s]) * dai, Math.cos(chuc - J.gapMui[s]) * dai).applyQuaternion(q1.setFromAxisAngle(TREN, Math.atan2(t1.set(0, 0, 1).applyQuaternion(J['Qf' + s]).x, t1.z))).add(J['mui' + s]);
  }
  return J;
}
// góc gập hông (rad), âm là duỗi ra sau
export const gocHong = (J, s) => { const v = V().copy(J['goi' + s]).sub(J['hg' + s]).applyQuaternion(Qn().copy(J.Qh).invert()); return Math.atan2(v.z, -v.y); };
// góc giải phẫu của mọi khớp chính, độ. QA so với GIOI_HAN
export function doKhop(J) {
  const r = {}, E = new THREE.Euler(), rel = (A, B) => { E.setFromQuaternion(Qn().copy(A).invert().multiply(B), 'YXZ'); return [E.x / RAD, E.y / RAD, E.z / RAD]; }, gap = (a, b, c) => 180 - t1.copy(a).sub(b).angleTo(t2.copy(c).sub(b)) / RAD;
  const than = rel(J.Qh, J.Qc), co = rel(J.Qc, J.Qd); r.lungGap = than[0]; r.nguCXoay = than[1] * .72; r.eoXoay = than[1] * .28; r.lungNghieng = than[2]; r.coGap = co[0]; r.coXoay = co[1]; r.coNghieng = co[2];
  for (const s of ['L', 'R']) { const d = s === 'L' ? 1 : -1, iq = Qn().copy(J.Qh).invert(), dui = V().copy(J['goi' + s]).sub(J['hg' + s]).applyQuaternion(iq).normalize(), fz = V(0, 0, 1).applyQuaternion(J['Qf' + s]).applyQuaternion(iq);
    r['goi' + s] = gap(J['hg' + s], J['goi' + s], J['mc2' + s]); r['khuyu' + s] = gap(J['vai' + s], J['khuyu' + s], J['co_tay' + s]); r['coTay' + s] = gocCoTay(J, s) / RAD; r['matCa' + s] = gocMatCa(J, s) / RAD; r['muiChan' + s] = (J.gapMui?.[s] || 0) / RAD;
    r['hongGap' + s] = Math.atan2(dui.z, -dui.y) / RAD; r['hongDang' + s] = Math.asin(cl(d * dui.x, -1, 1)) / RAD; r['hongXoay' + s] = d * Math.atan2(fz.x, fz.z) / RAD;
    // gối bật ngược: gối phải nằm phía trước đường nối hông và mắt cá, xét theo hướng mũi chân và hướng mặt hông
    const truc = V().copy(J['mc2' + s]).sub(J['hg' + s]).normalize(), ra = V().copy(J['goi' + s]).sub(J['hg' + s]); ra.addScaledVector(truc, -ra.dot(truc)); const tr = V(0, 0, 1).applyQuaternion(J.Qh).add(V(0, 0, 1).applyQuaternion(J['Qf' + s])); r['goiNguoc' + s] = Math.max(0, -ra.dot(tr.normalize())) * 100; }
  return r;
}
export function quaTam(r, noi = NOI) { const loi = []; for (const [k, v] of Object.entries(r)) { const g = GIOI_HAN[k] || GIOI_HAN[k.slice(0, -1)]; if (k.startsWith('goiNguoc')) { if (v > 1) loi.push([k, v, 1]); } else if (g && (v < g[0] - noi || v > g[1] + noi)) loi.push([k, v, v < g[0] ? g[0] : g[1]]); } return loi; }
