#!/usr/bin/env node
// TAY ÁP LÊN ĐẦU (nhóm 08, 14): bịt miệng, bịt tai, ôm đầu, nín thở, DT023, @chemieng. node qa/v7/ap-mat.mjs <phim.json> [--loi ho|lun|ngon]
// Đo trên trường khoảng cách đã tạc ra mặt và tay (hinh/nguoi/ap-mat.js), không đo khớp: khớp đúng chỗ mà lòng tay vẫn có thể hở cả tấc.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { V } from '../../hinh/nen.js'; import { CanhSong } from '../../dong-co/canh-song.js'; import { dsApTay } from '../../dong-co/lop/san/tiep-xuc.js'; import { doAp } from '../../hinh/nguoi/ap-mat.js'; import { taiThuVien } from '../do.mjs';
export const NGUONG = { ho: 1, lun: .5, moi: 1, ngon: 1.5 };   // cm: khe lòng tay, lún vào đầu, môi tới tay, bốn ngón hở khỏi da (ngón xa nhất nhì được miễn vì có thể chìa qua cằm)
const coTay = dx => dx.hs.coTay ?? (dx.X.nu ? .95 : 1.05);
export function doApTay(dx, t, loi = null) {
  const r = [], giu = dsApTay(dx).filter(q => t > q.t0 + (q.vao ?? .32) && t < q.t1); if (!giu.length) return r; const s = dx.luc(t), J = s.J; if (s.an || s.san > 0) return r;
  for (const q of giu) for (const b of q.ben === 'LR' ? ['L', 'R'] : [q.ben]) { if (s.X.nam[b] || s.bam?.[b]) continue; const ra = V(0, 0, 1).applyQuaternion(J.Qd); if (q.cho !== 'mieng') ra.set(b === 'L' ? 1 : -1, q.cho === 'dau' ? 1 : 0, 0).normalize().applyQuaternion(J.Qd); if (loi === 'ho') J['co_tay' + b].addScaledVector(ra, .03); if (loi === 'lun') J['co_tay' + b].addScaledVector(ra, -.02);
    const m = doAp(J, dx.hs, dx.X.k, b, coTay(dx)); r.push({ cho: q.cho, ben: b, ho: m.long * 100, lun: m.lun * 100, moi: q.cho === 'mieng' ? m.moi * 100 : null, ngon: loi === 'ngon' ? 4 : [...m.ngon.slice(0, 4)].sort((x, y) => x - y)[2] * 100, dang: s.P['k' + b] }); } return r;
}
export function doNhom(film, CS = {}, { loi = null, tv } = {}) {
  const so = {}, L = []; tv ||= taiThuVien(); for (const p of film.phanCanh) { const c = CS[p.canh] ||= new CanhSong(film, p.canh, tv); for (const [nv, dx] of Object.entries(c.nguoi)) { if (dx.ma_) continue; for (let j = 0; j < p.n; j++) { const t = p.tu + (j + .5) / film.fps, khung = p.k0 + j; for (const m of doApTay(dx, t, loi)) { so.khungAp = (so.khungAp || 0) + 1; for (const k of ['ho', 'lun', 'moi', 'ngon']) { if (m[k] == null) continue; if (!(so['ap_' + k] >= m[k])) so['ap_' + k] = +m[k].toFixed(2); if (m[k] > NGUONG[k]) L.push({ loai: 'ap-' + k, giay: +(khung / film.fps).toFixed(3), khung, nv, cm: +m[k].toFixed(2), cho: m.cho + m.ben }); } if (m.dang !== 'omMat') L.push({ loai: 'ap-dang', giay: +(khung / film.fps).toFixed(3), khung, nv, cho: m.dang }); } } } }
  return so.khungAp ? { '08': { so, loi: L }, 14: { so, loi: L.map(l => ({ ...l })) } } : {};
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) { const A = process.argv.slice(2), i = A.indexOf('--loi'), loi = i < 0 ? null : A.splice(i, 2)[1], r = doNhom(JSON.parse(fs.readFileSync(A[0], 'utf8')), {}, { loi })['08']; console.log(JSON.stringify(r?.so || 'phim không có động tác áp tay')); for (const l of (r?.loi || []).slice(0, 20)) console.log('  LỖI', JSON.stringify(l)); process.exit(r?.loi.length ? 1 : 0); }
