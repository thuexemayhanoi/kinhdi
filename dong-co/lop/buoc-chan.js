// BƯỚC CHÂN (phiên A): quỹ đạo bàn chân, quán tính thân, dáng thân và tay khi đi, chạy, xoay. DienXuat gọi ba hàm này khi tính chân và khi dựng tư thế.
// Lệnh kịch bản: @mang LAN nang=.7 ben=R t= den=   đang xách hay ôm vật nặng (0 nhẹ … 1 rất nặng), ben = L, R hoặc LR (ôm hai tay); vat=thung1: ôm đạo cụ đó trước ngực (gốc ở đáy, rộng lấy từ ts.rong)
import { V, PI, cl, lerp, ss, EASE } from '../../hinh/nen.js';
const HZ = 60, goc = a => ((a + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI;

// bàn chân đang bay, u = 0 rời sàn … 1 chạm sàn. y là độ cao khớp mũi chân, ng > 0 là gót hất lên, ng < 0 là mũi vểnh để gót chạm trước
export function duongChan(b, u, k, san) {
  const d = b.d, h0 = san ? san(b.tu.x, b.tu.z) : 0, h1 = san ? san(b.den.x, b.den.z) : 0, len = h1 > h0 + .02, xuong = h1 < h0 - .02, e = EASE.mem(cl(len ? (u - .17) * 1.24 : xuong ? u * 1.22 : u * 1.04)) /* lên: nhấc rồi mới đưa tới; xuống: đưa qua mép rồi mới hạ */, x = lerp(b.tu.x, b.den.x, e), z = lerp(b.tu.z, b.den.z, e), yaw = b.tu.yaw + goc(b.den.yaw - b.tu.yaw) * e;
  // lên bậc thì nhấc sớm cho mũi chân khỏi vấp mép, xuống bậc thì giữ cao tới khi qua mép
  const nen = lerp(h0, h1, len ? ss(.0, .52, u) : xuong ? ss(.50, 1, u) : e), bac = Math.abs(h1 - h0) > .02 ? .05 : 0;
  let y, ng; if (d.chay) { // chạy: gót cuộn lên gần mông ở nửa đầu, rồi cẳng chân vung ra trước và hạ xuống
    y = d.nhac * k * Math.pow(Math.sin(PI * Math.pow(u, .78)), 1.35); ng = d.roi * ss(-.16, .22, u) * (1 - ss(.38, .84, u)) + d.dat * ss(.62, .90, u);
  } else { y = (d.nhac + bac) * k * Math.pow(Math.sin(PI * Math.pow(u, .80)), 1.1); ng = d.roi * (1 - ss(.04, .56, u)) * ss(-.34, .14, u) + d.dat * ss(.52, .88, u); }
  if (bac) y *= lerp(.35, 1, ss(0, .20, u)) * ss(-.03, .10, u);   // qua bậc phải nhấc cao trong ít giờ: bàn chân tăng tốc rời sàn, không bật lên ngay khung đầu
  return { x, z, yaw, y: nen + y, nen: lerp(h0, h1, e), ng, tru: 0 };
}

// Quán tính: thân trên là con lắc ngược gắn trên hông. Hông hãm thì ngực còn chồm tới rồi mới lắc về; hông đổi hướng thì người ngả vào trong vòng cua.
// Giải sẵn ở 60 Hz từ quỹ đạo hông, nên dựng khung nào trước cũng như nhau. doan = các mốc cắt (dời chỗ tức thì)
export function quanTinh(X, Z, Yw, doan, ma, muot, thang = []) {
  const n = X.length, r = { lac: new Float64Array(n), ngh: new Float64Array(n), tron: new Float64Array(n), x: new Float64Array(n), z: new Float64Array(n) }; if (ma) return r;
  const im = j => thang.some(q => j > (q.t0 - .6) * HZ && j < (q.t1 + 1) * HZ);
  for (let c = 1; c < doan.length; c++) {
    const a = doan[c - 1], b = doan[c], m = b - a; if (m < 8) continue; const tai = (A, j) => A[a + cl(j, 0, m - 1)], f = new Float64Array(m), l = new Float64Array(m);
    for (let j = 0; j < m; j++) { if (im(a + j)) continue; const ax = (tai(X, j + 4) - 2 * tai(X, j) + tai(X, j - 4)) * HZ * HZ / 16, az = (tai(Z, j + 4) - 2 * tai(Z, j) + tai(Z, j - 4)) * HZ * HZ / 16, y = Yw[a + j]; f[j] = ax * Math.sin(y) + az * Math.cos(y); l[j] = ax * Math.cos(y) - az * Math.sin(y); }
    // xoay hay nhích tại chỗ thì hông chỉ lắc theo trọng lượng, không có đà để nghiêng người
    const vt = new Float64Array(m); for (let j = 0; j < m; j++) vt[j] = Math.hypot(tai(X, j + 6) - tai(X, j - 6), tai(Z, j + 6) - tai(Z, j - 6)) * HZ / 12; const di = new Float64Array(m); for (let j = 0; j < m; j++) { let q = 0; for (let i = -24; i <= 24; i += 3) q = Math.max(q, vt[cl(j + i, 0, m - 1)]); di[j] = ss(.22, .55, q); } di.set(muot(di, .1)); for (let j = 0; j < m; j++) { f[j] *= di[j]; l[j] *= di[j]; }
    const fs = muot(f, .05), ls = muot(l, .05), nf = muot(f, .13), nl = muot(l, .16); let p = 0, v = 0, q = 0, w = 0; const W = 7.2, D = 2 * .42 * W, h = 1 / HZ / 2;
    for (let j = 0; j < m; j++) { for (let i = 0; i < 2; i++) { v += h * (-W * W * p - D * v - (fs[j] < 0 ? 2.8 : 1.3) * fs[j]); p += h * v; w += h * (-W * W * q - D * w - .9 * ls[j]); q += h * w; }
      const i = a + j, s = Math.min(m - 1, j + 5); /* nghiêng người có chủ ý đi trước gia tốc một nhịp: muốn đi thì đổ người ra trước, sắp hãm thì ngả lại */ r.tron[i] = .30 * Math.tanh(nf[s] / 9.8 * (nf[s] < 0 ? .55 : .85) / .30); r.lac[i] = .30 * Math.tanh(p / .30); r.ngh[i] = .26 * Math.tanh(nl[s] / 9.8 * .8 / .26) + .5 * q;
      const y = Yw[i], dz = .10 * r.lac[i] + .38 * Math.max(0, r.lac[i] - .07); r.x[i] = Math.sin(y) * dz; r.z[i] = Math.cos(y) * dz; }
  } return r;
}
// mức vật nặng đang mang: [trái, phải, cả hai]
export function mangLuc(T, t) { const r = [0, 0, 0]; for (const q of T.mang || []) { const w = (q.nang ?? .6) * ss(q.t, q.t + .5, t) * (1 - ss((q.den ?? 1e9) - .4, q.den ?? 1e9, t)), i = q.ben === 'L' ? 0 : q.ben === 'R' ? 1 : 2; r[i] = Math.max(r[i], w); } return r; }

// Dáng riêng của từng kiểu đi: cui = khom thân, vs = nhô vai, dau = rụt hay vươn cổ, L/R = tay không cầm gì đặt ở đâu [ra ngoài, cao, trước, độ theo]
const DANG = {
  ronren: { cui: .13, vs: .45, dau: .03, L: [.15, -.30, .24, .9], R: [.13, -.27, .28, .9] },
  so: { cui: .07, vs: .75, dau: -.02, L: [-.08, -.15, .215, .95], R: [-.07, -.30, .215, .95] },
  tham: { cui: .06, vs: .25, dau: -.03, L: [.02, -.16, .40, .9], R: [.12, -.36, .20, .7] },
  lui: { cui: .01, vs: .30, dau: 0, L: [.09, -.33, .18, .6], R: [.09, -.35, .16, .6] },
  ngang: { cui: .03, vs: .25, dau: 0, L: [.10, -.36, .12, .6], R: [.10, -.36, .12, .6] },
  khap: { cui: .05, vs: .1, dau: 0 },
};
function dangKieu(dx, P, t) {
  for (const q of dx.L.duong) { if (t < q.tB - .2 || t > q.t1 + .8) continue; const D = DANG[q.kieu]; if (!D) continue; const w = ss(q.tB - .2, q.tB + .5, t) * (1 - ss(q.t1 + .05, q.t1 + .8, t)); if (w < 1e-4) continue;
    P.sr[0] += D.cui * .7 * w; P.hr[0] += D.cui * .3 * w; P.vs += D.vs * w; P.hd[0] += D.dau * w;
    for (const s of ['L', 'R']) { const a = D[s], d = s === 'L' ? 1 : -1; if (!a || dx.vatCam(s, t)) continue; const nghi = ss(-.30, -.44, P['a' + s][1]); /* chỉ dời tay đang buông, động tác đã khai thì giữ */ const k = a[3] * w * nghi; P['a' + s] = [lerp(P['a' + s][0], d * a[0], k), lerp(P['a' + s][1], a[1], k), lerp(P['a' + s][2], a[2], k)]; P['e' + s] = [lerp(P['e' + s][0], d * .6, k), lerp(P['e' + s][1], -.5, k), lerp(P['e' + s][2], -1, k)]; } }
}
// Dáng thân và tay khi di chuyển. Hông đi trước, ngực trễ một nhịp, tay trễ hơn nữa; đầu giữ gần thăng bằng.
export function dangNguoi(dx, P, t, { tv, pha }) {
  const G = dx.G, T = dx.T, ma = dx.ma_, L = (A, tre = 0) => dx.lay(A, Math.max(0, t - tre)), nga = L(G.nga), w = L(G.w) - .5, c = L(G.chay), di = cl(tv * 9), buocM = tv > .001 || Math.abs(nga) > .01 ? 1 : 0;
  P.sr[0] += nga * .7; P.hr[0] += nga * .3;
  if (ma) { P.hr[1] -= pha * .10 * buocM * Math.min(1, tv * 6 + .3); P.sr[1] += pha * .16 * Math.min(1, tv * 5); P.hr[2] += w * .07 * buocM; P.sr[2] -= w * .06 * buocM; return; }
  dangKieu(dx, P, t); const phaN = L(G.pha, .045), phaT = L(G.pha, .07), wN = L(G.w, .07) - .5;
  P.hr[1] -= pha * lerp(.12, .15, c) * buocM * Math.min(1, tv * 6 + .3); P.sr[1] += phaN * lerp(.21, .34, c) * Math.min(1, tv * 5);
  // hông bên chân nhấc xệ xuống, ngực nghiêng bù lại muộn hơn, đầu giữ thẳng
  P.hr[2] += w * lerp(.13, .10, c); P.sr[2] -= wN * lerp(.11, .05, c); P.hd[2] -= (w - wN) * .05;
  // vai đi trước hông khi xoay
  const xo = goc(dx.lay(G.yaw, Math.min(dx.dai, t + .11)) - dx.lay(G.yaw, t)); P.sr[1] += cl(xo * .55, -.28, .28);
  const tron = L(G.ngoV), lac = L(G.daV), ngh = L(G.nghV); P.hr[0] += tron * (tron < 0 ? .30 : .35); P.sr[0] += tron * (tron < 0 ? .08 : .30) + lac; P.hd[0] += lac * .45; P.hr[2] -= ngh * .45; P.sr[2] -= ngh * .35; P.hd[2] += ngh * .35;
  const khap = dx.L.duong.find(q => q.dauChan && t > q.t0 && t < q.t1 + .2); if (khap) { const s = khap.dauChan === 'L' ? 1 : -1, m = ss(khap.t0, khap.t0 + .5, t) * (1 - ss(khap.t1 - .3, khap.t1 + .2, t)), de = ss(-.05, .24, w * s) * m, lanh = ss(.05, .28, -w * s) * m; /* đứng trên chân đau: người đổ sang bên đó và chúi xuống cho nhanh qua */ P.sr[2] -= s * (.27 * de - .05 * lanh); P.hr[2] -= s * .07 * de; P.hp[0] += s * .035 * de; P.hd[2] += s * .13 * de; P.hr[2] += s * .05 * lanh; /* kéo hông bên đau lên để lê chân qua */ P.sr[0] += .10 * de; P.hp[1] -= .034 * de; }
  const M = mangLuc(T, t), hai = M[2]; if (M[0] || M[1] || hai) { const lech = M[1] - M[0]; /* xách một bên thì thân ngả sang bên kia; ôm trước ngực thì ngả ra sau */ P.sr[2] -= lech * .20; P.hr[2] -= lech * .06; P.hp[0] += lech * .02; P.sr[0] -= hai * .13; P.sr[0] += Math.abs(lech) * .05; P.hp[1] -= (hai + M[0] + M[1]) * .012; P.hd[2] += lech * .09; }
  for (const [i, s] of ['L', 'R'].entries()) {
    const d = s === 'L' ? 1 : -1, cam = !!dx.vatCam(s, t), nang = Math.max(M[i], hai), a = P['a' + s] , e = P['e' + s] = [...P['e' + s]];
    const q = -d * lerp(phaT, 1.15 * Math.tanh(phaT / 1.15), c) /* chạy: biên vung có giới hạn, khuỷu luôn còn gập */, bien = cam && c < .05 ? 0 : lerp(1, .12, nang) * (cam ? .45 : 1), v = q * tv * bien; // tay ngược chân cùng bên
    if (c > .001) { const r = [d * lerp(.060, -.035, ss(-.2, .9, q)), -.285 + .10 * q * bien + .03, .10 + q * tv * bien], k = c * (cam ? .30 : 1); for (let j = 0; j < 3; j++) a[j] = lerp(a[j], r[j], k); e[0] = lerp(e[0], d * .50, c); e[1] = lerp(e[1], -.35, c); e[2] = lerp(e[2], -1, c); if (cam) { if (dx.tra.laDen?.(dx.vatCam(s, t))) { const n = c * ss(-.30, -.42, a[1]); /* chạy thì đèn đưa lên soi đường, không buông dọc đùi */ a[0] = lerp(a[0], d * .02, n); a[1] = lerp(a[1], -.21, n); a[2] = lerp(a[2], .31, n); } a[2] += q * .07 * c; a[1] += q * .04 * c; } }
    const g = 1 - c; a[2] += v * g * (v > 0 ? 1.05 : .9); a[1] += g * (v > 0 ? v * .30 : -v * .12); a[0] += d * (Math.max(0, -v) * .10 - Math.max(0, v) * .08) * g; /* vung tới thì gập khuỷu và khép vào trong, vung lui thì duỗi */
    if (!cam) { a[2] += lac * .55; a[0] += d * (Math.abs(ngh) * .12 + Math.max(0, lac) * .30); a[1] += Math.abs(lac) * .30; } /* chới với lấy thăng bằng */
    if (M[i]) { a[0] = lerp(a[0], d * .085, M[i]); a[1] = lerp(a[1], -.535, M[i]); a[2] = lerp(a[2], .03, M[i]); } if (M[1 - i]) { a[0] += d * .16 * M[1 - i]; a[1] += .05 * M[1 - i]; } }
  // ôm thùng trước ngực: hai cổ tay áp hai mặt bên, không vung; thùng đi theo hai tay (canh-song.khungVat)
  const om = (T.mang || []).find(q => q.vat && t >= q.t - .5 && t < (q.den ?? 1e9)); if (om) { const k = dx.X.k, g = ss(om.t - .5, om.t, t), vx = dx.X.v.vx; for (const s of ['L', 'R']) { const d = s === 'L' ? 1 : -1; P['a' + s] = P['a' + s].map((v, i) => lerp(v, [d * ((om.rong / 2 + .035) / k - vx), -.345, .285][i], g)); P['e' + s] = P['e' + s].map((v, i) => lerp(v, [d * .75, -.7, -.55][i], g)); if (g > .5) { P['o' + s] = 'xuoi'; P['k' + s] = 'mo'; } } }
}
export const omVat = (n, id, t) => (n.T.mang || []).find(q => q.vat === id && t >= q.t && t < (q.den ?? 1e9));
export default {
  ten: 'buoc-chan',
  lenh: { mang(n, { o, t }, cx) { const q = { t, nang: o.nang ?? .6, ben: o.ben || 'LR' }; if (o.vat) { const v = cx.c.vat[o.vat]; if (!v) throw Error('@mang: chưa có @vat ' + o.vat); q.vat = o.vat; q.ben = 'LR'; q.rong = o.rong ?? v.ts?.rong ?? .46; } if (o.den) q.den = cx.gio(o.den); (n.mang ||= []).push(q); return t; } },
};
