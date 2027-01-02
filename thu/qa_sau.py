"""CHỨNG MINH QA SAU KHI DỰNG BẮT ĐƯỢC LỖI: tạo MP4 thật, gây từng lỗi, đo lại bằng qa/sau.py. Chạy: python3 thu/qa_sau.py"""
import json, os, subprocess, sys, tempfile, unittest, wave
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'qa')); import sau
W, H, N, FPS, HZ = 640, 360, 120, 24, 48000; D = tempfile.mkdtemp(prefix='qasau-'); R = np.random.default_rng(3); NEN = np.kron(R.uniform(25, 120, (60, 140)), np.ones((8, 8))).astype(np.float32); HAT = [R.normal(0, 2.2, (H, W)).astype(np.float32) for _ in range(5)]; HOP = [260, 70, 400, 340]; MOC = [.5, 1.3, 2.05, 2.9, 3.6, 4.4]
def than_o(i): t = i / FPS; cx = 330 + 6 * np.sin(t * 2.1); g = .5 + .7 * np.sin(t * 3); return [[cx, 130, cx, 270, 22], [cx, 90, cx, 100, 18], [cx, 150, cx + 90 * np.cos(g), 150 + 90 * np.sin(g), 9]]
FILM = dict(khung=N, fps=FPS, phanCanh=[dict(id='S01', k0=0, n=N)], am=[dict(t=t, id='go', vol=0) for t in MOC]); BOX = dict(W=W, H=H, phanCanh=[dict(id='S01', k0=0, n=N)], khung=[dict(LAN=HOP)] * N, khoi=[dict(LAN=than_o(i)) for i in range(N)], nin=[])
def ve(i, nguoi=None, may=0, nen=None):   # người có tay vung trước nền; `nguoi` là giờ của người, tách khỏi giờ của nền
    t = (i if nguoi is None else nguoi) / FPS; x0 = int((i * may) % 400); tg = NEN[40:40 + H, x0:x0 + W].copy(); k = 1 if nen is None else nen; yy, xx = np.mgrid[0:H, 0:W]; dx = int(-(i * may) * 0); cx = 330 + 6 * np.sin(t * 2.1) + dx; than = ((xx - cx) / 34) ** 2 + ((yy - 200) / 105) ** 2 < 1; dau = (xx - cx) ** 2 + (yy - 95) ** 2 < 24 ** 2; g = .5 + .7 * np.sin(t * 3); u = np.clip(((xx - cx) * np.cos(g) + (yy - 150) * np.sin(g)) / 95, 0, 1); tay = (xx - cx - u * 95 * np.cos(g)) ** 2 + (yy - 150 - u * 95 * np.sin(g)) ** 2 < 11 ** 2; tg *= k; tg[than] = 70 + 20 * np.sin(xx[than] * .4 - cx * .4); tg[tay] = 140; tg[dau] = 185; return np.clip(tg + HAT[i % 5], 0, 255).astype(np.uint8)
def tieng(tre=0., he=1.):
    n = N * HZ // FPS; x = R.normal(0, .004, n)
    for t in MOC: a = int((t + tre) * HZ); m = int(.14 * HZ); s = np.arange(m) / HZ; x[a:a + m] += (.85 * np.exp(-s * 28) * np.sin(2 * np.pi * 190 * s) + .3 * np.exp(-s * 60) * R.normal(0, 1, m))[:max(0, n - a)]
    x *= .75 / np.abs(x).max() * he; return np.clip(x, -1, 1)
