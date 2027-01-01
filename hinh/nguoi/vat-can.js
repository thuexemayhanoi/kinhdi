// VẬT CẢN CHO TÓC VÀ VẢI: viên nhộng bám đúng mặt áo, tính một lần ở tư thế nghỉ rồi đi theo xương. Nhờ vậy cúi, nằm, bò, ngồi vẫn đúng chỗ.
// Viên nhộng = [ax,ay,az, bx,by,bz, r] (hệ thế giới). Thân là chồng viên nhộng nằm ngang, mỗi viên vừa khít một mặt cắt bầu dục của áo.
import { THREE, V, lerp } from '../nen.js';
import { X } from './khung-da.js';
import { noiMat } from './khoi-dac.js';
const T = new THREE.Matrix4(), q = V();
export class VatCan {
  // mat: trường khoảng cách của áo (lamAo().goc); e = độ dày áo (m thật), dùng cho vai và tay
constructor(K, F, mat, { e = .012, eo = 1.1 } = {}) {
    this.K = K; this.F = F; const { k, H, N, v, vx, B } = F, M = F.mat(e, { eo }), D = this.D = []; this.e = e; this.r = v.tay;
    const gan = p => Object.entries(F.trongAo(p[0] || 1e-4, p[1], p[2])).filter(w => w[1] > .02).map(w => [+w[0], w[1]]), them = (nhom, a, b, r) => D.push({ nhom, a: V(...a), b: V(...b), wa: gan(a), wb: gan(b), r }), ra = (x, y, z, dx, dz, xa = .3) => { let r = .02; for (let q = 0; q < 60 && r < xa * k; q++) { const d = mat(x + dx * r, y, z + dz * r); if (d > -2e-4) break; r += Math.max(-d * .8, .0005); } return Math.min(r, xa * k); };
    // dò mặt trước, mặt sau, hai hông của áo thật tại từng độ cao
    for (let y = H - .02 * k; y < N + .235 * k; y += .038 * k) { const m = noiMat(M, y), c = m[3], t = ra(0, y, c, 0, 1), s = ra(0, y, c, 0, -1), r = (t + s) / 2, z = c + (t - s) / 2, l = Math.max(0, Math.min(ra(0, y, c, 1, 0), m[1] * 1.02) - r) * .96; them(y < H + .10 * k ? 'hong' : 'than', [-l, y, z], [l, y, z], r + .001 * k); }
    for (const s of ['L', 'R']) { const g = B[s].g; them('vai', [g * .018 * k, N + .250 * k, -.016 * k], [g * vx * .90, B[s].vai[1] - .014 * k, -.006 * k], (.034 * Math.sqrt(v.tay)) * k + e); if (F.nu) for (const [x, y] of [[.058, .050], [.060, .020], [.055, .085]]) { const q = .040 * k, r = ra(g * x * k, N + y * k, 0, 0, 1); them('than', [g * x * k, N + y * k, r - q], [g * x * .4 * k, N + y * k, r - q - .006 * k], q + .001 * k); } }
  }
  tu(p, w, out) { const { M, Mn } = this.K; out.set(0, 0, 0); let tg = 0; for (const [b, v] of w) { out.addScaledVector(q.copy(p).applyMatrix4(T.multiplyMatrices(M[b], Mn[b])), v); tg += v; } return out.divideScalar(tg || 1); }
  // nhom: danh sách nhóm cần lấy trong { hong, than, vai }
  lay(nhom, ra = []) { const a = V(), b = V(); for (const d of this.D) { if (!nhom.includes(d.nhom)) continue; this.tu(d.a, d.wa, a); this.tu(d.b, d.wb, b); ra.push([a.x, a.y, a.z, b.x, b.y, b.z, d.r]); } return ra; }
  // cánh tay, cẳng tay trong ống áo
  tay(J, ra = [], cang = 1, them = 0) { const k = this.F.k, t = this.r ** .6, e = this.e * .8 + them; for (const s of ['L', 'R']) { const A = J['vai' + s], B = J['khuyu' + s], C = J['co_tay' + s]; ra.push([A.x, A.y, A.z, B.x, B.y, B.z, .050 * t * k + e]); if (cang) ra.push([B.x, B.y, B.z, C.x, C.y, C.z, .040 * t * k + e]); } return ra; }
  // sọ và khuôn mặt trong hệ đầu M; s = tỉ lệ đầu
  static dau(M, s, ra = []) { const c = (A, B, r) => { const p = V(...A).applyMatrix4(M), g = V(...B).applyMatrix4(M); ra.push([p.x, p.y, p.z, g.x, g.y, g.z, r * s]); }; c([0, .163, -.024], [0, .163, .004], .0790); c([0, .100, .020], [0, .088, .028], .0640); c([0, .135, .030], [0, .100, .050], .0520); c([0, .05, -.02], [0, -.06, -.03], .050); return ra; }
}
// khoảng hở nhỏ nhất (m) từ điểm tới các viên nhộng; âm = đang xuyên. QA dùng
export const hoNhat = (x, y, z, C) => { let m = 9; for (const c of C) { const dx = c[3] - c[0], dy = c[4] - c[1], dz = c[5] - c[2], l = dx * dx + dy * dy + dz * dz || 1e-9; let t = ((x - c[0]) * dx + (y - c[1]) * dy + (z - c[2]) * dz) / l; t = t < 0 ? 0 : t > 1 ? 1 : t; m = Math.min(m, Math.hypot(x - c[0] - dx * t, y - c[1] - dy * t, z - c[2] - dz * t) - c[6]); } return m; };
