// PHẢN ỨNG của người và chuyển động riêng của thực thể. Người: mắt → đầu → vai → hông → chân, lệch nhau chừng một phần mười giây.
import { cl, lerp, ss, nhieu, h1, PI } from '../../../hinh/nen.js';
import { quay, RAD } from './kenh.js';
const r4 = v => +v.toFixed(4), so = (v, k, m) => +(v[k] ?? m);
const nhin = (n, v, tre = .1, nhanh = 1.3) => { if (v.tu) n.nhin.push({ t: r4(v.t + tre), dich: v.tu, nhanh }); };
const net = (n, t, ...L) => L.forEach(([d, ten, k, dai]) => n.net.push({ t: r4(t + d), ten, k, dai })), tho = (n, t, ...L) => L.forEach(([d, nhip, sau]) => n.tho.push({ t: r4(t + d), nhip, sau }));
const ap = (n, t0, t1, cho, ben, vao = .32, ra = .5) => (n.apTay ||= []).push({ t0: r4(t0), t1: r4(t1), cho, ben, vao, ra });
const dang = (n, t, ma, tron, den, ra = .6) => n.dang.push({ t: r4(t), ma, tron, ...(den != null ? { den: r4(den), ra } : {}) });
const buoc = (n, t, D, x, z, o) => { const [a, b] = quay(x, z, D[2] * RAD), q = { t0: r4(t), t1: r4(t + o.dai), den: [r4(D[0] + a), r4(D[1] + b)], kieu: o.kieu || 'lui', yaw: r4(o.yaw ?? D[2]), mat: o.mat ?? D[2] }; if (o.ts) q.ts = o.ts; n.di.push(q); return t + o.dai; };
export const PHAN_UNG = {
  // tay lên bịt miệng, vai co, nín thở rồi thở dồn qua kẽ tay
  chemieng(n, v) { const { t } = v, d = so(v, 'dai', 2.6), m = so(v, 'muc', .8); nhin(n, v); net(n, t, [.08, 'ngac', .7 * m + .2, .14], [.5, 'so', m, .5]); tho(n, t, [.1, 2, .1], [.9, 27, .55]); dang(n, t + .10, 'DT119', .28, t + d); ap(n, t + .08, t + d, 'mieng', v.ben === 'R' ? 'R' : 'L', .36, .42); n.run.push({ t0: r4(t + .5), t1: r4(t + d + .4), k: .45 * m }); return t + d + .6; },
  // hai tay ép chặt tai, mặt nhăn, người gập xuống
  bittai(n, v) { const { t } = v, d = so(v, 'dai', 2.8), m = so(v, 'muc', .8); net(n, t, [.06, 'dau', .8 * m, .15]); tho(n, t, [.1, 4, .3], [.8, 28, .7]); dang(n, t + .08, 'DT110', .24, t + d); ap(n, t + .06, t + d, 'tai', 'LR', .34, .6); n.chop.push({ t0: r4(t + .25), t1: r4(t + d * .6), kieu: 'nham' }); n.run.push({ t0: r4(t + .3), t1: r4(t + d + .3), k: .6 * m }); return t + d + .6; },
  omdau(n, v) { const { t } = v, d = so(v, 'dai', 3), m = so(v, 'muc', .9); net(n, t, [.05, 'kinhhoang', .8 * m, .15]); tho(n, t, [.1, 3, .6], [.7, 30, .8]); dang(n, t + .06, 'DT111', .30, t + d, 1.5); ap(n, t + .06, t + d, 'dau', 'LR', .40, .8); n.run.push({ t0: r4(t + .3), t1: r4(t + d + .5), k: .75 * m }); return t + d + 1.5; },
  // né: đầu và vai giật khỏi nguồn trước, tay che mặt, rồi bước một bước sang bên
  ne(n, v) { const { t } = v, m = so(v, 'muc', .9), D = v.neo(), ben = v.ben === 'R' ? -1 : 1, e = buoc(n, t + .16, D, .42 * ben, -.18, { dai: .62, kieu: 'lui', ts: { buoc: .5, nhip: .31, nhac: .05 } }); n.giat.push({ t: r4(t + .06), k: .7 * m, tay: .1, tu: Array.isArray(v.tu) ? v.tu : undefined }); nhin(n, v, .5, 1.5); net(n, t, [.05, 'kinhhoang', .85 * m, .1], [.8, 'so', .7, .5]); tho(n, t, [.05, 3, .7], [.7, 27, .75]); n.dang.push({ t: r4(t + .05), ma: 'DT112', tron: .15, den: r4(t + .75), ra: .6, ...(ben < 0 ? { lat: 1 } : {}) }); (n.vung ||= []).push({ t: r4(t + .05), dai: 1.3, x: ben, z: -.4, k: m, tay: .15 }); return e + .4; },
  // đang làm gì cũng khựng lại, chỉ còn con mắt động; hơi thở ngưng
  khung(n, v) { const { t } = v, d = so(v, 'dai', 1.8); nhin(n, v, .25, 1.5); net(n, t, [.1, 'langnghe', .9, .15]); tho(n, t, [.05, 1.2, .04], [d, 21, .6]); dang(n, t + .03, 'DT116', .14, t + d, .7); return t + d; },
  nintho(n, v) { const { t } = v, d = so(v, 'dai', 3); net(n, t, [.2, 'langnghe', .8, .4]); tho(n, t, [0, 20, .8], [.9, .8, .03], [d, 32, .95]); dang(n, t + .15, 'DT120', .55, t + d, .7); ap(n, t + .15, t + d, 'mieng', 'R', .6, .7); return t + d + .5; },
  // run nhẹ tới run toàn thân
  run(n, v) { const { t } = v, d = so(v, 'dai', 3), m = so(v, 'muc', .6); n.run.push({ t0: r4(t), t1: r4(t + d), k: m }); (n.runThan ||= []).push({ t0: r4(t), t1: r4(t + d), k: m }); tho(n, t, [.1, 26, .6]); if (m > .7) dang(n, t, 'DT101', .6, t + d); return t + d; },
  // lùi vì sợ: thân ngả trước khi chân kịp bước, tay thủ, mắt không rời nguồn
  lui(n, v) { const { t } = v, D = v.neo(), m = so(v, 'muc', .8), dai = so(v, 'xa', .75), e = buoc(n, t + .22, D, 0, -dai, { dai: Math.max(1.1, dai / .36 * .55), kieu: 'lui' }); nhin(n, v, .02, 1.6); net(n, t, [.1, 'so', .9 * m, .25]); tho(n, t, [.05, 3, .6], [.6, 27, .7]); dang(n, t + .05, 'DT118', .30, e + .5, .8); (n.vung ||= []).push({ t: r4(t + .04), dai: .9, x: 0, z: -1, k: .6 * m, tay: .2 }); return e + .2; },
  // áp tai vào tường hoặc cửa; gần như không thở
  nghetuong(n, v) { const { t } = v, d = so(v, 'dai', 3); n.dang.push({ t: r4(t), ma: 'DT115', tron: .9, den: r4(t + d), ra: .7, ...(v.ben === 'R' ? { lat: 1 } : {}) }); net(n, t, [.5, 'langnghe', 1, .5]); tho(n, t, [.6, 5, .08], [d, 18, .5]); n.chop.push({ t0: r4(t + 1), t1: r4(t + Math.min(d, 2.1)), kieu: 'nham' }); return t + d + .5; },
  // ghé mắt nhìn khe cửa: gối chùng, đầu nghiêng, một mắt vào khe
  nhinkhe(n, v) { const { t } = v, d = so(v, 'dai', 3); if (v.tu) n.nhin.push({ t: r4(t + .2), dich: v.tu, nhanh: .8 }); n.dang.push({ t: r4(t), ma: 'DT114', tron: .8, den: r4(t + d), ra: .5, ...(v.ben === 'R' ? { lat: 1 } : {}) }); net(n, t, [.3, 'nghi', .8, .5]); tho(n, t, [.4, 9, .12], [d, 20, .6]); return t + d + .4; },
  // cúi thấp mà đi: chỉ đặt thế, đường đi khai bằng @di kieu=ronren
  lan(n, v) { const { t } = v, d = so(v, 'dai', 3); dang(n, t, 'DT113', .5, t + d, .6); net(n, t, [.1, 'so', .6, .4]); tho(n, t, [.2, 20, .4]); return t; },
  // hoảng tìm lối thoát: đầu quét nhanh qua các điểm, vai và hông theo, tay quờ
  hoang(n, v, cx) { const { t } = v, d = so(v, 'dai', 2.8), P = String(v.diem || '').split(';').filter(Boolean); P.forEach((p, i) => n.nhin.push({ t: r4(t + .05 + d * i / P.length + .07 * h1(i + t)), dich: cx.dich(p), nhanh: 1.7 })); net(n, t, [0, 'kinhhoang', .85, .2]); tho(n, t, [0, 34, .95]); dang(n, t, 'DT117', .3, t + d, .6); n.run.push({ t0: r4(t), t1: r4(t + d + 1), k: .6 }); return t + d; },
};
// loạng choạng hoặc vấp nhẹ: chân bước đuổi theo trọng tâm, hai tay quạt giữ thăng bằng, thân lắc tắt dần
export function nguLucGiu(n, kieu, t, N, k, o, cx, nv) {
  const D = N.dat, ts = { buoc: .46, nhip: .32, nhac: .055, nga: .05, ha: .05, deu: .5, bay: .66 }; for (const q of n.di) if (q.t1 > t + .02 && q.t0 < t) throw Error(`@nga ${kieu} giữa lúc còn đang @di: cho đoạn đi kết thúc trước ${t.toFixed(2)} s`);
  const L = kieu === 'vap' ? [[.02, .34, .30], [0, .80, .40]] : [[.30, .20, .36], [-.16, .50, .46], [.05, .68, .42]]; let u = t + .10; for (const [x, z, d] of L) { const [a, b] = quay(x * k, z * k, D[2] * RAD); n.di.push({ t0: r4(u), t1: r4(u + d * 1.35), den: [r4(D[0] + a), r4(D[1] + b)], kieu: 'voi', yaw: D[2], mat: D[2], ts }); u += d * 1.35; }
  (n.vung ||= []).push(kieu === 'vap' ? { t: r4(t), dai: 1.9, x: .1, z: 1.25, k: 1 } : { t: r4(t), dai: 2.6, x: .9, z: .8, k: 1.1 }); n.net.push({ t: r4(t + .05), ten: 'ngac', k: .85, dai: .1 }, { t: r4(t + 1.1), ten: 'so', k: .5, dai: .6 }); n.tho.push({ t: r4(t + .05), nhip: 3, sau: .5 }, { t: r4(t + 1), nhip: 25, sau: .7 }); cx.su({ t: r4(t), loai: 'vap', ai: nv }); return Math.max(u, t + 1.9);
}
// văng thân rồi lấy lại thăng bằng: hông theo đà, ngực bù ngược trễ hơn, tay quạt vòng, tắt dần
function vung(P, q, u) {
  const e = Math.exp(-u / (q.dai * .42)) * ss(0, .10, u) * (1 - ss(q.dai * .8, q.dai, u)) * q.k, w = 2 * PI / (q.dai * .62), s = Math.sin(w * u), c = Math.sin(w * (u - .11)), g = Math.sin(w * (u - .18));
  P.hp[0] += .11 * q.x * s * e; P.hp[2] += .07 * q.z * s * e; P.hp[1] -= .11 * e; P.hr[0] += .40 * q.z * s * e; P.hr[2] -= .30 * q.x * s * e; P.sr[0] += .48 * q.z * c * e; P.sr[2] -= .50 * q.x * c * e; P.sr[1] += .30 * g * e; P.hd[0] -= .55 * q.z * g * e; P.hd[2] += .42 * q.x * g * e;
  const et = e * (q.tay ?? 1); for (const [b, d] of [['L', 1], ['R', -1]]) { const e = et, a = w * u * 1.15 + (d > 0 ? 0 : 1.9); P['a' + b][0] += d * (.26 + .06 * Math.cos(a)) * e; P['a' + b][1] += (.33 + .17 * Math.sin(a)) * e; P['a' + b][2] += (.10 * q.z + .20 * Math.cos(a)) * e; P['e' + b] = [lerp(P['e' + b][0], d * .6, e), lerp(P['e' + b][1], -.8, e), lerp(P['e' + b][2], -.5, e)]; }
}
// giật mình có hướng: đầu rụt và quay khỏi nguồn trước, vai gần nguồn nhô và xoay che, hông văng ra sau cùng. Cộng thêm vào phần giật sẵn có
export function giatHuong(dx, c) {
  if (dx.ma_) return; const { P, t, x, z, yaw } = c; for (const g of dx.T.giat || []) { const u = t - g.t; if (u < 0 || u > 1.8) continue; const k = g.k ?? 1, bao = (tre, len, tat) => ss(0, len, u - tre) * Math.exp(-Math.max(0, u - tre - len) / tat) * k, d0 = bao(0, .08, .30), v0 = bao(.05, .10, .40), h0 = bao(.11, .13, .45); let lx = 0, lz = -.6; if (g.tu) { const dx0 = x - g.tu[0], dz0 = z - g.tu[2], l = Math.hypot(dx0, dz0) || 1; [lx, lz] = quay(dx0 / l, dz0 / l, -yaw); }
    // phần giật gốc trong dien-xuat.js đẩy đầu, ngực, hông cùng một lúc: dời phần ngực trễ 0,05 s, phần hông trễ 0,11 s cho đúng thứ tự đầu → vai → hông
    const goc = (v, x = v < 0 ? 0 : ss(0, .085, v) * Math.exp(-Math.max(0, v - .085) / .48) * k) => x, a0 = goc(u), lv = goc(u - .05) - a0, lh = goc(u - .11) - a0; P.sr[0] -= .07 * lv; if (g.tu) { P.hp[0] += .05 * lx * lh; P.hp[2] += .05 * lz * lh; }
    P.hd[0] -= .10 * lz * d0 * -1; P.hd[2] -= .16 * lx * d0; P.sr[0] += .13 * lz * v0; P.sr[2] -= .12 * lx * v0; P.sr[1] += .16 * lx * v0; P.hr[1] += .07 * lx * h0; P.hp[0] += .030 * lx * h0; P.hp[2] += .030 * lz * h0;
    for (const [b, d] of [['L', 1], ['R', -1]]) { if (dx.vatCam(b, t)) continue; const gan = cl(.5 - d * lx * .5) /* tay phía nguồn */, a = v0 * (.35 + .65 * gan) * (g.tay ?? 1); P['a' + b][0] -= d * .09 * a; P['a' + b][1] += .30 * a; P['a' + b][2] += .20 * a; P['e' + b] = [lerp(P['e' + b][0], d * .6, .6 * a), lerp(P['e' + b][1], -1, .6 * a), P['e' + b][2]]; } }
}
// phần HẠ hông của cú giật: làm ở `giai`, vì sau lớp `truoc` độ cao hông còn bị tính lại
export function giatHa(dx, c) { if (dx.ma_) return; for (const g of dx.T.giat || []) { const u = c.t - g.t; if (u < 0 || u > 2.6) continue; const a = (v, L, tat) => v < 0 ? 0 : ss(0, L, v) * Math.exp(-Math.max(0, v - L) / tat) * (g.k ?? 1); c.P.hp[1] += .035 * (a(u, .085, .48) - a(u - .11, .085, .48)) - .020 * a(u - .11, .13, .45); } }
// phần cộng thêm vào thế đứng: văng thân, run cả người, thực thể
export function phanTruoc(dx, c) {
  const T = dx.T, { P, t } = c; if (!dx.ma_) for (const b of ['L', 'R']) { const a = P['a' + b], l = Math.hypot(...a), R = .215; if (l < R) { const v = [a[0], a[1] - .05, a[2] + .12], m = Math.hypot(...v), d = (R - l) * (R - l) / R + (R - l) * .55; P['a' + b] = a.map((x, i) => x + v[i] / m * d); } } /* hai dáng tay trộn nhau có lúc kéo cổ tay sát vai, khuỷu gập quá tầm: đẩy bàn tay vòng ra trước */
  for (const q of T.vung || []) { const u = t - q.t; if (u > 0 && u < q.dai) vung(P, q, u); }
  for (const q of T.runThan || []) { const w = q.k * ss(q.t0, q.t0 + .5, t) * (1 - ss(q.t1 - .5, q.t1, t)); if (w <= 0) continue; const f = (a, i) => nhieu(t * a, i + dx.sd) * w; P.hp[1] += f(13, 41) * .003; P.sr[0] += f(12, 42) * .010; P.sr[2] += f(14, 43) * .009; P.hr[0] += f(11, 44) * .004; for (const b of ['L', 'R']) { P['a' + b][0] += f(15, b === 'L' ? 45 : 46) * .006; P['a' + b][1] += f(16, b === 'L' ? 47 : 48) * .006; } }
  for (const q of T.thuc || []) { if (t < q.t || t > q.t1) continue; const u = t - q.t, w = ss(0, .4, u) * (1 - ss(q.t1 - .4, q.t1, t)) * q.k;
    if (q.kieu === 'troi') { P.hp[1] += .012 * Math.sin(u * 1.1) * w; P.sr[2] += .02 * Math.sin(u * .7 + 1) * w; for (const b of ['L', 'R']) { P['a' + b][1] -= .02 * w; P['a' + b][2] -= .05 * w; } P.hr[0] += .05 * w; }   // không có nhịp bước, người hơi ngả, tay trễ lại sau
    else if (q.kieu === 'cham') { P.sr[0] += .10 * w * ss(0, q.t1 - q.t, u); P.hd[2] += .25 * w * ss(0, q.t1 - q.t, u); }
    else if (q.kieu === 'khung') { const i = Math.floor(u / .55), a = h1(i * 3.7 + dx.sd) - .5, b = h1((i - 1) * 3.7 + dx.sd) - .5, e = ss(0, .07, u - i * .55), v = lerp(b, a, e); P.hd[2] += .5 * v * w; P.hd[1] += .35 * v * w; P.sr[1] += .22 * (h1(i * 5.1) - .5) * e * w; P.vs += Math.abs(v) * .8 * w; }   // đứng khựng từng nấc rồi vọt sang nấc sau trong 0,07 s
    else if (q.kieu === 'theodoi') { P.hd[0] += .06 * w; } }
}
