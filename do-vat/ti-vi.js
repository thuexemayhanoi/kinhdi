// TI VI ĐÈN HÌNH vỏ gỗ. Gốc ở giữa, sát sàn (kể cả chân), màn hình +z. track.nhieu: 0 tắt … 1 đầy tuyết; màn hình là nguồn sáng của cảnh.
import { THREE, hatGiong, h1, nhieu } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { go, hop, tru, kimLoai, luoi, son, veVan } from '../hinh/vat-lieu.js';
import { hopBo, canHop, ong } from './phu-my.js';
const mac = { nhieu: 1, cuong: 3.4, tam: 5 };
export default {
  ma: 'VD26', ten: 'Ti vi đèn hình vỏ gỗ', loai: 'den', kich: [.86, .98, .46],
  // sang: độ sáng nhấp nháy theo từng khung 24 hình/giây, tất định
  dong: (track = {}, ts = {}) => t => { const n = lucKhoa(track.nhieu, t) ?? ts.nhieu ?? mac.nhieu, k = Math.floor(t * 24 + 1e-6); return { nhieu: n, khung: k, sang: n * (.86 + .14 * h1(k * 1.7) + .08 * nhieu(t * 2.1, 5)) }; },
  diem: ten => ten === 'num' ? { p: [.33, .66, .24], truc: [0, 1, 0], phap: [0, 0, 1] } : { p: [-.07, .60, .24], truc: [1, 0, 0], phap: [0, 0, 1] }, can: () => canHop(.86, .46, .86),
  den: ts => { const o = { ...mac, ...ts }; return { loai: 'diem', p: [-.07, .62, .62], mau: '#a9c4ea', cuong: o.cuong, tam: o.tam, giam: 1.5 }; },
  dung(S, ts) {
    const g = new THREE.Group(), m = go('#5f4029', { seed: 62, nham: .34 }), k = kimLoai('#98907c'), toi = son('#1b1c1d', { nham: .4 }); for (const x of [-1, 1]) for (const z of [-1, 1]) tru(g, .014, .009, .34, m, [x * .36, .16, z * .15], [z * .12, 0, -x * .12]); hopBo(g, [.86, .54, .42], .02, m, [0, .60, 0]); hop(g, [.80, .48, .02], toi, [0, .60, .205], null, 0);
    const map = veVan('tuyet', 256, 192, (x, w, h) => { const r = hatGiong(99), d = x.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = r() ** 1.6 * 255; d.data.set([v, v, v, 255], i * 4); } x.putImageData(d, 0, 0); }), mh = new THREE.MeshBasicMaterial({ color: '#1a2226', map: map ? map.clone() : null, toneMapped: false }), geo = new THREE.PlaneGeometry(.55, .41, 24, 18), P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i) / .275, y = P.getY(i) / .205; P.setXYZ(i, P.getX(i) * (1 - .035 * y * y), P.getY(i) * (1 - .045 * x * x), .022 * (1 - .5 * x * x - .5 * y * y)); } luoi(g, geo, mh, [-.07, .60, .219], null, 0); for (const s of [-1, 1]) { hop(g, [.58, .018, .03], son('#3a3630', { nham: .3 }), [-.07, .60 + s * .215, .215], null, 0); hop(g, [.018, .44, .03], son('#3a3630', { nham: .3 }), [-.07 + s * .288, .60, .215], null, 0); }
    for (const [y, r] of [[.76, .03], [.67, .03]]) { tru(g, r, r, .03, k, [.325, y, .225], [Math.PI / 2, 0, 0], 1, 24); hop(g, [.005, r * 1.5, .003], toi, [.325, y, .241], null, 0); } for (let i = 0; i < 9; i++) hop(g, [.085, .005, .006], k, [.325, .58 - i * .018, .217], null, 0);
    tru(g, .05, .06, .025, toi, [.05, .883, -.03]); for (const s of [-1, 1]) ong(g, [[.05, .89, -.03], [.05 + s * .16, 1.08, -.05], [.05 + s * .30, 1.27, -.07]], .0026, k, { n: 4, canh: 5 }); const nen = new THREE.Color('#10161a'), sang = new THREE.Color('#b9cdec');
    return { g, cap(tt, t, muc = 1) { mh.color.copy(nen).lerp(sang, Math.min(1, tt.nhieu)).multiplyScalar(.35 + 2.0 * tt.sang * muc); if (mh.map) { mh.map.offset.set(h1(tt.khung * 3.1), h1(tt.khung * 5.3)); mh.map.repeat.set(1, 1); } } };
  },
};
