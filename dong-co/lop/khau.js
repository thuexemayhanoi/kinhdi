// KHẨU HÌNH: bảng viseme có giờ của từng câu (am-thanh/khau.py) → bộ số miệng cho hinh/nguoi/dau.js. Chỉ đọc khẩu hình của chính giọng nhân vật, không nghe bản đã trộn.
// Dòng mới [t, mo, rong, tron, khep, rang, luoi, ham]; dòng cũ [t, mo, rong, tron] vẫn chạy, khi đó hàm đi theo độ mở như trước.
import { cl, lerp, ss } from '../../hinh/nen.js';
// cùng một âm nhưng gắng giọng khác nhau: hàm, môi mở, bè, chúm. Thì thầm: hàm gần như đứng yên, môi làm việc rõ hơn để bù tiếng. To, hét: hàm hạ sâu, mép kéo căng.
export const GANG = { thuong: { ham: 1, mo: 1, rong: 1, tron: 1 }, cham: { ham: 1.04, mo: 1.02, rong: 1, tron: 1 }, so: { ham: .9, mo: .95, rong: 1.08, tron: .95 }, gap: { ham: .88, mo: .92, rong: 1, tron: .9 }, yeu: { ham: .72, mo: .8, rong: .85, tron: .9 }, 'thi-tham': { ham: .55, mo: .78, rong: 1.15, tron: 1.12 }, to: { ham: 1.34, mo: 1.15, rong: 1.2, tron: 1, cang: .25 }, het: { ham: 1.6, mo: 1.25, rong: 1.35, tron: .85, cang: .6 } };
const HAM = .72, VAO = .16, RA = .24;   // hàm hết cỡ khi nói thường; giây hòa từ nét mặt vào lời và ra khỏi lời
const COT = ['mo', 'rong', 'tron', 'khep', 'rang', 'luoi', 'ham'];
export function tra(K, u, ra = {}) {   // K tăng dần theo giây, tìm đôi: câu dài có cả nghìn dòng
  let a = 0, b = K.length - 1; if (u <= K[0][0]) b = 0; else if (u >= K[b][0]) a = b; else { while (b - a > 1) { const m = (a + b) >> 1; if (K[m][0] <= u) a = m; else b = m; } } const A = K[a], B = K[b], e = A === B ? 0 : cl((u - A[0]) / (B[0] - A[0])); for (let i = 0; i < 7; i++) ra[COT[i]] = A.length > i + 1 ? lerp(A[i + 1], B[i + 1], e) : undefined; return ra;
}
// phần của lời trong miệng lúc này: 0 là hoàn toàn theo nét mặt. Hết câu miệng về nét mặt dần dần, không sập lại
export const phanLoi = (l, u) => ss(-VAO, -.02, u) * (1 - ss(l.dai - .06, l.dai + RA, u));
export function miengLuc(thoai, t) {
  let L = null, k = 0; for (const l of thoai) { if (!l.khau?.length) continue; const u = t - l.t; if (u <= -VAO || u >= (l.dai || 0) + RA) continue; const q = phanLoi(l, u); if (q > k) { k = q; L = l; } } if (!L) return null;
  const u = t - L.t, r = tra(L.khau, cl(u, 0, L.dai)), g = GANG[L.kieu] || GANG.thuong, moi = L.khau[0].length > 4; r.k = k; r.cang = g.cang || 0;
  if (!moi) { delete r.ham; delete r.khep; delete r.rang; delete r.luoi; r.mo = cl(r.mo * g.mo); return r; }
  // lấy hơi: môi hé ra ngay trước tiếng đầu, trừ khi câu mở đầu bằng âm khép môi
  const hoi = ss(-VAO, -.07, u) * (1 - ss(-.05, .03, u)) * (1 - cl(Math.max(...L.khau.slice(0, 8).map(q => q[4])) * 1.5));
  r.mo = cl(r.mo * g.mo + hoi * .12); r.rong = cl(r.rong * g.rong); r.tron = cl(r.tron * g.tron); r.ham = cl(r.ham * HAM * g.ham + hoi * .09); r.duoiLen = r.rang; return r;
}
export default { ten: 'khau', sau(dx, s, t) { if (dx.thoai?.length) s.khau = miengLuc(dx.thoai, dx.gioDien(t)); } };
