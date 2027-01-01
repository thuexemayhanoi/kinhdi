// Phần dùng chung của nhóm kỹ thuật 2: nguồn sáng và độ rọi có màu, có pháp tuyến, có bóng tường; đếm lần đổi sáng; bóng đổ; máy quay theo kiểu MQ.
import { THREE, V, cl, lerp, hatGiong, bam } from '../hinh/nen.js';
import { gop } from './chung.js'; import { dungMay, kiemMay, biChe as biCheMay, ngam } from '../dong-co/may-quay.js'; import { hienLuc, beBong } from '../hinh/hien.js';
export * from './chung.js'; export { dungMay, kiemMay, ngam, hienLuc, beBong, V, THREE };
const RAD = Math.PI / 180;
// như `gop`, nhưng thử trên phim nền `phong` (đủ đèn, gương, ghế, hai cảnh). `mau` ở đây là tham số mẫu cho phim đó
export const gop2 = (nhom, MA) => gop(nhom, Object.fromEntries(Object.entries(MA).map(([id, m]) => [id, { phimThu: 'phong', ...m, mau: { [m.phimThu || 'phong']: m.mau || {}, phong: m.mau || {}, my: m.mau || {}, nhat: m.mau || {} } }])));
export const TC = { tuyChon: 1, macDinh: undefined };   // tham số tùy chọn: bỏ mặc định của đề, kỹ thuật tự tìm

// ——— nguồn sáng đang bật ở t ———
export function nguon(s, t) {
  const C = s.C, r = []; for (const [id, d0] of Object.entries({ ...s.boi.den, ...(C.denThem || {}) })) { const d = { ...d0, ...(C.denTs?.[id] || {}) }, k = s.mucDen(id, t); if (k <= .002) continue; const P = d.p ? V(...d.p) : null; r.push({ id, d, k, P, H: d.den && P ? V(...d.den).sub(P).normalize() : V(...(d.huong || [0, -1, 0])).normalize(), I: (d.cuong ?? 1) * k, mau: new THREE.Color(d.mau || '#fff') }); }
  for (const id in s.VAT) { const v = s.VAT[id]; if (!v.mod.den) continue; const d = v.mod.den(v.ts), k = (s.trangThaiVat(id, t).sang ?? 1) * s.mucDen(id, t); if (k <= .002) continue; const K = s.khungVat(id, t); r.push({ id, d, k, vat: 1, cam: K.ai, P: V(...d.p).add(V(...(v.mod.denLech?.(s.trangThaiVat(id, t), v.ts) || [0, 0, 0]))).applyQuaternion(K.q).add(K.p), H: V(...(d.huong || [0, 1, 0])).applyQuaternion(K.q).normalize(), I: (d.cuong ?? 1) * k, mau: new THREE.Color(d.mau || '#fff') }); } return r;
}
// độ rọi tại điểm p: { r, g, b, e, theo: {đèn: phần góp} }. n = pháp tuyến mặt nhận; che = tính bóng tường và đồ đạc cho đèn có đổ bóng
export function roi(s, p, t, { n = null, bo = [], chi = null, che = 1, boNguoi = [] } = {}) {
  const Q = V(...p), R = { r: 0, g: 0, b: 0, theo: {} }, nn = n ? V(...n).normalize() : null; for (const q of nguon(s, t)) { if (bo.includes(q.id) || (chi && !chi.includes(q.id))) continue; let f = 0; const d = q.d; if (d.loai === 'bau') { const u = nn ? .5 + .5 * nn.y : .5, D = new THREE.Color(d.dat || '#222222'), I = q.I; R.r += I * lerp(D.r, q.mau.r, u); R.g += I * lerp(D.g, q.mau.g, u); R.b += I * lerp(D.b, q.mau.b, u); continue; }
    if (d.loai === 'huong') f = q.I * (nn ? Math.max(0, -nn.dot(q.H)) : 1); else { const v = V().copy(Q).sub(q.P), l = v.length(), tam = d.tam || 8; v.normalize(); f = q.I / Math.max(l ** (d.giam ?? 2), .01) * cl(1 - (l / tam) ** 4) ** 2 * (nn ? Math.max(0, -nn.dot(v)) : 1); if (d.loai !== 'diem') { const c = v.dot(q.H), c0 = Math.cos((d.goc || 40) * RAD), c1 = Math.cos((d.goc || 40) * RAD * (1 - (d.mem ?? .6))); const u = cl((c - c0) / Math.max(1e-4, c1 - c0)); f *= u * u * (3 - 2 * u); } if (f > 0 && che && d.bong && biCheMay(s, q.P.toArray(), p, t, [...boNguoi, ...(q.cam ? [q.cam] : [])])) f = 0; }
    R.theo[q.id] = f; R.r += f * q.mau.r; R.g += f * q.mau.g; R.b += f * q.mau.b; } R.e = .2126 * R.r + .7152 * R.g + .0722 * R.b; return R;
}
// độ sáng cảm nhận L* của một mặt có hệ số phản xạ ro dưới độ rọi e, sau phơi sáng của bộ dựng
export const Lsao = (e, ro = .35, ev = 0) => { const x = ro * e / Math.PI * 2 ** ev * .92, Y = cl((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14)); return Math.max(0, 116 * Math.cbrt(Y) - 16); };
// hai má và trán của một mặt: điểm + pháp tuyến
export const mat3 = (s, nv, t) => { const J = s.nguoi[nv].luc(t).J, Q = J.Qd.clone(), m = s.nguoi[nv].diem('mat', t), q = (x, y, z, nx, ny, nz) => ({ p: V(x, y, z).applyQuaternion(Q).add(V(...m)).toArray(), n: V(nx, ny, nz).applyQuaternion(Q).toArray() }); return { trai: q(.05, -.03, .02, .8, 0, .6), phai: q(-.05, -.03, .02, -.8, 0, .6), tran: q(0, .07, .02, 0, .35, .94), duoi: q(0, -.10, .02, 0, -.75, .66), giua: q(0, -.02, .03, 0, 0, 1) }; };

