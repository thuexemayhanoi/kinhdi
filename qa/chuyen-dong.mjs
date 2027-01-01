#!/usr/bin/env node
// ĐO CHUYỂN ĐỘNG: node qa/chuyen-dong.mjs <phim.json> [--ra thư-mục] [--loi truot|tuot|nhay|den]
// Theo từng khung, đơn vị cm: trượt mỗi pha chân trụ, độ cao hai đế, lệch điểm nắm khi đang giữ, ngón xuyên vật, khớp nhảy, khớp quá tầm, đèn pin cắt vào tay kia. --loi gài một lỗi để chứng minh phép đo bắt được.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { V } from '../hinh/nen.js'; import { CanhSong } from '../dong-co/canh-song.js'; import { taiThuVien, chup, ngang } from './do.mjs';
import { doKhop, quaTam, kheDen } from '../hinh/nguoi/khop.js'; import { lucNgon } from '../hinh/nguoi/ngon.js';
export const NGUONG = { truot: 3, lun: .5, lo: 1, nam: 2, xuyenNgon: .3, nhay: 1, den: 0 };   // cm; nhay = lệch khỏi đà trong khung con 1/240 s. Mốc 1 cm: bộ xương gốc đã được chủ kênh chấp nhận nảy gối tới 0,96 cm, bản này không được tệ hơn
export const CA_LOI = ['truot', 'tuot', 'nhay', 'den'];
const KHOP = ['hong', 'dau', 'khuyuL', 'khuyuR', 'co_tayL', 'co_tayR', 'goiL', 'goiR', 'muiL', 'muiR'];
// gài lỗi vào diễn viên mà không đụng mã gốc
function gai(dx, loi) {
  if (!loi) return dx; const d = Object.create(dx); if (loi === 'den') { d.ne = { L: new Float64Array(1e5), R: new Float64Array(1e5) }; return d; }
  d.luc = t => { const s = dx.luc(t), J = s.J; if (loi === 'truot') for (const b of ['L', 'R']) J['mui' + b].x += .05 * Math.sin(t * 2); if (loi === 'tuot') for (const b of ['L', 'R']) if (s.bam[b]?.w > .98 && !s.X.nam[b]) J['co_tay' + b].y -= .035; if (loi === 'nhay' && Math.floor(t) % 2) J.khuyuL.x += .06; return s; }; return d;
}
export function doChuyenDong(film, { loi = null, tv = taiThuVien() } = {}) {
  const kho = {}, hang = [], viPham = [], lon = {}, pha = []; let nhay = 0;
  const ghi = (ten, v, r, tran) => { if (v == null || !Number.isFinite(v)) return; if (!lon[ten] || v > lon[ten].cm) lon[ten] = { cm: +v.toFixed(2), khung: r.khung, giay: r.giay }; if (tran != null && v > tran) viPham.push({ loai: ten, cm: +v.toFixed(2), tran, khung: r.khung, giay: r.giay, nv: r.nv }); };
  for (const p of film.phanCanh) { const c = kho[p.canh] ||= new CanhSong(film, p.canh, tv); for (const [nv, goc] of Object.entries(c.nguoi)) { if (goc.ma_) continue; const dx = gai(goc, loi), neo = { L: null, R: null }, k = goc.X.k;
    for (let j = 0; j < p.n; j++) { const t = p.tu + (j + .5) / film.fps, khung = p.k0 + j, r = { khung, giay: +(khung / film.fps).toFixed(3), phanCanh: p.id, nv }, s = chup(dx, t); if (s.an) continue; const L = dx.luc(t), J = L.J, san = (x, z) => goc.X.san ? goc.X.san(x, z) : 0;
      for (const b of ['L', 'R']) { const m = s['mui' + b]; r['de' + b] = (m[1] - san(m[0], m[2])) * 100; ghi('deLun', -r['de' + b], r, NGUONG.lun); if (s.tru[b] && s.chan < .001) { neo[b] ||= { p: m, tu: r.giay, lon: 0 }; r['truot' + b] = ngang(m, neo[b].p) * 100; neo[b].lon = Math.max(neo[b].lon, r['truot' + b]); ghi('truot', r['truot' + b], r, NGUONG.truot); } else if (neo[b]) { pha.push({ nv, chan: b, tu: neo[b].tu, den: r.giay, cm: +neo[b].lon.toFixed(3) }); neo[b] = null; } }
      r.deThap = Math.min(r.deL, r.deR); ghi('haiChanLo', r.deThap, r, NGUONG.lo);
      for (const b of ['L', 'R']) { const q = L.bam[b]; if (!q?.dich) continue; const cam = L.X.nam[b]; if (!cam && q.w > .98) { const g = s.bam.find(x => x.ben === b); if (g?.ho != null) { r['lech' + b] = g.ho * 100; ghi('lechNam', r['lech' + b], r, NGUONG.nam); } } if (q.hinh && q.w > .98) { let phap; if (!cam) { const d = c.tra(q.dich, t); if (d?.phap) phap = V(...d.phap).applyQuaternion(J.Qtay[b].clone().invert()).toArray(); } const n = lucNgon({ ...q, phap }, b, k, { kt: goc.K?.kt ?? 1, cam }); if (n) { r['xuyenNgon' + b] = n.xuyen * 100; r['ngonCham' + b] = n.cham; ghi('xuyenNgon', r['xuyenNgon' + b], r, NGUONG.xuyenNgon); } } }
      for (const [a, o] of [['L', 'R'], ['R', 'L']]) if (L.X.nam[o] && !L.X.nam[a]) { r.kheDen = Math.min(...kheDen(J, L.X, a, o)) * 100; ghi('denCatTay', -r.kheDen, r, NGUONG.den); }
      const qt = quaTam(doKhop(J)); r.quaTam = qt.length; for (const q of qt) viPham.push({ loai: 'quaTam', chiTiet: String(q.khop || q.ten || q), khung, giay: r.giay, nv });
      // quét kín cả khung bằng khung con 1/240 s: lệch khỏi đà = sai phân bậc hai của vị trí khớp
      const diem = u => { const q = dx.luc(Math.max(0, u)).J; return KHOP.map(n => q[n].clone()); }, n = 10, h = 1 / film.fps / n; let m = 0, ten = '', a = diem(t - (n / 2 + 1) * h), b = diem(t - n / 2 * h); for (let u = 1; u <= n + 1; u++) { const e = diem(t + (u - n / 2) * h); for (let i = 0; i < KHOP.length; i++) { const d = a[i].add(e[i]).addScaledVector(b[i], -2).length() * 100; if (d > m) { m = d; ten = KHOP[i]; } } a = b; b = e; } r.khopNhay = ten; r.nhay = m; if (m > NGUONG.nhay) nhay++; ghi('nhay', m, r, NGUONG.nhay); hang.push(r); }
    for (const b of ['L', 'R']) if (neo[b]) pha.push({ nv, chan: b, tu: neo[b].tu, den: +((p.k0 + p.n) / film.fps).toFixed(3), cm: +neo[b].lon.toFixed(3) }); } }
  // gặp lại cùng khung theo thứ tự ngược phải ra cùng tư thế
  let lechThuTu = 0; for (const p of film.phanCanh) { const moi = new CanhSong(film, p.canh, tv), c = kho[p.canh]; for (const nv of Object.keys(c.nguoi)) for (let j = p.n - 1; j >= 0; j -= Math.max(1, Math.floor(p.n / 12))) { const t = p.tu + (j + .5) / film.fps, a = moi.nguoi[nv].luc(t).J, A = KHOP.map(n => a[n].clone()), b = c.nguoi[nv].luc(t).J; KHOP.forEach((n, i) => lechThuTu = Math.max(lechThuTu, A[i].distanceTo(b[n]) * 100)); } }
  return { ma: film.ma, khung: hang.length, loiGai: loi, lonNhat: lon, soKhungNhay: nhay, pha, lechThuTu: +lechThuTu.toFixed(6), dat: !viPham.length && lechThuTu < 1e-4, viPham, hang };
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const A = process.argv.slice(2), lay = k => { const i = A.indexOf(k); return i < 0 ? null : A.splice(i, 2)[1]; }, ra = lay('--ra'), loi = lay('--loi'), f = A[0]; if (!f || (loi && !CA_LOI.includes(loi))) { console.error('node qa/chuyen-dong.mjs <phim.json> [--ra thư-mục] [--loi ' + CA_LOI.join('|') + ']'); process.exit(2); }
  const k = doChuyenDong(JSON.parse(fs.readFileSync(f, 'utf8')), { loi }); console.log(`${k.ma}${loi ? ' · gài lỗi ' + loi : ''}: ${k.khung} khung`); for (const [n, v] of Object.entries(k.lonNhat)) console.log(`  ${n.padEnd(11)} ${String(v.cm).padStart(7)} cm · khung ${v.khung} (${v.giay} s)`); console.log(`  khung có khớp nhảy ${k.soKhungNhay} · pha chân trụ ${k.pha.length}, trượt lớn nhất ${Math.max(0, ...k.pha.map(p => p.cm))} cm · lệch khi dựng ngược thứ tự ${k.lechThuTu} cm`);
  const dem = {}; for (const v of k.viPham) (dem[v.loai] ||= []).push(v); for (const [n, v] of Object.entries(dem)) console.log(`  LỖI ${n}${n === 'nhay' ? ' ' + [...new Set(v.map(x => k.hang.find(r => r.khung === x.khung && r.nv === x.nv).khopNhay))].join(',') : ''}${v[0].chiTiet ? ' ' + v[0].chiTiet : ''}: ${v.length} khung, từ khung ${v[0].khung} (${v[0].giay} s) tới ${v.at(-1).khung} (${v.at(-1).giay} s)`); console.log(k.dat ? 'ĐẠT' : 'KHÔNG ĐẠT');
  if (ra) { fs.mkdirSync(ra, { recursive: true }); fs.writeFileSync(path.join(ra, `${k.ma}${loi ? '-loi-' + loi : ''}.chuyen-dong.json`), JSON.stringify(k, null, 1)); } process.exit(k.dat ? 0 : 1);
}
