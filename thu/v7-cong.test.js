// Cổng QA V7 không được tự cho điểm, không lấy trung bình, không tin phiếu thiếu bằng chứng.
import test from 'node:test'; import assert from 'node:assert/strict'; import path from 'node:path';
import { ketLuan, soatPhieu, NHOM, docPhieu, GOC } from '../qa/v7.mjs'; import { doNhom } from '../qa/v7/lien-tuc.mjs'; import { bienDich } from '../dong-co/bien-dich.js';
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
