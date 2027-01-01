// Toán dùng chung. Mọi hàm tất định: cùng đầu vào, cùng kết quả trên mọi máy.
import * as THREE from 'three';
export { THREE };
export const PI = Math.PI, TAU = PI * 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { const t = cl((x - a) / (b - a || 1e-9)); return t * t * (3 - 2 * t); };
export const EASE = { deu: t => t, mem: t => t * t * (3 - 2 * t), vao: t => t * t * t, ra: t => 1 - (1 - t) ** 3, nhanh: t => 1 - (1 - t) ** 5, giat: t => t < .5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2, bat: t => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; }, giu: t => t < 1 ? 0 : 1, roi: t => t * t };
export const hatGiong = s => { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export const bam = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
export const h1 = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
export const nhieu = (t, s = 0) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(h1(i + s * 57.3), h1(i + 1 + s * 57.3), u) * 2 - 1; };
export const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const hexTT = h => new THREE.Color(h);   // sRGB hex → tuyến tính
export const tronHex = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
export const damHex = (h, k) => '#' + new THREE.Color(h).multiplyScalar(k).getHexString();
