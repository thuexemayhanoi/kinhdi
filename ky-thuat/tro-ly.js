// TRỢ LÝ SỬA PHIM: kỹ thuật kinh dị chỉ được chạm vào phim qua lớp này. Mỗi hàm sửa đúng thứ bộ dựng đọc, giữ thứ tự thời gian, không để hai việc giành nhau một bàn chân hay bàn tay.
// Giờ `t` luôn là giờ của cảnh. Sau mỗi lần sửa, trạng thái tính sẵn bị bỏ, nên lần tra điểm kế tiếp thấy phim mới.
import { V, cl, lerp, EASE, hatGiong, bam } from '../hinh/nen.js';
import { CanhSong, mayLuc } from '../dong-co/canh-song.js';
import { DANG_DI, quayTruoc } from '../dong-co/dien-xuat.js';
import { lucKhoa } from '../do-vat/tien-ich.js';
import { layNet } from '../hinh/nguoi/net.js';
import { gocDo, Do } from './do.js';
const DO = 180 / Math.PI, K1 = 1 / 60, tron6 = x => Math.round(x * 1e6) / 1e6, theoT = (a, b) => a.t - b.t, theoT0 = (a, b) => a.t0 - b.t0, sao = x => JSON.parse(JSON.stringify(x));
const mucTai = (A, t) => { let r = null; for (const q of A || []) { if (q.t > t + 1e-9) break; r = q; } return r; };
export const laThucThe = (film, nv, tv) => !!(film.vai[nv]?.hs?.thucThe ?? tv.nguoi[film.vai[nv]?.nguoi]?.thucThe);

// —— khóa [[t, giá trị, kiểu]] dùng cho đèn và đạo cụ ——
export class KhoaTL {
  constructor(cx, lay, ghi, mac) { Object.assign(this, { cx, lay, ghi, mac }); }
  giaTri(t) { return lucKhoa(this.lay(), t) ?? this.mac; }
  // chèn khóa: giá trị trước khóa đầu được giữ nguyên bằng một khóa neo, khóa cũ nằm trong khoảng bị thay
  them(K) { K = K.map(k => [tron6(k[0]), ...k.slice(1)]).sort((a, b) => a[0] - b[0]); if (!K.length) return this; const a = K[0][0], b = K[K.length - 1][0], cu = this.lay() || [], v = this.giaTri(a), sau = this.giaTri(b), moi = cu.filter(k => k[0] < a - 1e-6); if (a > 0) moi.push([tron6(Math.max(0, a - 1e-3)), v, moi.length ? 'mem' : 'deu']); moi.push(...K); const con = cu.filter(k => k[0] > b + 1e-6); if (con.length && con[0][0] > b + .1) { /* giữ đường cũ: về giá trị cũ rồi đi tiếp */ } moi.push(...con); this.ghi(moi); if (!this.nhe) this.cx.ban(); return this; }
  // đổi tạm trong [t0, t1] rồi trả về đúng đường cũ. K: [[t, giá trị hoặc hàm(giá trị cũ), kiểu]]
  doan(t0, t1, K) { const cu = this.lay() || [], f = t => lucKhoa(cu, t) ?? this.mac, moi = cu.filter(k => k[0] < t0 - 1e-6); moi.push([tron6(t0), f(t0), 'mem']); for (const [t, v, e] of K) moi.push([tron6(cl(t, t0, t1)), typeof v === 'function' ? v(f(t)) : v, e || 'mem']); moi.push([tron6(t1), f(t1), 'mem'], ...cu.filter(k => k[0] > t1 + 1e-6)); this.ghi(moi); if (!this.nhe) this.cx.ban(); return this; }
  xoa(t0, t1) { this.ghi((this.lay() || []).filter(k => k[0] < t0 || k[0] > t1)); if (!this.nhe) this.cx.ban(); return this; }
}

// —— một người ——
export class NguoiTL {
  constructor(cx, ten) { this.cx = cx; this.ten = ten; this.T = cx.C.nguoi?.[ten] || cx.loi(`cảnh ${cx.maCanh} không có người ${ten}`); this.maQuai = laThucThe(cx.film, ten, cx.tv); }
  _(k) { return this.T[k] ||= []; }
  _xep(k, f) { this.T[k].sort(f); this.cx.ban(); return this; }
  song() { return this.cx.song().nguoi[this.ten]; }
  luc(t) { return this.song().luc(t); }
  viTri(t) { const g = this.luc(t).goc; return [g[0], g[2]]; }
  yaw(t) { return this.luc(t).yaw * DO; }
  diem(d, t) { return this.song().diem(d, t); }
  // điểm nằm trước (+) / sau (−) và bên trái (+) / phải (−) của người, tính theo hướng thân
  quanh(t, truoc, trai = 0, y = null) { const [x, z] = this.viTri(t), g = this.yaw(t) / DO, p = [x + Math.sin(g) * truoc + Math.cos(g) * trai, z + Math.cos(g) * truoc - Math.sin(g) * trai]; return y == null ? p.map(tron6) : [tron6(p[0]), y, tron6(p[1])]; }

