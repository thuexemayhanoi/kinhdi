// BC11 — NHÀ NHẬT CŨ BAN ĐÊM (JP01). Phòng sáu chiếu mở ra hành lang gỗ, máy đứng ngoài vườn nhìn qua hiên vào.
// Trục sáng: trăng ở sau nhà → cửa sổ giấy kéo mở → ghế → chiếu → ngưỡng cửa → sàn hành lang. Ghế quay 112° (hơi quay lưng ra cửa): bóng nhìn nghiêng mà nan lưng ghế vẫn hở, không thành một vệt đen.
// Hệ trục: phòng x ±1.82, z 0…−2.73; hành lang z 0…1.10 chạy dọc x ±4.55; vườn z > 1.10.
import { THREE, hatGiong } from '../hinh/nen.js';
import { luoi, hop, tru, kimLoai, phatSang, veVan, son } from '../hinh/vat-lieu.js';
import { bo, goCot, goVan, goMon, chieu, tuongDat, giay, canhCua, sonDen, giayFusuma } from './BC11-chung.js';
import { donNhom } from './BC01-phu.js';
const X = 1.82, Z = -2.73, KAMOI = 1.80, TRAN = 2.40, HL = 1.10, D = 4.55, GHE = [.10, 0, -1.72, 112];
// hướng trăng: mỗi mét đi về phía máy thì hạ .60 m, lệch phải .05 m
const TR = [.05, -.60, 1], NG = [GHE[0], .62, GHE[2]], XA = 7.2, trang = [NG[0] - TR[0] * XA, NG[1] - TR[1] * XA, NG[2] - TR[2] * XA];
const phongNen = (k = .62) => { const map = veVan('BC11-dem', 1024, 512, (x, w, h) => { const r = hatGiong(5), g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#31486b'); g.addColorStop(.55, '#22334c'); g.addColorStop(1, '#0c131c'); x.fillStyle = g; x.fillRect(0, 0, w, h); const m = x.createRadialGradient(w * .5, h * .1, 0, w * .5, h * .1, w * .42); m.addColorStop(0, 'rgba(170,196,232,.55)'); m.addColorStop(1, 'rgba(120,150,200,0)'); x.fillStyle = m; x.fillRect(0, 0, w, h); for (let k = 0; k < 3; k++) for (let i = 0; i < 13; i++) { const X0 = r() * w, W = 3 + k * 3 + r() * 4, b = (r() - .5) * 60, c = ['24,38,56', '13,22,32', '6,10,15'][k]; x.strokeStyle = `rgba(${c},${.55 + k * .2})`; x.lineWidth = W; x.beginPath(); x.moveTo(X0, h); x.quadraticCurveTo(X0 + b * .2, h * .5, X0 + b, 0); x.stroke(); for (let j = 0; j < 20; j++) { const Y = r() * h * .8, a = (r() > .5 ? 0 : Math.PI) + (r() - .2) * .9 * (r() > .5 ? 1 : -1), L = 20 + r() * 46, px = X0 + b * (1 - Y / h); x.fillStyle = `rgba(${c},${.6 + k * .15})`; x.beginPath(); x.moveTo(px, Y); x.quadraticCurveTo(px + Math.cos(a) * L * .5, Y + Math.sin(a) * L * .5 - 5, px + Math.cos(a) * L, Y + Math.abs(Math.sin(a)) * L + 8); x.quadraticCurveTo(px + Math.cos(a) * L * .5, Y + Math.sin(a) * L * .5 + 5, px, Y); x.fill(); } } }); const m = phatSang('#ffffff', k); m.map = map; if (!map) m.color.set('#22334c'); return m; };
const tranhCuon = () => { const map = veVan('BC11-cuon', 256, 768, (x, w, h) => { const r = hatGiong(17); x.fillStyle = '#4b4636'; x.fillRect(0, 0, w, h); x.fillStyle = '#b7ab8a'; x.fillRect(26, 120, w - 52, h - 220); x.strokeStyle = 'rgba(28,25,20,.85)'; x.lineCap = 'round'; for (const [a, b, c, d, l] of [[92, 210, 160, 200, 15], [126, 180, 120, 330, 17], [74, 290, 178, 276, 12], [120, 300, 70, 410, 13], [126, 320, 186, 400, 15], [100, 470, 168, 462, 11], [132, 440, 130, 580, 16], [84, 560, 178, 552, 14]]) { x.lineWidth = l; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo((a + c) / 2 + r() * 12, (b + d) / 2 - 9, c, d); x.stroke(); } x.fillStyle = 'rgba(120,34,24,.8)'; x.fillRect(172, 604, 20, 20); for (let i = 0; i < 500; i++) { x.fillStyle = 'rgba(70,48,20,.14)'; x.fillRect(r() * w, r() * h, 2, 3); } }); return new THREE.MeshStandardMaterial({ color: '#cfc8b6', map, roughness: .9 }); };
export default {
  ma: 'BC11', ten: 'Nhà Nhật cũ ban đêm', nen: 'go', vang: 'nha-go-nhat', kich: [-D, D, Z, HL], truongPhai: 'nhat',
  nenVung: [[-X, Z, X, -.05, 'chieu'], [-D, -.05, D, HL, 'go']],
  den: {
    trang: { loai: 'chum', p: trang, den: NG, mau: '#a9c6f2', cuong: 11, tam: 14, giam: 0, canGan: 5, goc: 15.5, mem: .25, bong: 1, boBong: 2048, lechBong: -.0008, lechPhap: .006, mep: 2.4 },
    vuon: { loai: 'huong', p: [-3, 1.5, 7], den: [0, .4, 0], mau: '#7d9cc9', cuong: 1.1 },
    nen: { loai: 'bau', mau: '#3f4e66', dat: '#5f5a50', cuong: 2.7 },
    // ánh trăng dội từ mảng chiếu sáng lên mặt người đứng cạnh; chiếu ngược lên nên không làm nhạt bóng trên sàn
    doi: { loai: 'chum', p: [.05, .03, -.95], den: [-.25, 2, -1.15], mau: '#b9c6b0', cuong: .9, tam: 3.4, giam: 1.2, goc: 80, mem: 1 },
  },
  vat: {
    cuaTruot: { loai: 'VD31', dat: [0, 0, .018, 0], ts: { kieu: 'shoji', seed: 3, koshi: .58, mo: .87 } },
    cuaTruotTrai: { loai: 'VD31', dat: [0, 0, .018, 0], ts: { kieu: 'shoji', seed: 4, koshi: .58, chieu: -1, mo: .87 } },
    ghe: { loai: 'VD30', dat: GHE },
    andon: { loai: 'VD32', dat: [2.45, 0, .27, 8] }, furin: { loai: 'VD36', dat: [-1.05, 1.98, 1.04, 0] }, guoc: { loai: 'VD42', dat: [-.12, -.24, 1.40, 186] }, hoanh: { loai: 'VD44', dat: [.9, 2.02, -2.665, 0] },
  },
  can: [
    [-X - .6, Z - .12, X + .12, Z, 0, TRAN], [-X - .7, Z, -X - .55, -.05, 0, TRAN], [-X - .55, Z, -X, -.86, 0, .12], [-X - .55, -.96, -X, -.05, 0, TRAN], [X, Z, X + .12, -.05, 0, TRAN],
    [-X - .06, -.06, -.91, .035, 0, KAMOI], [.91, -.06, X + .06, .035, 0, KAMOI], [-D, -.08, -X - .05, .05, 0, TRAN], [X + .05, -.08, D, .05, 0, TRAN], [-D - .12, 0, -D, HL, 0, TRAN], [D, 0, D + .12, HL, 0, TRAN],
    ...[-3.64, -X, X, 3.64].map(x => [x - .055, HL - .11, x + .055, HL, 0, TRAN]), [2.33, .15, 2.57, .39, 0, .47],
  ],
  diem: {
    cua: [0, 1.2, 0], vaoCua: [-.35, 0, -.35], sauGhe: [-.67, 0, -1.42], ngoaiCua: [-.74, 0, .66], hlTrai: [-3.3, 0, .60], hlPhai: [3.2, 0, .68], giuaPhong: [.1, .8, -1.5], bongDau: [.5, 0, .25], cuaSo: [0, 1.25, Z], tokonoma: [-2.3, 1.2, -1.8], andon: [2.45, .3, .27], vuon: [0, 1.2, 4],
  },
  // nguoc, san: nhìn từ trong phòng ra, bóng đứng thẳng nên người xem đọc ra người ngồi ngay; tinh, sanNgoai: bóng lộn ngược, đọc chậm hơn
  may: {
    tinh: { khoa: [[0, 1.55, 1.62, 4.95, -.02, .68, -.9, 31, 0]], e: 'deu', lac: 0 },
    hanhLang: { khoa: [[0, -3.9, 1.5, .85, .9, .45, .0, 36, 0]], e: 'deu', lac: 0 },
    nguoc: { khoa: [[0, .86, 1.9, -2.66, .13, .46, .08, 46.5, 0]], e: 'deu', lac: 0 },
    san: { khoa: [[0, .78, 2.25, -2.05, .28, .0, -.12, 48, 0]], e: 'deu', lac: 0 },
    sanNgoai: { khoa: [[0, 1.05, 2.02, 2.15, .30, .0, -.62, 40, 0]], e: 'deu', lac: 0 },
  },
  // Vùng để QA đo độ rõ của bóng người (JP01, ghế đứng yên). hop: hộp thế giới [x0,y0,z0,x1,y1,z1]; san: đa giác [x,z] trên mặt sàn y = 0.
  // bong và nen cùng chất liệu, cùng trong mảng trăng: trước khi bóng hiện hai vùng sáng gần bằng nhau, sau đó bong phải tối hẳn. `dau` trên ván, `than` trên chiếu.
  vungNhin: {
    ghe: { vat: 'ghe', diem: ['lungL', 'lungR', 'tayVinL', 'tayVinR', 'ngoi'], hop: [-.42, 0, -2.16, .58, 1.1, -1.28] },
    bong: { dau: { san: [[.13, .23], [.29, .23], [.29, .47], [.13, .47]] }, than: { san: [[.03, -.28], [.15, -.28], [.15, -.10], [.03, -.10]] } },
    nen: { dau: { san: [[.36, .23], [.52, .23], [.52, .47], [.36, .47]] }, than: { san: [[.34, -.28], [.46, -.28], [.46, -.10], [.34, -.10]] } },
  },
  xoa: donNhom,   // xoa(nhóm do dung() trả về)
  dung() {
    const g = new THREE.Group(), cot = bo(goCot('#5b4534', 21)), xa = bo(goCot('#4b382b', 22), 50), tr = bo(goVan('#5d4837', 23), 80), dat = tuongDat('#9a9077', 1, [1.2, .8]), dat2 = tuongDat('#8a8068', 2, [1.5, .8]), T = (s, p, m = dat) => hop(g, s, m, p);
    // —— chiếu sáu tấm, ray cửa, sàn hành lang ——
    [[-.91, -2.275, 0], [.91, -2.275, 0], [-1.365, -.91, 1], [1.365, -.91, 1], [0, -1.365, 0], [0, -.455, 0]].forEach(([x, z, d], i) => chieu(g, x, z, d, i));
    for (let i = 0; i < 5; i++) { const q = new THREE.PlaneGeometry(1.82, HL + .02).rotateX(-Math.PI / 2); luoi(g, q, goMon(), [-3.64 + i * 1.82, 0, HL / 2 + .035], i % 2 ? [0, Math.PI, 0] : null, 0); } xa.them([D * 2, .05, .10], [0, -.022, 0]); xa.them([D * 2, .20, .05], [0, -.10, HL + .02]); for (const z of [-.018, .018]) xa.them([X * 2, .004, .006], [0, .004, z]);
    // —— tường sau và cửa sổ giấy: bốn cánh, hai cánh giữa kéo sang hai bên ——
    const C0 = .52, C1 = 1.90, CW = 1.6; T([X * 2 + .2, C0, .09], [0, C0 / 2, Z - .045]); T([X * 2 + .2, .9, .09], [0, C1 + .45, Z - .045]); for (const s of [-1, 1]) T([X - CW + .05, C1 - C0, .09], [s * (X + CW) / 2, (C0 + C1) / 2, Z - .045]);
    xa.them([CW * 2 + .16, .045, .15], [0, C0 - .005, Z - .03]); xa.them([CW * 2 + .16, .05, .13], [0, C1 + .02, Z - .03]); for (const s of [-1, 1]) xa.them([.06, C1 - C0, .13], [s * (CW + .03), (C0 + C1) / 2, Z - .03]);
    for (const s of [-1, 1]) for (const k of [0, 1]) { const c = canhCua({ loai: 'shoji', rong: .80, cao: C1 - C0 - .045, koshi: 0, cot: 4, hang: 6, seed: 5 + k + (s + 1), sang: .34, mau: '#4f3c2e', day: .026 }); c.position.set(s * 1.2, C0 + .02, Z - .055 + k * .034); if (!k) c.position.x = s * 1.2; else c.position.x = s > 0 ? .99 : -1.185; g.add(c); }
    const nen = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5), phongNen()); nen.position.set(0, 1.7, Z - 3.2); g.add(nen);
    // —— tokonoma bên trái: bệ cao, thềm sơn đen, cột tròn để vỏ, tranh cuộn ——
    const xT = -X - .55; T([.08, TRAN, 2.8], [xT - .04, TRAN / 2, Z / 2], dat2); T([.55, TRAN, .08], [-X - .275, TRAN / 2, -.90], dat2); T([.09, TRAN, .9], [-X - .045, TRAN / 2, -.45]); hop(g, [.58, .10, 1.77], goVan('#4a3324', 27), [-X - .27, .05, -1.82]); hop(g, [.055, .115, 1.77], sonDen(), [-X + .005, .0575, -1.82]); T([.06, .5, 1.80], [-X, TRAN - .25, -1.82]); const cb = tru(g, .046, .052, TRAN, goCot('#6d5138', 29), [-X, TRAN / 2, -.915]); cb.rotation.y = .6;
    const cu = luoi(g, new THREE.PlaneGeometry(.36, 1.08), tranhCuon(), [xT + .012, 1.36, -1.72], [0, Math.PI / 2, 0]); cu.castShadow = false; for (const y of [.815, 1.905]) tru(g, .011, .011, .42, sonDen(), [xT + .018, y, -1.72], [Math.PI / 2, 0, 0]);
    const lo = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.045, 0], [.062, .05], [.058, .11], [.026, .17], [.020, .21], [.028, .235]].map(p => new THREE.Vector2(...p)), 24), son('#3b4742', { nham: .28, cu: .5, seed: 8 })); lo.position.set(-X - .27, .10, -2.25); lo.castShadow = lo.receiveShadow = true; g.add(lo); const canh = goCot('#2c211a', 30); for (const [a, b, l] of [[.10, .25, .42], [-.28, -.1, .34], [.45, .5, .22]]) { const q = tru(g, .0018, .004, l, canh, [-X - .27 + Math.sin(b) * l / 2, .33 + Math.cos(a) * l / 2, -2.25 + Math.sin(a) * l / 2], [a, 0, -b], 1, 6); q.castShadow = true; }
    // —— vách phải: ba cánh fusuma khép ——
    T([.09, .62, 2.73], [X + .045, TRAN - .29, Z / 2], dat2); for (let i = 0; i < 3; i++) { const c = canhCua({ loai: 'fusuma', rong: .92, cao: KAMOI, seed: 2 + i }); c.rotation.y = -Math.PI / 2; c.position.set(X + .012 + (i % 2) * .03, 0, -.455 - i * .91); g.add(c); }
    // —— xà, nageshi, trần ván nẹp mảnh ——
    for (const [x, z] of [[-X, 0], [X, 0], [X, Z]]) cot.them([.105, TRAN, .105], [x, TRAN / 2, z]); for (const z of [0, Z + .03]) xa.them([X * 2, .10, .07], [0, 1.95, z + (z ? 0 : -.035)]); xa.them([.05, .10, 2.73], [X - .01, 1.95, Z / 2]); xa.them([X * 2, .055, .10], [0, KAMOI + .028, 0]);
    for (let i = 0; i < 8; i++) tr.them([.455, .012, 3.1], [-X - .2 + .2275 + i * .505, TRAN + .006 + (i % 2) * .003, Z / 2]); hop(g, [5, .05, 3.3], sonDen(), [0, TRAN + .05, Z / 2]); for (let i = 0; i < 7; i++) xa.them([X * 2, .022, .022], [0, TRAN - .012, -.25 - i * .39]);
    // ranma trên cửa: khung giấy thấp
    T([.98, .44, .06], [-1.33, 2.19, 0]); T([.98, .44, .06], [1.33, 2.19, 0]); { const c = canhCua({ loai: 'shoji', rong: 1.68, cao: .40, koshi: 0, cot: 14, hang: 2, seed: 9, mau: '#4f3c2e' }); c.position.set(0, 2.0, 0); g.add(c); } xa.them([X * 2, .05, .10], [0, 2.43, 0]);
    // —— cửa trước: hai cánh ngoài đứng yên (hai cánh giữa là đạo cụ) ——
    for (const s of [-1, 1]) { const c = canhCua({ loai: 'shoji', rong: .91, cao: KAMOI, koshi: .58, seed: 6 + s }); c.position.set(s * 1.365, 0, -.018); g.add(c); }
    // —— hành lang: vách hai bên, phòng kế bên đóng kín, trần, đầu hồi ——
    for (let i = 0; i < 3; i++) { const c = canhCua({ loai: 'shoji', rong: .90, cao: KAMOI, seed: 11 + i }); c.position.set(-X - .50 - i * .90, 0, (i % 2) * .034 - .018); g.add(c); } T([2.73, .62, .07], [-X - 1.365, 2.11, 0]); hop(g, [2.73, 1.9, .03], sonDen(), [-X - 1.365, .95, -.12]); xa.them([2.73, .055, .10], [-X - 1.365, KAMOI + .028, 0]);
    T([2.73, TRAN, .07], [X + 1.365, TRAN / 2, -.005], tuongDat('#948a70', 3, [1.3, 1])); const lam = bo(goVan('#4c382a', 24), 120); for (let i = 0; i < 11; i++) lam.them([.243, .78, .012], [X + .18 + i * .248, .39, .036 + (i % 2) * .004]); xa.them([2.73, .045, .035], [X + 1.365, .80, .045]); lam.xong(g);
    for (const x of [-3.64, 3.64]) cot.them([.10, TRAN, .10], [x, TRAN / 2, 0]); for (const s of [-1, 1]) { const b = bo(goVan('#4e3b2d', 25), 140 + s); for (let i = 0; i < 5; i++) b.them([.03, TRAN, .224], [s * (D + .015 + (i % 2) * .004), TRAN / 2, .11 + i * .226]); b.xong(g); xa.them([.05, .05, HL], [s * (D - .01), 1.84, HL / 2]); }
    for (let i = 0; i < 5; i++) tr.them([D * 2, .012, .25], [0, 2.335 - i * .012, .15 + i * .245]); for (let i = 0; i < 11; i++) xa.them([.03, .035, HL + .1], [-D + i * .91, 2.30, HL / 2 + .05], [.05, 0, 0]);
    // —— hiên: cột ngoài, xà, mái đua, thềm đá ——
    for (const x of [-3.64, -X, X, 3.64]) cot.them([.10, TRAN + .4, .10], [x, TRAN / 2 - .2, HL - .055]); xa.them([D * 2, .14, .09], [0, 2.06, HL - .055]); xa.them([D * 2, .035, .09], [0, -.0, HL - .05]); tr.them([D * 2, .03, 1.2], [0, 2.10, HL + .55], [.20, 0, 0]);
    const da = son('#4a4d4c', { nham: .92, cu: 1, seed: 14 }), dd = son('#1d211c', { nham: 1, cu: 1, seed: 15, lap: [5, 3] }); const sd = luoi(g, new THREE.PlaneGeometry(14, 7).rotateX(-Math.PI / 2), dd, [0, -.46, 4.6], null, 0); sd.castShadow = false; hop(g, [1.1, .22, .42], da, [-.15, -.35, 1.42]);
    // vườn đêm: hàng tre xa, rào tre thấp, bụi cây, để góc nhìn từ trong phòng ra không phải là khoảng đen
    const vuon = new THREE.Mesh(new THREE.PlaneGeometry(26, 6), phongNen(.30)); vuon.position.set(0, 2.1, 8.4); vuon.rotation.y = Math.PI; g.add(vuon); for (const s of [-1, 1]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), phongNen(.22)); v.position.set(s * 9.5, 2.1, 5.2); v.rotation.y = -s * Math.PI / 2; g.add(v); }
    const rao = bo(goCot('#5d5a42', 26), 200); for (let i = 0; i < 46; i++) rao.them([.05, 1.15 + (i % 3) * .03, .03], [-8.1 + i * .36, .10, 7.2 + (i % 2) * .05]); for (const y of [.05, .5]) rao.them([17, .05, .05], [0, y, 7.16]); rao.xong(g, 0);
    const la = new THREE.MeshStandardMaterial({ color: '#2c3a2c', roughness: 1, flatShading: true }), rr = hatGiong(9); for (let i = 0; i < 13; i++) { const R = .28 + rr() * .4, q = new THREE.IcosahedronGeometry(R, 2), p = q.attributes.position; for (let j = 0; j < p.count; j++) { const k = 1 + .22 * Math.sin(p.getX(j) * 31 + i) * Math.cos(p.getY(j) * 27) ; p.setXYZ(j, p.getX(j) * k, p.getY(j) * k * .8, p.getZ(j) * k); } q.computeVertexNormals(); const x = -7 + i * 1.15 + rr() * .5; luoi(g, q, la, [x, -.3 + R * .5, 6.3 + rr() * .7 + (Math.abs(x) < 2.4 ? .3 : -.6)], null, 0); }
    // dây đèn cũ đã tắt giữa phòng
    tru(g, .003, .003, .36, kimLoai('#1a1816', { nham: .8 }), [-.55, TRAN - .18, -1.35], null, 1, 6); const ch = new THREE.Mesh(new THREE.ConeGeometry(.17, .085, 28, 1, true), new THREE.MeshStandardMaterial({ color: '#77807c', roughness: .5, side: THREE.DoubleSide })); ch.position.set(-.55, 2.04, -1.35); ch.castShadow = true; g.add(ch); luoi(g, new THREE.SphereGeometry(.032, 14, 10), son('#b9b5a6', { nham: .3 }), [-.55, 1.985, -1.35]);
    cot.xong(g); xa.xong(g); tr.xong(g); return g;
  },
};
