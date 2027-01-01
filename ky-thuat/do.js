// PHÉP ĐO trên phim.json, chạy trong Node. Kỹ thuật, bài thử và QA cùng dùng, nên "đạt" luôn là một con số đọc từ xương, đèn, máy quay.
// Mọi hàm nhận `film` đầu tiên, `c` là mã cảnh, `t` là giờ của cảnh. Kết quả CanhSong được nhớ theo đối tượng film: đừng sửa film sau khi đã đo.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { THREE, V, cl } from '../hinh/nen.js';
import { CanhSong, mayLuc } from '../dong-co/canh-song.js';
import { docTep } from '../thu-vien/doc.js';
const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), DO = 180 / Math.PI;
export const docThuVien = () => ({ DT: docTep(fs.readFileSync(path.join(GOC, 'thu-vien/dong-tac.txt'), 'utf8')), nguoi: JSON.parse(fs.readFileSync(path.join(GOC, 'du-lieu/nguoi.json'), 'utf8')) });
export const gocDo = a => ((a + 180) % 360 + 360) % 360 - 180;                       // độ, về −180..180
const mang = (a, b, buoc) => { const r = []; for (let t = a; t <= b + 1e-9; t += buoc) r.push(t); return r; };
const eu = q => { const e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); return { ngang: e.y * DO, doc: e.x * DO, nghieng: e.z * DO }; };

export class Do {
  constructor(tv) { this.tv = tv || docThuVien(); this.nho = new WeakMap(); }
  cs(film, c) { let m = this.nho.get(film); if (!m) this.nho.set(film, m = {}); return m[c] ||= new CanhSong(film, c, this.tv); }
  quen(film) { this.nho.delete(film); }

  // —— ánh sáng ——
  mucDen(film, c, id, t) { const s = this.cs(film, c); return s.mucDen(id, t) * (s.VAT[id] ? s.trangThaiVat(id, t).sang ?? 1 : 1); }
  // mức thấp nhất, cao nhất, trung bình, số lần đổi chiều trong khoảng
  dayDen(film, c, id, t0, t1, buoc = 1 / 24) { const A = mang(t0, t1, buoc).map(t => this.mucDen(film, c, id, t)); return this.thongKe(A); }
  thongKe(A) { let doi = 0, h = 0, l = A[0]; for (const v of A) { const d = v - l; if (Math.abs(d) > .03) { const g = Math.sign(d); if (h && g !== h) doi++; h = g; l = v; } } return { min: Math.min(...A), max: Math.max(...A), tb: A.reduce((a, b) => a + b, 0) / A.length, doi, A }; }
  // độ rọi gần đúng tại một điểm (không tính bóng đổ): đủ để so trước và sau
  doRoi(film, c, diem, t, bo = []) {
    const s = this.cs(film, c), C = film.canh[c], p = V(...s.tra(diem, t).p); let E = 0; const D = { ...s.boi.den, ...(C.denThem || {}) };
    const mot = (d, k, P, H) => { if (k <= 0) return; if (d.loai === 'bau') { E += d.cuong * k * .5; return; } if (d.loai === 'huong') { E += d.cuong * k; return; } const v = V().copy(p).sub(P), l = v.length(), tam = d.tam || 8; let f = k * d.cuong / Math.max(l * l, .01) * cl(1 - (l / tam) ** 4) ** 2; if (d.loai !== 'diem') { const g = Math.acos(cl(v.normalize().dot(H), -1, 1)) * DO, n = d.goc || 40, tr = n * (1 - (d.mem ?? .6)); f *= cl((n - g) / Math.max(n - tr, .01)); } E += f; };
    for (const [id, d0] of Object.entries(D)) { if (bo.includes(id)) continue; const d = { ...d0, ...(C.denTs?.[id] || {}) }, P = V(...(d.p || [0, 0, 0])), H = d.den ? V(...d.den).sub(P).normalize() : V(...(d.huong || [0, -1, 0])).normalize(); mot(d, s.mucDen(id, t), P, H); }
    for (const id in s.VAT) { const v = s.VAT[id]; if (!v.mod.den || bo.includes(id)) continue; const d = v.mod.den(v.ts), K = s.khungVat(id, t); mot(d, this.mucDen(film, c, id, t), V(...d.p).applyQuaternion(K.q).add(K.p), V(...(d.huong || [0, 1, 0])).applyQuaternion(K.q).normalize()); }
    return E;
  }

