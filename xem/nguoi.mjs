// Xuất bảng hình người: node xem/nguoi.mjs <bảng|all> [NG01,NG02] [thư mục ra]
import fs from 'node:fs';
import { mo, luu } from '../cong-cu/trinh-duyet.mjs';
const RON = JSON.parse(fs.readFileSync(new URL('../thu/mau/ron-ren.json', import.meta.url), 'utf8')), NET8 = ['binh', 'longo', 'so', 'kinhhoang', 'ngac', 'nghi', 'cuoimim', 'nhanmat'], NET24 = ['binh', 'tomo', 'nghi', 'longo', 'batan', 'sonhe', 'so', 'kinhhoang', 'hoangloan', 'banghoang', 'buon', 'sapkhoc', 'khoc', 'gian', 'met', 'kietsuc', 'ninhtho', 'langnghe', 'nhenhom', 'vocam', 'cuoiguong', 'cuoibihiem', 'trongrong', 'thucthe'], DS = ['NG01', 'NG02', 'NG03', 'NG04', 'TT01', 'TT02'];
const than = id => [0, 40, 90, 180].map(goc => ({ id, cam: { goc, xa: 4.6, y: .86, fov: 23 }, ten: id + ' ' + goc }));
export const BANG = {
  than: { W: 300, H: 560, cot: 4, f: ids => ids.flatMap(than) },
  mat: { W: 420, H: 480, cot: 4, f: ids => ids.flatMap(id => [0, 40, 90, 180].map(goc => ({ id, net: 'binh', cam: { nhin: 'mat', goc, xa: 1.1, fov: 20 }, ten: id + ' ' + goc }))) },
  can: { W: 720, H: 760, cot: 3, f: ids => ids.flatMap(id => [[8, 'binh'], [38, 'binh'], [-25, 'so']].map(([goc, net]) => ({ id, net, cam: { nhin: 'mat', goc, xa: 1.3, fov: 13 }, ten: id + ' ' + net }))) },
  ronren: { W: 300, H: 420, cot: 7, f: ids => ids.flatMap(id => [.9, 1.3, 1.7, 2.1, 2.6, 3.2, 4.0, 7.0, 7.3, 7.6, 7.9, 8.3, 9.4, 10.0].map(t => ({ id, t, track: RON, cam: { goc: 60, xa: 4.6, y: .86, fov: 21 }, ten: id + ' t=' + t }))) },
  khauhinh: { W: 420, H: 480, cot: 5, f: ids => ids.flatMap(id => [['a', 1, .2, 0], ['e', .5, 1, 0], ['i', .2, 1, 0], ['o', .6, 0, .8], ['u', .2, 0, 1]].map(([ten, mo, rong, tron]) => ({ id, net: 'binh', khau: { mo, rong, tron }, cam: { nhin: 'mat', goc: 15, xa: 1.1, fov: 15 }, ten: id + ' ' + ten }))) },
  the: { W: 340, H: 400, cot: 6, f: ids => ids.flatMap(id => (process.env.DT || 'DT010').split(',').map(ma => ({ id, t: 2, track: { dang: [{ t: +(process.env.T0 ?? .4), ma }] }, cam: { goc: +(process.env.GOC ?? 45), xa: 4.6, y: +(process.env.CAO ?? .7), fov: +(process.env.FOV ?? 22) }, ten: id + ' ' + ma }))) },
  net: { W: 420, H: 480, cot: 4, f: ids => ids.flatMap(id => NET8.map(net => ({ id, net, cam: { nhin: 'mat', goc: 18, xa: 1.1, fov: 17 }, ten: id + ' ' + net }))) },
  net24: { W: 330, H: 380, cot: 6, f: ids => ids.flatMap(id => NET24.map(net => ({ id, net, k: +(process.env.K ?? 1), cam: { nhin: 'mat', goc: +(process.env.GOC ?? 12), xa: 1.1, fov: 15 }, ten: net }))) },
  netcan: { W: 620, H: 700, cot: 3, f: ids => ids.flatMap(id => (process.env.NET || 'binh,longo,nghi,so,kinhhoang,nhenhom').split(',').map(net => ({ id, net, k: +(process.env.K ?? 1), cam: { nhin: 'mat', goc: +(process.env.GOC ?? 10), xa: 1.3, fov: 11.5 }, ten: net }))) },
  moi: { W: 420, H: 400, cot: 5, f: ids => ids.flatMap(id => [['nghỉ', null], ['M B P', { khep: 1, ham: .1 }], ['F V', { mo: .07, duoiLen: 1, ham: .07 }], ['S', { mo: .1, rong: .45, ham: .02 }], ['L', { mo: .3, rong: .22, luoi: 1, ham: .22 }], ['A', { mo: .95, rong: .15, ham: .68 }], ['E', { mo: .52, rong: .55, ham: .36 }], ['I', { mo: .25, rong: .82, ham: .17 }], ['O', { mo: .6, tron: .8, ham: .46 }], ['U', { mo: .22, tron: 1, ham: .16 }]].map(([ten, khau]) => ({ id, net: process.env.NET || 'binh', khau: khau && { mo: 0, rong: 0, tron: 0, ...khau }, cam: { nhin: 'mat', goc: +(process.env.GOC ?? 15), xa: 1.1, fov: 7, dy: -.055 }, ten }))) },
  tay: { W: 420, H: 420, cot: 5, f: ids => ids.flatMap(id => [100, -80].flatMap(goc => ['long', 'mo', 'nam', 'trao', 'xoe'].map(tay => ({ id, tay, track: { dang: [{ t: 0, ma: 'DT001' }] }, cam: { nhin: 'tayL', goc, xa: .8, fov: 20 }, ten: tay })))) },
  lop: { W: 330, H: 560, cot: 6, f: () => DS.map(id => ({ id, cam: { goc: 20, xa: 4.6, y: .86, fov: 23 }, ten: id })) },
  matlop: { W: 400, H: 470, cot: 6, f: () => DS.map(id => ({ id, net: 'binh', cam: { nhin: 'mat', goc: 22, xa: 1.1, fov: 20 }, ten: id })) },
};
if (import.meta.url === 'file://' + process.argv[1]) {
  const [b = 'all', ids = DS.join(','), ra = 'tam/nguoi'] = process.argv.slice(2), ds = ids.split(',');
  for (const k of b === 'all' ? Object.keys(BANG) : b.split(',')) { const B = BANG[k], { pg, loi, dong } = await mo([B.W, B.H]); try { const t = Date.now(), u = await pg.evaluate(async ([B, Q]) => { const M = await nap('/xem/nguoi.js'); const P = await M.phong(B); return P.bang(Q, B.cot); }, [{ W: B.W, H: B.H, cot: B.cot, den: process.env.DEN }, B.f(ds)]); luu(u, `${ra}/${k}-${ds.join('')}.jpg`); console.log(k, Date.now() - t, 'ms'); } finally { if (loi.length) console.error([...new Set(loi)].join('\n')); await dong(); } }
}
