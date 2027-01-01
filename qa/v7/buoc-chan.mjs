// ĐO NHÓM BƯỚC CHÂN (02 đi, 03 xoay/lùi, 04 trọng lượng, 05 chạy, 18 chuyển tiếp). Số đo chỉ để chặn lỗi, không thay cho việc xem hình.
import { V } from '../../hinh/nen.js'; import { gocMatCa, doKhop } from '../../hinh/nguoi/khop.js';
const RAD = Math.PI / 180, r2 = x => Math.round(x * 100) / 100;
export function doNhom(film, CS) {
  const R = Object.fromEntries(['02', '03', '04', '05', '18'].map(n => [n, { so: {}, loi: [] }])), lon = (n, k, v) => { R[n].so[k] = Math.max(R[n].so[k] ?? 0, r2(v)); };
  for (const p of film.phanCanh) for (const [nv, dx] of Object.entries(CS[p.canh].nguoi)) {
    if (dx.ma_) continue; const k = dx.X.k, san = dx.X.san || (() => 0), ghi = (n, loai, t, o) => R[n].loi.push({ loai, giay: +((p.k0 / film.fps) + t - p.tu).toFixed(3), khung: p.k0 + Math.floor((t - p.tu) * film.fps), nv, ...o }); let bay0 = null, truoc = null;
    for (let j = 0; j < p.n; j++) {
      const t = p.tu + (j + .5) / film.fps, s = dx.luc(t); if (s.an) continue; const J = s.J, i = Math.min(dx.n - 1, Math.round(t * 60)), tru = { L: dx.F.L[i].tru, R: dx.F.R[i].tru }, yen = dx.tuThe(t).chan > .01 || dx.ngoiLuc?.(t); if (yen) { truoc = null; continue; }
      const di = dx.L.duong.find(q => t >= q.tB && t <= q.t1), xo = dx.L.xoay.find(q => t >= q.t0 && t <= q.t1), bay = dx.bayLuc(t), de = b => (J['mui' + b].y - san(J['mui' + b].x, J['mui' + b].z)) * 100, khop = doKhop(J);
      // 02: đi thường không khuỵu như ngồi xổm
      if (di && !di.d.chay && !di.d.ngang) { for (const b of ['L', 'R']) if (tru[b] && !tru[b === 'L' ? 'R' : 'L']) { lon('02', 'goiTruLon', khop['goi' + b]); if (khop['goi' + b] > 62 && !dx.X.san) ghi('02', 'khuyu-goi', t, { do: r2(khop['goi' + b]) }); } }
      // 03: thân xoay mà chân không theo
      if (xo) { const l = Math.max(Math.abs(khop.hongXoayL), Math.abs(khop.hongXoayR)); lon('03', 'vanHongLon', l); if (l > 54) ghi('03', 'chan-khong-theo-than', t, { do: r2(l) }); }
      // 04: đứng một chân thì trọng tâm phải nằm gần chân đó
      if (!bay && !di?.d.chay && tru.L !== tru.R) { const b = tru.L ? 'L' : 'R', d = Math.hypot(J.hong.x - J['ban' + b].x, J.hong.z - J['ban' + b].z) / k * 100; lon('04', 'hongCachChanTru', d); if (d > 46) ghi('04', 'mat-thang-bang', t, { cm: r2(d) }); }
      // 05: pha bay
      if (bay) { bay0 ??= t; const h = Math.min(de('L'), de('R')); R['05'].so.khungBay = (R['05'].so.khungBay || 0) + 1; lon('05', 'bayCao', h); if (h > 12) ghi('05', 'bay-qua-cao', t, { cm: r2(h) }); if (t - bay0 > .2) ghi('05', 'bay-qua-lau', t, { cm: r2(h) }); } else bay0 = null;
      // 18: hông không đổi vận tốc đột ngột (dừng như đụng tường, phóng như bị ném)
      const q = [J.hong.x, J.hong.z]; if (truoc?.v) { const v = [(q[0] - truoc.q[0]) * film.fps, (q[1] - truoc.q[1]) * film.fps], a = Math.hypot(v[0] - truoc.v[0], v[1] - truoc.v[1]) * film.fps; lon('18', 'giaTocHong', a); if (a > 26) ghi('18', 'giat-hong', t, { cm: r2(a) }); truoc = { q, v }; } else truoc = { q, v: truoc ? [(q[0] - truoc.q[0]) * film.fps, (q[1] - truoc.q[1]) * film.fps] : null };
    }
  }
  return R;
}