  // —— mục điểm: thêm tại t, tùy chọn `den` để trả lại mục đang có trước đó ——
  _muc(k, m, den, tra) { const A = this._(k), t = m.t = tron6(Math.max(0, m.t)), cu = mucTai(A, t); let B = A.filter(q => Math.abs(q.t - t) > 1e-6 && !(den != null && q.t > t && q.t < den)); const bo = den != null ? mucTai(A, den) || cu : null; B.push(m); if (den != null) B.push({ ...(bo ? sao(bo) : tra), t: tron6(den) }); this.T[k] = B; return this._xep(k, theoT); }
  nhin(t, dich, o = {}) { const { den, ...r } = o; return this._muc('nhin', { t, dich: dich === undefined ? null : dich, ...r }, den, { dich: null }); }
  net(t, ten, k = 1, o = {}) { try { layNet(ten, k); } catch { this.cx.loi('không có nét mặt ' + ten); } const { den, ...r } = o; return this._muc('net', { t, ten, k, ...r }, den, { ten: 'binh', k: 1, dai: o.dai }); }
  tho(t, nhip, sau, o = {}) { return this._muc('tho', { t, nhip, sau }, o.den, { nhip: 13, sau: .35 }); }
  soi(t, dich, o = {}) { return this._muc('soi', { t, dich, tuTay: 1, ...(o.dai ? { dai: o.dai } : {}) }); }
  xoa(k, t0, t1) { this.T[k] = (this.T[k] || []).filter(q => { const t = q.t ?? q.t0 ?? q; return t < t0 - 1e-6 || t > t1 + 1e-6; }); this.cx.ban(); return this; }
  dang(t, ma, o = {}) { if (!this.cx.tv.DT[ma]) this.cx.loi('không có động tác ' + ma); this._('dang').push({ t: tron6(t), ma, ...o }); return this._xep('dang', theoT); }
  giat(t, k = 1, tu) { const A = this._('giat'); this.T.giat = A.filter(q => Math.abs(q.t - t) > .05); this.T.giat.push({ t: tron6(t), k, ...(tu ? { tu: Array.isArray(tu) ? tu : this.cx.diem(tu, t) } : {}) }); return this._xep('giat', theoT); }
  run(t0, t1, k = .5) { this._('run').push({ t0: tron6(t0), t1: tron6(t1), k }); return this._xep('run', theoT0); }
  // ép góc đầu: goc = [cúi, quay trái, nghiêng] theo độ, so với ngực
  dau(t, goc, o = {}) { this._('dau').push({ t: tron6(t), goc, ...o }); return this._xep('dau', theoT); }
  chop(t) { this._('chop').push(tron6(t)); this.cx.ban(); return this; }
  yen(t, kieu, den) { const L = this._('yen'); L.push({ t: tron6(t), kieu, ...(den != null ? { den: tron6(den) } : {}) }); L.sort((a, b) => a.t - b.t); this.cx.ban(); return this; }
  // không chớp mắt trong khoảng
  moMat(t0, t1) { this._('chop').push({ t0: tron6(t0), t1: tron6(t1), kieu: 'mo', k: 0 }); this.cx.ban(); return this; }
  nhamMat(t0, t1) { this._('chop').push({ t0: tron6(t0), t1: tron6(t1), k: 1 }); this.cx.ban(); return this; }
  // hiện/ẩn: an(t, 1) là biến mất từ t; `den` thì trở lại trạng thái cũ
  an(t, co, den) { const A = this._('an'), f = x => (lucKhoa(A.map(q => [q[0], q[1], 'giu']), x) || 0) > .5 ? 1 : 0, truoc = f(t - 1e-4), sau = den != null ? f(den) : null; let B = A.filter(q => q[0] < t - 1e-6 || (den != null && q[0] > den + 1e-6)); if (den == null) B = B.concat(A.filter(q => q[0] > t + 1e-6)); if (!B.some(q => q[0] < t) && t > 0) B.push([0, truoc]); B.push([tron6(t), co ? 1 : 0]); if (den != null) B.push([tron6(den), sau]); this.T.an = B.sort((a, b) => a[0] - b[0]); this.cx.ban(); return this; }
  // đồng hồ riêng của người: khóa [giờ cảnh, giờ diễn, kiểu]. Dừng hình, tua ngược, giật khung đều làm bằng cái này
  gio(K) { const t0 = K[0][0], t1 = K[K.length - 1][0], cu = this.T.gio || []; if (cu.some(k => k[0] > t0 - 1e-6 && k[0] < t1 + 1e-6)) this.cx.loi(`${this.ten}: đồng hồ riêng chồng nhau trong ${t0}–${t1} s`); this.T.gio = [...cu, ...K.map(k => [tron6(k[0]), tron6(k[1]), ...k.slice(2)])].sort((a, b) => a[0] - b[0]); this.cx.ban(); return this; }

  // —— bàn tay ——
  tay(o) { const q = { ben: 'R', kieu: 'nam', vao: .42, ra: .38, ...o, t0: tron6(o.t0), t1: tron6(o.t1) }; if (!(q.t1 > q.t0)) this.cx.loi('tay: t1 phải sau t0'); if (!this.cx.song().tra(q.dich, q.t0)) this.cx.loi('tay: không tra được đích ' + q.dich); this.T.tay = this._('tay').flatMap(c => { if (c.ben !== q.ben || c.t1 <= q.t0 || c.t0 >= q.t1) return [c]; const r = []; if (c.t0 < q.t0 - .1) r.push({ ...c, t1: tron6(q.t0 - .01) }); if (c.t1 > q.t1 + .5) r.push({ ...c, t0: q.t1 }); return r; }); this.T.tay.push(q); return this._xep('tay', theoT0); }
  cam(t, ben, vat) { const A = this._('cam').filter(c => !(c.ben === ben && Math.abs(c.t - t) < 1e-6)); A.push({ t: tron6(t), ben, vat }); this.T.cam = A; return this._xep('cam', theoT); }
  dangCam(ben, t) { return this.song().vatCam(ben, t); }
  tayRanh(t) { return !this.dangCam('L', t) ? 'L' : !this.dangCam('R', t) ? 'R' : null; }

