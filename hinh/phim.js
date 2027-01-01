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
    g.add(o.boi = c.boi.dung(S, film.canh[ma].boiTs || {})); for (const [id, d] of Object.entries({ ...c.boi.den, ...(film.canh[ma].denThem || {}) })) o.den[id] = S.taoDen({ ...d, ...(film.canh[ma].denTs?.[id] || {}) }, g);
    for (const [id, v] of Object.entries(c.VAT)) { const k = v.mod.dung(S, v.ts); g.add(k.g); o.vat[id] = k; if (v.mod.den) { const d = v.mod.den(v.ts), h = new THREE.Group(); g.add(h); k.den = S.taoDen(d, h); k.denG = h; if (v.mod.camTay && d.loai === 'chum') k.hat = S.taoDen({ loai: 'chum', p: [0, 0, 0], huong: [0, 0, 1], mau: '#f3d3a4', cuong: 1, tam: 3.2, goc: 82, mem: 1, giam: 2 }, g); } }
    for (const [id, n] of Object.entries(c.nguoi)) o.nguoi[id] = new Nguoi(S, n.hs, id); for (const h of film.canh[ma].hienTuong || []) { const m = HIEN_TUONG[h.ma]; if (!m) throw Error('không có hiện tượng ' + h.ma); const k = m.dung(S, h.ts || {}, { canh: c, film, h, may: o }); if (k.g) g.add(k.g); o.ht.push([h, k]); } S.scene = sc; return o;
  })();
  // ánh đèn pin hắt lại từ chỗ rọi trúng: soi kệ gần thì mặt người cầm đèn cũng sáng lên. Quang thông chùm × độ phản xạ .5, tỏa nửa cầu: cường độ = .5 × I × góc khối / π
  const tia = new THREE.Raycaster(), HATPX = .5;
  const hatLai = (o, k, sg) => { const d = k.den.def, q = k.denG.matrixWorld, a = V(...d.p).applyMatrix4(q), h = V(...d.huong).transformDirection(q), G = [o.boi, ...Object.values(o.vat).filter(x => x !== k).map(x => x.g)]; a.addScaledVector(h, .46); const goc = d.goc * Math.PI / 180, x = V(0, 1, 0).cross(h), y = V(); if (x.lengthSq() < 1e-4) x.set(1, 0, 0); x.normalize(); y.crossVectors(h, x); const thay = m => { if (!m.object.isMesh || m.object.material.transparent) return false; for (let r = m.object; r; r = r.parent) if (!r.visible && r !== o.g) return false; return true; };
    // chín tia trải trong chùm, lấy trung bình: vệt sáng lướt qua mép đồ vật thì ánh hắt đổi dần chứ không nhảy
    const tam = V(), r = V(); let n = 0; for (let i = 0; i < 9; i++) { const u = i ? Math.tan(goc * .62) : 0, f = i * Math.PI / 4; r.copy(h).addScaledVector(x, u * Math.cos(f)).addScaledVector(y, u * Math.sin(f)).normalize(); tia.set(a, r); tia.far = 6; const m = tia.intersectObjects(G, true).find(thay); if (m) { tam.add(m.point).addScaledVector(r, -.12); n++; } } if (!n) return k.hat.dat(0);
    /* chỉ tỏa ngược về phía người cầm đèn: mặt tường không tự chiếu lên chính nó */ k.hat.o.position.copy(tam.divideScalar(n)); k.hat.o.target.position.copy(k.hat.o.position).sub(h); k.hat.dat(sg * n / 9 * d.cuong * 2 * Math.PI * (1 - Math.cos(goc * .8)) * HATPX / Math.PI); };
  async function khung(i, j) {
    const pc = film.phanCanh[i], o = canh(pc.canh), c = o.c, t = pc.tu + ((pc.lap > 1 ? Math.floor(j / pc.lap) * pc.lap : j) + .5) / film.fps; /* pc.lap = 2: máy 12 hình mỗi giây, lặp đôi khung */ for (const k in kho) kho[k].g.visible = k === pc.canh;
    const q = film.canh[pc.canh].khiQuyen || {}; S.khi(q.mauSac || (film.truongPhai === 'nhat' ? 'nhat' : 'my'), q.o); for (const id in o.den) o.den[id].dat(c.mucDen(id, t));
    S.mocGuong = []; for (const [id, n] of Object.entries(c.nguoi)) { o.nguoi[id].dung(n, t, pc.tu); const h = film.canh[pc.canh].nguoi[id].hien; if (h && o.nguoi[id].g) { const q = n.luc(t).goc; datHien(o.nguoi[id].g, hienLuc(h, t), S.mocGuong, [q[0], q[2]]); } }
    for (const [id, k] of Object.entries(o.vat)) { const tt = c.trangThaiVat(id, t), K = c.khungVat(id, t); k.g.position.copy(K.p); k.g.quaternion.copy(K.q); k.cap(tt, t, k.den ? c.mucDen(id, t) : 1); const h = c.VAT[id].hien; if (h) datHien(k.g, hienLuc(h, t), S.mocGuong, [K.p.x, K.p.z]); if (k.den) { k.denG.position.copy(K.p); k.denG.quaternion.copy(K.q); const dl = c.VAT[id].mod.denLech?.(tt, c.VAT[id].ts); if (dl) k.denG.position.add(V(...dl).applyQuaternion(K.q)); const sg = (tt.sang ?? 1) * c.mucDen(id, t); k.den.dat(sg); k.sg = sg; } }
    const coHat = Object.values(o.vat).filter(k => k.hat); if (coHat.length) { /* mọi đồ vật đã vào chỗ của khung này rồi mới bắn tia, nên khung đầu và khung dựng lẻ cũng đúng */ o.g.updateMatrixWorld(true); for (const k of coHat) hatLai(o, k, k.sg ?? 0); }
    for (const [h, k] of o.ht) { const co = t >= h.t0 && t <= h.t1; if (k.g) k.g.visible = co; k.cap?.(co ? (t - h.t0) / (h.t1 - h.t0) : t < h.t0 ? -1 : 2, t, co); }
    const m = mayLuc(pc.may, t); S.cam(m); const hau = { ...pc.may.hau, ...pc.hau }; for (const x in hau) if (Array.isArray(hau[x]) && Array.isArray(hau[x][0])) hau[x] = lucKhoa(hau[x], t); S.ve(t, hau); return S.renderer.domElement;
  }
  // bỏ hẳn một cảnh khỏi bộ nhớ; gọi khung() lại thì cảnh tự dựng lại từ đầu
  const xoa = ma => { const o = kho[ma]; if (!o) return null; delete kho[ma]; const r = (o.c.boi.xoa || donNhom)(o.g); for (const n of Object.values(o.nguoi)) n.xoa?.(); return r; };
  return { S, khung, canh, film, xoa };
}
