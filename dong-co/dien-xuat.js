// DIỄN XUẤT: đổi track của một người (đi, xoay, nhìn, chạm, sợ…) thành tư thế xương ở mọi thời điểm.
// Ba việc khó làm ở đây: bàn chân khóa vào sàn theo bước đã lập; mắt đi trước đầu, đầu trước vai, vai trước hông; tay bám đúng điểm trên đạo cụ.
// Chạy được trong Node. Mọi thứ tính sẵn ở nhịp 60 Hz rồi nội suy, nên quay khung nào trước cũng ra cùng kết quả.
import { chayLop } from './lop/kho.js';
import { THREE, V, PI, TAU, cl, lerp, ss, EASE, nhieu, h1, bam } from '../hinh/nen.js';
import { Xuong, guong, DUNG, day, tronP, DO } from '../hinh/nguoi/xuong.js';
import { kepThan, gocMatCa, gocHong, thuCoTay, dayKhoiThan, kheDen, khopPhu, GIOI_HAN } from '../hinh/nguoi/khop.js';
import { quanTinh, duongChan, dangNguoi } from './lop/buoc-chan.js';
import { layNet, tronNet } from '../hinh/nguoi/net.js';
import { lucKhoa } from '../do-vat/tien-ich.js';
export const HZ = 60, RAD = PI / 180;
// buoc: dài một bước (m, người cao 1.76); nhip: giây mỗi bước; bay: phần thời gian chân rời sàn (> 1 = có pha bay); nhac: nhấc cao; ha: khuỵu gối; nga: ngả thân (rad)
// deu: 1 = người trôi đều, 0 = dồn hẳn lên chân trụ rồi mới đi; dat: góc mũi chân lúc chạm (dương = mũi trước); roi: góc gót hất lên lúc rời sàn; tay: biên vung tay
// thêm: chay = bước chạy; gap = đà trước khi dừng; khuyu = độ gập tay khi chạy; lech = khập khiễng (phần nhịp và sải bớt đi ở chân đau); ngang = mũi chân giữ hướng nhìn khi đi ngang
export const DANG_DI = {
  thuong: { buoc: .60, nhip: .56, bay: .74, nhac: .052, ha: .004, nga: .05, deu: .88, dat: -.27, roi: .95, tay: .21, rong: .066 },
  cham: { buoc: .46, nhip: .74, bay: .66, nhac: .046, ha: .010, nga: .05, deu: .70, dat: -.19, roi: .70, tay: .12, rong: .08 },
  nhanh: { buoc: .74, nhip: .45, bay: .78, nhac: .06, ha: .022, nga: .07, deu: .90, dat: -.32, roi: 1.05, tay: .30, rong: .062 },
  ronren: { buoc: .36, nhip: .86, bay: .54, nhac: .125, ha: .046, nga: .06, deu: .24, dat: .30, roi: .70, tay: .04, rong: .088 },
  so: { buoc: .34, nhip: .60, bay: .62, nhac: .04, ha: .045, nga: .015, deu: .55, dat: .04, roi: .40, tay: .03, rong: .10 },
  tham: { buoc: .38, nhip: .92, bay: .56, nhac: .05, ha: .024, nga: .05, deu: .30, dat: .05, roi: .45, tay: .03, rong: .095 },
  lui: { buoc: .32, nhip: .62, bay: .64, nhac: .050, ha: .020, nga: -.035, deu: .46, dat: .30, roi: .10, tay: .05, rong: .10 },
  ngang: { buoc: .30, nhip: .62, bay: .62, nhac: .040, ha: .026, nga: .02, deu: .55, dat: .04, roi: .20, tay: .02, rong: .09, ngang: 1 },
  khap: { buoc: .44, nhip: .62, bay: .68, nhac: .035, ha: .018, nga: .05, deu: .62, dat: -.10, roi: .55, tay: .10, rong: .09, lech: .44 },
  voi: { buoc: .80, nhip: .40, bay: .84, nhac: .075, ha: .030, nga: .11, deu: .92, dat: -.26, roi: 1.1, tay: .36, rong: .06 },
  chay: { buoc: 1.02, nhip: .335, bay: 1.28, nhac: .24, ha: .030, nga: .25, deu: .96, dat: -.06, roi: 1.5, tay: .24, rong: .042, chay: 1, khuyu: 1 },
  hoang: { buoc: 1.10, nhip: .295, bay: 1.26, nhac: .25, ha: .038, nga: .30, deu: .96, dat: -.03, roi: 1.45, tay: .29, rong: .055, chay: 1, khuyu: .85, hoang: 1 },
  bac: { buoc: .34, nhip: .78, bay: .66, nhac: .065, ha: .014, nga: .05, deu: .55, dat: -.04, roi: .55, tay: .09, rong: .085 },
  le: { buoc: .26, nhip: .70, bay: .60, nhac: .018, ha: .035, nga: .06, deu: .5, dat: 0, roi: .08, tay: .02, rong: .09 },
  ma: { buoc: .34, nhip: 1.05, bay: .66, nhac: .03, ha: 0, nga: .0, deu: 1, dat: 0, roi: .1, tay: 0, rong: .05 },
};
// nội suy bậc ba qua bốn mẫu 60 Hz: bàn chân chạy vung tới 9 m/s, nối thẳng từng mẫu thì gối giật theo từng nhịp 1/60 s
const noi3 = (a, b, c, d, u) => b + .5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)));
const goc = a => ((a + PI) % TAU + TAU) % TAU - PI;                       // về khoảng −π..π
const xoayXZ = (x, z, y) => [x * Math.cos(y) + z * Math.sin(y), -x * Math.sin(y) + z * Math.cos(y)];
const lamMuot = (A, s, cat) => { const n = A.length, W = s * HZ; if (cat?.length) { const B = new Float64Array(n), M = [0, ...cat.filter(c => c > 0 && c < n), n]; for (let i = 1; i < M.length; i++) if (M[i] > M[i - 1]) { const q = A.slice(M[i - 1], M[i]); B.set(cat.tho?.has(M[i - 1]) ? q : lamMuot(q, s), M[i - 1]); } return B; } if (W < .3) return A; const r = Math.ceil(W * 2.6), w = []; let tg = 0; for (let i = -r; i <= r; i++) { const g = Math.exp(-(i * i) / (2 * W * W)); w.push(g); tg += g; } const B = new Float64Array(n); for (let k = 0; k < n; k++) { let t = 0; for (let i = -r; i <= r; i++) t += w[i + r] * A[cl(k + i, 0, n - 1)]; B[k] = t / tg; } return B; };

export { lucKhoa };