// ——— đổi sáng ——— chuỗi mức A lấy ở fps; đếm các lần đổi chiều có biên > nguong (phần của mức cao nhất)
export function lanDoi(A, fps = 24, nguong = .2) { const m = Math.max(...A, 1e-6) * nguong, r = []; let ht = 0, lo = A[0], hi = A[0]; for (let i = 1; i < A.length; i++) { const v = A[i]; if (ht <= 0) lo = Math.min(lo, v); if (ht >= 0) hi = Math.max(hi, v); if (ht <= 0 && v - lo > m) { ht = 1; hi = v; r.push(i / fps); } else if (ht >= 0 && hi - v > m) { ht = -1; lo = v; r.push(i / fps); } } return r; }
export const nhieuNhat1s = L => { let m = 0; for (let i = 0; i < L.length; i++) { let n = 0; for (let j = i; j < L.length && L[j] < L[i] + 1 - 1e-6; j++) n++; m = Math.max(m, n); } return m; };
// tổng mức sáng của phòng theo thời gian (trọng số theo độ rọi ở giữa phòng), để kiểm trần ba lần đổi mạnh mỗi giây
export const sangPhong = (s, t, p = [0, 1.2, 1]) => roi(s, p, t, { che: 0 }).e;
export const muc = (d, F, c, id, t0, t1, b = 1 / 24) => { const r = []; for (let t = t0; t <= t1 + 1e-9; t += b) r.push(d.mucDen(F, c, id, t)); return r; };
// chuỗi bậc cho đèn: moc = [[t, mức]], mỗi bậc chuyển trong `ra` giây rồi giữ phẳng
export const bacDen = (v0, moc, ra = .05) => { const K = []; let v = v0; for (const [t, m] of moc) { K.push([t, v, 'deu'], [t + ra, m, 'deu']); v = m; } return K; };
export const rd = (cx, them = '') => hatGiong(bam(cx.id + cx.maCanh + them) ^ (cx.film.seed || 1));
export const denPhong = (cx, t) => nguon(cx.song(), t).filter(q => q.d.loai !== 'bau' && q.d.loai !== 'huong' && !q.cam);
// đổi mức đèn nào cũng được: đèn bối cảnh và đèn là đạo cụ
export const khoaDen = (cx, id) => cx.den(id);

