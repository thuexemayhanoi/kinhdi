// VẢI RỦ: váy dài và tà cardigan. Verlet tất định 60 Hz (hinh/vai.js), hàng đầu ghim vào eo hoặc hông đã gắn da.
import { THREE, V, PI, TAU, cl, lerp, ss } from '../nen.js';
import { Vai, Luoi } from '../vai.js';
import { non } from './khoi-dac.js';
import { X } from './khung-da.js';
import { O_VAI } from './than.js';
export class VaiRu {
  // o: { y (độ cao ghim lúc nghỉ), dai, xoe, ho (nửa góc hở trước, rad; 0 = kín), hang, cot, le (lề phủ trên), mat(x,y,z) trường khoảng cách để bám mặt }
  constructor(K, goc, vl, o) {
    this.K = K; this.o = o; const k = this.k = K.k, nh = this.nh = o.hang, nc = this.nc = o.cot, kin = !o.ho; this.kin = kin; this.goc0 = []; const J = K.J0, D = []; for (let i = 0; i < nc; i++) { const a = kin ? -PI + i / nc * TAU : lerp(o.ho, TAU - o.ho, i / (nc - 1)), s = Math.sin(a), c = Math.cos(a); let r = .03; for (let q = 0; q < 60; q++) { const d = o.mat(s * r, o.y, J.hong.z + c * r); if (d > -1e-4) break; r += Math.max(-d * .8, .0004); } r += o.hoRa ?? .003; D.push([s * r, o.y, J.hong.z + c * r]); this.goc0.push([a, r]); }
    this.D = D.map(d => V(...d)); this.Dl = this.D.map(d => d.clone().applyMatrix4(K.Mn[X.hong])); let cv = 0; for (let i = 0; i < nc - (kin ? 0 : 1); i++) cv += this.D[i].distanceTo(this.D[(i + 1) % nc]); this.cv = cv; const n0 = nc - (kin ? 0 : 1), rR = cv / TAU, doc = o.dai * k / (nh - 1);
    this.v = new Vai(nh, nc, { doc: Array(nh - 1).fill(doc), ngang: j => cv / n0 * (1.02 + (o.xoe * k / rR) * (j / (nh - 1))), kin, nang: o.nang ?? 8.5, can: .06, lap: 6, cung: o.cung ?? .004, dat: () => .006 }); this.X0 = new Float64Array(nh * nc * 3);
    const m2 = this.m2 = 2, h2 = this.h2 = 2; this.L = new Luoi((nh - 1) * h2 + 1 + (o.le ? 2 : 0), kin ? nc * m2 : (nc - 1) * m2 + 1, { kin, uvK: 1 }); const U = this.L.g.attributes.uv; for (let i = 0; i < U.count; i++) U.setXY(i, U.getX(i) * Math.round(cv * 1.3 / O_VAI), U.getY(i) * o.dai * k / O_VAI); this.mesh = new THREE.Mesh(this.L.g, vl); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.mesh.name = o.ten || 'vai'; if (vl.vertexColors) this.L.g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(U.count * 3).fill(1), 3)); goc.add(this.mesh); this.G = this.Dl.map(() => V());
  }
  ghim() { const M = this.K.M[X.hong]; this.Dl.forEach((d, i) => this.G[i].copy(d).applyMatrix4(M)); return this.G; }
  khoiDong(J) { const G = this.ghim(), k = this.k, o = this.o, d = this.v.doc[0], c = V(); this.v.khoiTao((j, i) => { const g = G[i], u = j / (this.nh - 1); c.set(g.x - J.hong.x, 0, g.z - J.hong.z).normalize(); return [g.x + c.x * o.xoe * k * u * .8, g.y - d * j * .98, g.z + c.z * o.xoe * k * u * .8]; }); this.X0.set(this.v.X); }
  buoc(dt, vc, gio, J) { this.X0.set(this.v.X); const G = this.ghim(); this.v.buoc(dt, i => { const g = G[i]; return [g.x, g.y, g.z]; }, vc, gio); this.v.tranLat(V(0, 1, 0).applyQuaternion(J.Qr), .10); }
  ve(al) {
    const { nh, nc, L, kin, m2, h2, o, k } = this, X1 = this.v.X, X0 = this.X0, G = this.ghim(), Y = this.Y ||= new Float64Array(X1.length); for (let i = 0; i < Y.length; i++) Y[i] = lerp(X0[i], X1[i], al); for (let i = 0; i < nc; i++) { const d = [G[i].x - Y[i * 3], G[i].y - Y[i * 3 + 1], G[i].z - Y[i * 3 + 2]]; for (let j = 0; j < Math.min(4, nh); j++) for (let q = 0; q < 3; q++) Y[(j * nc + i) * 3 + q] += d[q] * (1 - j / 4); }
    // chia nhỏ bằng Catmull-Rom để nếp vải cong mềm dù lưới mô phỏng thưa
    const at = (j, i, q) => { j = cl(j, 0, nh - 1); i = kin ? (i + nc) % nc : cl(i, 0, nc - 1); return Y[(j * nc + i) * 3 + q]; }, cr = (a, b, c, d, t) => t === 0 ? b : .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), le = o.le ? 2 : 0, p = [0, 0, 0], P2 = V(), M = this.K.M[X.hong]; const nep = o.nep ?? .006;
    for (let j = 0; j < (nh - 1) * h2 + 1; j++) { const j0 = Math.min(nh - 2, j / h2 | 0), tj = j / h2 - j0, v = j / ((nh - 1) * h2); for (let i = 0; i < L.cot; i++) { const i0 = kin ? i / m2 | 0 : Math.min(nc - 2, i / m2 | 0), ti = i / m2 - i0; for (let q = 0; q < 3; q++) { const h = jj => cr(at(jj, i0 - 1, q), at(jj, i0, q), at(jj, i0 + 1, q), at(jj, i0 + 2, q), ti); p[q] = cr(h(j0 - 1), h(j0), h(j0 + 1), h(j0 + 2), tj); } const a = this.goc0[Math.min(nc - 1, i0)][0] + ti * .2, x = p[0] - (at(j0, 0, 0) + at(j0, nc >> 1, 0)) / 2, z = p[2] - (at(j0, 0, 2) + at(j0, nc >> 1, 2)) / 2, l = Math.hypot(x, z) || 1, e = nep * k * ss(0, .35, v) * Math.sin(i / L.cot * TAU * (o.soNep || 15)); L.dat(j + le, i, p[0] + x / l * e, p[1], p[2] + z / l * e); } }
    if (le) for (let i = 0; i < L.cot; i++) { const i0 = kin ? i / m2 | 0 : Math.min(nc - 2, i / m2 | 0), ti = i / m2 - i0, a = this.Dl[i0], b = this.Dl[(i0 + 1) % nc]; for (let j = 0; j < 2; j++) { P2.copy(a).lerp(b, ti); P2.y += (2 - j) * o.le * k * .5; const s = 1 - (2 - j) * .5 * (o.leThu ?? .03); P2.x *= s; P2.z *= s; P2.applyMatrix4(M); L.dat(j, i, P2.x, P2.y, P2.z); } }
    L.xong(1);
  }
}
