// SÂN KHẤU: bộ dựng hình, đèn có nguồn, hậu kỳ. Chạy bằng WebGL2 phần mềm trên CPU.
// Chuỗi: cảnh (HDR, MSAA 4x) → bóng tiếp xúc nửa độ phân giải → lóa → phơi sáng, chỉnh màu, hạt.
import { THREE, V, cl } from './nen.js';
// Đèn cầm tay có tâm sáng lùi sau đầu đèn (`gan`): bỏ phần sáng nằm trước khoảng đó để bàn tay cầm đèn không bị cháy trắng. Cờ nhận biết là độ giảm 1.35.
const GIAM_CAM_TAY = 1.35, CU = 'getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay )'; if (!THREE.ShaderChunk.lights_pars_begin.includes(CU)) throw Error('three.js đổi mã đèn, xem lại san-khau.js'); THREE.ShaderChunk.lights_pars_begin = THREE.ShaderChunk.lights_pars_begin.replace(CU, CU + ' * ( abs( spotLight.decay - 1.35 ) < .001 ? smoothstep( .41, .47, lightDistance ) : 1. )');
const RAD = Math.PI / 180, c3 = h => new THREE.Color(h);
const PHU = `varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const AO = `varying vec2 v; uniform sampler2D tS; uniform mat4 P, Pi; uniform vec2 px; uniform float bk;
vec3 vt(vec2 u){ float d = texture2D(tS, u).x; vec4 p = Pi * vec4(vec3(u, d) * 2. - 1., 1.); return p.xyz / p.w; }
float h(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
void main(){ vec3 p = vt(v); if (p.z < -28.) { gl_FragColor = vec4(1.); return; } vec3 a = vt(v + vec2(px.x, 0.)) - p, a2 = p - vt(v - vec2(px.x, 0.)), b = vt(v + vec2(0., px.y)) - p, b2 = p - vt(v - vec2(0., px.y)); if (abs(a2.z) < abs(a.z)) a = a2; if (abs(b2.z) < abs(b.z)) b = b2; vec3 n = normalize(cross(a, b)); float g = h(gl_FragCoord.xy) * 6.2831, o = 0.; float R = bk * P[1][1] / -p.z * .5;
  for (int i = 0; i < 10; i++) { float f = (float(i) + .5) / 10., r = R * mix(.12, 1., f); vec2 u = v + vec2(cos(g + f * 15.1), sin(g + f * 15.1) * px.y / px.x) * r * vec2(px.x / px.y, px.x / px.y) ; vec3 q = vt(clamp(u, 0.001, .999)) - p; float l = length(q); o += max(0., dot(n, q / (l + 1e-4)) - .12) * smoothstep(bk * 1.6, bk * .3, l); }
  gl_FragColor = vec4(vec3(clamp(1. - o / 10. * 2.3, 0., 1.)), 1.); }`;
const MO = `varying vec2 v; uniform sampler2D t0; uniform vec2 d; uniform float nguong; void main(){ vec3 c = vec3(0.); float w = 0.; for (int i = -5; i <= 5; i++) { float g = exp(-float(i * i) / 11.); vec3 q = texture2D(t0, v + d * float(i)).rgb; if (nguong > 0.) { float l = max(q.r, max(q.g, q.b)); q = min(q, vec3(12.)) * smoothstep(nguong, nguong * 2.4, l); } c += q * g; w += g; } gl_FragColor = vec4(c / w, 1.); }`;
const CUOI = `varying vec2 v; uniform sampler2D t0, tS, tA, tB; uniform mat4 Pi; uniform vec3 toi, sang, suong; uniform vec2 kich; uniform float phoi, ao, loa, toiGoc, hat, t, bao, suongK, nen, mem, mo, net, den1;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec3 film(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
void main(){ vec2 u = v; vec3 c = texture2D(t0, u).rgb; float d = texture2D(tS, u).x; vec4 p4 = Pi * vec4(vec3(u, d) * 2. - 1., 1.); float z = min(-p4.z / p4.w, 60.);
  if (mo > 0.) { float r = clamp(abs(1. / net - 1. / z) * mo * 6., 0., 1.); if (r > .04) { vec3 s = c; float w = 1.; for (int i = 0; i < 12; i++) { float a = float(i) * 2.39996, q = sqrt((float(i) + .5) / 12.) * r * 7.; vec2 o = vec2(cos(a), sin(a)) * q / kich; float dz = texture2D(tS, u + o).x; float g = dz >= d - .0004 ? 1. : .35; s += texture2D(t0, u + o).rgb * g; w += g; } c = s / w; } }
  c *= mix(1., texture2D(tA, u).r, ao); float f = 1. - exp(-z * suongK); c = mix(c, suong, f); c += texture2D(tB, u).rgb * loa; c *= phoi;
  vec2 q = (v - .5) * vec2(1., kich.y / kich.x); c *= 1. - toiGoc * smoothstep(.16, .62, length(q)) * .75;
  c = film(c * .92); c = pow(c, vec3(1. / 2.2)); float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, bao); c = mix(c, c * sang, smoothstep(.25, .9, l)); c += toi * (1. - smoothstep(0., .5, l)); c = nen + c * (1. - nen); c += (h(v * kich + fract(t * 7.13) * 311.) - .5) * hat * (.032 - .018 * l); gl_FragColor = vec4(c, den1); }`;
// không khí theo trường phái; toi/sang = ngả màu vùng tối, vùng sáng; nen = mức đen thấp nhất (giữ chi tiết khi xem trên điện thoại)
export const KHI = {
  lanh: { toi: [.004, .012, .026], sang: [1.0, 1.0, .97], bao: .86, suong: '#131a26', suongK: .012 }, am: { toi: [.016, .010, .010], sang: [1.04, 1.0, .93], bao: .92, suong: '#1c1712', suongK: .010 }, nhat: { toi: [.004, .014, .014], sang: [.99, 1.01, .96], bao: .76, suong: '#141b1b', suongK: .014 }, my: { toi: [.006, .010, .024], sang: [1.05, 1.0, .92], bao: .95, suong: '#12161f', suongK: .010 }, thu: { toi: [0, 0, 0], sang: [1, 1, 1], bao: 1, suong: '#20242c', suongK: .002 },
};
export function taoSanKhau({ W, H, ms = 4, bong = 1024 }) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.autoClear = true; document.body.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, W / H, .06, 60); scene.background = new THREE.Color(0x05070b);
  const nua = [W >> 1, H >> 1], tu = [W >> 2, H >> 2], rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
  const A = rt(W, H, { depthBuffer: true, samples: ms }); A.depthTexture = new THREE.DepthTexture(W, H); A.depthTexture.type = THREE.UnsignedIntType; const B = rt(...nua, { type: THREE.UnsignedByteType }), B2 = rt(...nua, { type: THREE.UnsignedByteType }), C = rt(...tu), D = rt(...tu);
  const sc = new THREE.Scene(), cm = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), tam = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); tam.frustumCulled = false; sc.add(tam); const vl = (fs, u) => new THREE.ShaderMaterial({ vertexShader: PHU, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false }); const pass = (m, t) => { tam.material = m; renderer.setRenderTarget(t); renderer.render(sc, cm); };
  const Pi = { value: new THREE.Matrix4() }, Pm = { value: new THREE.Matrix4() }; const mAO = vl(AO, { tS: { value: A.depthTexture }, P: Pm, Pi, px: { value: new THREE.Vector2(1 / nua[0], 1 / nua[1]) }, bk: { value: .34 } }), mMo = vl(MO, { t0: { value: null }, d: { value: new THREE.Vector2() }, nguong: { value: 0 } });
  const st = { phoi: 1, ao: .85, loa: .55, toiGoc: .55, hat: 1, mo: 0 }; const mC = vl(CUOI, { t0: { value: A.texture }, tS: { value: A.depthTexture }, tA: { value: B.texture }, tB: { value: C.texture }, Pi, toi: { value: V() }, sang: { value: V(1, 1, 1) }, suong: { value: c3('#10141c') }, kich: { value: new THREE.Vector2(W, H) }, phoi: { value: 1 }, ao: { value: .85 }, loa: { value: .5 }, toiGoc: { value: .5 }, hat: { value: 1 }, t: { value: 0 }, bao: { value: .9 }, suongK: { value: .01 }, nen: { value: .016 }, mem: { value: 0 }, mo: { value: 0 }, net: { value: 3 }, den1: { value: 1 } });
  const S = { THREE, scene, camera, renderer, W, H, st, tT: 0 };
  // —— đèn —— trả { o, dat(mức), def }. Đèn `bau` là sáng môi trường yếu, phải có để vùng tối còn chi tiết.
  S.taoDen = (def, cha = scene) => {
    let o; const mau = def.mau || '#ffffff', I = def.cuong ?? 1;
    if (def.loai === 'bau') { o = new THREE.HemisphereLight(mau, def.dat || '#222222', I); cha.add(o); }
    else if (def.loai === 'huong') { o = new THREE.DirectionalLight(mau, I); o.position.set(...def.p); o.target.position.set(...(def.den || [0, 0, 0])); cha.add(o, o.target); if (def.bong) { o.castShadow = true; const r = def.rong || 4; Object.assign(o.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: .5, far: 24 }); } }
    else if (def.loai === 'diem') { o = new THREE.PointLight(mau, I, def.tam || 6, def.giam ?? 2); o.position.set(...def.p); cha.add(o); }
    else { o = new THREE.SpotLight(mau, I, def.tam || 8, (def.goc || 40) * RAD, def.mem ?? .6, def.gan ? GIAM_CAM_TAY : def.giam ?? 2); o.position.set(...def.p); const d = def.den ? def.den : [def.p[0] + def.huong[0], def.p[1] + def.huong[1], def.p[2] + def.huong[2]]; o.target.position.set(...d); cha.add(o, o.target); if (def.bong) { o.castShadow = true; Object.assign(o.shadow.camera, { near: def.gan || .08, far: def.tam || 8 }); } }
    if (o.castShadow) { o.shadow.mapSize.set(def.boBong || bong, def.boBong || bong); o.shadow.bias = def.lechBong ?? -.0006; o.shadow.normalBias = def.lechPhap ?? .018; o.shadow.radius = def.mep ?? 2.2; }
    return { o, def, dat(k) { o.intensity = I * k; o.visible = k > .002; } };
  };
  const mt = V(); S.cam = ({ pos, target, fov = 35, nghieng = 0, net }) => { camera.position.set(...pos); mt.set(...target); const r = nghieng * RAD; camera.up.set(Math.sin(r), Math.cos(r), 0); camera.lookAt(mt); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); mC.uniforms.net.value = net || camera.position.distanceTo(mt); };
  S.khi = (ten, o = {}) => { const k = { ...(KHI[ten] || KHI.lanh), ...o }, u = mC.uniforms; u.toi.value.set(...k.toi); u.sang.value.set(...k.sang); u.bao.value = k.bao; u.suong.value.set(k.suong); u.suongK.value = k.suongK; };
  S.ve = (t, hau = {}) => { const u = mC.uniforms, s = { ...st, ...hau }; u.phoi.value = Math.pow(2, hau.ev || 0) * s.phoi; u.ao.value = s.ao; u.loa.value = s.loa; u.toiGoc.value = s.toiGoc; u.hat.value = s.hat; u.mo.value = s.mo; u.t.value = t;
    renderer.setRenderTarget(A); renderer.render(scene, camera); Pi.value.copy(camera.projectionMatrixInverse); Pm.value.copy(camera.projectionMatrix); const m = mMo.uniforms;
    if (s.ao > 0) { pass(mAO, B); m.nguong.value = 0; m.t0.value = B.texture; m.d.value.set(.8 / nua[0], 0); pass(mMo, B2); m.t0.value = B2.texture; m.d.value.set(0, .8 / nua[1]); pass(mMo, B); }
    m.nguong.value = .9; m.t0.value = A.texture; m.d.value.set(1.6 / tu[0], 0); pass(mMo, D); m.nguong.value = 0; m.t0.value = D.texture; m.d.value.set(0, 1.6 / tu[1]); pass(mMo, C); m.t0.value = C.texture; m.d.value.set(3.2 / tu[0], 0); pass(mMo, D); m.t0.value = D.texture; m.d.value.set(0, 3.2 / tu[1]); pass(mMo, C); pass(mC, null); };
  return S;
}
