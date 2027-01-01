// BÀN TAY: một khối liền có lòng, mu, năm ngón ba đốt, móng. Tạc ở tư thế xòe nghỉ rồi gắn da vào 15 đốt xương (khung-da.js).
import { THREE, V, cl, lerp, ss } from '../nen.js';
import { smin, smax, non, bau, doan, bocLuoi, thanhHinh } from './khoi-dac.js';
import { X, NGON, CAI, NGHI } from './khung-da.js';
// các điểm khớp ở tư thế nghỉ, hệ tay phải, k = 1
const diemNgon = () => { const D = []; NGON.forEach((N, n) => { const sp = NGHI.n[n][1]; let [x, y, z] = N.g; const q = [[x, y, z]]; for (const l of N.l) { y -= Math.sin(sp) * l; z += Math.cos(sp) * l; q.push([x, y, z]); } D.push(q); }); let p = [...CAI.g]; const q = [p]; CAI.l.forEach((l, j) => { const c = NGHI.c[j]; p = p.map((v, i) => v + c[i] * l); q.push(p); }); D.push(q); return D; };
export const KHOP = diemNgon();
const g1 = (x, w) => Math.exp(-(x * x) / (w * w));
// riêng lòng và mu bàn tay, không kể ngón: bộ khép ngón dùng để biết vật tì tới đâu
export function longBan(x, y, z, to = 1) {
    let p = 1; for (let n = 0; n < 4; n++) { const K = KHOP[n][0]; p = smin(p, non(x, y, z, [-.001, K[1] * .52, .004], [K[0] - .0005, K[1], K[2] - .004], .0118 * to, .0102 * to), .016); }
    p = smin(p, bau(x, y, z, .0075, .0205, .036, .0135 * to, .0125, .027), .014); p = smin(p, bau(x, y, z, .0065, -.0215, .036, .0115 * to, .0095, .029), .012);   // mô cái, mô út
    p = smax(p, -bau(x, y, z, .0235, .001, .050, .0105, .014, .026), .012);   // lòng bàn tay lõm
    return p;
}
export function truongTay(o = {}) {
  const to = o.to ?? 1, gay = o.gay ?? 0, [A, B, C, D, E] = KHOP, R = NGON.map(n => n.r * to);
  return (x, y, z) => {
    let p = longBan(x, y, z, to);
    const w = bau(x, y, z, 0, 0, -.03, .0168 * to, .0245 * to, .060); p = smin(p, w, .018);
    let f = 1; for (let n = 0; n < 4; n++) { const K = KHOP[n], r = R[n]; if (z < .06) break; let d = smin(non(x, y, z, K[0], K[1], r * 1.02, r * .93), non(x, y, z, K[1], K[2], r * .95, r * .86), .003); d = smin(d, non(x, y, z, K[2], [K[3][0] + .0005, K[3][1], K[3][2] - r * .72], r * .88, r * .80), .003); d = smin(d, bau(x, y, z, K[1][0] - .001, K[1][1], K[1][2], r * .97, r * .99, r * .8), .006); const t1 = z - K[1][2], t2 = z - K[2][2]; d += (x < 0 ? .00055 : .0007) * (g1(t1, .0016) + .7 * g1(t2, .0014) + (x < 0 ? .6 * g1(t1 - .004, .0014) + .6 * g1(t1 + .004, .0014) : 0)); d -= gay * .0009 * g1(t1, .006); f = Math.min(f, d); }
    const K = E, r = CAI.r.map(v => v * to); let c = smin(non(x, y, z, K[0], K[1], r[0], r[1]), non(x, y, z, K[1], K[2], r[1] * .97, r[2] * 1.02), .004); c = smin(c, non(x, y, z, K[2], [lerp(K[2][0], K[3][0], .74), lerp(K[2][1], K[3][1], .74), lerp(K[2][2], K[3][2], .74)], r[2] * 1.03, r[2] * .84), .004);
    p = smin(p, c, .013); p = smin(p, f, .0065);
    // gân mu bàn tay
    if (x < 0 && z > .02 && z < .095) for (let n = 0; n < 4; n++) { const q = KHOP[n][0], yy = lerp(q[1] * .45, q[1], (z - .01) / .078); p -= (.0006 + gay * .0012) * g1(y - yy, .0032) * ss(.02, .05, z); }
    return p;
  };
}
// móng: mảnh cong mỏng ôm mu đốt cuối; gắn cứng vào đốt cuối
function mong(n, to) { const K = KHOP[n], a = V(...K[2]), b = V(...K[3]), d = b.clone().sub(a).normalize(), l = a.distanceTo(b), r = (n < 4 ? NGON[n].r * .80 : CAI.r[2] * .92) * to, up = n < 4 ? V(-1, 0, 0) : V(...NGHI.m).addScaledVector(d, -V(...NGHI.m).dot(d)).normalize(), ng = V().crossVectors(d, up), P = [], N = [], I = [], m = 6, h = 6; for (let j = 0; j <= h; j++) for (let i = 0; i <= m; i++) { const u = i / m * 2 - 1, v = j / h, rr = r * .78 * Math.sqrt(Math.max(.02, 1 - Math.pow(Math.abs(v * 2 - 1), 3.2))), g = u * .98, tam = a.clone().addScaledVector(d, l * lerp(.36, .96, v) - r * .15), R = r * (1.06 - .16 * v) + .0006 - .0009 * Math.abs(u) ** 3; const q = tam.addScaledVector(up, Math.cos(g * rr / r * 1.05) * R).addScaledVector(ng, Math.sin(g * rr / r * 1.05) * R), nn = up.clone().multiplyScalar(Math.cos(g)).addScaledVector(ng, Math.sin(g)).addScaledVector(d, -.15 + .5 * v * v).normalize(); P.push(q.x, q.y, q.z); N.push(nn.x, nn.y, nn.z); } for (let j = 0; j < h; j++) for (let i = 0; i < m; i++) { const q = j * (m + 1) + i, w = q + m + 1; I.push(q, q + 1, w, q + 1, w + 1, w); } return { P, N, I }; }
const nho = new Map();
// trả { da, mong } là hình học ở hệ thế giới lúc nghỉ, cho bên s
export function hinhTay(K, s, o = {}) {
  const kh = JSON.stringify(o), L0 = nho.get(kh) || (() => { const f = truongTay(o), L = bocLuoi(f, [-.035, -.075, -.062, .062, .118, .205], o.o ?? .0037, { chieu: 3, e: .0009 }); nho.set(kh, L); return L; })();
  const g = s === 'R' ? 1 : -1, sc = K.k * K.kt, M = K.M0[X['tay' + s]], R3 = new THREE.Matrix3().setFromMatrix4(M), doi = L => { const P = [], N = [], I = [...L.I], v = V(); for (let i = 0; i < L.P.length; i += 3) { v.set(L.P[i] * g * sc, L.P[i + 1] * sc, L.P[i + 2] * sc).applyMatrix4(M); P.push(v.x, v.y, v.z); v.set(L.N[i] * g, L.N[i + 1], L.N[i + 2]).applyMatrix3(R3); N.push(v.x, v.y, v.z); } if (g < 0) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]]; return { P, N, I }; };
  const Mi = M.clone().invert(), ve = (x, y, z) => { const v = V(x, y, z).applyMatrix4(Mi).divideScalar(sc); v.x *= g; return v; };
  const trong = (x, y, z) => { const v = ve(x, y, z), w = {}; let bn = -1, bd = 1e9; for (let n = 0; n < 5; n++) { const q = KHOP[n]; for (let j = 0; j < 3; j++) { const d = non(v.x, v.y, v.z, q[j], q[j + 1], 0, 0) - (n === 4 ? .003 : 0); if (d < bd) { bd = d; bn = n; } } } const q = KHOP[bn], b0 = X['ng' + s + bn + 0], t = [0, 1, 2].map(j => { const a = V(...q[j]), d = V(...q[j + 1]).sub(a), l = d.length(); return v.clone().sub(a).dot(d) / l; }); const r = bn < 4 ? [.0095, .0062, .0052] : [.014, .0075, .0065], e = t.map((u, j) => ss(-r[j], r[j], u)); const a0 = e[0], a1 = e[1], a2 = e[2]; w[b0] = a0 * (1 - a1); w[b0 + 1] = a0 * a1 * (1 - a2); w[b0 + 2] = a0 * a1 * a2; w[X['tay' + s]] = Math.max(0, 1 - a0) * ss(-.030, -.004, v.z); w[X['cangB' + s]] = Math.max(0, 1 - a0) * (1 - ss(-.030, -.004, v.z)); return w; };
  const mauDa = (x, y, z, n) => { const v = ve(x, y, z); let d = 0; for (let i = 0; i < 4; i++) { const q = KHOP[i]; d = Math.max(d, .8 * g1(v.z - q[1][2], .007) * ss(.0, -.006, v.x) * (Math.abs(v.y - q[1][1]) < .012 ? 1 : 0), g1(v.z - q[0][2], .009) * ss(-.004, -.012, v.x) * g1(v.y - q[0][1], .009), .9 * ss(q[2][2] + .006, q[3][2], v.z) * (Math.abs(v.y - q[3][1]) < .012 ? 1 : 0)); } const l = ss(.004, .014, v.x) * .55; d = Math.max(d, l); const t = (o.hong ?? 1) * .6 * d; return [1, 1 - .17 * t, 1 - .15 * t]; };
  const da = thanhHinh(doi(L0), { da: { tinh: trong, lap: 2 }, mau: mauDa, vung: (x, y, z) => { const v = ve(x, y, z); return [0, v.y * 8, v.z * 8, 0]; } });
  const mg = { P: [], N: [], I: [] }, W = []; for (let n = 0; n < 5; n++) { const q = doi(mong(n, o.to ?? 1)), b = mg.P.length / 3; mg.P.push(...q.P); mg.N.push(...q.N); mg.I.push(...q.I.map(i => i + b)); for (let i = 0; i < q.P.length / 3; i++) W.push(X['ng' + s + n + 2]); }
  const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(mg.P, 3)); gm.setAttribute('normal', new THREE.Float32BufferAttribute(mg.N, 3)); gm.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(W.flatMap(b => [b, 0, 0, 0]), 4)); gm.setAttribute('skinWeight', new THREE.Float32BufferAttribute(W.flatMap(() => [1, 0, 0, 0]), 4)); gm.setIndex(mg.I); gm.boundingSphere = new THREE.Sphere(V(), 1e4);
  return { da, mong: gm };
}
