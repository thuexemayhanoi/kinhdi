#!/usr/bin/env python3
"""KIỂM MP4 THẬT: python3 qa/sau.py <phim.mp4> <phim.json> [--ra bao-cao.json] [--bang bang.jpg] [--hop hop.json] [--nhap]
Đo trên file cuối: định dạng, khung đen, đứng hình, sáng tối, chớp dồn dập, tiếng, lệch tiếng hình, chuyển động riêng trong vùng người.
Dưới 1080p tự coi là bản nháp (không bắt buộc 1080p, không bắt buộc có tiếng, lỗi độ to chỉ là lưu ý); --phat-hanh ép chấm theo chuẩn phát hành. Thoát 1 nếu có lỗi."""
import argparse, json, math, os, re, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NGUONG = dict(den_tb=5, den_p99=14, chet=45, chay=6, toi_tb=7, dung_giay=1.0, chop=3, lufs=(-20, -11), lufs_lang=(-32, -11), cu_dong=10, buoc=-32, tp=-1.0, lech=0.08, im_nguoi=1.25, dong_nguoi=.0035)
def chay(c, **k): return subprocess.run(c, capture_output=True, **k)
def do_dinh_dang(f):
    r = chay(['ffprobe', '-v', 'error', '-count_packets', '-show_streams', '-show_format', '-of', 'json', f])
    if r.returncode: raise SystemExit('ffprobe không đọc được ' + f + ': ' + r.stderr.decode()[:300])
    d = json.loads(r.stdout); v = next((s for s in d['streams'] if s['codec_type'] == 'video'), None); a = next((s for s in d['streams'] if s['codec_type'] == 'audio'), None); n, m = map(int, v['r_frame_rate'].split('/')); so = lambda s, k: float(s.get(k) or 0)
    return dict(rong=v['width'], cao=v['height'], fps=n / m, pix=v['pix_fmt'], ma=v['codec_name'], khung=int(v['nb_read_packets']), dai=so(v, 'duration') or float(d['format']['duration']), bat_dau=so(v, 'start_time'), mau=v.get('color_space'), tieng=a and dict(ma=a['codec_name'], hz=int(a['sample_rate']), kenh=a['channels'], dai=so(a, 'duration'), bat_dau=so(a, 'start_time'), bps=int(a.get('bit_rate') or 0)))
def khung(f, w, h):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'scale={w}:{h}:flags=area', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE); n = w * h * 3
    try:
        while True:
            b = p.stdout.read(n)
            if len(b) < n: break
            yield np.frombuffer(b, np.uint8).reshape(h, w, 3)
    finally: p.stdout.close(); p.wait()
def dom(a, ds):   # gom các khung liền nhau thành đoạn
    r = []
    for i in np.flatnonzero(a):
        if r and i == r[-1][1] + 1: r[-1][1] = int(i)
        else: r.append([int(i), int(i)])
    return [(x, y) for x, y in r if y - x + 1 >= ds]
def chop_sang(O, fps):
    """O: [khung, ô] độ sáng tương đối 0..1. Một lần đổi = ô lệch ≥ 0,1 so với cực trị trước (phần tối < 0,8), tính khi ≥ 25% số ô cùng đổi một chiều trong 3 khung (theo cách đo WCAG 2.3.1)."""
    ext = O[0].copy(); chieu = np.zeros(O.shape[1], int); E = np.zeros((len(O), 2))
    for i in range(1, len(O)):
        x = O[i]; d = x - ext
        for q, s in ((0, 1), (1, -1)):
            doi = (d * s >= .1) & (np.minimum(x, ext) < .8) & (chieu != s); E[i, q] = doi.mean(); chieu[doi] = s; ext[doi] = x[doi]
        cung = ((chieu == 1) & (x > ext)) | ((chieu == -1) & (x < ext)); ext[cung] = x[cung]
    lan = []; cuoi = [-9, -9]
    for i in range(len(O)):
        for q in (0, 1):
            if E[max(0, i - 2):i + 1, q].sum() >= .25 and i - cuoi[q] > 2: lan.append((i, q)); cuoi[q] = i
    w = int(round(fps)); te = 0; luc = 0
    for i, _ in lan:
        n = sum(1 for j, _ in lan if i <= j < i + w)
        if n > te: te, luc = n, i
    return dict(lan_doi=len(lan), nhieu_nhat_moi_giay=te, chop_moi_giay=te / 2, luc=luc / fps)
