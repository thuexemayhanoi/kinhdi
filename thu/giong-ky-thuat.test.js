// Câu thoại do KỸ THUẬT thêm vào cũng phải nhận được giọng, không chỉ câu viết trong kịch bản.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { bienDich, GOC } from '../dong-co/bien-dich.js';
test('KT159 thêm câu gọi vào JP01: lượt biên dịch có giọng gán đủ wav và khẩu hình', async () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'giong-')); try {
    fs.copyFileSync(path.join(GOC, 'phim/JP01/cau-hinh.json'), path.join(d, 'cau-hinh.json')); fs.writeFileSync(path.join(d, 'kich-ban.ink'), fs.readFileSync(path.join(GOC, 'phim/JP01/kich-ban.ink'), 'utf8') + '\n@kythuat KT159 nv=YUKI t=6 diem=1.2,1.3,-.4 dap=thi-tham\n');
    const a = (await bienDich(d)).film.thoai; assert.ok(a.length >= 2); assert.ok(a.every(l => l.trangThai === 'thieu-giong'));
    const giong = Object.fromEntries(a.map(l => [l.id, { dai: 1.1, wav: l.id + '.wav', khau: [[0, .5, .2, 0]] }])), b = (await bienDich(d, { giong })).film.thoai;
    assert.ok(b.every(l => l.trangThai === 'co-giong' && l.wav === l.id + '.wav' && l.khau.length)); assert.deepEqual(b.map(l => l.t), a.map(l => l.t));
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});
