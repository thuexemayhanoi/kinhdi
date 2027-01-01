// NGÓN TAY KHÉP THEO VẬT: từng đốt khép tới khi chạm mặt vật thì dừng, trong tầm khớp thật. Chạy được trong Node để QA đo.
// Ý "khép từng đốt theo trường khoảng cách của vật" từ Emp021/pov-horror-shorts autogrip.ts (8dd316ce, MIT), tự viết lại cho bàn tay này.
import { V, cl, lerp, ss } from '../nen.js';
import { bau } from './khoi-dac.js';
import { NGON, CAI, DANG_TAY, phangDang } from './khung-da.js';
import { longBan } from './tay.js';
const RAD = Math.PI / 180;
export const TAM_NGON = { goc: [0, 90], giua: [0, 105], dau: [0, 70], xoe: [-15, 15], cai: 75 };   // độ; cai = góc gập tối đa giữa hai đốt ngón cái
const HO = .0004;   // khe đệm khi dừng (m)
// Trường khoảng cách của vật trong hệ bàn tay PHẢI, mét thật. hinh: { loai: 'tru', r } | { loai: 'bau', r: [truc, ngang, phap] } | { loai: 'hop', kich: [truc, ngang, phap] (cả cạnh) }
export function truongVat(hinh, tam, truc, phap) {
  const Y = V(...truc).normalize(), N = V(...phap); N.addScaledVector(Y, -N.dot(Y)).normalize(); const S = V().crossVectors(N, Y), q = (x, y, z) => { x -= tam[0]; y -= tam[1]; z -= tam[2]; return [x * Y.x + y * Y.y + z * Y.z, x * S.x + y * S.y + z * S.z, x * N.x + y * N.y + z * N.z]; };
  if (hinh.loai === 'tru') return (x, y, z) => { const p = q(x, y, z); return Math.hypot(p[1], p[2]) - hinh.r; };
  if (hinh.loai === 'bau') return (x, y, z) => { const p = q(x, y, z); return bau(p[0], p[1], p[2], 0, 0, 0, hinh.r[0], hinh.r[1], hinh.r[2]); };
  if (hinh.loai === 'hop') return (x, y, z) => { const p = q(x, y, z).map((v, i) => Math.abs(v) - hinh.kich[i] / 2); return Math.hypot(...p.map(v => Math.max(0, v))) + Math.min(0, Math.max(...p)); };
  return null;
}
const BK = [.975, .905, .84];   // bán kính từng đốt so với NGON.r
// các đốt của một dáng (28 số) trong hệ tay phải, mét thật: [[A, B, r], …]
export function dotNgon(D, n, sc, lui = 0) { const r = []; if (n < 4) { const N = NGON[n], o = n * 4, cs = Math.cos(D[o + 1]), sn = Math.sin(D[o + 1]); let [x, y, z] = N.g, th = D[o]; for (let j = 0; j < 3; j++) { if (j) th += D[o + 1 + j]; const l = N.l[j], a = [x, y, z], c = Math.cos(th) * l; x += Math.sin(th) * l; y -= sn * c; z += cs * c; r.push([a, [x, y, z], N.r * BK[j]]); } } else { let [x, y, z] = CAI.g; for (let j = 0; j < 3; j++) { const o = 16 + j * 3, l = CAI.l[j], d = Math.hypot(D[o], D[o + 1], D[o + 2]), a = [x, y, z]; x += D[o] / d * l; y += D[o + 1] / d * l; z += D[o + 2] / d * l; r.push([a, [x, y, z], CAI.r[j] * (j ? .95 : .9)]); } } return r.map(([a, b, q]) => [a.map((v, i) => v * sc - (i ? 0 : lui)), b.map((v, i) => v * sc - (i ? 0 : lui)), q * sc]); }
// khe hở nhỏ nhất của các đốt từ `tu` tới mặt vật (âm = xuyên)
export const khe = (f, dot, tu = 0) => { let m = 1; for (let j = tu; j < dot.length; j++) { const [a, b, r] = dot[j], e = j === 2 ? 1 - r / Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) : 1; for (let i = j === tu ? 0 : 1; i <= 5; i++) { const t = i / 5 * e; m = Math.min(m, f(lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)) - r); } } return m; };
// tâm vật so với cổ tay (hệ tay phải): đèn đang cầm .018, .072; nắm đồ đứng yên .026, .070 — khớp với canh-song.khungVat và dien-xuat.ganTay
export const tamNam = (cam, k) => [(cam ? .018 : .026) * k, 0, (cam ? .072 : .070) * k];
/* lucNgon(bam, ben, k, { kt, cam }): bam = s.bam[ben] { w, hinh, truc, phap? } với truc, phap theo hệ bàn tay.
   Trả { D: 28 số dáng tay, lui: bàn tay lùi khỏi vật (m), goc: 15 góc độ, dau: 5 đầu ngón [x,y,z] hệ bàn tay, xuyen, ho, khe: khe từng ngón, cham: số ngón chạm } hoặc null khi không có hình vật. */
