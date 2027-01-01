// BÀN TAY ÁP LÊN ĐẦU: đặt lòng tay chạm đúng mặt da và khép ngón ôm theo, dựa trên chính trường khoảng cách đã tạc ra đầu (dau.js) và bàn tay (tay.js).
// Phần dựng và phép đo dùng chung file này, nên số đo là khoảng cách thật tới mặt. Chạy được trong Node.
import { V, cl, lerp, ss } from '../nen.js';
import { bau } from './khoi-dac.js';
import { KHUON, NHAC, truongDau } from './dau.js';
import { longBan } from './tay.js';
import { DANG_TAY, phangDang } from './khung-da.js';
import { dotNgon, khe } from './ngon.js';
const DEG = Math.PI / 180, nhoMat = new Map();
// mặt ngoài của đầu một người trong hệ J.dau (mét): da mặt, vành tai, lớp tóc ôm sọ
export function matNgoai(hs, k) {
  const kh = JSON.stringify([hs.mat, hs.nu, hs.coDau, k]); let r = nhoMat.get(kh); if (r) return r; const o = { ...KHUON, nam: hs.nu ? 0 : 1, co: hs.nu ? .80 : 1.04, ...(hs.mat || {}) }; o.matE = [o.matX, o.matCao, .0618 + (o.matLoi || 0)]; const sc = k * (hs.coDau || (hs.nu ? 1.13 : 1.10)), f = truongDau(o).du;
  let t = .03; for (let i = 0; i < 60; i++) { const d = f(Math.sin(98 * DEG) * t, .104, -.010 + Math.cos(98 * DEG) * t); if (d > -1e-5) break; t -= d * .8; } const tx = Math.sin(98 * DEG) * t, tz = -.010 + Math.cos(98 * DEG) * t;
  const T = (x, y, z) => { const X = x / sc, Yy = (y - NHAC * k) / sc, Z = (z - .004 * k) / sc; let d = f(X, Yy, Z) - .0075 * ss(.150, .185, Yy - Math.max(0, Z) * .25); if (!o.khongMat) d = Math.min(d, bau(Math.abs(X), Yy, Z, tx + .006, .104 + .019, tz - .010, .0105, .030, .0185)); return d * sc; };
  r = { T, sc, mieng: V(0, .067 * sc + NHAC * k, .0885 * sc + .004 * k), tai: V(tx * sc, .121 * sc + NHAC * k, (tz - .008) * sc + .004 * k) }; nhoMat.set(kh, r); if (nhoMat.size > 60) nhoMat.delete(nhoMat.keys().next().value); return r;
}
// điểm trên mặt lòng bàn tay (hệ tay phải, k = 1): chỗ thịt nhô nhất về phía +x
const LONG = (() => { const r = []; for (const y of [-.030, -.016, 0, .016, .029]) for (const z of [.012, .030, .048, .066, .082]) { if (longBan(0, y, z) > 0) continue; let a = 0, b = .05; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (longBan(m, y, z) < 0) a = m; else b = m; } r.push([a, y, z]); } return r; })();
const p0 = V();
// hàm khoảng cách của đầu, viết trong hệ bàn tay phải (lật gương cho tay trái). R = Qd⁻¹·Qtay, c = cổ tay trong hệ đầu
const trongTay = (M, R, c, g) => (x, y, z) => { p0.set(x * g, y, z).applyQuaternion(R).add(c); return M.T(p0.x, p0.y, p0.z); };
export const kheLong = (M, R, c, g, st) => { const f = trongTay(M, R, c, g); let m = 1; for (const [x, y, z] of LONG) m = Math.min(m, f(x * st, y * st, z * st)); return m; };
// khe trung bình của cả lòng tay: một điểm chạm mà gót bàn tay vênh ra thì nhìn nghiêng vẫn hở
export const kheTB = (M, R, c, g, st) => { const f = trongTay(M, R, c, g); let m = 0; for (const [x, y, z] of LONG) m += Math.max(0, f(x * st, y * st, z * st)); return m / LONG.length; };
// dời cổ tay dọc pháp tuyến n cho tới khi lòng tay vừa chạm da
export function khitLong(M, R, c, g, st, n, dem = .0015) { for (let i = 0; i < 5; i++) { const d = kheLong(M, R, c, g, st) - dem; if (Math.abs(d) < 2e-4) break; c.addScaledVector(n, -d); } return c; }
// chỗ cổ tay (hệ đầu) khi bàn tay hướng R áp vào điểm p: tính một lần cho mỗi người, mỗi kiểu áp
export const nhoCho = new Map(); export function choCoTay(kh, M, R, c0, g, st, n) { const q = kh + '|' + g + '|' + st; let r = nhoCho.get(M) || nhoCho.set(M, new Map()).get(M); if (!r.has(q)) r.set(q, khitLong(M, R, c0.clone(), g, st, n)); return r.get(q); }
// khép từng đốt tới khi chạm da. Ngón nào với ra ngoài đầu thì giữ độ cong mềm của dáng ôm, không nắm lại
export function ngonOm(M, R, c, g, st) {
  const f = trongTay(M, R, c, g), D = phangDang(DANG_TAY.omMat), ra = []; for (let n = 0; n < 4; n++) { const o = n * 4, I = [o, o + 2, o + 3], dich = I.map(i => D[i]), hi = [dich[0] + .42, dich[1] + .45, dich[2] + .25]; D[I[0]] = -.22; D[I[1]] = D[I[2]] = .03; const sach = () => khe(f, dotNgon(D, n, st)) >= .0008;
    for (let v = 0; v < 2; v++) for (let j = 0; j < 3; j++) { let a = D[I[j]], b = hi[j]; if (b <= a) continue; let m = a; const B = 6; for (let i = 1; i <= B; i++) { D[I[j]] = a + (b - a) * i / B; if (!sach()) { let lo = m, h = D[I[j]]; for (let e = 0; e < 6; e++) { const q = (lo + h) / 2; D[I[j]] = q; if (sach()) lo = q; else h = q; } m = lo; break; } m = D[I[j]]; } D[I[j]] = m; }
    const xa = ss(.008, .040, khe(f, dotNgon(D, n, st))); if (xa > 0) I.forEach((i, j) => { D[i] = lerp(D[i], Math.min(D[i], dich[j]), xa); });   // chuyển dần: có ngưỡng thì ngón chớp giữa khép và bung
    ra.push(khe(f, dotNgon(D, n, st))); }
  // ngón cái: nghiêng dần từ duỗi cạnh bàn tay vào phía lòng cho tới khi tì nhẹ
  const mo = phangDang(DANG_TAY.mo), om = phangDang(DANG_TAY.omMat), dat = u => { for (let i = 16; i < 28; i++) D[i] = lerp(mo[i] - (i % 3 === 1 && i < 25 ? .30 : 0), om[i], u); }; let lo = 0, hi = 1; dat(1); if (khe(f, dotNgon(D, 4, st), 1) < .0008) { for (let e = 0; e < 8; e++) { const u = (lo + hi) / 2; dat(u); if (khe(f, dotNgon(D, 4, st), 1) < .0008) hi = u; else lo = u; } dat(lo); } ra.push(khe(f, dotNgon(D, 4, st), 1));
  return { D, khe: ra };
}
// số đo của một bàn tay đang áp: khe lòng tay, chỗ lún sâu nhất kể cả ngón, khe từng ngón (m)
export function doAp(J, hs, k, s, kt) { const g = s === 'R' ? 1 : -1, iq = J.Qd.clone().invert(), M = matNgoai(hs, k), R = iq.clone().multiply(J.Qtay[s]), c = J['co_tay' + s].clone().sub(J.dau).applyQuaternion(iq), st = k * kt, long = kheLong(M, R, c, g, st), N = ngonOm(M, R, c, g, st) ; // riêng môi: mũi có thể chống lòng tay ra, khe chỗ chạm bằng 0 mà miệng vẫn hở
  const m = M.mieng.clone().sub(c).applyQuaternion(R.clone().invert()).divideScalar(st), x = m.x * g; let moi = longBan(x, m.y, m.z) * st; for (let n = 0; n < 4; n++) moi = Math.min(moi, khe((a, b, e) => Math.hypot(a - x * st, b - m.y * st, e - m.z * st), dotNgon(N.D, n, st)));
  return { long, lun: Math.max(0, -long, ...N.khe.map(v => -v)), ngon: N.khe, D: N.D, moi, tb: kheTB(M, R, c, g, st) }; }
