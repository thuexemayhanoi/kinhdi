// ĐỨNG YÊN: vi chuyển động theo cảm xúc (phiên C)
// Trạng thái tự chọn từ nét mặt, hơi thở, run, hành vi đang có. Mỗi trạng thái là một dáng nền khác nhau cộng vài động tác nhỏ, thưa, có cớ: mới dừng thì dồn lại chân,
// mỏi thì đổi chân, nghe thì nghiêng tai rồi bất động, lo thì tay tìm việc. Bàn chân không dời: phần khóa chân vẫn của bước chân.
// Kịch bản: @yen MIA t=4 kieu=nghe den=9 · kieu=im thân bất động có chủ ý (vẫn thở, vẫn chớp) · kieu=tat tắt cả vi biểu cảm trên mặt · kieu=tudong trả lại cho máy chọn
import { cl, lerp, ss, h1 } from '../../hinh/nen.js';
// vs nhô vai · cui cúi thân · dau gật đầu (dương = cúi) · nghieng nghiêng đầu · ha hạ hông (m) · tay [khép vào, nâng, ra trước] (m) · doi biên dồn chân (m) · moi [ngắn, dài] giây giữa hai động tác · lam các động tác được phép · tho độ vai theo hơi thở · nguc bớt/thêm phập phồng ngực
const K0 = { vs: 0, cui: 0, dau: 0, nghieng: 0, ha: 0, khep: 0, nang: 0, ra: 0, doi: 0, tho: 0, nguc: 0 }, Y = (o, moi = [99, 99], lam = []) => ({ ...K0, ...o, moi, lam });
export const YEN = {
  binh: Y({ doi: .025, tho: .2 }, [5, 9], ['chan', 'tay']), cho: Y({ doi: .030, dau: .02, nghieng: .02, tho: .2 }, [3.5, 6.5], ['chan', 'lieclen', 'vai', 'tay']),
  canhgiac: Y({ vs: .32, cui: .035, dau: -.03, ha: .010, nang: .035, ra: .035, doi: .006, tho: .15 }, [3, 5.5], ['quet', 'siet']), lo: Y({ vs: .45, cui: .055, dau: .05, ha: .004, khep: .045, nang: .085, ra: .105, doi: .016, tho: 0, nguc: .050 }, [2.6, 5], ['tay', 'chan', 'siet', 'quet']),
  so: Y({ vs: .90, cui: .048, dau: -.035, ha: .018, khep: .030, nang: .130, ra: .130, doi: 0, tho: 0, nguc: .055 }, [2.4, 4.6], ['co', 'siet', 'quet']), kietsuc: Y({ vs: -.90, cui: .250, dau: .22, nghieng: .05, ha: .022, ra: .045, doi: .030, tho: 1, nguc: -.03 }, [4, 7], ['chan', 'sup']),
  nghe: Y({ vs: .22, cui: .040, dau: .02, nghieng: .15, ha: .004, nang: .030, ra: .030, doi: 0, tho: .05 }, [4, 7], ['nghieng']), nghi: Y({ cui: .020, dau: .10, nghieng: .06, doi: .014, tho: .2 }, [4, 7], ['tay', 'chan']),
  tron: Y({ vs: .70, cui: .110, dau: .03, ha: .045, khep: .035, nang: .140, ra: .120, tho: .1 }, [3.5, 6], ['quet', 'co']), soc: Y({ vs: .10, cui: -.030, dau: -.05, ha: .006, tho: .1 }), im: Y({}), nin: Y({}), tat: Y({}),
};
// nét mặt → trạng thái (k của nét dưới .3 thì không tính)
const TU_NET = { binh: 'binh', vocam: 'binh', lanh: 'binh', tomo: 'canhgiac', nghi: 'canhgiac', quyet: 'canhgiac', suynghi: 'nghi', langnghe: 'nghe', batan: 'lo', longo: 'lo', sonhe: 'lo', so: 'so', camlang: 'soc', kinhhoang: 'so', hoangloan: 'so', ngac: 'soc', banghoang: 'soc', trongrong: 'soc', buon: 'lo', sapkhoc: 'lo', khoc: 'so', met: 'kietsuc', kietsuc: 'kietsuc', nhenhom: 'binh', ninhtho: 'tron' };
const TU_DANG = { DT003: 'cho', DT020: 'nghe', DT021: 'nghe', DT022: 'nghe', DT023: 'tron', DT024: 'tron', DT070: 'tron', DT071: 'tron' };
export function trangThai(dx, t) {
  for (const q of [...(dx.T.yen || [])].reverse()) if (t >= q.t && (q.den == null || t < q.den)) { if (q.kieu !== 'tudong') return q.kieu; break; }
  const cuoi = (L, f = () => true) => { let r = null; for (const q of L || []) if (t >= q.t && f(q)) r = q; return r; }, tho = cuoi(dx.T.tho), net = cuoi(dx.T.net), d = cuoi(dx.T.dang, q => q.den == null || t < q.den), run = (dx.T.run || []).some(r => t >= r.t0 && t < (r.t1 ?? 1e9) && (r.k ?? .5) > .25), nin = tho && tho.nhip < 5;
  if (nin && (dx.T.net || []).some(q => Math.abs(q.t - tho.t) < 1 && q.ten === 'langnghe')) return 'nghe'; if (nin) return 'nin'; /* nín thở: cả người đứng lại, giữ nguyên dáng đang có */ if (run) return 'so'; const a = net && (net.k ?? 1) >= .3 ? TU_NET[net.ten] : null; if (a && a !== 'binh') return a === 'soc' && t - net.t > 3.5 ? 'so' : a; if (TU_DANG[d?.ma]) return TU_DANG[d.ma]; if (tho && tho.nhip >= 20 && (tho.sau ?? 0) > .6) return 'kietsuc'; return a || 'binh';
}
// các đoạn trạng thái và động tác nhỏ của cả cảnh, tính một lần
function bang(dx) {
  if (dx._yen) return dx._yen; const T = dx.T, E = new Set([0]); for (const k of ['yen', 'tho', 'net', 'dang']) for (const q of T[k] || []) { E.add(q.t); if (q.den != null) E.add(q.den); if (k === 'net') E.add(q.t + 3.51); } for (const r of T.run || []) { E.add(r.t0); if (r.t1 != null) E.add(r.t1); }
  const S = []; for (const t of [...E].filter(t => t < dx.dai).sort((a, b) => a - b)) { const k = trangThai(dx, t + 1e-4); if (!YEN[k]) throw Error('không có kiểu đứng yên ' + k); if (S[S.length - 1]?.k !== k) S.push({ t, k }); }
  // lúc thân được tự do: không bước, không xoay, không ngồi
  const B = [...(dx.L?.buoc || []).map(b => [b.t0 - .08, b.t1 + .12]), ...(dx.L?.xoayMui || []).map(b => [b.t0 - .1, b.t1 + .1]), ...(T.ngoi || []).map(q => [q.t - .4, q.den != null ? q.den + (q.len ?? 1.4) + .2 : 1e9]), ...(T.tay || []).filter(q => q.tua).map(q => [q.t0 - .2, q.t1 + .6])].sort((a, b) => a[0] - b[0]), ban = []; for (const b of B) { const c = ban[ban.length - 1]; if (c && b[0] < c[1] + .9) c[1] = Math.max(c[1], b[1]); else ban.push([...b]); }
  // Động tác neo vào khoảng giữa hai việc của chính người đó (mã theo thứ tự việc, không theo giờ tuyệt đối) và xong trước việc sau, nên kéo giãn nhịp phim không làm đổi dáng ở các mốc.
  // Dồn chân thì đi rồi về trong cùng một khoảng; giữa hai lần đi có một bên chân chịu lực cố định.
  const kLuc = t => { let r = S[0].k; for (const s of S) if (t >= s.t) r = s.k; return r; }, sd = dx.sd, C = [], DAI = { quet: 1.5, tay: 1.2, siet: .9, co: 1.1, sup: 2.2, nghieng: 2.4, vai: 1.4, lieclen: 1.6 }; for (const k of ['nhin', 'giat', 'cam', 'tay']) for (const q of T[k] || []) E.add(typeof q === 'number' ? q : q.t ?? q.t0); for (const q of T.tay || []) E.add(q.t1); for (const b of ban) { E.add(b[0]); E.add(b[1]); }
  const M = [...E].filter(t => t < dx.dai).sort((a, b) => a - b); M.forEach((a, m) => { const b = M[m + 1] ?? 1e9; if (b - a < 2.2 || ban.some(q => q[0] < (a + Math.min(b, a + 1)) / 2 && q[1] > (a + Math.min(b, a + 1)) / 2)) return; const sau = ban.some(q => Math.abs(q[1] - a) < 1e-6), y = YEN[kLuc(a + .01)], [n0, n1] = y.moi; if (n0 > 90) return;
    let t = a + (sau ? 1.9 : .6) + n0 * (.38 + .22 * h1(m * 5.9 + sd)) /* người vừa đứng yên thì yên thật một lúc đã */, i = 0; while (t < Math.min(b, dx.dai)) { const h = q => h1(m * 17.3 + i * q + sd); let l = y.lam[Math.floor(h(6.7) * y.lam.length)], giu = 2.2 + 2.6 * h(4.9), d = l === 'chan' ? 4.8 + giu : DAI[l]; if (t + d > b - .9) { l = y.lam.find(x => x !== 'chan' && t + DAI[x] <= b - .9); if (!l) break; d = DAI[l]; } C.push({ t, l, ben: h(2.3) > .5 ? 1 : -1, d, m: .75 + .5 * h(4.3) }); t += d + lerp(n0, n1, h(3.9)) * (.55 + .6 * h(8.1)); i++; } });
  C.sort((a, b) => a.t - b.t); return dx._yen = { S, ban, C };
}
// ——— thở dốc sau khi chạy ——— chạy càng lâu càng dốc, tắt dần trong vài giây; bắt đầu ngay lúc hãm, không đợi đứng hẳn
const thoDoc = (dx, t) => { let m = 0; for (const q of dx.L?.duong || []) { if (!dx._chay) dx._chay = new Map(); let c = dx._chay.get(q); if (c == null) dx._chay.set(q, c = laChay(q) ? cl((q.t1 - q.t0) / 1.6) : 0); if (c && t > q.t1 - .35) m = Math.max(m, c * ss(q.t1 - .35, q.t1 + .15, t) * Math.exp(-Math.max(0, t - q.t1 - .6) / 2.6)); } return m; };
const laChay = q => !!q.d?.chay;
const vongCung = (u, a = .25, b = .6) => ss(0, a, u) * (1 - ss(b, 1, u));
function tinh(dx, t) {
  const { S, ban, C } = bang(dx); let r = { ...K0 }; S.forEach((s, i) => { if (s.k === 'nin' && i) return; const w = i ? ss(0, YEN[s.k].doi || s.k === 'im' ? 1.3 : .8, t - s.t) : 1; if (w > 0) for (const k in K0) r[k] = lerp(r[k], YEN[s.k][k], w); });
  let e = 1; for (const b of ban) e = Math.min(e, 1 - ss(b[0] - .28, b[0], t) * (1 - ss(b[1], b[1] + .7, t)));
  // bên chân chịu lực: đổi sau mỗi lần đi; mới dừng thì trọng lượng lắng xuống bên đó sau nửa giây
  let nb = 0, tb = -9; for (const b of ban) if (t > b[1]) { nb++; tb = b[1]; } const goc = h1(nb * 7.9 + dx.sd) > .5 ? .7 : -.7; let x = goc * (nb ? ss(.35, 1.75, t - tb) : 1);
  const o = { quet: 0, siet: 0, tay: [0, 0], co: 0, sup: 0, nghieng: 0, vai: 0, len: 0 }; for (const c of C) { if (t < c.t) break; const u = (t - c.t) / c.d; if (u >= 1) continue; if (c.l === 'chan') { x = lerp(x, -Math.sign(goc) * c.m, ss(0, 2.4, t - c.t) * (1 - ss(c.d - 2.4, c.d, t - c.t)) /* đổi chân chậm: dưới 3 cm/s, thấy khi để ý chứ không thành một hành động */); continue; } const w = vongCung(u) * c.m; if (c.l === 'quet') o.quet += c.ben * w; else if (c.l === 'tay') o.tay[c.ben > 0 ? 0 : 1] += w; else if (c.l === 'lieclen') o.len += w; else o[c.l] += w * (c.l === 'nghieng' ? c.ben : 1); }
  return { r, e, x, o };
}
// phần của động tác thư viện đang áp: có dáng riêng thì nhường
const DE = new Set(['DT001', 'DT002', 'DT010', 'DT014', 'DT020', 'DT080']); const clip = (dx, t) => { let w = 0; for (const d of dx.T.dang || []) { if (t < d.t) break; const vao = d.tron ?? .35; let a = (vao > 0 ? ss(0, vao, t - d.t) : 1) * (d.k ?? 1); if (d.den != null) a *= 1 - ss(d.den, d.den + (d.ra ?? .5), t); w = lerp(w, DE.has(d.ma) ? 0 : 1, a); } return w; };
// tay đang cầm đồ: vào ra dần quanh lúc nhặt, lúc đặt; `chiBam` chỉ tính tay bám vật cố định
const tayBan = (dx, s, t, chiBam) => { let w = 0; if (!chiBam) for (const c of dx.cam || []) { if (c.ben !== s) continue; w = lerp(w, c.vat ? 1 : 0, c.t > 0 ? ss(c.t - .35, c.t + .05, t) : 1); } for (const q of dx.T.tay || []) if (q.ben === s) w = Math.max(w, ss(q.t0 - .5, q.t0, t) * (1 - ss(q.t1 + (q.ra ?? .38), q.t1 + (q.ra ?? .38) + .5, t))); return w; };
export default {
  ten: 'dung-yen',
  lenh: { yen(n, { x, o, t }, cx) { const k = o.kieu || x[1] || 'tudong'; if (k !== 'tudong' && !YEN[k]) throw Error(`@yen: kiểu lạ "${k}" (có: ${Object.keys(YEN).join(', ')}, tudong)`); const q = { t, kieu: k }; if (o.den != null) { q.den = cx.gio(o.den); if (q.den <= t) throw Error('@yen: den phải sau t'); } (n.yen ||= []).push(q); n.yen.sort((a, b) => a.t - b.t); return q.den ?? t; } },
  chuanBi(dx) { if (dx.ma_) return; dx._yen = null; dx.yenTat = (t, k = 'im') => (dx.T.yen || []).some(q => (q.kieu === k || q.kieu === 'tat') && t >= q.t && (q.den == null || t < q.den)); },
  truoc(dx, c) {
    if (dx.ma_) return; const { t, P } = c, { r, e, x, o } = tinh(dx, t), giu = 1 - Math.max(...['L', 'R'].map(s => tayBan(dx, s, t, 1))); /* tay đang nắm thứ gì cố định thì thân bớt tự do, không kéo tay tuột ra */ c.yenLuc = { r, e, x, o }; const w = e * giu * (1 - .75 * clip(dx, t)) * (1 - cl(c.chan)), than = .35 + .65 * e, v = than * giu * (1 - .8 * clip(dx, t)) * (1 - cl(c.chan)), th = (c.tho.v - .45) * c.tho.sau;
    P.hp = [...P.hp]; const dx0 = x * r.doi * w; P.hp[0] += dx0; P.hp[1] -= (r.ha + Math.abs(dx0) * .16 + .010 * o.co) * w; P.hr[2] -= dx0 * 2.0; P.sr[2] += dx0 * 2.6;   // dồn chân: hông lệch và nghiêng, vai nghiêng ngược để đầu ở lại trên bàn chân
    P.vs += v * (r.vs + .45 * o.co + .35 * o.vai - .25 * o.sup) + v * th * r.tho * .5; P.sr[0] += v * (r.cui + .035 * o.co + .05 * o.sup) + v * th * r.nguc; /* sợ thì thở nông bằng vai, kiệt sức thì cả ngực phập phồng */ P.sr[1] += w * o.quet * .05;
    const doc = thoDoc(dx, t) * (1 - cl(c.chan)); if (doc > .01) { const h = c.tho.v - .42; P.vs += doc * (.25 + 1.25 * h); P.sr[0] += doc * (.07 - .13 * h); P.hp[1] -= doc * .008 * (1 - c.tho.v); } c.docLuc = doc; (dx.docLuc ||= [])[dx.tang ?? 0] = doc; /* lớp mặt đọc lại ở `sau`; mỗi tầng hỏi lồng nhau một ô, vì người kia có thể hỏi lại người này ở giờ khác khi đang giải dở */
    for (const s of ['L', 'R']) { const d = s === 'L' ? 1 : -1, i = d > 0 ? 0 : 1, k = (.5 + .5 * e) * (1 - .75 * clip(dx, t)) * (1 - cl(c.chan)) * (1 - tayBan(dx, s, t)), f = o.tay[i] + .7 * o.siet; if (k < .01) continue; P['a' + s] = [P['a' + s][0] - d * k * (r.khep + .012 * f), P['a' + s][1] + k * (r.nang + .030 * o.tay[i] + .014 * o.siet + .02 * o.co), P['a' + s][2] + k * (r.ra + .030 * o.tay[i] + .02 * o.co)]; }
  },
  // đầu cộng sau khi đã tính hướng nhìn; mắt tính sau cùng nên vẫn giữ đúng điểm nhìn
  giai(dx, c) { if (dx.ma_ || !c.yenLuc) return; const { P, t } = c, { r, e, o } = c.yenLuc, v = (.3 + .7 * e) * (1 - .6 * clip(dx, t)), yen = dx._dauPhia ||= h1(dx.sd * 4.4) > .5 ? 1 : -1; P.hd = [P.hd[0] + v * (r.dau + .05 * o.sup - .06 * o.co - .07 * o.len - r.cui * .55) + (c.docLuc || 0) * (.07 * (c.tho.v - .42) - .03), P.hd[1] + v * o.quet * .16, P.hd[2] + v * (r.nghieng * yen + .07 * o.nghieng)]; },
};
