// MÀN GIẤY TRƯỢT: khung gỗ mảnh, giấy thấu sáng. Đèn phía sau in bóng thật của mọi thứ đứng giữa lên mặt giấy. Gốc ở chân cạnh trái, trải theo +x, mặt trước +z; `mo` = mét đã trượt sang +x.
import { THREE, cl } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { go, hop } from '../hinh/vat-lieu.js';
const mac = { rong: .98, cao: 2.02, cot: 4, hang: 6, thau: .9 };
// giấy thấu sáng: mặt này nhận cả ánh sáng chiếu từ phía sau. Giấy không tự đổ bóng, nếu không nó che chính nó
export function thauSang(m, k = .9) { m.side = THREE.DoubleSide; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );', `float dNL = dot( geometryNormal, directLight.direction ); float dotNL = dNL > 0. ? dNL : ${k.toFixed(2)} * -dNL;`)); }; m.customProgramCacheKey = () => 'thau' + k; return m; }
export default {
  ma: 'VD92', ten: 'Màn giấy trượt', loai: 'vach', kich: [.98, 2.02, .03], dong: (track = {}) => t => ({ mo: cl(lucKhoa(track.mo, t) ?? 0, 0, 1.2) }),
  diem: (ten, tt, ts) => { const o = { ...mac, ...ts }; return ten === 'khe' ? { p: [tt.mo / 2, 1.2, 0] } : { p: [tt.mo + .06, .95, .02], truc: [0, 1, 0], phap: [0, 0, 1], o }; },
  can: (ts, tt) => { const o = { ...mac, ...ts }; return [{ a: [tt.mo, 0], b: [tt.mo + o.rong, 0], day: .03, y: [0, o.cao] }]; },
  dung(S, ts) { const o = { ...mac, ...ts }, g = new THREE.Group(), c = new THREE.Group(), m = go(ts.mau || '#3c2b20', { seed: 31 }), W = o.rong, H = o.cao; g.add(c); const giay = new THREE.Mesh(new THREE.PlaneGeometry(W - .05, H - .06), thauSang(new THREE.MeshStandardMaterial({ color: '#e6dcc3', roughness: .95 }), o.thau)); giay.position.set(W / 2, H / 2, .002); giay.receiveShadow = true; c.add(giay);
    for (const x of [.0175, W - .0175]) hop(c, [.035, H, .03], m, [x, H / 2, .004]); for (const y of [.03, H - .0175]) hop(c, [W, y < .1 ? .06 : .035, .03], m, [W / 2, y, .004]); for (let i = 1; i < o.cot; i++) hop(c, [.010, H, .012], m, [W * i / o.cot, H / 2, .010], null, 0); for (let i = 1; i < o.hang; i++) hop(c, [W, .010, .012], m, [W / 2, H * i / o.hang, .010], null, 0); return { g, cap(tt) { c.position.x = tt.mo; } }; },
};