def mat_na(ks, s, w, h):
    """Mặt nạ thân người từ các viên nhộng chiếu xương; không lấy cả hộp vì hộp còn chứa nền."""
    m = np.zeros((h, w), bool)
    for x0, y0, x1, y1, r in ks:
        x0, y0, x1, y1, r = (z * s for z in (x0, y0, x1, y1, r)); r = max(r, 1.2); a, b, c, d = max(0, int(min(x0, x1) - r)), min(w, int(max(x0, x1) + r) + 2), max(0, int(min(y0, y1) - r)), min(h, int(max(y0, y1) + r) + 2)
        if b <= a or d <= c: continue
        yy, xx = np.mgrid[c:d, a:b]; dx, dy = x1 - x0, y1 - y0; u = np.clip(((xx - x0) * dx + (yy - y0) * dy) / (dx * dx + dy * dy + 1e-6), 0, 1); m[c:d, a:b] |= (xx - x0 - u * dx) ** 2 + (yy - y0 - u * dy) ** 2 <= r * r
    return m
def dong_vung(a, b, m):
    """Phần điểm ảnh trên thân người thật sự đổi giữa hai khung sau khi đã bù dịch chuyển cả khối (máy quay lia) và đổi sáng chung. Người đứng hình mà nền hay máy chạy thì vẫn ra gần 0."""
    H, W = a.shape; yy, xx = np.nonzero(m); g = 8; k = (yy >= g) & (yy < H - g - 1) & (xx >= g) & (xx < W - g - 1); yy, xx = yy[k], xx[k]
    if len(yy) < 60: return None
    B = b[yy, xx]; nho = {}
    def thu(dy, dx):
        if (dy, dx) not in nho:
            i, j = math.floor(dy), math.floor(dx); u, v = dy - i, dx - j; A = a[yy + i, xx + j] * (1 - u) * (1 - v) + (a[yy + i + 1, xx + j] * u * (1 - v) if u else 0) + (a[yy + i, xx + j + 1] * (1 - u) * v if v else 0) + (a[yy + i + 1, xx + j + 1] * u * v if u and v else 0); q = min(1.8, max(.55, (B.mean() + 2) / (A.mean() + 2))); d = np.abs(B - A * q); nho[dy, dx] = (float(d.mean()), d)
        return nho[dy, dx][0]
    o = min(((0, 0), (0, 3), (0, -3), (3, 0), (-3, 0)), key=lambda q: thu(*q))
    for buoc in (1, 1, 1, 1, 1, .5, .25):
        ke = [(o[0] + i * buoc, o[1] + j * buoc) for i in (-1, 0, 1) for j in (-1, 0, 1)]; o2 = min((q for q in ke if max(map(abs, q)) <= 7), key=lambda q: thu(*q))
        if o2 == o and buoc == 1: continue
        o = o2
    return float((nho[o][1] > 6 + .06 * B).mean())
