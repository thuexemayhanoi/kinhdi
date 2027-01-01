// BÒ VÀ TRƯỜN: bốn điểm chống đặt xuống theo nhịp chéo tay–gối, điểm đang chống đứng yên tuyệt đối, thân đi qua trên nó.
import { quay, RAD } from './kenh.js'; import { ss, cl, lerp, h1 } from '../../../hinh/nen.js';
const GOI = .055, TAY = .030;
// T giây một chu kỳ, L mét một chu kỳ (k = 1), b phần thời gian chống; tay, goi = chỗ đặt giữa nhịp; p,s,d độ nghiêng hông, ngực, đầu; tien = hông chồm trước gối; lac = lắc hông
export const KIEU_BO = {
  goi: { T: 1.12, L: .58, b: .64, tay: [.165, .505], goi: .095, p: 81, s: 1, d: -30, tien: .02, lac: .022, nang: .07, e: [.45, .25, -1], cao: .478 },
  nhanh: { T: .62, L: .74, b: .55, tay: [.175, .53], goi: .10, p: 83, s: 2, d: -38, tien: .05, lac: .026, nang: .085, e: [.55, .2, -1], cao: .462, bg: .50 },
  lui: { T: 1.12, L: .44, b: .66, tay: [.17, .50], goi: .10, p: 79, s: 2, d: -36, tien: .0, lac: .018, nang: .05, e: [.45, .25, -1] },
  chui: { T: 1.25, L: .40, b: .66, tay: [.20, .46], goi: .115, p: 95, s: 3, d: -34, tien: .13, lac: .016, nang: .045, e: [1, .45, -.6], cao: .455, bg: .50 },
  truon: { T: 1.5, L: .38, b: .62, truon: 1 },
  ma: { T: .92, L: .52, b: .60, tay: [.31, .50], goi: .125, p: 92, s: -6, d: -50, tien: .10, lac: .03, nang: .10, e: [1, .9, -.25], giat: 1 },
};
const dua = (F, v, k) => { const [x, z] = quay(v[0] * k, v[2] * k, F[2] * RAD); return [F[0] + x, v[1] * k, F[1] + z]; }, huong = (F, v) => { const [x, z] = quay(v[0], v[2], F[2] * RAD); return [x, v[1], z]; };
export const gocVe = a => ((a + 180) % 360 + 360) % 360 - 180;
// kế hoạch: số chu kỳ, thời lượng, đường đi. `tu` = [x, z, độ], `den` = [x, z]
export function keHoach(kieu, tu, den, k, o = {}) {
  const D = { ...KIEU_BO[kieu] }; if (!KIEU_BO[kieu]) throw Error('kiểu bò lạ ' + kieu); const dx = den[0] - tu[0], dz = den[1] - tu[1], S = Math.hypot(dx, dz), lui = kieu === 'lui', h = S > .02 ? Math.atan2(dx, dz) / RAD + (lui ? 180 : 0) : tu[2], dy = gocVe((o.yaw ?? h) - tu[2]), T = D.T / (o.toc || 1), N = Math.max(1, Math.round(Math.max(S / (D.L * k), Math.abs(dy) / 42))), CUOI = N + .34;
  // tiến đều, vào và ra mềm trong một phần ba chu kỳ
  const r = Math.min(.45, CUOI / 2.2), R = f => { const V = 1 / (CUOI - r), u = cl(f, 0, CUOI); return u < r ? V * u * u / (2 * r) : u > CUOI - r ? 1 - V * (CUOI - u) ** 2 / (2 * r) : V * (u - r / 2); }, F = f => { const u = R(f); return [tu[0] + dx * u, tu[1] + dz * u, tu[2] + dy * ss(0, Math.min(1, .35 + Math.abs(dy) / 120), u)]; };
  const ra = F(CUOI), dai = (CUOI + D.b * .5 + .1) * T; return { D, N, CUOI, T, F, ra: ra.map(v => +v.toFixed(5)), dai: +dai.toFixed(3) };
}
// ghi khóa vào dải. `bd` = giờ bắt đầu; dai = Dai (đã có thế đầu). Trả giờ xong
export function vietBo(dai, KH, t0, k, b, seed = 1) {
  const { D, N, CUOI, T, F } = KH, hong = b.hr; const luc = f => { if (!D.giat) return t0 + f * T; const i = Math.floor(f), u = f - i, g = .25 + .5 * h1(i * 3.3 + seed); return t0 + (i + lerp(u, u < .5 ? u * g * 1.1 : 1 - (1 - u) * (2 - g * 1.1), .55)) * T; } /* thực thể: khựng rồi vọt từng nhịp */, them = (f, o, va) => dai.them(luc(f), o, va), bat = f => ss(0, .55, f) * (1 - ss(CUOI - .3, CUOI + .2, f));
  // điểm chống: [kênh, pha, chỗ đặt giữa nhịp, chỗ đặt khi dừng]
  const ve = (s, v) => s === 'L' ? v : [-v[0], v[1], v[2]], diem = (s, pha, mid, nghi, nang, ghi, bt = D.b) => { let f0 = null, dau = 1; for (let j = 0; j < N + 2; j++) { const a = j + pha, c = a + (1 - bt), giua = c + bt / 2; if (a > CUOI + .25) break; const cuoi = giua >= CUOI, H = F(giua), v = ve(s, cuoi ? nghi : mid); ghi(a, c, H, v, nang, dau); dau = 0; if (cuoi) { f0 = c; break; } } return f0 ?? CUOI; };
  const giu = (f, ...ks) => { for (const c of ks) { const v = dai.cuoi(c); if (v) them(f, { [c]: v }); } }; let xong = CUOI;
  if (!D.truon) {
    const nghiT = [.165, TAY, .505], tay = [D.tay[0], TAY, D.tay[1]], gi = [D.goi, GOI, 0], nghiG = [.095, GOI, 0];
    for (const [s, pt, pg] of [['L', .0, .56], ['R', .5, .06]]) { const d = s === 'L' ? 1 : -1;
      xong = Math.max(xong, diem(s, pt, tay, nghiT, D.nang, (a, c, H, v, h) => { giu(a, 'a' + s, 'gy' + s); const p0 = dai.cuoi('a' + s), p1 = dua(H, v, k); them(a + (c - a) * .5, { ['a' + s]: [lerp(p0[0], p1[0], .55), h * k, lerp(p0[2], p1[2], .55)] }); them(c, { ['a' + s]: p1, ['gy' + s]: [H[2] + d * 7] }, { a: 1.25 }); }));
      xong = Math.max(xong, diem(s, pg, gi, nghiG, .03, (a, c, H, v, h) => { giu(a, 'K' + s, 'T' + s, 'g' + s, 'fy' + s, 'fp' + s, 'q' + s); const p0 = dai.cuoi('K' + s), p1 = dua(H, v, k), y = [H[2] - d * 3]; them(a + (c - a) * .5, { ['K' + s]: [lerp(p0[0], p1[0], .52), (GOI + h) * k, lerp(p0[2], p1[2], .52)], ['fp' + s]: [136] }); them(c, { ['K' + s]: p1, ['T' + s]: dua(H, [v[0], .05, v[2] - .573], k), ['g' + s]: y, ['fy' + s]: y, ['fp' + s]: [138], ['q' + s]: [1] }, { K: 1.15 }); }, D.bg || .52)); }
    const B = 12, M = Math.ceil((xong + .1) * B); for (let i = 1; i <= M; i++) { const f = i / B, H = F(f), w = bat(f), q = 2 * Math.PI * f, lx = D.lac * Math.cos(q - .2) * w, sgn = Math.sin(q);   // tay trái và gối phải nhấc ở đầu chu kỳ: hông dồn sang trái (gối trái đang chống)
      const z = lerp(.02, D.tien, w); them(f, { h: dua(H, [lx, lerp(.487, D.cao || .482, w), z], k), p: [lerp(81, D.p, w), H[2] + 5 * sgn * w, (D.giat ? 7 : 3.2) * Math.cos(q - .4) * w, 0], s: [lerp(1, D.s, w), -8 * sgn * w, -(D.giat ? 11 : 5) * Math.cos(q - .7) * w], d: [lerp(-30, D.d, w) + 2.5 * Math.cos(2 * q + .6) * w, 4 * Math.sin(q - .5) * w, 2 * Math.cos(q - .9) * w], vnL: [.008 + .012 * Math.cos(q) * w], vnR: [.008 - .012 * Math.cos(q) * w], nh: [.8], eL: huong(H, D.e), eR: huong(H, [-D.e[0], D.e[1], D.e[2]]) }); }
    giu(0, 'qL', 'qR'); return luc(xong);
  }
  // trườn: khuỷu này đặt tới trước thì chân bên kia co lên, rồi cả hai cùng kéo đẩy thân trượt qua; bụng sát sàn
  const E0 = [.19, .045, .97], A0 = [.10, TAY, 1.20], Em = [.19, .045, .845], Am = [.10, TAY, 1.08], T0 = [.10, .05, -.573], Tm = [.20, .05, -.42];
  for (const [s, pt, pc] of [['L', .0, .55], ['R', .5, .05]]) { const d = s === 'L' ? 1 : -1;
    xong = Math.max(xong, diem(s, pt, Em, E0, .03, (a, c, H, v) => { const cuoi = Math.abs(v[2] - E0[2]) < 1e-6, w = ve(s, cuoi ? A0 : Am); giu(a, 'E' + s, 'a' + s, 'gy' + s); const e0 = dai.cuoi('E' + s), e1 = dua(H, v, k), a0 = dai.cuoi('a' + s), a1 = dua(H, w, k), ngoai = huong(F((a + c) / 2), [d, 0, 0]), m = (p, q, y) => [lerp(p[0], q[0], .5) + ngoai[0] * .09 * k, y * k, lerp(p[2], q[2], .5) + ngoai[2] * .09 * k]; them((a + c) / 2, { ['E' + s]: m(e0, e1, .115), ['a' + s]: m(a0, a1, .10) }); them(c, { ['E' + s]: e1, ['a' + s]: a1, ['gy' + s]: [H[2] - d * 14] }, { E: 1.2, a: 1.2 }); }));
    xong = Math.max(xong, diem(s, pc, Tm, T0, .0, (a, c, H, v) => { giu(a, 'T' + s, 'fy' + s, 'fp' + s, 'n' + s); const cuoi = Math.abs(v[2] - T0[2]) < 1e-6, p0 = dai.cuoi('T' + s), p1 = dua(H, v, k); them((a + c) / 2, { ['T' + s]: [lerp(p0[0], p1[0], .5), .062 * k, lerp(p0[2], p1[2], .5)] }); them(c, { ['T' + s]: p1, ['fy' + s]: [H[2] + (cuoi ? d * -6 : d * 26)], ['fp' + s]: [cuoi ? 140 : 112], ['n' + s]: huong(H, [d * (cuoi ? .35 : .56), cuoi ? -1 : -.25, cuoi ? .2 : .7]) }, { T: 1.1 }); })); }
  const B = 12, M = Math.ceil((xong + .1) * B); for (let i = 1; i <= M; i++) { const f = i / B, H = F(f), w = bat(f), q = 2 * Math.PI * f; them(f, { h: dua(H, [.014 * Math.cos(q) * w, hong + .012 + .008 * w, .425], k), p: [84, H[2] + 7 * Math.sin(q) * w, 0, -5 * Math.cos(q) * w], s: [-22, 0, -7 * Math.sin(q - .3) * w], d: [-38 + 3 * Math.cos(2 * q) * w, 6 * Math.sin(q - .5) * w, 0], nh: [.7] }); }
  return luc(xong);
}