  // —— đôi chân ——
  // các việc di chuyển kèm giờ kết thúc thật
  viec() { const L = this.song().L, D = [...L.duong], r = []; for (const v of this.T.di || []) { const d = D.find(q => Math.abs(q.t0 - v.t0) < 1e-6); r.push({ v, loai: 'di', t0: v.t0, t1: d ? d.t1 : v.t1 ?? v.t0 }); } for (const v of this.T.xoay || []) r.push({ v, loai: 'xoay', t0: v.t0, t1: v.t1 ?? v.t0 + 1.4 }); return r.sort(theoT0); }
  ranh(t0, t1) { return !this.viec().some(q => q.t0 < t1 - 1e-6 && q.t1 > t0 + 1e-6); }
  // bỏ di chuyển trong khoảng. Việc đang dở lúc t0 thì bước nốt tới chỗ vừa tới rồi đứng lại; việc bắt đầu trong khoảng bị bỏ hẳn
  dungChan(t0, t1 = 1e9) { for (const q of this.viec()) { if (q.t1 <= t0 + 1e-6 || q.t0 >= t1 - 1e-6) continue; const A = this.T[q.loai]; if (q.t0 >= t0 - .25) { A.splice(A.indexOf(q.v), 1); continue; } if (q.loai === 'xoay') { q.v.yaw = tron6(this.yaw(t0)); q.v.t1 = tron6(t0); continue; } const d = this.song().L.duong.find(x => Math.abs(x.t0 - q.t0) < 1e-6), M = d.moc; let s = M[M.length - 1][1]; for (let i = 1; i < M.length; i++) if (t0 < M[i][0]) { s = lerp(M[i - 1][1], M[i][1], cl((t0 - M[i - 1][0]) / (M[i][0] - M[i - 1][0]))); break; } if (s < .08) { A.splice(A.indexOf(q.v), 1); continue; } const p = d.taiS(s), dk = d.d.nhip, N = Math.max(1, Math.round(s / (d.d.buoc * this.song().X.k))) + 1, vq = []; let tong = 0, tr = this._truoc(q); for (const w of q.v.qua || []) { tong += Math.hypot(w[0] - tr[0], w[1] - tr[1]); if (tong < s - .02) vq.push(w); tr = w; } if (q.v.yaw != null) delete q.v.yaw; q.v.den = p.map(tron6); if (vq.length) q.v.qua = vq; else delete q.v.qua; q.v.t1 = tron6(cl(t0, q.t0 + N * dk * .6, q.t0 + N * dk * 2.1)); } for (const k of ['di', 'xoay']) if (this.T[k] && !this.T[k].length) delete this.T[k]; this.cx.ban(); return this; }
  _truoc(q) { let p = this.T.dat.slice(0, 2); for (const v of [...(this.T.di || []), ...(this.T.nhayCho || []).map(n => ({ t0: n.t, den: n.dat }))].sort(theoT0)) { if (v === q.v) break; p = v.den; } return p; }
  di(o) { const k = { kieu: 'thuong', ...o, t0: tron6(o.t0), den: o.den.map(tron6) }; if (!DANG_DI[k.kieu]) this.cx.loi('không có kiểu đi ' + k.kieu); const P = this.viTri(k.t0), l = [P, ...(k.qua || []), k.den].reduce((s, p, i, A) => i ? s + Math.hypot(p[0] - A[i - 1][0], p[1] - A[i - 1][1]) : 0, 0), d = DANG_DI[k.kieu], n = Math.max(1, Math.round(l / (d.buoc * this.song().X.k))) + 1, q0 = (k.qua || [])[0] || k.den, lui = k.kieu === 'lui', h0 = k.mat ?? Math.atan2(q0[0] - P[0], q0[1] - P[1]) * DO + (lui ? 180 : 0), t1 = k.t1 ?? k.t0 + n * d.nhip + quayTruoc(gocDo(h0 - this.yaw(k.t0)) / DO, lui)[1]; if (k.t0 < 0 || t1 > this.cx.C.dai + 2) this.cx.loi(`${this.ten}: quãng đi ${k.t0.toFixed(2)}–${t1.toFixed(2)} s nằm ngoài cảnh`); if (!this.ranh(k.t0, t1)) this.cx.loi(`${this.ten} đang bận chân trong ${k.t0.toFixed(2)}–${t1.toFixed(2)} s`); this._('di').push(k); this._xep('di', theoT0); return tron6(t1); }
  xoay(t0, yaw, t1) { const dy = Math.abs(gocDo(yaw - this.yaw(t0))), e = t1 ?? tron6(t0 + Math.max(.5, dy / DO * .42)); if (!this.ranh(t0, e)) this.cx.loi(`${this.ten} đang bận chân trong ${t0.toFixed(2)}–${e.toFixed(2)} s`); this._('xoay').push({ t0: tron6(t0), t1: tron6(e), yaw: tron6(gocDo(yaw)) }); this._xep('xoay', theoT0); return e; }
  // đứng lại trong [t0, t1] rồi làm nốt: việc dở được nối tiếp từ t1, việc bắt đầu trong khoảng dời ra sau
  tamDung(t0, t1) { const giua = this.viec().find(q => q.t0 < t0 - .25 && q.t1 > t0 + 1e-6), cu = giua && sao(giua.v); for (const q of this.viec()) if (q.t0 >= t0 - .25 && q.t0 < t1) { const d = q.t1 - q.t0; q.v.t0 = tron6(t1); if (q.v.t1 != null) q.v.t1 = tron6(t1 + d); } for (const q of this.T.tay || []) if (q.t0 > t0 && q.t0 < t1) { const d = t1 - q.t0; q.t0 = tron6(t1); q.t1 = tron6(Math.max(q.t1, t1 + .6, q.t1 + (q.t1 - q.t0 < .6 ? d : 0))); } this.cx.ban(); if (giua) { this.dungChan(t0, t0 + .01); const p = this.viTri(t1); if (giua.loai === 'di') { if (Math.hypot(cu.den[0] - p[0], cu.den[1] - p[1]) > .1) { const { qua, t1: _, nhip, ...r } = cu; this._('di').push({ ...r, t0: tron6(t1 + .02) }); } } else this._('xoay').push({ ...cu, t0: tron6(t1 + .02), t1: tron6(t1 + .02 + Math.max(.6, cu.t1 - cu.t0)) }); } return this.chinhNhip(); }
  // nhịp bước phải hợp với quãng đường mới; việc chồng giờ thì dời ra sau; lùi mà thành đi tới thì đổi kiểu
  chinhNhip() { for (const k of ['di', 'xoay']) this.T[k]?.sort(theoT0); this.cx.ban(); const V = [...(this.T.di || []).map(v => ({ v, loai: 'di', t0: v.t0 })), ...(this.T.xoay || []).map(v => ({ v, loai: 'xoay', t0: v.t0 })), ...(this.T.nhayCho || []).map(v => ({ v, loai: 'nhay', t0: v.t }))].sort(theoT0); let p = this.T.dat.slice(0, 2), yaw = this.T.dat[2] || 0, tc = -1; const k = this.song().X.k, bo = new Set();
    for (const { v, loai } of V) { if (loai === 'nhay') { p = v.dat; yaw = v.dat[2] ?? yaw; tc = Math.max(tc, v.t); continue; } if (v.t0 < tc - 1e-6) { const d = tc - v.t0; v.t0 = tron6(tc); if (v.t1 != null) v.t1 = tron6(v.t1 + d); } if (loai === 'xoay') { tc = v.t1 ?? v.t0 + Math.max(.5, Math.abs(gocDo(v.yaw - yaw)) / DO * .42); yaw = v.yaw; continue; } let l = 0, q = p; for (const w of [...(v.qua || []), v.den]) { l += Math.hypot(w[0] - q[0], w[1] - q[1]); q = w; } if (l < .02) { bo.add(v); continue; } let d = { ...DANG_DI[v.kieu || 'thuong'], ...(v.ts || {}) }; const h = Math.atan2((v.qua?.[0] || v.den)[0] - p[0], (v.qua?.[0] || v.den)[1] - p[1]) * DO; if (v.kieu === 'lui' && v.mat == null && Math.abs(gocDo(h + 180 - yaw)) > 100) { v.kieu = 'cham'; d = { ...DANG_DI.cham, ...(v.ts || {}) }; } const n = Math.max(1, Math.round(l / (d.buoc * k))) + 1; if (v.nhip && v.nhip.length !== n) delete v.nhip; if (v.t1 == null || (v.t1 - v.t0) / n < d.nhip * .58 || (v.t1 - v.t0) / n > d.nhip * 2.1) v.t1 = tron6(v.t0 + n * d.nhip + quayTruoc(gocDo((v.mat ?? h + (v.kieu === 'lui' ? 180 : 0)) - yaw) / DO, v.kieu === 'lui')[1]); /* gồm cả lúc quay người tại chỗ trước khi bước */ tc = v.t1; p = v.den; yaw = v.yaw ?? v.mat ?? h + (v.kieu === 'lui' ? 180 : 0); }
    if (bo.size) this.T.di = this.T.di.filter(v => !bo.has(v)); for (const k of ['di', 'xoay']) { if (!this.T[k]) continue; this.T[k] = this.T[k].filter(v => v.t0 < this.cx.C.dai); if (!this.T[k].length) delete this.T[k]; } this.cx.ban(); return this; }
  // dời chỗ tức thì: chỉ dùng đúng lúc cắt cảnh, lúc bị che, hoặc lúc đang ẩn
  nhayCho(t, x, z, yaw) { const A = this._('nhayCho').filter(q => Math.abs(q.t - t) > 1e-6); A.push({ t: tron6(t), dat: [tron6(x), tron6(z), tron6(gocDo(yaw ?? this.yaw(t)))] }); this.T.nhayCho = A; return this._xep('nhayCho', theoT); }
  // đi tới đích trong đúng [t0, t1], tự tìm đường qua cửa và tự chỉnh sải bước cho vừa giờ
  diTrong(t0, t1, den, kieu = 'thuong', o = {}) { const p = this.viTri(t0), qua = o.qua || this.cx.duong(p, den), P = [p, ...qua, den]; let l = 0; for (let i = 1; i < P.length; i++) l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (l < .03) return t0; const d = { ...DANG_DI[kieu], ...(o.ts || {}) }, k = this.song().X.k, v = l / (t1 - t0); let buoc = d.buoc, n = Math.max(1, Math.round(l / (buoc * k))) + 1, nhip = (t1 - t0) / n; if (nhip < d.nhip * .7 || nhip > d.nhip * 1.5) { buoc = cl(v * d.nhip, .18, kieu === 'ma' ? .46 : .85); n = Math.max(1, Math.round(l / (buoc * k))) + 1; nhip = (t1 - t0) / n; } const { ts, qua: _, ...r } = o; return this.di({ t0, t1, den, kieu, ...(qua.length ? { qua: qua.map(q => q.map(tron6)) } : {}), ...r, ts: { ...(ts || {}), buoc: tron6(buoc), nhip: tron6(nhip) } }); }
  // góc thân cần có để nhìn thẳng vào đích
  yawToi(dich, t) { const [x, z] = this.viTri(t), p = this.cx.diem(dich, t); return Math.atan2(p[0] - x, p[2] - z) * DO; }
  dat(x, z, yaw) { this.T.dat = [tron6(x), tron6(z), tron6(yaw ?? this.T.dat[2] ?? 0)]; this.cx.ban(); return this; }
  // cả thân đổ quanh bàn chân: khóa [[t, [độ trước, độ bên], kiểu]]
  nga(K) { new KhoaTL(this.cx, () => this.T.nga, v => { this.T.nga = v; }, [0, 0]).them(K); return this; }
  // nhấc gốc khỏi sàn: khóa [[t, mét, kiểu]]
  cao(K) { return this.cx._khoaNguoi(this, 'cao', K); }
}