const nho = new Map();
export function lucNgon(bam, ben, k = 1, { kt = 1, cam = false } = {}) {
  if (!bam?.hinh || !['tru', 'bau', 'hop'].includes(bam.hinh.loai)) return null; const g = ben === 'R' ? 1 : -1, sc = k * kt, lat = v => [v[0] * g, v[1], v[2]], tr = lat(bam.truc || [0, 1, 0]); if (ben === 'L') {/* trục là đường thẳng, lật gương xong vẫn đúng */} const ph = bam.phap ? lat(bam.phap) : [-1, 0, 0];
  const tron = a => a.map(v => Math.round(v * 50) / 50), tq = tron(tr), pq = tron(ph), kh = JSON.stringify([bam.hinh, tq, pq, sc, k, cam]); let r = nho.get(kh); if (!r) { r = giai(bam.hinh, tq, pq, sc, k, cam); if (nho.size > 400) nho.clear(); nho.set(kh, r); }
  return { ...r, dau: r.dau.map(lat) };
}
function giai(hinh, tr, ph, sc, k, cam) {
  const f = truongVat(hinh, tamNam(cam, k), tr, ph), c = tamNam(cam, k);
  // lòng bàn tay: lùi bàn tay khỏi vật cho tới khi mặt vật vừa tì vào lòng
  const mau = []; for (let i = 0; i < 16; i++) for (let j = 0; j <= 10; j++) { const a = i / 16 * Math.PI * 2, y = (j / 5 - 1) * .034 * sc; mau.push([y, Math.cos(a), Math.sin(a)]); } const T = V(...tr).normalize(), A = V(-1, 0, 0).addScaledVector(T, T.x).normalize(), B = V().crossVectors(T, A), diem = []; for (const [y, ca, sa] of mau) { const d = A.clone().multiplyScalar(ca).addScaledVector(B, sa), o = V(...c).addScaledVector(T, y); if (f(o.x, o.y, o.z) > 0) continue; let t0 = 0, t1 = .08; for (let q = 0; q < 14; q++) { const t = (t0 + t1) / 2; if (f(o.x + d.x * t, o.y + d.y * t, o.z + d.z * t) < 0) t0 = t; else t1 = t; } diem.push([o.x + d.x * t0, o.y + d.y * t0, o.z + d.z * t0]); }
  const lun = lui => Math.min(...diem.map(p => longBan((p[0] + lui) / sc, p[1] / sc, p[2] / sc) * sc)); let lui = 0; if (lun(0) < HO) { let a = 0, b = .016; for (let q = 0; q < 12; q++) { const m = (a + b) / 2; if (lun(m) < -.0006) a = m; else b = m; } lui = b; }
  const D = phangDang(DANG_TAY.nam), G = TAM_NGON, ban = (x, y, z) => longBan((x + lui) / sc, y / sc, z / sc) * sc, xo = hinh.loai === 'bau' ? [.17, .03, -.06, -.20] : [.02, 0, -.02, -.05], tran = [0, 0, 0];
  for (const n of [1, 2, 0, 3]) { const o = n * 4, I = [o, o + 2, o + 3], hi = [G.goc[1] * RAD, G.giua[1] * RAD, G.dau[1] * RAD]; D[o + 1] = xo[n]; D[I[0]] = D[I[1]] = D[I[2]] = 0; const hong = () => { const d = dotNgon(D, n, sc, lui); return Math.min(khe(f, d) - HO, khe(ban, d, 1) + .0015); };
    for (let vong = 0; vong < 3; vong++) for (let j = 0; j < 3; j++) { let a = D[I[j]]; const M = n === 1 ? hi[j] : Math.min(hi[j], tran[j] + (n === 3 ? .30 : .16)); while (a < M) { const b = Math.min(M, a + 3 * RAD); D[I[j]] = b; if (hong() >= 0) { a = b; continue; } let p = a, q = b; for (let e = 0; e < 7; e++) { const m = (p + q) / 2; D[I[j]] = m; if (hong() >= 0) p = m; else q = m; } a = p; break; } D[I[j]] = a; }
    if (n === 1) for (let j = 0; j < 3; j++) tran[j] = D[I[j]]; }   // ngón trượt khỏi vật không được khép quá ngón giữa nhiều, nếu không thành nắm đấm
  // ngón cái: tìm tư thế đối diện bốn ngón, chạm vật bằng đốt cuối, không đâm vào vật, lòng bàn tay hay ngón khác
  const kia = [0, 1, 2, 3].flatMap(n => dotNgon(D, n, sc, lui)), G0 = [V(.62, .52, .60), V(.80, .05, .60), V(.62, -.45, .62)].map(v => v.normalize()), xoay = (v, a, b) => { const u = V(0, 1, 0).cross(v).normalize(), w = V().crossVectors(v, u); return v.clone().multiplyScalar(1).addScaledVector(u, a).addScaledVector(w, b).normalize(); }, P = [0, 0, 0, 0, 0, 0], dat = () => { for (let j = 0; j < 3; j++) xoay(G0[j], P[j * 2], P[j * 2 + 1]).toArray(D, 16 + j * 3); }, toi = (a, b) => { let m = 1; for (let i = 0; i <= 3; i++) for (let j = 0; j <= 3; j++) { const u = i / 3, v = j / 3; m = Math.min(m, Math.hypot(lerp(a[0][0], a[1][0], u) - lerp(b[0][0], b[1][0], v), lerp(a[0][1], a[1][1], u) - lerp(b[0][1], b[1][1], v), lerp(a[0][2], a[1][2], u) - lerp(b[0][2], b[1][2], v)) - a[2] - b[2]); } return m; };
  const gia = () => { dat(); const d = dotNgon(D, 4, sc, lui), x = khe(f, d), cuoi = khe(f, d, 2); let e = (Math.max(0, HO - x) * 900) ** 2 + (Math.max(0, cuoi - HO) * 260) ** 2; for (const q of kia) for (const j of [1, 2]) e += (Math.max(0, -.0008 - toi(d[j], q)) * 500) ** 2; const b = Math.min(...[.5, 1].map(t => ban(lerp(d[2][0][0], d[2][1][0], t), lerp(d[2][0][1], d[2][1][1], t), lerp(d[2][0][2], d[2][1][2], t)))) - d[2][2]; e += (Math.max(0, -b) * 400) ** 2; for (let j = 1; j < 3; j++) { const g = V().fromArray(D, 13 + j * 3).angleTo(V().fromArray(D, 16 + j * 3)) / RAD; e += (Math.max(0, g - G.cai + 8) * .2) ** 2; } for (const p of P) e += p * p * .12; return e; };
  let tot = gia(); for (let b = .32; b > .004; b *= .6) for (let lap = 0; lap < 2; lap++) for (let i = 0; i < 6; i++) for (const s of [b, -b]) { const c0 = P[i]; P[i] = cl(c0 + s, -1.1, 1.1); const e = gia(); if (e < tot) tot = e; else P[i] = c0; } dat();
  const d4 = dotNgon(D, 4, sc, lui)[2], e = .001, p = d4[0].map((v, i) => (v + d4[1][i]) / 2), m = V(f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)).normalize(); m.toArray(D, 25);
  return { D, lui, ...doNgon(D, f, sc, lui) };
}
// đo một dáng bất kỳ so với trường f
export function doNgon(D, f, sc, lui = 0) { const kh = [], dau = []; for (let n = 0; n < 5; n++) { const d = dotNgon(D, n, sc, lui); kh.push(khe(f, d)); dau.push(d[2][1]); } const goc = []; for (let n = 0; n < 4; n++) goc.push(D[n * 4] / RAD, D[n * 4 + 2] / RAD, D[n * 4 + 3] / RAD); const V3 = j => V().fromArray(D, 16 + j * 3); goc.push(V3(0).angleTo(V(0, 0, 1)) / RAD, V3(0).angleTo(V3(1)) / RAD, V3(1).angleTo(V3(2)) / RAD); return { goc, dau, khe: kh, xuyen: Math.max(0, -Math.min(...kh)), ho: Math.max(0, ...[...kh].sort((a, b) => a - b).slice(0, 3)), cham: kh.filter(x => x < .002).length }; }
// dáng xòe đón vật trước khi khép
export const DON = phangDang({ n: [[.28, .04, .42, .22], [.30, 0, .46, .24], [.34, -.02, .48, .25], [.40, -.04, .48, .25]], c: [[.44, .70, .56], [.44, .46, .77], [.40, .25, .88]], m: [-.30, .80, -.50] });
export const tronNgon = (r, w) => { const u = ss(.80, 1, w); return [...DON.map((v, i) => lerp(v, r.D[i], u)), r.lui * u]; };
