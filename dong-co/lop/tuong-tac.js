// TƯƠNG TÁC: hai người và vật dùng chung (phiên E)
// Hai người không bao giờ hỏi vòng: điểm hẹn của hai bàn tay tính từ tư thế thô (mức 0) của cả hai, mỗi người tự đưa tay tới đó. Xem DienXuat.lucMuc.
// Lệnh ở đây chỉ đổi thành track sẵn có (nhin, tay, di, cam…) và ba track riêng: nghieng (nghiêng thân có chủ ý), nen `buong` và `cam.tu`, nên bộ soát và máy quay đọc được như lệnh thường.
import { THREE, V, cl, lerp, ss } from '../../hinh/nen.js';
const RAD = Math.PI / 180, goc = a => Math.atan2(Math.sin(a), Math.cos(a)), TREN = V(0, 1, 0);

// ——— điểm hẹn: 'chung.<kiểu>.<tôi>.<tay tôi>.<người kia>.<tay người kia>[.<thứ tự>.<vật>.<lệch mm>]' ———
export function diemChung(CS, [kieu, a, ba, b, bb, thu, vat, lech], t) {
  const A = CS.nguoi[a], B = CS.nguoi[b]; if (!A || !B) return null;
  const doc = (n, s) => { const J = n.lucMuc(t, 0).J; return { vai: J['vai' + s].clone(), nguc: J.nguc.clone(), tam: .547 * n.X.k }; }, p = doc(A, ba), q = doc(B, bb), v = x => [x.x, x.y, x.z];
  if (kieu === 'trao') { // vật dựng đứng giữa hai người; hai bàn tay nắm hai khúc khác nhau của cùng một trục
    const M = V().lerpVectors(p.nguc, q.nguc, .5); M.y = Math.min(p.nguc.y, q.nguc.y) - .10; if (+thu) M.y += (+lech || 0) / 1000;
    const f = V().subVectors(M, p.vai).setY(0).normalize(), long = V().crossVectors(TREN, f).multiplyScalar(ba === 'R' ? 1 : -1), h = CS.VAT[vat]?.mod.diem?.('', CS.VAT[vat].f(0), CS.VAT[vat].ts, 0)?.hinh;
    return { p: v(M), phap: v(long.negate()), truc: [0, 1, 0], ngon: v(f), ...(h ? { hinh: { ...h, tuDo: 0 } } : {}) };
  }
  // nắm tay: điểm giữa hai vai, thả thấp tới khi cả hai khuỷu chỉ còn hơi gập. Người kéo thì tay căng hơn nên điểm hẹn cao hơn
  const M = V().lerpVectors(p.vai, q.vai, .5), nua = Math.hypot(p.vai.x - q.vai.x, p.vai.z - q.vai.z) / 2, r = Math.min(p.tam, q.tam) * (kieu === 'keo' ? .965 : .93); M.y = Math.min(p.vai.y, q.vai.y) - Math.sqrt(Math.max(.01, r * r - nua * nua));
  // hai lòng bàn tay quay vào nhau trên cùng một pháp tuyến ngang
  const D = V().subVectors(q.vai, p.vai).setY(0).normalize(), f = V().subVectors(M, p.vai).normalize(); let long; if (ba === bb) long = V().crossVectors(TREN, D).multiplyScalar(ba === 'R' ? 1 : -1); else long = V().crossVectors(TREN, ba === 'R' ? D : D.negate()).multiplyScalar(ba === 'R' ? -1 : 1);
  const ng = f.addScaledVector(long, -f.dot(long)).normalize().applyAxisAngle(long, (ba === 'R' ? 1 : -1) * CHEO * RAD), truc = V().crossVectors(ng, long);
  return { p: v(M), phap: v(long.negate()), truc: v(truc), ngon: v(ng), hinh: { loai: 'hop', kich: [.088, .066, .026], tuDo: 0 } };
}
const CHEO = 38;   // độ, mỗi bàn tay chéo đi để ngón ôm được cạnh tay kia chứ không ốp thẳng vào nhau

