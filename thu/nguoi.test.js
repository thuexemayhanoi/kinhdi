// Kiểm phần tính được của lưới người trong Node: đế chân sát sàn, hồ sơ, tất định, không có số hỏng, số tam giác.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url'; import path from 'node:path';
import { THREE, V } from '../hinh/nen.js';
import { Nguoi } from '../hinh/nguoi/nguoi.js';
import { DANG_TAY, phangDang } from '../hinh/nguoi/khung-da.js';
import { KIEU } from '../hinh/nguoi/toc.js';
import { VOC } from '../hinh/nguoi/xuong.js';
import { DienXuat } from '../dong-co/dien-xuat.js';
import { docTep } from '../thu-vien/doc.js';
const G = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), HS = JSON.parse(fs.readFileSync(G + '/du-lieu/nguoi.json', 'utf8')), DT = docTep(fs.readFileSync(G + '/thu-vien/dong-tac.txt', 'utf8')), RON = JSON.parse(fs.readFileSync(G + '/thu/mau/ron-ren.json', 'utf8'));
const S = () => ({ scene: new THREE.Scene() }), kho = {}, nguoi = id => kho[id] ||= new Nguoi(S(), HS[id], id), dx = (id, tr = { dat: [0, 0, 0] }) => new DienXuat(tr, HS[id], () => null, { ma: id, seed: 7, dai: 12, DT });
// vị trí thật của các đỉnh sau khi gắn da
function dinh(m) { const P = m.geometry.attributes.position, I = m.geometry.attributes.skinIndex, W = m.geometry.attributes.skinWeight, B = m.skeleton.bones, N = m.skeleton.boneInverses, A = B.map((b, i) => new THREE.Matrix4().multiplyMatrices(b.matrixWorld, N[i])), r = [], v = V(), q = V(); for (let i = 0; i < P.count; i++) { q.set(0, 0, 0); for (let j = 0; j < 4; j++) { const w = W.array[i * 4 + j]; if (w) q.addScaledVector(v.fromBufferAttribute(P, i).applyMatrix4(A[I.array[i * 4 + j]]), w); } r.push([q.x, q.y, q.z]); } return r; }
const chan = n => Object.entries(n.luoi).filter(([k]) => /^(chan|de|tat|giay)[LR]$/.test(k)).map(([, m]) => m);
const thap = n => Math.min(...chan(n).flatMap(m => dinh(m).map(p => p[1])));
const bang = n => { const r = []; n.g.updateMatrixWorld(true); n.g.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) { const a = o.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 7) r.push(a[i]); } }); for (const m of n.K.M) r.push(...m.elements); return r; };
test('hồ sơ người hợp lệ', () => { for (const [id, h] of Object.entries(HS)) { assert.match(id, /^(NG|TT)\d\d$/); assert.ok(h.ten && h.cao > 1.3 && h.cao < 2.2, id); assert.ok(VOC[h.voc], id + ' voc'); assert.ok(h.tuoi >= 18, id + ' phải là người lớn'); if (h.toc) assert.ok(KIEU[h.toc.kieu], id + ' kiểu tóc'); for (const k of ['da', 'moi', 'mauMat']) if (h[k]) assert.match(h[k], /^#[0-9a-f]{6}$/i); } });
test('đứng yên: đế chân sát sàn trong 2 mm', () => { for (const id in HS) { const n = nguoi(id); n.dung(dx(id), 1, 0); const y = thap(n); assert.ok(Math.abs(y) < .002, `${id}: điểm thấp nhất ${(y * 1000).toFixed(2)} mm`); } });
test('đi rón rén và lùi: không khung nào chân lún sàn quá 4 mm, chân trụ không lơ lửng', () => { const n = nguoi('NG01'), d = dx('NG01', RON); for (let t = .3; t < 11; t += .31) { n.dung(d, t, 0); const y = thap(n); assert.ok(y > -.004 && y < .006, `t=${t.toFixed(2)}: ${(y * 1000).toFixed(2)} mm`); } });
test('tất định: chỉ phụ thuộc (t, tDau)', () => { for (const id of ['NG02', 'TT02']) { const a = new Nguoi(S(), HS[id], id), b = new Nguoi(S(), HS[id], id); a.dung(dx(id, RON), 2.5, 2); b.dung(dx(id, RON), 2.1, 2); b.dung(dx(id, RON), 2.3, 2); const q = dx(id, RON); b.dung(q, 2.2, 2); b.dung(q, 2.5, 2); const A = bang(a), B = bang(b); assert.equal(A.length, B.length); let m = 0; for (let i = 0; i < A.length; i++) m = Math.max(m, Math.abs(A[i] - B[i])); assert.ok(m < 1e-6, id + ' lệch ' + m); a.dung(q, 2.5, 1); } });
test('không có số hỏng ở mọi nét mặt, dáng tay', () => { const n = nguoi('NG01'), d = dx('NG01'); for (const k of Object.keys(DANG_TAY)) { const D = phangDang(DANG_TAY[k]); assert.equal(D.length, 28); n.datXuong(d.luc(1).J, { L: D, R: D }); for (const m of n.K.M) assert.ok(m.elements.every(Number.isFinite), k); } n.g.traverse(o => o.isMesh && ['position', 'normal'].forEach(a => assert.ok(o.geometry.attributes[a].array.every(Number.isFinite), o.name + ' ' + a))); });
test('lưới đầu dưới 12 nghìn tam giác (không kể tóc)', () => { for (const id of ['NG01', 'NG04']) { let t = 0; nguoi(id).dau.g.traverse(o => { if (o.isMesh && !/^toc|daybuoc/.test(o.name)) t += o.geometry.index.count / 3; }); assert.ok(t < 12000, `${id}: ${t}`); } });