def do_tieng(f, film, o):
    r = chay(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-vn', '-af', 'ebur128=peak=true:framelog=info', '-f', 'null', '-'], text=True).stderr; lay = lambda m: (lambda x: float(x[-1]) if x and x[-1] not in ('-inf', 'nan') else None)(re.findall(m, r.split('Summary:')[-1])); so = dict(lufs=lay(r'I:\s+(-?[\d.]+|-inf|nan) LUFS'), lra=lay(r'LRA:\s+(-?[\d.]+) LU'), tp=lay(r'Peak:\s+(-?[\d.]+|-inf) dBFS'))
    HZ = 48000; x = np.frombuffer(chay(['ffmpeg', '-v', 'error', '-i', f, '-vn', '-ac', '2', '-ar', str(HZ), '-f', 'f32le', '-']).stdout, np.float32).reshape(-1, 2); so['giay'] = len(x) / HZ
    if not len(x): return so, x
    # bước chân so với chỗ to nhất phim, đo trên chính MP4: cử động mà to gần bằng cú nhấn là trộn sai
    # chỉ tính bước đứng riêng: bước trùng lúc cửa kêu hay có lời thì số đo là của cửa, của lời
    che = [(q['t'] - .6, q['t'] + 2) for q in film.get('am', []) if not str(q.get('id', '')).startswith(('buoc', 'vai', 'tho-', 'nin-'))] + [((q.get('tPhim') if q.get('tPhim') is not None else q.get('t', 0)) - .6, (q.get('tPhim') if q.get('tPhim') is not None else q.get('t', 0)) + (q.get('dai') or 2) + .5) for q in film.get('thoai') or []]; rieng = lambda t: not any(a < t < b for a, b in che)
    M = [float(v) for v in re.findall(r'\bM:\s*(-?[\d.]+|nan)', r.split('Summary:')[0]) if v != 'nan']; B = [max(M[int(q['t'] * 10):int(q['t'] * 10) + 6], default=-99) for q in film.get('am', []) if str(q.get('id', '')).startswith('buoc') and 'pc' in q and rieng(q['t'])]
    if len(M) > 10 and len(B) >= 3: so.update(buoc_giua=round(float(np.median(B)), 1), to_nhat=round(max(M), 1))
    a = np.abs(x); dinh = float(a.max()); so['dinh'] = dinh
    # méo: nhiều mẫu liền nhau bẹt ở cùng một đỉnh. Cắt rồi hạ âm lượng hay nén AAC vẫn để lại đỉnh bẹt nên so với đỉnh của từng đoạn 10 ms
    # sóng sin sạch có 35% mẫu trên 0,85 đỉnh; bị cắt thì quá nửa. Đòi cả hai phía âm dương để tiếng rền trầm không bị tính oan
    L = HZ // 100; n = len(x) // L; bet = 0; cat = 0
    for c in (0, 1):
        y = x[:n * L, c].reshape(n, L); ay = np.abs(y); p = np.percentile(ay, 97, axis=1, keepdims=True); gan = (ay > p * .85).mean(1); to = (p[:, 0] > .3) & (np.minimum(y.max(1), -y.min(1)) > p[:, 0] * .75); bet += int(((gan > .52) & to).sum()); cat += int((ay >= .999).sum())
    so['doan_bet'] = bet; so['mau_cham_tran'] = cat; rms = np.sqrt((x[:n * L] ** 2).mean(1).reshape(n, L).mean(1)); so['im_lang'] = round(float((rms < 1e-4).mean()), 3)
    # lệch tiếng hình: khớp đường bùng năng lượng với giờ các tiếng ngắn mà phim khai báo
    H = 240; h = HZ // H; m = len(x) // h; e = np.log10((x[:m * h] ** 2).mean(1).reshape(m, h).mean(1) + 1e-7); b = np.maximum(0, e - np.concatenate([[e[0]] * 4, e[:-4]])); b = np.minimum(b, 1.5); tg = [q['t'] for q in film.get('am', []) if 0 <= q.get('t', -1) < so['giay'] and (q.get('vol') or 0) > -30]
    if len(tg) >= 3:
        D = np.arange(-int(.4 * H), int(.4 * H) + 1); s = np.array([np.mean([b[max(0, int(round(t * H)) + d - 1):int(round(t * H)) + d + 3].max(initial=0) for t in tg]) for d in D]); i = int(s.argmax()); nen = np.median(s); so.update(lech_uoc=round(float(D[i] / H), 3), lech_tin=round(float((s[i] - nen) / (s.std() + 1e-6)), 2), so_moc=len(tg))
    return so, x
def chu(c):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, c)
    return ImageFont.load_default()
