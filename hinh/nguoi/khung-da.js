// KHUNG DA: đổi khớp J thành ma trận cho từng xương gắn da. Dùng chung một hàm cho tư thế nghỉ và tư thế đang diễn, nên lưới luôn khớp xương.
import { THREE, V, PI, TAU, cl } from '../nen.js';
import { Xuong, day, DO } from './xuong.js';
import { khopPhu } from './khop.js';
// số hiệu xương. Mỗi bên 13 xương thân rồi 15 đốt ngón
export const X = { hong: 0, giua: 1, nguc: 2, co: 3, dau: 4 };
const TEN = ['vai', 'canhA', 'canhM', 'canhB', 'cangA', 'cangM', 'cangB', 'tay', 'duiA', 'duiB', 'cang', 'ban', 'mui'];
for (const [i, s] of ['L', 'R'].entries()) { TEN.forEach((t, j) => X[t + s] = 5 + i * 28 + j); for (let n = 0; n < 5; n++) for (let d = 0; d < 3; d++) X['ng' + s + n + d] = 5 + i * 28 + 13 + n * 3 + d; }
X.lung = 61; X.gau = 62;   // gau: gấu áo, bám hông nhưng có độ trễ riêng do nguoi.js cộng thêm
export const SO_XUONG = 63;
const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), qv = new THREE.Quaternion(), M4 = new THREE.Matrix4(), MOT = V(1, 1, 1), a = V(), b = V(), c = V(), d = V(), e = V(), u = V();
const goc2 = x => ((x + PI) % TAU + TAU) % TAU - PI;
// góc từ trục x của khung Q tới vectơ w, quay quanh trục `truc`
const gocQuanh = (Q, truc, w) => { d.set(1, 0, 0).applyQuaternion(Q); d.addScaledVector(truc, -d.dot(truc)).normalize(); e.copy(w).addScaledVector(truc, -w.dot(truc)); if (e.lengthSq() < 1e-8) return 0; e.normalize(); return Math.atan2(c.crossVectors(d, e).dot(truc), d.dot(e)); };
// ——— bàn tay: dáng = 4 ngón [gập gốc, xòe, gập giữa, gập đầu] + ngón cái 3 hướng đốt và pháp tuyến móng. Hệ tay phải: +z ngón, +y phía cái, +x lòng
export const NGON = [ // gốc (x,y,z), ba đốt, bán kính
  { g: [0, .0270, .0880], l: [.0410, .0245, .0200], r: .0083 }, { g: [.0005, .0085, .0915], l: [.0450, .0285, .0210], r: .0085 }, { g: [0, -.0100, .0870], l: [.0410, .0265, .0205], r: .0081 }, { g: [-.0005, -.0265, .0785], l: [.0320, .0190, .0180], r: .0071 }];
