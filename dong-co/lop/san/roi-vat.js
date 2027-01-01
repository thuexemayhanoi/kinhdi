// VẬT RỜI TAY: rơi theo rơi tự do với đúng đà của bàn tay, chạm sàn nảy hai lần nhỏ, lăn thêm một quãng rồi nằm yên. Tính từ thế lúc buông nên không nhớ khung trước.
import { V, THREE, cl, ss } from '../../../hinh/nen.js';
const G = 9.8, Y = V(0, 1, 0), Q = () => new THREE.Quaternion(), NUA = .26, LANG = .30;
// hình dáng khi nằm: nua = [đuôi, đầu] dọc trục y của vật, r = bán kính; hoặc { xuong, cao } cho vật có đáy (túi)
const hinhNam = v => v.mod.roi || { nua: [v.mod.kich[1] / 2, v.mod.kich[1] / 2], r: Math.max(v.mod.kich[0], v.mod.kich[2]) / 2 };
// vật lăn không chui vào tường, tủ: đi dọc đoạn đường, trả phần đi được
function quang(c, id, a, b, yMax) {
  const H = (c.boi.can || []).map(h => [h, null]); for (const [k, v] of Object.entries(c.VAT)) { if (k === id || v.mod.camTay || !v.mod.can) continue; const d = v.track.cho?.at(-1)?.slice(1) || v.dat || [0, 0, 0, 0]; for (const h of v.mod.can(v.ts, v.f(0)) || []) if (Array.isArray(h)) H.push([h, d]); }
  const N = 40, le = .14, phong = c.boi.kich, trong = (x, z) => (phong && (x < phong[0] + le || x > phong[1] - le || z < phong[2] + le || z > phong[3] - le)) || H.some(([h, d]) => { let X = x, Z = z; if (d) { const g = -(d[3] || 0) * Math.PI / 180, dx = x - d[0], dz = z - d[2]; X = dx * Math.cos(g) + dz * Math.sin(g); Z = -dx * Math.sin(g) + dz * Math.cos(g); } return (d?.[1] || 0) + (h[4] ?? 0) < yMax && (d?.[1] || 0) + (h[5] ?? 1) > .01 && X > Math.min(h[0], h[2]) - le && X < Math.max(h[0], h[2]) + le && Z > Math.min(h[1], h[3]) - le && Z < Math.max(h[1], h[3]) + le; });
  // mép thềm, bậc cũng là chỗ dừng: nửa vật chìa ra ngoài mép thì trông như nổi
  const san = (x, z) => c.boi.san?.(x, z) || 0, s0 = san(a.x, a.z), l = Math.hypot(b.x - a.x, b.z - a.z) || 1, ux = (b.x - a.x) / l * .13, uz = (b.z - a.z) / l * .13; for (let i = 1; i <= N; i++) if (san(a.x + (b.x - a.x) * i / N + ux, a.z + (b.z - a.z) * i / N + uz) !== s0) { b = { x: a.x + (b.x - a.x) * (i - 1) / N, z: a.z + (b.z - a.z) * (i - 1) / N }; return (i - 1) / N * quang({ ...c, boi: { ...c.boi, san: null } , VAT: c.VAT }, id, a, b, yMax); }
  if (trong(a.x, a.z)) return 1; for (let i = 1; i <= N; i++) if (trong(a.x + (b.x - a.x) * i / N, a.z + (b.z - a.z) * i / N)) return (i - 1) / N; return 1;
}
// K0, K1 = khung vật ngay trước và đúng lúc buông, cách nhau dt; them = [x, y, z] vận tốc cộng thêm khi tay hất ra
export function dungRoi(c, id, t0, K1, K0, dt, them = [0, 0, 0]) {
  const v = c.VAT[id], H = hinhNam(v), p0 = K1.p.clone(), v0 = K1.p.clone().sub(K0.p).divideScalar(dt); if (v0.length() > 2.6) v0.setLength(2.6); v0.add(V(...them)); v0.y = cl(v0.y, -2, 1.6);
  const q0 = K1.q.clone(), san = c.boi.san?.(p0.x, p0.z) || 0; let q1, nen;
  if (H.xuong) { q1 = Q().setFromUnitVectors(V(...H.xuong).applyQuaternion(q0), V(0, -1, 0)).multiply(q0); nen = H.cao; }
  else { const a = Y.clone().applyQuaternion(q0), h = V(a.x, 0, a.z); if (h.length() < .15) h.add(V(v0.x, 0, v0.z).multiplyScalar(.3)); if (h.length() < .02) h.set(1, 0, 0); q1 = Q().setFromUnitVectors(a, h.normalize()).multiply(q0); nen = H.r; }
  const cao = Math.max(.005, p0.y - san - nen), T = (v0.y + Math.sqrt(v0.y * v0.y + 2 * G * cao)) / G, vCham = Math.abs(v0.y - G * T), n1 = Math.min(1.1, vCham * .24), n2 = n1 * .42, T1 = 2 * n1 / G, T2 = 2 * n2 / G;
  const truc = Y.clone().applyQuaternion(q1), vn = V(v0.x, 0, v0.z), doc = H.xuong ? V() : truc.clone().multiplyScalar(vn.dot(truc)), ngang = vn.clone().sub(doc), truot = doc.clone().multiplyScalar(.45).add(H.xuong ? vn.clone().multiplyScalar(.3) : ngang.clone().multiplyScalar(.72)), dich = s => vn.clone().multiplyScalar(Math.min(s, T)).addScaledVector(truot, s > T ? LANG * (1 - Math.exp(-(s - T) / LANG)) : 0), D = dich(99), f = quang(c, id, p0, p0.clone().add(D), Math.max(.3, p0.y - san));
  const lan = H.xuong ? V() : V().crossVectors(Y, truc).normalize(), vong = s => s > T && !H.xuong ? lan.dot(ngang) * .72 * f * LANG * (1 - Math.exp(-(s - T) / LANG)) / H.r : 0;
  const tho = t => { const s = Math.max(0, t - t0), d = dich(s), q = q0.clone().slerp(q1, cl(s / T, 0, 1)), a = Y.clone().applyQuaternion(q).y; let y = s < T ? p0.y + v0.y * s - G / 2 * s * s : s < T + T1 ? san + nen + n1 * (s - T) - G / 2 * (s - T) ** 2 : s < T + T1 + T2 ? san + nen + n2 * (s - T - T1) - G / 2 * (s - T - T1) ** 2 : san + nen;
    if (!H.xuong) y = Math.max(y, san + H.r * Math.sqrt(Math.max(0, 1 - a * a)) + Math.max(-a * H.nua[1], a * H.nua[0]));   // đầu nào chúc xuống thì đầu đó tựa sàn, không cắm qua
    if (s > T) q.premultiply(Q().setFromAxisAngle(truc, -vong(s))); return { p: V(p0.x + d.x * f, y, p0.z + d.z * f), q }; };
  // cú chạm sàn kéo dài chừng ba phần trăm giây (vỏ đèn nghiến vào gỗ), không đổi vận tốc tức thì: lấy trung bình quanh t, lúc vừa rời tay thì không
  const tai = t => { const w = .016 * ss(.02, .10, t - t0), K = tho(t); if (w < 1e-5) return K; const P = V(); let g = 0; for (let i = -4; i <= 4; i++) { const h = 1 - Math.abs(i) / 5; P.addScaledVector(tho(t + w * i / 4).p, h); g += h; } K.p.copy(P.divideScalar(g)); return K; };
  return { t0, tCham: [[t0 + T, vCham], [t0 + T + T1, n1]], tYen: t0 + T + 6 * LANG, tai };
}