export class TroLy {
  constructor(film, tv, { canh, id = '' } = {}) { this.film = film; this.tv = tv; this.id = id; this._cs = {}; this.maCanh = canh || film.phanCanh[0]?.canh || Object.keys(film.canh)[0]; if (!film.canh[this.maCanh]) this.loi('không có cảnh ' + this.maCanh); this.C = film.canh[this.maCanh]; this.fps = film.fps; this.rd = hatGiong((film.seed || 1) * 7919 + bam(id + this.maCanh)); }
  loi(m) { throw Error(`kỹ thuật ${this.id}: ${m}`); }
  ban() { this._cs = {}; return this; }
  song(ma = this.maCanh) { return this._cs[ma] ||= new CanhSong(this.film, ma, this.tv); }
  canh(ma) { if (ma && ma !== this.maCanh) { if (!this.film.canh[ma]) this.loi('không có cảnh ' + ma); this.maCanh = ma; this.C = this.film.canh[ma]; } return this.C; }
  nguoi(ten) { return new NguoiTL(this, ten); }
  cacNguoi() { return Object.keys(this.C.nguoi || {}).filter(n => !laThucThe(this.film, n, this.tv)); }
  cacThucThe() { return Object.keys(this.C.nguoi || {}).filter(n => laThucThe(this.film, n, this.tv)); }
  // thêm một người hoặc thực thể chưa có trong cảnh
  themNguoi(ten, nguoi, dat, hs = {}) { if (this.C.nguoi?.[ten]) this.loi('đã có người ' + ten); this.film.vai[ten] ||= { nguoi, hs }; (this.C.nguoi ||= {})[ten] = { dat: dat.map(tron6) }; this.ban(); return this.nguoi(ten); }
  // điểm thế giới: 'cua1.tay', 'LAN.mat', 'boi.khe', [x,y,z]
  diem(dich, t) { const d = this.song().tra(dich, t); if (!d) this.loi('không tra được điểm ' + dich); return d.p; }
  thucDen(id) { return !!(this.song().boi.den[id] || this.C.denThem?.[id] || this.song().VAT[id]); }
  cacDen(bo = ['bau']) { return Object.entries({ ...this.song().boi.den, ...(this.C.denThem || {}) }).filter(([, d]) => !bo.includes(d.loai)).map(x => x[0]); }
  den(id) { if (!this.thucDen(id)) this.loi('không có đèn ' + id); const k = new KhoaTL(this, () => this.C.den?.[id], K => { (this.C.den ||= {})[id] = K; }, 1); k.nhe = 1; /* CanhSong đọc track đèn trực tiếp, không cần dựng lại người */ return k; }
  themDen(id, def) { if (this.thucDen(id)) this.loi('đã có đèn ' + id); (this.C.denThem ||= {})[id] = def; return this.ban(); }
  nhay(den, t0, t1, kieu = 'hong', k = .6) { if (!this.thucDen(den)) this.loi('không có đèn ' + den); (this.C.nhay ||= []).push({ den, t0: tron6(t0), t1: tron6(t1), kieu, k }); this.C.nhay.sort(theoT0); return this.ban(); }
  // đạo cụ: vat('cua1').khoa('goc', 0).them([[3, 0], [5, 20]])
  vat(id) { const cx = this, co = () => this.song().VAT[id] || this.loi('không có đạo cụ ' + id); return { id, get co() { return !!cx.song().VAT[id]; }, get loai() { return co().mod.loai; }, trangThai: t => (co(), cx.song().trangThaiVat(id, t)), khoa: (ten, mac = 0) => { co(); const d = () => ((cx.C.vat ||= {})[id] ||= {}); return new KhoaTL(cx, () => cx.C.vat?.[id]?.track?.[ten], K => { (d().track ||= {})[ten] = K; }, mac); }, ts: o => { co(); const d = (cx.C.vat ||= {})[id] ||= {}; d.ts = { ...(d.ts || {}), ...o }; cx.ban(); } }; }
  themVat(id, loai, dat, ts = {}) { if (this.song().VAT[id]) this.loi('đã có đạo cụ ' + id); (this.C.vat ||= {})[id] = { loai, dat: dat.map(tron6), ts }; this.ban(); if (this.song().loi.length) this.loi(this.song().loi.join('; ')); return this.vat(id); }
  cacVat(loai) { return Object.entries(this.song().VAT).filter(([, v]) => !loai || v.mod.loai === loai).map(x => x[0]); }
  _khoaNguoi(n, ten, K) { new KhoaTL(this, () => n.T[ten], v => { n.T[ten] = v; }, 0).them(K); return n; }

