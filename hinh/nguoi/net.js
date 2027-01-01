// NÉT MẶT: tham số và bảng nét tách từ hoathinh/modules/wuxia/hinh/nhan-vat/mat.js (da9bdd0), thêm nét cho phim kinh dị.
// mo mắt mở, ma góc mày (âm = nhíu dữ), mc cao mày, ni nhíu gần nhau, ke cong miệng, mi miệng hé, rg rộng miệng, duoi mí dưới, do ửng, rang nghiến, le lệ, dong đồng tử, nep nếp nhăn, lech lệch
import { lerp } from '../nen.js';
export const N0 = { mo: 1, ma: 0, mc: 0, ni: 0, ke: 0, mi: 0, rg: 1, duoi: 0, do: 0, rang: 0, le: 0, dong: 1, nep: 0, lech: 0 };
export const NET = {
  binh: {},
  cuoimim: { mo: .85, ke: .6, duoi: .3, rg: .95 },
  buon: { mo: .72, ma: .75, mc: .15, ke: -.45 },
  khoc: { mo: .45, ma: .95, mc: .2, ni: .4, ke: -.7, mi: .2, le: 1, do: .4 },
  dau: { mo: .25, ma: .5, mc: -.35, ni: 1, ke: -.4, rang: .8, mi: .25, nep: .8 },
  so: { mo: 1.2, ma: .7, mc: .7, ni: .3, ke: -.3, mi: .25, rg: .85, dong: .62 },
  ngac: { mo: 1.28, mc: .95, mi: .35, rg: .7, dong: .75 },
  nghi: { mo: .62, ma: -.3, mc: -.1, ni: .4, ke: -.15, lech: -.6 },
  lanh: { mo: .66, ma: -.28, mc: -.15, ke: -.12 },
  quyet: { mo: .95, ma: -.6, mc: -.25, ni: .5, ke: -.2 },
  nham: { mo: 0, ke: .05 },
  met: { mo: .42, ma: .4, ke: -.2, mi: .12 },
  chet: { mo: .0, ma: .3, ke: -.1, mi: .08 },
  // viết mới
  langnghe: { mo: 1.06, ma: .12, mc: .28, ni: .18, ke: -.08, mi: .05, dong: .9 }, longo: { mo: 1.04, ma: .45, mc: .25, ni: .35, ke: -.22, mi: .06, nep: .25 }, camlang: { mo: 1.3, ma: .55, mc: .8, ni: .25, ke: -.15, mi: .12, rg: .88, dong: .55 },
  kinhhoang: { mo: 1.38, ma: .85, mc: .9, ni: .4, ke: -.45, mi: .6, rg: 1.02, dong: .5, nep: .5 }, nhanmat: { mo: .08, ma: .35, mc: -.25, ni: .8, ke: -.35, rang: .3, nep: .7 }, nhenhom: { mo: .8, ma: .25, mc: .12, ke: .12, mi: .08 }, trongrong: { mo: .9, mc: .05, ke: -.02, dong: 1.25 }, thucthe: { mo: 1.15, ke: .18, dong: .35, mi: .04 },
};
export const layNet = (n, k = 1) => { const a = typeof n === 'string' ? NET[n] : n; if (!a) throw Error('không có nét mặt ' + n); const r = { ...N0 }; for (const q in a) r[q] = lerp(N0[q], a[q], k); return r; };
export const tronNet = (a, b, t) => { const r = {}; for (const q in N0) r[q] = lerp(a[q], b[q], t); return r; };
