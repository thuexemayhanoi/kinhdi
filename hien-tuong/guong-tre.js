// HT04 — ẢNH TRONG GƯƠNG TRỄ NHỊP: người trong gương làm lại động tác của người thật chậm `tre` giây. Lệch ít thì chỉ thấy gờn gợn, lệch nhiều thì hai người khác nhau.
// ts: { nv: 'LAN', tre: 0.5 | [[t, giây]] }. Áp cho mọi gương trong cảnh (VD90).
import { Nguoi } from '../hinh/nguoi/nguoi.js';
import { lucKhoa } from '../do-vat/tien-ich.js';
export const treLuc = (ts, t) => Math.max(0, Array.isArray(ts.tre) ? lucKhoa(ts.tre, t) ?? 0 : ts.tre ?? .5);
export const dxTre = (n, ts) => { const d = Object.create(n); d.luc = t => { const s = n.luc(Math.max(0, t - treLuc(ts, t))); s.t = t; return s; }; return d; };
export default {
  ma: 'HT04', ten: 'Phản chiếu trong gương trễ nhịp', phamVi: 'guong', doVao: ['tre'], treLuc,
  dung(S, ts, cx) { const n = cx.canh.nguoi[ts.nv]; if (!n) throw Error('HT04: không có người ' + ts.nv); const p = new Nguoi(S, n.hs, ts.nv), d = dxTre(n, ts), that = () => cx.may.nguoi[ts.nv].g; return { cap(u, t, co) { p.g.visible = false; if (!co) return; p.dung(d, t, cx.h.t0); const hien = p.g.visible; p.g.visible = false; S.mocGuong.push(vao => { const g = that(); if (vao) { g.userData.hienCu = g.visible; g.visible = false; p.g.visible = hien; } else { g.visible = g.userData.hienCu; p.g.visible = false; } }); return { tre: treLuc(ts, t) }; } }; },
};