  // —— người ——
  luc(film, c, nv, t) { const n = this.cs(film, c).nguoi[nv]; if (!n) throw Error(`không có người ${nv} trong cảnh ${c}`); return n.luc(t); }
  an(film, c, nv, t) { return this.luc(film, c, nv, t).an; }
  khop(film, c, nv, ten, t) { const J = this.luc(film, c, nv, t).J[ten]; return [J.x, J.y, J.z]; }          // hong nguc co dau vaiL khuyuL co_tayL goiL banL …
  diem(film, c, ten, t) { const d = this.cs(film, c).tra(ten, t); if (!d) throw Error('không tra được điểm ' + ten); return d.p; }
  // góc đầu so với thân (độ): ngang > 0 là quay sang trái của người, doc > 0 là cúi, nghieng > 0 là ngả sang phải màn khi nhìn từ sau
  gocDau(film, c, nv, t) { const J = this.luc(film, c, nv, t).J; return eu(J.Qc.clone().invert().multiply(J.Qd)); }
  yawDau(film, c, nv, t) { return eu(this.luc(film, c, nv, t).J.Qd).ngang; }
  yawVai(film, c, nv, t) { return eu(this.luc(film, c, nv, t).J.Qc).ngang; }
  yawHong(film, c, nv, t) { return eu(this.luc(film, c, nv, t).J.Qh).ngang; }
  ngaThan(film, c, nv, t) { return eu(this.luc(film, c, nv, t).J.Qc).doc; }
  // hướng mắt ngoài thế giới, tính cả tròng mắt (đơn vị độ: yaw, pitch)
  huongMat(film, c, nv, t) { const s = this.luc(film, c, nv, t), d = eu(s.J.Qd); return [gocDo(d.ngang + s.nhin[0] * .62 * DO), d.doc - s.nhin[1] * .5 * DO]; }
  // mắt lệch khỏi đích bao nhiêu độ theo phương ngang
  lechNhin(film, c, nv, dich, t) { const a = this.diem(film, c, nv + '.mat', t), b = this.diem(film, c, dich, t); return Math.abs(gocDo(Math.atan2(b[0] - a[0], b[2] - a[2]) * DO - this.huongMat(film, c, nv, t)[0])); }
  lechDau(film, c, nv, dich, t) { const a = this.diem(film, c, nv + '.dau', t), b = this.diem(film, c, dich, t); return Math.abs(gocDo(Math.atan2(b[0] - a[0], b[2] - a[2]) * DO - this.yawDau(film, c, nv, t))); }
  lechThan(film, c, nv, dich, t) { const a = this.khop(film, c, nv, 'hong', t), b = this.diem(film, c, dich, t); return Math.abs(gocDo(Math.atan2(b[0] - a[0], b[2] - a[2]) * DO - this.yawHong(film, c, nv, t))); }
  vanToc(film, c, nv, ten, t, dt = .05) { const a = this.khop(film, c, nv, ten, Math.max(0, t - dt)), b = this.khop(film, c, nv, ten, t + dt); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / (t + dt - Math.max(0, t - dt)); }
  // tốc độ quay đầu, độ/giây
  tocDau(film, c, nv, t, dt = .05) { return Math.abs(gocDo(this.yawDau(film, c, nv, t + dt) - this.yawDau(film, c, nv, Math.max(0, t - dt)))) / (2 * dt); }
  // quãng đường cộng dồn của các khớp chính trong khoảng (m): thước đo "đứng im"
  dongDay(film, c, nv, t0, t1, ten = ['dau', 'nguc', 'co_tayL', 'co_tayR', 'hong'], buoc = 1 / 12) { let s = 0, tr = null; for (const t of mang(t0, t1, buoc)) { const J = this.luc(film, c, nv, t).J, a = ten.map(k => J[k].clone()); if (tr) a.forEach((p, i) => { s += p.distanceTo(tr[i]); }); tr = a; } return s / ten.length; }
  net(film, c, nv, t) { return this.luc(film, c, nv, t).net; }
  chop(film, c, nv, t) { return this.luc(film, c, nv, t).chop; }
  soChop(film, c, nv, t0, t1) { let n = 0, tr = 0; for (const t of mang(t0, t1, 1 / 60)) { const v = this.chop(film, c, nv, t); if (v > .5 && tr <= .5) n++; tr = v; } return n; }
  tho(film, c, nv, t) { return this.cs(film, c).nguoi[nv].thoLuc(t); }
  run(film, c, nv, t) { return this.luc(film, c, nv, t).run; }
  tayCham(film, c, nv, ben, t) { return this.luc(film, c, nv, t).J['cham' + ben]; }
  khoangCach(film, c, a, b, t) { const p = this.diem(film, c, a, t), q = this.diem(film, c, b, t); return Math.hypot(p[0] - q[0], p[2] - q[2]); }
  // b có nằm trong góc nhìn của a không (nửa góc theo hướng đầu)
  trongTamMat(film, c, a, dich, t, nua = 60) { return this.lechDau(film, c, a, dich, t) <= nua; }
  trangThaiVat(film, c, id, t) { return this.cs(film, c).trangThaiVat(id, t); }

