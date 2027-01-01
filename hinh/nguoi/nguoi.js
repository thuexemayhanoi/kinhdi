// LƯỚI NGƯỜI — BẢN TẠM để thử lõi: viên nhộng theo xương. Bản thật do phần Người thay vào, giữ nguyên giao diện này.
import { THREE, V } from '../nen.js';
const UP = V(0, 1, 0);
export class Nguoi {
  constructor(S, hs) { this.S = S; this.hs = hs; this.g = new THREE.Group(); S.scene.add(this.g); this.m = {}; this.da = new THREE.MeshStandardMaterial({ color: hs.da || '#d8a98c', roughness: .7 }); this.ao = new THREE.MeshStandardMaterial({ color: '#55606e', roughness: .9 }); }
  ong(ten, a, b, r, m) { let o = this.m[ten]; const d = V().copy(b).sub(a), l = d.length(); if (!o) { o = this.m[ten] = new THREE.Mesh(new THREE.CapsuleGeometry(1, 1, 4, 10), m); o.castShadow = o.receiveShadow = true; this.g.add(o); } o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(UP, d.normalize()); o.scale.set(r, l / 3 + r * .6, r); }
  // dx: DienXuat; t: giờ cảnh; tDau: giờ bắt đầu phân cảnh (mốc khởi động mô phỏng vải, tóc)
  dung(dx, t, tDau) { const s = dx.luc(t), J = s.J; this.g.visible = !s.an; this.ong('than', J.hong, J.co, .12, this.ao); this.ong('dau', J.dau, V(0, .2, .02).applyQuaternion(J.Qd).add(J.dau), .09, this.da); for (const b of ['L', 'R']) { this.ong('ct' + b, J['vai' + b], J['khuyu' + b], .042, this.ao); this.ong('cg' + b, J['khuyu' + b], J['co_tay' + b], .034, this.ao); this.ong('bt' + b, J['co_tay' + b], V(0, 0, .13).applyQuaternion(J.Qtay[b]).add(J['co_tay' + b]), .022, this.da); this.ong('du' + b, J['hg' + b], J['goi' + b], .07, this.ao); this.ong('ca' + b, J['goi' + b], J['mc2' + b], .05, this.ao); this.ong('ba' + b, V(0, .035, -.05).applyQuaternion(J['Qf' + b]).add(J['ban' + b]), V(0, .03, .14).applyQuaternion(J['Qf' + b]).add(J['ban' + b]), .035, this.ao); } return s; }
  xoa() { this.g.removeFromParent(); }
}