// xoay bàn chân quanh khớp ngón (mũi đứng yên, gót đi)
const quanhMui = (f, yaw, k) => { const r = DO.muiChan * k; return { x: f.x + (Math.sin(f.yaw) - Math.sin(yaw)) * r, z: f.z + (Math.cos(f.yaw) - Math.cos(yaw)) * r, yaw }; };
// đổi hướng gấp lúc bắt đầu đi: quay người tại chỗ trước (góc, giây), phần còn lại mới xoay trong bước đầu
export const quayTruoc = (lech, lui) => { const nguong = lui ? .9 : 1.2, chua = lui ? .45 : .65; if (Math.abs(lech) <= nguong) return [0, 0]; const a = lech - Math.sign(lech) * chua; return [a, Math.max(.45, Math.abs(a) * .40)]; };
// Các chỗ đặt chân dọc đường đi, tính bằng mét từ đầu đường. Đường phẳng: chia đều. Chạy: hai bước đầu ngắn để lấy đà, hai bước cuối ngắn dần để hãm.
// Có bậc hay vật phải bước qua: mỗi mặt bậc hẹp một bàn chân ở giữa bậc, mép thềm không bao giờ nằm dưới bàn chân.
const KHAC = (d, i, N) => !d.chay ? 1 : i === 1 ? .62 : i === 2 ? .86 : i === N ? .58 : i === N - 1 ? .84 : 1;
export function tramBuoc(tong, d, k, cao, vuot) {
  const b = d.buoc * k; if (!cao && !vuot) { const n0 = d.chay ? 1.1 : 0, N = Math.max(1, Math.round(tong / b + n0)), w = Array.from({ length: N }, (_, i) => KHAC(d, i + 1, N)), g = w.reduce((a, c) => a + c, 0); let s = 0; const S = w.map((c, i) => ({ s: i === N - 1 ? tong : s += tong * c / g })); return d.ngang ? S.flatMap((q, i) => i < N - 1 ? [q, { ...q }] : [q]) /* đi ngang: chân sau khép lại cạnh chân trước, không bắt chéo */ : S; }
  // các đoạn phẳng [đầu, cuối] trên đường đi
  const M = [], D = .01; let a = 0, h = cao ? cao(0) : 0; for (let s = D; s <= tong + 1e-9; s += D) { const q = cao ? cao(Math.min(s, tong)) : 0; if (Math.abs(q - h) > .02) { M.push([a, s]); a = s; h = q; } } M.push([a, tong]);
  if (vuot) { const i = M.findIndex(q => vuot.s > q[0] && vuot.s < q[1]); if (i >= 0) { const [p, q] = M[i]; M.splice(i, 1, [p, vuot.s - vuot.day / 2 - .05], [vuot.s + vuot.day / 2 + .05, q]); M[i].qua = 1; } }
  const S = [], truoc = .15 * k, sau = .17 * k; let s0 = 0; // mũi chân cách mép trước, gót cách mép sau
  M.forEach(([p, q, ], i) => { const cuoi = i === M.length - 1, hep = q - p < b * 1.05 && i && !cuoi, dau = i ? p + sau : 0, het = cuoi ? tong : q - truoc; if (hep) { S.push({ s: (p + q) / 2 - .02 * k }); s0 = (p + q) / 2; return; } if (i) { S.push({ s: Math.min(dau, het) }); s0 = dau; } const l = het - s0; if (l > .08) { const n = Math.max(1, Math.round(l / b)); for (let j = 1; j <= n; j++) S.push({ s: s0 + l * j / n }); s0 = het; } });
  if (vuot) for (let i = 0; i < S.length; i++) { const t = i ? S[i - 1].s : 0, z = i > 1 ? S[i - 2].s : 0; if (S[i].s > vuot.s && (t < vuot.s || z < vuot.s)) S[i].nhac = vuot.cao + .075; }
  S[S.length - 1].s = tong; return S;
}
// trạm bước trên một đường cụ thể: đọc độ cao sàn dọc đường và vật phải bước qua
const tramTren = (taiS, tong, d, k, san, vat) => {
  const cao = san && (q => san(...taiS(q))), coBac = !!cao && Array.from({ length: Math.ceil(tong / .02) + 1 }, (_, i) => cao(i * .02)).some(q => Math.abs(q - cao(0)) > .02); let vuot = null;
  if (vat) { let m = 9, s = 0; for (let q = 0; q <= tong; q += .02) { const p = taiS(q), l = Math.hypot(p[0] - vat[0], p[1] - vat[1]); if (l < m) { m = l; s = q; } } vuot = { s, cao: vat[2] ?? .2, day: vat[3] ?? .2 }; }
  return { S: tramBuoc(tong, d, k, coBac ? cao : null, vuot), coBac, vuot };
};
export const soBuoc = (pts, d, k, san, vat) => { const doan = []; let tong = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); doan.push([tong, l]); tong += l; } return tramTren(s => { s = cl(s, 0, tong); let i = doan.length - 1; while (i > 0 && s < doan[i][0]) i--; const u = doan[i][1] ? (s - doan[i][0]) / doan[i][1] : 0; return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]; }, tong, d, k, san, vat).S.length; };
// giờ cần cho một đoạn đi, dùng chung với bộ biên dịch
export const gioDi = (d, N) => (N + 1) * d.nhip + (d.chay ? .55 * d.nhip : 0);
// ——— lập bước ———
// Trả { buoc: [{ ben, t0, t1, tu, den, d }], goc: [[t, yaw rad, t2, yaw2]], duong: [...] }. `tu/den` = { x, z, yaw } của bàn chân phẳng trên sàn.
export function lapBuoc(track, k = 1, san = null, ma = false) {
  const [x0, z0, y0 = 0] = track.dat, yaw0 = y0 * RAD, B = [], Y = [], D = [], loi = [];
  const rong = .10 * k, chanO = (cx, cz, yaw, ben, r = rong, truoc = 0) => { const s = ben === 'L' ? 1 : -1, [dx, dz] = xoayXZ(s * r, truoc, yaw); return { x: cx + dx, z: cz + dz, yaw: yaw + s * .16 }; };
  let P = [x0, z0], yaw = yaw0, chan = { L: chanO(x0, z0, yaw0, 'L', rong, .02), R: chanO(x0, z0, yaw0, 'R', rong, -.02) }, tc = -1e9; const dau = { L: { ...chan.L }, R: { ...chan.R } }, nhay = [];
  const them = (ben, t0, t1, den, d, loai) => { B.push({ ben, t0, t1, tu: { ...chan[ben] }, den, d, loai }); chan[ben] = den; };
  const viec = [...(track.di || []).map(v => ({ ...v, v: 'di' })), ...(track.xoay || []).map(v => ({ ...v, v: 'xoay' })), ...(track.nhayCho || []).map(v => ({ ...v, t0: v.t, v: 'nhay' }))].sort((a, b) => a.t0 - b.t0);
  // xoay tại chỗ: chân phía trong mở trước, chân ngoài vòng theo, hông quay theo từng chân đặt xuống. Góc nhỏ 2 bước, quá 100° 3 bước, quá 150° 4 bước nếu đủ giờ
  const XOAY = [], xoayCho = (t0, t1, den) => { const dy = goc(den - yaw), g = Math.abs(dy) / RAD, T = t1 - t0, m = g > 150 && T > 1.05 ? 4 : g > 100 && T > .8 ? 3 : 2, ph = { 2: [.72, 1], 3: [.46, .92, 1], 4: [.34, .68, 1, 1] }[m], than = { 2: [.46, 1], 3: [.28, .64, 1], 4: [.20, .48, .78, 1] }[m] /* hông quay chậm hơn bàn chân: khớp hông chỉ vặn được chừng 45° */, dt = T / m, nho = ss(8, 50, g), d = { ...DANG_DI.cham, nhac: .022 + .026 * nho, dat: .05, roi: .18 + .30 * nho, ha: .010 + .014 * nho };
    let ben = dy > 0 ? 'L' : 'R'; const y0 = yaw, lau = m === 2 ? .84 : .90; let tr = [Math.max(0, t0 - .05), yaw]; for (let i = 0; i < m; i++) { const a = t0 + i * dt, e = a + lau * dt, y = y0 + dy * ph[i]; them(ben, a, e, chanO(P[0], P[1], y, ben, rong, i >= m - 1 ? (ben === 'L' ? .015 : -.015) : 0), d, 'xoay'); const yt = y0 + dy * than[i], te = i === m - 1 ? e - dt * .05 : e + dt * .04; if (!ma) Y.push([tr[0], tr[1], te, yt]); tr = [te, yt]; ben = ben === 'L' ? 'R' : 'L'; } if (ma) Y.push([Math.max(0, t0 - .06), y0, t1 - T / m * .2, yaw + dy]); /* thực thể quay đều một mạch, không theo chân */ XOAY.push({ t0, t1, dy, d }); yaw += dy; };
  for (const v of viec) {
    // dời chỗ tức thì (lúc cắt cảnh hoặc lúc bị che): không có bước chân, không làm mượt qua mốc này
    if (v.v === 'nhay') { P = v.dat.slice(0, 2); const y = (v.dat[2] ?? yaw / RAD) * RAD; Y.push([v.t - 1e-4, yaw, v.t - 1e-6, yaw + goc(y - yaw)]); yaw += goc(y - yaw); chan = { L: chanO(...P, yaw, 'L', rong, .02), R: chanO(...P, yaw, 'R', rong, -.02) }; nhay.push({ t: v.t, L: chan.L, R: chan.R }); tc = Math.max(tc, v.t); continue; }
    if (v.t0 < tc - 1e-6) loi.push(`chuyển động chồng thời gian tại ${v.t0.toFixed(2)} s (việc trước xong lúc ${tc.toFixed(2)} s)`);
    if (v.v === 'xoay') { const dy = goc(v.yaw * RAD - yaw), t1 = v.t1 ?? v.t0 + Math.max(.5, Math.abs(dy) * .42); xoayCho(v.t0, t1, yaw + dy); tc = t1; continue; }
    const d = { ...(DANG_DI[v.kieu || 'thuong'] || (loi.push('kiểu đi lạ ' + v.kieu), DANG_DI.thuong)), ...(v.ts || {}) }, lui = v.kieu === 'lui' || v.lui;
    const pts = [P, ...(v.qua || []), v.den], doan = []; let tong = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); doan.push([tong, l]); tong += l; }
    if (tong < .02) continue;
    const thang = s => { s = cl(s, 0, tong); let i = doan.length - 1; while (i > 0 && s < doan[i][0]) i--; const u = doan[i][1] ? (s - doan[i][0]) / doan[i][1] : 0; return [lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]; };
    // góc ngoặt được bo tròn (chạy bo rộng hơn): không ai rẽ gãy khúc
    const taiS = s => { s = cl(s, 0, tong); const r = doan.length < 2 || d.ngang ? 0 : Math.min(d.chay ? .55 : .14, s, tong - s); if (r < .01) return thang(s); const q = [0, 0]; for (let i = -2; i <= 2; i++) { const p = thang(s + r * i / 2); q[0] += p[0] / 5; q[1] += p[1] / 5; } return q; };
    const tamH = d.chay ? .32 : .16, huongS = s => { const a = taiS(s - tamH), b = taiS(s + tamH); return Math.atan2(b[0] - a[0], b[1] - a[1]) + (lui ? PI : 0); };
    const giuMat = v.mat != null ? v.mat * RAD : d.ngang ? yaw : null, y1 = v.yaw != null ? v.yaw * RAD : giuMat ?? huongS(tong), yS = s => giuMat ?? huongS(s);
    const { S: S0, coBac, vuot } = tramTren(taiS, tong, d, k, san, v.vuot); let S = S0; const N = S.length, nB = N + 1, tongN = gioDi(d, N) / d.nhip;
    const [qa, qt] = (r => v.t1 != null && v.t1 - v.t0 - r[1] < tongN * d.nhip * .8 ? [0, 0] : r)(quayTruoc(goc(yS(0) - yaw), lui)), tt0 = v.t0; /* mốc kết thúc cố định mà không đủ giờ thì xoay ngay trong bước, không dồn nhịp */ if (qa) { xoayCho(v.t0, v.t0 + qt, yaw + qa); v.t0 += qt; }
    const t1 = v.t1 ?? v.t0 + tongN * d.nhip, nhip = (t1 - v.t0) / tongN; if (nhip < d.nhip * .55 || nhip > d.nhip * 2.2) loi.push(`nhịp bước ${nhip.toFixed(2)} s khác thường cho kiểu ${v.kieu || 'thuong'} tại ${v.t0} s`);
    const lech0 = goc(yS(0) - yaw); if (lui && Math.abs(lech0 + qa) > 1.9) loi.push(`lùi ngược hướng tại ${v.t0} s: người đang quay mặt về phía đích`);
    // đổi hướng lớn lúc bắt đầu: bước xoay người ngay trong bước đầu
    const hx = (s) => { const u = ss(0, Math.min(tong * .6, .5), s); const q = yaw + lech0 * u + goc(yS(s) - yS(0)) * u; return s > tong - 1e-6 ? yaw + goc(y1 - yaw) : q; };
    const [fx, fz] = d.ngang ? (p => { const q = thang(Math.min(.3, tong)), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [-(q[0] - p[0]) / l, -(q[1] - p[1]) / l]; })(thang(0)) /* đi ngang: chân phía đích mở trước */ : xoayXZ(0, 1, yS(0)), tien = f => (f.x - P[0]) * fx * (lui ? -1 : 1) + (f.z - P[1]) * fz * (lui ? -1 : 1);
    let ben = v.chan || (tien(chan.L) < tien(chan.R) - .01 ? 'L' : 'R'); const nhipN = v.nhip || [], dauK = d.lech ? v.dauChan || 'L' : null;
    // khập khiễng: bước trong lúc đứng trên chân đau thì vội và ngắn
    const nang = i => dauK && ((i % 2 ? ben : ben === 'L' ? 'R' : 'L') !== dauK) ? 1 - d.lech : 1, ben0 = ben, NK = Array.from({ length: nB + 1 }, (_, i) => nang(i)); if (dauK && !coBac && !vuot) { let g = 0; const w = S.map((_, i) => g += .5 + .5 * NK[i + 1]); S = w.map(c => ({ s: c / g * tong })); }
    const gio = Array.from({ length: nB }, (_, i) => (nhipN[i] || 1) * (S[Math.min(i, N - 1)].nhac && i < N ? 1.75 : 1) /* bước qua vật thì chậm lại */ * (d.chay ? i === 0 ? 1.3 : i === nB - 1 ? 1.25 : 1 : 1) * (NK[i + 1] < 1 ? 1 - d.lech * .75 : 1 + (dauK ? d.lech * .75 : 0))), tgN = gio.reduce((a, b) => a + b, 0); let t = v.t0; const moc = [[t, 0]];
    for (let i = 1; i <= nB; i++) {
      const dt = (t1 - v.t0) * gio[i - 1] / tgN, q = S[Math.min(i, N) - 1], s = q.s, c = taiS(s), g = hx(s), cuoi = i >= N, bay = !d.chay ? d.bay : i === 1 ? .82 : i === 2 ? 1.12 : i === N ? 1.04 : i === nB ? .74 : d.bay, dung = d.chay ? [.10, -.13] : lui ? [-.02, .02] : [.02, -.02], dd = { ...d, ...(q.nhac && i <= N ? { nhac: Math.max(d.nhac, q.nhac) } : {}), ...(dauK && ben === dauK && !cuoi ? { nhac: .022, roi: .22, dat: -.02 } : {}) /* chân đau gần như không gập gối, lê sát sàn */, ...(d.chay && (i === 1 || cuoi) ? { nhac: d.nhac * (i === nB ? .28 : .6), roi: d.roi * (i === nB ? .5 : .8), dat: cuoi ? -.22 : d.dat } : {}) };
      const den = chanO(c[0], c[1], g, ben, (cuoi ? .10 : d.rong) * k, i === nB ? dung[1] * k : cuoi ? dung[0] * k : 0); them(ben, t + dt * (1 - bay) * .5, t + dt * (1 - bay) * .5 + dt * bay, den, dd, 'di'); t += dt; moc.push([t - dt * .15, s]); if (i === 1 && v.don) B[B.length - 1].don = v.don; ben = ben === 'L' ? 'R' : 'L';
    }
    D.push({ t0: tt0, tB: v.t0, t1, moc, mocHong: moc.map(([t, s], i) => [i === nB ? t - (t - moc[i - 1][0]) * .3 : t, i && i <= N ? (s + moc[i - 1][1]) / 2 : s]), taiS, d, tong, kieu: v.kieu || 'thuong', dauChan: dauK }); /* lúc chân trước chạm sàn hông ở GIỮA hai bàn chân; đặt hông ngay trên chân trước thì chân sau căng hết và hông tụt như ngồi xổm */
    const yA = []; for (let i = 0; i < moc.length; i++) yA.push([moc[i][0], hx(moc[i][1])]); for (let i = 1; i < yA.length; i++) Y.push([yA[i - 1][0], yA[i - 1][1], yA[i][0], yA[i][1]]);
    P = [...v.den]; yaw = yA[yA.length - 1][1]; tc = t1;
  }
  // hông chỉ xoay được chừng 45° so với bàn chân: chân đặt xuống quá tầm thì đặt thiếu rồi xoay nốt trên mũi bàn chân khi thân theo kịp; chân sau bị vặn thì xoay gót trước khi nhấc
  const xoayMui = [], TAM = 32 * RAD, yL = t => { let y = yaw0; for (const [a, ya, b, yb] of Y) { if (t >= b) y = yb; else { if (t > a) y = ya + goc(yb - ya) * EASE.mem((t - a) / (b - a)); break; } } return y; };
  for (const s of ['L', 'R']) { const M = B.filter(b => b.ben === s), sg = s === 'L' ? .16 : -.16, lech = (y, t) => goc(y - sg - yL(t)), kepY = (y, t) => { const d = lech(y, t); return Math.abs(d) > TAM ? y - Math.sign(d) * (Math.abs(d) - TAM) : y; };
    M.forEach((b, i) => { const sau = M[i + 1]?.t0 ?? 1e9, truoc = i ? M[i - 1].t1 : 0;
      const y0 = kepY(b.tu.yaw, b.t0 + .04), c0 = i ? xoayMui.filter(q => q.ben === s).pop() : null, som = (() => { let q = b.t0 - .3; while (q > b.t0 - .7 && Math.abs(lech(b.tu.yaw, q)) > TAM * .8) q -= .02; return q; })() /* thân đã vặn quá thì mũi chân trụ xoay theo sớm hơn */, a0 = Math.max(truoc + .03, som, c0 && c0.t0 >= truoc ? c0.t1 : 0); if (Math.abs(goc(y0 - b.tu.yaw)) > .01 && b.t0 - a0 > .08) { xoayMui.push({ ben: s, t0: a0, t1: b.t0, tu: b.tu.yaw, den: y0 }); b.tu = quanhMui(b.tu, y0, k); }
      const y1 = kepY(b.den.yaw, b.t1); if (Math.abs(goc(y1 - b.den.yaw)) > .01) { let te = b.t1 + .12; while (te < b.t1 + 1.2 && Math.abs(lech(b.den.yaw, te)) > TAM * .75) te += .02; const t1 = Math.min(te, sau - .03); if (t1 - b.t1 > .1) { xoayMui.push({ ben: s, t0: b.t1 + .02, t1, tu: y1, den: b.den.yaw }); b.den = { ...quanhMui(b.den, y1, k), goc: b.den }; } } }); }
  return { buoc: B, nhay, yaw: Y, yaw0, duong: D, dau, loi, xong: tc, xoayMui, xoay: XOAY };
}

