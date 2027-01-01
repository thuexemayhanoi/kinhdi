// KHO ĐẠO CỤ: mã → mô-đun. Thêm đạo cụ thì thêm một dòng ở đây.
import cua from './cua.js'; import denPin from './den-pin.js'; import guong from './guong.js';
// phía Mỹ (VD10–VD29)
import denBan from './den-ban.js'; import denTran from './den-tran.js'; import khungTranh from './khung-tranh.js'; import banConsole from './ban-console.js'; import giaKho from './gia-kho.js'; import hopCacTong from './hop-cac-tong.js'; import dienThoai from './dien-thoai.js'; import dongHo from './dong-ho.js'; import congTac from './cong-tac.js';
const MY = [denBan, denTran, khungTranh, banConsole, giaKho, hopCacTong, dienThoai, dongHo, congTac];
export const DO_VAT = Object.fromEntries([cua, denPin, guong, ...MY].map(m => [m.ma, m]));
import { DO_NHAT } from './do-nhat.js';
export const DO_VAT = Object.fromEntries([cua, denPin, ...MY, ...DO_NHAT].map(m => [m.ma, m]));
