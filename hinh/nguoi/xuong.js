// BỘ XƯƠNG: tách từ hoathinh/modules/wuxia/hinh/nhan-vat/nhan-vat.js (da9bdd0). Giữ nguyên số đo, trục, thứ tự quay và IK hai đốt.
// Khác bản gốc: không dính lưới, không dính binh khí (cầm nắm là cờ `nam`), chạy được trong Node để QA đo khớp.
// Tư thế P: hp dời hông, hr xoay hông, sr xoay ngực, hd xoay đầu, aL/aR cổ tay (tính từ vai, hệ ngực), eL/eR cực khuỷu,
// fL/fR bàn chân [x,y,z,xoay,ngửa] (hệ gốc), wL/wR trục cầm (hệ ngực), kL/kR dáng tay, oL/oR hướng lòng bàn tay, vs nhô vai.
import { THREE, V, cl, lerp, ss } from '../nen.js';
const Qn = () => new THREE.Quaternion(), E0 = new THREE.Euler(), M4 = new THREE.Matrix4(), TREN = V(0, 1, 0);
const QX = (e, q) => q.setFromEuler(E0.set(e[0], e[1], e[2], 'YXZ'));
export const DUNG = { hp: [0, 0, 0], hr: [0, 0, 0], sr: [0, 0, 0], hd: [0, 0, 0], aL: [.09, -.50, .06], aR: [-.09, -.50, .06], eL: [.45, -.25, -1], eR: [-.45, -.25, -1], fL: [.10, 0, .02, .22, 0], fR: [-.10, 0, -.02, -.22, 0], wL: [.1, .2, 1], wR: [-.1, .2, 1], kL: 'long', kR: 'long', oL: 'xuoi', oR: 'xuoi', vs: 0 };
export const day = P => { const r = { ...DUNG, ...P }; for (const k of ['fL', 'fR']) if (r[k].length < 5) r[k] = [...r[k], ...DUNG[k].slice(r[k].length)]; return r; };
// hướng lòng bàn tay là tên chứ không phải số: giữ cả hai tên và độ trộn, `huongTay` xoay dần giữa hai hướng (trước đây tay lật 20 cm trong một khung)
const tronO = (a, b, t) => a === b || t >= 1 ? b : t <= 0 ? a : { a, b, t };
export const tronP = (a, b, t) => { const r = {}; for (const k in DUNG) { const x = a[k], y = b[k]; r[k] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], t)) : typeof x === 'number' ? lerp(x, y, t) : k[0] === 'o' ? tronO(x, y, t) : t < .5 ? x : y; } return r; };
export const guong = P => { const m = v => [-v[0], ...v.slice(1)], r = { ...P }; const doi = (a, b, f) => { const x = P[a], y = P[b]; if (y !== undefined) r[a] = f(y); else delete r[a]; if (x !== undefined) r[b] = f(x); else delete r[b]; }; doi('aL', 'aR', m); doi('eL', 'eR', m); doi('wL', 'wR', m); doi('fL', 'fR', v => [-v[0], v[1], v[2], -(v[3] ?? 0), v[4] ?? 0]); doi('kL', 'kR', v => v); doi('oL', 'oR', v => v); if (P.hp) r.hp = m(P.hp); for (const k of ['hr', 'sr', 'hd']) if (P[k]) r[k] = [P[k][0], -P[k][1], -P[k][2]]; return r; };
// vóc người: nửa bề rộng và nửa bề dày ở hông, eo, ngực, vai; vx = nửa khoảng cách hai khớp vai
export const VOC = {
  nam: { hong: [.150, .112], eo: [.128, .096], nguc: [.166, .118], vai: [.150, .092], vx: .172, tay: 1, chan: 1, co: .052 },
  vam: { hong: [.170, .128], eo: [.158, .124], nguc: [.200, .142], vai: [.182, .112], vx: .206, tay: 1.28, chan: 1.2, co: .066 },
  gay: { hong: [.138, .104], eo: [.112, .086], nguc: [.148, .106], vai: [.136, .084], vx: .158, tay: .88, chan: .9, co: .047 },
  beo: { hong: [.200, .176], eo: [.215, .200], nguc: [.200, .160], vai: [.170, .110], vx: .190, tay: 1.22, chan: 1.2, co: .064 },
  nu: { hong: [.146, .112], eo: [.100, .080], nguc: [.132, .108], vai: [.120, .078], vx: .138, tay: .82, chan: .86, co: .042 },
  gia: { hong: [.142, .108], eo: [.124, .098], nguc: [.146, .110], vai: [.132, .086], vx: .154, tay: .85, chan: .88, co: .046 },
};
export const DO = { hong: .935, hongNguc: .215, nguCo: .268, canhTay: .285, cangTay: .262, dui: .43, cang: .428, matCa: .085, muiChan: .115 };
// khớp duỗi gần thẳng: độ nhô của gối, khuỷu tới mức tối thiểu `m` với vận tốc về 0, nên chân duỗi hết tầm không nảy gối. Xương dài thêm chưa tới 2 mm
const memKhop = (h, l1, l2, m) => { const L = (l1 + l2) * .9985, a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), x = Math.max(0, h * h - (l1 * l1 - a * a)), c = m * m; return Math.sqrt(x + c * c / (x + c)); };
export class Xuong {
  constructor(hs = {}) { this.hs = hs; this.nu = !!hs.nu; this.k = (hs.cao || (this.nu ? 1.64 : 1.76)) / 1.76; this.v = { ...VOC[hs.voc || (this.nu ? 'nu' : 'nam')], ...(hs.vocO || {}) }; this.J = {}; this.nam = { L: false, R: false }; this.san = null; }
  xuong(P, goc, yaw) {
    const k = this.k, v = this.v, J = this.J, g = (n, f) => J[n] ||= f(), q = g('q', Qn);
    const Qr = g('Qr', Qn), Qh = g('Qh', Qn), Qc = g('Qc', Qn), Qm = g('Qm', Qn), Qd = g('Qd', Qn), Qa = g('Qa', Qn), R = g('R', V).set(...goc);
    Qr.setFromEuler(E0.set(P.lr?.[0] || 0, yaw, P.lr?.[1] || 0, 'YXZ'));
    const hong = g('hong', V).set(P.hp[0], DO.hong + P.hp[1], P.hp[2]).multiplyScalar(k).applyQuaternion(Qr).add(R);
    Qh.copy(Qr).multiply(QX(P.hr, q)); Qc.copy(Qh).multiply(QX(P.sr, q)); Qm.copy(Qh).slerp(Qc, .5);
    const nguc = g('nguc', V).set(0, DO.hongNguc * k, 0).applyQuaternion(Qm).add(hong), co = g('co', V).set(0, DO.nguCo * k, 0).applyQuaternion(Qc).add(nguc);
    // xoắn thân quá nhiều thì vai và đầu không quay theo hết, giữ giới hạn khớp như bản gốc
    const tx = P.hr[1] + P.sr[1], bu = cl(tx, -1.1, 1.1) * ss(2.3, 1.3, Math.abs(tx));
    Qa.copy(Qc).multiply(q.setFromAxisAngle(TREN, -bu * .82));
    Qd.copy(Qc).multiply(q.setFromAxisAngle(TREN, -bu * .9)).multiply(QX([P.hd[0] - cl(P.hr[0] + P.sr[0], -.7, .9) * .6, P.hd[1], P.hd[2] - (P.hr[2] + P.sr[2]) * .5], q));
    g('dau', V).set(0, (this.nu ? .008 : .014) * k, .010 * k).applyQuaternion(q.copy(Qc).slerp(Qd, .5)).add(co);
    for (const s of ['L', 'R']) {
      const d = s === 'L' ? 1 : -1, nang = Math.max(0, P['a' + s][1] + .1) * .10 + P.vs * .03;
      const vai = g('vai' + s, V).set(d * (v.vx - nang * .25), .238 + nang, .0).multiplyScalar(k).applyQuaternion(Qc).add(nguc);
      const T = g('dich' + s, V).set(...P['a' + s]).multiplyScalar(k).applyQuaternion(Qa).add(vai), cuc = g('cuc' + s, V).set(...P['e' + s]).applyQuaternion(Qa);
      this.ik(vai, T, DO.canhTay * k, DO.cangTay * k, cuc, g('khuyu' + s, V), g('co_tay' + s, V));
      const hg = g('hg' + s, V).set(d * .088 * (v.hong[0] / .15), -.02, 0).multiplyScalar(k).applyQuaternion(Qh).add(hong), f = P['f' + s];
      const C = g('ban' + s, V).set(f[0], f[1], f[2]).multiplyScalar(k).applyQuaternion(Qr).add(R), qf = g('Qf' + s, Qn); qf.copy(Qr).multiply(QX([f[4] || 0, f[3] || 0, 0], q));
      const mc = g('mat_ca' + s, V).set(0, DO.matCa * k, -.006 * k).applyQuaternion(qf).add(C);
      const cg = g('cg' + s, V).set(Math.sin((f[3] || 0) * .8) + d * .12, .05, 1).applyQuaternion(Qr);
      this.ik(hg, mc, DO.dui * k, DO.cang * k, cg, g('goi' + s, V), g('mc2' + s, V));
      const lech = J['mc2' + s].distanceTo(mc); J['hut' + s] = lech; if (lech > .004) C.add(J['mc2' + s]).sub(mc);   // với không tới: bàn chân đi theo cẳng chân, QA đọc `hut`
      g('mui' + s, V).set(0, 0, DO.muiChan * k).applyQuaternion(qf).add(C);
    }
    J.Qtay ||= { L: Qn(), R: Qn() }; for (const s of ['R', 'L']) this.huongTay(s, P);
    return J;
  }
  // IK hai đốt: A gốc, T đích, l1 l2 chiều dài, cuc hướng gập; ghi khớp giữa vào B, khớp cuối vào C
  ik(A, T, l1, l2, cuc, B, C) { const d = V().copy(T).sub(A); let L = d.length(); d.divideScalar(L || 1); { const tam = (l1 + l2) * .9985, em = (l1 + l2) * .004, x = (tam - L) / em; L = Math.max(Math.abs(l1 - l2) + .01, !this.mem || x > 9 ? Math.min(L, tam) : x < -30 ? tam : tam - em * Math.log1p(Math.exp(x))); } /* tới hết tầm thì hãm dần trong vài li, cắt cứng là gối và khuỷu khựng */ C.copy(A).addScaledVector(d, L); const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), n = V().copy(cuc).addScaledVector(d, -cuc.dot(d)); if (n.lengthSq() < 1e-6) n.set(0, 0, 1); n.normalize(); B.copy(A).addScaledVector(d, a).addScaledVector(n, this.mem ? memKhop(h, l1, l2, this.mem) : h); }
  huongTay(s, P, o = P['o' + s]) {
    if (o && typeof o === 'object') { if (!this.nam[s]) return this.tronTay(s, this.huongTay(s, P, o.a).clone(), this.huongTay(s, P, o.b).clone(), o.t); o = o.b; }
    const J = this.J, f = V().copy(J['co_tay' + s]).sub(J['khuyu' + s]).normalize(), d = s === 'L' ? 1 : -1, X = V(), Y = V(), Z = V(), up = V(0, 1, 0).applyQuaternion(J.Qa), tr = V(0, 0, 1).applyQuaternion(J.Qa), ngang = V(-d, 0, 0).applyQuaternion(J.Qa);
    if (this.nam[s]) { Y.set(...P['w' + s]).applyQuaternion(J.Qa).normalize(); Z.copy(f).addScaledVector(Y, -f.dot(Y)); { const g = Z.length(), w = cl((.55 - g) / .4); if (w > 0) { const m = V().copy(ngang).multiplyScalar(.85).addScaledVector(up, -.5); m.addScaledVector(Y, -m.dot(Y)); Z.addScaledVector(m, w); } } /* cán gần trùng cẳng tay: ngón ngả dần vào trong và xuống (hướng cẳng tay không bao giờ đi ngược lại), không lật */ Z.normalize(); X.crossVectors(Y, Z); }
    else { const n = V().copy(ngang); Z.copy(f); if (o === 'chuong') { Z.copy(up).addScaledVector(f, -up.dot(f) + .05).normalize(); n.copy(f); } else if (o === 'chuongngang') { Z.copy(ngang).addScaledVector(f, -ngang.dot(f) + .1).normalize(); n.copy(f); } else if (o === 'up') n.copy(up).negate(); else if (o === 'ngua') n.copy(up); else if (o === 'truoc') n.copy(tr); else if (o === 'chao') { Z.set(-d * .75, .62, .2).applyQuaternion(J.Qc).normalize(); n.set(0, 0, -1).applyQuaternion(J.Qc); } else if (o === 'bung') { Z.set(-d, .1, .2).applyQuaternion(J.Qc).normalize(); n.copy(tr).negate(); } n.addScaledVector(Z, -n.dot(Z)); if (n.lengthSq() < 1e-4) n.copy(up); n.normalize(); X.copy(n).multiplyScalar(s === 'R' ? 1 : -1); Y.crossVectors(Z, X); }
    (J.nghieng ||= { L: 0, R: 0 })[s] = 0; if (this.nam[s] && this.cheo) { // cán nằm chéo lòng bàn tay (tối đa 34°) như người thật nắm, nhờ vậy cổ tay khỏi gập quá tầm mà cán vẫn đúng hướng
      const b = Math.acos(cl(f.dot(Z), -1, 1)), g = f.dot(Y) > 0 ? .59 * (1 - Math.exp(-Math.max(0, b - .55) / .59)) : 0; J.nghieng[s] = g; if (g) { const Y0 = Y.clone(), Z0 = Z.clone(); Z.copy(Z0).multiplyScalar(Math.cos(g)).addScaledVector(Y0, Math.sin(g)); Y.copy(Y0).multiplyScalar(Math.cos(g)).addScaledVector(Z0, -Math.sin(g)); } }
    M4.makeBasis(X, Y, Z); return J.Qtay[s].setFromRotationMatrix(M4);
  }
  // trộn hai hướng bàn tay như cổ tay thật: hướng ngón nghiêng dần, còn góc sấp ngửa quanh cẳng tay là một số nằm trong tầm −100°…260°
  // nên không bao giờ đi vòng qua phía khớp không quay tới và không lật đột ngột như nội suy quaternion ở gần 180°
  tronTay(s, A, B, t, cat = 1.75) {
    const J = this.J, f = V().copy(J['co_tay' + s]).sub(J['khuyu' + s]).normalize(), c = V().copy(J['cuc' + s]); c.addScaledVector(f, -c.dot(f)).normalize(); const S = Qn(), L = s === 'L';
    const tach = Q => { const Z = V(0, 0, 1).applyQuaternion(Q), x = V(1, 0, 0).applyQuaternion(Q), q = V().copy(c).applyQuaternion(S.setFromUnitVectors(f, Z)), y = V().crossVectors(Z, q); let g = Math.atan2(x.dot(y), x.dot(q)); if (L) g = Math.PI - g; g -= Math.floor((g + cat) / (2 * Math.PI)) * 2 * Math.PI; return [Z, g]; };
    const [Za, ga] = tach(A), [Zb, gb] = tach(B), Z = Za.lerp(Zb, t).normalize(); let g = lerp(ga, gb, t); if (L) g = Math.PI - g; const q = V().copy(c).applyQuaternion(S.setFromUnitVectors(f, Z)), y = V().crossVectors(Z, q), X = q.multiplyScalar(Math.cos(g)).addScaledVector(y, Math.sin(g));
    return J.Qtay[s].setFromRotationMatrix(M4.makeBasis(X, V().crossVectors(Z, X), Z));
  }
  // đặt cổ tay vào điểm thế giới (chạm tay nắm, giữ ghế). w = độ bám 0..1, Q = hướng bàn tay mong muốn
  bamTay(s, T, Q, w) { const J = this.J, k = this.k, D = V().lerpVectors(J['co_tay' + s], T, w); this.ik(J['vai' + s], D, DO.canhTay * k, DO.cangTay * k, J['cuc' + s], J['khuyu' + s], J['co_tay' + s]); if (Q) { if (this.cheo && w < 1) this.tronTay(s, J.Qtay[s].clone(), Q, w); else J.Qtay[s].slerp(Q, w); } /* xoay như cổ tay thật: slerp đi đường ngắn nhất nên lật bàn tay khi hai hướng gần đối nhau */ J['hutTay' + s] = w > .98 ? J['co_tay' + s].distanceTo(T) : 0; }
  // vật cản cho vải và tóc: viên nhộng [ax,ay,az, bx,by,bz, r]
  vatCan() { const J = this.J, k = this.k, v = this.v, a = [], c = (A, B, r) => a.push([A.x, A.y, A.z, B.x, B.y, B.z, r * k]); for (const s of ['L', 'R']) { c(J['hg' + s], J['goi' + s], .088 * v.chan); c(J['goi' + s], J['mc2' + s], .068 * v.chan); } c(J.hong, J.nguc, v.eo[0] * .92); return a; }
  vatCanTren() { const J = this.J, k = this.k, v = this.v, a = [], c = (A, B, r) => a.push([A.x, A.y, A.z, B.x, B.y, B.z, r * k]), D = V(0, .165 * k, .005).applyQuaternion(J.Qd).add(J.dau); c(D, D, .104); const g = V(0, .20 * k, 0).applyQuaternion(J.Qc).add(J.nguc); c(J.hong, g, Math.min(v.eo[0], v.nguc[1]) * 1.12); const l = V(v.vx * .75 * k, .195 * k, 0).applyQuaternion(J.Qc).add(J.nguc), r = V(-v.vx * .75 * k, .195 * k, 0).applyQuaternion(J.Qc).add(J.nguc); c(l, r, .078); for (const s of ['L', 'R']) c(J['vai' + s], J['khuyu' + s], .058 * v.tay); return a; }
  // tâm mắt thế giới
  mat(out = V()) { return out.set(0, .155 * this.k, .08 * this.k).applyQuaternion(this.J.Qd).add(this.J.dau); }
}
