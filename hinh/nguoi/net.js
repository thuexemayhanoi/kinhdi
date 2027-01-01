// NÉT MẶT: tham số và bảng nét tách từ hoathinh/modules/wuxia/hinh/nhan-vat/mat.js (da9bdd0), thêm nét cho phim kinh dị; V7 tách riêng từng cơ.
// Mày: ma góc mày (dương = đầu mày nhướn, đuôi sụp; âm = dập xuống dữ), mc cao mày, ni nhíu gần nhau; maL maR mcL mcR cộng thêm từng bên
// Mắt: mo mí trên mở (1 = thường), moL moR cộng thêm từng bên, duoi mí dưới căng lên, sup đuôi mí trên sụp, dong đồng tử
// Má, mũi: gma má nâng, phong phồng má, canh cánh mũi nở
// Miệng: ke khóe cong (keL keR cộng thêm), mi miệng hé, ham hàm trễ thêm, rg rộng miệng, cang kéo ngang căng cổ, hoT môi trên co lên, hoD môi dưới trễ, mim mím môi, cam cằm nhăn đẩy lên, rang nghiến
// Khác: do ửng, le lệ, nep nếp nhăn chung, lech lệch hai bên (mày và mép)
import { lerp } from '../nen.js';
export const N0 = { mo: 1, ma: 0, mc: 0, ni: 0, ke: 0, mi: 0, rg: 1, duoi: 0, do: 0, rang: 0, le: 0, dong: 1, nep: 0, lech: 0, maL: 0, maR: 0, mcL: 0, mcR: 0, moL: 0, moR: 0, sup: 0, gma: 0, phong: 0, canh: 0, keL: 0, keR: 0, ham: 0, cang: 0, hoT: 0, hoD: 0, mim: 0, cam: 0 };
export const NET = {
  binh: {},
  // tò mò, nghi ngờ, nghĩ
  tomo: { mo: 1.12, mc: .35, mcL: .25, ni: .08, ke: .06, mi: .05, dong: 1.1 },
  nghi: { mo: .70, moL: .14, ma: -.22, mc: -.12, mcL: .85, ni: .55, duoi: .55, ke: -.18, keR: -.22, mim: .35, lech: -.15, nep: .1 },
  langnghe: { mo: 1.10, moR: -.06, ma: .18, mc: .30, mcL: .12, ni: .28, duoi: .15, ke: -.06, mi: .07, dong: .9 },
  suynghi: { mo: .82, ma: -.05, mc: -.05, mcR: .22, ni: .45, duoi: .2, mim: .45, ke: -.08, keL: -.1 },
  // lo → sợ → kinh hoàng: mày nhướn đầu và nhíu, mí trên mở dần, khóe kéo ngang rồi xuống
  batan: { mo: 1.02, ma: .45, mc: .12, maL: .10, ni: .40, duoi: .25, ke: -.20, mim: .30, nep: .15 },
  longo: { mo: 1.0, ma: .95, mc: .22, maL: .10, ni: .75, duoi: .35, ke: -.42, mim: .40, cam: .35, nep: .35 },
  sonhe: { mo: 1.14, ma: .65, mc: .45, ni: .40, duoi: .15, ke: -.22, mi: .10, cang: .25, dong: .78, nep: .2 },
  so: { mo: 1.28, ma: .95, mc: .80, ni: .65, duoi: .25, ke: -.32, mi: .20, rg: .98, cang: .65, hoD: .25, canh: .4, dong: .6, nep: .45 },
  camlang: { mo: 1.32, ma: .80, mc: .75, ni: .45, ke: -.25, mi: .09, cang: .20, dong: .55, nep: .3 },
  kinhhoang: { mo: 1.62, ma: 1.0, mc: 1.25, ni: .60, ke: -.34, mi: .66, ham: .14, rg: .98, cang: .80, hoT: .18, hoD: .45, canh: .8, dong: .42, nep: .8 },
  hoangloan: { mo: 1.36, ma: 1.05, mc: .85, mcR: .15, ni: .85, duoi: .2, ke: -.45, mi: .42, cang: .9, hoT: .45, hoD: .4, canh: 1, dong: .5, nep: .8, do: .25 },
  ngac: { mo: 1.34, mc: 1.15, mi: .38, rg: .80, dong: .75, nep: .2 },
  banghoang: { mo: 1.18, ma: .30, mc: .30, ni: .05, ke: -.10, mi: .16, ham: .05, sup: .15, dong: .8 },
  // buồn, khóc, đau
  buon: { mo: .78, ma: 1.0, mc: .10, ni: .30, sup: .7, ke: -.60, cam: .45, mim: .1 },
  sapkhoc: { mo: .80, ma: 1.1, mc: .20, ni: .65, duoi: .55, sup: .5, ke: -.72, cam: .95, mim: .55, le: .6, do: .35, canh: .4, nep: .3 },
  khoc: { mo: .48, ma: 1.1, mc: .10, ni: .85, duoi: .6, sup: .4, ke: -.75, mi: .24, cang: .7, hoT: .4, hoD: .2, cam: .7, gma: .45, le: 1, do: .6, canh: .6, nep: .5 },
  dau: { mo: .25, ma: .35, mc: -.35, ni: 1, duoi: .5, gma: .6, ke: -.4, rang: .7, mi: .22, cang: .6, nep: .8 },
  gian: { mo: .92, ma: -1.0, mc: -.45, ni: 1, duoi: .5, ke: -.35, mim: .7, cam: .3, canh: .8, do: .3, dong: .8, nep: .3 },
  quyet: { mo: .92, ma: -.6, mc: -.25, ni: .6, duoi: .25, ke: -.12, mim: .45 },
  // mệt, thở, nhẹ nhõm
  met: { mo: .55, ma: .35, mc: -.05, sup: .5, ke: -.22, mi: .10, hoD: .1 },
  kietsuc: { mo: .40, ma: .60, mc: -.12, ni: .15, sup: .8, ke: -.35, mi: .22, ham: .08, hoD: .25, do: .2, nep: .2 },
  ninhtho: { mo: 1.22, ma: .55, mc: .50, ni: .45, duoi: .1, ke: -.10, mim: 1, cam: .35, canh: -.5, phong: .15, dong: .65, nep: .2 },
  nhenhom: { mo: .66, ma: .62, mc: .30, duoi: .25, gma: .35, ke: .40, mi: .10, hoD: .1, do: .08 },
  // đóng hay rỗng
  vocam: { mo: .84, mc: -.06, ke: -.05, mim: .12 },
  lanh: { mo: .70, ma: -.28, mc: -.15, duoi: .2, ke: -.14, mim: .25 },
  trongrong: { mo: .92, mc: .05, ma: .08, ke: -.05, mi: .05, dong: 1.3 },
  cuoimim: { mo: .88, ke: .62, duoi: .3, gma: .4, rg: .97 },
  cuoiguong: { mo: 1.06, ma: .55, mc: .30, ni: .40, ke: .55, keR: -.28, cang: .50, mim: .25, nep: .2 },
  cuoibihiem: { mo: .78, ma: -.25, mc: -.1, duoi: .4, ke: .34, keL: .34, mim: .3, lech: .2, dong: .7 },
  nham: { mo: 0, ke: .05 }, chet: { mo: .0, ma: .3, ke: -.1, mi: .08 },
  nhanmat: { mo: .04, ma: .15, mc: -.35, ni: 1, duoi: .7, gma: .7, ke: -.35, rang: .25, cang: .5, nep: .7 },
  thucthe: { mo: 1.18, ke: .22, dong: .35, mi: .04 },
};
export const layNet = (n, k = 1) => { const a = typeof n === 'string' ? NET[n] : n; if (!a) throw Error('không có nét mặt ' + n); const r = { ...N0 }; for (const q in a) r[q] = lerp(N0[q], a[q], k); return r; };
export const tronNet = (a, b, t) => { const r = {}; for (const q in N0) r[q] = lerp(a[q], b[q], t); return r; };
