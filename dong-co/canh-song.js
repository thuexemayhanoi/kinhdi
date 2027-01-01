// CẢNH SỐNG: trạng thái của một cảnh ở thời điểm t (người, đạo cụ, đèn, điểm gọi tên), không cần WebGL.
// Bộ dựng hình, bộ biên dịch, máy quay và QA cùng đọc lớp này, nên chúng không thể nói khác nhau.
import { THREE, V, cl, lerp, ss, nhieu, h1 } from '../hinh/nen.js';
import { DienXuat } from './dien-xuat.js';
import { DO_VAT } from '../do-vat/kho.js';
import { BOI_CANH } from '../canh/kho.js';
import { lucKhoa } from '../do-vat/tien-ich.js';
const RAD = Math.PI / 180;
// Bước chân và hướng nhìn chỉ phụ thuộc bối cảnh, đạo cụ, người, vai, lời thoại và hạt giống. Cùng kho và cùng các đầu vào đó thì khỏi tính lại.
const KHO_TINH = new WeakMap();
// đồng hồ riêng của đạo cụ: [[giờ cảnh, giờ vật]]; ngoài khoảng khóa thì chạy đều, giữ nguyên pha
const gioVat = (K, t) => { const a = K[0], b = K[K.length - 1]; return t <= a[0] ? t + a[1] - a[0] : t >= b[0] ? t + b[1] - b[0] : lucKhoa(K.map(k => [k[0], k[1], k[2] || 'deu']), t); };
export class CanhSong {
  constructor(film, ma, tv) {
    this.film = film; this.ma = ma; const C = this.C = film.canh[ma]; this.tv = tv; this.loi = []; this.boi = BOI_CANH[C.boi]; if (!this.boi) throw Error(`cảnh ${ma}: không có bối cảnh ${C.boi}`);
    const DV = this.VAT = {}; for (const [id, d] of Object.entries({ ...(this.boi.vat || {}), ...(C.vat || {}) })) { const goc = this.boi.vat?.[id] || {}, v = { ...goc, ...d, ts: { ...(goc.ts || {}), ...(d.ts || {}) }, track: d.track || {} }, mod = DO_VAT[v.loai]; if (!mod) { this.loi.push(`cảnh ${ma}: không có đạo cụ ${v.loai} (${id})`); continue; } DV[id] = { ...v, id, mod, f: mod.dong(v.track, v.ts, C.dai, film.seed) }; }
    const tra = (ten, t) => this.tra(ten, t); tra.laDen = id => !!DV[id]?.mod.den; tra.nghi = (ten, t) => { const id = ten.split('.')[0], D = this.dangVat ||= new Set(), co = D.has(id); D.add(id); try { return this.tra(ten, t); } finally { if (!co) D.delete(id); } }; tra.hinhVat = id => DV[id]?.mod.diem?.('', DV[id].f(0), DV[id].ts, 0)?.hinh; this.nguoi = {}; this.cho = {}; this.dangTinh = new Set();
    const khoa = JSON.stringify([C.boi, C.dai, C.vat, C.nguoi, film.vai, film.seed, film.thoai]), kho = KHO_TINH.get(tv) || KHO_TINH.set(tv, new Map()).get(tv), san = DienXuat.nguyen() ? kho.get(khoa) : null;
    for (const [k, tr] of Object.entries(C.nguoi || {})) { const vai = film.vai[k]; if (!vai) { this.loi.push(`cảnh ${ma}: vai ${k} chưa khai báo`); continue; } const hs = { ...(tv.nguoi[vai.nguoi] || (this.loi.push(`không có người ${vai.nguoi}`), {})), ...(vai.hs || {}) }; this.nguoi[k] = new DienXuat(tr, hs, tra, { ma: k, san: san?.[k], seed: film.seed, matSan: this.boi.san, dai: C.dai, DT: tv.DT, thoai: (film.thoai || []).filter(l => l.canh === ma && l.nv === k) }); this.loi.push(...this.nguoi[k].loi.map(e => `cảnh ${ma}, ${k}: ${e}`)); }
    // người khai trước chưa thấy người khai sau: tính lại hướng nhìn một lượt khi đã đủ mặt
    if (!san) for (const n of Object.values(this.nguoi)) if ((n.T.nhin || []).some(q => typeof q.dich === 'string' && this.nguoi[q.dich.split('.')[0]])) n.tinhNhin();
    if (!san && DienXuat.nguyen()) { kho.set(khoa, Object.fromEntries(Object.entries(this.nguoi))); if (kho.size > 64) kho.delete(kho.keys().next().value); }
  }
  trangThaiVat(id, t) { const v = this.VAT[id]; return v.f(v.gio ? gioVat(v.gio, t) : t); }
  // khung tọa độ của đạo cụ: đang cầm thì theo bàn tay, không thì theo `dat` hoặc track `cho`
  khungVat(id, t) {
    const v = this.VAT[id], d = lucKhoa(v.track.cho, t) || v.dat || [0, 0, 0, 0], nghi = () => ({ p: V(d[0], d[1], d[2]), q: new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), (d[3] || 0) * RAD).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), (d[4] || 0) * RAD)) /* d[4]: đặt nằm nghiêng quanh trục x, độ */ }); if ((this.dangVat ||= new Set()).has(id)) return nghi();   // tay đang với tới vật mà vật đang hỏi tay: lấy chỗ vật nằm
    for (const [k, n] of Object.entries(this.nguoi)) for (const c of n.cam) { if (c.vat !== id || t < c.t) continue; const s = c.ben, het = n.cam.find(x => x.ben === s && x.t > c.t && x.vat !== id)?.t ?? 1e9, NOI = .18; if (t > het + NOI) continue;
      this.dangVat.add(id); let K; try { const J = n.luc(t).J, kk = n.X.k; K = { p: V((s === 'R' ? .018 : -.018), 0, .072).multiplyScalar(kk).applyQuaternion(J.Qtay[s]).add(J['co_tay' + s]), q: J.Qtay[s].clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), J.nghieng?.[s] || 0)), ai: k, tay: s }; } finally { this.dangVat.delete(id); }
      // nhặt lên và đặt xuống: vật chuyển dần giữa chỗ nằm và lòng bàn tay, không nhảy. Vật cầm sẵn từ đầu cảnh thì không cần
      const u = (c.t > 0 ? ss(c.t, c.t + NOI, t) : 1) * (1 - ss(het, het + NOI, t)); if (u < 1) { const N = nghi(); K.p.lerpVectors(N.p, K.p, u); K.q = N.q.slerp(K.q, u); } return K; }
    return nghi();
  }
  // tra điểm gọi tên: 'cua1.tay', 'LAN.mat', 'boi.khe', hoặc [x,y,z]
  tra(ten, t) {
    if (Array.isArray(ten)) return ten.length >= 6 ? { p: ten.slice(0, 3), phap: ten.slice(3, 6), truc: Math.abs(ten[4]) < .9 ? [ten[5], 0, -ten[3]] : [1, 0, 0] } : { p: ten }; if (ten && typeof ten === 'object') return ten; const [a, b = ''] = String(ten).split('.');
    if (a === 'boi') { const p = this.boi.diem?.[b]; return p ? Array.isArray(p) ? { p } : p : null; }
    if (this.nguoi[a]) { const kh = a + t; if (this.dangTinh.has(a)) return this.cho[a] || null; this.dangTinh.add(a); try { const p = this.nguoi[a].diem(b || 'nguc', t); this.cho[a] = { p }; return { p }; } finally { this.dangTinh.delete(a); } }
    const v = this.VAT[a]; if (!v) return null; const q = v.mod.diem(b, this.trangThaiVat(a, t), v.ts, t), K = this.khungVat(a, t), P = V(...q.p).applyQuaternion(K.q).add(K.p), h = x => x ? V(...x).applyQuaternion(K.q).toArray() : undefined; return { p: P.toArray(), truc: h(q.truc), phap: h(q.phap), ...(q.hinh ? { hinh: q.hinh } : {}) };
  }
  // mức sáng của đèn: track × các đợt nháy. `hong` = bóng lỏng, `nen` = lửa nến, `tat` = tắt hẳn trong đợt
  // Đèn bối cảnh có `theo: 'idDen'` là ánh hắt của đèn kia: mức của nó nhân theo đèn gốc, nên tắt hay nháy cùng lúc.
  mucDen(id, t) { let k = lucKhoa(this.C.den?.[id], t) ?? 1; const goc = this.boi.den?.[id]?.theo; if (goc) k *= this.mucDen(goc, t) * (this.VAT[goc] ? this.trangThaiVat(goc, t).sang ?? 1 : 1); for (const n of this.C.nhay || []) if (n.den === id && t >= n.t0 && t <= n.t1) { const a = n.k ?? .6, bao = ss(n.t0, n.t0 + .05, t) * (1 - ss(n.t1 - .08, n.t1, t)), sd = this.film.seed + n.t0 * 7; if (n.kieu === 'tat') k *= 1 - a * bao; else if (n.kieu === 'nen') k *= 1 - a * bao * (.35 + .35 * nhieu(t * 7, sd) + .2 * nhieu(t * 13, sd + 1)); else { const o = Math.floor(t * 5.5), c = h1(o * 3.7 + sd); k *= 1 - a * bao * (c > .58 ? ss(0, .05, t * 5.5 - o) * (1 - ss(.55, .9, t * 5.5 - o)) : 0) - .06 * a * bao * (nhieu(t * 40, sd) * .5 + .5); } } return Math.max(0, k); }
  // điểm chiếu lên màn hình: [x, y] trong −1..1, z > 0 là trước máy
  static chieu(p, may, tile = 16 / 9) { const P = V(...may.pos), z = V(...may.target).sub(P).normalize(), x = V().crossVectors(z, V(0, 1, 0)).normalize(), y = V().crossVectors(x, z), d = V(...p).sub(P), D = d.dot(z), h = Math.tan(may.fov * RAD / 2); const r = (may.nghieng || 0) * RAD, a = d.dot(x) / (D * h), b = d.dot(y) / (D * h); return [(a * Math.cos(r) - b * Math.sin(r)) / tile, a * Math.sin(r) + b * Math.cos(r), D]; }
}
// máy quay: khóa [t, px,py,pz, tx,ty,tz, fov, nghiêng, nét], nội suy theo `e`, thêm nhịp cầm tay rất nhỏ nếu `lac` > 0
export function mayLuc(may, t) { const K = may.khoa; let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; const a = K[i], b = K[Math.min(i + 1, K.length - 1)], u0 = b === a ? 0 : cl((t - a[0]) / (b[0] - a[0] || 1e-6)), u = may.e === 'deu' ? u0 : may.e === 'muot' ? u0 : u0 * u0 * (3 - 2 * u0), v = j => { if (may.e === 'muot' && K.length > 2) { const p0 = K[Math.max(0, i - 1)], p3 = K[Math.min(K.length - 1, i + 2)], m1 = b === a ? 0 : (b[j] - p0[j]) / (b[0] - p0[0] || 1) * (b[0] - a[0]), m2 = b === a ? 0 : (p3[j] - a[j]) / (p3[0] - a[0] || 1) * (b[0] - a[0]), q = u * u, c = q * u; return (2 * c - 3 * q + 1) * a[j] + (c - 2 * q + u) * m1 + (-2 * c + 3 * q) * b[j] + (c - q) * m2; } return lerp(a[j] ?? 0, b[j] ?? 0, u); }; const L = may.lac || 0, s = may.seed || 3, n = (f, k) => nhieu(t * f, s + k) * L; const pos = [1, 2, 3].map(v), tg = [4, 5, 6].map(v); return { pos: [pos[0] + n(.9, 1) * .035, pos[1] + n(1.1, 2) * .028, pos[2] + n(.8, 3) * .035], target: [tg[0] + n(1.3, 4) * .05, tg[1] + n(1.6, 5) * .045, tg[2] + n(1.2, 6) * .05], fov: v(7), nghieng: v(8) + n(.7, 7) * .5, net: a[9] != null ? v(9) : null }; }
