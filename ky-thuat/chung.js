// Phần dùng chung khi viết kỹ thuật: ghép mã với đề bài, gom lỗi đo, và vài việc hay lặp lại (đưa người tới gần vật, cho thực thể hiện ở chỗ mới).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { cl, lerp } from '../hinh/nen.js'; import { gocDo } from './do.js'; import { TroLy } from './tro-ly.js';
const DO = 180 / Math.PI, DE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../du-lieu/ky-thuat-de-bai.json');
export const DE_BAI = Object.fromEntries(JSON.parse(fs.readFileSync(DE, 'utf8')).map(x => [x.id, x]));
export const CHUA_CO_MA = [];
const NGUYEN = new Set(['lan', 'cap', 'chua', 'vi', 'du', 'khung']);
// tên, mô tả, nguồn, tham số, ví dụ lấy từ đề bài; file nhóm chỉ viết phần chạy. Muốn lệch đề thì ghi `suaDe` kèm lý do
export function gop(nhom, MA) {
  for (const id in MA) if (!DE_BAI[id] || DE_BAI[id].nhom !== nhom) throw Error(`${id} không thuộc nhóm ${nhom} trong đề bài`);
  const ra = []; for (const d of Object.values(DE_BAI)) { if (d.nhom !== nhom) continue; const m = MA[d.id]; if (!m) { CHUA_CO_MA.push(d.id); continue; } const thamSo = {};
    for (const [k, p] of Object.entries(d.thamSo)) { if (k === 'canh') continue; const q = { ...p }; for (const z of ['min', 'max', 'macDinh']) if (q[z] == null || q[z] === 'phân') delete q[z]; if (q.kieu === 'chuoi') q.kieu = 'chu'; if (k.startsWith('thuc') && q.kieu === 'nguoi') q.kieu = 'thucThe'; if (k === 'nv2') q.kieu = 'nguoi2'; if (k === 'ben') Object.assign(q, { kieu: 'chon', chon: ['L', 'R'] }); if (q.kieu === 'so' && NGUYEN.has(k)) q.kieu = 'nguyen'; if (/^BONG\./.test(q.macDinh || '')) { q.tuThucThe = q.macDinh.slice(5); delete q.macDinh; } thamSo[k] = q; }
    for (const [k, p] of Object.entries(m.thamSo || {})) if (p === null) delete thamSo[k]; else thamSo[k] = { ...(thamSo[k] || {}), ...p };
    // ví dụ sinh từ tham số mẫu nên luôn chạy được trên phim nền
    const M = m.mau?.[d.truongPhai === 'nhat' ? 'nhat' : 'my'] || m.mau?.nhat || {}, viDu = `@kythuat ${d.id} canh=C1` + Object.entries(M).map(([k, v]) => ` ${k}=${v}`).join('');
    if (m.xem) thamSo.gocMay = { kieu: 'chon', macDinh: 'tu-dong', chon: ['tu-dong', 'giu'], moTa: 'tu-dong: máy đang có không thấy rõ thì chèn góc máy; giu: không đụng máy' };
    const { thamSo: _, ...r } = m; if (m.xem) { const ap0 = m.ap, kiem0 = m.kiem; r.ap = (cx, ts) => { ap0(cx, ts); if (ts.gocMay !== 'giu') datGocMay(cx, m.xem(ts, cx)); }; r.kiem = (a, b, ts, D) => { const L = kiem0(a, b, ts, D); if (ts.gocMay !== 'giu') { const o = m.xem(ts, new TroLy(b, D.tv, { canh: ts.canh })), v = thayDuoc(D, b, ts.canh, { ...o, t0: Math.max(0, o.t0), t1: Math.min(b.canh[ts.canh].dai, o.t1) }); if (v < .6) L.push(`người xem chỉ thấy việc này ${(v * 100).toFixed(0)}% thời gian`); } return L; }; }
    ra.push({ id: d.id, ten: d.ten, truongPhai: d.truongPhai, nhom, moTa: d.moTa, nguon: d.nguon, viDu, ...(m.mau && !m.mau.my && d.truongPhai !== 'nhat' ? { phimThu: 'nhat' } : m.mau && !m.mau.nhat && d.truongPhai !== 'my' ? { phimThu: 'my' } : {}), ...r, thamSo }); }
  return ra;
}
// Việc nhỏ trên người (mắt, tay, chân) phải nằm trong khung mới có tác dụng. Máy đang có mà thấy rõ thì giữ, không thì chèn một góc máy.
// phan: 'mat' cần thấy mặt, 'tay' và 'nguoi' chỉ cần thấy điểm đó đủ lớn
const COCANH = { mat: { cach: [1.15, 1.4, 1.7, 2.1], fov: 34, cao: [1.5, 1.35, 1.65], lon: 1.5 }, tay: { cach: [1.2, 1.5, 1.9, 2.3], fov: 36, cao: [1.45, 1.25, 1.65], lon: 1.1 }, nguoi: { cach: [2.3, 2.7, 3.1, 1.9], fov: 42, cao: [1.45, 1.2, 1.7], lon: .7 }, chan: { cach: [1.6, 2, 2.4], fov: 38, cao: [.55, .8, 1.1], lon: 1 } };
export function thayDuoc(d, film, c, { nv, dich, phan = 'nguoi', t0, t1, thay = [] }) { const K = khungTu(film, c, t0, t1, 4), D = dich || nv + { mat: '.mat', tay: '.nguc', nguoi: '.nguc', chan: '.chan' }[phan]; return tiLe(K, ([i, t]) => { const co = [D, ...thay].every(x => d.trenMan(film, i, x, t).co && !d.biChe(film, i, x, t)); if (!co || d.caoNguoi(film, i, nv, t) < COCANH[phan].lon * .72) return false; if (phan !== 'mat') return true; const m = d.diem(film, c, nv + '.mat', t), C = d.may(film, i, t).pos; return Math.abs(gocDo(Math.atan2(C[0] - m[0], C[2] - m[2]) * DO - d.yawDau(film, c, nv, t))) < 100; }); }
export function datGocMay(cx, o) { const q = { thay: [], phan: 'nguoi', ...o }, c = cx.maCanh; q.t0 = Math.max(0, q.t0); q.t1 = Math.min(cx.C.dai, q.t1); if (q.t1 - q.t0 < .5 || thayDuoc(cx.do, cx.film, c, q) >= .8) return; const k = COCANH[q.phan], g = (q.t0 + q.t1) / 2, n = cx.nguoi(q.nv), yaw = q.phan === 'mat' ? cx.do.yawDau(cx.film, c, q.nv, g) : n.yaw(g), D = q.dich || q.nv + { mat: '.mat', tay: '.nguc', nguoi: '.nguc', chan: '.goi' }[q.phan]; const tim = x => cx.timMay({ t0: q.t0, t1: q.t1, dich: D === q.nv + '.goi' ? n.diem('chan', g).map((v, j) => j === 1 ? .25 : v) : D, thay: q.thay, cach: k.cach, fov: k.fov, cao: k.cao, huong: yaw + (q.lech ?? (q.phan === 'mat' ? 30 : 48)), rong: q.phan === 'mat' ? 88 : 180, xa: .26, mep: .88, thu: 1, ...x }); const may = tim({}) || tim({ fov: 52, cach: [1.5, 2, 2.6, 1], cao: [1.5, 1.2, 1.8, .9] }) || tim({ fov: 58, thay: [], rong: 180 }); if (may) { /* chỗ tối quá thì mở sáng ống kính, tối đa 0.9 bậc, để việc nhỏ vẫn đọc được trên điện thoại */ const E = cx.do.doRoi(cx.film, c, cx.diem(D === q.nv + '.goi' ? q.nv + '.nguc' : D, g), g); cx.phanCanh.phu(q.t0, q.t1, may, E < 1.3 ? { ev: +cl(Math.log2(1.3 / Math.max(.2, E)), 0, .9).toFixed(2) } : undefined); } }
// mở sáng ống kính theo độ rọi ở chỗ cần xem: chỗ đủ sáng thì giữ nguyên, tối thì tối đa `tran` bậc
export const moSang = (cx, p, t, tran = .9) => { const E = cx.do.doRoi(cx.film, cx.maCanh, p, t); return E < 1.3 ? { ev: +cl(Math.log2(1.3 / Math.max(.2, E)), 0, tran).toFixed(2) } : undefined; };
// gom lỗi trong kiem: const k = soat(); k(điều kiện, 'lời báo'); return k.loi
export const soat = () => { const loi = [], f = (ok, m) => { if (!ok) loi.push(m); return ok; }; f.loi = loi; f.gan = (a, b, e, m) => f(Math.abs(a - b) <= e, `${m}: ${so(a)}, cần ${so(b)} ± ${e}`); f.it = (a, b, m) => f(a >= b, `${m}: ${so(a)}, cần ít nhất ${so(b)}`); f.nhieu = (a, b, m) => f(a <= b, `${m}: ${so(a)}, cần nhiều nhất ${so(b)}`); return f; };
const so = x => typeof x === 'number' ? +x.toFixed(3) : x;
export const day = (a, b, buoc = .1) => { const r = []; for (let t = a; t <= b + 1e-9; t += buoc) r.push(+t.toFixed(4)); return r; };
export const tiLe = (A, f) => A.length ? A.filter(f).length / A.length : 0;
export const pcSo = (film, id) => film.phanCanh.findIndex(p => p.id === id);
// giờ của mọi khung trong phân cảnh
export const khungCua = (film, p, buoc = 1) => { const r = []; for (let j = 0; j < p.n; j += buoc) r.push(p.tu + (j + .5) / film.fps); return r; };
export const khungTu = (film, c, t0, t1, buoc = 1) => film.phanCanh.flatMap((p, i) => p.canh !== c ? [] : khungCua(film, p, buoc).filter(t => t >= t0 && t < t1).map(t => [i, t]));
// trong khung, trước máy và không bị tường che
export const thayRo = (d, film, i, dich, t) => d.trenMan(film, i, dich, t).co && !d.biChe(film, i, dich, t);