def ve_bang(f, film, dd, ra, hop=None, cot=6, toi_da=72):
    N = dd['khung']; P = film.get('phanCanh') or []; chon = {}
    for p in P:
        for u in (0, .5, .999): chon[min(N - 1, int(p['k0'] + (p['n'] - 1) * u))] = p['id']
    if len(chon) < 24:
        for i in np.linspace(0, N - 1, 24).astype(int): chon.setdefault(int(i), '')
    K = sorted(chon)
    if len(K) > toi_da: K = [K[int(i)] for i in np.linspace(0, len(K) - 1, toi_da)]
    w = 320; h = int(round(w * dd['cao'] / dd['rong'] / 2)) * 2; loc = '+'.join(f'eq(n\\,{i})' for i in K); b = chay(['ffmpeg', '-v', 'error', '-i', f, '-vf', f"select='{loc}',scale={w}:{h}", '-fps_mode', 'passthrough', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-']).stdout; A = np.frombuffer(b, np.uint8).reshape(-1, h, w, 3); B = Image.new('RGB', (cot * w, math.ceil(len(A) / cot) * (h + 18)), '#14171c'); d = ImageDraw.Draw(B); c = chu(12)
    for i, (k, a) in enumerate(zip(K, A)):
        x, y = i % cot * w, i // cot * (h + 18); B.paste(Image.fromarray(a), (x, y + 18)); t = k / dd['fps']; d.text((x + 4, y + 2), f"{int(t // 60)}:{t % 60:05.2f}  khung {k}  {chon.get(k, '')}", fill='#ffe9a8', font=c)
        if hop:
            for q in hop['khung'][k].values() if k < len(hop['khung']) else []: s = w / hop['W']; d.rectangle([x + q[0] * s, y + 18 + q[1] * s, x + q[2] * s, y + 18 + q[3] * s], outline='#4fd08a')
    B.save(ra, quality=86); return len(A)
def kiem(f, film, hop=None, nhap=False, bang=None):
    loi, cb, N_ = [], [], NGUONG; dd = do_dinh_dang(f); fps = film.get('fps', 24); so = dict(dinh_dang=dd); giay = lambda k: f'{k / fps:.2f}'; PC = film.get('phanCanh') or []; cho = lambda k, m: any(p['k0'] <= k < p['k0'] + p['n'] and m in (p.get('choPhep') or []) for p in PC)
    if abs(dd['fps'] - 24) > 1e-6: loi.append(f"[fps] {dd['fps']:.3f}, phải là 24")
    if dd['pix'] != 'yuv420p': loi.append(f"[pix] {dd['pix']}, phải là yuv420p")
    if not nhap and min(dd['rong'], dd['cao']) < 1080: loi.append(f"[do-phan-giai] {dd['rong']}x{dd['cao']}, bản phát hành phải từ 1080p")
    if nhap: cb.append(f"[ban-nhap] {dd['rong']}x{dd['cao']}: chấm theo chuẩn nháp, không phải bản phát hành")
    if abs(dd['rong'] / dd['cao'] - 16 / 9) > .01 and abs(dd['rong'] / dd['cao'] - 9 / 16) > .01: loi.append(f"[ti-le] {dd['rong']}x{dd['cao']} không phải 16:9 hay 9:16")
    if film.get('khung') and dd['khung'] != film['khung']: loi.append(f"[so-khung] file có {dd['khung']} khung, phim.json ghi {film['khung']}")
    if abs(dd['dai'] - dd['khung'] / fps) > .05: loi.append(f"[thoi-luong] {dd['dai']:.3f} s không khớp {dd['khung']} khung")
    # ——— hình ———
    w = 384; h = int(round(w * dd['cao'] / dd['rong'] / 2)) * 2
    if h > w: w, h = 216, 384
    Y = []; tb = []; p99 = []; chet = []; chay_ = []; O = []; gh, gw = h // 12, w // 16
    for a in khung(f, w, h):
        y = (a @ np.array([.2126, .7152, .0722], np.float32)).astype(np.float32); Y.append(y.astype(np.float16)); tb.append(y.mean()); p99.append(np.percentile(y, 99)); chet.append((y <= 2.5).mean() * 100); chay_.append((a.max(2) >= 253).mean() * 100); L = ((y[:gh * 12, :gw * 16] / 255) ** 2.2).reshape(12, gh, 16, gw).mean((1, 3)); O.append(L.ravel())
    n = len(Y); tb, p99, chet, chay_ = map(np.array, (tb, p99, chet, chay_)); O = np.array(O); so['sang'] = dict(tb=round(float(tb.mean()), 1), toi_nhat=round(float(tb.min()), 1), sang_nhat=round(float(tb.max()), 1), chet_den_tb=round(float(chet.mean()), 2), chet_den_max=round(float(chet.max()), 1), chay_tb=round(float(chay_.mean()), 2), chay_max=round(float(chay_.max()), 1))
    for x, y in dom((tb < N_['den_tb']) & (p99 < N_['den_p99']), 1):
        if not cho(x, 'khung-den'): loi.append(f'[khung-den] {giay(x)}–{giay(y + 1)} s ({y - x + 1} khung)')
    for x, y in dom(chet > N_['chet'], int(fps)): cb.append(f'[chet-den] {giay(x)}–{giay(y + 1)} s: {chet[x:y + 1].mean():.0f}% điểm mất hết chi tiết tối')
    for x, y in dom(chay_ > N_['chay'], int(fps * .5)): cb.append(f'[chay-sang] {giay(x)}–{giay(y + 1)} s: {chay_[x:y + 1].mean():.0f}% điểm cháy')
    for x, y in dom(tb < N_['toi_tb'], int(fps * 2)): cb.append(f'[qua-toi] {giay(x)}–{giay(y + 1)} s: sáng trung bình {tb[x:y + 1].mean():.1f}/255, khó xem trên điện thoại')
    mo = lambda y: (lambda q: q.reshape(h // 4, 4, w // 4, 4).mean((1, 3)))(y[:h // 4 * 4, :w // 4 * 4].astype(np.float32)); M = [mo(y) for y in Y]; dong = np.array([0] + [float(np.abs(M[i] - M[i - 1]).mean()) for i in range(1, n)]); cach = [0] + [float(np.percentile(np.abs(M[i] - M[i - 1]), 99.5)) for i in range(1, n)]; so['dong_ca_khung'] = round(float(dong.mean()), 3)
    for x, y in dom(np.array([i > 0 and cach[i] < .6 for i in range(n)]), int(fps * N_['dung_giay'])):
        if not cho(x, 'dung-hinh'): loi.append(f'[dung-hinh] {giay(x)}–{giay(y + 1)} s: cả khung không đổi')
    so['chop'] = chop_sang(O, fps)
    if so['chop']['nhieu_nhat_moi_giay'] > N_['chop'] * 2: loi.append(f"[chop-don-dap] {so['chop']['chop_moi_giay']:.1f} chớp/giây từ {so['chop']['luc']:.2f} s, mức an toàn là {N_['chop']}")
    # ——— vùng người ———
    if hop:
        s = w / hop['W']; im = set(map(tuple, hop.get('nin', []))); ten = sorted({k for q in hop['khung'] for k in q}); NG = so['nguoi'] = {}; B = 6; dau = {p['k0'] for p in hop['phanCanh']}; doan_dau = lambda i: max((d for d in dau if d <= i), default=0)
        for k in ten:
            v = np.full(n, np.nan); nen = np.full(n, np.nan); sg = []; lac = np.zeros(n, bool); xg = np.zeros(n)
            for i in range(B, min(n, len(hop['khung']))):
                q = hop['khung'][i].get(k); q0 = hop['khung'][i - B].get(k)
                if not q or not q0 or i - B < doan_dau(i): continue
                x0, y0, x1, y1 = [int(round(z * s)) for z in q]; x0, y0, x1, y1 = max(0, x0), max(0, y0), min(w, x1), min(h, y1)
                if x1 - x0 < 8 or y1 - y0 < 8: continue
                A_, B_ = Y[i - B].astype(np.float32), Y[i].astype(np.float32); vung = B_[y0:y1, x0:x1]; sg.append(vung.mean())
                if np.percentile(vung, 95) < 9: continue   # tối đen, không đo được
                K0, K1 = np.array(hop['khoi'][i - B][k][:2], float), np.array(hop['khoi'][i][k][:2], float)
                if K0.shape == K1.shape: xg[i] = np.hypot(*(K1 - K0)[:, :2].T).mean() * s
                if K0.shape == K1.shape and xg[i] > 4: m0 = mat_na(K0, s, w, h); lac[i] = m0.sum() > 40 and (np.abs(A_ - B_) > 6 + .06 * B_)[m0].mean() < .01   # xương đã dời chỗ mà thân trong hình vẫn y nguyên
                m = mat_na(hop['khoi'][i][k], s, w, h); g = dong_vung(A_, B_, m); v[i] = np.nan if g is None else g; ngoai = np.ones_like(B_, bool); ngoai[y0:y1, x0:x1] = False; nen[i] = float((np.abs(A_ - B_) > 5 + .05 * B_)[ngoai].mean()) if ngoai.any() else np.nan
            for x, y in dom(lac, int(fps * .5)): loi.append(f'[hinh-khong-theo-xuong] {k} {giay(x - B)}–{giay(y + 1)} s: bộ xương di chuyển nhưng người trong hình đứng nguyên')
            co = ~np.isnan(v)
            if not co.any(): NG[k] = dict(do_duoc=0, sang=round(float(np.mean(sg)), 1) if sg else None); cb.append(f'[khong-do-duoc] {k}: không đo được chuyển động (quá tối hoặc quá nhỏ)'); continue
            NG[k] = dict(do_duoc=int(co.sum()), dong_tb=round(float(np.nanmean(v)), 4), dong_nho=round(float(np.nanmin(v)), 4), nen_tb=round(float(np.nanmean(nen)), 4) if np.isfinite(nen).any() else None, sang=round(float(np.mean(sg)), 1)); ngung = np.array([co[i] and v[i] < N_['dong_nguoi'] and (i, k) not in im and not cho(i, 'dung-hinh') for i in range(n)])
            for x, y in dom(ngung, int(fps * (N_['im_nguoi'] - B / fps))):
                d = xg[x:y + 1].mean(); nhe = .03 < d < 1   # xương có thở, có nhúc nhích nhưng dưới một điểm ảnh: người xem thấy gần như im, không phải lỗi dựng
                (cb if nhe else loi).append(f"[{'nguoi-gan-nhu-im' if nhe else 'nguoi-dung-hinh'}] {k} {giay(x - B)}–{giay(y + 1)} s: vùng người đổi {np.nanmean(v[x:y + 1]) * 100:.2f}% trong khi nền đổi {np.nanmean(nen[x:y + 1]) * 100:.2f}%, xương dời {d:.2f} điểm ảnh")
    # ——— bóng có đọc ra trên màn hình nhỏ không (LC09): chênh ≥ 8 bậc L* so với nền cùng chất liệu, và trước lúc hiện thì gần bằng nhau ———
    if hop and hop.get('vung'):
        s = w / hop['W']; so['vung_nhin'] = []; Ls = lambda y: (lambda q: 116 * q ** (1 / 3) - 16 if q > .008856 else 903.3 * q)((float(y) / 255) ** 2.2)
        def sang(i, D): m = Image.new('1', (w, h)); ImageDraw.Draw(m).polygon([(a * s, b * s) for a, b in D], fill=1); m = np.asarray(m); return Ls(Y[i].astype(np.float32)[m].mean()) if m.sum() >= 6 else None
        for ma, C in film['canh'].items():
            for hh in C.get('hienTuong') or []:
                K = (hh.get('ts') or {}).get('hien')
                if hh['ma'] != 'HT02' or not isinstance(K, list): continue
                for p in PC:
                    if p['canh'] != ma: continue
                    for ten, V in hop['vung'].items():
                        r = {}
                        for moc, t in (('truoc', K[0][0] - .4), ('dung_luc', (K[0][0] + K[-1][0]) / 2), ('sau', K[-1][0] + 1.)):
                            i = p['k0'] + int((t - p['tu']) * fps)
                            if p['tu'] <= t < p['den'] and str(i) in V and i < n: b, c = (sang(i, D) for D in V[str(i)]); r[moc] = None if b is None or c is None else round(c - b, 1)
                        if r.get('sau') is not None: so['vung_nhin'].append(dict(phanCanh=p['id'], vung=ten, **r))
        do_ = [r for r in so['vung_nhin']]
        if do_ and max(r['sau'] for r in do_) < 8: loi.append(f"[bong-kho-doc] bóng chỉ chênh nền {max(r['sau'] for r in do_)} bậc L*, cần ≥ 8")
        for r in do_:
            if r.get('truoc') is not None and abs(r['truoc']) > 4: cb.append(f"[bong-lo-som] {r['phanCanh']}/{r['vung']}: trước lúc hiện đã chênh {r['truoc']} bậc L*")
    # ——— tiếng ———
    if not dd['tieng']: (cb if nhap else loi).append('[khong-tieng] file không có tiếng')
    else:
        a = dd['tieng']
        if a['ma'] != 'aac' or a['hz'] != 48000: loi.append(f"[tieng] {a['ma']} {a['hz']} Hz, phải là AAC 48000")
        if abs(a['dai'] - dd['dai']) > .15: loi.append(f"[lech-do-dai] tiếng {a['dai']:.2f} s, hình {dd['dai']:.2f} s")
        if abs(a['bat_dau'] - dd['bat_dau']) > .045: loi.append(f"[lech-tieng-hinh] tiếng bắt đầu {a['bat_dau']:.3f} s, hình {dd['bat_dau']:.3f} s")
        t, _ = do_tieng(f, film, {}); so['tieng'] = t
        if t['lufs'] is None or t['lufs'] < -60: loi.append('[im-lang] tiếng gần như không có gì')
        else:
            # phim có lời phải đủ nghe; phim không lời được phép lặng, vì kéo cho to thì thứ to lên là bước chân
            d0, d1 = N_['lufs' if film.get('thoai') else 'lufs_lang']
            if not d0 <= t['lufs'] <= d1: (cb if nhap else loi).append(f"[do-to] {t['lufs']} LUFS, cần {d0}…{d1}")
            if 'buoc_giua' in t and t['buoc_giua'] > t['to_nhat'] - N_['cu_dong']: loi.append(f"[cu-dong-to] bước chân {t['buoc_giua']} LUFS, chỗ to nhất phim {t['to_nhat']}, phải cách ít nhất {N_['cu_dong']} dB")
            if t['tp'] is not None and t['tp'] > N_['tp'] + .3: loi.append(f"[dinh] true peak {t['tp']} dBTP, quá {N_['tp']}")
            if t['doan_bet'] > 2 or t['mau_cham_tran'] > 20: loi.append(f"[cat-dinh] {t['doan_bet']} đoạn 10 ms bị bẹt đỉnh, {t['mau_cham_tran']} mẫu chạm trần")
        # MP4 đã trộn lẫn nên khó tách bước chân; bộ trộn có đo riêng lớp cử động, để ngay cạnh phim
        tj = os.path.splitext(f)[0] + '-tieng/tron.json'; cd = json.load(open(tj)).get('cuDong', {}) if os.path.exists(tj) else {}; t['cu_dong'] = cd
        for k, v in cd.items():
            if v['n'] >= 3 and v['giua'] > N_['buoc']: loi.append(f"[cu-dong-to] {dict(buoc='bước chân', vai='tiếng vải', tho='hơi thở', tay='bàn tay chống').get(k, k)} {v['giua']} LUFS khi đo riêng, tối đa {N_['buoc']}")
        if t.get('lech_tin', 0) > 5 and abs(t['lech_uoc']) > N_['lech']: loi.append(f"[lech-tieng-hinh] tiếng {'trễ' if t['lech_uoc'] > 0 else 'sớm'} {abs(t['lech_uoc']) * 1000:.0f} ms so với {t['so_moc']} mốc trong phim")
        if os.path.exists(os.path.join(GOC, 'am-thanh', 'do.py')):
            r = chay([sys.executable, os.path.join(GOC, 'am-thanh', 'do.py'), f], text=True)
            try: q = json.loads(r.stdout); so['am_thanh_do'] = q; (cb if nhap else loi).extend('[am-thanh] ' + e for e in q.get('loi', []) if not e.startswith(('độ to', 'đỉnh thật'))); cb.extend('[am-thanh] ' + e for e in q.get('luuY', []))
            except ValueError: cb.append('[am-thanh] do.py không chạy được: ' + (r.stderr.strip().splitlines() or ['?'])[-1][:160])
    if bang: so['bang'] = dict(tep=bang, so_khung=ve_bang(f, film, dd, bang, hop))
    return dict(dat=not loi, loi=loi, canhBao=cb, so=so)
def lay_hop(tep, W, H):
    d = tempfile.mktemp(suffix='.json'); r = chay(['node', os.path.join(GOC, 'qa', 'hop.mjs'), tep, d, str(W), str(H)], text=True)
    if r.returncode: print('không lấy được hộp người:', r.stderr[-300:]); return None
    h = json.load(open(d)); os.unlink(d); return h
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('mp4'); p.add_argument('phim'); p.add_argument('--ra'); p.add_argument('--bang'); p.add_argument('--hop'); p.add_argument('--nhap', action='store_true'); p.add_argument('--phat-hanh', action='store_true'); o = p.parse_args(); film = json.load(open(o.phim)); dd = do_dinh_dang(o.mp4); hop = json.load(open(o.hop)) if o.hop else lay_hop(o.phim, dd['rong'], dd['cao']); ra = o.ra or os.path.splitext(o.mp4)[0] + '.qa-sau.json'; r = kiem(o.mp4, film, hop, o.nhap or not o.phat_hanh and min(dd['rong'], dd['cao']) < 1080, o.bang or re.sub(r'\.json$', '', ra) + '.jpg'); json.dump(r, open(ra, 'w'), ensure_ascii=False, indent=1)
    for e in r['loi']: print('  LỖI', e)
    for e in r['canhBao']: print('  lưu ý', e)
    print(('ĐẠT' if r['dat'] else 'KHÔNG ĐẠT') + f": {len(r['loi'])} lỗi, {len(r['canhBao'])} cảnh báo · {ra}"); sys.exit(0 if r['dat'] else 1)
