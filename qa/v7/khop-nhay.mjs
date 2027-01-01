// CỔNG ĐỌC qa/chuyen-dong.mjs: khớp nhảy trong khung con 1/240 s, khớp quá tầm, trượt chân, hai chân hổng, tay tuột điểm nắm, dựng ngược thứ tự.
// Ngưỡng nằm bên đó, ở đây chỉ chuyển kết quả, không lọc khung nào. Mọi lỗi vào nhóm 01 và 18; phim có ngã, bò, dậy thì vào cả 06.
import { doChuyenDong } from '../chuyen-dong.mjs'; import { taiThuVien } from '../do.mjs';
export function doNhom(film, CS = {}, { loi = null, tv } = {}) {
  const k = doChuyenDong(film, { loi, tv: tv || Object.values(CS)[0]?.tv || taiThuVien() }), san = Object.values(film.canh).some(c => Object.values(c.nguoi || {}).some(n => n.san?.length)), L = k.viPham.map(v => ({ loai: v.loai, giay: v.giay, khung: v.khung, nv: v.nv, ...(v.cm != null ? { cm: v.cm } : {}), ...(v.chiTiet ? { chiTiet: v.chiTiet } : {}) })); if (!(k.lechThuTu < 1e-4)) L.push({ loai: 'lechThuTu', giay: 0, khung: 0, cm: k.lechThuTu });
  const ra = {}; for (const g of san ? ['01', '06', '18'] : ['01', '18']) ra[g] = { so: { khopNhay: k.lonNhat.nhay?.cm ?? 0, khungNhay: k.soKhungNhay }, loi: L.map(l => ({ ...l })) }; return ra;
}