// bộ xương cho đầu (0.9) và vai tay (0.82) xoay ngược lại phần thân đã vặn; muốn mắt và đèn tới đúng đích thì phải cộng bù phần này
const buXoan = P => { const x = P.hr[1] + P.sr[1]; return cl(x, -1.1, 1.1) * ss(2.3, 1.3, Math.abs(x)); };
const moiNguoi = (ma, seed) => bam(ma + '|' + seed) % 1000;
// các mảng tính một lần khi dựng cảnh (bước chân, trọng tâm, hướng nhìn)
const PHAN_TINH = ['L', 'n', 'catCho', 'F', 'G', 'N'];
export class DienXuat {
  // track: mục `nguoi` trong phim.json; hs: hồ sơ người; tra(ten, t) → { p, truc, phap }; o: { ma, seed, dai, DT (thư viện), thoai }
  constructor(track, hs, tra, o = {}) {
    this.T = track; this.hs = hs; this.tra = tra || (() => null); this.DT = o.DT || {}; this.ma = o.ma || 'X'; this.dai = (o.dai || 12) + .5; this.sd = moiNguoi(hs.nhipCua || this.ma, o.seed || 1); /* nhipCua: bóng hay ảnh gương là bản sao của ai thì run, thở, đung đưa cùng nhịp với người đó */ this.thoai = o.thoai || []; this.X = new Xuong(hs); this.loi = []; this.ma_ = !!hs.thucThe; this.X.cheo = !this.ma_; this.X.mem = this.ma_ ? 0 : .042; this.X.san = o.matSan || null; this.nang = this.ma_ ? 0 : .019; /* người thật đứng gần thẳng gối; bộ xương gốc để hông thấp hơn tầm chân chừng 3 cm */
    this.cam = [...(track.cam || [])].sort((a, b) => a.t - b.t); this.dang = [...(track.dang || [])].sort((a, b) => a.t - b.t); for (const d of this.dang) if (!this.DT[d.ma]) this.loi.push(`không có động tác ${d.ma}`);
    if (o.san && DienXuat.nguyen()) { const q = o.san; for (const k of PHAN_TINH) this[k] = q[k]; this.chopThem = [...q.chopThem]; this.loi.push(...q.loiChan); this.loiChan = q.loiChan; this.bo = {}; chayLop('chuanBi', this); return; } /* đầu vào y hệt lần trước: dùng lại mảng đã tính, chỉ đọc */
    const n0 = this.loi.length; this.tinhChan(); this.loiChan = this.loi.slice(n0); this.tinhNhin(); this.bo = {}; chayLop('chuanBi', this);
  }
  // vật đang cầm ở tay s lúc t
  vatCam(s, t) { let v = null; for (const c of this.cam) if (c.ben === s && t >= c.t) v = c.vat; return v; }
  tinhChan() {
    const k = this.X.k, L = this.L = lapBuoc(this.T, k, this.X.san, this.ma_), n = this.n = Math.ceil(this.dai * HZ) + 2; this.loi.push(...L.loi); this.catCho = L.nhay.map(q => Math.ceil(q.t * HZ - 1e-6)); const cat = [...this.catCho, ...L.duong.filter(q => q.d.thang).flatMap(q => [Math.ceil(q.t0 * HZ), Math.ceil(q.t1 * HZ)])].sort((a, b) => a - b); cat.tho = new Set(L.duong.filter(q => q.d.thang).map(q => Math.ceil(q.t0 * HZ))); /* `ts.thang`: đi và dừng tức thì, không làm mượt hai đầu */ const F = this.F = { L: [], R: [] }, wT = new Float64Array(n), gx = new Float64Array(n), gz = new Float64Array(n), gy = new Float64Array(n), ha = new Float64Array(n), nga = new Float64Array(n), nhun = new Float64Array(n), chayA = new Float64Array(n), deuA = new Float64Array(n), tayV = new Float64Array(n), pha = new Float64Array(n);
    for (const s of ['L', 'R']) { const bs = [...L.buoc.filter(b => b.ben === s), ...L.nhay.map(q => ({ t0: q.t - 1e-4, t1: q.t - 1e-6, tu: q[s], den: q[s], d: DANG_DI.ma }))].sort((a, b) => a.t0 - b.t0); let i = 0; for (let j = 0; j < n; j++) { const t = j / HZ; while (i < bs.length && t >= bs[i].t1) i++; const b = bs[i], truoc = i ? bs[i - 1].den : L.dau[s]; if (!b || t < b.t0) { let f = truoc, ng = 0; for (const q of L.xoayMui) if (q.ben === s && t >= q.t0 && q.t0 >= (i ? bs[i - 1].t1 : 0) - 1e-6) { const u = cl((t - q.t0) / (q.t1 - q.t0)); f = quanhMui(f, q.tu + goc(q.den - q.tu) * EASE.mem(u), k); ng = .16 * Math.pow(Math.sin(PI * u), .6); } const nen = this.X.san ? this.X.san(f.x, f.z) : 0; /* gót (hay mũi) chạm trước rồi bàn chân mới lăn xuống */ if (i && ng === 0) { const d = bs[i - 1].d, q = t - bs[i - 1].t1; ng = d.dat * (1 - ss(0, d.chay ? .045 : d.dat < 0 ? .11 : .20, q)); } F[s].push({ x: f.x, z: f.z, yaw: f.yaw, y: nen, nen, ng, tru: 1 }); continue; } F[s].push(duongChan(b, (t - b.t0) / (b.t1 - b.t0), k, this.X.san)); } }
    let iY = 0, yaw = L.yaw0; const dang = j => { const t = j / HZ; for (const q of L.duong) if (t >= q.t0 - .1 && t <= q.t1 + .1) return q; return null; };
    for (let j = 0; j < n; j++) {
      const t = j / HZ; yaw = L.yaw0; for (const [a, ya, b, yb] of L.yaw) { if (t >= b) yaw = yb; else if (t > a) { yaw = ya + goc(yb - ya) * EASE.mem((t - a) / (b - a)); break; } else break; } gy[j] = yaw;
      // trọng tâm dồn sang chân trụ trước khi chân kia nhấc
      let w = .5; for (const b of L.buoc) { const som = b.don ?? (b.d.chay ? .05 : Math.min(.24, (b.t1 - b.t0) * .5)); if (t > b.t0 - som && t < b.t1) { const le = b.don ? .06 : b.d.chay ? .30 : .13; /* `don`: dồn hẳn, sâu hơn bước thường */ w = b.ben === 'L' ? le : 1 - le; } }
      // đi xong không đứng đều hai chân như tượng: nghỉ dần lên chân vừa trụ lúc khép bước
      if (w === .5 && !this.ma_) { let c = null; for (const b of L.buoc) { if (b.t1 <= t) { if (!c || b.t1 > c.t1) c = b; } } if (c && (!L.nhay.length || L.nhay.every(q => q.t < c.t1 || q.t > t))) w += (c.ben === 'L' ? -1 : 1) * .12 * ss(.05, .6, t - c.t1); } wT[j] = w;
      const q = dang(j); ha[j] = q ? q.d.ha * ss(q.t0 - .1, q.t0 + .35, t) * (1 - ss(q.t1 - .25, q.t1 + .1, t)) : 0; nga[j] = q ? q.d.nga * ss(q.t0 - .1, q.t0 + .4, t) * (1 - ss(q.t1 - .35, q.t1 + .1, t)) : 0; deuA[j] = q ? q.d.deu : 0; tayV[j] = q ? q.d.tay * ss(q.tB - .05, q.tB + .4, t) * (1 - ss(q.t1 - q.d.nhip * .9, q.t1 - .05, t)) : 0;
      if (q?.d.chay) chayA[j] = ss(q.tB - .05, q.tB + q.d.nhip * 1.6, t) * (1 - ss(q.t1 - q.d.nhip * 1.3, q.t1 + .1, t)) * (q.d.khuyu || 1);
      for (const q of L.xoay) if (t > q.t0 - .1 && t < q.t1 + .2) ha[j] = Math.max(ha[j], q.d.ha * ss(q.t0 - .1, q.t0 + .2, t) * (1 - ss(q.t1 - .15, q.t1 + .2, t)));
    }
    const wm = lamMuot(wT, .085, cat), yaws = lamMuot(gy, .11, cat);
    // hông chờ bàn chân: thân quay gấp mà mũi chân chưa kịp xoay theo thì khớp hông vặn quá tầm. Chỗ nào vượt thì hông chậm lại vừa đủ, chỗ khác giữ nguyên từng số
    if (!this.ma_) for (let lan = 0; lan < 5; lan++) { const LIM = 44 * RAD, bu = new Float64Array(n); let co = 0; for (let j = 0; j < n; j++) { const a = goc(F.L[j].yaw - yaws[j]), b = goc(F.R[j].yaw - yaws[j]), lo = Math.max(a, b) - LIM, hi = Math.min(a, b) + LIM, v = lo > hi ? (lo + hi) / 2 : lo > 0 ? lo : hi < 0 ? hi : 0; if (Math.abs(v) > 1e-4) co = 1; bu[j] = v; } if (!co) break; const m = lamMuot(bu, .07, cat); for (let j = 0; j < n; j++) yaws[j] += m[j]; }
    const bx = new Float64Array(n), bz = new Float64Array(n);
    for (let j = 0; j < n; j++) { const a = F.L[j], b = F.R[j], w = wm[j]; let x = a.x * w + b.x * (1 - w), z = a.z * w + b.z * (1 - w); const q = dang(j); if (q?.d.thang) { const p = q.taiS(q.tong * cl((j / HZ - q.t0) / (q.t1 - q.t0))); x = p[0]; z = p[1]; } else if (q) { const t = j / HZ, M = q.mocHong; let s = M[M.length - 1][1]; if (t <= M[0][0]) s = 0; else for (let i = 1; i < M.length; i++) if (t < M[i][0]) { s = lerp(M[i - 1][1], M[i][1], (t - M[i - 1][0]) / (M[i][0] - M[i - 1][0])); break; } const p = q.taiS(s), m = q.d.deu * ss(q.tB, q.tB + .3, t) /* vào đường đi dần (sau khi xoay xong), không xóa phần vừa dồn sang chân trụ */, [nx, nz] = xoayXZ(1, 0, gy[j]), lech = (x - p[0]) * nx + (z - p[1]) * nz; x = lerp(x, p[0] + nx * lech * .75, m); z = lerp(z, p[1] + nz * lech * .75, m); } bx[j] = x; bz[j] = z; }
    const gX = lamMuot(bx, .10, cat), gZ = lamMuot(bz, .10, cat);
    // độ cao mặt sàn dưới hông: bằng chân đang chịu lực, lên xuống bậc thì chuyển dần theo trọng lượng
    const caoG = new Float64Array(n); if (this.X.san) { for (let j = 0; j < n; j++) caoG[j] = F.L[j].nen * wm[j] + F.R[j].nen * (1 - wm[j]); caoG.set(lamMuot(caoG, .09, cat)); }
    // chạy: hông thấp nhất giữa lúc chống chân, cao nhất giữa pha bay
    for (const q of L.duong) if (q.d.chay) { const C = L.buoc.filter(b => b.loai === 'di' && b.t0 >= q.tB - .2 && b.t1 <= q.t1 + .05), A = C.slice(1, -2).map((b, i) => { const sau = C.find(c => c.ben === b.ben && c.t0 > b.t1 - 1e-6); return sau ? [(b.t1 + sau.t0) / 2, sau.t0 - b.t1] : null; }).filter(Boolean); for (const [tm, dai] of A) for (let j = Math.max(0, Math.floor((tm - .25) * HZ)); j < Math.min(n, (tm + .25) * HZ); j++) { const u = (j / HZ - tm) / (dai * .5 + .045); if (Math.abs(u) < 1) nhun[j] = Math.max(nhun[j], .062 * Math.pow(Math.cos(u * PI / 2), 1.5)); } }
    const QT = quanTinh(gX, gZ, yaws, [0, ...this.catCho, n], this.ma_, lamMuot, L.duong.filter(q => q.d.thang)); for (let j = 0; j < n; j++) { gX[j] += QT.x[j]; gZ[j] += QT.z[j]; }
    const haM = lamMuot(ha.map((v, j) => v + .26 * Math.max(0, -QT.tron[j] - .04)) /* hãm gấp thì khuỵu gối ghìm lại */, .07, cat), ngaM = lamMuot(nga, .14, cat), tayM = lamMuot(tayV, .18, cat);
    // gót nhấc khi thân đã vượt qua chân sau; hông hạ đủ để chân với tới, tính theo chân căng nhất
    const can = new Float64Array(n), tam = (DO.dui + DO.cang) * k * .996, rongH = .088 * (this.X.v.hong[0] / .15) * k;
    const CAO0 = (DO.hong - .02) * k, canTai = (j, X, Z, ghi) => {
      let hx = 9; const c0 = caoG[j], xoay = cl(((F.L[j].x - F.R[j].x) * Math.sin(yaws[j]) + (F.L[j].z - F.R[j].z) * Math.cos(yaws[j])) / (.6 * k), -1, 1); for (const s of ['L', 'R']) {
        const f = F[s][j], sn = Math.sin(f.yaw), cs = Math.cos(f.yaw), toi = (X - f.x) * sn + (Z - f.z) * cs, [ox, oz] = xoayXZ((s === 'L' ? 1 : -1) * rongH, 0, yaws[j] - .11 * xoay), ax = X + ox - f.x, az = Z + oz - f.z;
        // độ cao hông mà chân này còn với tới khi gót nhấc ng
        const toiH = ng => { const c = (1 - Math.cos(ng)) * .12 * k, nx = ax - sn * c, nz = az - cs * c; return f.y - c0 + DO.matCa * k + Math.sin(Math.max(0, ng)) * .12 * k + Math.sqrt(Math.max(.05, tam * tam * (1 - .045 * chayA[j]) - nx * nx - nz * nz)); }; // chạy: không duỗi hết tầm, gối khỏi giật
        let ng = f.ng; if (f.tru && toi > 0) { const q = cl((toi - .20 * k) * 2.4, 0, .5), tran = .95 + .15 * chayA[j]; if (q > 0) ng = Math.max(ng, q); while (ng < tran && CAO0 - toiH(ng) > .016 * k) ng = Math.max(0, ng) + .03; } /* gót nhấc thêm chừng nào hông khỏi phải hạ */
        if (ghi) f.ng = ng; hx = Math.min(hx, toiH(ng)); }
      return Math.max(-NANG, (CAO0 - hx + .001) / k); }, NANG = this.nang;
    for (let j = 0; j < n; j++) can[j] = canTai(j, gX[j], gZ[j], true);
    for (const s of ['L', 'R']) { const g = lamMuot(Float64Array.from(F[s], f => f.ng), .03, cat); F[s].forEach((f, j) => f.ng = g[j]); }
    const cao = new Float64Array(n); for (let j = 0; j < n; j++) { let m = -NANG; for (let i = -3; i <= 3; i++) m = Math.max(m, can[cl(j + i, 0, n - 1)]); cao[j] = Math.max(m, haM[j] - NANG); } const caoM = lamMuot(cao, .036, cat), nhunM = lamMuot(nhun, .018, cat); for (let j = 0; j < n; j++) caoM[j] += nhunM[j];
    // pha vung tay lấy theo chân: tay ngược với chân
    for (let j = 0; j < n; j++) { const a = F.L[j], b = F.R[j]; pha[j] = ((a.x - b.x) * Math.sin(yaws[j]) + (a.z - b.z) * Math.cos(yaws[j])) / (.6 * k); } this.G = { x: gX, z: gZ, yaw: yaws, ha: caoM, nga: ngaM, tay: tayM, pha: lamMuot(pha, .05, cat), w: wm, cao: caoG, chay: lamMuot(chayA, .07, cat), ngoV: QT.tron, daV: QT.lac, nghV: QT.ngh };
  }
  lay(A, t) { const x = cl(t * HZ, 0, this.n - 1.001), i = Math.floor(x); return lerp(A[i], A[i + 1], x - i); }
  // tư thế nửa trên từ các mục `dang`, trộn nối tiếp; không tự về mặc định khi mục không ghi `den`
  tuThe(t) {
    const nen = this.DT[this.ma_ ? 'DT090' : 'DT001']; let P = this.mau(nen, t + this.sd * .01), chan = 0, chanP = null;
    for (const d of this.dang) { if (t < d.t) break; const m = this.DT[d.ma]; if (!m) continue; const vao = d.tron ?? .35; let w = (vao > 0 ? ss(0, vao, t - d.t) : 1) * (d.k ?? 1); if (d.den != null) w *= 1 - ss(d.den, d.den + (d.ra ?? .5), t); if (w <= 0) continue; let q = this.mau(m, Math.max(0, (t - d.t) * (d.toc ?? 1) + (d.tu || 0))); if (d.lat) q = { ...guong(q), chan: q.chan }; if (q.chan > 0) { const g = s => chanP && chan > 0 ? chanP[s].map((v, i) => lerp(v, q[s][i], w)) : q[s]; chanP = { fL: g('fL'), fR: g('fR') }; } chan = lerp(chan, q.chan, w); P = tronP(P, q, w); }
    return { P, chan, chanP };
  }
  mau(m, t, lat) { let T = m.lap ? t % m.dai : Math.min(t, m.dai); const K = m.k; let i = 0; while (i < K.length - 1 && T >= K[i + 1].t) i++; const a = K[i], b = K[Math.min(i + 1, K.length - 1)], u = b === a ? 0 : (EASE[b.e] || EASE.mem)(cl((T - a.t) / (b.t - a.t || 1e-6))); const Q = P => { const r = day(P); r.chan = P.chan || 0; return r; }; const A = Q(a.P), B = Q(b.P), r = tronP(A, B, u); r.chan = lerp(A.chan, B.chan, u); if (A.chan !== B.chan) { const c = A.chan ? A : B; r.fL = c.fL; r.fR = c.fR; } return r; }   // chân chuyển dần từ khóa sàn sang thế ngồi, không nhảy
  // điểm cố định khai từ trước, sau đó người đã xoay hay đi về phía khác và để nó lại sau lưng (quá 100°): mắt thôi bám, nhìn theo hướng đi. Muốn ngoái lại thì khai @nhin mới
  quenNhin(d, t) { const G = this.G; if (!G || !Array.isArray(d.dich) || this.ma_) return false; let y = null; for (const [a, , , yb] of this.L?.yaw || []) { if (a > t) break; if (a > d.t + .05) y = yb; } return y != null && Math.abs(goc(Math.atan2(d.dich[0] - this.lay(G.x, t), d.dich[2] - this.lay(G.z, t)) - y)) > 1.75; }
  diemNhin(t) { let d = null; for (const q of this.T.nhin || []) if (t >= q.t) d = q; if (!d || d.dich == null || this.quenNhin(d, t)) return [null, d]; const p = Array.isArray(d.dich) ? d.dich : this.tra(d.dich, t)?.p; return [p || null, d]; }
  // điểm đang nhìn, tính cho lượt cuối: nhìn vào tay hay thân của chính mình thì lấy từ khung xương đang dựng, không gọi vòng lại
  nhinThat(t, J) { let d = null; for (const q of this.T.nhin || []) if (t >= q.t) d = q; if (!d || d.dich == null) return [null, d]; const [a, b] = typeof d.dich === 'string' ? d.dich.split('.') : []; if (a && a === this.ma) { const q = { tayL: J.co_tayL, tayR: J.co_tayR, banL: J.banL, banR: J.banR, nguc: J.nguc, hong: J.hong }[b]; return [q ? [q.x, q.y, q.z] : null, d]; } return this.diemNhin(t); }
  // mắt → đầu → vai → hông. Mỗi lớp đuổi theo cùng một đích với độ trễ và tốc độ riêng, lớp trong chỉ gánh phần lớp ngoài còn thiếu.
  tinhNhin() {
    const n = this.n, A = this.N = { my: new Float64Array(n), mx: new Float64Array(n), dy: new Float64Array(n), dx: new Float64Array(n), vy: new Float64Array(n), hy: new Float64Array(n) }, k = this.X.k; const dY = new Float64Array(n), dX = new Float64Array(n), toc = new Float64Array(n), dauK = new Float64Array(n), G = this.G; this.chopThem = [];
    // đích có tên được tra ở nhịp 10 Hz rồi nội suy: nhìn một người khác thì mỗi lần tra phải dựng lại cả bộ xương của họ, tra đủ 60 Hz làm chậm gấp nhiều lần mà mắt thường không thấy khác
    const moc = new Map(), tai = (ten, j) => { const k = ten + j; if (!moc.has(k)) moc.set(k, this.tra(ten, j / HZ)?.p || null); return moc.get(k); }, diemJ = j => { const t = j / HZ; let d = null; for (const q of this.T.nhin || []) if (t >= q.t) d = q; if (typeof d?.dich !== 'string') return this.diemNhin(t); const a = j - j % 6, p = tai(d.dich, a), q = j === a ? p : tai(d.dich, a + 6); return [!p || !q || Math.abs(p[0] - q[0]) + Math.abs(p[2] - q[2]) > .4 ? tai(d.dich, j) : p.map((v, i) => lerp(v, q[i], (j - a) / 6)), d]; };
    let d0 = undefined; for (let j = 0; j < n; j++) { const t = j / HZ, [p, d] = diemJ(j); toc[j] = d?.nhanh || 1; dauK[j] = d?.dau ?? 1; if (!p) { dY[j] = G.yaw[this.ma_ ? j : Math.min(n - 1, j + 15)] /* sắp xoay thì mắt và đầu đi trước */ + .10 * nhieu(t * .33, this.sd) * (this.ma_ ? 0 : 1); dX[j] = .05; } else { const x = p[0] - G.x[j], z = p[2] - G.z[j], y = p[1] - (1.58 - G.ha[j]) * k - (lucKhoa(this.T.cao, t) || 0) - G.cao[j]; dY[j] = Math.atan2(x, z); dX[j] = -Math.atan2(y, Math.hypot(x, z) || .01); } const dm = d ? (d.t + '|' + d.dich) : null; if (dm !== d0) { if (d0 !== undefined && !this.ma_) this.chopThem.push(t + .03); d0 = dm; } }
    for (let j = 1; j < n; j++) dY[j] = dY[j - 1] + goc(dY[j] - dY[j - 1]);
    // lò xo tắt dần tới hạn, giải đúng theo công thức nên mắt liếc nhanh (nhanh > 1.3) không bị văng qua lại
    const loXo = (x0) => ({ x: x0, v: 0, b(d, w, dt) { const a = this.x - d, c = this.v + w * a, q = Math.exp(-w * dt); this.x = d + (a + c * dt) * q; this.v = (this.v - w * c * dt) * q; return this.x; } }); let mocCat = 0; const tre = (j, s) => cl(Math.round(j - s * HZ), mocCat, n - 1), dt = 1 / HZ; const re0 = goc(dY[0] - G.yaw[0]), S = { m: loXo(re0), mx: loXo(dX[0]), d: loXo(cl(re0 * .8, -1, 1)), dx: loXo(dX[0] * .7), v: loXo(0), h: loXo(0) };
    for (let j = 0; j < n; j++) { if (this.catCho.includes(j)) { const y = goc(dY[j] - G.yaw[j]); Object.assign(S, { m: loXo(y), mx: loXo(dX[j]), d: loXo(cl(y * .8, -1, 1)), dx: loXo(dX[j] * .7), v: loXo(0), h: loXo(0) }); mocCat = j; } const e = s => { const q = tre(j, s / toc[j]); return [goc(dY[q] - G.yaw[j]), dX[q]]; }; const [y1, x1] = e(0), [y2, x2] = e(this.ma_ ? 0 : .09), [y3] = e(.20), [y4] = e(.30), c = toc[j], kd = dauK[j]; const vD = Math.abs(y3) > .55 ? cl((Math.abs(y3) - .55) * .75, 0, .62) * Math.sign(y3) : 0, hD = Math.abs(y4) > 1.05 ? cl((Math.abs(y4) - 1.05) * .5, 0, .30) * Math.sign(y4) : 0; A.vy[j] = S.v.b(vD * kd, 5.2 * c, dt); A.hy[j] = S.h.b(hD * kd, 4 * c, dt); const than = A.vy[j] + A.hy[j]; A.dy[j] = S.d.b(cl((y2 - than) * (.55 + .33 * kd), -1.18, 1.18) * (kd > 0 ? 1 : 0), 9.5 * c, dt); A.dx[j] = S.dx.b(cl(x2 * .72, -.62, .55) * kd, 8.5 * c, dt); A.my[j] = S.m.b(y1, 42 * c, dt); A.mx[j] = S.mx.b(x1, 42 * c, dt); }
  }
  netLuc(t) { let r = layNet('binh'); for (const q of this.T.net || []) { if (t < q.t) break; r = tronNet(r, layNet(q.ten, q.k ?? 1), ss(0, q.dai ?? .45, t - q.t)); } return r; }
  thoLuc(t) { let p = 0, n0 = 13, s0 = .35, t0 = 0; for (const q of this.T.tho || []) { if (t < q.t) break; p += (q.t - t0) * n0 / 60; t0 = q.t; n0 = q.nhip ?? 13; s0 = lerp(s0, q.sau ?? .35, ss(0, .35, t - q.t)); } /* độ sâu đổi dần, không nhảy lồng ngực */ p += (t - t0) * n0 / 60; const u = (p + this.sd * .013) % 1, v = u < .42 ? ss(0, .42, u) : 1 - ss(.42, .95, u); return { v, sau: s0, pha: u, nhip: n0 }; }
  chopLuc(t) { if (this.ma_ && !this.T.chop) return 0; const f = d => d > 0 && d < .18 ? (d < .06 ? d / .06 : 1 - (d - .06) / .12) : 0; const c = 3.6, T = t + this.sd * .37, i = Math.floor(T / c), a = i * c + .4 + 2.5 * h1(i * 7.7 + this.sd); let r = Math.max(f(T - a), h1(i * 3.1 + this.sd) > .78 ? f(T - a - .28) : 0); for (const m of this.chopThem) r = Math.max(r, .85 * f(t - m)); for (const q of this.T.chop || []) { if (typeof q === 'number') r = Math.max(r, f(t - q)); else if (t >= q.t0 && t <= q.t1) r = q.k ?? (q.kieu === 'mo' ? 0 : 1); } return cl(r); }
  khauLuc(t) { for (const l of this.thoai) { const u = t - l.t; if (u < 0 || u > (l.dai || 0) + .12 || !l.khau?.length) continue; const K = l.khau; let i = 0; while (i < K.length - 1 && u >= K[i + 1][0]) i++; const a = K[i], b = K[Math.min(i + 1, K.length - 1)], e = b === a ? 0 : cl((u - a[0]) / (b[0] - a[0])); return { mo: lerp(a[1], b[1], e), rong: lerp(a[2], b[2], e), tron: lerp(a[3], b[3], e) }; } return null; }
  // đồng hồ riêng: track `gio` [[giờ cảnh, giờ diễn, kiểu]] cho phép khựng hình, tua ngược, giật khung từng người. Ngoài khoảng khóa thì giờ diễn = giờ cảnh
  gioDien(t) { const K = this.T.gio; if (!K?.length || t < K[0][0]) return t; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const a = K[i - 1], b = K[i]; return b[2] === 'nghi' ? t : lerp(a[1], b[1], (EASE[b[2]] || EASE.deu)((t - a[0]) / (b[0] - a[0] || 1e-6))); } return t; }
  anLuc(t) { return (lucKhoa((this.T.an || []).map(q => [q[0], q[1], 'giu']), t) || 0) > .5; }
  // Mức giải: 0 = tư thế thô, bỏ mọi ràng buộc với người khác; mức m chỉ hỏi người khác ở mức m−1 (canh-song.tra). Hỏi từ ngoài là mức 2.
  // Nhờ vậy hai người hỏi nhau không thành vòng, và ai dựng trước cũng ra một kết quả. Mỗi tầng hỏi lồng nhau có bộ xương riêng nên không ghi đè khớp đang giải dở.
  lucMuc(t, m) { const T = this.tra, X0 = this.X, m0 = T.muc, d = this.tang = (this.tang ?? -1) + 1, K = this.khoX ||= [X0]; if (!K[d]) { K[d] = new Xuong(this.hs); } if (d) Object.assign(K[d], { cheo: X0.cheo, mem: X0.mem, san: X0.san }); this.X = K[d]; T.muc = m; try { return this.luc(t); } finally { this.X = X0; T.muc = m0; this.tang--; } }
  luc(t) { if (t < 0) t = 0; if (this.tra.muc == null) { this.tra.muc = 2; this.tang = 0; try { return this.luc(t); } finally { this.tra.muc = null; this.tang = -1; } } const ai0 = this.tra.ai; this.tra.ai = this.ma; try { return this.lucGio(t); } finally { this.tra.ai = ai0; } }
  lucGio(t) { const u = this.gioDien(t); if (u === t) return this.lucGoc(t); const s = this.lucGoc(u); s.an = this.anLuc(t); s.t = t; return s; }
  // ——— tư thế cuối cùng ———
  lucGoc(t) {
    if (!this.ma_ && !this.ne && !this.dangNe && !this.doLat && (this.T.cam || []).length) for (const b of ['L', 'R']) this.neDen(b);   // tính bảng nhường tay trước, vì nó dùng chung bộ nhớ khớp J
    if (!this.daChot) this.chotTay();
    const G = this.G, N = this.N, X = this.X, k = X.k, T = this.T, { P, chan: chan0, chanP: chanP0 } = this.tuThe(t), L = A => this.lay(A, t), tho = this.thoLuc(t), tv = L(G.tay), pha = L(G.pha);
    P.hp = [...P.hp]; P.sr = [...P.sr]; P.hr = [...P.hr]; P.hd = [...P.hd]; P.aL = [...P.aL]; P.aR = [...P.aR];
    const lop = chayLop('truoc', this, { t, P, x: L(G.x), z: L(G.z), yaw: L(G.yaw), caoY: (lucKhoa(T.cao, t) || 0) + L(G.cao), chan: chan0, chanP: chanP0, tho }), { x, z, yaw, caoY, chan, chanP } = lop;
    P.hp[1] = -Math.max(-P.hp[1] - this.nang, L(G.ha)) - (this.ma_ ? 0 : .004 * (1 - tho.v)); dangNguoi(this, P, t, { tv, pha });
    // thở: lồng ngực nâng, vai nhích
    const th = (tho.v - .45) * tho.sau; P.sr[0] -= th * .055; P.vs += th * .5; P.hd[0] += th * .03;
    // đứng yên vẫn đung đưa vài mi-li-mét để giữ thăng bằng; bàn chân không động
    if (!this.ma_) { const iu = cl(t * HZ, 0, this.n - 1.001), i0 = Math.floor(iu), giua = c => { const g = i => (this.F.L[i][c] + this.F.R[i][c]) / 2; return lerp(g(i0), g(i0 + 1), iu - i0); }, it = ss(.060, .018, Math.hypot(x - giua('x'), z - giua('z'))) * (1 - cl(tv * 9)) /* đã dồn sang một chân thì gần như không đung đưa */, du = (f, g, l) => it * (.68 * Math.sin(6.283 * f * t + this.sd * .7 + l) + .32 * Math.sin(6.283 * g * t + this.sd * 1.3 + l * 2)); P.hp[0] += du(.21, .37, 0) * .0045; P.hp[2] += du(.17, .41, 1.7) * .005; P.sr[2] += du(.19, .33, 3.1) * .005; P.sr[0] += du(.15, .29, 4.4) * .006; }
    // giật mình: vai lên, đầu rụt, người lùi khỏi nguồn
    for (const g of T.giat || []) { const u = t - g.t; if (u < 0 || u > 2.6) continue; const a = ss(0, .085, u) * Math.exp(-Math.max(0, u - .085) / .48) * (g.k ?? 1); P.vs += 1.15 * a; P.hp[1] -= .035 * a; P.hd[0] -= .10 * a; P.sr[0] -= .07 * a; for (const s of ['L', 'R']) { const d = s === 'L' ? 1 : -1; P['a' + s][1] += .11 * a; P['a' + s][2] += .05 * a; P['a' + s][0] += d * .03 * a; } if (g.tu) { const dx = x - g.tu[0], dz = z - g.tu[2], l = Math.hypot(dx, dz) || 1, [lx, lz] = xoayXZ(dx / l, dz / l, -yaw); P.hp[0] += lx * .05 * a; P.hp[2] += lz * .05 * a;
      // mất thăng bằng rồi lấy lại: hông văng theo đà, thân và tay bù ngược lại, tắt dần trong hơn một giây. Chỉ giật mạnh mới có
      const v = Math.max(0, (g.k ?? 1) - .45) * 1.8 * ss(.10, .26, u) * Math.exp(-Math.max(0, u - .2) / .42), sg = Math.sin((u - .1) * 2 * PI * 1.15); if (v > .001) { P.hp[0] += lx * .045 * v * sg; P.hp[2] += lz * .045 * v * sg; P.sr[0] -= lz * .16 * v * sg; P.hr[2] += lx * .05 * v * sg; P.sr[2] += lx * .12 * v * sg; P.hp[1] -= .018 * v; for (const s of ['L', 'R']) { const d = s === 'L' ? 1 : -1; P['a' + s][0] += d * .07 * v; P['a' + s][1] += .05 * v * (1 + d * lx * sg); P['a' + s][2] -= lz * .05 * v * sg; } } } }
    // run: biên nhỏ, nhịp 7–9 Hz, bàn tay nhiều hơn thân
    let run = 0; for (const r of T.run || []) run = Math.max(run, (r.k ?? .5) * ss(r.t0, r.t0 + .5, t) * (1 - ss((r.t1 ?? 1e9) - .5, r.t1 ?? 1e9, t))); if (run) { const q = (f, s) => nhieu(t * f, s + this.sd) * run; for (const [s, i] of [['L', 1], ['R', 5]]) { P['a' + s][0] += q(16, i) * .006; P['a' + s][1] += q(18, i + 1) * .007; P['a' + s][2] += q(15, i + 2) * .005; } P.hd[1] += q(15, 9) * .010; P.hd[2] += q(13, 10) * .008; P.vs += q(9, 11) * .10; }
    // nhìn
    const vy = L(N.vy), hy = L(N.hy), dy = L(N.dy), dxx = L(N.dx), mats = L(N.my), matx = L(N.mx), quayClip = P.hd[1] + P.sr[1] + P.hr[1]; P.sr[1] += vy; P.hr[1] += hy; const coNhin = (T.nhin || []).length ? 1 : .0; P.hd[1] = P.hd[1] * (1 - coNhin) + dy + coNhin * .9 * buXoan(P); P.hd[0] = P.hd[0] * (1 - coNhin * .65) + dxx * coNhin; if (!this.ma_) { P.hd[1] += nhieu(t * .5, this.sd + 3) * .012; P.hd[0] += nhieu(t * .43, this.sd + 4) * .010; }
    for (const q of T.dau || []) if (t >= q.t) { const w = ss(0, q.dai ?? .5, t - q.t) * (q.den != null ? 1 - ss(q.den, q.den + .5, t) : 1); P.hd = P.hd.map((v, i) => lerp(v, (q.goc[i] || 0) * RAD, w)); }   // ép góc đầu (thực thể)
    const daoY = mats - (P.hr[1] + P.sr[1] + P.hd[1] - .9 * buXoan(P)), daoX = matx - (P.hd[0] + (P.hr[0] + P.sr[0]) * .4), nhin = this.ma_ && !coNhin ? [0, 0] : [cl(goc(daoY) / .62, -1, 1), cl(-daoX / .5, -1, 1)];
    // ngồi xuống, đứng lên: bàn chân khóa nguyên chỗ, hông lùi rồi hạ xuống mặt ngồi, thân chồm tới để trọng tâm ở trên bàn chân
    // tựa tay vào tường: hông và vai dồn theo hướng ấn, đầu cúi, vai bên chống bị đẩy lên
    for (const q of this.bam(t)) if (q.q.tua && q.d?.phap) { const [lx, lz] = xoayXZ(-q.d.phap[0], -q.d.phap[2], -yaw), w = q.w * q.q.tua; P.hp[0] += lx * .055 * w; P.hp[2] += lz * .055 * w; P.hp[1] -= .012 * w; P.sr[0] += Math.max(0, lz) * .10 * w; P.sr[2] -= lx * .09 * w; P.hd[0] += .10 * w; P.vs += .25 * w; }
    const ngoi = this.ngoiLuc(t); if (ngoi) { const { u, p } = ngoi, [lx, lz] = xoayXZ(p[0] - x, p[2] - z, -yaw), lui = ss(0, .8, u), ha = u * u * (3 - 2 * u); P.hp[0] = lerp(P.hp[0], lx / k, lui); P.hp[2] = lerp(P.hp[2], lz / k, lui); P.hp[1] = lerp(P.hp[1], p[1] / k + .088 - DO.hong, ha); const chom = Math.sin(PI * Math.pow(u, .85)); P.hr[0] += .52 * chom; P.sr[0] += .16 * chom; P.hd[0] -= .34 * chom; }
    // chân: thế giới → hệ gốc. `them` = nhấc gót thêm quanh khớp ngón chân khi cẳng chân đổ quá tầm mắt cá
    const datChan = (s, them) => { const i = cl(t * HZ, 0, this.n - 1.001), a = this.F[s][Math.floor(i)], b = this.F[s][Math.floor(i) + 1], u = i - Math.floor(i), nhanh = !this.ma_ && !(a.tru && b.tru), i0 = Math.floor(i), A0 = nhanh && this.F[s][Math.max(0, i0 - 1)], B0 = nhanh && this.F[s][Math.min(this.n - 1, i0 + 2)], tr = c => nhanh ? noi3(A0[c], a[c], b[c], B0[c], u) : lerp(a[c], b[c], u), fx = tr('x'), fz = tr('z'), fy = Math.max(tr('y'), Math.min(a.nen, b.nen)), g = a.yaw + goc(b.yaw - a.yaw) * u, ng = tr('ng') + them; const tru = ng >= 0 ? DO.muiChan * k : -.07 * k, cx = fx + Math.sin(g) * tru * (1 - Math.cos(ng)), cz = fz + Math.cos(g) * tru * (1 - Math.cos(ng)), cy = fy - L(G.cao) + Math.sin(ng) * tru; const [lx, lz] = xoayXZ(cx - x, cz - z, -yaw); const f = [lx / k, cy / k, lz / k, goc(g - yaw), ng], c = ngoi ? 0 : chan; P['f' + s] = c > 0 && chanP ? f.map((v, j) => lerp(v, chanP['f' + s][j], c) + (j === 1 ? .05 * Math.sin(PI * c) : 0)) : f; }, gotThem = { L: 0, R: 0 }; for (const s of ['L', 'R']) datChan(s, 0);
    // `nga`: cả thân đổ quanh bàn chân như cột, bàn chân vẫn áp sàn (thực thể)
    const ngaT = lucKhoa(T.nga, t); if (ngaT) { P.lr = [ngaT[0] * RAD, (ngaT[1] || 0) * RAD]; const nq = new THREE.Quaternion().setFromEuler(new THREE.Euler(P.lr[0], 0, P.lr[1], 'YXZ')).invert(); for (const s of ['L', 'R']) { const f = P['f' + s], v = V(f[0], f[1], f[2]).applyQuaternion(nq); P['f' + s] = [v.x, v.y, v.z, f[3], f[4] - P.lr[0]]; } }
    const kepMatCa = J => { for (const s of ['L', 'R']) { const d = gocMatCa(J, s), tran = (GIOI_HAN.matCa[1] - 6) * RAD, san = (GIOI_HAN.matCa[0] + 8) * RAD; if (d > tran) gotThem[s] += (d - tran) * .9; else if (d < san) gotThem[s] += (d - san) * .9; if (gotThem[s]) datChan(s, cl(gotThem[s], -.5, .75)); } };
    if (!this.ma_) kepThan(P);
    for (const s of ['L', 'R']) X.nam[s] = !!this.vatCam(s, t);
    // đèn cầm tay: trục chùm sáng đuổi theo hướng nhìn, chậm hơn mắt
    for (const s of ['L', 'R']) if (X.nam[s] && this.tra.laDen?.(this.vatCam(s, t))) { const c = this.huongDen(t, s); if (run) { c[0] += nhieu(t * 13, this.sd + 31) * run * .05; c[1] += nhieu(t * 11, this.sd + 32) * run * .04; } const yT = yaw + P.hr[1] + P.sr[1] - .82 * buXoan(P), a = goc(c[0] - yT) , b = c[1] - (P.hr[0] + P.sr[0]) * .9, ga = cl(a, -1.25, 1.25) * (1 - ss(2.0, 3.0, Math.abs(a))) /* đích ở sau lưng: tay không với tới, đèn về phía trước; nếu chỉ kẹp góc thì qua ±180° tay hất từ bên này sang bên kia */; P['w' + s] = [Math.sin(ga) * Math.cos(b), -Math.sin(b), Math.cos(ga) * Math.cos(b)]; }
    // với tay quá tầm thì người chồm theo
    // lặp vài lần: hông dồn tới, thân nghiêng và vặn vai cho tới khi cổ tay thật sự chạm đích; có trần để không ngã sấp
    const O = this.bam(t), tam = (DO.canhTay + DO.cangTay) * k * .965; for (const q of O) { if (!q.d || q.w < 1e-5) continue; const d = q.ben === 'L' ? -1 : 1; let hong = 0, cui = 0, van = 0, xuong = 0; const P0 = { hp: [...P.hp], sr: [...P.sr], hr: [...P.hr], hd: [...P.hd] }; const thapDo = this.ma_ ? 0 : ss(.80, .15, q.d.p[1] / k), tCui = .34 + .72 * thapDo, tXuong = .54 * thapDo; /* đích thấp: khuỵu gối và gập hông, không với suông */ for (let i = 0; i < 7 + Math.round(8 * thapDo); i++) { const J = X.xuong(P, [x, caoY, z], yaw), v = this.ganTay(q).T.sub(J['vai' + q.ben]), l = v.length(), thua = l - tam; if (thua <= .001) break; const m = thua, [lx, lz] = xoayXZ(v.x / l, v.z / l, -yaw), h = Math.min(m * .55, .17 - hong), c = Math.min(Math.max(0, lz) * m * .9 + thapDo * m * .8, tCui - cui), e = Math.min(m * .8 * thapDo, tXuong - xuong), w = Math.min(m * .9, .38 - van); hong += h; cui += c; van += w; xuong += e; P.hp[1] -= e / k; P.hp[2] -= (c * .10 + e * .22) * thapDo / k; P.hp[0] += lx * h / k; P.hp[2] += lz * h / k; P.sr[0] += c * lerp(.7, .72, thapDo); P.hr[0] += c * lerp(.3, .28, thapDo); P.hd[0] -= c * .6; P.sr[1] += d * w; P.hd[1] -= d * w * .8; } for (const o in P0) P[o] = P[o].map((v, i) => lerp(P0[o][i], v, q.w)); /* giải đủ tầm rồi mới lấy theo độ bám: thân vào ra đều, không sập xuống ở cuối */ }
    lop.O = O; chayLop('giai', this, lop);
    let J = X.xuong(P, [x, caoY, z], yaw); if (!this.ma_) {
      for (let i = 0; i < 3; i++) { const c = gotThem.L + gotThem.R; kepMatCa(J); if (gotThem.L + gotThem.R === c) break; J = X.xuong(P, [x, caoY, z], yaw); }
      // chân sau duỗi sát tầm khớp hông (rẽ gắt khi đang bước): xương chậu đổ ra trước phần còn thiếu, thân trên bù lại nên vai và đầu giữ nguyên
      for (let i = 0; !ngoi && i < 3; i++) { const d = (GIOI_HAN.hongGap[0] + 1) * RAD - Math.min(gocHong(J, 'L'), gocHong(J, 'R')); if (d <= 1e-4) break; P.hr[0] += d; P.sr[0] -= d; J = X.xuong(P, [x, caoY, z], yaw); }
      // tay tự do tránh xuyên thân
      for (let i = 0; i < 3; i++) { let sua = 0; for (const s of ['L', 'R']) { const w = Math.max(0, ...O.filter(q => q.ben === s && q.d).map(q => q.w)); if (w > .97) continue; const d = dayKhoiThan(J, X, s); if (d) { sua = 1; P['a' + s] = P['a' + s].map((v, j) => v + d.getComponent(j) * (1 - ss(.55, .97, w))); } } if (!sua) break; J = X.xuong(P, [x, caoY, z], yaw); }
      for (const s of ['L', 'R']) if (!X.nam[s]) J.Qtay[s].copy(thuCoTay(J, s, J.Qtay[s], 1.02, .55)); }
    const bamRa = { L: null, R: null }; for (const s of ['L', 'R']) if (X.nam[s]) { const v = this.vatCam(s, t); bamRa[s] = { w: 1, dich: v, kieu: 'nam', hinh: this.tra.hinhVat?.(v) || null, truc: [0, Math.cos(J.nghieng?.[s] || 0), Math.sin(J.nghieng?.[s] || 0)] }; }
    for (const q of O) { if (!q.d || q.w < 1e-5) continue; const s = q.ben, cuc0 = J['cuc' + s].clone(), cucBam = (q.q.cuc ? V((s === 'L' ? 1 : -1) * q.q.cuc[0], q.q.cuc[1], q.q.cuc[2]) : V((s === 'L' ? 1 : -1) * .62, -1, -.30)).applyQuaternion(J.Qa).normalize(), c0 = J['co_tay' + s].clone(), q0 = J.Qtay[s].clone(), Y0 = V(...(q.d.truc || [0, 1, 0])).normalize(); let Q = null;
      // vòng đầu tìm hướng cẳng tay, vòng sau xoay bàn tay về phía cẳng tay (nắm: tới 52°; áp lòng bàn tay lên tường: 14°) rồi đặt lại cổ tay sao cho tâm nắm vẫn đúng điểm
      const nhac = t > q.q.t1 && !(this.T.tay || []).some(x => x !== q.q && x.ben === s && x.t0 >= q.q.t1 - .01 && x.t0 < q.q.t1 + (q.q.ra ?? .38)) /* chuyển thẳng sang điểm bám kế thì không phải buông */ ? .56 * k * q.w * (1 - q.w) * Math.max(0, this.ganTay(q).n.y) : 0;   // nhả khỏi mặt nằm ngang: nhấc lên khỏi vật rồi mới rút về, nếu không ngón cắt qua mép vật
      const vong = q.q.vong ? V((s === 'L' ? 1 : -1), .15, -.25).applyQuaternion(J.Qa).multiplyScalar(q.q.vong * k * 4 * q.w * (1 - q.w) * ss(.98, .86, q.w)) : null;   // vòng ra ngoài người kia rồi mới khép vào, khi ôm
      for (let i = 0; i < 4; i++) { const G = this.ganTay(q, Q); if (vong) G.T.add(vong); J['co_tay' + s].copy(c0); J.Qtay[s].copy(q0); J['cuc' + s].copy(cuc0).normalize().lerp(cucBam, ss(0, .7, q.w)); X.bamTay(s, G.T.addScaledVector(G.n, .075 * k * (1 - q.w) + nhac), G.Q, q.w); if (this.ma_ || i === 3) break; const G0 = this.ganTay(q).Q; Q = thuCoTay(J, s, G0, q.kieu === 'nam' ? .55 : .95, q.kieu === 'nam' ? .95 : .25); }
      if (X.nam[s] && q.d.truc) { /* đang cầm vật mà tay đưa tới chỗ hẹn: cán về đúng trục bàn tay */ J.nghieng[s] *= 1 - q.w; bamRa[s].truc = [0, Math.cos(J.nghieng[s]), Math.sin(J.nghieng[s])]; }
      P['k' + s] = q.kieu === 'nam' ? (q.w > .86 ? 'nam' : 'long') : q.kieu; J['cham' + s] = q.w > .98 ? q.dich : null; if (!X.nam[s]) bamRa[s] = { w: q.w, dich: q.dich, kieu: q.kieu, hinh: q.d.hinh || null, truc: Y0.applyQuaternion(J.Qtay[s].clone().invert()).toArray() }; }
    // đèn pin không cắt vào tay kia: tay cầm đèn nhường chỗ, mức hạ lấy từ bảng tính trước cả cảnh (neDen)
    if (!this.ma_ && !this.dangNe) for (const o of ['L', 'R']) if (X.nam[o] && this.tra.laDen?.(this.vatCam(o, t))) { const B = this.neDen(o), h = this.lay(B, t); if (h > 1e-4) { this.haTay(P, J, o, h); if (bamRa[o]) bamRa[o].truc = [0, Math.cos(J.nghieng[o]), Math.sin(J.nghieng[o])]; } }
    for (const s of ['L', 'R']) { if (!O.some(q => q.ben === s && q.w >= .002)) J['cham' + s] = null; if (X.nam[s]) P['k' + s] = 'nam'; } if (!this.ma_) for (const s of ['L', 'R']) if (!X.nam[s] && !O.some(q => q.ben === s)) J.Qtay[s].copy(thuCoTay(J, s, J.Qtay[s], 1.02, .55)); khopPhu(J, X, P);
    // mắt tính sau cùng, từ hướng đầu thật đã kẹp và đã chồm theo tay, nên con ngươi luôn bù đúng phần đầu chưa quay tới
    if (!this.ma_ && coNhin) { const y = yaw + mats, v = V(Math.sin(y) * Math.cos(matx), -Math.sin(matx), Math.cos(y) * Math.cos(matx)), [p, d] = this.nhinThat(t, J), e = this.X.mat();
      // khi người đã chồm hay cúi, hướng tính từ tư thế đứng bị lệch thị sai: mắt liếc xong (chừng 0,3 s) thì bám đúng điểm nhìn từ vị trí mắt thật
      if (p) { const h = V(...p).sub(e); if (h.length() > .08) v.lerp(h.normalize(), ss(.06, .32, t - d.t)).normalize(); } v.applyQuaternion(J.Qd.clone().invert()); nhin[0] = cl(Math.atan2(v.x, v.z) / .62, -1, 1); nhin[1] = cl(Math.asin(cl(v.y, -1, 1)) / .5, -1, 1); }
    return this.ketQua({ P, goc: [x, caoY, z], yaw, J, X, bam: bamRa, ngoi: ngoi ? ngoi.u : 0, net: this.netLuc(t), nhin, chop: this.chopLuc(t), tho: { v: tho.v, sau: tho.sau }, khau: this.khauLuc(t), run, an: this.anLuc(t), t });
  }
  ketQua(s) { chayLop('sau', this, s, s.t); if (!this.dangBuong && this.cam.length) this.buongTay(s); return s; }   // buông vật tính sau các lớp: độ lệch phải đo trên tư thế cuối cùng
  // BUÔNG VẬT: thế tay lúc cầm và lúc rảnh khác nhau. Đo đúng độ lệch ở mốc buông (trong hệ ngực) rồi cho nó tắt dần, nên cổ tay, khuỷu, ngón rời vật mượt thay vì bật sang thế mới
  buongTay(S) {
    const { t, J, P, bam: bamRa } = S, nam = S.san > 0 /* đang ngã: lớp toàn thân đã lấy thế này làm khóa đầu, chỉ còn ngón phải nhả */, k = this.X.k, DAI = .42; for (const c of this.cam) { if (c.vat || t < c.t || t > c.t + DAI) continue; const s = c.ben, truoc = this.vatCam(s, c.t - 1e-6); if (!truoc || this.cam.some(x => x.tu && x.vat === truoc && Math.abs(x.t - c.t) < .6)) continue; /* trao tay đã có đường riêng */ if ((this.T.tay || []).some(q => q.ben === s && q.t0 <= c.t && q.t1 + (q.ra ?? .38) > c.t)) continue;
      const kho = this.lechBuong ||= new Map(), kh = `${s}${c.t}|${this.tra.muc}`; let L = kho.get(kh);
      if (!L) { const Jg = this.X; this.dangBuong = 1; try { const chup = u => { const S = this.lucMuc(u, this.tra.muc), j = S.J, iq = j.Qa.clone().invert(), v = j['vai' + s]; return { ct: j['co_tay' + s].clone().sub(v).applyQuaternion(iq), kh: j['khuyu' + s].clone().sub(v).applyQuaternion(iq), Q: iq.clone().multiply(j.Qtay[s]), bam: S.bam[s] }; }, a = chup(c.t - 1e-5), b = chup(c.t + 1e-5); L = { ct: a.ct.clone().sub(b.ct), kh: a.kh.clone().sub(b.kh), Q: a.Q.clone().multiply(b.Q.clone().invert()), bam: a.bam }; } finally { this.dangBuong = 0; this.X = Jg; } kho.set(kh, L); }
      const u = (t - c.t) / DAI; if (!nam) { const w = 1 - ss(0, 1, u), v = J['vai' + s], iq = J.Qa.clone().invert(), ct = J['co_tay' + s].clone().sub(v).applyQuaternion(iq).addScaledVector(L.ct, w).applyQuaternion(J.Qa).add(v), kh2 = J['khuyu' + s].clone().sub(v).applyQuaternion(iq).addScaledVector(L.kh, w).applyQuaternion(J.Qa).add(v), Qt = iq.clone().multiply(J.Qtay[s]);
      J['cuc' + s].copy(kh2).sub(v.clone().lerp(ct, .5)).normalize(); this.X.ik(v, ct, DO.canhTay * k, DO.cangTay * k, J['cuc' + s], J['khuyu' + s], J['co_tay' + s]); J.Qtay[s].copy(J.Qa).multiply(new THREE.Quaternion().slerp(L.Q, w)).multiply(Qt); khopPhu(J, this.X, P); }
      const mo = 1 - ss(0, .45, u); if (L.bam && !bamRa[s] && mo > .02) bamRa[s] = { ...L.bam, w: mo * .96 }; }   // ngón nhả trước, cổ tay theo sau
  }
  // hạ tay o xuống và dạt ra h mét, chỉ giải lại riêng cánh tay đó
  haTay(P, J, o, h) { const k = this.X.k, d = o === 'L' ? 1 : -1, T = V(P['a' + o][0] + d * .55 * h, P['a' + o][1] - .80 * h, P['a' + o][2] - .10 * h).multiplyScalar(k).applyQuaternion(J.Qa).add(J['vai' + o]); this.X.ik(J['vai' + o], T, DO.canhTay * k, DO.cangTay * k, J['cuc' + o], J['khuyu' + o], J['co_tay' + o]); this.X.huongTay(o, P); }
  // mức hạ tay cầm đèn theo thời gian: mỗi mốc lấy mức mà từ đó trở lên luôn đủ hở, nới rộng ±NOI giây rồi làm mượt, nên tay đèn nhường trước khi tay kia tới và không nhảy giữa hai phía
  neDen(o) { if (this.ne?.[o]) return this.ne[o]; const m = this.tra.muc; this.tra.muc = 0; /* bảng tính trước luôn ở mức 0, không tùy ai hỏi trước */ try { return this.tinhNe(o); } finally { this.tra.muc = m; } }
  tinhNe(o) {
    const C = (this.ne ||= {}); const n = this.n, R = new Float64Array(n), s = o === 'L' ? 'R' : 'L', buoc = 2, rong = Math.round(.22 * HZ); let co = 0; C[o] = new Float64Array(n); this.dangNe = 1;
    try { for (let i = 0; i < n; i += buoc) { const t = i / HZ; if (!this.tra.laDen?.(this.vatCam(o, t)) || this.vatCam(s, t)) continue; const { P, J, X } = this.luc(t); if (Math.min(...kheDen(J, X, s, o)) > .30) continue; let h = .24, tot = 0; for (; h > -1e-6; h -= .012) { this.haTay(P, J, o, Math.max(0, h)); if (Math.min(...kheDen(J, X, s, o)) < .016) { tot = Math.min(.24, h + .012); break; } } R[i] = tot; if (i) R[i - 1] = Math.max(R[i - buoc], R[i]); if (tot) co = 1; } } finally { this.dangNe = 0; }
    if (!co) return C[o]; const M = new Float64Array(n), cham = (a, r) => { const b = new Float64Array(n); let g = 0; for (let i = -r; i <= r; i++) g += a[cl(i, 0, n - 1)]; for (let i = 0; i < n; i++) { b[i] = g / (2 * r + 1); g += a[Math.min(n - 1, i + r + 1)] - a[Math.max(0, i - r)]; } return b; };
    for (let i = 0; i < n; i++) { let m = 0; for (let j = Math.max(0, i - rong); j <= Math.min(n - 1, i + rong); j++) m = Math.max(m, R[j]); M[i] = m; } return C[o] = cham(cham(M, rong >> 1), rong >> 1);
  }
  // hướng chùm sáng: theo mắt (chậm hơn một nhịp), rồi lần lượt ngả sang từng đích `soi`; đích mới bắt đầu từ hướng đang chiếu nên không giật
  huongDen(t, s) {
    const a = Math.max(0, t - .16), r = A => this.lay(A, a), x = this.lay(this.G.x, t), z = this.lay(this.G.z, t); let y = r(this.G.yaw) + (r(this.N.dy) + r(this.N.vy) + r(this.N.hy)) * .92, c = r(this.N.dx) * .8 + .06;
    for (const q of this.T.soi || []) { if (t < q.t) break; const p = Array.isArray(q.dich) ? q.dich : q.dich && this.tra(q.dich, t)?.p; const u = ss(0, q.dai ?? .5, t - q.t); let y1, c1; if (p) { const g = this.lay(this.G.yaw, t), b = q.tuTay ? (s === 'L' ? .19 : -.19) : 0, f = q.tuTay ? .3 : 0, hx = x + Math.cos(g) * b + Math.sin(g) * f, hz = z - Math.sin(g) * b + Math.cos(g) * f; /* tuTay: ngắm từ bàn tay chứ không từ giữa thân, cần cho đích ở sát người */ y1 = Math.atan2(p[0] - hx, p[2] - hz); c1 = -Math.atan2(p[1] - (q.tuTay ? 1.08 : 1.15), Math.max(.25, Math.hypot(p[0] - hx, p[2] - hz))); } else { y1 = r(this.G.yaw) + (r(this.N.dy) + r(this.N.vy) + r(this.N.hy)) * .92; c1 = r(this.N.dx) * .8 + .06; } y += goc(y1 - y) * u; c = lerp(c, c1, u); }
    return [y + nhieu(t * .9, this.sd + 21) * .025, c + nhieu(t * .8, this.sd + 22) * .018];
  }
  // mục `ngoi` [{ t, dich, den?, dai, len }]: u = 0 đứng, 1 ngồi hẳn
  ngoiLuc(t) { for (const q of this.T.ngoi || []) { const d = q.dai ?? 1.5, l = q.len ?? 1.4; if (t < q.t || (q.den != null && t > q.den + l)) continue; const u = EASE.mem(cl((t - q.t) / d)) * (q.den != null ? 1 - EASE.mem(cl((t - q.den) / l)) : 1), p = this.tra(q.dich, t)?.p; return u > 0 && p ? { u, p } : null; } return null; }
  // các ràng buộc tay đang có hiệu lực lúc t
  // đang ở pha bay của bước chạy: hai chân cùng rời sàn là đúng vật lý. Đi bộ không bao giờ có
  bayLuc(t) { const r = ['L', 'R'].map(s => this.L.buoc.find(b => b.ben === s && t >= b.t0 && t < b.t1)); return !!(r[0] && r[1] && r[0].d.chay && r[1].d.chay); }
  bam(t) { const r = []; for (const q of this.T.tay || []) { const vao = q.vao ?? .42, ra = q.ra ?? .38, w = EASE.mem(cl((t - q.t0) / vao)) * (1 - EASE.mem(cl((t - q.t1) / ra))); if (t < q.t0 || t > q.t1 + ra || w <= 0) continue; const d = q.duong ? { p: lucKhoa(q.duong, t), phap: q.phap } /* bàn tay đi theo đường, như khi lau kính */ : typeof q.dich === 'string' && this.tra.nghi && this.vatCam(q.ben, t) === q.dich.split('.')[0] ? this.tra.nghi(q.dich, t) : this.tra(q.dich, t); r.push({ ben: q.ben, w, kieu: q.kieu || 'nam', d, dich: q.dich, q }); } return r; }
  // cán tròn nhặt được thì nắm từ phía nào cũng được: lòng bàn tay quay về phía vai mình
  phapTay(q, J) { const n = V(...(q.d.phap || [0, 0, 1])); if (q.d.hinh?.tuDo) { const y = V(...q.d.truc).normalize(), h = V().copy(J['vai' + q.ben]).sub(V(...q.d.p)); h.addScaledVector(y, -h.dot(y)); if (h.lengthSq() > 1e-4) n.copy(h); } return n.normalize(); }
  // ngón hướng lên hay xuống trên cán chỉ quyết định một lần, tại lúc tay vừa chạm, nếu không bàn tay lật giữa chừng
  chotTay() { if (this.daChot) return; this.daChot = true; const m = this.tra.muc; this.tra.muc = 0; try { this.tinhChot(); } finally { this.tra.muc = m; } }
  tinhChot() { this.lat = new Map(); for (const q of this.T.tay || []) { if (!q.dich) continue; this.doLat = q; this.latThay = undefined; this.lucGoc(Math.max(0, q.t0 + (q.vao ?? .42))); this.doLat = null; this.lat.set(q, !!this.latThay); } }
  // hướng và vị trí cổ tay để lòng bàn tay áp vào điểm nắm
  ganTay(q, Qs) { const s = q.ben, J = this.X.J, k = this.X.k, n = this.phapTay(q, J), Y = V(...(q.d.truc || [0, 1, 0])).normalize(), Xx = n.clone().multiplyScalar(s === 'R' ? -1 : 1); Y.addScaledVector(Xx, -Y.dot(Xx)).normalize(); if (q.d.ngon) { /* điểm trên người khác: ngón theo hướng với tới, hoặc hướng cho sẵn */ const z = q.d.ngon === 'voi' ? V(...q.d.p).sub(J['vai' + s]).normalize() : V(...q.d.ngon); z.addScaledVector(Xx, -z.dot(Xx)); if (z.lengthSq() > 1e-4) Y.crossVectors(z.normalize(), Xx); if (q.d.chuc) Xx.applyAxisAngle(Y, (s === 'R' ? 1 : -1) * q.d.chuc); /* ngón chúc xuống ôm theo mặt cong */ } if (q.q.nghieng) Y.applyAxisAngle(n, q.q.nghieng * Math.PI / 180); const Z = V().crossVectors(Xx, Y), f = V(...q.d.p).sub(J['vai' + s]); if (q.d.ngon ? false : this.lat?.get(q.q) === undefined ? (q.q.ngonLen ? Z.y < 0 : Z.dot(f) < 0) : this.lat.get(q.q)) { Y.negate(); Z.negate(); if (this.doLat === q.q) this.latThay = true; } else if (this.doLat === q.q) this.latThay = false; const Q = Qs || new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(Xx, Y, Z)), nam = q.kieu === 'nam', o = V((s === 'R' ? 1 : -1) * (nam ? .026 : .020), 0, nam ? .070 : .060).multiplyScalar(k).applyQuaternion(Q); return { Q, T: V(...q.d.p).sub(o), n }; }
  // điểm nhìn/nghe cho máy quay và người khác
  diem(ten, t) { const q = this.diemThan(ten, this.luc(t)); return q.p || q; }
  // điểm trên thân người: { p, phap, truc?, hinh? } để người khác đặt tay; điểm trơn chỉ có tọa độ
  diemThan(ten, s) { const J = s.J, X = this.X, k = X.k, vo = X.v, v = p => [p.x, p.y, p.z], b = ten.slice(-1), d = b === 'L' ? 1 : -1, DAY = .012, da = (goc, Q, p, n, ngon = 'voi', chuc = 0) => ({ p: v(V(...p).multiplyScalar(k).applyQuaternion(Q).add(goc)), phap: v(V(...n).normalize().applyQuaternion(Q)), truc: v(V(0, 1, 0).applyQuaternion(Q)), ngon, ...(chuc ? { chuc } : {}) });
    switch (ten) {
      case 'vaiL': case 'vaiR': return da(J['vai' + b], J.Qc, [d * .004, .050 * vo.tay ** .5, .004], [d * .42, 1, .10], 'voi', .42);
      case 'miengL': case 'miengR': return da(J.dau, J.Qd, [d * .006, .072, .112], [d * .10, -.05, 1], v(V(-d * .80, .60, 0).normalize().applyQuaternion(J.Qd)));   // tay của chính mình che miệng: L/R là bàn tay nào
      case 'gayL': case 'gayR': return da(J.nguc, J.Qc, [d * .105, .286 + .012 * vo.tay, -.012], [d * .30, 1, -.05], v(V(d * .62, -.10, .62).normalize().applyQuaternion(J.Qc)));   // cầu vai, nơi cánh tay người được dìu vắt qua
      case 'suonL': case 'suonR': return da(J.nguc, J.Qc, [d * (vo.nguc[0] * .86 + DAY), -.03, -vo.nguc[1] * .72 - DAY], [d * .62, 0, -.78], v(V(-d * .78, -.10, -.62).normalize().applyQuaternion(J.Qc)));   // mạn sườn sau: chỗ bàn tay vòng qua khi ôm
      case 'lungL': case 'lungR': return da(J.nguc, J.Qc, [d * .075, .10, -vo.nguc[1] - DAY], [0, .05, -1], v(V(-d * .92, -.16, -.1).normalize().applyQuaternion(J.Qc)));
      case 'lungThapL': case 'lungThapR': case 'lungGiuaL': case 'lungGiuaR': return da(J.nguc, J.Qc, [d * .06, ten[4] === 'G' ? .02 : -.07, -vo.eo[1] - DAY - .012], [0, 0, -1], ten[4] === 'G' ? v(V(-d * .9, -.34, -.1).normalize().applyQuaternion(J.Qc)) : 'voi');
      case 'eoL': case 'eoR': return da(J.hong, J.Qh, [d * (vo.eo[0] + DAY + .008), .12, -.02], [d, 0, -.15]);
      case 'ngucL': case 'ngucR': return da(J.nguc, J.Qc, [d * .085, .12, vo.nguc[1] + DAY], [0, .1, 1], v(V(d * .25, 1, 0).normalize().applyQuaternion(J.Qc)));   // đẩy: ngón chỉ lên, không theo hướng với (đẩy thẳng thì hướng đó trùng pháp tuyến)
      case 'cangtayL': case 'cangtayR': case 'baptayL': case 'baptayR': { const c = ten[0] === 'c', A = c ? J['khuyu' + b] : J['vai' + b], B = c ? J['co_tay' + b] : J['khuyu' + b], u = c ? .74 : .66; return { p: v(V().lerpVectors(A, B, u)), truc: v(V().subVectors(B, A).normalize()), phap: [0, 0, 1], hinh: { loai: 'tru', r: (c ? .034 : .050) * k * vo.tay ** .5, dai: .2, tuDo: 1 } }; }
    }
    return this.diemTron(ten, s); }
  diemTron(ten, s) { const J = s.J, v = p => [p.x, p.y, p.z]; switch (ten) { case 'mat': return v(this.X.mat()); case 'dau': return v(V(0, .12 * this.X.k, 0).applyQuaternion(J.Qd).add(J.dau)); case 'nguc': return v(J.nguc); case 'than': case 'hong': return v(J.hong); case 'chan': return s.goc; case 'tayL': return v(J.co_tayL); case 'tayR': return v(J.co_tayR); case 'banL': return v(J.banL); case 'banR': return v(J.banR); default: return v(J.nguc); } }
}
// bài thử QA có lúc thay hàm tính để cố ý gây lỗi: khi đó không được dùng hay cất mảng chung
const GOC_TINH = [DienXuat.prototype.tinhChan, DienXuat.prototype.tinhNhin]; DienXuat.nguyen = () => DienXuat.prototype.tinhChan === GOC_TINH[0] && DienXuat.prototype.tinhNhin === GOC_TINH[1];
