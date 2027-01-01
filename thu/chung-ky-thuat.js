// Bộ thử dùng chung cho mọi nhóm kỹ thuật. Gọi thuNhom(['dao-dien', …]) trong file *.test.js của mỗi phiên.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { Do } from '../ky-thuat/do.js'; import { KY_THUAT, apMot, apKyThuat, docLenh } from '../ky-thuat/kho.js';
import { gayLoi } from './phim-loi.js';
const DAY = path.dirname(fileURLToPath(import.meta.url)); export const doc = f => JSON.parse(fs.readFileSync(path.join(DAY, 'mau', f + '.json'), 'utf8'));
const TIENG = ['tieng.py', 'nhac.py'].map(f => fs.readFileSync(path.join(DAY, '../am-thanh', f), 'utf8')).join('\n') + ['go', 'chieu', 'tham', 'gach', 'be-tong'].map(x => `"buoc-${x}"`).join(' ');
// mọi tiếng trong phim phải có thật trong kho tiếng
const tiengLa = F => [...new Set([...Object.values(F.canh).flatMap(c => [...(c.am || []), ...(c.nen || [])]), ...(F.nhac || [])].map(a => a.id))].filter(id => !id.startsWith('thoai:') && !TIENG.includes(`"${id}"`));
export const PHIM = { my: doc('phim-my'), nhat: doc('phim-nhat'), phong: doc('phim-phong'), hanhlang: doc('phim-hanh-lang') }; PHIM.loi = gayLoi(PHIM.phong);
// film thử: kỹ thuật chung chạy trên cả hai phim; `nen` trong kỹ thuật được phép chọn phim riêng
export const phimThu = k => k.phimThu ? [].concat(k.phimThu).map(n => [n, PHIM[n]]) : k.truongPhai === 'chung' ? Object.entries(PHIM).filter(([n]) => n !== 'hanhlang' && n !== 'loi' && (n !== 'phong' || !k.mau || k.mau.phong)) : [[k.truongPhai, PHIM[k.truongPhai]]];
const bien = (k, d) => { const r = []; for (const [t, p] of Object.entries(k.thamSo)) { for (const q of ['min', 'max']) if (p[q] != null && typeof p[q] === 'number') { if (p.kieu === 'giay' && (/^t\d?$|^t[A-Z]/.test(t) || p.max >= 100)) continue; r.push([t, p[q]]); } if (p.kieu === 'chon') for (const v of p.chon) r.push([t, v]); if (p.kieu === 'bat') r.push([t, true], [t, false]); } return r; };
// tham số mẫu theo từng phim: k.mau = { my: {...}, nhat: {...} }
export const mauTS = (k, ten) => k.mau?.[ten] || {};
export function thuNhom(nhoms) {
  let ds = Object.values(KY_THUAT).filter(k => nhoms.includes(k.nhom)); if (process.env.PHAN) { const [a, n] = process.env.PHAN.split('/').map(Number); ds = ds.filter((_, i) => i % n === a); } /* PHAN=0/4: chỉ chạy một phần tư, để chia nhiều tiến trình */ const d = new Do(); const TV = d.tv;
  test('hai phim nền hợp lệ', () => { for (const [n, F] of Object.entries(PHIM)) assert.deepEqual(d.hopLe(F), [], n); });
  for (const k of ds) test(`${k.id} ${k.ten}`, () => {
    for (const q of ['id', 'ten', 'truongPhai', 'nhom', 'moTa', 'nguon', 'thamSo', 'ap', 'kiem', 'viDu']) assert.ok(k[q], `thiếu ${q}`); assert.ok(['my', 'nhat', 'chung'].includes(k.truongPhai)); assert.ok(k.nguon.kieu, 'thiếu nguon.kieu'); const L = docLenh(k.viDu); assert.equal(L.id, k.id, 'ví dụ sai mã');
    for (const [ten, F] of phimThu(k)) {
      const truoc = F, chup = JSON.stringify(truoc), /* dùng chung một phim gốc cho mọi kỹ thuật để khỏi dựng lại xương; cuối mỗi bài thử vẫn so lại là chưa ai sửa nó */ ts0 = mauTS(k, ten), A = apMot(truoc, TV, { id: k.id, ts: ts0 });
      assert.equal(JSON.stringify(truoc), chup, `${ten}: đã sửa phim gốc`); assert.notEqual(JSON.stringify(A.film), chup, `${ten}: không đổi gì`); assert.deepEqual(d.hopLe(A.film), [], `${ten}: phim sau khi áp`); assert.deepEqual(tiengLa(A.film), [], `${ten}: tiếng không có trong kho`);
      const loi = k.kiem(truoc, A.film, A.ts, d); assert.ok(Array.isArray(loi), 'kiem phải trả mảng'); assert.deepEqual(loi, [], `${ten}: phép đo`);
      const F2 = { ...structuredClone(truoc), kyThuat: [{ id: k.id, ts: ts0 }] }, c1 = structuredClone(apKyThuat(F2, TV)), { kyThuat: _a, kyThuatDaAp: _b, ...B } = c1; assert.deepEqual(JSON.parse(JSON.stringify(B)), JSON.parse(JSON.stringify(A.film)), `${ten}: hai lần áp ra khác nhau`); const c2 = apKyThuat(F2, TV); assert.equal(JSON.stringify(c1), JSON.stringify(c2), `${ten}: áp chồng lần hai`);
      // thử ngược: phim chưa áp phải bị bắt lỗi
      const nguoc = k.kiem(truoc, truoc, A.ts, d); assert.ok(nguoc.length > 0, `${ten}: bỏ tác dụng mà phép đo vẫn cho qua`);
      // giá trị ở hai đầu giới hạn: phải chạy và đo đạt, hoặc bị từ chối bằng một lý do cụ thể (phòng quá nhỏ, cảnh quá ngắn). Từ chối quá nửa là giới hạn khai sai
      const B2 = bien(k, F), tu = []; for (const [t, v] of B2) { const nhan = `${ten}: ${t}=${v}`; let X; try { X = apMot(truoc, TV, { id: k.id, ts: { ...ts0, [t]: v } }); } catch (e) { if (!new RegExp(`^kỹ thuật ${k.id}: `).test(e.message)) assert.fail(`${nhan}: ${e.stack}`); tu.push(`${t}=${v}: ${e.message.slice(16)}`); continue; } assert.deepEqual(d.hopLe(X.film), [], nhan); assert.deepEqual(k.kiem(truoc, X.film, X.ts, d), [], `${nhan}: phép đo`); }
      if (process.env.XEM_TU_CHOI && tu.length) console.log(k.id, ten, tu); assert.ok(tu.length <= B2.length / 2, `${ten}: từ chối ${tu.length}/${B2.length} giá trị biên:\n${tu.join('\n')}`);
      for (const [t, p] of Object.entries(k.thamSo)) if (typeof p.max === 'number') assert.throws(() => apMot(truoc, TV, { id: k.id, ts: { ...ts0, [t]: p.max + 1e4 } }), /^Error: kỹ thuật KT/, `${t} quá lớn phải bị từ chối`);
      assert.equal(JSON.stringify(truoc), chup, `${ten}: có ai đó sửa phim gốc`);
    }
    // ví dụ phải chạy được trên phim nền của trường phái
    const [, F] = phimThu(k)[0]; apMot(F, TV, L);
  });
  return ds;
}
