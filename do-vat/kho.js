// KHO ĐẠO CỤ: mã → mô-đun. Thêm đạo cụ thì thêm một dòng ở đây.
import cua from './cua.js'; import denPin from './den-pin.js';
export const DO_VAT = Object.fromEntries([cua, denPin].map(m => [m.ma, m]));