  // điểm cao nhất của đầu (m)
  dinhDau(film, c, nv, t) { const s = this.luc(film, c, nv, t), k = this.cs(film, c).nguoi[nv].X.k; return V(0, .125 * k, .01).applyQuaternion(s.J.Qd).add(s.J.dau).y + .115 * k; }
  // tâm lòng bàn tay (chỗ áp vào vật), suy từ cổ tay và hướng bàn tay
  longTay(film, c, nv, ben, t, kieu = 'nam') { const s = this.luc(film, c, nv, t), J = s.J, k = this.cs(film, c).nguoi[nv].X.k, n = kieu === 'nam', o = V((ben === 'R' ? 1 : -1) * (n ? .026 : .020), 0, n ? .070 : .060).multiplyScalar(k).applyQuaternion(J.Qtay[ben]).add(J['co_tay' + ben]); return [o.x, o.y, o.z]; }
  // trục chùm sáng của đèn đang cầm (độ: ngang, đứng)
  huongChum(film, c, vat, t) { const y = V(0, 1, 0).applyQuaternion(this.cs(film, c).khungVat(vat, t).q); return [Math.atan2(y.x, y.z) * DO, Math.asin(y.y) * DO]; }

  // —— phân cảnh và máy quay —— i là số thứ tự phân cảnh
  pcTai(film, c, t) { return film.phanCanh.findIndex(p => p.canh === c && t >= p.tu - 1e-6 && t < p.den - 1e-6); }
  // mọi phân cảnh của cảnh c có giao với khoảng
  pcGiao(film, c, t0, t1) { return film.phanCanh.map((p, i) => [p, i]).filter(([p]) => p.canh === c && p.tu < t1 - 1e-6 && p.den > t0 + 1e-6).map(x => x[1]); }
  daiPC(film, i) { const p = film.phanCanh[i]; return p.n / film.fps; }
  may(film, i, t) { return mayLuc(film.phanCanh[i].may, t); }
  tocMay(film, i, t, dt = .1) { const a = this.may(film, i, t - dt).pos, b = this.may(film, i, t + dt).pos; return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / (2 * dt); }
  // vị trí trên màn: x, y trong −1..1; `co` = trước máy và trong khung
  trenMan(film, i, dich, t, tile = 16 / 9) { const c = film.phanCanh[i].canh, p = this.diem(film, c, dich, t), [x, y, z] = CanhSong.chieu(p, this.may(film, i, t), tile); return { x, y, z, co: z > .05 && Math.abs(x) <= 1 && Math.abs(y) <= 1 }; }
  // người chiếm bao nhiêu chiều cao khung (1 = vừa đầy khung từ gót tới đỉnh đầu)
  caoNguoi(film, i, nv, t) { const c = film.phanCanh[i].canh, J = this.luc(film, c, nv, t).J, m = this.may(film, i, t), P = V(...m.pos), z = V(...m.target).sub(P).normalize(), D = V().copy(J.nguc).sub(P).dot(z); return D <= .05 ? Infinity : this.cs(film, c).nguoi[nv].X.k * 1.76 / (2 * D * Math.tan(m.fov / 2 / DO)); }
  coCanh(film, i, nv, t) { const h = this.caoNguoi(film, i, nv, t); return h > 7 ? 'dac-ta' : h > 3.2 ? 'can' : h > 1.7 ? 'trung' : h > .75 ? 'toan' : 'rong'; }
  // tia từ máy tới điểm có bị tường đặc của bối cảnh chắn không
  biChe(film, i, dich, t) { const p = film.phanCanh[i], s = this.cs(film, p.canh); const a = this.may(film, i, t).pos, b = this.diem(film, p.canh, dich, t); return this.catTuong(s, a, b) || this.catVat(s, a, b, t); }
  catTuong(s, a, b) { for (const [x0, z0, x1, z1, y0 = 0, y1 = 9] of s.boi.can || []) { let lo = .001, hi = .999, co = true; for (const [u, v, m, n] of [[a[0], b[0], x0, x1], [a[1], b[1], y0, y1], [a[2], b[2], z0, z1]]) { const d = v - u; if (Math.abs(d) < 1e-9) { if (u < m || u > n) co = false; continue; } let p = (m - u) / d, q = (n - u) / d; if (p > q) [p, q] = [q, p]; lo = Math.max(lo, p); hi = Math.min(hi, q); } if (co && lo < hi) return true; } return false; }

