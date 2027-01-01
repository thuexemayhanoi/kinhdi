// KHO BỐI CẢNH: mã → mô-đun.
import BC00 from './BC00.js';
import BC01 from './BC01.js';
import BC02 from './BC02.js'; import BC03 from './BC03.js'; import BC04 from './BC04.js';
import BC11 from './BC11.js'; import BC12 from './BC12.js'; import BC13 from './BC13.js';
export const BOI_CANH = Object.fromEntries([BC00, BC01, BC02, BC03, BC04, BC11, BC12, BC13].map(m => [m.ma, m]));