// ——— vị trí lúc viết kịch bản (suy từ track, chưa có bộ xương) ———
export function choTai(n, t) {
  let p = n.dat.slice(0, 2), y = n.dat[2] || 0; const V2 = [...n.di.map(q => [q.t0, q, 1]), ...n.xoay.map(q => [q.t0, q, 0])].sort((a, b) => a[0] - b[0]);
  for (const [t0, q, di] of V2) { if (t < t0) break; if (!di) { y = q.yaw; continue; } const L = [p, ...(q.qua || []), q.den], l = []; let tg = 0; for (let i = 1; i < L.length; i++) { l.push(Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); tg += l[i - 1]; } let s = tg * cl((t - t0) / ((q.t1 ?? t0 + 1) - t0 || 1)), i = 0; while (i < l.length - 1 && s > l[i]) s -= l[i++]; const u = l[i] ? cl(s / l[i]) : 1, a = L[i], b = L[i + 1]; const h = Math.atan2(b[0] - a[0], b[1] - a[1]) / RAD + (q.kieu === 'lui' ? 180 : 0); y = t >= q.t1 && q.yaw != null ? q.yaw : q.mat ?? h; p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; }
  return { x: p[0], z: p[1], yaw: y };
}
const huong = (a, b) => Math.atan2(b.x - a.x, b.z - a.z) / RAD, lech = (y, h) => goc((h - y) * RAD) / RAD;
// tay nào của `n` gần người kia hơn
const tayGan = (n, t, kia) => { const a = choTai(n, t), b = choTai(kia, t); return lech(a.yaw, huong(a, b)) > 15 ? 'L' : 'R'; };   // ngay trước mặt thì dùng tay phải
const quay = (n, k, kia, t, { nguong = 28, chua = 8 } = {}) => { const a = choTai(n, t), b = choTai(kia, t), h = huong(a, b), d = lech(a.yaw, h); n.nhin.push({ t, dich: k + '.mat', nhanh: 1, dau: 1 }); if (Math.abs(d) < nguong) return t + .3; const dai = .7 + Math.abs(d) / 180 * .8; n.xoay.push({ t0: t + .22, t1: +(t + .22 + dai).toFixed(3), yaw: +(a.yaw + d - Math.sign(d) * chua).toFixed(1) }); return t + .22 + dai; };
const nam = (n, ben, dich, t0, t1, o = {}) => n.tay.push({ ben, t0, t1, dich, kieu: 'nam', vao: .6, ra: .5, ...o });
// bị chạm: da biết trước, vai co, rồi mắt liếc xuống chỗ chạm, rồi mới nhìn mặt người kia. Mỗi lớp trễ thêm một nhịp
function phanUng(n, tc, ai, ben, k = .5, tre = .16, xuong = true) { const q = []; if (k > .02) n.giat.push({ t: tc + tre, k: k * .55 }); if (k > .3) n.net.push({ t: tc + tre + .05, ten: 'ngac', k: .35 + k * .4, dai: .18 }, { t: tc + tre + 1.1, ten: 'binh', k: .8, dai: .9 }); if (xuong) n.nhin.push({ t: tc + tre + .08, dich: ai + '.tay' + ben, nhanh: 1.2, dau: .75 }); n.nhin.push({ t: tc + tre + (xuong ? .62 : .1), dich: ai + '.mat', nhanh: 1, dau: 1 }); return q; }
const nghieng = (n, t, den, P, o = {}) => (n.nghieng ||= []).push({ t, den, vao: o.vao ?? .7, ra: o.ra ?? .7, P });
const ben2 = b => b === 'L' ? 'R' : 'L';