// khóa vị trí [x,y,z,yaw] của một đạo cụ
export const viTriVat = (cx, id, t) => { const K = cx.song().khungVat(id, t); return [K.p.x, K.p.y, K.p.z, 2 * Math.atan2(K.q.y, K.q.w) * DO]; };
export const khoaCho = (cx, id) => cx.vat(id).khoa('cho', viTriVat(cx, id, 0));
// đổi vị trí tức thì tại t: d = [dx, dz, dyaw] cộng vào chỗ đang đứng
export const bac = (cx, id, t, [dx = 0, dz = 0, dy = 0]) => { const a = viTriVat(cx, id, t); khoaCho(cx, id).them([[t, [a[0] + dx, a[1], a[2] + dz, a[3] + dy], 'giu']]); return cx; };
// track góc mở chính của đạo cụ: cửa trượt dùng `mo` (phần mở), còn lại dùng `goc` (độ)
export const laTruot = (cx, id) => { const t = cx.song().trangThaiVat(id, 0); return t.goc == null && t.mo != null; };
export const khoaGoc = (cx, id) => { const t = cx.song().trangThaiVat(id, 0); if (t.goc == null) cx.loi(`đạo cụ ${id} không có góc để quay`); return cx.vat(id).khoa('goc', 0); };
// giữa một khung cửa, sát sàn; và pháp tuyến hướng về phía phòng
export const tamCua = (cx, id, t = 0) => { const p = cx.diem(id + '.khe', t), K = cx.song().khungVat(id, 0), y = 2 * Math.atan2(K.q.y, K.q.w); return { p: [p[0], p[2]], n: [Math.sin(y), Math.cos(y)] }; };

