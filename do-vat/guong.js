// GƯƠNG TREO TƯỜNG. Gốc ở tâm mặt gương, mặt phản chiếu nhìn về +z. Ảnh trong gương là cảnh thật dựng lại từ phía sau gương, ở độ phân giải thấp.
// ts.phu = 1, ts.vien = 0: lớp phản chiếu mờ dán lên kính hay màn hình tắt; track `ro` là độ rõ 0..1.
// S.mocGuong: các hàm gọi trước (1) và sau (0) mỗi lần dựng ảnh gương, để ảnh trong gương khác ngoài phòng (xem hinh/hien.js, HT04).
import { THREE, V } from '../hinh/nen.js';
import { lucKhoa } from './tien-ich.js';
import { go, hop } from '../hinh/vat-lieu.js';
const VS = `uniform mat4 tm; varying vec4 u; varying vec2 w; void main(){ u = tm * vec4(position, 1.); w = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const FS = `uniform sampler2D t0; uniform float suong, cu, ro; varying vec4 u; varying vec2 w; float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
void main(){ vec2 q = u.xy / u.w; vec3 c = texture2D(t0, q).rgb; if (suong > 0.) { float s = .004 + suong * .012; c = (c + texture2D(t0, q + vec2(s, 0.)).rgb + texture2D(t0, q - vec2(s, 0.)).rgb + texture2D(t0, q + vec2(0., s)).rgb + texture2D(t0, q - vec2(0., s)).rgb) / 5.; } float v = smoothstep(.42, .5, max(abs(w.x - .5), abs(w.y - .5)) + .05 * n(w * 7.)), o = smoothstep(.62, .9, n(w * 5.) * .7 + n(w * 21.) * .3); gl_FragColor = vec4(c * vec3(.80, .84, .82) * (1. - cu * (.55 * v + .35 * o)) + vec3(.010, .012, .013) * suong, 1.); gl_FragColor.rgb *= ro; }`;
export default {
  ma: 'VD90', ten: 'Gương treo tường', loai: 'guong', kich: [.56, .86, .05],
  dong: (track = {}) => t => ({ suong: lucKhoa(track.suong, t) ?? 0, ro: lucKhoa(track.ro, t) ?? 1 }),
  diem: (ten, tt, ts) => ({ p: ten === 'mep' ? [(ts.rong ?? .56) / 2, -.1, .01] : [0, 0, 0], truc: [0, 1, 0], phap: [0, 0, 1] }), can: () => [],
  dung(S, ts) {
    const W = ts.rong ?? .56, H = ts.cao ?? .86, g = new THREE.Group(), k = ts.net ?? 384, rt = new THREE.WebGLRenderTarget(Math.round(k * W / H), k, { type: THREE.HalfFloatType, samples: 2 }), tm = new THREE.Matrix4(), cam = new THREE.PerspectiveCamera(), un = { t0: { value: rt.texture }, tm: { value: tm }, suong: { value: 0 }, ro: { value: 1 }, cu: { value: ts.cu ?? .6 } }, m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: un, ...(ts.phu ? { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false } : {}) })); g.add(m);
    const v = go(ts.mau || '#4a3424', { seed: 12 }), d = .045; if (ts.vien !== 0) for (const s of [-1, 1]) { hop(g, [d, H + d * 2, .035], v, [s * (W / 2 + d / 2), 0, -.005]); hop(g, [W, d, .035], v, [0, s * (H / 2 + d / 2), -.005]); } if (ts.vien !== 0) hop(g, [W + d, H + d, .01], v, [0, 0, -.018]);
    const P = V(), N = V(), C = V(), X = V(), Yv = V(), E = V(), pa = V(), pb = V(), pc = V(), pe = V(), f = 30, q = {}; let dang = false;
    // máy ảo đối xứng qua gương, khung nhìn chỉ vừa mặt gương (chiếu lệch trục), nên mọi điểm ảnh đều được dùng
    m.onBeforeRender = (r, sc, c0) => {
      if (dang || c0.isOrthographicCamera) return; P.setFromMatrixPosition(m.matrixWorld); N.set(0, 0, 1).transformDirection(m.matrixWorld); C.setFromMatrixPosition(c0.matrixWorld); const h = C.clone().sub(P).dot(N); if (h < .01) return; dang = true;
      E.copy(C).addScaledVector(N, -2 * h); X.set(-1, 0, 0).transformDirection(m.matrixWorld); Yv.set(0, 1, 0).transformDirection(m.matrixWorld); pa.set(W / 2, -H / 2, 0).applyMatrix4(m.matrixWorld).sub(E); pb.set(-W / 2, -H / 2, 0).applyMatrix4(m.matrixWorld).sub(E); pc.set(W / 2, H / 2, 0).applyMatrix4(m.matrixWorld).sub(E);
      cam.matrixAutoUpdate = false; cam.matrixWorldAutoUpdate = false; pe.copy(N).negate(); cam.matrixWorld.makeBasis(X, Yv, pe).setPosition(E); cam.matrix.copy(cam.matrixWorld); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); const gan = h + .004, kg = gan / h; cam.projectionMatrix.makePerspective(X.dot(pa) * kg, X.dot(pb) * kg, Yv.dot(pc) * kg, Yv.dot(pa) * kg, gan, f); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      tm.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(m.matrixWorld);
      const t = r.getRenderTarget(), bg = g.visible; g.visible = false; const tu = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; /* dùng bóng của lượt chính */ for (const f of S.mocGuong || []) f(1, ts); r.setRenderTarget(rt); r.clear(); r.render(sc, cam); for (const f of S.mocGuong || []) f(0, ts); r.shadowMap.autoUpdate = tu; g.visible = bg; r.setRenderTarget(t); dang = false;
    };
    return Object.assign(q, { g, cap(tt) { un.suong.value = tt.suong; un.ro.value = tt.ro; m.visible = tt.ro > .003; } });
  },
};
