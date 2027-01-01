#!/usr/bin/env python3
"""Đo âm thanh một file WAV hoặc MP4 đã mã hóa, in JSON.

    python3 am-thanh/do.py file [--muc -14] [--sai 1] [--dinh -1] [--json ra.json] [--goc truoc-khi-giu-dinh.wav]

Thoát mã 0 khi đạt, 1 khi có lỗi. Đây là phép đo máy, không thay được tai người.
"""
import json
import pathlib
import re
import subprocess
import sys

import numpy as np
from scipy.signal import resample_poly

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from dinh import chenh_rung_theo_giay, meo
from dsp import SR, loc_k, loc_k_tiep

AM_NHO = 1e-12


def doc(f, kenh=None):
    """Giải mã mọi định dạng ffmpeg đọc được thành float, 48 kHz. Trả (n, số kênh)."""
    p = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=channels", "-of",
                        "csv=p=0", str(f)], capture_output=True, text=True)
    so = p.stdout.strip().split("\n")[0].strip(",")
    if not so:
        raise ValueError(f"{f}: không có đường tiếng")
    k = kenh or int(so)
    r = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(f), "-map", "0:a:0", "-ar", str(SR), "-ac", str(k),
                        "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, "<f4").astype(float).reshape(-1, k)


def ebur128(f):
    """Độ to theo EBU R128 và đỉnh thật, lấy từ ffmpeg."""
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(f), "-map", "0:a:0", "-af", "ebur128=peak=true",
                        "-f", "null", "-"], capture_output=True, text=True).stderr

    tom = e.split("Summary:")[-1]

    def so(mau):
        m = re.search(mau, tom)
        return float(m[1]) if m else -99.0
    tuc = [float(v) for v in re.findall(r"M:\s*(-?[\d.]+)", e.split("Summary:")[0])]
    ngan = [float(v) for v in re.findall(r"S:\s*(-?[\d.]+)", e.split("Summary:")[0])]
    return dict(lufs=so(r"I:\s+(-?[\d.]+) LUFS"), dinhThat=so(r"Peak:\s+(-?[\d.]+) dBFS"), lra=so(r"LRA:\s+(-?[\d.]+)"),
                tucThoiMax=max(tuc, default=-99), nganHanMax=max(ngan, default=-99))


def _nang_luong_khoi(x):
    """Năng lượng K trong khối 400 ms, bước 100 ms (BS.1770)."""
    y = x if x.ndim == 2 else x[:, None]
    h = SR // 10
    k = len(y) // h
    nho, tt = np.zeros(k), None
    for i in range(0, k, 600):   # từng phút một, giữ trạng thái bộ lọc, để phim dài không ngốn RAM
        z, tt = loc_k_tiep(y[i * h:min(k, i + 600) * h], tt)
        nho[i:i + 600] = (z ** 2).sum(1).reshape(-1, h).sum(1)
    p = np.r_[0, np.cumsum(nho)]
    return (p[4:] - p[:-4]) / (4 * h)


def lufs(x):
    """Độ to tích hợp, tính trực tiếp trên mảng để bộ trộn lặp cho nhanh."""
    e = _nang_luong_khoi(x)
    if not len(e):
        return -99.0
    db = -.691 + 10 * np.log10(e + AM_NHO)
    a = e[db > -70]
    if not len(a):
        return -99.0
    nguong = -.691 + 10 * np.log10(a.mean()) - 10
    b = e[(db > -70) & (db > nguong)]
    return float(-.691 + 10 * np.log10(b.mean()))


def tuc_thoi(x):
    return -.691 + 10 * np.log10(_nang_luong_khoi(x) + AM_NHO)


