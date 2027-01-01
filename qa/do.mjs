// ĐO: các phép đo dùng chung cho QA (chụp khớp, hộp cản, tia, chiếu lên khung). Chạy trong Node, không cần WebGL.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { V, THREE, cl } from '../hinh/nen.js';
import { DO } from '../hinh/nguoi/xuong.js';
import { mucSan } from '../dong-co/lop/toan-than.js';
import { docTep } from '../thu-vien/doc.js';
export const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const taiThuVien = () => ({ DT: docTep(fs.readFileSync(path.join(GOC, 'thu-vien/dong-tac.txt'), 'utf8')), nguoi: JSON.parse(fs.readFileSync(path.join(GOC, 'du-lieu/nguoi.json'), 'utf8')) });
const a3 = p => [p.x, p.y, p.z];
export const tru3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cham3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], dai3 = a => Math.hypot(a[0], a[1], a[2]), cach = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), ngang = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]), tron3 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
// điểm trong lòng bàn tay, chỗ thật sự phải chạm vật (cùng số với ganTay trong diễn xuất)
export const longTay = (J, s, k, nam) => a3(V((s === 'R' ? 1 : -1) * (nam ? .026 : .020), 0, nam ? .070 : .060).multiplyScalar(k).applyQuaternion(J.Qtay[s]).add(J['co_tay' + s]));
const KHOP = ['hong', 'nguc', 'co', 'dau', 'vaiL', 'vaiR', 'khuyuL', 'khuyuR', 'co_tayL', 'co_tayR', 'hgL', 'hgR', 'goiL', 'goiR', 'mc2L', 'mc2R', 'banL', 'banR', 'muiL', 'muiR'];
const DIEM_NHAY = [...KHOP, 'ngonL', 'ngonR', 'mat'];
// Chụp mọi khớp ra số thường: DienXuat dùng lại cùng một bộ nhớ J giữa các lần gọi nên phải chép ngay.
export function chup(dx, t) {
  const s = dx.luc(t), J = s.J, X = dx.X, k = X.k, o = { t, an: s.an, yaw: s.yaw, goc: s.goc, k, chop: s.chop, khau: s.khau?.mo || 0, nhin: s.nhin }; for (const n of KHOP) o[n] = a3(J[n]); o.mat = a3(X.mat()); o.dinh = a3(V(0, .235 * k, 0).applyQuaternion(J.Qd).add(J.dau));
  for (const b of ['L', 'R']) { o['ngon' + b] = a3(V(0, 0, .17 * k).applyQuaternion(J.Qtay[b]).add(J['co_tay' + b])); o['hut' + b] = J['hut' + b]; }
  o.truoc = a3(V(0, 0, 1).applyQuaternion(J.Qd)); o.truocHong = a3(V(0, 0, 1).applyQuaternion(J.Qh));
  const e = new THREE.Euler().setFromQuaternion(J.Qc.clone().invert().multiply(J.Qd), 'YXZ'); o.dauGoc = [e.x, e.y, e.z].map(v => v * 180 / Math.PI); const e2 = new THREE.Euler().setFromQuaternion(J.Qh.clone().invert().multiply(J.Qd), 'YXZ'); o.dauHong = e2.y * 180 / Math.PI;
  const tt = dx.tuThe(t); const san = mucSan(dx, t); o.san = san; o.chan = Math.max(tt.chan, dx.ngoiLuc?.(t)?.u || 0, san > 0 ? Math.max(san, .002) : 0); /* ngã, bò: bàn chân không còn là chân trụ, đo riêng ở qa/v7/toan-than.mjs */ const i = Math.min(dx.n - 1, Math.round(t * 60)); o.tru = { L: !!dx.F.L[i].tru, R: !!dx.F.R[i].tru };
  // bam() tra điểm của đạo cụ, có thể gọi lại luc() của chính người này, nên để cuối cùng; long tay đã chép trước
  const lt = { L: { nam: longTay(J, 'L', k, true), mo: longTay(J, 'L', k, false) }, R: { nam: longTay(J, 'R', k, true), mo: longTay(J, 'R', k, false) } }, ht = { L: J.hutTayL || 0, R: J.hutTayR || 0 };
  o.bam = dx.bam(t).map(q => ({ ben: q.ben, w: q.w, kieu: q.kieu, dich: q.dich, co: !!q.d, hut: ht[q.ben], ho: q.d ? cach(lt[q.ben][q.kieu === 'nam' ? 'nam' : 'mo'], q.d.p) : null, p: q.d?.p })); return o;
}
export const TEN_NHAY = DIEM_NHAY;
// góc gập của khớp (0 = thẳng) tính bằng độ
export const gap = (a, b, c) => { const u = tru3(b, a), v = tru3(c, b); return Math.acos(cl(cham3(u, v) / (dai3(u) * dai3(v) || 1), -1, 1)) * 180 / Math.PI; };
// ——— hộp cản ——— mọi dạng đưa về { x0,x1,y0,y1,z0,z1 } trong hệ riêng { o, yaw }
export function hopBoi(boi, film, ma) { return (boi.can || []).map(c => hopTu(c)).filter(Boolean); }
export function hopTu(c, K) {
  if (Array.isArray(c)) return c.length >= 4 ? { ten: 'tường', o: [0, 0, 0], yaw: 0, x0: Math.min(c[0], c[2]), x1: Math.max(c[0], c[2]), z0: Math.min(c[1], c[3]), z1: Math.max(c[1], c[3]), y0: c[4] ?? 0, y1: c[5] ?? 2.7, K } : null;
  if (c?.a && c?.b) { const dx = c.b[0] - c.a[0], dz = c.b[1] - c.a[1], l = Math.hypot(dx, dz), d = (c.day || .04) / 2, y = c.y || [0, 2]; return { o: [c.a[0], 0, c.a[1]], yaw: Math.atan2(-dz, dx), x0: 0, x1: l, z0: -d, z1: d, y0: y[0], y1: y[1], K }; }
  if (c?.p && c?.kich) return { o: [c.p[0], 0, c.p[2]], yaw: (c.yaw || 0) * Math.PI / 180, x0: -c.kich[0] / 2, x1: c.kich[0] / 2, z0: -c.kich[2] / 2, z1: c.kich[2] / 2, y0: c.p[1] - c.kich[1] / 2, y1: c.p[1] + c.kich[1] / 2, K };
  return null;
}
const veHe = (h, p) => { let q = p; if (h.K) { const v = V(...p).sub(h.K.p).applyQuaternion(h.K.q.clone().invert()); q = [v.x, v.y, v.z]; } const x = q[0] - h.o[0], z = q[2] - h.o[2], c = Math.cos(-h.yaw), s = Math.sin(-h.yaw); return [x * c + z * s, q[1] - h.o[1], -x * s + z * c]; };
// khoảng cách có dấu tới hộp: âm = ở trong, trị tuyệt đối = độ sâu tới mặt gần nhất
export function cachHop(h, p) { const q = veHe(h, p), dx = Math.max(h.x0 - q[0], q[0] - h.x1), dy = Math.max(h.y0 - q[1], q[1] - h.y1), dz = Math.max(h.z0 - q[2], q[2] - h.z1); const m = Math.max(dx, dy, dz); return m <= 0 ? m : Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)); }
// đoạn thẳng a→b có cắt hộp không (trả tham số vào hoặc null)
export function catHop(h, a, b, r = 0) { const A = veHe(h, a), B = veHe(h, b); let t0 = 0, t1 = 1; for (const [i, lo, hi] of [[0, h.x0 - r, h.x1 + r], [1, h.y0 - r, h.y1 + r], [2, h.z0 - r, h.z1 + r]]) { const d = B[i] - A[i]; if (Math.abs(d) < 1e-9) { if (A[i] < lo || A[i] > hi) return null; continue; } let u = (lo - A[i]) / d, v = (hi - A[i]) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return null; } return t0; }
export const cachDoan = (p, a, b) => { const d = tru3(b, a), l = cham3(d, d) || 1e-9, u = cl(cham3(tru3(p, a), d) / l); return [cach(p, tron3(a, b, u)), u]; };
// hai đoạn: khoảng cách gần nhất, lấy mẫu đủ mịn cho tia nhìn cắt thân người
export const cachHaiDoan = (a, b, c, d) => { let m = 9; for (let i = 0; i <= 8; i++) m = Math.min(m, cachDoan(tron3(c, d, i / 8), a, b)[0]); for (let i = 0; i <= 16; i++) m = Math.min(m, cachDoan(tron3(a, b, i / 16), c, d)[0]); return m; };
// các khối thân dùng kiểm va chạm: [điểm, bán kính, tên]
export const thanKhoi = o => [[o.hong, .11, 'hông'], [o.nguc, .115, 'ngực'], [tron3(o.nguc, o.co, .6), .11, 'vai'], [tron3(o.dau, o.dinh, .55), .09, 'đầu'], [o.goiL, .05, 'gối trái'], [o.goiR, .05, 'gối phải'], [tron3(o.goiL, o.mc2L, .6), .04, 'cẳng chân trái'], [tron3(o.goiR, o.mc2R, .6), .04, 'cẳng chân phải'], [o.vaiL, .05, 'vai trái'], [o.vaiR, .05, 'vai phải']].map(([p, r, t]) => [p, r * o.k, t]);
export const hopVat = (c, t, boQua) => { const r = []; for (const [id, v] of Object.entries(c.VAT)) { if (!v.mod.can || boQua?.(id)) continue; const K = c.khungVat(id, t); if (K.ai) continue; for (const h of v.mod.can(v.ts, v.f(t)) || []) { const q = hopTu(h, K); if (q) { q.ten = id; r.push(q); } else r.la = (r.la || new Set()).add(id); } } return r; };
// chiếu lên khung: [x, y] −1..1 (y dương là lên), z = khoảng cách trước máy; có tính nghiêng máy
export function chieuMay(may, tile) { const P = may.pos, z = tru3(may.target, P), lz = dai3(z) || 1; z.forEach((_, i) => z[i] /= lz); let x = [-z[2], 0, z[0]]; const lx = dai3(x) || 1; x = x.map(v => v / lx); let y = [x[1] * z[2] - x[2] * z[1], x[2] * z[0] - x[0] * z[2], x[0] * z[1] - x[1] * z[0]]; const g = (may.nghieng || 0) * Math.PI / 180, c = Math.cos(g), s = Math.sin(g), X = x.map((v, i) => v * c - y[i] * s), Y = y.map((v, i) => v * c + x[i] * s), h = Math.tan(may.fov * Math.PI / 360); return p => { const d = tru3(p, P), D = cham3(d, z), m = Math.max(Math.abs(D), 1e-3); return [cham3(d, X) / (m * h * tile), cham3(d, Y) / (m * h), D]; }; }
// hộp bao người trên khung, có nới theo bề dày thân và đầu
export function hopNguoi(o, ch, may, tile) { let x0 = 9, x1 = -9, y0 = 9, y1 = -9, n = 0; const h = Math.tan(may.fov * Math.PI / 360); for (const [p, r] of [...['vaiL', 'vaiR', 'khuyuL', 'khuyuR', 'ngonL', 'ngonR', 'goiL', 'goiR', 'muiL', 'muiR', 'mc2L', 'mc2R', 'hgL', 'hgR'].map(k => [o[k], .055]), [o.dau, .10], [o.dinh, .05], [o.hong, .13], [o.nguc, .13]]) { const q = ch(p); if (q[2] < .05) continue; n++; const ry = r * o.k / (q[2] * h), rx = ry / tile; x0 = Math.min(x0, q[0] - rx); x1 = Math.max(x1, q[0] + rx); y0 = Math.min(y0, q[1] - ry); y1 = Math.max(y1, q[1] + ry); } return n < 3 ? null : [x0, y0, x1, y1]; }
// các viên nhộng của thân chiếu lên khung [x0,y0,x1,y1,r] theo điểm ảnh, hơi nhỏ hơn thân thật: để đo đúng người, không dính nền trong hộp
export function khoiNguoi(o, ch, may, W, H) { const h = Math.tan(may.fov * Math.PI / 360), r = []; for (const [a, b, q] of [[o.hong, o.co, .095], [o.dau, o.dinh, .07], ...['L', 'R'].flatMap(s => [[o['vai' + s], o['khuyu' + s], .032], [o['khuyu' + s], o['co_tay' + s], .026], [o['co_tay' + s], o['ngon' + s], .022], [o['hg' + s], o['goi' + s], .055], [o['goi' + s], o['mc2' + s], .04]])]) { const A = ch(a), B = ch(b); if (A[2] < .1 || B[2] < .1) continue; r.push([(A[0] + 1) / 2 * W, (1 - A[1]) / 2 * H, (B[0] + 1) / 2 * W, (1 - B[1]) / 2 * H, q * o.k / (A[2] * h) * H / 2].map(v => Math.round(v * 10) / 10)); } return r; }
export { DO };
