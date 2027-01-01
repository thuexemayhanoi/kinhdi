// HT01 — CÁNH CỬA THỨ HAI: mọc trên mảng tường trống, giống hệt cửa thật vì dùng lại chính lưới của VD01.
// Giai đoạn theo `hien` 0..1: 0–.35 ố hiện đường viền cửa · .30–.72 khung lồi ra khỏi mặt tường · .55–.92 cánh và ván ô lồi ra, màu giấy ngả dần sang màu sơn · .85–1 núm nhô ra.
// ts: { dat: [x,y,z,yaw] như đạo cụ cửa, cua: thông số VD01, hien: [[t,0..1]] (giờ cảnh; thiếu thì cửa có sẵn), tay: [[t,độ]], goc: [[t,độ]] (độ dương = hé ra hành lang, sau cánh là bóng đen), mauTuong }
import { THREE, cl, ss, lerp } from '../hinh/nen.js';
import { lucKhoa } from '../do-vat/tien-ich.js';
import { luoi, veVan, son } from '../hinh/vat-lieu.js';
import CUA from '../do-vat/cua.js';
const RAD = Math.PI / 180, mac = { dat: [0, 0, .02, 0], mauTuong: '#8d9681' }, macCua = { rong: .86, cao: 2.04, tayCao: 1.0 };
export const SAU = .085;   // quãng lồi của khung, cánh từ trong tường ra (m)
// trạng thái thuần số ở u (tiến độ 0..1 của hiện tượng) và t (giờ cảnh); không cần WebGL
export function luc(u, t, ts = {}) {
  const co = u >= 0 && u <= 1, h = co ? cl(lucKhoa(ts.hien, t) ?? 1) : 0;
  return { hien: h, o: ss(0, .30, h) * (1 - .0 * h), khung: ss(.30, .72, h), canh: ss(.55, .92, h), num: ss(.85, 1, h), son: ss(.50, .96, h), tay: co ? lucKhoa(ts.tay, t) ?? 0 : 0, goc: h >= 1 ? lucKhoa(ts.goc, t) ?? 0 : 0, thay: h > .02 };
}
// điểm trên cửa theo tọa độ thế giới: tay, mep, khe, matTruoc
export function diem(ten, tt, ts = {}) { const d = { ...mac, ...ts }.dat, q = CUA.diem(ten, { goc: -(tt.goc || 0), tay: tt.tay || 0 }, ts.cua || {}), a = (d[3] || 0) * RAD, x = ([X, Y, Z]) => [X * Math.cos(a) + Z * Math.sin(a), Y, -X * Math.sin(a) + Z * Math.cos(a)], p = x(q.p); return { p: [p[0] + d[0], p[1] + d[1], p[2] + d[2]], truc: q.truc && x(q.truc), phap: q.phap && x(q.phap) }; }
// hộp bao trong thế giới, để QA đo diện tích thay đổi trên khung hình
export function hop(ts = {}) { const o = { ...macCua, ...(ts.cua || {}) }, d = { ...mac, ...ts }.dat, a = (d[3] || 0) * RAD; return [[-.086, 0], [o.rong + .086, 0], [o.rong + .086, o.cao + .086], [-.086, o.cao + .086]].map(([x, y]) => [d[0] + x * Math.cos(a), d[1] + y, d[2] - x * Math.sin(a)]); }
export default {
  ma: 'HT01', ten: 'Cánh cửa thứ hai', phamVi: 'tuong', doVao: ['hien', 'tay', 'goc'], luc, diem, hop,
  dung(S, ts) {
    const o = { ...mac, ...ts }, c = { ...macCua, ...(ts.cua || {}) }, g = new THREE.Group(), q = new THREE.Group(), K = CUA.dung(S, ts.cua || {}), W = c.rong, H = c.cao; g.position.set(o.dat[0], o.dat[1], o.dat[2]); g.rotation.y = (o.dat[3] || 0) * RAD; g.add(q); q.add(K.g);
    // vật liệu của VD01 là bản dùng chung: chép riêng để đổi màu mà không đụng cửa thật
    const chep = new Map(), sua = m => { if (!chep.has(m)) { const n = m.clone(); n.userData.goc = m.color.clone(); chep.set(m, n); } return chep.get(m); }; K.g.traverse(m => { if (m.isMesh) m.material = sua(m.material); });
    const canh = K.g.children[0], [n1, n2] = canh.children.filter(x => x.isGroup), khung = K.g.children.slice(-3), ban = K.g.children.slice(1, -3), tuong = new THREE.Color(o.mauTuong);
    // vết ố viền cửa dán sát tường
    const D = o.dat[2], vet = veVan('ht01-vet', 512, 1024, (x, w, h) => { x.clearRect(0, 0, w, h); const k = w / 1.24, X = m => w / 2 + m * k, Y = m => h - (m + .0) * k * (h / w) * (1.24 / 2.48); const net = (a, b, ca, cb, d, mo, al) => { x.filter = `blur(${mo}px)`; x.strokeStyle = `rgba(46,28,10,${al})`; x.lineWidth = d; x.strokeRect(X(a), Y(cb), X(b) - X(a), Y(ca) - Y(cb)); }; net(-.475, .475, -.1, 2.085, 30, 13, .55); net(-.475, .475, -.1, 2.085, 9, 3, .75); net(-.43, .43, -.1, 2.04, 5, 2, .6); for (const [a, b] of [[.13, .5], [.72, 1.3], [1.52, 1.9]]) for (const s of [[-.325, -.055], [.055, .325]]) net(s[0], s[1], a, b, 7, 5, .38); x.filter = 'blur(10px)'; x.fillStyle = 'rgba(60,38,16,.20)'; x.fillRect(X(-.45), Y(2.06), X(.45) - X(-.45), Y(0) - Y(2.06)); x.filter = 'none'; });
    const mv = new THREE.MeshStandardMaterial({ map: vet, color: vet ? '#fff' : '#5b452a', transparent: true, opacity: 0, depthWrite: false, roughness: .9, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); const v = luoi(g, new THREE.PlaneGeometry(1.24, 2.48), mv, [W / 2, 1.24, -D + .002], null, 0);
    const den = luoi(q, new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ color: '#020203' }), [W / 2, H / 2, -D + .004], null, 0); den.visible = false;
    return {
      g, cap(u, t, co = true) {
        const s = luc(co ? cl(u) : -1, t, ts); g.visible = co && s.thay; if (!g.visible) return s;
        mv.opacity = s.o * (1 - .75 * s.khung); v.visible = mv.opacity > .01; K.g.visible = s.khung > .001;
        for (const k of khung) k.position.z = -.05 - SAU * (1 - s.khung); canh.position.z = -SAU * .6 * (1 - s.canh); canh.visible = s.canh > .001; for (const b of ban) b.visible = s.canh > .9;
        n1.scale.setScalar(Math.max(.001, lerp(.55, 1, s.num))); n1.position.z = -.075 * (1 - s.num); n2.visible = false; for (const m of chep.values()) m.color.copy(tuong).lerp(m.userData.goc, s.son);
        K.cap({ goc: -s.goc, tay: s.tay }); den.visible = s.goc > .05; return s;
      },
    };
  },
};
