// ĐẠO CỤ NHẬT (VD30–VD49), gom một chỗ để kho.js chỉ cần một dòng.
import gheDua from './ghe-dua.js'; import cuaTruot from './cua-truot.js'; import { DO_PHONG } from './do-nhat-phong.js';
export const DO_NHAT = [gheDua, cuaTruot, ...DO_PHONG];
