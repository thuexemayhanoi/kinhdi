// KHO HIỆN TƯỢNG SIÊU NHIÊN: mã → mô-đun.
import HT01 from './cua-thu-hai.js';
import HT02 from './bong-nguoi.js';
// kỹ xảo chung: kính mờ, gương trễ, đồ vật đổi chỗ, bụi, bóng đen, khe cửa, hơi thở
import HT03 from './kinh-mo.js'; import HT04 from './guong-tre.js'; import HT05 from './vat-doi-cho.js'; import HT06 from './bui.js'; import HT07 from './bong-ngang.js'; import HT08 from './khe-cua.js'; import HT10 from './hoi-tho.js';
export const HIEN_TUONG = Object.fromEntries([HT01, HT02, HT03, HT04, HT05, HT06, HT07, HT08, HT10].map(m => [m.ma, m]));
