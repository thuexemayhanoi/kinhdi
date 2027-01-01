// HT02 BÓNG NGƯỜI KHÔNG CHỦ. Một người vô hình ngồi trên ghế: không vẽ ra màu hay chiều sâu, chỉ đổ bóng. Bóng vì thế luôn đúng hướng đèn của cảnh
// và trùm lên mọi bề mặt (chiếu, ngưỡng cửa, sàn hành lang) mà không phải ghép tay. Mờ dần bằng cách thủng lỗ li ti trong bản đồ bóng rồi để PCF trộn lại.
// ts: { ghe: 'ghe', dang: 'ngoi' | [[t, 'ngoi|dung|dua-tay']], hien: [[t, 0..1]], dat: [x,z,yaw] (cho dáng đứng), cao, toc: 'bui|xoa' }
import { THREE, V, cl, lerp, ss } from '../hinh/nen.js';
import { Xuong, day, tronP, DO } from '../hinh/nguoi/xuong.js';
import { lucKhoa } from '../do-vat/tien-ich.js';
import { khungGhe } from '../do-vat/ghe-dua.js';
const RAD = Math.PI / 180;
// Lưng rời khỏi lưng ghế và đầu cúi: nhìn nghiêng có khe sáng giữa người và ghế nên bóng không dính thành một khối.
export const DANG_BONG = {
  ngoi: day({ hp: [0, -.345, 0], hr: [.0, 0, 0], sr: [.15, 0, 0], hd: [.16, 0, 0], aL: [-.09, -.42, .17], aR: [.09, -.42, .17], eL: [.5, -.3, -1], eR: [-.5, -.3, -1], fL: [.10, 0, .43, .08], fR: [-.10, 0, .36, -.08], oL: 'up', oR: 'up' }),
  'dua-tay': day({ hp: [0, -.345, 0], hr: [.05, 0, 0], sr: [.20, 0, 0], hd: [.10, 0, 0], aL: [-.09, -.42, .17], aR: [-.02, -.02, .56], eL: [.5, -.3, -1], eR: [-.4, -1, 0], fL: [.10, 0, .43, .08], fR: [-.10, 0, .36, -.08], oL: 'up', oR: 'up' }),
  dung: day({ hr: [.03, 0, 0], sr: [.10, 0, 0], hd: [.28, 0, 0], aL: [.07, -.51, .05], aR: [-.07, -.51, .05] }),
};
const LUI_NGOI = -.10;   // xương chậu lùi sau tâm mặt ngồi
const layTs = ts => ({ ghe: 'ghe', dang: 'ngoi', cao: 1.58, toc: 'bui', ...ts });
// tư thế và khung đặt người ở giờ cảnh t. Chạy trong Node.
export function luc(ts0, cx, h, t) {
  const ts = layTs(ts0), K = typeof ts.dang === 'string' ? [[0, ts.dang]] : ts.dang; let P = DANG_BONG[K[0][1]], ngoi = K[0][1] === 'dung' ? 0 : 1, ten = K[0][1]; for (const [a, d] of K.slice(1)) { const u = ss(a, a + (ts.chuyen ?? 1.4), t); if (u <= 0) break; P = tronP(P, DANG_BONG[d], u); ngoi = lerp(ngoi, d === 'dung' ? 0 : 1, u); ten = d; }
  const X = new Xuong({ nu: 1, cao: ts.cao, voc: 'gia' }), J = X.xuong(P, [0, 0, 0], 0), vat = cx.canh?.VAT?.[ts.ghe], p = V(), q = new THREE.Quaternion();
  if (vat) { const Kh = cx.canh.khungVat(ts.ghe, t), g = khungGhe(cx.canh.trangThaiVat(ts.ghe, t), vat.ts); p.copy(V(0, 0, LUI_NGOI * ngoi + (1 - ngoi) * .24).applyQuaternion(g.q).add(g.p)).applyQuaternion(Kh.q).add(Kh.p); q.copy(Kh.q).multiply(g.q); }
  if (ts.dat && ngoi < .5) { p.set(ts.dat[0], 0, ts.dat[1]); q.setFromAxisAngle(V(0, 1, 0), (ts.dat[2] || 0) * RAD); }
  const t0 = h?.t0 ?? 0, t1 = h?.t1 ?? 1e9, hien = t < t0 || t > t1 ? 0 : cl(lucKhoa(ts.hien, t) ?? ss(t0, t0 + .9, t) * (1 - ss(t1 - .9, t1, t)));
  const ra = v => V(v.x, v.y, v.z).applyQuaternion(q).add(p), dau = ra(V(0, .14 * X.k, .016).applyQuaternion(J.Qd).add(J.dau));
  return { P, J, X, p, q, hien, dang: ten, diem: { dau, dinh: ra(V(0, .255 * X.k, 0).applyQuaternion(J.Qd).add(J.dau)), co: ra(J.co), vaiL: ra(J.vaiL), vaiR: ra(J.vaiR), nguc: ra(J.nguc), hong: ra(J.hong), goiL: ra(J.goiL), goiR: ra(J.goiR), banL: ra(J.banL), tayR: ra(J.co_tayR) } };
}
// chiếu một điểm theo đèn xuống sàn y = 0: đèn `huong` là tia song song, còn lại là từ nguồn điểm
export function chieuSan(p, den, y = 0) { const D = V(...den.p), d = den.loai === 'huong' ? V(...(den.den || [0, 0, 0])).sub(D) : V().copy(p).sub(D); const k = (p.y - y) / -d.y; return [p.x + d.x * k, p.z + d.z * k]; }
// QA: chỗ bóng rơi trên sàn của từng phần người, kèm độ hiện
export function bongTrenSan(ts, cx, h, t, den) { const s = luc(ts, cx, h, t), r = { hien: s.hien, dang: s.dang }; for (const k in s.diem) r[k] = chieuSan(s.diem[k], den); return r; }
const E = (x, y, z) => new THREE.SphereGeometry(1, 20, 14).scale(x, y, z);
export default {
  ma: 'HT02', ten: 'Bóng người ngồi trên ghế trống', phamVi: 'vat', doVao: 1, luc, bongTrenSan, chieuSan,
  dung(S, ts, cx) {
    const g = new THREE.Group(), than = new THREE.Group(), u = { hien: { value: 1 }, gio: { value: 0 } }; g.add(than);
    const an = new THREE.MeshStandardMaterial({ colorWrite: false, depthWrite: false }), sau = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); an.shadowSide = THREE.DoubleSide;
    sau.onBeforeCompile = s => { s.uniforms.hien = u.hien; s.uniforms.gio = u.gio; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float hien, gio;\nvoid main() { vec2 o = floor(gl_FragCoord.xy), b = mod(o, 2.); float h = fract(52.9829189 * fract(dot(o + gio * 5.588238, vec2(.06711056, .00583715)))), m = 2. * b.x + 3. * b.y - 4. * b.x * b.y; if (hien < .999 && (m + h) * .25 > hien) discard;'); };
    const luoi = geo => { const m = new THREE.Mesh(geo, an); m.castShadow = true; m.customDepthMaterial = sau; m.frustumCulled = false; m.renderOrder = -5; than.add(m); return m; };
    const o = layTs(ts), C = [], doan = (a, b, r1, r2) => { const m = luoi(new THREE.CylinderGeometry(r2, r1, 1, 14, 1)), c1 = luoi(E(r1, r1, r1)), c2 = luoi(E(r2, r2, r2)); C.push(D => { const A = D[a], B = D[b]; m.position.copy(A).add(B).multiplyScalar(.5); m.scale.y = A.distanceTo(B); m.quaternion.setFromUnitVectors(V(0, 1, 0), V().copy(B).sub(A).normalize()); c1.position.copy(A); c2.position.copy(B); }); };
    for (const s of ['L', 'R']) { doan('vai' + s, 'khuyu' + s, .046, .036); doan('khuyu' + s, 'co_tay' + s, .036, .022); doan('hg' + s, 'goi' + s, .072, .052); doan('goi' + s, 'mc2' + s, .050, .032); const ban = luoi(E(.036, .03, .105)); C.push((D, J) => { ban.position.copy(D['ban' + s]).add(V(0, .03, .045).applyQuaternion(J['Qf' + s])); ban.quaternion.copy(J['Qf' + s]); }); const tay = luoi(E(.018, .038, .075)); C.push((D, J) => { tay.quaternion.copy(J.Qtay[s]); tay.position.copy(V(0, 0, .065).applyQuaternion(J.Qtay[s])).add(D['co_tay' + s]); }); }
    // thân: chuỗi bầu dục dọc sống lưng, gù nhẹ ở vai như người già
    const MAT = [[0, .135, .098, 0], [.18, .125, .092, 0], [.36, .118, .088, 0], [.55, .128, .094, -.006], [.72, .138, .098, -.014], [.84, .132, .084, -.016], [.92, .084, .054, -.010]].map(m => ({ m, o: luoi(E(m[1], .085, m[2])) })); C.push((D, J) => { for (const { m, o } of MAT) { const v = m[0]; o.position.copy(v < .45 ? V().lerpVectors(D.hong, D.nguc, v / .45) : V().lerpVectors(D.nguc, D.co, (v - .45) / .55)); o.quaternion.copy(J.Qh).slerp(J.Qc, ss(.2, .6, v)); o.position.add(V(0, 0, m[3]).applyQuaternion(o.quaternion)); } });
    doan('co', 'dau', .032, .030);
    const dau = new THREE.Group(); than.add(dau); const d = (geo, x, y, z, rx = 0) => { const m = luoi(geo); dau.add(m); m.position.set(x, y, z); m.rotation.x = rx; }; d(E(.073, .092, .088), 0, .125, .0); d(E(.050, .062, .056), 0, .062, .038); d(new THREE.ConeGeometry(.016, .060, 8), 0, .094, .098, 1.05); d(E(.018, .013, .020), 0, .016, .086); d(E(.016, .012, .012), 0, .052, .094);
    if (o.toc === 'bui') { d(E(.078, .084, .084), 0, .140, -.012); d(E(.040, .036, .036), 0, .190, -.118); d(E(.022, .022, .040), 0, .175, -.085); } else { d(E(.082, .096, .094), 0, .135, -.014); d(E(.076, .200, .038), 0, -.03, -.086, .12); }
    C.push((D, J) => { dau.position.copy(V(0, .030, .006).applyQuaternion(J.Qd)).add(D.dau); dau.quaternion.copy(J.Qd); });
    return { g, cap(_, t, co) { const s = luc(ts, cx, cx.h, t); g.visible = !!co && s.hien > .004; u.hien.value = s.hien; u.gio.value = Math.round(t * 24) % 64; than.position.copy(s.p); than.quaternion.copy(s.q); const k = s.X.k; for (const f of C) f(s.J, s.J, k); } };
  },
};
