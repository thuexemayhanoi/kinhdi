// NGƯỜI: ghép đầu, tóc, bàn tay, quần áo lên bộ xương. Giao diện giữ nguyên: new Nguoi(S, hoSo, id); dung(dx, t, tDau) → trạng thái; xoa().
import { THREE, V, cl, lerp, nhieu } from '../nen.js';
import { KhungDa, X, DANG_TAY, phangDang } from './khung-da.js';
import { Phom, lamAo, lamQuan, lamChan } from './than.js';
import { hinhTay } from './tay.js';
import { Dau, NHAC } from './dau.js';
import { VaiRu } from './vai-ao.js';
import { Toc } from './toc.js';
import { vaiMat, daMat, tronMat } from './chat-lieu.js';
export class Nguoi {
  constructor(S, hs, id = '') {
    this.S = S; this.hs = hs; this.id = id; this.g = new THREE.Group(); S.scene.add(this.g); const K = this.K = new KhungDa(hs), F = this.F = new Phom(K, hs), a = hs.ao || { loai: 'len', mau: '#8a4a42' }, q = hs.quan || { loai: 'jean', mau: '#4a5f80' }, c = hs.chan || { kieu: 'tat', mau: '#d8d4cc' };
    this.da = daMat({ mau: hs.da || '#e0b59a', mauDinh: 1, nham: .6 }); const vlAo = { len: 'len', hoodie: 'vai', cardigan: 'len', somi: 'keo', aophong: 'vai' }[a.loai] || 'vai';
    const M = this.vl = { ao: vaiMat(a.van || vlAo, a.mau, { mauDinh: 1 }), bo: vaiMat('bo', a.mauBo || a.mau, { mauDinh: 1 }), quan: vaiMat(q.loai === 'jean' ? 'jean' : 'vai', q.mau, { mauDinh: 1 }), da: this.da, tat: vaiMat('vai', c.mauTat || c.mau || '#d8d4cc'), vochan: vaiMat('vai', hs.vay?.mauTat || '#b9a58f', { mauDinh: 1 }), giay: vaiMat('vai', c.mauGiay || '#3c4048'), de: tronMat(c.mauDe || '#d9d4c8', .7), dep: vaiMat('vai', c.mau || '#a99484'), day: tronMat('#e8e4da', .9) };
    const them = (h, m, ten) => { const o = new THREE.SkinnedMesh(h, m); if (m.vertexColors && !h.attributes.color) h.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(h.attributes.position.count * 3).fill(1), 3)); o.name = ten; o.bind(K.skel, new THREE.Matrix4()); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; this.g.add(o); return o; }; this.luoi = {};
    const AO = lamAo(F, a), trong = a.trong ? lamAo(F, { loai: 'aophong', chiTruoc: 1, rong: a.loai === 'somi' ? .004 : .004, eo: 1.0, gau: a.loai === 'somi' ? -.10 : .045, coRong: 1.34, tayDai: -.05, nep: .5 }).filter(d => d.ten !== 'bo').map(d => ({ ...d, ten: d.ten + '2', vl: 'trong' })) : []; M.trong = vaiMat('vai', a.trong || '#ddd', { mauDinh: 1 }); this.vai = []; const chanTran = c.kieu === 'tran' || !hs.vay ? 'da' : 'vochan';
    for (const D of [AO, trong, hs.vay ? lamQuan(F, { loai: 'chan' }).map(d => ({ ...d, vl: chanTran })) : lamQuan(F, q), lamChan(F, c, 'L'), lamChan(F, c, 'R')]) for (const d of D) this.luoi[d.ten] = them(d.hinh, M[d.vl], d.ten);
    if (AO.cuc) { const mc = tronMat('#e9e2d2', .4), h = new THREE.CylinderGeometry(.0052, .0052, .0022, 12).rotateX(Math.PI / 2); AO.cuc.forEach((p, i) => { const g = h.clone().translate(p[0], p[1], p[2] + .0035), n = g.attributes.position.count, b = p[1] > F.N - .02 ? X.nguc : p[1] > F.H + .07 ? X.giua : X.hong; g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint16Array(n * 4).map((_, j) => j % 4 ? 0 : b), 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(new Float32Array(n * 4).map((_, j) => j % 4 ? 0 : 1), 4)); them(g, mc, 'cuc' + i); }); }
    const kk = K.k; if (hs.vay) { const w = hs.vay, Mq = F.matQuan(.004 * kk), hd = (x, y, z) => Math.min(F.hongDui(x, y, z, Mq, [.088 * Math.sqrt(F.v.chan) * kk, .065 * kk])); this.vai.push(new VaiRu(K, this.g, vaiMat(w.vai || 'vai', w.mau, { haiMat: 1 }), { ten: 'vay', y: F.H + (w.cao ?? .035) * kk, dai: w.dai, xoe: w.xoe ?? .15, hang: 12, cot: 28, le: .07, mat: hd, hoRa: .006, nep: w.nep ?? .007, soNep: 17 })); }
    if (a.ta) this.vai.push(new VaiRu(K, this.g, vaiMat('len', a.mau, { haiMat: 1 }), { ten: 'ta', y: F.H - .045 * kk, dai: a.ta, xoe: .05, hang: 9, cot: 21, ho: .30, le: .03, leThu: .0, mat: AO.goc, hoRa: .0035, nep: .003, soNep: 6, nang: 9 }));
    const mg = tronMat(hs.toi || hs.mong || '#e9bfae', hs.toi ? 1 : .34, { side: THREE.DoubleSide }); for (const s of ['L', 'R']) { const h = hinhTay(K, s, hs.tay || {}); this.luoi['tay' + s] = them(h.da, this.da, 'tay' + s); this.luoi['mong' + s] = them(h.mong, mg, 'mong' + s); this.luoi['mong' + s].castShadow = false; }
    this.dau = new Dau(hs, K); this.g.add(this.dau.g); this.dau.g.matrixAutoUpdate = false; this.Mn0 = new THREE.Matrix4(); this.tiLe = new THREE.Matrix4().makeScale(this.dau.sc, this.dau.sc, this.dau.sc).setPosition(0, NHAC * K.k, .004 * K.k);
    this.toc = new Toc(hs, this.dau, this.g); this.tay = { L: phangDang(DANG_TAY.long), R: phangDang(DANG_TAY.long) }; this.tay0 = { L: [...this.tay.L], R: [...this.tay.R] };
  }
  datXuong(J, D) { const M = this.K.tinh(J, D), g = this.dau.g; g.matrix.copy(M[X.dau]).multiply(this.tiLe); // cổ: phần dưới bám theo ngực, tính trong hệ đầu
    this.Mn0.copy(g.matrix).invert().multiply(M[X.nguc]).multiply(this.K.Mn[X.nguc]).multiply(this.K.M0[X.dau]).multiply(this.tiLe); }
  // một bước mô phỏng 1/60 s tại giờ t
  buoc(dx, t, dau) {
    const s = dx.luc(t), J = s.J, dt = 1 / 60; for (const b of ['L', 'R']) { const D = phangDang(DANG_TAY[s.P['k' + b]] || DANG_TAY.long), A = this.tay[b], k = dau ? 1 : 1 - Math.exp(-dt * (s.P['k' + b] === 'nam' ? 15 : 9)); this.tay0[b] = [...A]; for (let i = 0; i < A.length; i++) A[i] += (D[i] - A[i]) * k; }
    this.datXuong(J, this.tay); const M = this.dau.g.matrix, gio = (this.S.gioNen || [0, 0, 0]).map((g, i) => g + (i === 1 ? 0 : .12 * nhieu(t * .7, i * 9))); if (dau) this.toc.khoiDong(M, J.Qd); this.toc.buoc(dt, M, J.Qd, this.K.X.vatCanTren(), gio, t);
    if (this.vai.length) { const vc = this.vatCanChan(J); for (const v of this.vai) { if (dau) v.khoiDong(J); v.buoc(dt, vc, gio, J); } }
  }
  // vật cản cho váy, tà áo: đùi, cẳng chân, hông theo đúng lưới (gối đã kéo thẳng)
  vatCanChan(J) { const k = this.K.k, v = this.F.v, c = Math.sqrt(v.chan), a = [], them = (A, B, r) => a.push([A.x, A.y, A.z, B.x, B.y, B.z, r * k]), rong = this.hs.quan?.loai === 'ongrong' && !this.hs.vay; for (const s of ['L', 'R']) { const G = this.K.goi(s, J); them(J['hg' + s], G, (rong ? .104 : .094) * c); them(G, J['mc2' + s], (rong ? .114 : .060) * c); } const b = V(0, -.05 * k, -.028 * k).applyQuaternion(J.Qh).add(J.hong); them(b, V(0, .04 * k, 0).applyQuaternion(J.Qh).add(J.hong), .118 * (v.hong[0] / .146)); return a; }
  // chạy mô phỏng tới t. Trạng thái chỉ phụ thuộc (t, tDau): khởi động từ tDau bằng chính động tác nửa giây trước đó
  chay(dx, t, tDau) { const H = 60; if (this.dx !== dx || this.bd !== tDau || this.n == null || t < tDau + (this.n - 1) / H - 1e-9) { this.dx = dx; this.bd = tDau; const t0 = Math.max(0, tDau - .5), m = Math.round((tDau - t0) * H); for (let i = 0; i < 40; i++) this.buoc(dx, t0, i === 0); for (let i = 1; i <= m; i++) this.buoc(dx, t0 + i / H, 0); this.n = 0; } while (tDau + this.n / H < t - 1e-9) { this.n++; this.buoc(dx, tDau + this.n / H, 0); } return cl(1 - (tDau + this.n / H - t) * H); }
  dung(dx, t, tDau = 0) {
    const al = this.chay(dx, t, tDau), s = dx.luc(t), J = s.J; this.g.visible = !s.an; if (s.an) return s;
    const D = {}; for (const b of ['L', 'R']) { const a = this.tay0[b], c = this.tay[b], d = D[b] = a.map((v, i) => lerp(v, c[i], al)); for (let n = 0; n < 4; n++) { d[n * 4] += .020 * nhieu(t * .45 + n * 3.1, n + (b === 'L' ? 20 : 30)) + (s.run || 0) * .05 * nhieu(t * 11, n + (b === 'L' ? 50 : 60)); d[n * 4 + 2] += .025 * nhieu(t * .4 + n * 1.7, n + 70); } }
    this.datXuong(J, D); this.dau.dat(s.net, s.nhin, s.chop, s.khau, t, this.Mn0); this.toc.ve(this.dau.g.matrix, J.Qd, al); for (const v of this.vai) v.ve(al); this.dau.uM.uSang.value = this.sangMat(J); return s;
  }
  // mức sáng quanh mặt, để điểm phản quang trong mắt không sáng rực khi người đứng trong tối
  sangMat(J) { let r = this.g; while (r.parent) r = r.parent; if (!this.den || this.denN !== r.children.length) { this.den = []; this.denN = r.children.length; r.traverse(o => o.isLight && this.den.push(o)); } let E = 0; const a = V(), b = V(); for (const d of this.den) { if (!d.visible || !d.intensity) continue; let p = d.parent, an = 0; while (p) { if (!p.visible) an = 1; p = p.parent; } if (an) continue; if (d.isHemisphereLight) E += d.intensity * .25; else if (d.isDirectionalLight) E += d.intensity * .30; else { d.getWorldPosition(a); const q = a.distanceToSquared(J.dau); let k = d.intensity / (q + .2) * .30; if (d.isSpotLight) { d.target.getWorldPosition(b).sub(a).normalize(); const c = b.dot(a.clone().subVectors(J.dau, a).normalize()); k *= cl((c - Math.cos(d.angle * 1.15)) / .1, .06, 1); } E += k; } } return cl(.06 + E * .55, .06, 1); }
  xoa() { this.g.removeFromParent(); }
}
