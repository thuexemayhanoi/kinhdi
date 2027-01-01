// Xuất bảng hình người: node xem/nguoi.mjs <bảng|all> [NG01,NG02] [thư mục ra]
import { mo, luu } from '../cong-cu/trinh-duyet.mjs';
const NET8 = ['binh', 'longo', 'so', 'kinhhoang', 'ngac', 'nghi', 'cuoimim', 'nhanmat'], DS = ['NG01', 'NG02', 'NG03', 'NG04', 'TT01', 'TT02'];
const than = id => [0, 40, 90, 180].map(goc => ({ id, cam: { goc, xa: 4.6, y: .86, fov: 23 }, ten: id + ' ' + goc }));
export const BANG = {
  than: { W: 300, H: 560, cot: 4, f: ids => ids.flatMap(than) },
  mat: { W: 420, H: 480, cot: 4, f: ids => ids.flatMap(id => [0, 40, 90, 180].map(goc => ({ id, net: 'binh', cam: { nhin: 'mat', goc, xa: 1.1, fov: 20 }, ten: id + ' ' + goc }))) },
  can: { W: 720, H: 760, cot: 3, f: ids => ids.flatMap(id => [[8, 'binh'], [38, 'binh'], [-25, 'so']].map(([goc, net]) => ({ id, net, cam: { nhin: 'mat', goc, xa: 1.3, fov: 13 }, ten: id + ' ' + net }))) },
  net: { W: 420, H: 480, cot: 4, f: ids => ids.flatMap(id => NET8.map(net => ({ id, net, cam: { nhin: 'mat', goc: 18, xa: 1.1, fov: 17 }, ten: id + ' ' + net }))) },
  tay: { W: 420, H: 420, cot: 5, f: ids => ids.flatMap(id => [100, -80].flatMap(goc => ['long', 'mo', 'nam', 'trao', 'xoe'].map(tay => ({ id, tay, track: { dang: [{ t: 0, ma: 'DT001' }] }, cam: { nhin: 'tayL', goc, xa: .8, fov: 20 }, ten: tay })))) },
  lop: { W: 330, H: 560, cot: 6, f: () => DS.map(id => ({ id, cam: { goc: 20, xa: 4.6, y: .86, fov: 23 }, ten: id })) },
  matlop: { W: 400, H: 470, cot: 6, f: () => DS.map(id => ({ id, net: 'binh', cam: { nhin: 'mat', goc: 22, xa: 1.1, fov: 20 }, ten: id })) },
};
if (import.meta.url === 'file://' + process.argv[1]) {
  const [b = 'all', ids = DS.join(','), ra = 'tam/nguoi'] = process.argv.slice(2), ds = ids.split(',');
  for (const k of b === 'all' ? Object.keys(BANG) : b.split(',')) { const B = BANG[k], { pg, loi, dong } = await mo([B.W, B.H]); try { const t = Date.now(), u = await pg.evaluate(async ([B, Q]) => { const M = await nap('/xem/nguoi.js'); const P = await M.phong(B); return P.bang(Q, B.cot); }, [{ W: B.W, H: B.H, cot: B.cot, den: process.env.DEN }, B.f(ds)]); luu(u, `${ra}/${k}-${ds.join('')}.jpg`); console.log(k, Date.now() - t, 'ms'); } finally { if (loi.length) console.error([...new Set(loi)].join('\n')); await dong(); } }
}
