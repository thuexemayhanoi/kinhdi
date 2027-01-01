// NHÓM 19, LIÊN TỤC: qua mỗi chỗ cắt, người, đồ cầm, hướng đi và mặt phải nối được với cú trước. Cắt không được che một cú dịch chỗ mà kịch bản không khai.
import { mayLuc, CanhSong } from '../../dong-co/canh-song.js';
import { V } from '../../hinh/nen.js';
const ngang = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
export function doNhom(film, CS) {
  const loi = [], so = { catTrongCanh: 0, lonNhat: 0 }; let truoc = null, giay = 0;
  for (const p of film.phanCanh) { const c = CS[p.canh], g = p.k0 / film.fps;
    if (truoc && truoc.p.canh === p.canh) { so.catTrongCanh++; const ta = truoc.p.den - .5 / film.fps, tb = p.tu + .5 / film.fps, dt = Math.abs(tb - ta);
      for (const [nv, d] of Object.entries(c.nguoi)) { const a = d.luc(ta), A = [...a.goc], ya = a.yaw, sa = a.an, vatA = ['L', 'R'].map(b => d.vatCam(b, ta)), b = d.luc(tb); if (sa || b.an) continue; const xa = ngang(A, b.goc) * 100; so.lonNhat = Math.max(so.lonNhat, +xa.toFixed(1));
        const khai = (d.T.nhayCho || []).some(q => q.t >= Math.min(ta, tb) - .05 && q.t <= Math.max(ta, tb) + .05); // kịch bản khai dời chỗ lúc cắt
        // nhảy giờ trong cùng cảnh: quãng đường phải đi kịp (3,2 m/s là chạy hết sức)
        if (!khai && xa > 6 + dt * 320) loi.push({ loai: 'nguoiNhayCho', nv, giay: +g.toFixed(2), cm: +xa.toFixed(1) }); const vatB = ['L', 'R'].map(q => d.vatCam(q, tb)); if (dt < .2 && String(vatA) !== String(vatB) && !d.cam.some(q => Math.abs(q.t - tb) < .25)) loi.push({ loai: 'doCamDoiKhiCat', nv, giay: +g.toFixed(2) });
        // đang đi mà cắt: hướng đi trên màn hình không được đảo nếu cả hai cú đều thấy người
        const vt = (t, q) => { const s0 = d.luc(t - .1).goc.slice(), s1 = d.luc(t + .1).goc, m = mayLuc(q.may, t), x0 = CanhSong.chieu([s0[0], 1, s0[2]], m, film.tile), x1 = CanhSong.chieu([s1[0], 1, s1[2]], m, film.tile); return x0[2] > 0 && x1[2] > 0 && Math.abs(x0[0]) < 1 && Math.abs(x0[1]) < 1.2 ? { v: x1[0] - x0[0], di: ngang(s0, s1) } : null; }, u = vt(ta - .1, truoc.p), w = vt(tb + .1, p); if (u && w && u.di > .12 && w.di > .12 && u.v * w.v < 0 && Math.min(Math.abs(u.v), Math.abs(w.v)) > .06 && !p.choPhep?.includes('daoHuong')) { so.daoHuong = (so.daoHuong || 0) + 1; loi.push({ loai: 'daoHuongManHinh', nv, giay: +g.toFixed(2) }); } } }
    truoc = { p }; }
  // một vai chỉ có một hồ sơ: quần áo, tóc không đổi giữa các cảnh trừ khi cảnh khai riêng
  const hs = {}; for (const [ma, c] of Object.entries(CS)) for (const [nv, d] of Object.entries(c.nguoi)) { const k = JSON.stringify([d.hs.ao, d.hs.quan, d.hs.toc, d.hs.vay, d.hs.cao]); if (hs[nv] && hs[nv] !== k) loi.push({ loai: 'doiHinhDang', nv, giay: 0, canh: ma }); hs[nv] = k; }
  return { 19: { so, loi } };
}
