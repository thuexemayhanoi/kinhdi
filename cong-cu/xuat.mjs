// XUẤT: gom mỗi phim đã dựng thành một gói giao được: MP4, ảnh bìa, tờ khung hình, phim.json, kết quả máy soát, phiếu xem–nghe, mô tả, nguồn gốc, SRT.
// Phiếu xem–nghe (phim/<MÃ>/danh-gia.json) chỉ có giá trị với đúng bản phim nó chấm: lệch mã băm thì gói ghi CHƯA XEM / CHƯA NGHE, không mang điểm cũ sang.
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { execFileSync } from 'node:child_process'; import { GOC } from '../dong-co/bien-dich.js'; import { bamMay } from './quay.mjs';
const doc = f => JSON.parse(fs.readFileSync(f, 'utf8')), ghi = (f, o) => fs.writeFileSync(f, typeof o === 'string' ? o : JSON.stringify(o, null, 1) + '\n'), ff = a => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a]);
export const MUC = ['dienXuat', 'hinhAnh', 'anhSang', 'amThanh', 'keChuyen'], NGUONG = 7;
// bản phim = dữ liệu phim + mã dựng hình + mã âm thanh. Đổi một trong ba là phải xem, nghe lại
export function bamPhim(film) { const h = createHash('sha1').update(JSON.stringify(film)).update(bamMay()); for (const f of fs.readdirSync(path.join(GOC, 'am-thanh')).filter(f => f.endsWith('.py')).sort()) h.update(fs.readFileSync(path.join(GOC, 'am-thanh', f))); return h.digest('hex').slice(0, 12); }
const gio = t => { const q = Math.max(0, Math.round(t * 1000)), p = (x, n = 2) => String(x).padStart(n, '0'); return `${p(Math.floor(q / 36e5))}:${p(Math.floor(q / 6e4) % 60)}:${p(Math.floor(q / 1e3) % 60)},${p(q % 1000, 3)}`; };
export const srt = film => (film.thoai || []).filter(l => l.tPhim != null).sort((a, b) => a.tPhim - b.tPhim).map((l, i) => `${i + 1}\n${gio(l.tPhim)} --> ${gio(Math.min(film.dai, l.tPhim + Math.max(1.2, (l.dai || 1.5) + .3)))}\n${l.chu}\n`).join('\n');
export function chamDiem(dg, bam) {
  const r = { ban: bam, diem: {}, xem: 'CHƯA XEM', nghe: 'CHƯA NGHE', dat: false, thieu: [] }; const cu = dg && dg.ban !== bam; if (cu) r.ghiChu = `phiếu cũ chấm bản ${dg.ban}, không dùng cho bản này`;
  for (const m of MUC) { const d = !cu && dg?.diem?.[m]; if (d && Number.isFinite(d.so) && d.canCu) r.diem[m] = d; else { r.diem[m] = null; r.thieu.push(m); } }
  if (!cu && dg?.xem) r.xem = dg.xem; if (!cu && dg?.nghe) r.nghe = dg.nghe; r.dat = !r.thieu.length && MUC.every(m => r.diem[m].so >= NGUONG); return r;
}
export function soMay(mp4) { const q = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', mp4])), v = q.streams.find(s => s.codec_type === 'video'), a = q.streams.find(s => s.codec_type === 'audio'); const r = { hinh: v && [v.codec_name, v.pix_fmt, `${v.width}x${v.height}`, v.r_frame_rate, +v.nb_frames], tieng: a && [a.codec_name, +a.sample_rate, a.channels], dai: +q.format.duration, mb: +(q.format.size / 1e6).toFixed(2) };
  if (a) { const o = execFileSync('sh', ['-c', 'ffmpeg -hide_banner -nostats -i "$1" -map 0:a -af ebur128=peak=true -f null - 2>&1 | tail -14', '-', mp4]).toString(); r.lufs = +(/I:\s+(-?[\d.]+) LUFS/.exec(o) || [])[1]; r.dinhThat = +(/Peak:\s+(-?[\d.]+) dBFS/.exec(o) || [])[1]; } return r; }