  // sau khi sửa, ai đổi đường đi thì nhịp bước được tính lại cho hợp quãng đường
  chotChan(goc) { for (const [ma, c] of Object.entries(this.film.canh)) for (const [k, T] of Object.entries(c.nguoi || {})) { const G = goc.canh[ma]?.nguoi?.[k] || {}, f = x => JSON.stringify([x.dat, x.di, x.xoay, x.nhayCho]); if (f(G) === f(T)) continue; const cu = this.maCanh; this.canh(ma); this.nguoi(k).chinhNhip(); this.canh(cu); } }
  // —— tiếng —— vol tính bằng dB, 0 là mức gốc của tiếng trong kho
  am(t, id, o = {}) { if (t < 0 || t > this.C.dai) this.loi(`tiếng ${id} ở ${t} s nằm ngoài cảnh`); (this.C.am ||= []).push({ t: tron6(t), id, vol: 0, ...o }); this.C.am.sort(theoT); return this.ban(); }
  // thay hoặc bỏ tiếng có sẵn: f(a) trả mục mới, hoặc null để bỏ
  doiAm(t0, t1, f) { this.C.am = (this.C.am || []).flatMap(a => { if (a.t < t0 - 1e-6 || a.t > t1 + 1e-6) return [a]; const r = f(a); return r ? [r] : []; }).sort(theoT); return this.ban(); }
  nen(t0, t1, id, vol = 0, o = {}) { (this.C.nen ||= []).push({ t0: tron6(t0), t1: tron6(t1), id, vol, ...o }); this.C.nen.sort(theoT0); return this.ban(); }
  // đổi âm lượng nền trong khoảng: cắt mục nền thành trước / trong / sau. them là dB cộng vào, −Infinity hoặc null để bỏ hẳn
  nenDoan(t0, t1, them, ra = .08) { this.C.nen = (this.C.nen || []).flatMap(n => { if (n.t1 <= t0 || n.t0 >= t1) return [n]; const r = []; if (n.t0 < t0) r.push({ ...n, t1: tron6(t0), ra }); if (them != null && Number.isFinite(them)) r.push({ ...n, t0: tron6(Math.max(n.t0, t0)), t1: tron6(Math.min(n.t1, t1)), vol: (n.vol ?? 0) + them }); if (n.t1 > t1) r.push({ ...n, t0: tron6(t1), vao: ra }); return r; }).sort(theoT0); return this.ban(); }
  // nhạc tính theo giờ phim; ở đây nhận giờ cảnh rồi đổi
  nhac(t0, t1, id, vol = 0, o = {}) { const a = this.gioPhim(t0), b = this.gioPhim(t1); if (a == null) this.loi(`nhạc: giờ ${t0} s không có phân cảnh nào`); (this.film.nhac ||= []).push({ t0: tron6(a), t1: tron6(b ?? a + t1 - t0), id, vol, ...o }); this.film.nhac.sort(theoT0); return this; }
  // nhạc trong [t0, t1] giờ cảnh: cộng dB, hoặc null để tắt hẳn
  nhacDoan(t0, t1, them) { const a = this.gioPhim(t0), b = this.gioPhim(t1); if (a == null || b == null || b <= a) return this; this.film.nhac = (this.film.nhac || []).flatMap(n => { if (n.t1 <= a || n.t0 >= b) return [n]; const r = []; if (n.t0 < a) r.push({ ...n, t1: tron6(a) }); if (them != null) r.push({ ...n, t0: tron6(Math.max(a, n.t0)), t1: tron6(Math.min(b, n.t1)), vol: (n.vol ?? 0) + them }); if (n.t1 > b) r.push({ ...n, t0: tron6(b) }); return r; }).sort(theoT0); return this; }
  hienTuong(ma, id, t0, t1, ts = {}) { (this.C.hienTuong ||= []).push({ ma, id, t0: tron6(t0), t1: tron6(t1), ts }); return this.ban(); }
  suKien(t, loai, ai, gi, o = {}) { const A = this.C.suKien ||= [], s = { t: tron6(t), loai, ai, gi, ...o }; A.push(s); A.sort(theoT); return s; }
  gioPhim(t) { const p = this.film.phanCanh.find(p => p.canh === this.maCanh && t >= p.tu - 1e-6 && t <= p.den + 1e-6); return p ? p.k0 / this.fps + t - p.tu : null; }

