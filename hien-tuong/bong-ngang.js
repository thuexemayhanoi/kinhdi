// HT07 — BÓNG ĐEN ĐI NGANG HẬU CẢNH: một dáng người đặc đen đi qua sau lưng nhân vật, không quay đầu, không ai trong cảnh để ý. Đủ nhanh để khán giả hỏi lại mình.
// ts: { tu: [x,z], den: [x,z], qua, cao: 1.78, kieu: 'ma'|'thuong'|'cham', mo: 1 độ đặc, nguoi: mã hồ sơ }. Thời gian đi = [t0, t1] của hiện tượng.
import { THREE, cl, ss } from '../hinh/nen.js';
import { DienXuat } from '../dong-co/dien-xuat.js';
import { Nguoi } from '../hinh/nguoi/nguoi.js';
export const trackDi = (ts, t0, t1) => ({ dat: [...ts.tu, Math.atan2(ts.den[0] - ts.tu[0], ts.den[1] - ts.tu[1]) * 180 / Math.PI], di: [{ t0: 0, t1: t1 - t0, den: ts.den, ...(ts.qua ? { qua: ts.qua } : {}), kieu: ts.kieu || 'cham' }], dang: [{ t: 0, ma: 'DT090' }] });
export default {
  ma: 'HT07', ten: 'Bóng đen đi ngang hậu cảnh', phamVi: 'hau-canh', doVao: [], trackDi,
  dung(S, ts, cx) {
    const { t0, t1 } = cx.h, hs = { ...(cx.canh.tv.nguoi[ts.nguoi || 'NG01'] || {}), cao: ts.cao || 1.78 }, d = new DienXuat(trackDi(ts, t0, t1), hs, () => null, { ma: cx.h.id || 'HT07', seed: cx.film.seed, dai: t1 - t0, DT: cx.canh.tv.DT }), p = new Nguoi(S, hs, 'HT07'), m = new THREE.MeshStandardMaterial({ color: '#06070a', roughness: 1, transparent: true, opacity: ts.mo ?? 1, side: THREE.DoubleSide }); let da = 0;
    return { cap(u, t, co) { p.g.visible = false; if (!co) return; const x = t - t0; p.dung(d, x, 0); if (!da) { p.g.traverse(q => { if (q.isMesh) q.material = m; }); da = 1; } else p.g.traverse(q => { if (q.isMesh && q.material !== m) q.material = m; }); m.opacity = (ts.mo ?? 1) * ss(0, .35, x) * (1 - ss(t1 - t0 - .35, t1 - t0, x)); p.g.visible = m.opacity > .01; } };
  },
};
