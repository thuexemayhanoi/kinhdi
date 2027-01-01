// GHẾ BẬP BÊNH. Gốc ở điểm chạm sàn lúc cân bằng, người ngồi nhìn +z. Góc dương = chúi tới trước, âm = ngả ra sau.
// Vật lý: chân cong là cung tròn bán kính R lăn không trượt. Tâm cung cao R, dời Rθ; trọng tâm thấp hơn tâm cung d = R − h nên trọng lực kéo về.
//   (I + m(R² + d² − 2Rd·cosθ))·θ'' + mRd·sinθ·θ'² + mgd·sinθ = −c·θ' − ma sát lăn + tay giữ + xung đẩy
import { THREE, V, cl, ss } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { tru, luoi, son } from '../hinh/vat-lieu.js';
import { goCot, bo } from '../canh/BC11-chung.js';
const RAD = Math.PI / 180, G = 9.81, HZ = 480;
export const mac = { R: 1.15, m: 9.5, h: .47, I: 1.5, can: .16, lan: .0005, goc: 0, vt: 0, gioiHan: 21, dem: 1, mau: '#6e4a30' };
const lay = ts => ({ ...mac, ...ts }), LUNG = [0, 1.075, -.395];
export const quanTinh = (o, q) => { const d = o.R - o.h; return o.I + o.m * (o.R * o.R + d * d - 2 * o.R * d * Math.cos(q)); };
export const nangLuong = (o, q, w) => { const d = o.R - o.h; return .5 * quanTinh(o, q) * w * w + o.m * G * d * (1 - Math.cos(q)); };
// Giải cả cảnh một lần ở 480 Hz, khung nào gọi trước cũng ra cùng số. track: goc (ép thẳng, bỏ vật lý), day [[t, N·s ở đỉnh lưng]], giu [[t0,t1,độ cứng]], ma [[t0,t1,biên độ]]
export function giai(track = {}, ts = {}, dai = 12) {
  const o = lay(ts), n = Math.ceil((dai + 1) * HZ) + 2, Q = new Float64Array(n), W = new Float64Array(n), dt = 1 / HZ, d = o.R - o.h, kG = o.m * G * d, Ib = quanTinh(o, 0), tt = 2 * Math.sqrt(kG * Ib); let q = o.goc * RAD, w = o.vt * RAD; const day = [...(track.day || [])].map(([t, x]) => [Math.max(0, Math.round(t * HZ)), x]);
  for (let j = 0; j < n; j++) {
    for (const [i, x] of day) { const k = j - i; if (k >= 0 && k < 48) w += x * LUNG[1] / Ib * (1 - Math.cos((k + .5) / 48 * 2 * Math.PI)) / 48; }   // xung trải 0,1 giây
    Q[j] = q; W[j] = w; const t = j * dt; let c = o.can; for (const [a, b, k = 1] of track.giu || []) { const u = ss(a, a + .55, t) * (1 - ss(b, b + .12, t)); c += tt * 1.05 * k * u; }
    let M = 0; for (const [a, b, bien] of track.ma || []) if (t >= a && t < b) { const A = bien * RAD * ss(a, a + 1.5, t) * (1 - ss(b - .8, b, t)), E = nangLuong(o, q, w), E0 = kG * (1 - Math.cos(A)), sg = Math.abs(w) < .004 ? (q > 0 ? -1 : 1) * (Math.abs(q) < .01 ? 1 : 0) : Math.sign(w); M += sg * cl((E0 - E) / (E0 + .02), -.6, 1) * (1.2 + bien * .10); }
    const I = quanTinh(o, q), keo = -o.m * o.R * d * Math.sin(q) * w * w - kG * Math.sin(q) + M, fMax = o.m * G * o.lan;
    // giảm chấn tính ẩn; ma sát khô dừng hẳn khi lực kéo về không thắng nổi
    w = (w + keo / I * dt) / (1 + c / I * dt); const f = fMax / I * dt; w = Math.abs(w) <= f ? 0 : w - Math.sign(w) * f; q += w * dt; const gh = o.gioiHan * RAD; if (Math.abs(q) > gh) { q = Math.sign(q) * gh; w *= -.2; }
  }
  return { Q, W, n, o };
}
const nhoGiai = new Map(), layGiai = (track, ts, dai) => { const k = JSON.stringify([track?.day, track?.giu, track?.ma, ts, dai]); if (!nhoGiai.has(k)) { if (nhoGiai.size > 24) nhoGiai.clear(); nhoGiai.set(k, giai(track, ts, dai)); } return nhoGiai.get(k); };
// điểm trên ghế lúc nghiêng q: lăn quanh tâm cung đang ở (R, Rq)
const quay = (o, q, [x, y, z]) => { const c = Math.cos(q), s = Math.sin(q), a = y - o.R; return [x, o.R + a * c - z * s, o.R * q + a * s + z * c]; }, huong = (q, [x, y, z]) => [x, y * Math.cos(q) - z * Math.sin(q), y * Math.sin(q) + z * Math.cos(q)];
export const khungGhe = (tt, ts) => { const o = lay(ts), q = tt.goc * RAD; return { p: V(...quay(o, q, [0, 0, 0])), q: new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), q) }; };
// Mốc nửa chu kỳ cho bộ tiếng: t lúc ghế đổi chiều (gỗ kêu), manh 0..1 theo biên độ, chieu 1 = đang ở đầu trước. `cham`: lúc đi qua giữa, chân cong nghiến sàn.
// id, vol, ts: cho bộ tiếng, kẹt ở cuối nhịp và lăn lúc qua giữa, càng yếu càng nhỏ
export function suKien(track, ts, dai = 12) { const { Q, W } = layGiai(track, ts, dai), r = []; let tr = -1; for (let j = 1; j < dai * HZ; j++) { if (W[j - 1] * W[j] < 0 || (W[j] === 0 && W[j - 1] !== 0)) { const b = Math.abs(Q[j]) / RAD; if (b > .25 && j / HZ - tr > .12) { r.push({ t: +(j / HZ).toFixed(4), manh: cl(b / 10), goc: Q[j] / RAD, chieu: Math.sign(Q[j]), loai: 'dao' }); tr = j / HZ; } } else if (Q[j - 1] * Q[j] < 0 && Math.abs(W[j]) > .02) r.push({ t: +(j / HZ).toFixed(4), manh: cl(Math.abs(W[j]) / .8), goc: 0, chieu: Math.sign(W[j]), loai: 'cham' }); } for (const e of r) { e.id = e.loai === 'dao' ? 'ghe-ket' : 'lan-go'; e.vol = +((e.loai === 'dao' ? -23 : -29) + 14 * Math.log10(Math.max(.03, e.manh))).toFixed(2); e.ts = { luc: +cl(.25 + e.manh * .6).toFixed(3) }; } return r; }
export default {
  ma: 'VD30', ten: 'Ghế bập bênh gỗ', loai: 'ghe', kich: [.56, 1.1, 1.0], suKien, giai, khungGhe, nangLuong, lay,
  dong(track = {}, ts = {}, dai = 12) { if (track.goc) return t => ({ goc: lucKhoa(track.goc, t), vt: (lucKhoa(track.goc, t + .02) - lucKhoa(track.goc, t - .02)) / .04 }); const { Q, W, n } = layGiai(track, ts, dai); return t => { const x = cl(t * HZ, 0, n - 1.001), i = Math.floor(x), u = x - i; return { goc: (Q[i] + (Q[i + 1] - Q[i]) * u) / RAD, vt: (W[i] + (W[i + 1] - W[i]) * u) / RAD }; }; },
  // lung: đỉnh lưng ghế, nắm từ phía sau, lòng tay úp xuống; lungL/lungR: hai đầu thanh; tayVin(L): đầu tay vịn; ngoi: mặt ngồi
  diem(ten, tt, ts) { const o = lay(ts), q = tt.goc * RAD, P = (p, truc, phap) => ({ p: quay(o, q, p), ...(truc && { truc: huong(q, truc), phap: huong(q, phap) }) }), up = [0, .906, -.423]; switch (ten) { case 'lung': case '': return { ...P(LUNG, [1, 0, 0], up), hinh: { loai: 'tru', r: .019, dai: .44 } }; case 'lungL': return P([.15, 1.065, -.392], [1, 0, 0], up); case 'lungR': return P([-.15, 1.065, -.392], [1, 0, 0], up); case 'tayVin': case 'tayVinL': return P([.255, .665, .20], [1, 0, 0], [0, 1, 0]); case 'tayVinR': return P([-.255, .665, .20], [1, 0, 0], [0, 1, 0]); case 'ngoi': return P([0, .45, -.02], [1, 0, 0], [0, 1, 0]); case 'dau': return P([0, 1.22, -.16]); default: return P([0, .6, 0]); } },
  can() { return [{ a: [0, -.52], b: [0, .43], day: .56, y: [0, 1.08] }]; },
  dung(S, ts) {
    const o = lay(ts), g = new THREE.Group(), k = new THREE.Group(), m = goCot(o.mau, 33), R = o.R; g.add(k);
    // chân cong: dải hộp uốn theo cung, mặt dưới đúng bán kính R, hai đầu vuốt nhỏ
    const cong = x => { const n = 30, a0 = -.475, a1 = .375, p = [], uv = [], ix = []; for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + (a1 - a0) * u, v = Math.min(1, Math.min(u, 1 - u) * 7), cao = .026 + .022 * v, r = .015; for (const [dx, h] of [[-r, 0], [r, 0], [r, cao], [-r, cao]]) { p.push(x + dx, R - (R - h) * Math.cos(a), (R - h) * Math.sin(a)); uv.push((dx + h) * 3, u); } if (i < n) for (let j = 0; j < 4; j++) { const b = i * 4 + j, c = i * 4 + (j + 1) % 4; ix.push(b, c, b + 4, c, c + 4, b + 4); } } ix.push(0, 2, 1, 0, 3, 2); const e = n * 4; ix.push(e, e + 1, e + 2, e, e + 2, e + 3); const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.setIndex(ix); const H = G.toNonIndexed(); H.computeVertexNormals(); const M = m.clone(); M.side = THREE.DoubleSide; luoi(k, H, M); };
    const X = .225; for (const x of [-X, X]) cong(x);
    const chan = z => R - Math.sqrt(R * R - z * z) + .03, thanh = (a, b, r1, r2 = r1, n = 12) => { const A = V(...a), B = V(...b), q = tru(k, r2, r1, A.distanceTo(B), m, A.clone().add(B).multiplyScalar(.5).toArray(), null, 1, n); q.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()); return q; }, nut = (p, r, d = [0, 1, 0]) => { const q = luoi(k, new THREE.SphereGeometry(r, 14, 10).scale(1, .55, 1), m, p); q.quaternion.setFromUnitVectors(V(0, 1, 0), V(...d).normalize()); };
    for (const s of [-1, 1]) { const x = s * X; thanh([x, chan(.2), .20], [x * 1.04, .64, .215], .0165, .0155); thanh([x, chan(-.2), -.20], [x * .98, .42, -.185], .0165); for (const y of [.13, .30, .52]) nut([x * (1 + .04 * (y - .1)), y, .2 + y * .02], .0225); nut([x, .22, -.195], .0225);
      // trụ lưng ngả 14°, mỏ trên bo tròn
      thanh([x * .96, .41, -.185], [x * .93, 1.03, -.378], .0165, .013); thanh([x, .235, -.197], [x, .225, .20], .0095); nut([x * .93, 1.045, -.383], .019, [0, .94, -.3]);
      // tay vịn dẹt, đầu cuộn
      const tv = bo(m, 7); tv.them([.052, .020, .47], [x * 1.10, .655, .005], [-.03, 0, 0]); tv.xong(k); const cu = tru(k, .026, .026, .052, m, [x * 1.10, .652, .245], [0, 0, Math.PI / 2], 1, 16); cu.scale.set(1, 1, .8); thanh([x * 1.02, .44, .02], [x * 1.08, .648, .02], .008); }
    thanh([-X, .17, .205], [X, .17, .205], .0105); thanh([-X, .275, .207], [X, .275, .207], .0115); thanh([-X, .20, -.198], [X, .20, -.198], .0105); nut([0, .275, .207], .018, [1, 0, 0]);
    // mặt ngồi: bốn ván hơi trũng, mép trước bo
    const mat = bo(m, 3); for (let i = 0; i < 5; i++) mat.them([.098, .024, .455], [-.2 + i * .1, .418 - .006 * (1 - ((i - 2) / 2) ** 2), .01], [-.045, 0, 0]); mat.them([.50, .03, .03], [0, .424, .237]); mat.xong(k);
    // thang lưng và thanh đỉnh cong
    for (let i = 0; i < 6; i++) { const x = -.155 + i * .062; thanh([x, .41, -.18], [x * 1.02, 1.0, -.366 - .012 * (1 - (x / .16) ** 2)], .0068, .0062, 8); }
    const dinh = bo(m, 11); for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, z = -.381 - .014 * (1 - u * u); dinh.them([.0535, .085 - .022 * u * u, .020], [u * .195, 1.035 + .006 * (1 - u * u), z], [-.29, -u * .13, 0]); } dinh.xong(k);
    if (o.dem) { const c = son('#39465c', { nham: .95, cu: .8, seed: 6 }), q = luoi(k, new THREE.SphereGeometry(1, 28, 14), c, [0, .447, .015], [-.045, 0, 0]), p = q.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const f = (v, e) => Math.sign(v) * Math.abs(v) ** e; p.setXYZ(i, f(p.getX(i), .36) * .205, f(p.getY(i), .8) * .028, f(p.getZ(i), .36) * .20); } q.geometry.computeVertexNormals(); }
    return { g, khung: k, cap(tt) { const q = khungGhe(tt, o); k.position.copy(q.p); k.quaternion.copy(q.q); } };
  },
};
