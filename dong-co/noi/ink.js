// INK (inkle, MIT): kịch bản rẽ nhánh, chạy bằng inkjs. Chuyển thể từ hoathinh/modules/wuxia/dong-co/noi/ink.js, bỏ phần đối chiếu inklecate.
import fs from 'node:fs';
export async function chayInk(tep, { chon = [], bien = {} } = {}) {
  const m = await import('inkjs/compiler/Compiler'), C = m.Compiler || m.default?.Compiler || m.default, loi = []; let s;
  try { s = new C(fs.readFileSync(tep, 'utf8'), { errorHandler: (q, t) => { if (t !== 0) loi.push(q); }, countAllVisits: true }).Compile(); } catch (e) { throw Error('Ink: ' + (loi.join(' | ') || e.message)); } if (loi.length) throw Error('Ink: ' + loi.join(' | '));
  for (const k in bien) s.variablesState[k] = bien[k]; const dong = []; let i = 0;
  for (;;) { while (s.canContinue) { const t = s.Continue().trim(); if (t) dong.push(...t.split('\n')); } const L = s.currentChoices; if (!L.length) break; s.ChooseChoiceIndex(Math.min(chon[i] ?? 0, L.length - 1)); if (++i > 500) throw Error('Ink: quá nhiều lựa chọn, nghi lặp vô hạn'); } return dong;
}