export const CAI = { g: [.0075, .0200, .0210], l: [.0430, .0315, .0255], r: [.0125, .0104, .0088] };
const N3 = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
export const DANG_TAY = {
  long: { n: [[.26, -.02, .46, .24], [.35, 0, .56, .30], [.43, .01, .64, .34], [.50, .03, .68, .36]], c: [N3(.42, .46, .78), N3(.30, .22, .93), N3(.26, .05, .96)], m: N3(-.35, .85, -.35) } /* tay buông: co tăng dần từ trỏ tới út, ngón khép, cái nằm dọc cạnh trỏ */,
  mo: { n: [[.02, -.07, .05, .03], [0, 0, .04, .02], [.03, .05, .05, .03], [.07, .13, .07, .05]], c: [N3(.20, .80, .62), N3(.06, .62, .78), N3(0, .48, .88)], m: N3(-.55, .70, -.45) },
  nam: { n: [[1.02, .02, 1.30, .86], [1.06, 0, 1.36, .90], [1.10, -.02, 1.38, .92], [1.16, -.05, 1.40, .92]], c: [N3(.62, .34, .72), N3(.86, -.10, .50), N3(.90, -.42, .02)], m: N3(.30, .55, .80) },
  trao: { n: [[.32, -.16, 1.00, .55], [.30, -.02, 1.05, .58], [.34, .12, 1.05, .58], [.40, .26, 1.0, .55]], c: [N3(.46, .78, .46), N3(.62, .38, .68), N3(.72, .10, .68)], m: N3(-.10, .85, -.50) },
  omMat: { n: [[.42, -.04, .66, .40], [.42, 0, .68, .42], [.45, .04, .68, .42], [.50, .09, .66, .40]], c: [N3(.34, .72, .60), N3(.24, .52, .82), N3(.20, .38, .90)], m: N3(-.50, .74, -.44) } /* ôm má, ôm đầu: độ cong gốc, ap-mat.js chỉnh theo mặt da */,
  xoe: { n: [[-.06, -.24, .10, .06], [-.08, -.03, .08, .05], [-.05, .17, .10, .06], [-.02, .38, .14, .08]], c: [N3(.14, .94, .34), N3(.04, .86, .50), N3(-.04, .76, .65)], m: N3(-.60, .50, -.60) },
};
DANG_TAY.kiemchi = DANG_TAY.mo;
export const NGHI = { n: [[0, -.20, 0, 0], [0, -.02, 0, 0], [0, .17, 0, 0], [0, .36, 0, 0]], c: [N3(.30, .78, .55), N3(.30, .70, .65), N3(.30, .66, .70)], m: N3(-.55, .62, -.45) };
export const phangDang = o => [...o.n.flat(), ...o.c.flat(), ...o.m];   // 16 + 9 + 3 = 28 số, để nội suy từng khung
const p = V(), Q = new THREE.Quaternion(), EX = V(1, 0, 0), EY = V(0, 1, 0);
// ghi ma trận 15 đốt vào `ra` (gốc là khung bàn tay Mt, tỉ lệ k)
export function khungNgon(s, D, Mt, k, ra) {
  const g = s === 'R' ? 1 : -1, them = (i, x, y, z, qq) => ra[X['ng' + s + i]].compose(p.set(x * g * k, y * k, z * k), qq, MOT).premultiply(Mt);
  for (let n = 0; n < 4; n++) { const N = NGON[n], o = n * 4; let [x, y, z] = N.g; const sp = D[o + 1]; let th = D[o]; Q.setFromAxisAngle(EX, sp); for (let j = 0; j < 3; j++) { if (j) th += D[o + 1 + j]; q0.setFromAxisAngle(EY, th * g); q1.copy(Q).multiply(q0); them(n + '' + j, x, y, z, q1); const l = N.l[j]; a.set(0, 0, l).applyQuaternion(q2.copy(Q).multiply(q0.setFromAxisAngle(EY, th))); x += a.x; y += a.y; z += a.z; } }
  let [x, y, z] = CAI.g; const m = u.set(D[25] * g, D[26], D[27]); for (let j = 0; j < 3; j++) { const o = 16 + j * 3; b.set(D[o] * g, D[o + 1], D[o + 2]).normalize(); a.copy(m).addScaledVector(b, -m.dot(b)).normalize(); c.crossVectors(a, b); M4.makeBasis(c, a, b); q1.setFromRotationMatrix(M4); them('4' + j, x, y, z, q1); const l = CAI.l[j], dl = Math.hypot(D[o], D[o + 1], D[o + 2]); x += D[o] / dl * l; y += D[o + 1] / dl * l; z += D[o + 2] / dl * l; }
}
export class KhungDa {
  constructor(hs, pNghi = {}) {
    this.X = new Xuong(hs); this.k = this.X.k; this.M = Array.from({ length: SO_XUONG }, () => new THREE.Matrix4()); this.nghi = null; this.kt = hs.coTay ?? (this.X.nu ? .95 : 1.05);
    const P = day({ aL: [.345, -.415, .02], aR: [-.345, -.415, .02], eL: [.1, .3, -1], eR: [-.1, .3, -1], fL: [.105, 0, 0, .10, 0], fR: [-.105, 0, 0, -.10, 0], ...pNghi });
    this.J0 = this.X.xuong(P, [0, 0, 0], 0); khopPhu(this.J0, this.X, P); this.r = {}; this.tinh(this.J0, { L: phangDang(NGHI), R: phangDang(NGHI) }); this.M0 = this.M.map(m => m.clone()); this.Mn = this.M.map(m => m.clone().invert()); this.nghi = true;
    this.bones = this.M.map(m => { const o = new THREE.Bone(); o.matrixAutoUpdate = false; o.matrixWorld = m; return o; }); this.skel = new THREE.Skeleton(this.bones, this.Mn);
  }
  // J → ma trận thế giới của mọi xương
  tinh(J, D) {
    const M = this.M, k = this.k, r = this.r, dat = (n, O, Qq) => M[X[n]].compose(O, Qq, MOT), lan = !this.nghi;
    dat('hong', J.hong, J.Qh); dat('gau', J.hong, J.Qh); const eo = J.eo || a.copy(J.hong).lerp(J.nguc, .48); dat('giua', eo, J.Qeo || q0.copy(J.Qh).slerp(J.Qc, .34)); dat('lung', b.copy(eo).lerp(J.nguc, .6), J.Qlung || q0.copy(J.Qh).slerp(J.Qc, .72)); dat('nguc', J.nguc, J.Qc); dat('co', J.co, J.Qco || q0.copy(J.Qc).slerp(J.Qd, .45)); dat('dau', J.dau, J.Qd);
    for (const s of ['L', 'R']) {
      const A = J['vai' + s], B = J['khuyu' + s], C = V((s === 'R' ? -1 : 1) * (D[s][28] || 0), 0, 0).applyQuaternion(J.Qtay[s]).add(J['co_tay' + s]), R = r[s] ||= {}, truc = V(), N = V();
      // xương xoay không xoắn: từ khung cha Q, hướng nghỉ `luu` tới hướng hiện tại; góc xoắn còn lại tính riêng và chia dần dọc chi
      const chi = (ten, Qcha, O, D1, n, ra) => { truc.copy(D1).normalize(); u.copy(truc).applyQuaternion(qv.copy(Qcha).invert()); if (lan) R[ten] = u.clone(); ra.copy(Qcha).multiply(q1.setFromUnitVectors(R[ten], u)); const g = gocQuanh(ra, truc, n); if (lan) R[ten + 'g'] = g; return goc2(g - R[ten + 'g']); }, xoan = (Qa, g, ra) => ra.copy(q1.setFromAxisAngle(truc, g)).multiply(Qa), Qa = new THREE.Quaternion(), Qx = new THREE.Quaternion();
      N.copy(C).sub(A).cross(J['cuc' + s]); if (N.lengthSq() < 1e-7) N.set(1, 0, 0).applyQuaternion(J.Qc); N.normalize();
      let g = chi('canh', J.Qc, A, a.copy(B).sub(A), N, Qa); dat('vai' + s, A, q0.copy(J.Qdon?.[s] || J.Qc).slerp(Qa, .38)); dat('canhA' + s, A, Qa); dat('canhM' + s, a.copy(A).lerp(B, .5), xoan(Qa, g * .5, Qx)); dat('canhB' + s, B, xoan(Qa, g, Qx));
      // cẳng tay: gập quanh bản lề khuỷu từ khung cánh tay dưới
      const Qk = Qx.clone(); truc.copy(C).sub(B).normalize(); u.copy(truc).applyQuaternion(qv.copy(Qk).invert()); if (lan) R.cangu = u.clone(); Qa.copy(Qk).multiply(q1.setFromUnitVectors(R.cangu, u)); const Xt = V(1, 0, 0).applyQuaternion(J.Qtay[s]); g = gocQuanh(Qa, truc, Xt); if (lan) R.cangg = g; g = goc2(g - R.cangg); R.xoan = g; dat('cangA' + s, B, Qa); dat('cangM' + s, a.copy(B).lerp(C, .5), xoan(Qa, g * .5, Qx)); dat('cangB' + s, C, xoan(Qa, g, Qx)); dat('tay' + s, C, J.Qtay[s]);
      khungNgon(s, D[s], M[X['tay' + s]], k * this.kt, M);
      // chân
      const H = J['hg' + s], F = J['mc2' + s], G = this.goi(s, J); N.copy(F).sub(H).cross(J['cg' + s]); if (N.lengthSq() < 1e-7) N.set(1, 0, 0).applyQuaternion(J.Qh); N.normalize();
      g = chi('dui', J.Qh, H, a.copy(G).sub(H), N, Qa); dat('duiA' + s, H, Qa); dat('duiB' + s, G, xoan(Qa, g, Qx)); const Qg = Qx.clone(); truc.copy(F).sub(G).normalize(); u.copy(truc).applyQuaternion(qv.copy(Qg).invert()); if (lan) R.ongu = u.clone(); dat('cang' + s, G, Qa.copy(Qg).multiply(q1.setFromUnitVectors(R.ongu, u)));
      // bàn chân: khi nhấc gót, mũi chân gập ngược lại để đế mũi vẫn nằm trên sàn
      const Qf = J['Qf' + s], O = J['ban' + s]; dat('ban' + s, O, Qf); b.set(0, 0, 1).applyQuaternion(Qf); const ng = Math.asin(cl(-b.y, -1, 1)), cao = J['mui' + s].y - (J.sanY || 0), can = Math.asin(cl(Math.max(0, cao) / (.062 * k), 0, 1)), gap = J.gapMui ? J.gapMui[s] : Math.max(0, ng - can); R.mui = gap; dat('mui' + s, J['mui' + s], q0.copy(Qf).multiply(q1.setFromAxisAngle(EX, -gap)));
    }
    this.nghi && 0; return M;
  }
  // gối của lưới: đứng thẳng thì bộ xương còn chừa 2–3 cm để IK khỏi khóa cứng, gối nhô ra trước; lưới kéo gối về gần trục chân, gập sâu thì trả đúng chỗ
  goi(s, J) { const H = J['hg' + s], F = J['mc2' + s], G = J['goi' + s], d = V().copy(F).sub(H), m = V().copy(H).addScaledVector(d, V().copy(G).sub(H).dot(d) / d.lengthSq()), h = V().copy(G).sub(m), l = h.length() / this.k, r = cl(.35 + .65 * cl((l - .06) / .16)); return (this.Gm ||= {})[s] = m.addScaledVector(h, r); }
  // đưa một điểm ở tư thế nghỉ sang tư thế hiện tại bằng một xương
  theo(ten, v, out = V()) { const i = X[ten]; return out.copy(v).applyMatrix4(this.Mn[i]).applyMatrix4(this.M[i]); }
}
export { DO };
