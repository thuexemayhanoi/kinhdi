// ĐO GIÁ TÓC VÀ ÁO: thời gian mỗi khung tách ba phần: mô phỏng (chay), đặt lưới (ve), cả khung. Dựng các khung liền nhau như lúc quay phim.
//   node cong-cu/do-vai.mjs <phim.json> [số khung = 60] [phân cảnh = 0] [khung đầu = 0]
import path from 'node:path'; import { mo, GOC } from './trinh-duyet.mjs';
const [f, N = 60, pc = 0, k0 = 0] = process.argv.slice(2), { pg, loi, dong } = await mo([854, 480]);
try {
  const r = await pg.evaluate(async ([f, N, pc, k0]) => {
    const M = await nap('/hinh/phim.js'), { Nguoi } = await nap('/hinh/nguoi/nguoi.js'), { DienXuat } = await nap('/dong-co/dien-xuat.js'), P = await M.taoPhim(await (await fetch(f)).json(), { W: 854, H: 480 }), d = { moPhong: 0, xuong: 0, datLuoi: 0 }; let trong = 0;
    const boc = (C, k, ten, loc) => { const g = C.prototype[k]; C.prototype[k] = function (...a) { if (loc && !loc()) return g.apply(this, a); const t = performance.now(); try { return g.apply(this, a); } finally { d[ten] += performance.now() - t; } }; };
    const ch = Nguoi.prototype.chay; Nguoi.prototype.chay = function (...a) { const t = performance.now(); trong = 1; try { return ch.apply(this, a); } finally { trong = 0; d.moPhong += performance.now() - t; } }; boc(DienXuat, 'luc', 'xuong', () => trong); const o = P.canh(P.film.phanCanh[pc].canh); for (const n of Object.values(o.nguoi)) { const b = n.toc.ve, l = n.toc; l.ve = (...a) => { const t = performance.now(); b.apply(l, a); d.datLuoi += performance.now() - t; }; for (const v of n.vai) { const q = v.ve; v.ve = (...a) => { const t = performance.now(); q.apply(v, a); d.datLuoi += performance.now() - t; }; } }
    const gl = P.S.renderer.getContext(), px = new Uint8Array(4), doi = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px), T = []; await P.khung(pc, k0); doi(); const dau = d.moPhong; for (const k in d) d[k] = 0;
    for (let j = 1; j <= N; j++) { const t = performance.now(); await P.khung(pc, k0 + j); doi(); T.push(performance.now() - t); } const g = k => +(d[k] / N).toFixed(1); return { khung: +[...T].sort((a, b) => a - b)[N >> 1].toFixed(0), khungTB: +(T.reduce((a, b) => a + b) / N).toFixed(0), moPhong: g('moPhong'), trongDoXuong: g('xuong'), vaiToc: +(g('moPhong') - g('xuong')).toFixed(1), datLuoi: g('datLuoi'), khoiDong: +dau.toFixed(0) };
  }, ['/' + path.relative(GOC, path.resolve(f)), +N, +pc, +k0]); console.log(JSON.stringify(r)); if (loi.length) console.error(loi[0]);
} finally { await dong(); }
