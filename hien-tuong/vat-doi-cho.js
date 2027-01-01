// HT05 — ĐỒ VẬT DỊCH CHỖ GIỮA HAI LẦN NHÌN: mỗi mốc là một bước nhảy tức thì. Không bao giờ cho thấy vật đang chuyển động; mốc phải rơi vào lúc máy và nhân vật không nhìn nó.
// ts: { vat: 'ghe1', buoc: [[t, dx, dz, dYaw độ, dy]] } độ dời so với chỗ gốc
import { THREE, V } from '../hinh/nen.js';
export const luc = (t, ts = {}) => { let r = [0, 0, 0, 0]; for (const b of ts.buoc || []) if (t >= b[0]) r = [b[1] || 0, b[2] || 0, b[3] || 0, b[4] || 0]; return r; };
export default {
  ma: 'HT05', ten: 'Đồ vật dịch chỗ giữa hai lần nhìn', phamVi: 'dao-cu', doVao: ['buoc'], luc,
  dung(S, ts, cx) { const q = new THREE.Quaternion(), Y = V(0, 1, 0); return { cap(u, t) { const k = cx.may.vat[ts.vat]; if (!k) throw Error('HT05: không có đạo cụ ' + ts.vat); const [x, z, a, y] = luc(t, ts); k.g.position.add(V(x, y, z)); k.g.quaternion.premultiply(q.setFromAxisAngle(Y, a * Math.PI / 180)); if (k.denG) { k.denG.position.copy(k.g.position); k.denG.quaternion.copy(k.g.quaternion); } return { x, z, a }; } }; },
};
