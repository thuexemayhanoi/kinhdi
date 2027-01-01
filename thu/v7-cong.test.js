// Cổng QA V7 không được tự cho điểm, không lấy trung bình, không tin phiếu thiếu bằng chứng.
import test from 'node:test'; import assert from 'node:assert/strict'; import path from 'node:path';
import { ketLuan, soatPhieu, NHOM, docPhieu, GOC, chayHet } from '../qa/v7.mjs'; import { doNhom } from '../qa/v7/lien-tuc.mjs'; import { doNhom as doKhopNhay } from '../qa/v7/khop-nhay.mjs'; import { bienDich } from '../dong-co/bien-dich.js';
const tot = { nhom: '02', diem: 7.5, trangThai: 'PASS', nguoiCham: 'x', commit: 'abc', bangChung: [{ phim: 'V701', giay: 2, thay: 'gót chạm trước' }, { phim: 'KD00', giay: 1, thay: 'gối không khuỵu' }] };
test('đủ 20 nhóm', () => assert.equal(Object.keys(NHOM).length, 20));
test('chưa có phiếu thì UNTESTED, không phải đạt', () => assert.equal(ketLuan('02', null, 0, true).tt, 'UNTESTED'));
test('phiếu tốt và máy sạch thì PASS', () => assert.equal(ketLuan('02', tot, 0, true).tt, 'PASS'));
test('máy còn bắt lỗi thì HOLD dù phiếu ghi PASS', () => assert.equal(ketLuan('02', tot, 1, true).tt, 'HOLD'));
test('PASS dưới 7 hoặc thiếu bằng chứng thì HOLD', () => { assert.equal(ketLuan('02', { ...tot, diem: 6.9 }, 0, true).tt, 'HOLD'); assert.equal(ketLuan('02', { ...tot, bangChung: [] }, 0, true).tt, 'HOLD'); });
test('chưa đo máy thì HOLD', () => assert.equal(ketLuan('02', tot, 0, false).tt, 'HOLD'));
test('mọi phiếu đang có đều hợp lệ', () => { for (const [ma, p] of Object.entries(docPhieu())) assert.deepEqual(soatPhieu(ma, p), [], ma); });
const { film, CS } = await bienDich(path.join(GOC, 'phim/US02'));
test('US02 liên tục qua các chỗ cắt', () => assert.deepEqual(doNhom(film, CS)['19'].loi, []));
test('người bị dời chỗ lúc cắt thì bắt được', () => { const d = CS.C1.nguoi.MIA, goc = d.luc.bind(d), cat = film.phanCanh[1].tu; d.luc = t => { const s = goc(t); return t > cat ? { ...s, goc: [s.goc[0] + .5, s.goc[1], s.goc[2]] } : s; }; try { assert.ok(doNhom(film, CS)['19'].loi.some(l => l.loai === 'nguoiNhayCho')); } finally { delete d.luc; } });
// ——— cổng phải đọc qa/chuyen-dong.mjs: trước đây V704 nhảy khuỷu 1,44 cm mà nhóm 01, 06, 18 vẫn PASS ———
const V704 = await bienDich(path.join(GOC, 'phim/V704'));
test('V704: khớp không nhảy quá 1 cm, sạch ở cả ba nhóm', () => { const r = doKhopNhay(V704.film, V704.CS); assert.deepEqual(Object.keys(r).sort(), ['01', '06', '18']); for (const g in r) { assert.deepEqual(r[g].loi, [], g); assert.ok(r[g].so.khopNhay <= 1); } });
for (const [loi, loai] of [['nhay', 'nhay'], ['truot', 'truot']]) test(`GÀI LỖI ${loi} → nhóm 01, 06, 18 đều rớt khỏi PASS`, () => { const r = doKhopNhay(V704.film, V704.CS, { loi }); for (const g of ['01', '06', '18']) { assert.ok(r[g].loi.some(l => l.loai === loai), g); assert.equal(ketLuan(g, { ...tot, nhom: g }, r[g].loi.length, true).tt, 'HOLD'); } });
test('cổng chạy thật có nạp phép đo khớp nhảy, kể cả với TG08 khi chỉ định riêng', async () => { const [k] = await chayHet(['V704:khop-nhay.mjs'], 1); assert.equal(k.ma, 'V704'); assert.ok(!k.hong, k.hong); for (const g of ['01', '06', '18']) assert.equal(typeof k.ra[g].so.khopNhay, 'number', g); const [d] = await chayHet(['V704'], 1); for (const g of ['01', '06', '18']) assert.equal(typeof d.ra[g].so.khopNhay, 'number', g); });
