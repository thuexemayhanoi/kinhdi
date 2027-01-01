#!/usr/bin/env node
// CỔNG QA V7: node qa/v7.mjs [--phim V701,KD00] [--nhanh] [--ra thư-mục]
// 20 nhóm, nhóm nào cũng phải ≥ 7/10, KHÔNG lấy trung bình. Một nhóm chỉ PASS khi có đủ hai thứ:
//   1. phiếu du-lieu/qa-v7/<nhóm>.json do người xem hình ghi, có bằng chứng (phim, giây, thấy gì);
//   2. các phép đo qa/v7/*.mjs của nhóm đó sạch lỗi trên mọi phim được đo.
// Thiếu phiếu = UNTESTED. Phiếu PASS mà máy còn bắt lỗi = HOLD. Máy không bao giờ tự cho điểm.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import os from 'node:os';
export const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const NHOM = { '01': 'Xương và giới hạn khớp', '02': 'Đi bộ và rón rén', '03': 'Xoay người và bước lùi', '04': 'Trọng lượng và quán tính', '05': 'Chạy trốn', '06': 'Vấp ngã và đứng dậy', '07': 'Bò và trườn', '08': 'Bàn tay và ngón tay', '09': 'Tương tác đồ vật', '10': 'Biểu cảm khuôn mặt', '11': 'Chuyển động ánh mắt', '12': 'Khẩu hình', '13': 'Chuyển động khi đứng yên', '14': 'Phản ứng kinh dị', '15': 'Tương tác hai nhân vật', '16': 'Chuyển động tóc', '17': 'Chuyển động quần áo', '18': 'Chuyển tiếp giữa các động tác', '19': 'Liên tục giữa các cảnh', '20': 'Tự nhiên tổng thể' };
export const MOC = 7;
// phiếu hỏng thì nói hỏng chỗ nào, không lặng lẽ coi như đạt
export function soatPhieu(ma, p) {
  const e = []; if (!p) return ['chưa có phiếu']; if (p.nhom !== ma) e.push('sai mã nhóm'); if (!['PASS', 'HOLD', 'FAIL', 'UNTESTED'].includes(p.trangThai)) e.push('trạng thái lạ ' + p.trangThai);
  if (p.trangThai === 'UNTESTED') { if (p.diem != null) e.push('UNTESTED mà có điểm'); return e; }
  if (typeof p.diem !== 'number' || p.diem < 0 || p.diem > 10) e.push('điểm không hợp lệ'); if (!p.nguoiCham || !p.commit) e.push('thiếu người chấm hoặc commit');
  const B = p.bangChung || []; if (p.trangThai === 'PASS') { if (!(p.diem >= MOC)) e.push(`PASS mà điểm ${p.diem} < ${MOC}`); if (B.length < 2) e.push('PASS cần ít nhất 2 bằng chứng đã xem'); } for (const b of B) if (!b.phim || b.giay == null || !b.thay) e.push('bằng chứng thiếu phim, giây hoặc điều thấy'); return e;
}
export function ketLuan(ma, p, loiMay, daDo) { const s = soatPhieu(ma, p); if (!p || p.trangThai === 'UNTESTED') return { tt: 'UNTESTED', vi: s.join('; ') || 'chưa xem' }; if (s.length) return { tt: 'HOLD', vi: s.join('; ') }; if (p.trangThai !== 'PASS') return { tt: p.trangThai, vi: (p.con || []).map(c => `${c.phim} ${c.giay}s ${c.loi}`).join('; ') }; if (loiMay) return { tt: 'HOLD', vi: `máy còn bắt ${loiMay} lỗi` }; if (!daDo && ma !== '20') return { tt: 'HOLD', vi: 'chưa có phép đo máy chạy trên nhóm này' }; return { tt: 'PASS', vi: '' }; }
const DO = async () => Promise.all(fs.readdirSync(path.join(GOC, 'qa/v7')).filter(f => f.endsWith('.mjs')).sort().map(async f => [f, (await import(pathToFileURL(path.join(GOC, 'qa/v7', f)))).doNhom]).map(p => p));
// TG08 dài 8 phút: lượt chạy mặc định chỉ đo khớp nhảy, khớp quá tầm cho nó; gọi --phim TG08 thì đo đủ
const CHI_KHOP = { TG08: 'khop-nhay.mjs' };
async function doPhim(goi) {
  const [ma, chi] = goi.split(':');
  const { bienDich } = await import('../dong-co/bien-dich.js'), { film, CS } = await bienDich(path.join(GOC, 'phim', ma)), ra = {}; const t0 = process.hrtime.bigint();
  for (const [f, g] of await DO()) { if (!g || (chi && f !== chi)) continue; const r = await g(film, CS); for (const [n, v] of Object.entries(r)) { const q = ra[n] ||= { so: {}, loi: [] }; Object.assign(q.so, v.so); q.loi.push(...(v.loi || []).map(l => ({ phim: ma, ...l, tep: f }))); } }
  return { ma, ra, giay: Number(process.hrtime.bigint() - t0) / 1e9 };
}
if (!isMainThread && workerData?.v7) { for (;;) { const ma = await new Promise(r => { parentPort.once('message', r); parentPort.postMessage({ xin: 1 }); }); if (!ma) break; try { parentPort.postMessage({ kq: await doPhim(ma) }); } catch (e) { parentPort.postMessage({ kq: { ma, hong: e.message.slice(0, 400), ra: {} } }); } } process.exit(0); }
export async function chayHet(dsPhim, luong = Math.max(1, os.availableParallelism())) {
  const cho = [...dsPhim], K = []; await Promise.all(Array.from({ length: Math.min(luong, cho.length) }, () => new Promise((xong, hong) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { v7: 1 } }); w.on('message', m => { if (m.xin) w.postMessage(cho.shift() || null); else K.push(m.kq); }); w.on('error', hong); w.on('exit', xong); }))); return K.sort((a, b) => a.ma < b.ma ? -1 : 1);
}
export function docPhieu() { const P = {}; for (const ma of Object.keys(NHOM)) { const f = path.join(GOC, 'du-lieu/qa-v7', ma + '.json'); if (fs.existsSync(f)) try { P[ma] = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { P[ma] = { nhom: ma, trangThai: 'hỏng JSON: ' + e.message }; } } return P; }
if (isMainThread && process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const A = process.argv.slice(2), lay = k => { const i = A.indexOf(k); return i < 0 ? null : A.splice(i, 2)[1]; }, chon = lay('--phim'), raDir = lay('--ra'), nhanh = A.includes('--nhanh');
  const ds = nhanh ? [] : chon ? chon.split(',') : fs.readdirSync(path.join(GOC, 'phim')).filter(d => fs.existsSync(path.join(GOC, 'phim', d, 'cau-hinh.json')) ).sort().map(d => CHI_KHOP[d] ? `${d}:${CHI_KHOP[d]}` : d), K = await chayHet(ds), P = docPhieu(), B = {};
  for (const k of K) { if (k.hong) console.log(`PHIM HỎNG ${k.ma}: ${k.hong}`); for (const [n, v] of Object.entries(k.ra)) { const q = B[n] ||= { phim: [], loi: [] }; q.phim.push(k.ma); q.loi.push(...v.loi); } }
  let dat = 0; const bang = []; for (const [ma, ten] of Object.entries(NHOM).sort((a, b) => a[0] - b[0])) { const r = ketLuan(ma, P[ma], B[ma]?.loi.length || 0, nhanh || !!B[ma]); if (r.tt === 'PASS') dat++; bang.push({ ma, ten, diem: P[ma]?.diem ?? null, ...r, loi: B[ma]?.loi || [] }); console.log(`${ma} ${ten.padEnd(32)} ${String(P[ma]?.diem ?? '—').padStart(4)}  ${r.tt.padEnd(8)} ${r.vi.slice(0, 160)}`); for (const l of (B[ma]?.loi || []).slice(0, 4)) console.log(`     ${l.phim} ${l.giay ?? '?'}s ${l.nv || ''} ${l.loai} ${l.cm != null ? l.cm + ' cm' : l.do != null ? l.do + '°' : ''}`); }
  console.log(`${dat}/20 nhóm đạt${nhanh ? ' (chỉ đọc phiếu, không đo máy)' : ''}`); if (raDir) { fs.mkdirSync(raDir, { recursive: true }); fs.writeFileSync(path.join(raDir, 'v7.json'), JSON.stringify({ bang, phim: K }, null, 1)); } process.exit(dat === 20 && !K.some(k => k.hong) ? 0 : 1);
}
