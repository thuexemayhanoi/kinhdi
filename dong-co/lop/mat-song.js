// MẶT SỐNG: ánh mắt, chớp, vi biểu cảm, chuyển cảm xúc (phiên C)
// Nét mặt trong kịch bản là đích; lớp này lo đường đi tới đích: mắt đổi trước, mày theo, miệng sau cùng; bùng lên rồi dịu; hơi thở, run, giật mình luôn hiện ra mặt.
// Chỉ phụ thuộc track + t. Thực thể (ma_) để nguyên: mặt nó không được sống.
import { cl, lerp, ss, h1, nhieu } from '../../hinh/nen.js';
import { N0, NET, layNet, tronNet } from '../../hinh/nguoi/net.js';
// [trễ, kéo dài] theo thời gian chuyển của nét: mắt 0, mày .05, má và miệng .14
const NHIP = { mat: [0, .72], may: [.06, .85], mieng: [.16, 1.2] }, NHOM = {}; for (const k in N0) NHOM[k] = /^(mo|moL|moR|duoi|dong|sup)$/.test(k) ? 'mat' : /^(ma|mc|ni|maL|maR|mcL|mcR|lech|nep)$/.test(k) ? 'may' : 'mieng';
const KHOA = Object.keys(N0);
// bảng nét đã nhân hệ số, tính một lần
const bangNet = dx => { const T = dx.T.net || [], C = dx._net; if (C && C.T === T && C.n === T.length) return C; return dx._net = { T, n: T.length, D: T.map(q => layNet(q.ten, q.k ?? 1)) }; };
export function netSong(dx, t) {
  const { T, D } = bangNet(dx); if (dx.yenTat?.(t, 'tat')) { let r = { ...N0 }; for (let i = 0; i < T.length && t >= T[i].t; i++) r = tronNet(r, D[i], ss(0, T[i].dai ?? .45, t - T[i].t)); return r; } const r = { ...N0 }; let cuoi = null;
  for (let i = 0; i < T.length && t >= T[i].t; i++) { const q = T[i], d = D[i], u = t - q.t, L = q.dai ?? .45, nhanh = L < .05; cuoi = q; for (const k of KHOA) { const [tre, keo] = NHIP[NHOM[k]], w = nhanh ? ss(0, L, u) : ss(tre * L, tre * L + keo * L, u), qua = nhanh || q.k === 0 ? 0 : .14 * ss(tre * L, (tre + keo) * L, u) * Math.exp(-Math.max(0, u - (tre + keo) * L) / .38); r[k] += (d[k] - r[k]) * w * (1 + (NHOM[k] === 'mat' ? .7 : 1) * qua); } }
  // không ai trợn mắt mãi: qua lúc đầu thì mí dịu xuống một phần, còn lại là căng ở mày
  if (cuoi && r.mo > 1.08) r.mo = 1 + (r.mo - 1) * (1 - .30 * ss(1.1, 3.4, t - cuoi.t)); return r;
}
// ——— chớp mắt ———
// Khoảng cách giữa hai lần chớp đổi theo trạng thái và lệch hẳn nhau (phân bố mũ có chặn), không có chu kỳ. Chớp cũng rơi vào lúc đổi chỗ nhìn, lúc dứt câu, lúc giật mình.
const dang = (u, c) => u <= 0 || u >= c.v + c.g + c.r ? 0 : u < c.v ? ss(0, c.v, u) : u < c.v + c.g ? 1 : 1 - ss(0, c.r, u - c.v - c.g);
function bangChop(dx) {
  const M = dx.chopThem || [], C = dx._chop; if (C && C.M === M && C.n === M.length) return C.E; const E = [], sd = dx.sd, T = dx.T, them = (t, k = 1, v = .07, g = .015, r = .16) => { if (t > 0 && !E.some(e => Math.abs(e.t - t) < .34)) E.push({ t, k, v, g, r }); };
  for (const g of T.giat || []) them(g.t + .02, .9, .05, .02, .13); for (const t of M) them(t, .9); for (const l of dx.thoai || []) them(l.t + (l.dai || 1) + .12); for (const q of T.net || []) if (/^(nhenhom|kietsuc|met)$/.test(q.ten)) them(q.t + .12, 1, .16, .22, .38); else if (/^(binh|longo|buon)$/.test(q.ten)) them(q.t + .06);
  let t = .5 + 2.2 * h1(sd * 1.7), i = 0; while (t < dx.dai) { const n = netSong(dx, t), cang = cl((n.mo - 1) / .3), met = cl((.8 - n.mo) / .4), nhip = lerp(lerp(3.3, 5.6, cang), 2.5, met), e = nhip * cl(-Math.log(1 - .97 * h1(i * 3.31 + sd)), .22, 2.1); them(t, 1, .07 + .05 * met, .015 + .06 * met, .15 + .12 * met); if (h1(i * 5.3 + sd) > .80) them(t + .36, .75); t += e; i++; }
  E.sort((a, b) => a.t - b.t); dx._chop = { M, n: M.length, E }; return E;
}
// kịch bản đè lên theo đúng thứ tự ghi: đoạn mở/nhắm thay hẳn, giờ lẻ thì cộng một cái chớp
export function chopSong(dx, t) { let r = 0; for (const e of bangChop(dx)) { if (e.t > t) break; r = Math.max(r, e.k * dang(t - e.t, e)); } for (const q of dx.T.chop || []) { if (typeof q === 'number') r = Math.max(r, dang(t - q, CHOP_LE)); else if (t >= q.t0 && t <= q.t1) r = q.k ?? (q.kieu === 'mo' ? 0 : 1); } return cl(r); }
const CHOP_LE = { v: .07, g: .015, r: .16 };
// ——— liếc nhỏ ——— mắt người không bao giờ đứng một chỗ: dừng 0,3–1,8 giây rồi nhảy một quãng nhỏ trong 40 ms. Sợ thì nhảy rộng và dày, trống rỗng thì gần như không
function bangLiec(dx) { if (dx._liec) return dx._liec; const L = [], sd = dx.sd; let t = -1, i = 0; while (t < dx.dai + 1) { L.push([t, h1(i * 2.17 + sd) * 2 - 1, h1(i * 4.91 + sd * 1.3) * 2 - 1]); t += .30 + 1.5 * h1(i * 6.13 + sd) ** 1.7; i++; } return dx._liec = L; }
const tim = (L, t) => { let a = 0, b = L.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (L[m][0] <= t) a = m; else b = m - 1; } return a; };
// ——— vi biểu cảm ——— co cơ thoáng qua 0,2–0,4 giây, chỉ khi trong lòng có chuyện: nhíu, mím, giật khóe, căng mí dưới
const VI = [{ ni: .40, ma: .18 }, { mim: .55, cam: .25 }, { keL: -.28, cang: .18 }, { duoi: .45 }, { mcL: .30 }, { keR: -.25, canh: .5 }];
function bangVi(dx) { if (dx._vi) return dx._vi; const L = [], sd = dx.sd; let t = 1 + 2 * h1(sd * 2.9), i = 0; while (t < dx.dai) { L.push([t, VI[Math.floor(h1(i * 7.7 + sd) * VI.length)], .24 + .22 * h1(i * 1.9 + sd)]); t += 1.9 + 3.6 * h1(i * 3.7 + sd * 1.1); i++; } return dx._vi = L; }
// ——— mắt hết tầm ——— đích ở quá sau lưng: mắt dồn vào khóe được chừng một giây rồi phải nới ra, thỉnh thoảng mới liếc lại. Bảng: đã hết tầm bao lâu, 60 Hz
function bangHetTam(dx) { const N = dx.N; if (!N) return null; if (dx._het?.N === N.my) return dx._het.A; const n = dx.n, A = new Float32Array(n); for (let j = 1; j < n; j++) { const du = Math.abs(Math.atan2(Math.sin(N.my[j] - N.dy[j] - N.vy[j] - N.hy[j]), Math.cos(N.my[j] - N.dy[j] - N.vy[j] - N.hy[j]))); A[j] = du > .56 ? A[j - 1] + 1 / 60 : Math.max(0, Math.min(A[j - 1], 1) - 1 / 15); } dx._het = { N: N.my, A }; return A; }
const noiMat = (u, sd) => { if (u < .9) return 1; let k = 1 - .34 * ss(.9, 1.35, u), a = 2.4, i = 0; while (a < u) { const d = .35 + .35 * h1(i * 3.3 + sd); k += .32 * ss(a, a + .07, u) * (1 - ss(a + d, a + d + .12, u)); a += d + 1.5 + 2.2 * h1(i * 5.1 + sd); i++; } return k; };
const thuoc = n => cl(Math.max(n.ma, 0) * .7 + Math.max(n.mc, 0) * .25 + n.ni * .5 + n.cang * .3 + Math.max(0, n.mo - 1));   // mức căng đang hiện trên mặt
export default {
  ten: 'mat-song',
  chuanBi(dx) { if (dx.ma_) return; dx._net = dx._chop = dx._liec = dx._vi = null; dx.netLuc = t => netSong(dx, t); dx.chopLuc = t => chopSong(dx, t); },
  sau(dx, s, t) {
    if (dx.ma_ || dx.yenTat?.(t, 'tat')) return; const n = s.net, sd = dx.sd, cang0 = thuoc(n), cong = (k, v) => { n[k] += v; };
    // giật mình: mày và mí bật lên trong 0,1 giây dù kịch bản chưa kịp đổi nét
    let giat = 0; for (const g of dx.T.giat || []) { const u = t - g.t; if (u > 0 && u < 2.4) giat = Math.max(giat, (g.k ?? 1) * ss(.02, .12, u) * Math.exp(-Math.max(0, u - .12) / .5)); } if (giat > .01) { const a = giat * (1 - .55 * cang0); cong('mo', .40 * a); cong('mc', .65 * a); cong('ma', .30 * a); cong('mi', .24 * a * (1 - n.mim)); cong('cang', .45 * a); cong('dong', -.25 * a); }
    // người đang run thì mặt không thể bình thản: kéo về phía sợ phần còn thiếu, môi và cằm run theo
    if (s.run > .02) { const w = .62 * s.run * (1 - cang0); if (w > .01) { const S = NET.so; for (const k in S) n[k] = lerp(n[k], S[k], w); } const q = f => nhieu(t * f, sd + f) * s.run; cong('cam', .30 * s.run + q(10.7) * .22); cong('keL', q(8.3) * .09); cong('keR', q(9.1) * .09); cong('duoi', .15 * s.run + q(7.1) * .10); }
    // hơi thở: nín thì mím môi, cánh mũi khép; thở gấp thì môi hé theo từng nhịp, cánh mũi nở lúc hít, miệng hé nhất lúc thở ra
    const q = { ...dx.thoLuc(t) }, H = dx.T.tho || [], co = H.length; /* nhịp thở đổi bậc ở track; mặt phải đổi dần */ { let i = H.length - 1; while (i >= 0 && t < H[i].t) i--; if (i >= 0) q.nhip = lerp(i ? H[i - 1].nhip ?? 13 : 13, q.nhip, ss(0, .40, t - H[i].t)); } const nin = co ? ss(6, 2.5, q.nhip) * (1 - ss(.15, .45, n.mi)) : 0, doc = dx.docLuc?.[dx.tang ?? 0] || 0 /* thở dốc sau khi chạy, do lớp đứng yên tính */, gap = Math.max(doc, co ? cl((q.nhip - 15) / 12) * cl((q.sau - .35) / .4) : 0), hit = q.pha < .42 ? Math.sin(Math.PI * q.pha / .42) : 0, ra = q.pha > .42 ? Math.sin(Math.PI * cl((q.pha - .42) / .5)) : 0;
    if (nin > .01) { cong('mim', .55 * nin * (1 - n.mim)); cong('canh', -.2 * nin); cong('mi', -n.mi * .8 * nin); } if (gap > .01) { cong('mi', (gap * (.07 + .09 * ra) + doc * (.06 + .10 * ra)) * (1 - .6 * n.mi)); cong('canh', gap * .7 * hit); cong('mim', -n.mim * .7 * gap); cong('hoD', gap * .15 * ra); cong('mc', gap * .08 * hit); } else cong('canh', .15 * hit * q.sau);
    // vi biểu cảm theo mức căng; người đang lộ rõ nỗi sợ thì bớt, vì mặt đã nói hết
    const V = bangVi(dx), j = tim(V, t), [t0, m, d] = V[j], u = (t - t0) / d; if (u > 0 && u < 1) { const k = Math.sin(Math.PI * u) * (.16 + .9 * cang0 * (1 - .6 * cang0)); for (const e in m) cong(e, m[e] * k); }
    // hai nửa mặt không bao giờ bằng nhau, cơ mặt trôi rất chậm
    const le = h1(sd * 9.1) * 2 - 1; cong('maL', .10 * le * n.ma); cong('mcR', -.10 * le * n.mc); cong('keL', .10 * le * n.ke + .025 * nhieu(t * .31, sd + 41)); cong('mc', .035 * nhieu(t * .23, sd + 42)); cong('duoi', .05 * nhieu(t * .37, sd + 43));
    n.mo = cl(n.mo, 0, 1.72); n.mi = cl(n.mi, 0, .8); n.mim = cl(n.mim); n.dong = cl(n.dong, .32, 1.5); n.duoi = cl(n.duoi, -.3, 1);
    const H2 = bangHetTam(dx); if (H2) { const k = noiMat(H2[Math.min(dx.n - 1, Math.max(0, Math.round(t * 60)))], sd); if (k < 1) s.nhin = [s.nhin[0] * k, s.nhin[1]]; }
    // liếc nhỏ quanh điểm đang nhìn; lúc kịch bản bắt nhìn trừng trừng (@chop kieu=mo) thì mắt đứng im
    if ((dx.T.chop || []).some(c => c.kieu === 'mo' && t >= c.t0 && t <= c.t1) || dx.yenTat?.(t)) return; const L = bangLiec(dx), i = tim(L, t), a = L[i], b = L[Math.max(0, i - 1)], w = ss(0, .04, t - a[0]), trong = cl((n.dong - 1.05) / .2), moiNhin = (dx.T.nhin || []).reduce((m, q) => q.t <= t ? q.t : m, -9), bien = (.018 + .022 * cang0) * (1 - .8 * trong) * ss(1.2, 3.6, t - moiNhin); /* vừa liếc tới thì khóa vào đó, một lúc sau mắt mới lang thang */ s.nhin = [cl(s.nhin[0] + lerp(b[1], a[1], w) * bien, -1, 1), cl(s.nhin[1] + lerp(b[2], a[2], w) * bien * .55, -1, 1)];
  },
};
