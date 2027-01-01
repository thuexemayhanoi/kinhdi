// Bộ thử dùng chung cho mọi nhóm kỹ thuật. Gọi thuNhom(['dao-dien', …]) trong file *.test.js của mỗi phiên.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { Do } from '../ky-thuat/do.js'; import { KY_THUAT, apMot, apKyThuat, docLenh } from '../ky-thuat/kho.js';
const DAY = path.dirname(fileURLToPath(import.meta.url)); export const doc = f => JSON.parse(fs.readFileSync(path.join(DAY, 'mau', f + '.json'), 'utf8'));
export const PHIM = { my: doc('phim-my'), nhat: doc('phim-nhat') };
// film thử: kỹ thuật chung chạy trên cả hai phim; `nen` trong kỹ thuật được phép chọn phim riêng
export const phimThu = k => k.phimThu ? [].concat(k.phimThu).map(n => [n, PHIM[n]]) : k.truongPhai === 'chung' ? Object.entries(PHIM) : [[k.truongPhai, PHIM[k.truongPhai]]];
const bien = (k, d) => { const r = []; for (const [t, p] of Object.entries(k.thamSo)) { for (const q of ['min', 'max']) if (p[q] != null && typeof p[q] === 'number') { if (p.kieu === 'giay' && /^t\d?$|^t[A-Z]/.test(t)) continue; r.push([t, p[q]]); } if (p.kieu === 'chon') for (const v of p.chon) r.push([t, v]); if (p.kieu === 'bat') r.push([t, true], [t, false]); } return r; };
// tham số mẫu theo từng phim: k.mau = { my: {...}, nhat: {...} }
export const mauTS = (k, ten) => k.mau?.[ten] || {};
export function thuNhom(nhoms) {
  const ds = Object.values(KY_THUAT).filter(k => nhoms.includes(k.nhom)); const d = new Do(); const TV = d.tv;
  test('hai phim nền hợp lệ', () => { for (const [n, F] of Object.entries(PHIM)) assert.deepEqual(d.hopLe(F), [], n); });
  for (const k of ds) test(`${k.id} ${k.ten}`, () => {
    for (const q of ['id', 'ten', 'truongPhai', 'nhom', 'moTa', 'nguon', 'thamSo', 'ap', 'kiem', 'viDu']) assert.ok(k[q], `thiếu ${q}`); assert.ok(['my', 'nhat', 'chung'].includes(k.truongPhai)); assert.ok(k.nguon.kieu, 'thiếu nguon.kieu'); const L = docLenh(k.viDu); assert.equal(L.id, k.id, 'ví dụ sai mã');
    for (const [ten, F] of phimThu(k)) {
      const truoc = structuredClone(F), chup = JSON.stringify(truoc), ts0 = mauTS(k, ten), A = apMot(truoc, TV, { id: k.id, ts: ts0 });
      assert.equal(JSON.stringify(truoc), chup, `${ten}: đã sửa phim gốc`); assert.notEqual(JSON.stringify(A.film), chup, `${ten}: không đổi gì`); assert.deepEqual(d.hopLe(A.film), [], `${ten}: phim sau khi áp`);
      const loi = k.kiem(truoc, A.film, A.ts, d); assert.ok(Array.isArray(loi), 'kiem phải trả mảng'); assert.deepEqual(loi, [], `${ten}: phép đo`);
      const B = apMot(truoc, TV, { id: k.id, ts: ts0 }); assert.equal(JSON.stringify(B.film), JSON.stringify(A.film), `${ten}: hai lần áp ra khác nhau`);
      const F2 = { ...structuredClone(truoc), kyThuat: [{ id: k.id, ts: ts0 }] }, c1 = apKyThuat(F2, TV), c2 = apKyThuat(c1, TV); assert.equal(JSON.stringify(c1), JSON.stringify(c2), `${ten}: áp chồng lần hai`);
      // thử ngược: phim chưa áp phải bị bắt lỗi
      const nguoc = k.kiem(truoc, truoc, A.ts, d); assert.ok(nguoc.length > 0, `${ten}: bỏ tác dụng mà phép đo vẫn cho qua`);
      for (const [t, v] of bien(k, F)) { let X; try { X = apMot(truoc, TV, { id: k.id, ts: { ...ts0, [t]: v } }); } catch (e) { assert.match(e.message, /^kỹ thuật KT\d+/, `${ten}: ${t}=${v}: ${e.stack}`); assert.fail(`${ten}: ${t}=${v} nằm trong giới hạn khai báo mà bị từ chối: ${e.message}`); } assert.deepEqual(d.hopLe(X.film), [], `${ten}: ${t}=${v}`); const l = k.kiem(truoc, X.film, X.ts, d); assert.deepEqual(l, [], `${ten}: ${t}=${v}: phép đo`); }
      for (const [t, p] of Object.entries(k.thamSo)) if (typeof p.max === 'number') assert.throws(() => apMot(truoc, TV, { id: k.id, ts: { ...ts0, [t]: p.max + 1e4 } }), /^Error: kỹ thuật KT/, `${t} quá lớn phải bị từ chối`);
    }
    // ví dụ phải chạy được trên phim nền của trường phái
    const [, F] = phimThu(k)[0]; apMot(F, TV, L);
  });
  return ds;
}