  // —— phân cảnh ——
  // snap giờ về ranh giới khung tính từ đầu một phân cảnh
  khungGio(t) { return tron6(Math.round(t * this.fps) / this.fps); }
  get phanCanh() {
    const cx = this, F = this.film, P = F.phanCanh, ds = () => P.map((p, i) => i).filter(i => P[i].canh === cx.maCanh), maMoi = goc => { let i = 1, m; const co = new Set(P.map(p => p.id)); do m = goc + String.fromCharCode(96 + i++); while (co.has(m)); return m; };
    const o = {
      ds, tai: t => { const i = P.findIndex(p => p.canh === cx.maCanh && t >= p.tu - 1e-6 && t < p.den - 1e-6); return i < 0 ? (P.findLastIndex(p => p.canh === cx.maCanh && Math.abs(t - p.den) < 1e-4)) : i; }, lay: i => P[i],
      // cắt phân cảnh chứa t làm hai; trả số thứ tự của nửa sau. Không tách ra mảnh ngắn hơn `min` giây
      tach(t, min = .25) { t = cx.khungGio(t); const i = o.tai(t); if (i < 0) cx.loi(`không có phân cảnh nào tại ${t} s`); const p = P[i]; if (t - p.tu < min - 1e-6) return i; if (p.den - t < min - 1e-6) return i + 1 < P.length ? i + 1 : i; const q = sao(p); q.id = maMoi(p.id); q.tu = t; p.den = t; P.splice(i + 1, 0, q); o.capNhat(); return i + 1; },
      // phần [t0, t1] thành phân cảnh riêng với máy riêng; trả số thứ tự
      rieng(t0, t1, may, hau, min) { const a = o.tach(t0, min); const e = cx.khungGio(t1); if (P[a].den > e + 1e-6) o.tach(t1, min); const p = P[a]; if (may) p.may = may; if (hau) p.hau = { ...(p.hau || {}), ...hau }; o.capNhat(); return a; },
      // [t0, t1] thành đúng một phân cảnh, nuốt các phân cảnh nhỏ nằm trong
      phu(t0, t1, may, hau) { t0 = cx.khungGio(t0); t1 = cx.khungGio(t1); if (t1 > cx.C.dai + 1e-6) cx.loi(`phân cảnh tới ${t1} s vượt quá cảnh dài ${cx.C.dai} s`); const a = o.tach(t0, 2 / cx.fps), e = o.tai(t1 - 1e-3); if (e < 0) cx.loi(`không có phân cảnh nào tại ${t1} s`); if (P[e].den > t1 + 1e-6) o.tach(t1, 2 / cx.fps); for (let i = P.length - 1; i > a; i--) if (P[i].canh === cx.maCanh && P[i].tu > P[a].tu - 1e-6 && P[i].den <= t1 + 1e-6) P.splice(i, 1); P[a].den = Math.max(P[a].den, t1); if (may) P[a].may = may; if (hau) P[a].hau = { ...(P[a].hau || {}), ...hau }; o.capNhat(); return a; },
      // chèn một phân cảnh mới vào trước số i (cửa sổ nhìn vào cảnh bất kỳ, kể cả giờ đã qua)
      chen(i, pc) { const p = { id: pc.id || maMoi((P[Math.max(0, i - 1)] || { id: 'S' }).id), canh: cx.maCanh, ...pc }; p.tu = cx.khungGio(p.tu); p.den = cx.khungGio(p.den); if (p.den - p.tu < 1 / cx.fps - 1e-6) cx.loi('phân cảnh chèn quá ngắn'); cx._nhacDich(i < P.length ? P[i].k0 / F.fps : F.khung / F.fps, p.den - p.tu); P.splice(i, 0, p); o.capNhat(); return i; },
      // cắt đầu, cắt đuôi; thời gian phim ngắn lại
      cat(i, tu, den) { const p = P[i], a = p.k0 / F.fps, cu = p.n / F.fps; tu = cx.khungGio(tu); den = cx.khungGio(den); cx._nhacDich(a + cu, den - tu - cu); p.tu = tu; p.den = den; if (p.den - p.tu < 2 / cx.fps) cx.loi(`${p.id}: cắt còn quá ngắn`); o.capNhat(); return i; },
      xoa(i) { if (P.length < 2) cx.loi('không thể bỏ phân cảnh duy nhất'); const p = P[i]; cx._nhacDich((p.k0 + p.n) / F.fps, -p.n / F.fps); P.splice(i, 1); o.capNhat(); },
      capNhat() { let k = 0; for (const p of P) { p.n = Math.max(1, Math.round((p.den - p.tu) * F.fps)); p.den = tron6(p.tu + p.n / F.fps); p.k0 = k; k += p.n; } F.khung = k; F.dai = tron6(k / F.fps); for (const l of F.thoai || []) if (l.tPhim != null) { const p = P.find(p => p.canh === l.canh && l.t >= p.tu - 1e-6 && l.t < p.den); if (p) l.tPhim = tron6(p.k0 / F.fps + l.t - p.tu); } cx.ban(); },
    }; return o;
  }
  // kéo dài cảnh: mọi thứ từ giờ t trở đi lùi lại `them` giây, khoảng trống được giữ nguyên trạng thái. Việc đi đứng vắt qua t sẽ bị từ chối
  // MỌI GIỜ của cảnh đi qua đây: b(giờ bắt đầu), e(giờ kết thúc), kh(dãy khóa [[t, …]]). Thêm trường mang giờ mới vào phim thì thêm ở đây
  moiGio(b, e, kh = K => K.map(k => [b(k[0]), ...k.slice(1)])) {
    const C = this.C, f = this.film, raw = (ten, K) => K.map(k => ten === 'day' ? [b(k[0]), ...k.slice(1)] : [b(k[0]), e(k[1]), ...k.slice(2)]), den = q => { if (typeof q.den === 'number') q.den = e(q.den); };
    for (const T of Object.values(C.nguoi || {})) {
      for (const k of ['di', 'xoay', 'tay', 'run']) for (const q of T[k] || []) { q.t0 = b(q.t0); if (q.t1 != null) q.t1 = e(q.t1); }
      for (const k of ['dang', 'nhin', 'cam', 'net', 'tho', 'giat', 'dau', 'soi', 'ngoi', 'nhayCho', 'yen']) for (const q of T[k] || []) { q.t = b(q.t); den(q); }
      if (T.chop) { T.chop = T.chop.map(q => typeof q === 'number' ? b(q) : { ...q, t0: b(q.t0), t1: e(q.t1) }); if (!T.chop.length) delete T.chop; }
      for (const k of ['an', 'cao', 'nga']) if (T[k]) T[k] = T[k].map(q => [b(q[0]), ...q.slice(1)]); if (T.gio) T.gio = T.gio.map(q => [b(q[0]), b(q[1]), ...q.slice(2)]);
    }
    // ghế đưa có vật lý riêng: day [[t, lực]], giu và ma [[t0, t1, …]] không phải dãy khóa
    for (const [id, v] of Object.entries(C.vat || {})) for (const k in v.track || {}) if (v.track[k]?.length) v.track[k] = ['day', 'giu', 'ma'].includes(k) && typeof v.track[k][0][2] !== 'string' ? raw(k, v.track[k]) : kh(v.track[k], `vat.${id}.${k}`);
    for (const k in C.den || {}) if (C.den[k]?.length) C.den[k] = kh(C.den[k], `den.${k}`);
    for (const k of ['nhay', 'hienTuong', 'nen', 'suaAm']) for (const q of C[k] || []) { if (q.t0 != null) q.t0 = b(q.t0); if (q.t1 != null) q.t1 = e(q.t1); }
    for (const h of C.hienTuong || []) for (const k of ['hien', 'tay', 'goc', 'k', 'suong', 'gio', 'tre', 'chan']) if (Array.isArray(h.ts?.[k]?.[0])) h.ts[k] = kh(h.ts[k], `ht.${h.id}.${k}`);
    for (const k of ['am', 'suKien']) for (const q of C[k] || []) q.t = b(q.t); for (const l of f.thoai || []) if (l.canh === this.maCanh) l.t = b(l.t);
  }
  // chèn `them` giây ngay tại t (âm là rút bớt đoạn [t + them, t]): mọi thứ từ t trở đi dời cùng nhau
  keoGian(t, them) {
    const s = x => x > t + 1e-6 ? tron6(x + them) : x, sb = x => x >= t - 1e-6 ? tron6(x + them) : x, C = this.C;
    for (const nv in C.nguoi || {}) for (const q of this.nguoi(nv).viec()) if (q.t0 < t - 1e-6 && q.t1 > t + Math.min(0, them) + 1e-6) this.loi(`không kéo giãn được tại ${t} s: ${nv} đang bước`);
    this.moiGio(sb, s, K => { const v = lucKhoa(K, t), r = K.map(k => [sb(k[0]), ...k.slice(1)]); if (them > 0 && v != null && K[0][0] < t && K[K.length - 1][0] > t) r.push([t, v, 'mem'], [tron6(t + them), v, 'deu']); return r.sort((a, b) => a[0] - b[0]); });
    const gp = this.gioPhim(t); if (gp != null) { for (const n of this.film.nhac || []) { if (n.t0 >= gp - 1e-6) n.t0 = tron6(n.t0 + them); if (n.t1 > gp + 1e-6) n.t1 = tron6(n.t1 + them); } for (const a of this.film.am || []) if (a.t >= gp - 1e-6) a.t = tron6(a.t + them); }
    for (const p of this.film.phanCanh) if (p.canh === this.maCanh) { const K = p.may.khoa || [], tach = them > 0 && K.length > 1 && K[0][0] < t && K[K.length - 1][0] > t, m = tach && mayLuc({ ...p.may, lac: 0 }, t); if (p.may.khoa) p.may.khoa = K.map(k => [sb(k[0]), ...k.slice(1)]); if (tach) { const g = [...m.pos, ...m.target, m.fov, m.nghieng, ...(m.net != null ? [m.net] : [])]; p.may.khoa.push([t, ...g], [tron6(t + them), ...g]); p.may.khoa.sort((a, b) => a[0] - b[0]); } const tu = p.tu; p.tu = sb(p.tu); p.den = s(p.den); if (tu >= t - 1e-6 && tu === 0) p.tu = 0; }
    C.dai = tron6(C.dai + them); this.phanCanh.capNhat(); return this.ban();
  }

