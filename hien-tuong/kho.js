// KHO HIỆN TƯỢNG SIÊU NHIÊN: mã → mô-đun.
import HT01 from './cua-thu-hai.js';
import HT02 from './bong-nguoi.js';
export const HIEN_TUONG = Object.fromEntries([HT01, HT02].map(m => [m.ma, m]));
