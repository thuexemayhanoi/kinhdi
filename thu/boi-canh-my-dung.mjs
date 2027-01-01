// Kiểm bối cảnh Mỹ trong trình duyệt thật: node thu/boi-canh-my-dung.mjs
// Mỗi bối cảnh: dựng, chụp, dọn (xoa), dựng lại; ảnh phải trùng từng điểm và bộ nhớ máy vẽ không tăng qua các vòng. ID sai phải báo lỗi.
import fs from 'node:fs'; import { mo } from '../cong-cu/trinh-duyet.mjs';
const { pg, loi, dong } = await mo([427, 240]); let hong = 0; const noi = (ok, s) => { console.log((ok ? 'ĐẠT  ' : 'HỎNG ') + s); if (!ok) hong++; };
try {
  for (const b of ['bc01', 'bc02', 'bc03']) {
    const film = JSON.parse(fs.readFileSync(new URL(`mau/${b}.json`, import.meta.url)));
    const r = await pg.evaluate(async f => { document.querySelectorAll('canvas').forEach(c => c.remove()); const M = await nap('/hinh/phim.js'), P = await M.taoPhim(f, { W: 427, H: 240 }), C = f.phanCanh[0].canh, m = () => ({ ...P.S.renderer.info.memory }), nen = m(), A = [], B = []; let d; for (let i = 0; i < 4; i++) { A.push((await P.khung(0, 100)).toDataURL()); B.push(m()); d = P.xoa(C); B[i].sau = m(); } return { nen, B, d, trung: A.every(a => a === A[0]), khac: P.xoa('KHONG-CO') }; }, film);
    const s = r.B.map(x => x.sau); noi(r.trung, `${b}: dọn rồi dựng lại 4 lần, ảnh trùng từng điểm`);
    noi(s.every(x => x.geometries === s[0].geometries && x.textures === s[0].textures), `${b}: bộ nhớ sau dọn không tăng (lưới ${s.map(x => x.geometries)}; vân ${s.map(x => x.textures)})`);
    noi(s[3].geometries <= r.nen.geometries + 1 && s[3].textures < r.B[0].textures, `${b}: lúc dựng ${r.B[0].geometries} lưới, ${r.B[0].textures} vân → sau dọn ${s[3].geometries} lưới, ${s[3].textures} vân (trước khi dựng ${r.nen.geometries}, ${r.nen.textures})`);
  }
  const sai = await pg.evaluate(async f => { const M = await nap('/hinh/phim.js'); try { f.canh.C1.boi = 'BC99'; const P = await M.taoPhim(f, { W: 64, H: 36 }); await P.khung(0, 0); return 'không báo lỗi'; } catch (e) { return String(e.message); } }, JSON.parse(fs.readFileSync(new URL('mau/bc01.json', import.meta.url))));
  noi(/BC99/.test(sai), `ID bối cảnh sai: "${sai}"`); if (loi.length) { noi(false, loi[0]); }
} finally { await dong(); } process.exit(hong ? 1 : 0);