def cat_dinh(x):
    """Tìm đỉnh bị cắt ngang.

    mauPhang: số mẫu nằm trên đoạn phẳng tuyệt đối ở đỉnh (bắt file WAV bị clip số).
    tiLeBet: tỉ lệ nửa sóng có chóp bẹt trong khối nặng nhất. Nửa sóng hình sin ở trên 90% đỉnh trong 43% bề
    rộng; bị cắt thì trên 70%. Thước này vẫn thấy vết cắt sau khi đã nén AAC hoặc đã vặn nhỏ.
    """
    x = x if x.ndim == 2 else x[:, None]
    phang = 0
    for c in range(x.shape[1]):
        y = np.abs(x[:, c])
        bet = (np.abs(np.diff(x[:, c])) < 1e-6) & (y[1:] > .25) & (y[1:] > .6 * y.max())
        phang += int((bet[:-2] & bet[1:-1] & bet[2:]).sum())
    w = SR // 2
    khoi = []
    for c in range(x.shape[1]):
        y = x[:len(x) // w * w, c].reshape(-1, w) if len(x) >= w else x[None, :, c]
        for i, b in enumerate(y):
            khoi.append((np.abs(b).max(), c, i, b))
    khoi = sorted((k for k in khoi if k[0] > .03), key=lambda k: -k[0])[:160]
    xau = []
    for _, c, i, b in khoi:
        u = resample_poly(b, 4, 1)
        doi = np.flatnonzero(np.diff(np.signbit(u))) + 1
        if len(doi) < 4:
            continue
        a = np.abs(u)
        dinh = np.maximum.reduceat(a, doi)[:-1]
        nhom = np.repeat(np.arange(len(dinh)), np.diff(doi))
        v = a[doi[0]:doi[-1]]
        m = dinh[nhom]
        rong9 = np.bincount(nhom, v > .9 * m, len(dinh))
        rong5 = np.bincount(nhom, v > .5 * m, len(dinh))
        to = (dinh > .6 * np.abs(b).max()) & (rong5 >= 12)
        if to.sum() >= 4:
            xau.append((float((rong9[to] / rong5[to] > .7).mean()), round(i * .5, 2)))
    xau.sort(reverse=True)
    ti = xau[0][0] if xau else 0.0
    so_xau = sum(t > .12 for t, _ in xau)   # tiếng sạch trong thư viện cao nhất 0,06
    return dict(mauPhang=phang, tiLeBet=round(ti, 3), khoiBet=so_xau, giayBet=sorted({g for t, g in xau[:12] if t > .12}),
                biCat=bool(phang > 12 or ti > .25 or so_xau >= 3))


def tim_re(x):
    """Đoạn kêu rè: rung 20–160 Hz lấn át, đều đều từ 2 giây trở lên, ở mức nghe rõ so với cả bài.

    Cửa rít, gỗ kẹt ngắn hơn; gõ cửa, dế kêu có khoảng hở giữa các tiếng; cả hai không bị tính."""
    y = x.mean(1) if x.ndim == 2 else x
    w, h = SR, SR // 2
    ra, dem = [], 0
    k = loc_k(y)
    muc = [10 * np.log10(np.mean(k[i:i + w] ** 2) + AM_NHO) for i in range(0, max(1, len(y) - w + 1), h)]
    tran = max(muc, default=-99)
    thap = 99.0
    rung = chenh_rung_theo_giay(y)
    for j, i in enumerate(range(0, max(1, len(y) - w + 1), h)):
        manh = [np.mean(c ** 2) + AM_NHO for c in np.array_split(k[i:i + w], 8)]
        deu = 10 * np.log10(min(manh) / np.mean(manh)) > -8
        nghe_ro = deu and muc[j] > max(-50, tran - 14)
        r = float(rung[j]) if nghe_ro and j < len(rung) and len(y) >= w else 99.0
        thap = min(thap, r)
        dem = dem + 1 if r < 5 else 0
        if dem >= 3:
            ra.append(round((i - h * (dem - 1)) / SR, 2))
    return dict(rungThapNhat=round(thap, 1), doanRe=sorted(set(ra)), biRe=bool(ra))


def khoang_lang(x, nguong=-60, ngan=.3):
    """Các đoạn gần như không có tín hiệu."""
    y = x if x.ndim == 2 else x[:, None]
    h = SR // 50
    m = len(y) // h
    e = 10 * np.log10((y[:m * h] ** 2).mean(1).reshape(m, h).mean(1) + AM_NHO)
    ra, bat = [], None
    for i, lang in enumerate(np.r_[e < nguong, False]):
        if lang and bat is None:
            bat = i
        elif not lang and bat is not None:
            if (i - bat) * .02 >= ngan:
                ra.append([round(bat * .02, 2), round(i * .02, 2)])
            bat = None
    return ra


def mono(x):
    """Cộng hai tai thành một (loa điện thoại) thì mất bao nhiêu, và hai bên lệch nhau bao nhiêu."""
    if x.shape[1] < 2:
        return dict(tuongQuan=1.0, matKhiGop=0.0, lechHaiBen=0.0)
    a, b = x[:, 0], x[:, 1]
    s = (a * a).sum() * (b * b).sum()
    g = np.stack([(a + b) / 2] * 2, 1)
    return dict(tuongQuan=round(float((a * b).sum() / np.sqrt(s + 1e-20)), 3), matKhiGop=round(lufs(x) - lufs(g), 2),
                lechHaiBen=round(float(10 * np.log10(((a * a).sum() + AM_NHO) / ((b * b).sum() + AM_NHO))), 2))


def do(f, muc=-14.0, sai=1.0, dinh=-1.0, goc=None):
    """Đo đủ bộ và kết luận."""
    x = doc(f)
    r = dict(file=str(f), giay=round(len(x) / SR, 3), kenh=x.shape[1], **ebur128(f))
    r["catDinh"] = cat_dinh(x)
    r["re"] = tim_re(x)
    r["lang"] = khoang_lang(x)
    r["mono"] = mono(x)
    r["motChieu"] = float(f"{np.abs(x.mean(0)).max():.2e}")
    if goc:
        g = doc(goc, 1)[:, 0]
        r["meo"] = round(meo(g, x.mean(1)), 1)
    loi, luu_y = [], []
    if not np.isfinite(x).all():
        loi.append("có mẫu NaN")
    if abs(r["lufs"] - muc) > sai:
        loi.append(f"độ to {r['lufs']} LUFS, cần {muc} ± {sai}")
    if r["dinhThat"] > dinh + 1e-9:
        loi.append(f"đỉnh thật {r['dinhThat']} dBTP, trần {dinh}")
    if r["catDinh"]["biCat"]:
        loi.append("đỉnh sóng bị cắt")
    if r["re"]["biRe"]:
        loi.append(f"rè ở giây {r['re']['doanRe'][:5]}")
    if r.get("meo", -99) > -25:
        loi.append(f"méo {r['meo']} dB")
    if r["motChieu"] > 1e-3:
        loi.append("lệch một chiều")
    if r["mono"]["matKhiGop"] > 3.5:
        loi.append("gộp mono mất tiếng (ngược pha)")
    dai = [d for d in r["lang"] if d[1] - d[0] > 2]
    if dai:
        luu_y.append(f"lặng gần tuyệt đối quá 2 giây: {dai}")
    if abs(r["mono"]["lechHaiBen"]) > 3:
        luu_y.append(f"hai bên lệch {r['mono']['lechHaiBen']} dB")
    r.update(loi=loi, luuY=luu_y, dat=not loi, nghe="CHƯA NGHE")
    return r


def main(a):
    def lay(t, m):
        return type(m)(a[a.index(t) + 1]) if t in a else m
    r = do(a[0], lay("--muc", -14.0), lay("--sai", 1.0), lay("--dinh", -1.0), lay("--goc", "") or None)
    s = json.dumps(r, ensure_ascii=False, indent=1)
    if "--json" in a:
        pathlib.Path(a[a.index("--json") + 1]).write_text(s + "\n", encoding="utf-8")
    print(s)
    return 0 if r["dat"] else 1


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    sys.exit(main(sys.argv[1:]))