// đưa người tới đứng sát một điểm trước giờ t, và để họ đứng đó tới `toi`. Đủ giờ thì đi bộ, không đủ thì đặt sẵn ở đó từ đầu
export function denGan(cx, n, dich, t, toi, { xa = .5, ben = 'L', lech = .17 } = {}) {
  const d = cx.song().tra(dich, t) || cx.loi('không tra được điểm ' + dich), [px, , pz] = d.p, [hx, hz] = n.viTri(t); let nx, nz; if (d.phap && Math.hypot(d.phap[0], d.phap[2]) > .5) { nx = d.phap[0]; nz = d.phap[2]; } else { nx = hx - px; nz = hz - pz; } const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
  const s = ben === 'L' ? 1 : -1; let dao = false; const tinh = () => { const yaw = Math.atan2(-nx, -nz); return [yaw, [px + nx * xa - Math.cos(yaw) * lech * s, pz + nz * xa + Math.sin(yaw) * lech * s]]; }; let [yaw, cho] = tinh(); const toi2 = () => cx.trong(...cho, .15) && cx.thong([cho[0], cho[1]], [hx, hz]); if (!toi2()) { nx = -nx; nz = -nz; [yaw, cho] = tinh(); if (toi2()) dao = true; else { nx = -nx; nz = -nz; [yaw, cho] = tinh(); } } if (!cx.trong(...cho, .12)) { const q = cx.choDung(...cho, .15); cho[0] = q[0]; cho[1] = q[1]; } const Y = yaw * DO;
  const gan = Math.hypot(hx - cho[0], hz - cho[1]) < .12 && Math.abs(gocDo(n.yaw(t) - Y)) < 15 && n.ranh(t, toi); if (!gan) { const p0 = Math.max(0, t - 6), dau = n.viTri(p0), L = Math.hypot(dau[0] - cho[0], dau[1] - cho[1]), can = Math.max(1.2, L / .55 + .8); n.dungChan(0, 1e9); if (t - can < 0) n.dat(...cho, Y); else { const a = n.T.dat.slice(0, 2), L2 = Math.hypot(a[0] - cho[0], a[1] - cho[1]), c2 = Math.max(1.2, L2 / .55 + .8); if (t - c2 < 0) n.dat(...cho, Y); else n.diTrong(t - c2, t - .25, cho, 'cham', { yaw: Y }); } }
  return { cho, yaw: Y, dao };
}
// thực thể có mặt từ t ở chỗ mới. Trước đó ẩn hẳn; động tác mặc định là đứng bất động
export function hienTai(cx, m, t, x, z, yaw, den) { m.dungChan(0); delete m.T.nhayCho; if (t <= 0) m.dat(x, z, yaw); else m.nhayCho(t, x, z, yaw); delete m.T.an; if (t > 0) m.an(0, 1, t); if (den != null) m.an(den, 1); return m; }
// dựng đường chờ: bỏ mọi di chuyển của người từ t trở đi
export const dungHan = (n, t) => n.dungChan(t, 1e9);
export const huongTu = (a, b) => Math.atan2(b[0] - a[0], b[1] - a[1]) * DO;
export const xaXZ = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export { cl, lerp, gocDo, DO };
