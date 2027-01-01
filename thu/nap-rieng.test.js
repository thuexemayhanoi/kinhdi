// Mỗi file động cơ phải nạp được một mình: hai file gọi vòng nhau chỉ sập khi được nạp đúng thứ tự xấu, nên các bài thử khác không thấy.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import { execFile } from 'node:child_process'; import { promisify } from 'node:util';
const GOC = path.resolve(import.meta.dirname, '..'), chay = promisify(execFile);
const F = fs.readdirSync(path.join(GOC, 'dong-co'), { recursive: true }).filter(f => f.endsWith('.js')).map(f => 'dong-co/' + f).concat('qa/do.mjs', 'qa/truoc.mjs');
test('từng file động cơ nạp riêng không sập', async () => {
  const hong = []; for (let i = 0; i < F.length; i += 4) await Promise.all(F.slice(i, i + 4).map(f => chay(process.execPath, ['--input-type=module', '-e', `await import(${JSON.stringify('file://' + path.join(GOC, f))})`]).catch(e => hong.push(f + ': ' + (e.stderr.match(/\w*Error:.*/) || [e.message])[0]))));
  assert.deepEqual(hong, []);
});
