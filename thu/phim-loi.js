// Phim nền cố ý có lỗi, để nhóm kỹ thuật QA phải bắt được và sửa thật: lộ diện thiếu dấu hiệu, đèn nháy tám lần một giây, khung chết, máy xuyên ghế, tiếng chìm dưới nền, ghế nhảy chỗ qua vết cắt, phản ứng sai nhịp.
export function gayLoi(goc) {
  const F = structuredClone(goc), c = F.canh.C1, MA = c.nguoi.MA, LAN = c.nguoi.LAN, P = Object.fromEntries(F.phanCanh.map(p => [p.id, p])); F.ma = 'THU-LOI'; F.ten = 'Phim nền có lỗi';
  c.suKien = [{ t: 10, loai: 'nghe', ai: 'LAN', gi: 'MA', id: 'd1' }, { t: 16, loai: 'lo-dien', ai: 'MA', gi: 'MA', id: 'ld' }, { t: 17.5, loai: 'nghe', ai: 'LAN', gi: 'MA', id: 'd2' }, { t: 18.2, loai: 'thay', ai: 'LAN', gi: 'MA', id: 'd3' }, { t: 18.8, loai: 'nghe', ai: 'LAN', gi: 'MA', id: 'd4' }, { t: 23, loai: 'nghe', ai: 'LAN', gi: 'cua1', id: 'sk1' }];
  MA.dat = [-2.3, .1, 60]; MA.an = [[0, 1], [16, 0]]; LAN.giat = [{ t: 16.15, k: 1, tu: [-2.3, 1.4, .1] }, { t: 23.03, k: .6, tu: [0, 1, -1], nguyenNhan: 'sk1' }]; c.am.push({ t: 16, id: 'hut-gio', vol: -4, tai: 'MA.nguc' });
  LAN.nhin = [...LAN.nhin, { t: 26.4, dich: 'cua1.tay', nguyenNhan: 'sk1' }].sort((a, b) => a.t - b.t); LAN.net = [...LAN.net, { t: 23.05, ten: 'so', k: .8, nguyenNhan: 'sk1' }];
  const D = [[0, .45]]; for (let i = 0; i < 16; i++) D.push([34 + i / 16, i % 2 ? .9 : .05, 'deu'], [34 + (i + .8) / 16, i % 2 ? .9 : .05, 'deu']); D.push([35.1, .45, 'deu']); c.den = { ...c.den, tran: D };
  P.S05.may = { khoa: [[26, -1.1, .75, 2.5, 0, 1.25, -1, 40, 0], [30, 1.3, .75, 2.2, 0, 1.25, -1, 40, 0]], e: 'deu' }; P.S08.may = { khoa: [[8, 1.25, 1.5, .5, 1.25, 1.5, -1, 30, 0]] };
  c.vat.ghe1.track = { cho: [[0, [-.1, 0, 2.35, 165]], [20, [.55, 0, 2.1, 120], 'giu']] };
  c.nen = [{ t0: 0, t1: 44, id: 'phong-dem', vol: 2 }]; c.am.push({ t: 38, id: 'co-nhe', vol: 1.5, tai: [.4, 1, -.9], nghe: 1 }); c.am.sort((a, b) => a.t - b.t); return F;
}
