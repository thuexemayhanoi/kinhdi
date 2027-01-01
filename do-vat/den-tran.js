// ĐÈN TRẦN: `kieu` 'chup' = chụp thủy tinh ốp trần hành lang; 'day' = bóng trần có dây kéo (tầng hầm). Gốc ở mặt trần.
import { THREE } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { kimLoai, son, luoi, tru } from '../hinh/vat-lieu.js';
import { tien, ong } from './phu-my.js';
const mac = { kieu: 'chup', cuong: 15, tam: 7.5, goc: 74, mem: .85, mau: '#ffd3a0', dai: .34 };
export default {
  ma: 'VD28', ten: 'Đèn trần (chụp thủy tinh hoặc bóng dây kéo)', loai: 'den', kich: [.32, .16, .32],
  // lac: góc đung đưa (độ) của bóng treo; đèn treo dao động như con lắc đơn dài `dai`
  dong: (track = {}) => t => ({ sang: lucKhoa(track.sang, t) ?? 1, lac: lucKhoa(track.lac, t) ?? 0 }),
  diem(ten, tt, ts) { const o = { ...mac, ...ts }; return { p: ten === 'day' ? [.05, -o.dai - .52, 0] : [0, o.kieu === 'day' ? -o.dai - .07 : -.1, 0], truc: [0, 1, 0], phap: [0, 0, 1] }; },
  // bóng treo lắc thì nguồn sáng đi theo bóng
  denLech(tt, ts) { const o = { ...mac, ...ts }; if (o.kieu !== 'day' || !tt.lac) return null; const L = o.dai + .05, a = tt.lac * Math.PI / 180; return [Math.sin(a) * L, L - Math.cos(a) * L, 0]; },
  den: ts => { const o = { ...mac, ...ts }; return { loai: 'vom', p: [0, o.kieu === 'day' ? -o.dai - .05 : -.10, 0], huong: [o.nghX || 0, -1, o.nghZ || 0], mau: o.mau, cuong: o.cuong, tam: o.tam, goc: o.goc, mem: o.mem, bong: o.bong ?? 1, boBong: o.boBong ?? 2048, mep: 2.5, lechBong: -.0022, lechPhap: .035 }; },
  dung(S, ts) {
    const o = { ...mac, ...ts }, g = new THREE.Group(), q = new THREE.Group(), dong = kimLoai('#7d6a45', { nham: .45 }), kinh = new THREE.MeshBasicMaterial({ color: '#ffe2b8', toneMapped: false }), goc = kinh.color.clone(); g.add(q);
    if (o.kieu === 'chup') { tru(g, .135, .145, .022, dong, [0, -.011, 0], null, 0, 36); tien(g, [[.0, -.125], [.045, -.121], [.088, -.104], [.117, -.075], [.128, -.045], [.126, -.022]], kinh, null, { n: 36, bong: 0 }); tien(g, [[0, -.145], [.008, -.14], [.006, -.13], [.012, -.124], [0, -.122]], dong, null, { n: 12, bong: 0 }); }
    else { tru(g, .045, .05, .02, son('#d8d2c4', { seed: 4 }), [0, -.01, 0], null, 0); ong(q, [[0, 0, 0], [0, -o.dai * .5, 0], [0, -o.dai, 0]], .0035, son('#2b2722'), { bong: 0, n: 4, canh: 6 }); tru(q, .019, .021, .05, son('#3a3128', { nham: .4 }), [0, -o.dai, 0], null, 0); luoi(q, new THREE.SphereGeometry(.033, 18, 14).scale(1, 1.15, 1), kinh, [0, -o.dai - .062, 0], null, 0); ong(q, [[.02, -o.dai, 0], [.05, -o.dai - .03, 0], [.05, -o.dai - .5, 0]], .0022, kimLoai('#a89a78'), { bong: 0, n: 10, canh: 4 }); luoi(q, new THREE.SphereGeometry(.007, 8, 6), kimLoai('#a89a78'), [.05, -o.dai - .51, 0], null, 0); }
    return { g, cap(tt, t, muc = 1) { const k = tt.sang * muc; kinh.color.copy(goc).multiplyScalar(.06 + (o.kieu === 'chup' ? 1.5 : 4) * k); q.rotation.z = tt.lac * Math.PI / 180; } };
  },
};