  // nhạc và tiếng cấp phim sau mốc a (giờ phim) dời theo khi dãy phân cảnh dài ra hay ngắn lại
  _nhacDich(a, d) { const f = x => x >= a - 1e-6 ? tron6(Math.max(0, x + d)) : x; for (const n of this.film.nhac || []) { n.t0 = f(n.t0); n.t1 = f(n.t1); } this.film.nhac = (this.film.nhac || []).filter(n => n.t1 > n.t0 + .01); for (const q of this.film.am || []) q.t = f(q.t); }
  // —— máy quay của một phân cảnh —— khóa: [t, px,py,pz, tx,ty,tz, fov, nghiêng, nét]
  may(i) {
    const cx = this, p = this.film.phanCanh[i] || this.loi('không có phân cảnh số ' + i), g = m => [...m.pos, ...m.target, m.fov, m.nghieng, ...(m.net != null ? [m.net] : [])].map(tron6);
    const o = { p, luc: t => mayLuc(p.may, t), chuan: t => mayLuc({ ...p.may, lac: 0 }, t),
      dat(khoa, x = {}) { p.may = { ...(p.may.lac ? { lac: p.may.lac } : {}), e: 'mem', ...x, khoa: khoa.map(k => k.map(tron6)).sort((a, b) => a[0] - b[0]) }; cx.ban(); return o; },
      dung(t = p.tu) { const m = o.chuan(t); return o.dat([[p.tu, ...g(m)]], { ma: p.may.ma }); },
      them(t, k) { const K = p.may.khoa.filter(q => Math.abs(q[0] - t) > 1e-4); K.push([t, ...k]); return o.dat(K, { ...p.may, khoa: undefined }); },
      // biến đổi mọi khóa: f({pos, target, fov, nghieng, net}, t) → cùng dạng. Lấy mẫu thêm khóa ở hai đầu và ở `moc`
      doi(f, moc = []) { const T = [...new Set([p.tu, p.den, ...moc, ...p.may.khoa.map(k => k[0]).filter(t => t > p.tu && t < p.den)].map(tron6))].sort((a, b) => a - b), K = T.map(t => { const m = o.chuan(t); return [t, ...g({ ...m, ...f({ ...m, pos: [...m.pos], target: [...m.target] }, t) })]; }); return o.dat(K, { ...p.may, khoa: undefined }); },
      // tiến lại đích một phần quãng đường trong [t0, t1]
      day(dich, k, t0 = p.tu, t1 = p.den, kieu = 'mem') { const q = cx.diem(dich, t1), a = o.chuan(t0), b = { ...a, pos: a.pos.map((v, j) => lerp(v, q[j], k)), target: a.target.map((v, j) => lerp(v, q[j], Math.min(1, k * 1.6))) }; return o.dat([[p.tu, ...g(a)], [t0, ...g(a)], [t1, ...g(b)]], { e: kieu, ma: p.may.ma }); },
    }; return o;
  }
  // máy tự do: đứng ở pos, nhìn đích. Trả { khoa: [...] } để đưa vào phanCanh.rieng
  khungMay(t, pos, dich, fov = 35, nghieng = 0) { const d = Array.isArray(dich) ? dich : this.diem(dich, t); return { khoa: [[t, ...pos, ...d, fov, nghieng].map(tron6)], e: 'mem' }; }
  hau(i, o) { const p = this.film.phanCanh[i] || this.loi('không có phân cảnh số ' + i); p.hau = { ...(p.hau || {}), ...o }; return this; }
  // chỗ có nằm trong phòng, không lẹm tường không (mét chừa quanh thân)
  trong(x, z, chua = .22) { const b = this.song().boi, [x0, x1, z0, z1] = b.kich || [-50, 50, -50, 50]; if (x < x0 + chua || x > x1 - chua || z < z0 + chua || z > z1 - chua) return false; return !(b.can || []).some(([a, c, d, e, y0 = 0]) => y0 < 1.6 && x > a - chua && x < d + chua && z > c - chua && z < e + chua); }
  // đường thẳng giữa hai chỗ có vướng tường không
  thong(a, b) { const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / .1); for (let i = 0; i <= n; i++) if (!this.trong(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), .16)) return false; return true; }
  // các điểm phải đi qua để từ a tới b: thẳng nếu thoáng, không thì qua tâm một khung cửa
  duong(a, b) { if (this.thong(a, b)) return []; for (const id of this.cacVat('cua')) { const p = this.song().tra(id + '.khe', 0)?.p; if (!p) continue; const v = this.song().khungVat(id, 0), n = V(0, 0, 1).applyQuaternion(v.q), w = s => [p[0] + n.x * s, p[2] + n.z * s]; for (const s of [1, -1]) { const q = [w(.45 * s), w(-.5 * s)]; if (this.thong(a, q[0]) && this.thong(q[1], b)) return q; } } this.loi(`không có đường từ (${a.map(x => x.toFixed(2))}) tới (${b.map(x => x.toFixed(2))})`); }
  // phép đo trên phim đang sửa
  get do() { const d = new Do(this.tv); d.cs = (f, c) => this.song(c); return d; }
  // tìm chỗ đặt máy nhìn `dich`. thay: các điểm phải nằm trong khung; tranh: các điểm không được lọt khung; huong: góc ưu tiên (độ, tính từ đích ra máy)
  timMay({ t0, t1 = t0, dich, thay = [], tranh = [], cach = [1.2, 1.6, 2.2, 2.8], fov = 36, cao = [1.5, 1.3, 1.75], huong = null, rong = 180, xa = .3, nghieng = 0, boQua = [], mep = .82, thu = 0 }) {
    const T = t1 > t0 + .02 ? [t0 + .02, (3 * t0 + t1) / 4, (t0 + t1) / 2, (t0 + 3 * t1) / 4, t1 - .02] : [t0], S = this.song(), D = this.do, tra = (d, t) => Array.isArray(d) ? d : this.diem(d, t), P = T.map(t => ({ t, d: tra(dich, t), th: thay.map(x => tra(x, t)), tr: tranh.map(x => tra(x, t)), ng: Object.entries(S.nguoi).filter(([k, n]) => !n.anLuc(t) && !boQua.includes(k)).map(([, n]) => n.luc(t)).map(s => [s.goc[0], s.goc[2]]) })), g = P[P.length >> 1], tot = [];
    const tam = P.reduce((a, p) => a.map((v, j) => v + p.d[j] / P.length), [0, 0, 0]); for (const tt of g.th) tam.forEach((v, j) => { tam[j] = v * (1 - .35 / g.th.length) + tt[j] * .35 / g.th.length; });
    for (const fv of [].concat(fov)) for (const c of [].concat(cach)) for (const h of [].concat(cao)) for (let a = 0; a < 360; a += 12) { const le = huong == null ? 0 : Math.abs(gocDo(a - huong)); if (le > rong) continue; const pos = [tam[0] + Math.sin(a / DO) * c, h, tam[2] + Math.cos(a / DO) * c]; if (!this.trong(pos[0], pos[2], .12)) continue; const may = { pos, target: tam, fov: fv }; let phat = le * .012 + Math.abs(c - [].concat(cach)[0]) * .25 + [].concat(cao).indexOf(h) * .12, hong = false; for (const p of P) { if (p.ng.some(n => Math.hypot(n[0] - pos[0], n[1] - pos[2]) < xa)) { hong = true; break; } for (const q of [p.d, ...p.th]) { const [x, y, z] = CanhSong.chieu(q, may); if (z < .1 || Math.abs(x) > mep || Math.abs(y) > mep || (D.catTuong(S, pos, q) || D.catVat(S, pos, q, p.t))) { hong = true; break; } phat += Math.max(0, Math.abs(x) - .5) + Math.max(0, Math.abs(y) - .5); const o = p.ng.filter(n => Math.hypot(n[0] - q[0], n[1] - q[2]) > .35 && (() => { const ux = q[0] - pos[0], uz = q[2] - pos[2], L = ux * ux + uz * uz, s = ((n[0] - pos[0]) * ux + (n[1] - pos[2]) * uz) / L; return s > .05 && s < .95 && Math.hypot(pos[0] + ux * s - n[0], pos[2] + uz * s - n[1]) < .24; })()); phat += o.length * 1.2; } if (hong) break; for (const q of p.tr) { const [x, y, z] = CanhSong.chieu(q, may); if (z > .05 && Math.abs(x) < 1.06 && Math.abs(y) < 1.06 && !(D.catTuong(S, pos, q) || D.catVat(S, pos, q, p.t))) { hong = true; break; } } if (hong) break; } if (!hong) tot.push([phat, may]); }
    if (!tot.length) { if (thu) return null; this.loi(`không tìm được chỗ đặt máy quanh ${Array.isArray(dich) ? dich.map(x => x.toFixed(2)) : dich} tại ${t0.toFixed(2)} s`); } tot.sort((a, b) => a[0] - b[0]); const m = tot[0][1]; return { khoa: [[t0, ...m.pos, ...m.target, m.fov, nghieng].map(tron6)], e: 'mem' };
  }
  // bức tường gần nhất theo hướng `huong` (độ) tính từ (x, z): { xa, p: [x,z], n: pháp tuyến về phía phòng }. Cạnh phòng để hở cho máy quay (`boi.ho`) không tính là tường
  tuong(x, z, huong, max = 8) { const b = this.song().boi, a = huong / DO, h = [Math.sin(a), Math.cos(a)], [x0, x1, z0, z1] = b.kich || [-9, 9, -9, 9], ho = b.ho || []; for (let s = 0; s < max; s += .01) { const q = [x + h[0] * s, z + h[1] * s]; const hop = (b.can || []).find(([p, c, d, e, y0 = 0, y1 = 9]) => y0 < 1 && y1 > 1.2 && q[0] > p && q[0] < d && q[1] > c && q[1] < e); if (hop) { const d = [[q[0] - hop[0], -1, 0], [hop[2] - q[0], 1, 0], [q[1] - hop[1], 0, -1], [hop[3] - q[1], 0, 1]].sort((m, n) => m[0] - n[0])[0]; return { xa: s, p: q, n: [d[1], d[2]] }; } const c = q[0] < x0 ? 'x0' : q[0] > x1 ? 'x1' : q[1] < z0 ? 'z0' : q[1] > z1 ? 'z1' : null; if (c) return ho.includes(c) ? null : { xa: s, p: q, n: c === 'x0' ? [1, 0] : c === 'x1' ? [-1, 0] : c === 'z0' ? [0, 1] : [0, -1] }; } return null; }
  // kéo một chỗ vào trong phòng gần nhất còn đứng được
  choDung(x, z, chua = .25) { if (this.trong(x, z, chua)) return [x, z].map(tron6); for (let r = .1; r < 3; r += .1) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, p = [x + Math.cos(a) * r, z + Math.sin(a) * r]; if (this.trong(...p, chua)) return p.map(tron6); } this.loi(`không có chỗ đứng quanh (${x.toFixed(2)}, ${z.toFixed(2)})`); }
}
export { EASE, gocDo, lerp, cl };
