// BẢNG HÌNH NGƯỜI: chạy trong trang trình duyệt, vẽ nhiều ô lên một tấm. Gọi từ xem/nguoi.mjs.
import { taoSanKhau } from '/hinh/san-khau.js';
import { THREE, V } from '/hinh/nen.js';
import { Nguoi } from '/hinh/nguoi/nguoi.js';
import { DienXuat } from '/dong-co/dien-xuat.js';
import { docTep } from '/thu-vien/doc.js';
import { layNet } from '/hinh/nguoi/net.js';
import { phangDang, DANG_TAY } from '/hinh/nguoi/khung-da.js';
const lay = async f => (await fetch(f)).text(), RAD = Math.PI / 180;
export async function phong({ W = 480, H = 480, den = 'phong' } = {}) {
  const S = taoSanKhau({ W, H }), DT = docTep(await lay('/thu-vien/dong-tac.txt')), HS = JSON.parse(await lay('/du-lieu/nguoi.json')), N = {}; S.khi('thu'); S.scene.background = new THREE.Color('#3a3f46');
  const san = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#6d6862', roughness: .95 })); san.receiveShadow = true; S.scene.add(san);
  const D = { phong: [{ loai: 'bau', mau: '#aebbd0', dat: '#5a4c40', cuong: 1.0 }, { loai: 'huong', p: [2.2, 3.4, 3.2], den: [0, 1, 0], mau: '#fff0dc', cuong: 2.5, bong: 1, rong: 1.4, boBong: 2048 }, { loai: 'huong', p: [-3, 2.2, -2.5], den: [0, 1.2, 0], mau: '#9dbcff', cuong: 1.5, bong: 1, rong: 1.4, boBong: 1024 }], toi: [{ loai: 'bau', mau: '#5d6c8c', dat: '#2a2420', cuong: .5 }, { loai: 'vom', p: [1.0, 2.5, 1.3], den: [0, 1, 0], mau: '#ffd09a', cuong: 20, goc: 60, mem: .9, tam: 7, bong: 1, lechPhap: .01 }, { loai: 'huong', p: [-3, 2, -2], mau: '#7f9fe0', cuong: .7 }] }[den]; D.forEach(d => S.taoDen(d));
  const nguoi = id => N[id] ||= new Nguoi(S, HS[id], id), chi = id => { for (const k in N) N[k].g.visible = k === id; }; const dx = (id, track = {}) => new DienXuat({ dat: [0, 0, 0], ...track }, HS[id], t => null, { ma: id, seed: 7, dai: 12, DT });
  // một ô: { id, track, t, tDau, cam:{goc,xa,cao,nhin,fov}, net, nghi, tay, ham }
  const o = q => { const n = nguoi(q.id); chi(q.id); const d = dx(q.id, q.track || { nhin: q.nhin ? [{ t: 0, dich: q.nhin }] : undefined }); if (q.net || q.chop != null || q.mat || q.khau) { const l0 = d.luc.bind(d); d.luc = t => { const s = l0(t); if (q.net) s.net = layNet(q.net, q.k ?? 1); if (q.chop != null) s.chop = q.chop; else s.chop = 0; if (q.mat) s.nhin = q.mat; if (q.khau) s.khau = q.khau; return s; }; } if (q.tay) { const l0 = d.luc.bind(d); d.luc = t => { const s = l0(t); s.P.kL = s.P.kR = q.tay; return s; }; }
    const t = q.t ?? 1; let s = n.dung(d, t, q.tDau ?? 0); if (q.nghi) { n.datXuong(n.K.J0 = n.K.X.xuong(n.K.Pn ||= n.K.P0, [0, 0, 0], 0), { L: phangDang(DANG_TAY.mo), R: phangDang(DANG_TAY.mo) }); }
    const J = s.J, c = q.cam, tam = c.nhin === 'mat' ? n.K.X.mat() : c.nhin === 'tayR' ? V(0, 0, .09).applyQuaternion(J.QtayR || J.Qtay.R).add(J.co_tayR) : c.nhin === 'tayL' ? V(0, 0, .09).applyQuaternion(J.Qtay.L).add(J.co_tayL) : c.nhin === 'banL' ? J.banL.clone() : V(J.hong.x, c.y ?? .86, J.hong.z), g = (c.goc || 0) * RAD + (c.theo ? s.yaw : 0), ng = (c.ng || 0) * RAD; if (c.dy) tam.y += c.dy; if (c.dz) tam.z += c.dz; S.cam({ pos: [tam.x + Math.sin(g) * Math.cos(ng) * c.xa, tam.y + Math.sin(ng) * c.xa, tam.z + Math.cos(g) * Math.cos(ng) * c.xa], target: [tam.x, tam.y, tam.z], fov: c.fov ?? 24 }); S.ve(1, { toiGoc: 0, hat: 0, ...(q.hau || {}) }); return S.renderer.domElement; };
  return { S, N, HS, nguoi, o, dx,
    bang(Q, cot) { const c = document.createElement('canvas'), h = Math.ceil(Q.length / cot); c.width = cot * W; c.height = h * H; const x = c.getContext('2d'); Q.forEach((q, i) => { x.drawImage(o(q), (i % cot) * W, Math.floor(i / cot) * H); if (q.ten) { x.fillStyle = '#fff'; x.font = '15px sans-serif'; x.fillText(q.ten, (i % cot) * W + 8, Math.floor(i / cot) * H + 20); } }); return c.toDataURL('image/jpeg', .92); },
    dem(id) { const r = {}; nguoi(id).g.traverse(m => { if (m.isMesh) r[m.name || '?'] = (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; }); return r; } };
}
