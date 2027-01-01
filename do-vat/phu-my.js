// Khối và vân dùng chung cho đạo cụ phía Mỹ. Nạp được trong Node (không canvas thì vật liệu không vân).
import { THREE, hatGiong } from '../hinh/nen.js';
import { luoi, veVan } from '../hinh/vat-lieu.js';
// tiện tròn: hồ sơ [[bán kính, cao], …] xoay quanh trục y; tron = số đoạn khi bo cong hồ sơ
export const tien = (cha, ho, m, p, { n = 24, bong = 1, r, tron } = {}) => { let q = ho.map(([a, b]) => new THREE.Vector2(a, b)); if (tron) q = new THREE.SplineCurve(q).getPoints(tron).map(v => (v.x = Math.max(0, v.x), v)); return luoi(cha, new THREE.LatheGeometry(q, n), m, p, r, bong); };
export const cau = (cha, r, m, p, tl = [1, 1, 1], bong = 1, n = 20) => luoi(cha, new THREE.SphereGeometry(r, n, Math.round(n * .7)).scale(...tl), m, p, null, bong);
// ống uốn theo các điểm (dây điện, ống nước)
export const ong = (cha, diem, r, m, { n = 40, canh = 8, bong = 1 } = {}) => luoi(cha, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(diem.map(q => new THREE.Vector3(...q))), n, r, canh), m, null, null, bong);
// hộp vát mép: bo > 0 làm cạnh bắt sáng, đỡ giống khối máy tính
export const hopBo = (cha, [a, b, c], bo, m, p, r, bong = 1) => { const s = new THREE.Shape(), x = a / 2 - bo, y = b / 2 - bo; s.moveTo(-x, -b / 2); s.lineTo(x, -b / 2); s.quadraticCurveTo(a / 2, -b / 2, a / 2, -y); s.lineTo(a / 2, y); s.quadraticCurveTo(a / 2, b / 2, x, b / 2); s.lineTo(-x, b / 2); s.quadraticCurveTo(-a / 2, b / 2, -a / 2, y); s.lineTo(-a / 2, -y); s.quadraticCurveTo(-a / 2, -b / 2, -x, -b / 2); const v = Math.min(bo * .6, c * .3), g = new THREE.ExtrudeGeometry(s, { depth: c - 2 * v, bevelEnabled: true, bevelThickness: v, bevelSize: v, bevelOffset: -v, bevelSegments: 2, curveSegments: 5 }); g.translate(0, 0, -(c - 2 * v) / 2); return luoi(cha, g, m, p, r, bong); };
// vải: dệt ngang dọc, nhuộm theo màu vật liệu
export const vai = (mau, { seed = 1, lap = [3, 3], nham = .95, them = {} } = {}) => { let map = veVan(`vai${seed}`, 256, 256, (x, w, h) => { const r = hatGiong(seed * 71 + 3); x.fillStyle = '#e8e8e8'; x.fillRect(0, 0, w, h); for (let i = 0; i < 128; i++) { x.globalAlpha = .05 + r() * .12; x.fillStyle = r() > .5 ? '#000' : '#fff'; x.fillRect(i * 2, 0, 1, h); x.fillRect(0, i * 2, w, 1); } x.globalAlpha = 1; }); if (map) { map = map.clone(); map.repeat.set(...lap); map.needsUpdate = true; } return new THREE.MeshStandardMaterial({ color: mau, roughness: nham, metalness: 0, map, ...them }); };
export const mau = (m, k) => '#' + new THREE.Color(m).multiplyScalar(k).getHexString();
// vật cản dạng thanh dày theo quy ước của đạo cụ: hộp dài theo x, tâm tại (cx, cz)
export const canHop = (rong, sau, cao, cx = 0, cz = 0, y0 = 0) => [{ a: [cx - rong / 2, cz], b: [cx + rong / 2, cz], day: sau, y: [y0, cao] }];