export const lenh = {
  // @quayve B A : B nghe A nói (hoặc gọi) thì mắt tới trước, rồi đầu, rồi cả người quay về phía A
  quayve(n, { x, o, t }, cx) { return quay(n, x[1], cx.nguoi(x[1]), t, { nguong: o.nguong ?? 28 }); },
  // @doithoai A B t= den= : viết SAU các câu thoại. Ai nói thì người kia nhìn; người nói thỉnh thoảng đưa mắt đi chỗ khác rồi quay lại; người nghe gật nhẹ khi hết câu
  doithoai(n, { x, o, t }, cx) {
    const [a, b] = x, N = { [a]: n, [b]: cx.nguoi(b) }, den = o.den ? cx.gio(o.den) : cx.c.dai, L = cx.film.thoai.filter(l => cx.film.canh[l.canh] === cx.c && N[l.nv] && l.t >= t - .01 && l.t < den).sort((p, q) => p.t - q.t); quay(n, b, N[b], t); quay(N[b], a, n, t + .25);
    L.forEach((l, i) => { const noi = N[l.nv], kia = l.nv === a ? b : a, nghe = N[kia], p = choTai(noi, l.t), q = choTai(nghe, l.t), h = huong(p, q) * RAD, s = i % 2 ? 1 : -1, xa = [q.x + Math.cos(h) * .62 * s, 1.18 - .12 * (i % 3), q.z - Math.sin(h) * .62 * s];
      nghe.nhin.push({ t: l.t + .18 + .07 * (i % 3), dich: l.nv + '.mat', nhanh: 1, dau: 1 }); if (l.dai > 1.3) noi.nhin.push({ t: l.t + .05, dich: xa.map(v => +v.toFixed(3)), nhanh: .9, dau: .45 }, { t: l.t + Math.min(.85, l.dai * .42), dich: kia + '.mat', nhanh: 1, dau: 1 }); else noi.nhin.push({ t: l.t - .1, dich: kia + '.mat', nhanh: 1, dau: 1 });
      nghieng(noi, l.t - .1, l.t + l.dai, { sr: [.045, 0, 0], hd: [-.03, 0, .03 * s] }, { vao: .5, ra: .8 }); nghieng(nghe, l.t + l.dai * .72, l.t + l.dai * .72 + .22, { hd: [.13, 0, 0] }, { vao: .22, ra: .3 }); }); return den; },
  // @dicanh B A ben=L xa=.55 : B đi cạnh A, chép đường và nhịp của A (các đoạn @di của A bắt đầu từ t)
  dicanh(n, { x, o, t }, cx) { const A = cx.nguoi(x[1]), D = A.di.filter(q => q.t0 >= t - .05 && (!o.den || q.t0 < cx.gio(o.den))), s = o.ben === 'R' ? -1 : 1, xa = o.xa ?? .55; if (!D.length) throw Error(`@dicanh: ${x[1]} chưa có @di nào từ ${t} s`); let e = t;
    for (const q of D) { const a = choTai(A, q.t0), P = [[a.x, a.z], ...(q.qua || []), q.den], ra = P.map((p, i) => { const u = P[Math.max(0, i - 1)], v = P[Math.min(P.length - 1, i + 1)], h = Math.atan2(v[0] - u[0], v[1] - u[1]); return [+(p[0] + Math.cos(h) * xa * s).toFixed(3), +(p[1] - Math.sin(h) * xa * s).toFixed(3)]; }), h1 = Math.atan2(P.at(-1)[0] - P.at(-2)[0], P.at(-1)[1] - P.at(-2)[1]) / RAD; const r = { t0: q.t0 + (o.tre || 0), t1: q.t1 + (o.tre || 0), den: ra.at(-1), kieu: o.kieu || q.kieu, yaw: q.yaw ?? +h1.toFixed(1) }; if (ra.length > 2) r.qua = ra.slice(1, -1); n.di.push(r); e = r.t1; } return e; },
  // @ditheo B A tre=.6 xa=1 : B đi theo vết chân A, chậm hơn một nhịp, dừng cách A một khoảng
  ditheo(n, { x, o, t }, cx) { const A = cx.nguoi(x[1]), q = A.di.filter(d => d.t0 >= t - .05).sort((a, b) => a.t0 - b.t0)[0], xa = o.xa ?? 1; if (!q) throw Error(`@ditheo: ${x[1]} chưa có @di nào từ ${t} s`); const a = choTai(A, q.t0), P = [[a.x, a.z], ...(q.qua || []), q.den]; let con = xa; while (P.length > 1) { const u = P.at(-2), v = P.at(-1), l = Math.hypot(v[0] - u[0], v[1] - u[1]); if (l > con) { P[P.length - 1] = [+(v[0] + (u[0] - v[0]) * con / l).toFixed(3), +(v[1] + (u[1] - v[1]) * con / l).toFixed(3)]; break; } con -= l; P.pop(); } const r = { t0: q.t0 + (o.tre ?? .6), t1: q.t1 + (o.tre ?? .6), den: P.at(-1), kieu: o.kieu || q.kieu }; if (P.length > 2) r.qua = P.slice(1, -1); if (P.length < 2) throw Error('@ditheo: xa dài hơn cả đường đi'); n.di.push(r); if (!o.khongnhin) n.nhin.push({ t: r.t0, dich: x[1] + '.nguc', nhanh: .9, dau: .8 }); return r.t1; },
  // @chamvai A B t= den= [tay=R] [vai=L] [k=.5] : đặt tay lên vai; B phản ứng trễ rồi quay nhìn
  chamvai(n, { x, o, t }, cx) { const B = cx.nguoi(x[1]), s = o.tay || tayGan(n, t, B), a = choTai(n, t), b = choTai(B, t), v = o.vai || (lech(b.yaw, huong(b, { x: a.x + Math.cos(a.yaw * RAD) * (s === 'L' ? .25 : -.25), z: a.z - Math.sin(a.yaw * RAD) * (s === 'L' ? .25 : -.25) })) > 0 ? 'L' : 'R'), den = o.den ? cx.gio(o.den) : t + 1.8, vao = o.vao ?? .65; n.nhin.push({ t: t - .1, dich: `${x[1]}.vai${v}`, nhanh: 1, dau: .8 }, { t: t + vao + .3, dich: x[1] + '.mat', nhanh: 1, dau: 1 }); nam(n, s, `${x[1]}.vai${v}`, t, den, { kieu: 'long', vao, ra: .55 }); cx.su({ t: t + vao, loai: 'cham', ai: x[0], gi: x[1] }); phanUng(B, t + vao, x[0], s, o.k ?? .5, o.tre ?? .16); return den; },
  // @namtay A B t= den= [tay=R] [kia=L] [keo=1] : hai bàn tay nắm nhau. Người kia đưa tay ra trễ hơn một chút
  namtay(n, { x, o, t }, cx) { const B = cx.nguoi(x[1]), s = o.tay || tayGan(n, t, B), r = o.kia || tayGan(B, t, n), den = o.den ? cx.gio(o.den) : t + 2, k = o.keo ? 'keo' : 'nam', tre = o.tre ?? .18; nam(n, s, `chung.${k}.${x[0]}.${s}.${x[1]}.${r}`, t, den, { vao: o.vao ?? .7 }); nam(B, r, `chung.${k}.${x[1]}.${r}.${x[0]}.${s}`, t + tre, den + .06, { vao: (o.vao ?? .7) - tre * .6 }); cx.su({ t: t + .7, loai: 'cham', ai: x[0], gi: x[1] }); return den; },
  // @keotay A B t= den= : A nắm tay B rồi kéo đi. Viết kèm @di A và @ditheo B; lệnh này lo tay căng, người đi trước chồm tới, người sau bị lôi theo
  keotay(n, { x, o, t }, cx) { const e = lenh.namtay(n, { x, o: { ...o, keo: 1 }, t }, cx), B = cx.nguoi(x[1]), s = B.tay.at(-1).ben, d = s === 'L' ? 1 : -1, t1 = o.keoLuc ? cx.gio(o.keoLuc) : t + .8; nghieng(n, t1, e, { sr: [.09, d * .10, 0], hr: [.05, 0, 0] }); nghieng(B, t1 + .22, e, { sr: [.12, -d * .22, 0], hr: [.05, -d * .06, 0], hd: [-.08, 0, 0] }, { vao: .4 }); return e; },
  // @diu A B t= den= [ben=L] : A dìu B. B ở bên `ben` của A, tay gần khoác vai A, tay A đỡ sau lưng B. Viết kèm @di A kieu=le và @dicanh B A xa=.41
  diu(n, { x, o, t }, cx) { const B = cx.nguoi(x[1]), b = o.ben || tayGan(n, t, B), r = ben2(b), d = b === 'L' ? 1 : -1, den = o.den ? cx.gio(o.den) : t + 4; nam(n, b, `${x[1]}.lungThap${r}`, t, den, { kieu: 'long', vao: .8, cuc: [.9, -.5, -.6] }); nam(B, r, `${x[0]}.gay${r}`, t + .2, den, { kieu: 'long', vao: .9, cuc: [.25, .45, -1] }); nghieng(n, t, den, { sr: [.06, 0, d * .07], hr: [0, 0, -d * .02] }); nghieng(B, t, den, { sr: [.16, 0, -d * .09], hr: [.10, 0, -d * .02], hd: [.14, 0, -d * .10], hp: [0, -.035, 0] }); return den; },
  // @doday A B t= den= [tay=R] [kia=R] : A nắm tay B kéo đứng dậy. B đang @ngoi: lệnh tự cho B đứng lên đúng lúc bị kéo
  doday(n, { x, o, t }, cx) { const B = cx.nguoi(x[1]), s = o.tay || 'R', r = o.kia || 'R', keo = t + 1.0, len = o.len ?? 1.5, den = o.den ? cx.gio(o.den) : keo + len + .25, q = B.ngoi.filter(g => g.den == null && g.t < t).at(-1); if (q) { q.den = +(keo + .12).toFixed(3); q.len = len; } n.nhin.push({ t: t - .15, dich: `${x[1]}.tay${r}`, nhanh: 1, dau: .9 }, { t: keo + .4, dich: x[1] + '.mat', nhanh: 1, dau: 1 }); B.nhin.push({ t: t + .1, dich: `${x[0]}.tay${s}`, nhanh: 1, dau: .9 }, { t: keo + .7, dich: x[0] + '.mat', nhanh: 1, dau: 1 }); lenh.namtay(n, { x, o: { tay: s, kia: r, den: String(den), vao: .8, tre: .3 }, t }, { ...cx, gio: v => +v }); nghieng(n, t, keo + .25, { sr: [.24, 0, 0], hr: [.16, 0, 0], hp: [0, -.07, 0], hd: [-.12, 0, 0] }, { vao: .8, ra: .8 }); nghieng(n, keo, keo + len * .5, { hp: [0, -.03, -.06], sr: [-.05, 0, 0] }, { vao: .5, ra: .7 }); return den; },
  // @trao A B vat t= [tay=R] [nhan=R] [lech=-.075] : A đưa, B nhận. Mốc đổi chủ là t+1.25, khi hai tay đã cùng chạm. lech: chỗ B nắm, tính dọc thân vật từ chỗ A nắm
  trao(n, { x, o, t }, cx) { const [a, b, vat] = x, B = cx.nguoi(b), s = o.tay || n.cam.filter(c => c.vat === vat && c.t <= t).at(-1)?.ben || 'R', r = o.nhan || 'R', l = o.lech ?? -.075, tc = +(t + (o.cho ?? 1.25)).toFixed(3); if (!n.cam.some(c => c.vat === vat && c.t <= t)) throw Error(`@trao: ${a} không cầm ${vat}`); const d = i => i ? `chung.trao.${b}.${r}.${a}.${s}.1.${vat}.${Math.round(l * 1000)}` : `chung.trao.${a}.${s}.${b}.${r}.0.${vat}.0`;
    nam(n, s, d(0), t, tc + .36, { vao: .75, ra: .6 }); nam(B, r, d(1), t + .38, tc + .55, { vao: .72, ra: .8 }); n.cam.push({ t: tc, ben: s, vat: null }); B.cam.push({ t: tc, ben: r, vat, lech: l, lechSau: +(l * .2).toFixed(4), dai: .3, tu: { ai: a, ben: s } }); B._cam = vat; if (n._cam === vat) n._cam = null;
    n.nhin.push({ t: t - .1, dich: vat + '.than', nhanh: 1, dau: .8 }, { t: t + .55, dich: b + '.mat', nhanh: 1, dau: 1 }); B.nhin.push({ t: t + .2, dich: vat + '.than', nhanh: 1, dau: .9 }, { t: tc + .12, dich: a + '.mat', nhanh: 1, dau: 1 }); cx.su({ t: tc, loai: 'nhan', ai: b, gi: vat }); return tc + .9; },
  // @om A B t= den= : ôm. Hai người đứng cách nhau chừng .36–.42 m, mặt đối mặt. B đáp lại trễ hơn
  om(n, { x, o, t }, cx) { const B = cx.nguoi(x[1]), den = o.den ? cx.gio(o.den) : t + 3, tre = o.tre ?? .5; for (const [m, k, t0, cao] of [[n, x[1], t, 0], [B, x[0], t + tre, 1]]) { for (const s of ['L', 'R']) nam(m, s, `${k}.${cao ? 'suon' : s === 'L' ? 'lung' : 'lungGiua'}${s === 'L' ? 'R' : 'L'}`, t0 + (s === 'L' ? .08 : 0), den + (cao ? .12 : 0), { kieu: 'long', vao: .9, ra: .8, vong: .36, cuc: cao ? [1.2, -.25, 0] : [1.2, .05, 0] }); nghieng(m, t0, den, { hp: [.055, 0, .02], sr: [.09, 0, -.05], hr: [.03, 0, 0], hd: [cao ? .05 : .16, .22, cao ? .16 : .06] }, { vao: .9, ra: .8 }); m.nhin.push({ t: t0 + .25, dich: null, nhanh: .7, dau: 1 }); } return den; },
  // @chemieng A t= den= [tay=R] : bịt miệng mình, tay theo đúng miệng thật dù đầu đang quay
  chemieng(n, { x, o, t }, cx) { const s = o.tay || 'R', den = o.den ? cx.gio(o.den) : t + 2; nam(n, s, `${x[0]}.mieng${s}`, t, den, { kieu: 'long', vao: o.vao ?? .5, ra: o.ra ?? .7, cuc: [.45, -1, .1] }); nghieng(n, t, den, { hd: [.06, 0, 0], sr: [.04, 0, 0] }, { vao: .4 }); return den; },
  // @tranhduong A B t= : viết SAU @di của cả hai. Đi ngược chiều trong lối hẹp: lúc gần nhau nhất, mỗi người đưa vai phía trong ra sau, thu tay, liếc nhau rồi mới nhìn tiếp đường đi
  tranhduong(n, { x, o, t }, cx) { const B = cx.nguoi(x[1]), den = o.den ? cx.gio(o.den) : t + 8; let tg = t, m = 9; for (let u = t; u < den; u += .02) { const a = choTai(n, u), b = choTai(B, u), d = Math.hypot(a.x - b.x, a.z - b.z); if (d < m) { m = d; tg = u; } } if (m > 1.2) throw Error(`@tranhduong: ${x[0]} và ${x[1]} không đi sát nhau (gần nhất ${m.toFixed(2)} m)`);
    for (const [q, kia, ten, tre] of [[n, B, x[1], 0], [B, n, x[0], .14]]) { const s = tg - .5, a = choTai(q, s), b = choTai(kia, s), tr = lech(a.yaw, huong(a, b)) > 0 ? 1 : -1, c = choTai(q, tg + 1.2), g = c.yaw * RAD; nghieng(q, tg - .62 + tre, tg + .16 + tre, { sr: [.03, tr * .62, 0], hr: [0, tr * .20, 0], hp: [-tr * .035, 0, 0], hd: [0, -tr * .30, 0] }, { vao: .46, ra: .55 }); q.nhin.push({ t: tg - 1.25 + tre, dich: ten + '.mat', nhanh: 1, dau: .7 }, { t: tg - .12 + tre, dich: [+(c.x + Math.sin(g) * 4).toFixed(2), 1.35, +(c.z + Math.cos(g) * 4).toFixed(2)], nhanh: .9, dau: 1 }); } return tg + .8; },
  // @day A B t= [xa=.55] : A đẩy B ra. Lực tới rồi B mới ngửa người và lùi
  day(n, { x, o, t }, cx) { const B = cx.nguoi(x[1]), vao = .34, tc = t + vao, a = choTai(n, t), b = choTai(B, t), h = huong(a, b) * RAD, xa = o.xa ?? .55; for (const s of ['L', 'R']) nam(n, s, `${x[1]}.nguc${ben2(s)}`, t + (s === 'L' ? .03 : 0), tc + .16, { kieu: 'mo', vao, ra: .55 }); nghieng(n, t, tc + .2, { sr: [.14, 0, 0], hr: [.06, 0, 0] }, { vao: vao, ra: .6 }); nghieng(B, tc + .02, tc + .16, { sr: [-.16, 0, 0], hr: [-.05, 0, 0], hd: [.10, 0, 0] }, { vao: .14, ra: .6 }); B.giat.push({ t: tc + .03, k: o.k ?? .7, tu: [a.x, 1.2, a.z] }); B.net.push({ t: tc + .08, ten: 'ngac', k: .8, dai: .15 }); B.nhin.push({ t: tc + .2, dich: x[0] + '.mat', nhanh: 1.4, dau: 1 }); n.nhin.push({ t: t - .1, dich: x[1] + '.mat', nhanh: 1, dau: 1 }); const q = { t0: tc + .05, t1: +(tc + 1.15).toFixed(3), den: [+(b.x + Math.sin(h) * xa).toFixed(3), +(b.z + Math.cos(h) * xa).toFixed(3)], kieu: 'lui', mat: b.yaw, yaw: b.yaw }; B.di.push(q); cx.su({ t: tc, loai: 'cham', ai: x[0], gi: x[1] }); return q.t1; },
};

