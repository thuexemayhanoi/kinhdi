// PHIM: trong trang trình duyệt, nhận phim.json, dựng đúng khung của phân cảnh. Mỗi khung chỉ phụ thuộc phim.json nên quay song song được.
import { taoSanKhau } from './san-khau.js';
import { THREE, V } from './nen.js';
import { Nguoi } from './nguoi/nguoi.js';
import { CanhSong, mayLuc } from '../dong-co/canh-song.js';
import { hienLuc, datHien } from './hien.js';
import { lucKhoa } from '../do-vat/tien-ich.js';
import { HIEN_TUONG } from '../hien-tuong/kho.js';
import { donNhom } from '../canh/BC01-phu.js';
import { docTep } from '../thu-vien/doc.js';
const lay = async f => (await fetch(f)).text();
export async function taoPhim(film, { W = 854, H = 480, ms = 4, bong = 1024 } = {}) {
  const S = taoSanKhau({ W, H, ms, bong }), tv = { DT: docTep(await lay('/thu-vien/dong-tac.txt')), nguoi: JSON.parse(await lay('/du-lieu/nguoi.json')) }, kho = {}; await document.fonts?.ready;
  const canh = ma => kho[ma] ||= (() => {
    const c = new CanhSong(film, ma, tv); if (c.loi.length) throw Error(c.loi.join('\n')); const g = new THREE.Group(); S.scene.add(g); const sc = S.scene; const o = { c, g, den: {}, vat: {}, nguoi: {}, ht: [] }; S.scene = g; S.canh = c;
    g.add(c.boi.dung(S, film.canh[ma].boiTs || {})); for (const [id, d] of Object.entries({ ...c.boi.den, ...(film.canh[ma].denThem || {}) })) o.den[id] = S.taoDen({ ...d, ...(film.canh[ma].denTs?.[id] || {}) }, g);
    for (const [id, v] of Object.entries(c.VAT)) { const k = v.mod.dung(S, v.ts); g.add(k.g); o.vat[id] = k; if (v.mod.den) { const d = v.mod.den(v.ts), h = new THREE.Group(); g.add(h); k.den = S.taoDen(d, h); k.denG = h; } }
    for (const [id, n] of Object.entries(c.nguoi)) o.nguoi[id] = new Nguoi(S, n.hs, id); for (const h of film.canh[ma].hienTuong || []) { const m = HIEN_TUONG[h.ma]; if (!m) throw Error('không có hiện tượng ' + h.ma); const k = m.dung(S, h.ts || {}, { canh: c, film, h, may: o }); if (k.g) g.add(k.g); o.ht.push([h, k]); } S.scene = sc; return o;
  })();
  async function khung(i, j) {
    const pc = film.phanCanh[i], o = canh(pc.canh), c = o.c, t = pc.tu + ((pc.lap > 1 ? Math.floor(j / pc.lap) * pc.lap : j) + .5) / film.fps; /* pc.lap = 2: máy 12 hình mỗi giây, lặp đôi khung */ for (const k in kho) kho[k].g.visible = k === pc.canh;
    const q = film.canh[pc.canh].khiQuyen || {}; S.khi(q.mauSac || (film.truongPhai === 'nhat' ? 'nhat' : 'my'), q.o); for (const id in o.den) o.den[id].dat(c.mucDen(id, t));
    S.mocGuong = []; for (const [id, n] of Object.entries(c.nguoi)) { o.nguoi[id].dung(n, t, pc.tu); const h = film.canh[pc.canh].nguoi[id].hien; if (h && o.nguoi[id].g) { const q = n.luc(t).goc; datHien(o.nguoi[id].g, hienLuc(h, t), S.mocGuong, [q[0], q[2]]); } }
    for (const [id, k] of Object.entries(o.vat)) { const tt = c.trangThaiVat(id, t), K = c.khungVat(id, t); k.g.position.copy(K.p); k.g.quaternion.copy(K.q); k.cap(tt, t, k.den ? c.mucDen(id, t) : 1); const h = c.VAT[id].hien; if (h) datHien(k.g, hienLuc(h, t), S.mocGuong, [K.p.x, K.p.z]); if (k.den) { k.denG.position.copy(K.p); k.denG.quaternion.copy(K.q); const dl = c.VAT[id].mod.denLech?.(tt, c.VAT[id].ts); if (dl) k.denG.position.add(V(...dl).applyQuaternion(K.q)); k.den.dat((tt.sang ?? 1) * c.mucDen(id, t)); } }
    for (const [h, k] of o.ht) { const co = t >= h.t0 && t <= h.t1; if (k.g) k.g.visible = co; k.cap?.(co ? (t - h.t0) / (h.t1 - h.t0) : t < h.t0 ? -1 : 2, t, co); }
    const m = mayLuc(pc.may, t); S.cam(m); const hau = { ...pc.may.hau, ...pc.hau }; for (const x in hau) if (Array.isArray(hau[x]) && Array.isArray(hau[x][0])) hau[x] = lucKhoa(hau[x], t); S.ve(t, hau); return S.renderer.domElement;
  }
  // bỏ hẳn một cảnh khỏi bộ nhớ; gọi khung() lại thì cảnh tự dựng lại từ đầu
  const xoa = ma => { const o = kho[ma]; if (!o) return null; delete kho[ma]; const r = (o.c.boi.xoa || donNhom)(o.g); for (const n of Object.values(o.nguoi)) n.xoa?.(); return r; };
  return { S, khung, canh, film, xoa };
}
