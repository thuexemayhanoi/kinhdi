// Nội suy track đạo cụ, ánh sáng: [[t, giá trị, kiểu đường cong]]
import { lerp, EASE } from '../hinh/nen.js';
export const lucKhoa = (K, t) => { if (!K || !K.length) return null; if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const a = K[i - 1], b = K[i], u = (EASE[b[2]] || EASE.mem)((t - a[0]) / (b[0] - a[0] || 1e-6)); return Array.isArray(a[1]) ? a[1].map((v, j) => lerp(v, b[1][j], u)) : lerp(a[1], b[1], u); } return K[K.length - 1][1]; };