// ——— bóng đổ ——— bóng của một điểm trên sàn (y = 0) hoặc trên mặt phẳng đứng { p, n }, đã tính `hien`
export const bongDiem = (P, L, h, chan, mat = null) => { const Q = V(...(h ? beBong(P, L, h, chan) : P)), D = Q.clone().sub(V(...L)); if (!mat) { if (D.y >= -1e-6) return null; const k = -L[1] / D.y; return [L[0] + D.x * k, 0, L[2] + D.z * k]; } const n = V(...mat.n), a = V(...mat.p).sub(V(...L)).dot(n), b = D.dot(n); if (a / b <= 1) return null; return D.multiplyScalar(a / b).add(V(...L)).toArray(); };
const KH = ['dau', 'co', 'nguc', 'hong', 'vaiL', 'vaiR', 'khuyuL', 'khuyuR', 'co_tayL', 'co_tayR', 'goiL', 'goiR', 'banL', 'banR'];
// bóng của cả người: { khớp: [x,y,z] } dưới đèn L; null nếu người không đổ bóng
export function bongNguoi(s, nv, t, L, mat) { const T = s.C.nguoi[nv], h = hienLuc(T.hien, t), q = s.nguoi[nv].luc(t); if (q.an || h.bong < .02) return null; const r = {}; for (const k of KH) r[k] = bongDiem(q.J[k].toArray(), L, h, [q.goc[0], q.goc[2]], mat); r.dam = h.bong; return r; }
export const xaDiem = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
export const denBong = (cx, t) => nguon(cx.song(), t).filter(q => q.d.bong && q.d.loai !== 'huong').sort((a, b) => b.I - a.I);
export const hienKhoa = (T, ten, K) => { (T.hien ||= {})[ten] = K; };

// ——— phân cảnh ——— số thứ tự theo mã; không ghi thì lấy phân cảnh chứa t, hoặc cái đầu tiên của cảnh
export const pcI = (cx, id, t = 0) => { const P = cx.film.phanCanh; if (id) { const i = P.findIndex(p => p.id === id); if (i < 0) cx.loi('không có phân cảnh ' + id); if (P[i].canh !== cx.maCanh) cx.canh(P[i].canh); return i; } const i = cx.phanCanh.tai(t); return i < 0 ? P.findIndex(p => p.canh === cx.maCanh) : i; };
export const pcTen = (film, id) => film.phanCanh.find(p => p.id === id);
export const datMay = (cx, i, m) => { const p = cx.film.phanCanh[i]; p.may = dungMay(m, { canhSong: cx.song(), tu: p.tu, den: p.den, tile: cx.film.tile || 16 / 9 }); cx.ban(); return p; };
export const tileF = F => F.tile || 16 / 9;
// như phanCanh.rieng, nhưng gộp mọi mảnh nằm trong [t0, t1] thành đúng một phân cảnh, dù khoảng đó vắt qua vết cắt cũ. Trả số thứ tự
export function riengLien(cx, t0, t1, may, hau) { const P = cx.film.phanCanh, a = cx.phanCanh.tach(Math.max(0, t0), .2), e = cx.khungGio(Math.min(t1, cx.C.dai)); cx.phanCanh.tach(e, .2); let b = a; while (b + 1 < P.length && P[b + 1].canh === P[a].canh && Math.abs(P[b + 1].tu - P[b].den) < .02 && P[b + 1].den <= e + .25) b++; P[a].den = P[b].den; P.splice(a + 1, b - a); if (may) P[a].may = may; if (hau) P[a].hau = { ...(P[a].hau || {}), ...hau }; else if (may) delete P[a].hau; cx.phanCanh.capNhat(); return a; }
