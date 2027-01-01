// THỬ SONG SONG: mỗi file thử một tiến trình; file nào dùng thuNhom (lâu) thì chia phần bằng biến PHAN. Chạy đủ mọi bài, chỉ khác là cùng lúc.
// node cong-cu/thu.mjs [chuỗi lọc tên file…]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const GOC = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), loc = process.argv.slice(2), M = Math.max(2, Math.min(8, os.cpus().length));
const F = fs.readdirSync(path.join(GOC, 'thu')).filter(f => f.endsWith('.test.js') && (!loc.length || loc.some(l => f.includes(l))));
const V = []; for (const f of F) { const s = fs.readFileSync(path.join(GOC, 'thu', f), 'utf8'), n = /\bthuNhom\(/.test(s) ? M : 1; for (let i = 0; i < n; i++) V.push({ f, phan: n > 1 ? `${i}/${n}` : '', nang: n > 1 ? 0 : 1 }); }
V.sort((a, b) => a.nang - b.nang); const T = { pass: 0, fail: 0 }, hong = [], t0 = Date.now();
const mot = v => new Promise(xong => { const p = spawn(process.execPath, ['--test', '--test-reporter=tap', path.join('thu', v.f)], { cwd: GOC, env: { ...process.env, ...(v.phan ? { PHAN: v.phan } : {}) } }); let o = ''; p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d); p.on('close', ma => { const so = k => +(o.match(new RegExp(`^# ${k} (\\d+)`, 'm'))?.[1] || 0); T.pass += so('pass'); T.fail += so('fail'); if (ma || !so('pass')) hong.push(`✗ ${v.f}${v.phan ? ' phần ' + v.phan : ''}\n` + (o.match(/^ *not ok[\s\S]*?^ *\.\.\./gm) || [o.slice(-1500)]).map(x => x.slice(0, 1400)).join('\n')); xong(); }); });
await Promise.all(Array.from({ length: M }, async () => { while (V.length) await mot(V.shift()); }));
if (hong.length) console.log(hong.join('\n')); console.log(`# pass ${T.pass}\n# fail ${T.fail}\n# ${F.length} file, ${((Date.now() - t0) / 1000).toFixed(1)} s`); process.exit(hong.length ? 1 : 0);
