// KHO KỸ THUẬT: gom các file nhóm trong thư mục này, kiểm tham số, áp danh sách film.kyThuat theo thứ tự. Chạy trong Node.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { TroLy, laThucThe } from './tro-ly.js'; export { apNhip, lapNhip, doiGio } from './nhip.js';
const DAY = path.dirname(fileURLToPath(import.meta.url)), BO = new Set(['tro-ly.js', 'kho.js', 'do.js', 'chung.js', 'chung-2.js', 'nhip.js']);
export const KY_THUAT = {}, NHOM = {};
for (const f of fs.readdirSync(DAY).filter(f => f.endsWith('.js') && !BO.has(f)).sort()) { const M = (await import(pathToFileURL(path.join(DAY, f)).href)).default; if (!Array.isArray(M)) throw Error(`ky-thuat/${f}: phải export default một mảng kỹ thuật`); for (const k of M) { if (KY_THUAT[k.id]) throw Error(`trùng mã kỹ thuật ${k.id} trong ${f}`); KY_THUAT[k.id] = k; (NHOM[k.nhom] ||= []).push(k.id); } }

const SO = new Set(['giay', 'so', 'nguyen', 'goc', 'met', 'dB', 'tile']);
const TEN = new Set(['nguoi', 'thucThe', 'nguoiBatKy', 'vat', 'cua', 'den', 'diem', 'chu', 'chon', 'bat', 'mang', 'canh']);
// giá trị mặc định lấy theo phim khi bảng tham số ghi null
const tuPhim = (d, cx, film, tv, kt, ts) => { const N = Object.keys(cx.C.nguoi || {}); switch (d.kieu) { case 'nguoi': return N.find(n => !laThucThe(film, n, tv)); case 'thucThe': return N.find(n => laThucThe(film, n, tv)); case 'nguoiBatKy': return N[0]; case 'nguoi2': return N.filter(n => !laThucThe(film, n, tv))[1]; case 'cua': return cx.cacVat('cua')[0]; case 'vat': return cx.cacVat()[0]; case 'den': return cx.cacDen()[0]; case 'canh': return cx.maCanh; case 'phanCanh': { const t = [ts.t, ts.t0, kt.thamSo.t?.macDinh, kt.thamSo.t0?.macDinh].find(Number.isFinite) ?? 0, P = film.phanCanh.filter(p => p.canh === cx.maCanh); return (P.find(p => t >= p.tu && t < p.den) || P[0])?.id; } default: return undefined; } };
export function kiemThamSo(kt, ts, cx) {
  const r = {}, E = [], { film, tv } = cx; for (const k in ts) if (!kt.thamSo[k] && k !== 'canh') E.push(`không có tham số "${k}" (có: ${Object.keys(kt.thamSo).join(', ')})`);
  for (const [k, d] of Object.entries(kt.thamSo)) {
    let v = ts[k] ?? d.macDinh ?? (d.tuThucThe ? (n => n && `${n}.${d.tuThucThe}`)(tuPhim({ kieu: 'thucThe' }, cx, film, tv, kt, ts)) : null) ?? (d.tuyChon ? null : tuPhim(d, cx, film, tv, kt, ts)); if (v == null) { if (!d.tuyChon) E.push(`thiếu "${k}"${d.moTa ? ` (${d.moTa})` : ''}: cảnh ${cx.maCanh} không có sẵn để tự chọn`); continue; }
    if (SO.has(d.kieu)) { if (typeof v === 'string' && v.trim() !== '' && Number.isFinite(+v)) v = +v; if (typeof v !== 'number' || !Number.isFinite(v)) { E.push(`"${k}" phải là số, nhận "${v}"`); continue; } if (d.kieu === 'nguyen' && !Number.isInteger(v)) E.push(`"${k}" phải là số nguyên, nhận ${v}`); if (d.min != null && v < d.min) E.push(`"${k}" = ${v}, nhỏ nhất là ${d.min}`); if (d.max != null && v > d.max) E.push(`"${k}" = ${v}, lớn nhất là ${d.max}`); if (d.kieu === 'giay' && /^t\d?$|^t[A-Z]/.test(k) && v > cx.C.dai) E.push(`"${k}" = ${v} s nằm ngoài cảnh ${cx.maCanh} (dài ${cx.C.dai} s)`); }
    else if (d.kieu === 'chon') { if (!d.chon.includes(v)) E.push(`"${k}" phải là một trong: ${d.chon.join(', ')}; nhận "${v}"`); }
    else if (d.kieu === 'bat') v = v === true || v === 1 || v === '1' || v === 'co' || v === 'true';
    else if (d.kieu === 'nguoi' || d.kieu === 'thucThe' || d.kieu === 'nguoiBatKy') { if (!cx.C.nguoi?.[v]) E.push(`"${k}": cảnh ${cx.maCanh} không có ${v}`); else if (d.kieu === 'thucThe' && !laThucThe(film, v, tv)) E.push(`"${k}": ${v} là người, cần một thực thể`); else if (d.kieu === 'nguoi' && laThucThe(film, v, tv)) E.push(`"${k}": ${v} là thực thể, cần một người`); }
    else if (d.kieu === 'nguoi2') { if (!cx.C.nguoi?.[v] || laThucThe(film, v, tv)) E.push(`"${k}": cần một người thứ hai trong cảnh, nhận ${v}`); }
    else if (d.kieu === 'phanCanh') { if (!film.phanCanh.some(p => p.id === v)) E.push(`"${k}": không có phân cảnh ${v} (có: ${film.phanCanh.map(p => p.id).join(', ')})`); }
    else if (d.kieu === 'vat' || d.kieu === 'cua') { const V = cx.song().VAT[v]; if (!V) E.push(`"${k}": cảnh ${cx.maCanh} không có đạo cụ ${v}`); else if (d.kieu === 'cua' && V.mod.loai !== 'cua') E.push(`"${k}": ${v} không phải cửa`); }
    else if (d.kieu === 'den') { if (!cx.thucDen(v)) E.push(`"${k}": cảnh ${cx.maCanh} không có đèn ${v}`); }
    else if (d.kieu === 'diem') { if (typeof v === 'string' && v.includes(',')) v = v.split(',').map(Number); if (Array.isArray(v) ? v.length !== 3 || !v.every(Number.isFinite) : !cx.song().tra(v, 0)) E.push(`"${k}": không tra được điểm ${v}`); }
    else if (!TEN.has(d.kieu)) E.push(`"${k}": kiểu tham số lạ ${d.kieu}`);
    r[k] = v;
  }
  r.canh = cx.maCanh;
  if (E.length) throw Error(`kỹ thuật ${kt.id} (${kt.ten}): ${E.join('; ')}`); return r;
}
// nhạc theo cảnh do bộ biên dịch đặt: từ đây coi như nhạc giờ phim, để kỹ thuật sửa được mà không bị dựng lại
const bocNhac = f => { let co = 0; for (const c of Object.values(f.canh)) if (c._nhac) { delete c._nhac; co = 1; } if (co) for (const n of f.nhac || []) delete n.tuCanh; };
const khoaDaAp = m => JSON.stringify([m.id, m.canh || null, m.ts || {}]);
// áp một kỹ thuật lên bản sao của film; trả { film, ts } với ts đã đủ mặc định
export function apMot(film, tv, m) { const kt = KY_THUAT[m.id]; if (!kt) throw Error(`không có kỹ thuật ${m.id}`); const f = structuredClone(film), cx = new TroLy(f, tv, { canh: m.canh || m.ts?.canh, id: m.id }), { canh, ...r } = m.ts || {}, ts = kiemThamSo(kt, r, cx); bocNhac(f); kt.ap(cx, ts); cx.chotChan(film); f.phanCanh.length && cx.phanCanh.capNhat(); return { film: f, ts, canh: cx.maCanh }; }
// áp film.kyThuat theo thứ tự, sửa thẳng vào film (bộ biên dịch giữ tham chiếu này). Mục đã áp được ghi vào film.kyThuatDaAp nên gọi lại không áp chồng
const maSai = L => L.filter(m => !KY_THUAT[m.id]).map(m => `không có kỹ thuật ${m.id}${m.canh ? ` (cảnh ${m.canh})` : ''}`);
export function apKyThuat(film, tv) { const sai = maSai(film.kyThuat || []); if (sai.length) throw Error(`${sai.join('; ')}; thư viện có ${Object.keys(KY_THUAT).length} mã, xem du-lieu/ky-thuat-de-bai.json`); let f = structuredClone(film); const da = new Set(f.kyThuatDaAp || []); for (const m of film.kyThuat || []) { const h = khoaDaAp(m); if (da.has(h)) continue; f = apMot(f, tv, m).film; da.add(h); } f.kyThuatDaAp = [...da]; for (const k in film) delete film[k]; return Object.assign(film, f); }
// '@kythuat KT001 t=4.2 nv=LAN' → { id, canh?, ts }
export function docLenh(s) { const w = String(s).trim().match(/"[^"]*"|\S+/g) || []; if (w[0] !== '@kythuat') throw Error(`lệnh kỹ thuật phải bắt đầu bằng @kythuat: "${s}"`); const id = w[1]; if (!/^KT\d{3}$/.test(id || '')) throw Error(`mã kỹ thuật phải có dạng KT001, nhận "${id || ''}"`); if (!KY_THUAT[id]) throw Error(`không có kỹ thuật ${id}`); const ts = {}; for (const x of s.trim().slice(s.trim().indexOf(id) + id.length).match(/[^\s=]+="[^"]*"|\S+/g) || []) { const i = x.indexOf('='); if (i < 1) throw Error(`${id}: "${x}" phải có dạng tên=giá trị`); let v = x.slice(i + 1).replace(/^"|"$/g, ''); ts[x.slice(0, i)] = v !== '' && Number.isFinite(+v) ? +v : v.includes(',') && v.split(',').every(q => q !== '' && Number.isFinite(+q)) ? v.split(',').map(Number) : v; } const { canh, ...r } = ts; return { id, ...(canh ? { canh } : {}), ts: r }; }