export async function xuat({ RA, PHIM, ts = {} }) {
  const G = path.join(RA, 'XUAT'), tong = []; fs.mkdirSync(G, { recursive: true });
  for (const ma of ts.chi ? String(ts.chi).split(',') : PHIM) {
    const d = path.join(RA, ma), L = fs.existsSync(d) ? fs.readdirSync(d).filter(f => new RegExp(`^${ma}-\\d+(-doc)?\\.phim\\.json$`).test(f)).map(f => f.slice(0, -10)).filter(t => fs.existsSync(path.join(d, t + '.mp4'))) : []; if (!L.length) { console.log(`${ma}: chưa dựng, bỏ qua`); tong.push({ ma, trangThai: 'CHƯA DỰNG' }); continue; }
    for (const ten of L) {
      const o = path.join(G, ten), mp4 = path.join(d, ten + '.mp4'), film = doc(path.join(d, ten + '.phim.json')), C = doc(path.join(GOC, 'phim', ma, 'cau-hinh.json')), bam = bamPhim(film), k = C.khai || {}; fs.rmSync(o, { recursive: true, force: true }); fs.mkdirSync(o, { recursive: true });
      fs.copyFileSync(mp4, path.join(o, ten + '.mp4')); for (const g of Object.keys(C.gocPhu || {})) { const f = path.join(d, `${ten}-${g}.mp4`); if (fs.existsSync(f)) fs.copyFileSync(f, path.join(o, `${ten}-${g}.mp4`)); } for (const s of ['.qa-truoc.json', '.qa-sau.json', '.do.json']) if (fs.existsSync(path.join(d, ten + s))) fs.copyFileSync(path.join(d, ten + s), path.join(o, ten + s)); ghi(path.join(o, ten + '.phim.json'), film);
      const bia = k.bia ?? film.dai * .6; ff(['-ss', String(bia), '-i', mp4, '-frames:v', '1', '-q:v', '2', path.join(o, ten + '.jpg')]);
      // tờ khung hình có mốc giây, để người xem đối chiếu; chữ chỉ nằm trên tờ này, không nằm trên phim
      const n = 24, dt = film.dai / n; ff(['-i', mp4, '-vf', `select='isnan(prev_selected_t)+gte(t-prev_selected_t,${(dt * .999).toFixed(4)})',scale=426:-2,drawtext=text='%{pts\\:hms}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.55,tile=4x6`, '-frames:v', '1', '-q:v', '3', path.join(o, ten + '.to-khung.jpg')]);
      const s = srt(film); if (s) ghi(path.join(o, ten + '.srt'), s); const may = soMay(mp4), f = path.join(GOC, 'phim', ma, 'danh-gia.json'), dg = chamDiem(fs.existsSync(f) ? doc(f) : null, bam); ghi(path.join(o, ten + '.xem-nghe.json'), dg);
      ghi(path.join(o, ten + '.mo-ta.json'), { tieuDe: k.tieuDe || C.ten, moTa: `${k.moTa || ''}\n\nThis is a computer-generated 3D short film made with AI assistance. All people, places and events are fictional.`.trim(), hashtag: k.hashtag || [], tuKhoa: k.tuKhoa || [], noiDungAI: k.noiDungAI !== false, treEm: false, ngonNgu: C.ngonNgu || 'vi', ghiChu: 'Chưa đăng. Khi đăng nhớ bật khai báo nội dung tổng hợp.' });
      const KT = film.kyThuat || [], HT = Object.values(film.canh).flatMap(c => (c.hienTuong || []).map(h => h.ma)); ghi(path.join(o, ten + '.nguon.json'), { maNguon: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: GOC }).toString().trim(), banPhim: bam, boiCanh: [...new Set(Object.values(film.canh).map(c => c.boi))], nguoi: Object.values(film.vai || {}).map(v => v.nguoi), hienTuong: [...new Set(HT)], kyThuat: [...new Set(KT.map(x => x.id))], hinhAnh: 'dựng bằng mã trong repo, không dùng ảnh hay phim của người khác', tiengDong: 'tổng hợp bằng am-thanh/tieng.py, không dùng mẫu thu', giong: (film.thoai || []).length ? 'xem NGUON.md mục giọng đọc' : 'không có lời', giayPhep: 'xem NGUON.md' });
      const r = { ma, ten, ban: bam, trangThai: dg.dat ? 'REVIEWED' : 'TESTED', may, thieuDiem: dg.thieu, diem: Object.fromEntries(MUC.map(m => [m, dg.diem[m]?.so ?? null])) }; tong.push(r); console.log(`${ten}: bản ${bam}, ${may.dai.toFixed(2)}s, ${may.lufs ?? '—'} LUFS, đỉnh ${may.dinhThat ?? '—'} dBTP, ${dg.dat ? 'ĐẠT ≥7' : dg.thieu.length ? 'chưa chấm: ' + dg.thieu.join(', ') : 'CÓ MỤC DƯỚI 7'}`);
    }
  }
  ghi(path.join(G, 'tong.json'), tong); return tong;
}