  // tia từ a tới b có bị cánh cửa hay đồ đạc chắn không (theo `can` của đạo cụ ở đúng thời điểm t)
  catVat(s, a, b, t) {
    for (const id in s.VAT) { const v = s.VAT[id]; if (!v.mod.can) continue; if (v.mod.camTay) continue; const K = s.khungVat(id, t), w = ([x, z]) => { const p = V(x, 0, z).applyQuaternion(K.q).add(K.p); return [p.x, p.z]; };
      for (const c of v.mod.can(v.ts, v.f(t)) || []) { if (!c?.a) continue; const p = w(c.a), q = w(c.b), rx = b[0] - a[0], rz = b[2] - a[2], sx = q[0] - p[0], sz = q[1] - p[1], D = rx * sz - rz * sx; if (Math.abs(D) < 1e-9) continue; const u = ((p[0] - a[0]) * sz - (p[1] - a[2]) * sx) / D, m = ((p[0] - a[0]) * rz - (p[1] - a[2]) * rx) / D; if (u < .02 || u > .985 || m < 0 || m > 1) continue; const g = cl(((b[0] - p[0]) * sx + (b[2] - p[1]) * sz) / (sx * sx + sz * sz)), xa = Math.hypot(b[0] - p[0] - sx * g, b[2] - p[1] - sz * g); if (xa < (c.day || 0) / 2 + .14) continue; const y = a[1] + (b[1] - a[1]) * u - K.p.y; if (y > (c.y?.[0] ?? 0) && y < (c.y?.[1] ?? 2)) return true; } } return false;
  }

  // —— tiếng —— giờ cảnh
  tieng(film, c, t0 = 0, t1 = 1e9, loc = null) { return (film.canh[c].am || []).filter(a => a.t >= t0 - 1e-6 && a.t <= t1 + 1e-6 && (!loc || loc(a))); }
  matDoTieng(film, c, t0, t1) { return this.tieng(film, c, t0, t1).length / Math.max(.01, t1 - t0); }
  // âm lượng nền (dB) tại t; −80 nếu không có nền nào
  mucNen(film, c, t) { const v = (film.canh[c].nen || []).filter(n => t >= n.t0 && t < n.t1).map(n => n.vol ?? 0); return v.length ? Math.max(...v) : -80; }
  // quãng im dài nhất trong khoảng, tính theo tiếng rời và lời thoại
  khoangLang(film, c, t0, t1) { const M = [t0, t1]; for (const a of this.tieng(film, c, t0, t1)) M.push(a.t); for (const l of film.thoai || []) if (l.canh === c && l.t < t1 && l.t + (l.dai || 0) > t0) M.push(Math.max(t0, l.t), Math.min(t1, l.t + (l.dai || 0))); M.sort((a, b) => a - b); let r = 0, o = t0; for (let i = 1; i < M.length; i++) if (M[i] - M[i - 1] > r) { r = M[i] - M[i - 1]; o = M[i - 1]; } return { dai: r, tu: o }; }
  nhacTai(film, tPhim) { return (film.nhac || []).filter(n => tPhim >= n.t0 && tPhim < n.t1); }

  // —— giờ phim ↔ giờ cảnh ——
  gioPhim(film, c, t) { const i = this.pcTai(film, c, t); return i < 0 ? null : (film.phanCanh[i].k0 / film.fps) + t - film.phanCanh[i].tu; }

