// KHO ĐẠO CỤ: mã → mô-đun. Thêm đạo cụ thì thêm một dòng ở đây.
import cua from './cua.js'; import denPin from './den-pin.js'; import guong from './guong.js'; import vachNan from './vach-nan.js'; import manGiay from './man-giay.js';
// phía Mỹ (VD10–VD29)
import denBan from './den-ban.js'; import denTran from './den-tran.js'; import khungTranh from './khung-tranh.js'; import banConsole from './ban-console.js'; import giaKho from './gia-kho.js'; import hopCacTong from './hop-cac-tong.js'; import dienThoai from './dien-thoai.js'; import dongHo from './dong-ho.js'; import congTac from './cong-tac.js';
import banAn from './ban-an.js'; import { VAT_DON } from './vat-don.js';   // vật đơn cho phim nền thử kỹ thuật
import { DO_NHAT } from './do-nhat.js';
import tuiXach from './tui-xach.js'; import thanhGo from './thanh-go.js';
import denCay from './den-cay.js'; import gheGo from './ghe-go.js'; import mayGiat from './may-giat.js'; import tuLanh from './tu-lanh.js'; import bupBe from './bup-be.js'; import xeNoi from './xe-noi.js'; import hopNhac from './hop-nhac.js'; import gheSofa from './ghe-sofa.js'; import tiVi from './ti-vi.js';
const MY = [denBan, denTran, khungTranh, banConsole, giaKho, hopCacTong, dienThoai, dongHo, congTac, denCay, gheGo, mayGiat, tuLanh, bupBe, xeNoi, hopNhac, gheSofa, tiVi, banAn];
export const DO_VAT = Object.fromEntries([cua, denPin, guong, vachNan, manGiay, tuiXach, thanhGo, ...MY, ...DO_NHAT, ...VAT_DON].map(m => [m.ma, m]));
