// BC12 — HÀNH LANG NHÀ TRỌ CŨ. Dài 15 m, rộng 1,56 m, cửa fusuma hai bên, thảm đỏ mòn, lồng đèn treo thưa nên có khoảng tối xen khoảng sáng.
// Hệ trục: x ±.78; z từ 1.2 (đầu gần máy) tới −13.8 (cửa sổ giấy cuối hành lang có trăng). Phòng `cuaTruot` là phòng thứ hai bên phải, mở ra được, bên trong tối.
import { THREE, hatGiong } from '../hinh/nen.js';
import { luoi, hop, tru, veVan, son, kimLoai } from '../hinh/vat-lieu.js';
import { bo, goCot, goVan, goMon, tuongDat, canhCua, chieu, sonDen } from './BC11-chung.js';
import { donNhom } from './BC01-phu.js';
const R = .78, Z0 = 1.2, Z1 = -13.8, H = 2.36, KA = 1.80, P = 3.0;   // P: bước phòng
const tam = i => -1.5 - i * P, MO = { i: 1, s: 1 };
const tham = () => { const map = veVan('BC12-tham', 256, 1024, (x, w, h) => { const r = hatGiong(41); x.fillStyle = '#8e3a34'; x.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { x.fillStyle = r() > .5 ? 'rgba(40,8,8,.20)' : 'rgba(255,190,160,.10)'; x.fillRect(r() * w, r() * h, 2, 2); } const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(.2, 'rgba(206,170,140,0)'); g.addColorStop(.5, 'rgba(206,170,140,.30)'); g.addColorStop(.8, 'rgba(206,170,140,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (const X of [8, w - 20]) { x.fillStyle = '#b08a4e'; x.fillRect(X, 0, 5, h); x.fillRect(X + 9, 0, 2, h); } for (let i = 0; i < 8; i++) { const X = r() * w, Y = r() * h, q = 20 + r() * 60, d = x.createRadialGradient(X, Y, 0, X, Y, q); d.addColorStop(0, 'rgba(24,6,6,.34)'); d.addColorStop(1, 'rgba(24,6,6,0)'); x.fillStyle = d; x.fillRect(0, 0, w, h); } }, { lap: [1, 5] }); return new THREE.MeshStandardMaterial({ color: map ? '#e2d4cc' : '#8e3a34', roughness: .96, map }); };
const bien = n => { const map = veVan('BC12-so' + n, 64, 160, (x, w, h) => { x.fillStyle = '#a88c62'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1c140e'; x.lineCap = 'round'; x.lineWidth = 7; const so = [1, 2, 3, 5][n % 4]; for (let i = 0; i < Math.min(so, 3); i++) { x.beginPath(); x.moveTo(16 - (i === so - 1 ? 4 : 0), 44 + i * 30); x.lineTo(48 + (i === so - 1 ? 4 : 0), 42 + i * 30); x.stroke(); } if (so === 5) { x.beginPath(); x.moveTo(34, 44); x.lineTo(24, 102); x.moveTo(44, 74); x.lineTo(44, 102); x.stroke(); } x.fillStyle = 'rgba(40,24,10,.25)'; for (let i = 0; i < 12; i++) x.fillRect(0, i * 13 + 3, w, 1); }); return new THREE.MeshStandardMaterial({ color: map ? '#d8ccb8' : '#a88c62', map, roughness: .7 }); };
export default {
  ma: 'BC12', ten: 'Hành lang nhà trọ cũ', nen: 'go', vang: 'hanh-lang-dai', kich: [-R, R, Z1, Z0], truongPhai: 'nhat', nenVung: [[-.36, Z1, .36, Z0, 'tham']],
  den: {
    gan: { loai: 'chum', p: [0, 1.875, -1.75], den: [0, 0, -1.9], mau: '#ffb066', cuong: 5.5, tam: 6, giam: 1.3, goc: 82, mem: .95, bong: 1, lechPhap: .014 },
    trang: { loai: 'chum', p: [1.6, 4.4, -18.6], den: [0, 0, -11.6], mau: '#a6c3f0', cuong: 7, tam: 15, giam: 0, canGan: 3, goc: 13, mem: .3, bong: 1, lechPhap: .01 },
    nen: { loai: 'bau', mau: '#5a667c', dat: '#4a382c', cuong: 1.55 },
  },
  vat: {
    cuaTruot: { loai: 'VD31', dat: [R + .03, 0, tam(MO.i), -90], ts: { kieu: 'fusuma', seed: 22, mo: 0, mau: '#3a2a20' } },
    longDen1: { loai: 'VD43', dat: [0, H - .03, -1.75, 0], ts: { cuong: 1.5, tam: 3.6 } }, longDen2: { loai: 'VD43', dat: [0, H - .03, -7.75, 0], ts: { cuong: 3.4, tam: 5.5 } },
    guoc: { loai: 'VD42', dat: [-.57, 0, -1.55, 90] }, oGiay: { loai: 'VD41', dat: [.67, 0, -2.82, -90], ts: { nghieng: 6 } }, bupBe: { loai: 'VD37', dat: [-.64, .74, -5.95, 80] },
  },
  can: [
    [-R - .14, Z1, -R, Z0, 0, H], [R, tam(MO.i) + .90, R + .14, Z0, 0, H], [R, Z1, R + .14, tam(MO.i) - .90, 0, H], [-R, Z1 - .15, R, Z1, 0, H], [-R, Z0, R, Z0 + .1, 0, H], [-.78, -6.15, -.52, -5.75, 0, .76],
    [R, tam(1) - 1.35, R + 2.7, tam(1) - 1.25, 0, H], [R, tam(1) + 1.25, R + 2.7, tam(1) + 1.35, 0, H], [R + 2.6, tam(1) - 1.3, R + 2.72, tam(1) + 1.3, 0, H],
  ],
  diem: { dauGan: [0, 0, .5], giua: [0, 0, -6.6], truocCua: [.12, 0, tam(1) - .05], cuoi: [0, 0, -12.9], saLuong: [0, 0, -9.4], trongPhong: [R + 1.4, 0, tam(1)], cua: [R, 1.2, tam(1)], cuaSo: [0, 1.3, Z1], bupBe: [-.64, .95, -5.95] },
  may: {
    tinh: { khoa: [[0, -.14, 1.32, 1.05, .02, 1.02, -6, 36, 0]], e: 'deu', lac: 0 },
    cua: { khoa: [[0, -.58, 1.42, -2.35, .72, 1.05, -4.9, 42, 0]], e: 'deu', lac: 0 },
    nguoc: { khoa: [[0, .18, 1.5, -13.2, 0, 1.0, -6, 34, 0]], e: 'deu', lac: 0 },
    thap: { khoa: [[0, .30, .42, .9, -.05, .85, -5, 38, 0]], e: 'deu', lac: 0 },
  },
  xoa: donNhom,   // xoa(nhóm do dung() trả về)
  dung() {
    const g = new THREE.Group(), L = Z0 - Z1, zm = (Z0 + Z1) / 2, cot = bo(goCot('#563f2f', 51)), xa = bo(goCot('#473427', 52), 60), tr = bo(goVan('#57432f', 53), 90), dat = tuongDat('#a0937a', 7, [1.1, .5]), T = (s, p, m = dat, b = 1) => hop(g, s, m, p, null, b);
    for (let i = 0; i < 9; i++) luoi(g, new THREE.PlaneGeometry(1.84, R * 2).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), goMon(1.15), [0, 0, Z0 - .92 - i * 1.84 + .02], i % 2 ? [0, Math.PI, 0] : null, 0); const th = luoi(g, new THREE.BoxGeometry(.72, .008, L - .1), tham(), [0, .002, zm], null, 0); th.castShadow = false;
    for (const s of [-1, 1]) {
      xa.them([.07, .14, L], [s * (R + .01), .0, zm]); xa.them([.06, .10, L], [s * (R + .005), 1.95, zm]); xa.them([.09, .05, L], [s * (R + .03), KA + .025, zm]); T([.06, H - 2.0, L], [s * (R + .04), (H + 2.0) / 2, zm]);
      for (let i = 0; i < 5; i++) { const z = tam(i), mo = i === MO.i && s === MO.s; for (const k of [-1, 1]) { const zz = z - k * .455; if (mo && k > 0) continue; const c = canhCua({ loai: 'fusuma', rong: .92, cao: KA, seed: 20 + i * 2 + k + s, tranh: (i + (s > 0 ? 1 : 0)) % 3 ? 1 : 0 }); c.rotation.y = -s * Math.PI / 2; c.position.set(s * (R + .03 + (k < 0 ? .034 : 0)), 0, zz); g.add(c); const d = tru(c, .028, .028, .003, kimLoai('#5d4a2c', { nham: .5, kim: .7 }), [-s * k * -.36, .92, .013], [Math.PI / 2, 0, 0], 0); d.castShadow = false; }
        if (!mo) T([.03, KA, 1.9], [s * (R + .10), KA / 2, z], sonDen()); for (const k of [-1, 1]) cot.them([.10, H, .10], [s * (R + .035), H / 2, z + k * .965]);
        // giữa hai phòng: vách đất, chân vách ván, biển số phòng
        const zv = z - P / 2; if (zv > Z1 + .2) { T([.06, 1.9, P - 1.9], [s * (R + .04), .95, zv]); xa.them([.02, .04, P - 2.0], [s * (R + .005), .62, zv]); tr.them([.012, .6, P - 2.0], [s * (R + .008), .31, zv]); } hop(g, [.014, .24, .09], bien(i + (s > 0 ? 2 : 0)), [s * (R - .022), 1.52, z + .965]);
      }
      T([.06, 1.9, .55], [s * (R + .04), .95, .93]);
    }
    // trần ván, nẹp; đầu hồi cuối: cửa sổ giấy thấp, một cánh kéo hở cho trăng lọt
    for (let i = 0; i < 4; i++) tr.them([.42, .014, L], [-.63 + i * .42, H + .007 + (i % 2) * .003, zm]); hop(g, [2.2, .05, L + .4], sonDen(), [0, H + .06, zm]); for (let z = Z0 - .5; z > Z1; z -= 1.0) xa.them([R * 2, .035, .035], [0, H - .018, z]);
    T([R * 2, .72, .09], [0, .36, Z1 - .045]); T([R * 2, .5, .09], [0, H - .2, Z1 - .045]); xa.them([R * 2, .05, .16], [0, .73, Z1 - .03]); xa.them([R * 2, .05, .14], [0, 1.94, Z1 - .03]); { const c = canhCua({ loai: 'shoji', rong: .80, cao: 1.16, koshi: 0, cot: 4, hang: 6, seed: 27, sang: .5, mau: '#3c2c22' }); c.position.set(-.39, .76, Z1 - .06); g.add(c); const d = canhCua({ loai: 'shoji', rong: .80, cao: 1.16, koshi: 0, cot: 4, hang: 6, seed: 28, sang: .5, mau: '#3c2c22' }); d.position.set(-.26, .76, Z1 - .02); g.add(d); }
    const m = new THREE.MeshBasicMaterial({ color: '#22344f', toneMapped: false }), ng = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), m); ng.position.set(0, 2, Z1 - 1.6); g.add(ng); for (let i = 0; i < 5; i++) { const q = tru(g, .018, .026, 3.4, new THREE.MeshBasicMaterial({ color: '#0b121c' }), [.16 + i * .17, 1.5, Z1 - 1.1 - (i % 2) * .2], [0, 0, (i - 2) * .05], 0, 8); q.receiveShadow = false; }
    T([R * 2 + .3, H, .08], [0, H / 2, Z0 + .09]);
    // phòng mở được: chiếu, vách tối
    const X0 = R + .12, zr = tam(1), toi = tuongDat('#6c6552', 8, [1, 1]); for (const [x, z, d] of [[X0 + .46, zr - .0, 1], [X0 + 1.37, zr - .455, 0], [X0 + 1.37 + .0, zr + .455, 0]]) chieu(g, x + (d ? 0 : .46), z, d, 2); T([2.7, H, .08], [X0 + 1.3, H / 2, zr - 1.3], toi); T([2.7, H, .08], [X0 + 1.3, H / 2, zr + 1.3], toi); T([.08, H, 2.7], [X0 + 2.6, H / 2, zr], toi); hop(g, [2.7, .04, 2.7], sonDen(), [X0 + 1.3, H + .05, zr]); hop(g, [2.7, .04, 2.7], sonDen(), [X0 + 1.3, -.055, zr]);
    // kệ thấp có búp bê
    const ke = bo(goCot('#3c281c', 54), 9); ke.them([.25, .025, .40], [-.645, .728, -5.95]); for (const z of [-.17, .17]) for (const x of [-.10, .10]) ke.them([.025, .72, .025], [-.645 + x, .36, -5.95 + z]); ke.them([.21, .02, .34], [-.645, .30, -5.95]); ke.xong(g);
    cot.xong(g); xa.xong(g); tr.xong(g); return g;
  },
};
