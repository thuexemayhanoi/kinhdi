// YARN SPINNER (MIT) chạy bằng yarn-bound (ISC). Lệnh viết trong <<…>> được đổi thành dòng @…
import { createRequire } from 'node:module'; import fs from 'node:fs';
export async function chayYarn(tep, { chon = [], bat = 'Start' } = {}) {
  const q = createRequire(import.meta.url)('yarn-bound'), Y = q.default || q, r = new Y({ dialogue: fs.readFileSync(tep, 'utf8'), startAt: bat, combineTextAndOptionsResults: false }), dong = []; let i = 0, n = 0;
  while (r.currentResult && n++ < 20000) { const c = r.currentResult; if (c.command !== undefined) dong.push('@' + c.command); else if (c.options) { const L = c.options.filter(o => o.isAvailable !== false), d = Math.min(chon[i++] ?? 0, L.length - 1); r.advance(c.options.indexOf(L[d])); continue; } else if (c.text) { const ten = c.markup?.find(m => m.name === 'character')?.properties?.name; dong.push((ten && !c.text.startsWith(ten + ':') ? ten + ': ' : '') + c.text); } if (c.isDialogueEnd) break; r.advance(); } return dong;
}
