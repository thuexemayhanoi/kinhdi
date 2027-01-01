// KÊNH TƯ THẾ cho lúc người rời thế đứng (ngã, bò, ngồi dậy): mỗi kênh một dãy khóa riêng, tính sẵn bảng 60 Hz rồi nội suy bậc ba.
// Hai khóa liền nhau bằng nhau thì kênh đứng yên tuyệt đối giữa hai khóa, nhờ vậy tay, gối, mũi chân khóa cứng xuống sàn.
import { cl, V } from '../../../hinh/nen.js';
const HZ = 60, RAD = Math.PI / 180;
// loại kênh: v vị trí trên sàn, h hướng, y góc quanh trục đứng (độ), t trị riêng
export const KENH = { h: [3, 'v'], p: [4, 'p'], s: [3, 't'], d: [3, 't'], nh: [1, 't'] };
// mỗi bên: a cổ tay, e hướng khuỷu, t cổ tay theo ngực, eb khuỷu theo ngực, m mức bám theo ngực, op lòng bàn tay áp sàn, gy hướng ngón, E khuỷu chống, r mức chống khuỷu, vn vai nhô
// T khớp mũi chân, fy hướng bàn chân, fp độ ngửa, n hướng gối, K gối chống, g hướng cẳng chân, q mức chống gối
export const BEN = { a: [3, 'v'], e: [3, 'h'], t: [3, 't'], eb: [3, 't'], m: [1, 't'], op: [1, 't'], gy: [1, 'y'], E: [3, 'v'], r: [1, 't'], vn: [1, 't'], T: [3, 'v'], fy: [1, 'y'], fp: [1, 't'], n: [3, 'h'], K: [3, 'v'], g: [1, 'y'], q: [1, 't'] };
for (const k in BEN) for (const s of ['L', 'R']) KENH[k + s] = BEN[k];
const laGiu = v => v[0] === 'giu';
const LAT = { v: v => [-v[0], v[1], v[2]], h: v => [-v[0], v[1], v[2]], y: v => [-v[0]] }, latBen = (k, v) => laGiu(v) ? v : k === 't' || k === 'eb' ? LAT.v(v) : (LAT[BEN[k][1]] || (x => x))(v), mg = v => Array.isArray(v) ? v : [v];
// { a: … } = cả hai bên đối xứng, { aL, aR } = từng bên. Trả khóa đủ tên
export function moRong(o) { const r = {}; for (const [k, v] of Object.entries(o)) { if (BEN[k] && !KENH[k]) { r[k + 'L'] = mg(v); r[k + 'R'] = latBen(k, mg(v)); } } for (const [k, v] of Object.entries(o)) if (KENH[k]) r[k] = mg(v); else if (!BEN[k]) throw Error('kênh lạ ' + k); return r; }
// lật trái phải một khóa đã đủ tên
export function latKhoa(o) { const r = {}; for (const [k, v] of Object.entries(o)) { if (k === 'h') r.h = LAT.v(v); else if (k === 'p') r.p = [v[0], -v[1], -v[2], -(v[3] || 0)]; else if (k === 's' || k === 'd') r[k] = [v[0], -v[1], -v[2]]; else if (k === 'nh') r.nh = v; else { const b = k.slice(0, -1), s = k.slice(-1); r[b + (s === 'L' ? 'R' : 'L')] = latBen(b, v); } } return r; }
export const quay = (x, z, y) => [x * Math.cos(y) + z * Math.sin(y), -x * Math.sin(y) + z * Math.cos(y)];
// khóa viết trong khung (gốc [x, z, độ], tỉ lệ người k) → thế giới
export function raThe(o, [X, Z, Y], k) { const y = Y * RAD, r = {}; for (const [c, v] of Object.entries(o)) { const l = KENH[c][1]; if (laGiu(v)) { r[c] = v; continue; } if (l === 'v') { const [x, z] = quay(v[0] * k, v[2] * k, y); r[c] = [X + x, v[1] * k, Z + z]; } else if (l === 'h') { const [x, z] = quay(v[0], v[2], y); r[c] = [x, v[1], z]; } else if (l === 'y') r[c] = [v[0] + Y]; else if (l === 'p') r[c] = [v[0], v[1] + Y, v[2], v[3] || 0]; else r[c] = v; } return r; }
// một dải khóa: add(t, {kênh: trị}, { va: {kênh: hệ số}, dai }) ; va = độ dốc lúc tới khóa so với trung bình đoạn (2 = rơi nhanh dần rồi bị chặn)
export class Dai {
  constructor() { this.K = {}; }
  them(t, o, va = {}) { for (const [c, v] of Object.entries(o)) { const L = this.K[c] ||= []; while (L.length && L[L.length - 1].t > t - 1e-4) L.pop(); L.push({ t, v: [...v], va: va[c] ?? va[c.slice(0, -1)] }); } return this; }
  doc(c, v) { const L = this.K[c]; if (L?.length) L[0].m = v; }   // độ dốc đầu kênh
  cuoi(c) { const L = this.K[c]; return L?.[L.length - 1].v; }
  // tính bảng từ giờ a tới b
  nung(a, b) { this.a = a; const n = this.n = Math.ceil((b - a) * HZ) + 6, B = this.B = {}; for (const [c, L] of Object.entries(this.K)) { const q = L[0].v.length, R = B[c] = Array.from({ length: q }, () => new Float64Array(n)); for (let i = 0; i < q; i++) { const m = [], N = L.length, d = j => (L[j + 1].v[i] - L[j].v[i]) / (L[j + 1].t - L[j].t);
      for (let j = 0; j < N; j++) { const t = !j ? null : d(j - 1), s = j < N - 1 ? d(j) : null; m.push(t == null ? L[0].m?.[i] ?? 0 : s == null || t * s <= 0 ? 0 : (w => 3 * w / ((w + (L[j].t - L[j - 1].t)) / s + (w + (L[j + 1].t - L[j].t)) / t) * 1)((L[j + 1].t - L[j - 1].t))); }
      let j = 0; for (let x = 0; x < n; x++) { const t = a + (x - 2) / HZ; if (t <= L[0].t) { R[i][x] = L[0].v[i] + (L[0].m?.[i] ?? 0) * (t - L[0].t); continue; } while (j < N - 1 && t >= L[j + 1].t) j++; if (j >= N - 1) { R[i][x] = L[N - 1].v[i]; continue; } const A = L[j], C = L[j + 1], h = C.t - A.t, u = (t - A.t) / h, D = C.v[i] - A.v[i], vi = K => Array.isArray(K.va) ? K.va[i] : K.va, m0 = vi(A) != null && j ? 0 : m[j], m1 = vi(C) != null ? vi(C) * D / h : m[j + 1]; const u2 = u * u, u3 = u2 * u; R[i][x] = A.v[i] + D * (3 * u2 - 2 * u3) + h * (m0 * (u3 - 2 * u2 + u) + m1 * (u3 - u2)); } } } return this; }
  // trị lúc t, nội suy B-spline bậc ba: cú chạm sàn trải ra hai phần sáu mươi giây như da thịt nén lại, chỗ đứng yên vẫn đúng từng số
  tai(t, ra = {}) { const x = cl((t - this.a) * HZ + 2, 1, this.n - 3.001), i = Math.floor(x), u = x - i, v = 1 - u, w0 = v * v * v / 6, w3 = u * u * u / 6, w1 = (3 * u * u * u - 6 * u * u + 4) / 6, w2 = (3 * v * v * v - 6 * v * v + 4) / 6; for (const c in this.B) { const R = this.B[c], r = ra[c] ||= []; for (let j = 0; j < R.length; j++) { const A = R[j]; r[j] = A[i - 1] * w0 + A[i] * w1 + A[i + 1] * w2 + A[i + 2] * w3; } } return ra; }
}
export { V, RAD, HZ };