def dung(ten, hinh, am=None, fps=FPS, them=()):
    f = os.path.join(D, ten + '.mp4'); w = f + '.wav'; c = ['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-']
    if am is not None:
        with wave.open(w, 'wb') as q: q.setnchannels(1); q.setsampwidth(2); q.setframerate(HZ); q.writeframes((am * 32767).astype('<i2').tobytes())
        c += ['-i', w, '-c:a', 'aac', '-b:a', '256k', '-ar', '48000']
    p = subprocess.Popen(c + ['-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '16', '-pix_fmt', 'yuv420p', *them, f], stdin=subprocess.PIPE); p.stdin.write(b''.join(a.tobytes() for a in hinh)); p.stdin.close(); assert p.wait() == 0; return f
def hop_theo(f): return dict(BOX, khoi=[dict(LAN=f(i)) for i in range(N)])   # người đứng hình thì xương trong phim cũng đứng
def do(ten, hinh=None, am=None, film=FILM, box=BOX, **k): return sau.kiem(dung(ten, hinh or TOT, TIENG if am is None else am, **k), film, box, nhap=True)
TOT = [ve(i, may=2) for i in range(N)]; TIENG = tieng()
class QASau(unittest.TestCase):
    def co(self, r, ma, lech=None): self.assertTrue(any(e.startswith(f'[{ma}]') for e in r['loi']), f'phải có [{ma}], đang có {r["loi"]} {r["canhBao"]} {r["so"].get("nguoi")} {r["so"].get("tieng")}')
    def test_phim_dat(self): r = do('tot'); self.assertEqual(r['loi'], []); self.assertGreater(r['so']['nguoi']['LAN']['dong_tb'], .02); self.assertLess(abs(r['so']['tieng']['lech_uoc']), .03)
    def test_nguoi_dung_yen_nen_chay(self): r = do('nguoi-dung', [ve(i, nguoi=min(i, 40), may=0, nen=1 + .5 * np.sin(i * .5)) for i in range(N)], box=hop_theo(lambda i: than_o(min(i, 40)))); self.co(r, 'nguoi-dung-hinh'); self.assertFalse(any('[dung-hinh]' in e for e in r['loi']))
    def test_nguoi_dung_yen_may_lia(self):
        # cả khối người trượt ngang theo máy lia nhưng không cử động
        goc = ve(40, nguoi=40); h = [np.roll(goc, int(i * .5), 1) for i in range(N)]; h = [np.clip(a.astype(np.float32) + HAT[i % 5], 0, 255).astype(np.uint8) for i, a in enumerate(h)]; self.co(do('nguoi-lia', h, box=hop_theo(lambda i: [[a + int(i * .5), b, c + int(i * .5), d, r] for a, b, c, d, r in than_o(40)])), 'nguoi-dung-hinh')
    def test_luoi_khong_theo_xuong(self): self.co(do('luoi', [ve(i, nguoi=40) for i in range(N)], box=hop_theo(lambda i: [[a + i * 1.6 - 60, b, c + i * 1.6 - 60, d, r] for a, b, c, d, r in than_o(40)])), 'hinh-khong-theo-xuong')
    def test_ca_khung_dung(self): self.co(do('dung', TOT[:50] + [TOT[50]] * (N - 50)), 'dung-hinh')
    def test_khung_den(self): self.co(do('den', TOT[:60] + [np.zeros((H, W), np.uint8)] * 2 + TOT[62:]), 'khung-den')
    def test_nhap_nhay(self): self.co(do('chop', [np.clip(a * (1.9 if i // 2 % 2 and 30 < i < 90 else .8), 0, 255).astype(np.uint8) for i, a in enumerate(TOT)]), 'chop-don-dap')
    def test_mot_cu_lia_sang_khong_bi_bao(self): r = do('sang', [np.clip(a * (1.9 if 50 < i < 56 else .8), 0, 255).astype(np.uint8) for i, a in enumerate(TOT)]); self.assertEqual(r['loi'], [])
    def test_thieu_khung(self): self.co(do('thieu', TOT[:-4]), 'so-khung')
    def test_sai_fps(self): self.co(do('fps', fps=25), 'fps')
    def test_sai_mau(self): r = sau.kiem(dung('pix', TOT, TIENG, them=('-pix_fmt', 'yuv444p')), FILM, BOX, nhap=True); self.co(r, 'pix')
    def test_phat_hanh_phai_1080(self): self.co(sau.kiem(dung('be', TOT, TIENG), FILM, BOX), 'do-phan-giai')
    def test_cat_dinh(self): self.co(do('cat', am=tieng(he=6)), 'cat-dinh')
    def test_cat_dinh_roi_ha_nho(self): self.co(do('cat2', am=tieng(he=6) * .6), 'cat-dinh')
    def test_tieng_tre(self): self.co(do('tre', am=tieng(tre=.2)), 'lech-tieng-hinh')
    def test_buoc_chan_to_bang_cu_nhan(self):   # chủ kênh chê bước chân quá to: cùng một file, khai là bước chân thì phải bị bắt
        buoc = dict(FILM, am=[dict(t=t, id='buoc-go', vol=-18, pc='S01') for t in MOC]); self.co(do('buoc-to', film=buoc), 'cu-dong-to')
        self.assertFalse(any('[cu-dong-to]' in e for e in do('buoc-khong', film=FILM)['loi']))
        cua = dict(FILM, am=[*buoc['am'], *(dict(t=t, id='go-cua-go', vol=0) for t in MOC)]); self.assertFalse(any('[cu-dong-to]' in e for e in do('buoc-trung-go', film=cua)['loi']), 'bước trùng lúc gõ cửa thì số đo là của tiếng gõ')
    def test_lop_cu_dong_to(self):   # bộ trộn đo riêng lớp cử động và ghi cạnh phim
        for ten, muc, hong in (('lop-nho', -38, False), ('lop-to', -24, True)):
            os.makedirs(os.path.join(D, ten + '-tieng'), exist_ok=True)
            with open(os.path.join(D, ten + '-tieng', 'tron.json'), 'w') as q: q.write('{"cuDong": {"buoc": {"n": 9, "giua": %d, "toNhat": %d}}}' % (muc, muc + 4))
            self.assertEqual(any('[cu-dong-to]' in e for e in do(ten)['loi']), hong, ten)
    def test_im_lang(self): self.co(do('im', am=np.zeros(N * HZ // FPS)), 'im-lang')
    def bong(self, dam, som=False):   # mảng sàn có bóng hiện dần từ giây 2, cạnh mảng nền cùng chất liệu
        h = []
        for i in range(N): a = ve(i).astype(np.float32); a[290:340, 430:620] = 130; t = i / FPS; k = min(1, max(0, t - (.2 if som else 2))); a[290:340, 440:500] *= 1 - dam * k; h.append(a.astype(np.uint8))
        box = dict(BOX, vung=dict(dau={str(i): [[[445, 295], [495, 295], [495, 335], [445, 335]], [[545, 295], [595, 295], [595, 335], [545, 335]]] for i in range(N)})); film = dict(FILM, phanCanh=[dict(id='S01', k0=0, n=N, canh='C', tu=0, den=5)], canh=dict(C=dict(hienTuong=[dict(ma='HT02', ts=dict(hien=[[2, 0], [3, 1]]))]))); return do(f'bong{dam}{som}', h, box=box, film=film)
    def test_bong_doc_ra(self): r = self.bong(.5); self.assertEqual(r['loi'], []); self.assertGreater(r['so']['vung_nhin'][0]['sau'], 8); self.assertLess(abs(r['so']['vung_nhin'][0]['truoc']), 1)
    def test_bong_qua_nhat(self): self.co(self.bong(.06), 'bong-kho-doc')
    def test_bong_lo_som(self): r = self.bong(.5, True); self.assertTrue(any('[bong-lo-som]' in e for e in r['canhBao']))
    def test_can_mat_kin_khung(self):   # cận mặt không còn nền để đo: kết quả vẫn phải là JSON đọc được, không có NaN
        r = do('kin', box=dict(BOX, khung=[dict(LAN=[0, 0, W, H])] * N)); json.dumps(r, allow_nan=False); self.assertIsNone(r['so']['nguoi']['LAN']['nen_tb'])
    def test_khong_tieng(self): r = sau.kiem(dung('khong', TOT), FILM, BOX); self.co(r, 'khong-tieng')
def mot(ten):   # mỗi bài một tiến trình con, chạy song song cho nhanh
    import io; b = io.StringIO(); r = unittest.TextTestRunner(stream=b, verbosity=0).run(QASau(ten)); return ten, r.wasSuccessful(), b.getvalue()
if __name__ == '__main__':
    import multiprocessing as mp; T = sys.argv[1:] or unittest.TestLoader().getTestCaseNames(QASau)
    with mp.get_context('fork').Pool(min(4, os.cpu_count() or 1)) as P: K = P.map(mot, T, 1)
    for ten, ok, chu in K: print('ok  ' if ok else 'HỎNG', ten) if ok else print('HỎNG', ten, '\n', chu)
    print(f'{sum(k[1] for k in K)}/{len(K)} đạt'); import shutil; shutil.rmtree(D, ignore_errors=True); sys.exit(0 if all(k[1] for k in K) else 1)
