// Chụp miệng đúng giây của từng âm: node cong-cu/anh-khau.mjs <MÃ> [id câu hoặc số thứ tự, cách nhau phẩy | tat] [âm cần xem, mặc định mbpɑaoɔuʊw…] [thư mục ra]
// Mặt không ở giữa khung thì đặt CX, CY (tâm miệng, 0..1 của khung), Z (bề ngang ô cắt, 0..1), R (bề ngang dựng, mặc định 960).
// Cần ra/<MÃ>/giong.json (chạy `node kinhdi.mjs lam <MÃ> --den soat` trước). Mỗi ô ghi: âm, giây phim, số khung.
import { mo, luu, GOC } from './trinh-duyet.mjs'; import path from 'node:path'; import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const [ma, chon = 'tat', am = 'mbpɑaæɔoʊuŋmkpfv', ra = 'tam/khau'] = process.argv.slice(2), d = path.join(GOC, 'ra', ma), F = fs.readdirSync(d).find(f => f.endsWith('.phim.json')), film = JSON.parse(fs.readFileSync(path.join(d, F), 'utf8')), G = JSON.parse(fs.readFileSync(path.join(d, 'giong.json'), 'utf8'));
const { pg, loi, dong } = await mo([960, 540]), E = (k, v) => +(process.env[k] || v), W = E('R', 960), H = Math.round(W * 9 / 32) * 2, KH = [E('CX', .5), E('CY', .65), E('Z', .3125)], CW = +(process.env.O || 200);
try {
  await pg.evaluate(async ([f, W, H]) => { const M = await nap('/hinh/phim.js'); window.P = await M.taoPhim(await (await fetch(f)).json(), { W, H }); }, ['/ra/' + ma + '/' + F, W, H]);
  for (const [n, l] of film.thoai.entries()) {
    if (chon !== 'tat' && !chon.split(',').some(c => c === l.id || +c === n)) continue; const g = G[l.id]?.gio; if (!g) continue; const o = [];
    for (const [a, t0, t1] of g) { if (a === '_' || !(am === 'moi' || am.includes(a[0]))) continue; const t = l.t + (t0 + t1) / 2, i = film.phanCanh.findIndex(p => p.canh === l.canh && t >= p.tu && t < p.den); if (i < 0) continue; const j = Math.round((t - film.phanCanh[i].tu) * film.fps - .5); o.push([i, j, `${a} ${t.toFixed(2)}`]); }
    const u = await pg.evaluate(async ([o, W, H, CW, KH]) => { const cot = Math.min(10, o.length), hg = Math.ceil(o.length / cot), ch = Math.round(CW * .9), c = document.createElement('canvas'); c.width = cot * CW; c.height = hg * ch; const x = c.getContext('2d'); x.font = '15px sans-serif';
      for (const [k, [i, j, ten]] of o.entries()) { const q = await P.khung(i, j), X = (k % cot) * CW, Y = Math.floor(k / cot) * ch, z = KH[2] * W; x.drawImage(q, W * KH[0] - z / 2, H * KH[1] - z * .45, z, z * .9, X, Y, CW, ch); x.fillStyle = '#fff'; x.fillText(ten, X + 5, Y + 17); } return c.toDataURL('image/jpeg', .92); }, [o, W, H, CW, KH]);
    luu(u, `${ra}/${ma}-${n}.jpg`); console.log(`${ra}/${ma}-${n}.jpg`, l.chu);
  }
} finally { if (loi.length) console.error([...new Set(loi)].join('\n')); await dong(); }
