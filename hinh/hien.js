// HIỆN DIỆN: tách một người hoặc đạo cụ thành ba phần tắt bật riêng: thân (máy thấy), bóng đổ, ảnh trong gương. Đọc từ `hien` của người/đạo cụ trong phim.json:
//   hien: { than: [[t, 0|1]], bong: [[t, 0..1]], guong: [[t, 0|1]], bongLech: [[t, [dx, dz]]], bongDen: [[t, [dx, dz]]], bongTo: [[t, k]] }
// bongLech: dời bóng trên sàn (m). bongDen: dời "ngọn đèn tưởng tượng" mà cái bóng này nghe theo, nên bóng đổ sai hướng đèn thật. bongTo: phóng theo chiều cao quanh gót chân.
// Bóng vẫn là bóng thật của đèn thật: đổ đúng lên mọi mặt, không phải vết dán. Không khai `hien` thì mọi thứ như cũ.
import { THREE } from './nen.js';
import { lucKhoa } from '../do-vat/tien-ich.js';
export const hienLuc = (h, t) => ({ than: lucKhoa(h?.than, t) ?? 1, bong: lucKhoa(h?.bong, t) ?? 1, guong: lucKhoa(h?.guong, t) ?? 1, lech: lucKhoa(h?.bongLech, t) ?? [0, 0], den: lucKhoa(h?.bongDen, t) ?? [0, 0], to: lucKhoa(h?.bongTo, t) ?? 1 });
// bóng của điểm P (thế giới) sau khi bị bẻ, dưới đèn L: điểm thay thế mà bóng thật của nó rơi đúng chỗ muốn. Shader bên dưới làm đúng phép này
export const beBong = (P, L, h, chan = [0, 0]) => { const y = P[1] * h.to, k = y / L[1]; return [chan[0] + (P[0] - chan[0]) * h.to + h.lech[0] * (1 - k) - h.den[0] * k, y, chan[1] + (P[2] - chan[1]) * h.to + h.lech[1] * (1 - k) - h.den[1] * k]; };
let VO = null; const voHinh = () => VO ||= new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
function vatLieuBong() {
  const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }), u = m.userData.u = { uDam: { value: 1 }, uLech: { value: new THREE.Vector2() }, uDen: { value: new THREE.Vector2() }, uTo: { value: 1 }, uChan: { value: new THREE.Vector2() } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 uLech, uDen, uChan; uniform float uTo; varying vec3 vTG;').replace('#include <project_vertex>', `vec4 tg = vec4(transformed, 1.);
#ifdef USE_INSTANCING
 tg = instanceMatrix * tg;
#endif
 tg = modelMatrix * tg; vTG = tg.xyz; vec3 L = inverse(viewMatrix)[3].xyz; tg.xz = uChan + (tg.xz - uChan) * uTo; tg.y *= uTo; float kk = projectionMatrix[2][3] < -.5 ? clamp(tg.y / max(L.y, .01), 0., .98) : 0.; tg.xz += uLech * (1. - kk) - uDen * kk; vec4 mvPosition = viewMatrix * tg; gl_Position = projectionMatrix * mvPosition;`);
    // bóng nhạt: thủng lỗ đều theo điểm bóng, bộ lọc mềm của bóng trộn lại thành xám
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDam; varying vec3 vTG;').replace('void main() {', 'void main() { if (uDam < .995) { float q = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); if (q >= uDam) discard; }'); }; m.customProgramCacheKey = () => 'hien-bong'; return m;
}
const kho = new WeakMap();
// áp trạng thái h lên nhóm g; `moc` là danh sách móc gọi quanh mỗi lần dựng ảnh gương; chan = [x, z] gót chân hay chân đồ vật
export function datHien(g, h, moc, chan = [0, 0]) {
  let k = kho.get(g); const thuong = h.than >= .5 && h.bong >= .995 && h.guong >= .5 && !h.lech[0] && !h.lech[1] && !h.den[0] && !h.den[1] && h.to === 1; if (!k && thuong) return; if (!k) kho.set(g, k = { vl: new Map(), b: vatLieuBong(), bong: new Map() });
  const L = []; g.traverse(m => { if (m.isMesh || m.isPoints || m.isLine || m.isSprite) { if (m.material !== voHinh()) k.vl.set(m, m.material); if (!k.bong.has(m)) k.bong.set(m, m.castShadow); L.push(m); } });
  const u = k.b.userData.u; u.uDam.value = h.bong; u.uLech.value.set(...h.lech); u.uDen.value.set(...h.den); u.uTo.value = h.to; u.uChan.value.set(...chan); const be = h.bong < .995 || h.lech[0] || h.lech[1] || h.den[0] || h.den[1] || h.to !== 1;
  const mau = co => { for (const m of L) { m.material = co ? k.vl.get(m) : voHinh(); } }; for (const m of L) { m.castShadow = k.bong.get(m) && h.bong > .004; if (be) m.customDepthMaterial = k.b; else delete m.customDepthMaterial; } mau(h.than >= .5);
  if (h.than >= .5 !== h.guong >= .5) moc.push(vao => mau(vao ? h.guong >= .5 : h.than >= .5));
}
