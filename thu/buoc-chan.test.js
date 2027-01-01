// Bước chân: đúng mặt sàn, nhỏ theo mặt sàn và cách đi, không đều tăm tắp.
import test from 'node:test'; import assert from 'node:assert/strict'; import path from 'node:path'; import { bienDich, mucBuoc, GOC } from '../dong-co/bien-dich.js';
const { film } = await bienDich(path.join(GOC, 'phim/US02')), buoc = film.am.filter(e => e.id.startsWith('buoc'));
test('US02: đi trên thảm hành lang thì ra tiếng thảm, ra ngoài thảm mới là sàn gỗ', () => { assert.ok(buoc.filter(e => e.id === 'buoc-tham').length >= 5, buoc.map(e => e.id).join()); assert.ok(buoc.every(e => ['buoc-tham', 'buoc-go'].includes(e.id))); });
test('mặt mềm nhỏ hơn mặt cứng, chân không giày nhỏ hơn mang giày, đi nhẹ nhỏ hơn đi mạnh', () => { assert.ok(mucBuoc('buoc-tham', 'tat', .6) < mucBuoc('buoc-go', 'tat', .6) - 5); assert.ok(mucBuoc('buoc-go', 'tat', .6) < mucBuoc('buoc-go', 'giay', .6)); assert.ok(mucBuoc('buoc-go', 'tat', .3) < mucBuoc('buoc-go', 'tat', 1) - 4); });
test('các bước không to bằng nhau', () => { const v = buoc.filter(e => e.id === 'buoc-tham').map(e => e.vol); assert.ok(Math.max(...v) - Math.min(...v) > 1); });