  // —— phim có dựng được không —— trả mảng lỗi
  hopLe(film) {
    const E = [], so = (x, ten) => { if (typeof x === 'number' && !Number.isFinite(x)) E.push(`${ten}: số hỏng`); else if (x && typeof x === 'object') for (const k in x) so(x[k], ten + '.' + k); }; so(film.canh, 'canh'); so(film.phanCanh, 'phanCanh');
    for (const c in film.canh) { let s; try { s = this.cs(film, c); } catch (e) { E.push(e.message); continue; } E.push(...s.loi); const C = film.canh[c];
      for (const d of Object.keys(C.den || {}).concat((C.nhay || []).map(n => n.den))) if (!s.boi.den?.[d] && !C.denThem?.[d] && !s.VAT[d]) E.push(`cảnh ${c}: đèn lạ ${d}`);
      for (const [nv, T] of Object.entries(C.nguoi || {})) { if (!s.nguoi[nv]) continue; for (const k of ['nhin', 'dang', 'net', 'tho', 'giat', 'dau', 'soi', 'cam']) { const A = T[k] || []; for (let i = 1; i < A.length; i++) if (A[i].t < A[i - 1].t - 1e-9) E.push(`cảnh ${c}, ${nv}.${k}: sai thứ tự thời gian tại ${A[i].t}`); } for (const q of [...(T.nhin || []), ...(T.tay || []), ...(T.soi || [])]) if (q.dich != null && !s.tra(q.dich, q.t ?? q.t0)) E.push(`cảnh ${c}, ${nv}: không tra được đích ${q.dich}`);
        for (const b of ['L', 'R']) { const A = (T.tay || []).filter(q => q.ben === b).sort((x, y) => x.t0 - y.t0); for (let i = 1; i < A.length; i++) if (A[i].t0 < A[i - 1].t1 - 1e-6) E.push(`cảnh ${c}, ${nv}: tay ${b} bị giành tại ${A[i].t0}`); }
        for (const t of mang(0, C.dai, 1.37)) { try { const J = s.nguoi[nv].luc(t).J; if (!Number.isFinite(J.dau.y + J.co_tayL.x + J.co_tayR.x + J.banL.z + J.banR.z)) { E.push(`cảnh ${c}, ${nv}: xương hỏng tại ${t.toFixed(2)}`); break; } } catch (e) { E.push(`cảnh ${c}, ${nv}: ${e.message}`); break; } } }
      for (const a of C.am || []) if (Array.isArray(a.tai) ? a.tai.length !== 3 : a.tai && !s.tra(a.tai, a.t)) E.push(`cảnh ${c}: tiếng ${a.id} đặt ở chỗ lạ ${a.tai}`); }
    let k = 0; const ids = new Set(); film.phanCanh.forEach((p, i) => { const C = film.canh[p.canh]; if (!C) return E.push(`phân cảnh ${p.id}: không có cảnh ${p.canh}`); if (ids.has(p.id)) E.push('trùng mã phân cảnh ' + p.id); ids.add(p.id); if (!(p.n >= 1)) E.push(`${p.id}: không có khung`); if (p.k0 !== k) E.push(`${p.id}: k0 ${p.k0}, cần ${k}`); k += p.n; if (Math.abs(p.den - p.tu - p.n / film.fps) > 1e-4) E.push(`${p.id}: số khung không khớp giờ`); if (p.tu < -1e-6 || p.den > C.dai + 1e-4) E.push(`${p.id}: ra ngoài cảnh (${p.tu}–${p.den}, cảnh dài ${C.dai})`); const K = p.may?.khoa || []; if (!K.length) return E.push(`${p.id}: không có khóa máy`); for (let j = 1; j < K.length; j++) if (K[j][0] < K[j - 1][0] - 1e-9) E.push(`${p.id}: khóa máy sai thứ tự`); for (const t of [p.tu, p.den]) { const m = mayLuc(p.may, t); if (!(m.fov > 3 && m.fov < 130)) E.push(`${p.id}: góc ống kính ${m.fov}`); if (Math.hypot(...m.pos.map((v, j) => v - m.target[j])) < .02) E.push(`${p.id}: máy trùng điểm nhìn`); } });
    if (film.khung !== k) E.push(`phim ghi ${film.khung} khung, cộng lại ${k}`); return E;
  }
}
