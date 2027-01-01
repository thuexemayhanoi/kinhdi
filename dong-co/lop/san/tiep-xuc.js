// TRỌNG LƯỢNG KHI TIẾP XÚC lúc còn đứng hoặc ngồi ghế: ngồi xuống, đứng lên, cúi nhặt, tựa tường. Cộng thêm vào tư thế ngay trước khi giải xương, nên mọi phim cũ tự hưởng.
import { V, cl, lerp, ss, PI } from '../../../hinh/nen.js';
import { quay } from './kenh.js'; import { THREE } from '../../../hinh/nen.js'; import { DO } from '../../../hinh/nguoi/xuong.js'; import { thuCoTay, khopPhu } from '../../../hinh/nguoi/khop.js';
import { matNgoai, khitLong, choCoTay } from '../../../hinh/nguoi/ap-mat.js';
const LONG_X = .012;   // lòng tay cách trục bàn tay (k = 1)
const mem = t => t * t * (3 - 2 * t), tron = (P, k, dich, w) => { P[k] = P[k].map((v, i) => lerp(v, dich[i], w)); };
export function tiepXuc(dx, c) {
  if (dx.ma_) return; const { P, t, O, yaw } = c, giuTay = s => Math.max(0, ...(O || []).filter(q => q.ben === s).map(q => cl(q.w))), doHo = Math.max(giuTay('L'), giuTay('R'));   // có người đỡ hay đang vịn: bớt tự chồm, và phần đè của tay nhả dần theo mức nắm, không tắt phụt
  for (const q of dx.T.ngoi || []) {
    const d = q.dai ?? 1.5, l = q.len ?? 1.4, den = q.den ?? 1e9; if (t < q.t - .05 || t > den + l + .1) continue; const len = t > den, v = len ? cl((t - den) / l) : cl((t - q.t) / d), u = len ? 1 - mem(v) : mem(v);
    // chồm thêm cho trọng tâm nằm trên bàn chân: lúc ngồi xuống giữ tới gần chạm ghế, lúc đứng lên chồm trước rồi mới nhấc hông
    const chom = len ? ss(0, .30, v) * (1 - ss(.45, .95, v)) : ss(.05, .45, v) * (1 - ss(.72, 1, v)); const cm = chom * (1 - doHo); P.hr[0] += .20 * cm; P.sr[0] += (len ? .26 : .14) * cm; P.hd[0] -= (len ? .34 : .20) * cm;
    // chạm ghế: hông lún nhẹ, ngực còn đà dồn xuống rồi bật lại; sau đó lưng thả ra
    { const tc = t - q.t - d * .84, con = len ? 1 - ss(0, .4, v) : 1; if (tc > 0 && con > 0) { const e = Math.exp(-tc / .22) * con; P.sr[0] += .13 * Math.sin(tc * 2 * PI * 1.5) * e; P.hd[0] += .10 * Math.sin((tc - .07) * 2 * PI * 1.5) * e * ss(0, .07, tc); P.vs -= .35 * Math.sin(Math.min(1, tc / .5) * PI) * Math.exp(-tc / .6) * con; P.sr[0] += .05 * ss(.25, .9, tc) * con; } }
    // tay: vịn đùi khi hạ người, đặt yên trên đùi khi ngồi, chống gối đẩy khi đứng lên rồi mới buông
    const tayW = len ? 1 - ss(.38, .72, v) : ss(.25, .8, v); if (tayW > 0) for (const s of ['L', 'R']) { if (dx.vatCam(s, t)) continue; const k = s === 'L' ? 1 : -1, xa = len ? ss(0, .3, v) : 0, tre = s === 'L' ? 1 : .96; tron(P, 'a' + s, [k * (-.035 - .01 * xa), lerp(-.415, -.36, xa) + .05 * chom, lerp(.235, .30, xa) + (s === 'L' ? .015 : 0)], tayW * tre); tron(P, 'e' + s, [k * .75, -.25, -.65], tayW * (1 - giuTay(s))); P['o' + s] = tayW > .5 && giuTay(s) < .5 ? 'up' : P['o' + s]; P['k' + s] = tayW > .4 && giuTay(s) < .5 ? 'mo' : P['k' + s]; }
    P.hr[2] += .012 * Math.sin(t * .9) * u;
  }
  // tựa tường: cả người đổ về phía tay chống, hông theo, một chân gánh ít đi, đầu gục giữa vai, nhịp thở đẩy khuỷu
  for (const q of O || []) if (q.q?.tua && q.d?.phap) { const [lx, lz] = quay(-q.d.phap[0], -q.d.phap[2], -yaw), w = mem(cl(q.w)) * q.q.tua, d = q.ben === 'L' ? 1 : -1, n = c.tho ? (c.tho.v - .45) * c.tho.sau : 0; P.hp[0] += lx * .050 * w; P.hp[2] += lz * .045 * w; P.hp[1] -= .016 * w; P.hr[2] -= lx * .05 * w; P.sr[2] -= lx * (.10 + .02 * n) * w; P.sr[0] += (.10 + .05 * Math.max(0, lz) - .03 * n) * w; P.hd[0] += .12 * w; P.hd[2] += lx * .10 * w; P.sr[1] += d * .10 * w; }
}
// BÀN TAY ÁP LÊN ĐẦU MÌNH (bịt tai, ôm đầu, bịt miệng): đích bám theo đầu thật, tính từ chính khung xương đang dựng, nên đầu cúi hay lắc tay vẫn dính.
// p = điểm lòng tay nhắm tới (hệ đầu, tính từ mặt da của chính người đó), n = pháp tuyến ra ngoài, z = hướng ngón tay. Viết cho tay trái, tay phải lấy gương
// Độ xa không ghi tay: ap-mat.js dời bàn tay dọc n cho tới khi lòng tay vừa chạm da
export const CHO = { tai: { p: M => [M.tai.x + .01, M.tai.y - .006, M.tai.z], n: [1, .05, .05], z: [-.1, .85, -.52], e: [.75, -.85, .25], cat: 2.5 /* ranh giới cắt vòng góc sấp ngửa: mặc định nằm đúng chỗ tay bịt tai đi qua, tay lật */ }, dau: { p: M => [.058 * M.sc, .190 * M.sc + .023, -.030 * M.sc], n: [.62, .78, -.1], z: [-.55, .45, -.70], e: [.95, -.1, .5] }, mieng: { p: M => [-.010, M.mieng.y - .016, M.mieng.z], n: [-.10, -.22, 1], z: [-.97, .38, .05], e: [.5, -1, .1] } };
// che miệng bằng tay BÊN KIA hướng đang nhìn: che bằng tay cùng phía thì khuỷu hết tầm gập, bàn tay lơ lửng trước mặt. Kịch bản ghi lat, hay tay kia đang bận, thì giữ nguyên
export function chonTayChe(dx) {
  if (dx.ma_ || !(dx.dang || []).some(q => q.ma === 'DT023')) return; dx.dang = dx.dang.map(q => { if (q.ma !== 'DT023' || q.lat != null) return q; const D = dx.T.dang, hetDong = Math.min(q.den ?? 1e9, D.find(x => x.t > q.t)?.t ?? 1e9, q.t + 6, dx.dai - .5), ban = t => dx.vatCam('L', t); if (ban(q.t + .5) || (dx.T.tay || []).some(x => x.ben === 'L' && x.t1 > q.t && x.t0 < hetDong)) return q;
    // xét cả đoạn giữ tay, không chỉ lúc đưa lên: người có thể xoay giữa chừng. Lúc nào ngoái xa nhất thì tay nào che phải theo lúc đó
    let phai = 0; for (let t = q.t + .5; t <= hetDong; t += .25) { const p = dx.diemNhin(t)[0]; if (!p) continue; const y = dx.lay(dx.G.yaw, t), x = p[0] - dx.lay(dx.G.x, t), z = p[2] - dx.lay(dx.G.z, t), l = -(x * Math.cos(y) - z * Math.sin(y)) / (Math.hypot(x, z) || 1); if (Math.abs(l) > Math.abs(phai) + .05) phai = l; } return phai > .15 ? { ...q, lat: 1 } : q; });
}
// động tác DT023 (nín thở, tay che miệng) chỉ nâng tay theo ngực: thân vặn là tay trượt khỏi miệng. Cho tay áp theo đầu thật suốt lúc động tác còn giữ
const cheMieng = dx => dx._cheMieng?.T === dx.T ? dx._cheMieng.L : (dx._cheMieng = { T: dx.T, L: (dx.dang || []).flatMap((q, i, D) => q.ma !== 'DT023' || (dx.T.apTay || []).some(a => a.t0 < (q.den ?? 1e9) && a.t1 > q.t) ? [] : [{ t0: q.t, t1: Math.min(q.den ?? 1e9, D[i + 1]?.t ?? 1e9), cho: 'mieng', ben: q.lat ? 'L' : 'R', vao: .6, ra: q.ra ?? .6 }]) }).L;
export const dsApTay = dx => [...(dx.T.apTay || []), ...cheMieng(dx)];
export function apDau(dx, s, t) {
  if (dx.ma_) return; const L = dsApTay(dx); if (!L.length) return; const X = dx.X, k = X.k, J = s.J, Mt = matNgoai(dx.hs, k), st = k * (dx.hs.coTay ?? (X.nu ? .95 : 1.05)) /* cỡ bàn tay, khớp với khung-da.js */; let doi = 0;
  for (const q of L) { const w = ss(0, 1, cl((t - q.t0) / (q.vao ?? .32))) * (1 - ss(0, 1, cl((t - q.t1) / (q.ra ?? .5)))); if (w < 1e-5 || t < q.t0) continue; const R = CHO[q.cho];
    for (const b of q.ben === 'LR' ? ['L', 'R'] : [q.ben]) { if (X.nam[b] || s.bam?.[b]) continue; const g = b === 'L' ? 1 : -1, v = a => V(a[0] * g, a[1], a[2]), p = v(R.p(Mt)).applyQuaternion(J.Qd).add(J.dau), n = v(R.n).normalize().applyQuaternion(J.Qd), Z = v(R.z).applyQuaternion(J.Qd); Z.addScaledVector(n, -Z.dot(n)).normalize();
      const Xx = n.clone().multiplyScalar(g), Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(Xx, V().crossVectors(Z, Xx), Z)), iq = J.Qd.clone().invert(), nd = v(R.n).normalize(), dich = choCoTay(q.cho, Mt, iq.clone().multiply(Q), p.sub(V(-g * LONG_X, 0, .060).multiplyScalar(st).applyQuaternion(Q)).sub(J.dau).applyQuaternion(iq), -g, st, nd).clone().applyQuaternion(J.Qd).add(J.dau), vai = J['vai' + b], u0 = J['co_tay' + b].clone().sub(vai), u1 = dich.sub(vai), l0 = u0.length(), l1 = u1.length();
      // cổ tay đi vòng cung quanh vai, qua phía trước thân, không cắt ngang sát vai
      const e0 = u0.clone().divideScalar(l0), e1 = u1.clone().divideScalar(l1), truoc = V(g * .25, -.1, 1).normalize().applyQuaternion(J.Qc), giua = Math.sin(PI * w) * .55, u = e0.multiplyScalar(1 - w).addScaledVector(e1, w).addScaledVector(truoc, giua).normalize().multiplyScalar(Math.max(.20 * k * (1 - w) + .17 * k * w, lerp(l0, l1, w)));
      const cuc = J['cuc' + b].clone().normalize().lerp(v(R.e).applyQuaternion(J.Qc).normalize(), ss(0, .7, w)); J['cuc' + b].copy(cuc); X.ik(vai, u.add(vai), DO.canhTay * k, DO.cangTay * k, cuc, J['khuyu' + b], J['co_tay' + b]); X.tronTay(b, J.Qtay[b].clone(), Q, w, R.cat); J.Qtay[b].copy(thuCoTay(J, b, J.Qtay[b], 1.1, .5)); /* cổ tay hết tầm gập thì bàn tay xoay lệch, lòng tay trượt khỏi chỗ áp: dời cổ tay bù lại, rồi dời dọc pháp tuyến cho lòng tay vừa chạm da, không hở không lún */
      const Qt = J.Qtay[b].clone(), day = V(), vao = ss(.72, 1, w); for (let i = 0; i < 6; i++) { const q0 = V(-g * LONG_X, 0, .060).multiplyScalar(st), bu = q0.clone().applyQuaternion(Q).sub(q0.applyQuaternion(J.Qtay[b])).multiplyScalar(w * w), A = V().copy(u).add(bu).addScaledVector(day, vao), l = A.distanceTo(vai), lo = .17 * k, em = .004 * k, xl = (l - lo) / em; if (xl < 12) A.sub(vai).setLength(lo + em * Math.log1p(Math.exp(xl))).add(vai); /* khuỷu hết tầm gập thì hãm dần */
        X.ik(vai, A, DO.canhTay * k, DO.cangTay * k, cuc, J['khuyu' + b], J['co_tay' + b]); X.tronTay(b, Qt.clone(), Q, w, R.cat); J.Qtay[b].copy(thuCoTay(J, b, J.Qtay[b], 1.1, .5)); if (i === 5) break; if (vao < 1e-6) continue; /* số vòng luôn như nhau, đổi giữa chừng là tay giật */ const c0 = J['co_tay' + b].clone().sub(J.dau).applyQuaternion(iq), c1 = khitLong(Mt, iq.clone().multiply(J.Qtay[b]), c0.clone(), -g, st, nd); day.add(c1.sub(c0).clampLength(0, .02).applyQuaternion(J.Qd)).clampLength(0, .06); }
      if (w > .4) { s.P['k' + b] = 'omMat'; (s.omMat ||= {})[b] = w; } doi = 1; } }
  if (doi) khopPhu(J, X, s.P);
}
