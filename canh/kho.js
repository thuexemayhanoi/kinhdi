// KHO BỐI CẢNH: mã → mô-đun.
import BC00 from './BC00.js';
import BC01 from './BC01.js';
import BC11 from './BC11.js';
import BC02 from './BC02.js'; import BC03 from './BC03.js';
export const BOI_CANH = Object.fromEntries([BC00, BC01, BC02, BC03, BC11].map(m => [m.ma, m]));