// ——— buông tay ———
// Động tác bắt đầu đúng lúc nhả (±) là "cử chỉ buông": thân vẫn theo nó, riêng cánh tay vừa nhả thì rơi về cạnh người. Muốn tay ở lại trên cao thì khai @tay … buong=giu, hoặc cho động tác bắt đầu muộn hơn 0,15 s.
function buongTay(dx, c) {
  const { t, P } = c; for (const q of dx.T.tay || []) { if (t < q.t1 - .3 || q.buong === 'giu') continue; const s = q.ben; if (dx.vatCam(s, t) || dx.vatCam(s, q.t1)) continue;
    const d = dx.dang.find(x => x.t >= q.t1 - .05 && x.t <= q.t1 + .15); if (d) { const sau = Math.min(...dx.dang.filter(x => x.t > d.t).map(x => x.t), 1e9), w = ss(q.t1 - .3, q.t1 + .05, t) * (1 - ss(sau, sau + .4, t)); if (w > 0) { const N = dx.mau(dx.DT.DT001, t + dx.sd * .01); for (const k of ['a', 'e']) P[k + s] = P[k + s].map((v, i) => lerp(v, N[k + s][i], w)); if (w > .5) P['k' + s] = N['k' + s]; P['o' + s] = w >= 1 ? N['o' + s] : { a: P['o' + s]?.b ?? P['o' + s], b: N['o' + s]?.b ?? N['o' + s], t: w }; } }
    // tay rơi tới nơi còn đà: đong đưa một nhịp rưỡi rồi tắt như con lắc, khuỷu theo sau
    const u = t - q.t1 - (q.ra ?? .38) * .62; if (u > 0 && u < 2.6 && !dx.ma_) { const ke = (dx.T.tay || []).some(x => x !== q && x.ben === s && x.t0 > q.t1 && t > x.t0 - .05); if (ke) continue; const thap = ss(-.34, -.46, P['a' + s][1]), a = .060 * thap * ss(0, .22, u) * Math.exp(-u * 1.9); P['a' + s] = [P['a' + s][0], P['a' + s][1] + Math.abs(a) * .12, P['a' + s][2] - a * Math.sin(u * 5.6)]; } }
}
const tam = (X, d) => Math.hypot(Math.min(X.v.nguc[0], .17) * Math.sin(d), X.v.nguc[1] * Math.cos(d)) * X.k + .02;
// hai thân gần quá thì mỗi người nhường một nửa bằng hông, bàn chân không dời. Tính từ tư thế thô của cả hai nên cân và không vòng
function tranhThan(dx, c) {
  const CS = dx.tra.canh; if (!CS || !dx.tra.muc || dx.ma_ || dx.hs.nhipCua) return; for (const [k, n] of Object.entries(CS.nguoi)) { if (n === dx || n.ma_ || n.hs.nhipCua || !n.G) continue; const X = c.x - n.lay(n.G.x, c.t), Z = c.z - n.lay(n.G.z, c.t); if (Math.hypot(X, Z) > .6) continue; const B = n.lucMuc(c.t, 0), A = dx.lucMuc(c.t, 0); if (B.an || A.an) continue; const x = A.J.nguc.x - B.J.nguc.x, z = A.J.nguc.z - B.J.nguc.z, l = Math.hypot(x, z); if (l < .05) continue; const h = Math.atan2(x, z), h2 = tam(dx.X, h - c.yaw) + tam(n.X, h - B.yaw) - l; if (h2 <= 0) continue; const m = .07 * (1 - Math.exp(-h2 * ss(0, .02, h2) / .14)) / dx.X.k, g = h - c.yaw; c.P.hp[0] += Math.sin(g) * m; c.P.hp[2] += Math.cos(g) * m; }
}
export default {
  ten: 'tuong-tac', lenh,
  truoc(dx, c) {
    buongTay(dx, c); const { t, P } = c;
    for (const q of dx.T.nghieng || []) { if (t < q.t || t > q.den + q.ra) continue; const w = ss(0, q.vao, t - q.t) * (1 - ss(q.den, q.den + q.ra, t)); for (const k in q.P) P[k] = P[k].map((v, i) => v + q.P[k][i] * w); }
    tranhThan(dx, c);
  },
  // bàn tay buông: lòng hướng vào đùi và hơi ra sau, ngón cái ra trước. Bộ xương gốc để lòng vuông góc với thân nên khi vung tay trông như ngửa ra trước
  sau(dx, s) { if (dx.ma_ || !s.J?.Qtay) return; for (const b of ['L', 'R']) { const x = xuoi(s.P['o' + b]); if (s.X.nam[b] || !x) continue; const J = s.J, w = x * (1 - (s.bam?.[b]?.w || 0)) * ss(.22, .40, (J['vai' + b].y - J['co_tay' + b].y) / s.X.k); if (w > 0) J.Qtay[b].multiply(QS.setFromAxisAngle(TRUC_NGON, (b === 'R' ? 1 : -1) * SAP * w)); } },
};
const xuoi = o => o && typeof o === 'object' ? lerp(xuoi(o.a), xuoi(o.b), o.t) : o === 'xuoi' || o == null ? 1 : 0;   // phần đang ở hướng buông khi hai động tác trộn nhau
const SAP = -32 * RAD, TRUC_NGON = V(0, 0, 1), QS = new THREE.Quaternion();
