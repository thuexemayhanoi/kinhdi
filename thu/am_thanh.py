#!/usr/bin/env python3
"""Thử phần tiếng. Chạy: python3 thu/am_thanh.py [--kem-giong]   (thoát 0 khi đạt)

--kem-giong: đọc thật vài câu bằng các bộ giọng đã cài (mặc định chỉ chạy nếu đã cài; cờ này bắt buộc phải có).
"""
import json
import pathlib
import subprocess
import sys
import tempfile
import time
import traceback

import numpy as np

GOC = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(GOC / "am-thanh"))
import danh_muc
import do as Do
import khau
import nhac as M
import tieng as T
import vat_can as V
from dinh import ham, meo
from dsp import SR
from tron import BanTron

HONG = []


def dat(ten, dung, so=""):
    print(f"{'đạt  ' if dung else 'TRƯỢT'} {ten}{'  ' + str(so) if so != '' else ''}", flush=True)
    if not dung:
        HONG.append(ten)


def cot(x):
    return x if x.ndim == 2 else x[:, None]


def phim(**kw):
    """Phim nhỏ đủ mặt: bốn phân cảnh, hai cảnh, có cắt."""
    P = dict(ma="THU", fps=24, khung=24 * 30, dai=30, seed=3, thoai=[], nhac=[], am=[],
             canh={"C1": {"nen": [{"t0": 0, "t1": 20, "id": "nha-ngoai-o", "vol": 0}], "vat": {"cua1": {"track": {"goc": [[0, 0], [9, 0], [11, 80]]}}}},
                   "C2": {"nen": [{"t0": 0, "t1": 30, "id": "nha-nhat-cu", "vol": 0}]}},
             phanCanh=[dict(id="S1", canh="C1", tu=0, den=7, n=168, k0=0), dict(id="S2", canh="C1", tu=7, den=15, n=192, k0=168),
                       dict(id="S3", canh="C2", tu=4, den=12, n=192, k0=360), dict(id="S4", canh="C2", tu=14, den=21, n=168, k0=552)])
    return {**P, **kw}


def gia_giong(giay, seed=1):
    """Tiếng giả lời nói để thử trộn khi máy không có giọng: dây thanh 150 Hz qua ba cộng hưởng, ngắt theo âm tiết."""
    from dsp import cong_huong, dinh_truot, mau, troi
    n = mau(giay)
    x = cong_huong(dinh_truot(n, 150 + 25 * troi(n, 2, seed, -1, 1), .03, seed), [(620, .03, 1), (1250, .02, .6), (2600, .015, .4)])
    return x / np.abs(x).max() * .5 * np.clip(troi(n, 4, seed + 1, -.4, 1.2), 0, 1)


# ————— từng mã —————
def thu_ma():
    xau, cham = [], []
    for ma, k in T.KHO.items():
        if k["kieu"] == "nen":
            continue
        t = time.time()
        for ts, seed in (({}, 1), ({"luc": .12}, 2) if "luc" in k["ts"] else ({}, 2)):
            x = cot(T.tao(ma, ts, seed))
            dinh = np.abs(x).max()
            loi = [ten for ten, co in (("NaN", not np.isfinite(x).all()), ("câm", dinh < 5e-4), ("vượt 1,0", dinh > 1),
                                       ("một chiều", abs(x.mean(0)).max() > .01 * dinh), ("click đầu", np.abs(x[:2]).max() > .03 * dinh),
                                       ("click cuối", np.abs(x[-3:]).max() > .003 * dinh), ("cắt đỉnh", Do.cat_dinh(x)["biCat"])) if co]
            if loi:
                xau.append((ma, ts, loi))
        if time.time() - t > 3:
            cham.append(ma)
    dat(f"mỗi mã tiếng tạo được, sạch ({sum(k['kieu'] == 'tieng' for k in T.KHO.values())} mã)", not xau, xau or "")
    dat("không mã nào tạo chậm quá 1,5 giây", not cham, cham or "")
    dat("cùng seed ra cùng tiếng, khác seed ra khác", np.array_equal(T.tao("buoc-go", {}, 5), T.tao("buoc-go", {}, 5))
        and not np.array_equal(T.tao("buoc-go", {}, 5), T.tao("buoc-go", {}, 6)))
    xau = [m for m in M.KHO if m != "im-lang" and not (np.isfinite(y := M.soan(m, 6, 2)).all() and 1e-3 < np.abs(y).max() <= 1 and not Do.cat_dinh(y)["biCat"])]
    dat(f"mỗi mã nhạc tạo được ({len(M.KHO)} mã)", not xau, xau or "")
    dat("danh-muc.json khớp mã nguồn", danh_muc.main(["--kiem"]) == 0)
    # lực nhỏ phải vừa nhỏ hơn vừa tối hơn
    to, be = T.tao("buoc-go", {"luc": .9}, 1), T.tao("buoc-go", {"luc": .15}, 1)
    dat("rón rén nhỏ hơn bước thường ít nhất 6 dB", 20 * np.log10(np.abs(to).max() / np.abs(be).max()) > 6)
    d = T.tao("go-cua-go", {"so": 4, "nhip": .5, "luc": .6}, 1)
    e = np.r_[np.zeros(15), np.abs(d[:len(d) // 480 * 480]).reshape(-1, 480).max(1)]
    dinh = [i - 15 for i in range(15, len(e)) if e[i] > .25 * e.max() and e[i - 15:i].max() < .3 * e.max() and e[i - 1] < .25 * e.max()]
    dat("go-cua-go so=4 nghe đủ bốn cú", len(dinh) == 4, dinh)


def thu_vong():
    """Chỗ nối của vòng lặp không được khác chỗ giữa vòng: so bước nhảy mẫu và phổ hai bên."""
    for ma in [m for m, k in T.KHO.items() if k["kieu"] == "nen"]:
        d = T.KHO[ma]["dai_vong"]
        x = T.vong(ma, 2 * d, 1)
        n = d * SR
        buoc = np.abs(np.diff(x, 2, axis=0)).max(1)
        noi, thuong = buoc[n - 3:n + 2].max(), np.quantile(buoc, .9999)

        def pho(i):
            P = np.abs(np.fft.rfft(x[i:i + SR // 2, 0] * np.hanning(SR // 2))) ** 2
            return 10 * np.log10(np.array([P[a:b].sum() for a, b in ((20, 100), (100, 400), (400, 1600), (1600, 6000))]) + 1e-12)
        lech = np.abs(pho(n - SR // 4) - np.mean([pho(int(c * n)) for c in (.15, .3, .45, .6, .75)], 0)).max()
        dat(f"nền {ma}: chỗ nối không lộ", noi <= thuong * 1.3 and lech < 9, f"nhảy {noi / thuong:.2f} lần mức thường, phổ lệch {lech:.1f} dB")


# ————— đo —————
def thu_bat_loi(tam):
    t = np.arange(3 * SR) / SR
    sach = .6 * np.sin(2 * np.pi * 220 * t) * (.6 + .4 * np.sin(2 * np.pi * 1.1 * t))
    dat("sóng sạch không bị báo cắt đỉnh", not Do.cat_dinh(sach)["biCat"])
    cat = np.clip(gia_giong(4) * 6, -.8, .8)
    dat("bắt được cắt đỉnh cố tình (WAV)", Do.cat_dinh(cat)["biCat"], Do.cat_dinh(cat))
    dat("bắt được cắt đỉnh đã vặn nhỏ lại", Do.cat_dinh(cat * .5)["biCat"])
    f = ma_hoa(tam / "cat.mp4", np.stack([cat, cat], 1))
    r = Do.do(f, -14, 99, 99)
    dat("bắt được cắt đỉnh sau khi nén AAC trong MP4", r["catDinh"]["biCat"] and not r["dat"], r["catDinh"]["tiLeBet"])
    rang = .3 * (2 * ((55 * t) % 1) - 1)
    dat("bắt được tiếng rè", Do.tim_re(rang)["biRe"])
    dat("tiếng giống lời nói không bị báo rè", not Do.tim_re(gia_giong(4))["biRe"])
    to = gia_giong(4) * 4
    y = ham(to, .8)
    dat("giữ đỉnh 4 lần không méo (dưới -30 dB), tanh thì méo", meo(to, y) < -30 < meo(to, .8 * np.tanh(to / .8)) and np.abs(y).max() <= .801,
        f"{meo(to, y):.0f} và {meo(to, .8 * np.tanh(to / .8)):.0f} dB")


def ma_hoa(f, x):
    import soundfile as sf
    w = f.with_suffix(".goc.wav")
    sf.write(w, x, SR, subtype="PCM_24")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", f"color=black:s=160x90:r=24:d={len(x) / SR:.3f}", "-i", str(w),
                    "-c:v", "libx264", "-preset", "ultrafast", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-shortest", str(f)], check=True)
    return f


# ————— vật cản —————
def thu_vat_can():
    f = np.array([125, 500, 2000, 6000])
    b = np.array([20 * np.log10(V.truyen_qua(f, c)) for c in (1, .75, .5, .25, 0)])
    dat("cửa mở dần thì mọi dải tần đều to dần", (np.diff(b, axis=0) > 0).all(), b.round(1).tolist())
    dat("cửa đóng chặn tiếng cao nhiều hơn tiếng trầm ít nhất 8 dB", b[0, 0] - b[0, 2] > 8)
    dat("góc mở 0, 16, 45, 60 độ cho can giảm dần từ 1 về 0", (np.diff(V.can_tu_goc([0, 16, 45, 60])) < 0).all() and V.can_tu_goc(0) == 1 and V.can_tu_goc(90) < 1e-9)
    xa = [V.suy_hao(d) for d in (1.5, 3, 6, 12)]
    dat("xa gấp đôi thì nhỏ đi khoảng 4 dB", all(3.5 < 20 * np.log10(a / c) < 6.5 for a, c in zip(xa, xa[1:])))

    go = dict(so=3, nhip=.6, luc=.6, seed=5)
    am = [dict(t=1 + 6 * i, id="go-cua-go", vol=0, pan=.1, vang="phong-khach", ts=go, **c)
          for i, c in enumerate((dict(can=1, xa=3), dict(can=0, xa=3), dict(can=[[13, 1], [14.3, 0]], xa=3), dict(can=0, xa=8)))]
    b = BanTron(phim(am=am, canh={"C1": {}, "C2": {}}))
    b.dat_am()   # so trước khâu chuẩn mức, để thấy đúng chênh lệch của vật cản
    x = b.stem["hieu-ung"]

    def dai_(i, a, c, tu=0.0, den=4.0):
        y = x[int((.9 + 6 * i + tu) * SR):int((.9 + 6 * i + den) * SR)].mean(1)
        P, q = np.abs(np.fft.rfft(y)) ** 2, np.fft.rfftfreq(len(y), 1 / SR)
        return 10 * np.log10(P[(q >= a) & (q < c)].sum() + 1e-12)
    tren, duoi = dai_(1, 1000, 6000) - dai_(0, 1000, 6000), dai_(1, 60, 200) - dai_(0, 60, 200)
    dat("cùng cú gõ, cùng chỗ nghe: mở cửa thì sáng hơn 12 dB, tiếng trầm đổi ít hơn", tren > 12 and 0 < duoi < tren - 5, f"cao +{tren:.1f} dB, trầm +{duoi:.1f} dB")
    dau, cuoi = (dai_(1, 1000, 6000, s, s + .5) - dai_(2, 1000, 6000, s, s + .5) for s in (0, 1.2))
    dat("cửa mở dần: cú đầu còn bí, cú cuối đã thoáng", dau > 10 and cuoi < 6, f"thiếu {dau:.1f} dB rồi {cuoi:.1f} dB")
    dat("cùng cửa mở, đứng xa 8 m thì nhỏ hơn đứng 3 m", dai_(1, 60, 6000) - dai_(3, 60, 6000) > 4, f"{dai_(1, 60, 6000) - dai_(3, 60, 6000):.1f} dB")
    b = BanTron(phim(am=[dict(t=t, id="go-cua-trong", vol=0, xa=3, can="cua1", canh="C1", tCanh=t, ts=dict(so=1, seed=4)) for t in (5, 12.5)]))
    b.dat_am()
    y = b.stem["hieu-ung"]
    muc = [20 * np.log10(np.abs(y[int((t - .1) * SR):int((t + 1) * SR)]).max()) for t in (5, 12.5)]
    dat("can='cua1' tự lấy góc cửa trong cảnh", muc[1] - muc[0] > 4, f"đóng {muc[0]:.1f} dB, mở {muc[1]:.1f} dB")


# ————— trộn —————
def thu_tron(tam):
    import soundfile as sf
    for i, d in ((1, 2.2), (2, 1.6)):
        sf.write(tam / f"loi{i}.wav", gia_giong(d, i), SR)
    P = phim(
        thoai=[dict(id="L1", canh="C1", t=2, tPhim=2, nv="A", chu="Hello? Is someone in there?", ngonNgu="en", wav="loi1.wav"),
               dict(id="L2", canh="C2", t=8, tPhim=None, nv="A", chu="Who is it?", ngonNgu="en", wav="loi2.wav"),
               dict(id="L3", canh="C2", t=16, tPhim=25, nv="A", chu="No voice here.", ngonNgu="en", wav=None)],
        nhac=[dict(t0=0, t1=9, id="day-tram", vol=0), dict(t0=9, t1=12, id="im-lang", vol=0), dict(t0=12, t1=14, id="riser", vol=0), dict(t0=14, t1=17, id="cu-roi", vol=0)],
        am=[dict(t=t, id="buoc-go", vol=-16, pan=-.4, xa=3, vang="hanh-lang", ts=dict(luc=.3, ben="L"), pc="S1", canh="C1", tCanh=t) for t in (.6, 1.3, 5, 5.7)]
        + [dict(t=10.4, id="go-cua-trong", vol=0, pan=.3, xa=4, vang="kho-nho", can="cua1", canh="C1", ts=dict(so=3)),
           dict(t=14, id="cua-sap", vol=0, pan=.2, xa=2, vang="hanh-lang", ts={}), dict(t=27, id="furin", vol=0, pan=-.7, xa=5, vang="ngoai-troi", ts={})])
    (tam / "phim.json").write_text(json.dumps(P), encoding="utf-8")
    r = subprocess.run([sys.executable, str(GOC / "am-thanh/tron.py"), str(tam / "phim.json"), str(tam / "ra"), "--stem"], capture_output=True, text=True)
    dat("tron.py chạy được", r.returncode == 0, r.stderr[-300:])
    if r.returncode:
        return
    so = json.loads((tam / "ra/tron.json").read_text(encoding="utf-8"))
    dat("bản trộn WAV đạt -14 ±1 LUFS, đỉnh ≤ -1 dBTP", abs(so["lufs"] + 14) <= 1 and so["dinhThat"] <= -1, f"{so['lufs']} LUFS, {so['dinhThat']} dBTP")
    dat("câu thiếu giọng được ghi, phim vẫn trộn", [x["id"] for x in so["thieuGiong"]] == ["L3"])
    dat("lời to hơn phần còn lại ít nhất 6 dB", all(c["honNen"] >= 6 for c in so["thoai"]), [c["honNen"] for c in so["thoai"]])
    dat("câu không có tPhim được quy về giờ phim", abs(so["thoai"][1]["tPhim"] - 19) < .01, so["thoai"][1]["tPhim"])
    tong, _ = sf.read(tam / "ra/tong.wav")
    stem = {k: sf.read(tam / f"ra/{k}.wav")[0] for k in ("thoai", "moi-truong", "dong-bo", "hieu-ung", "nhac")}
    dat("năm stem cộng lại đúng bằng bản tổng", np.abs(sum(stem.values()) - tong).max() < 2e-5)
    dat("dài đúng bằng hình", len(tong) == 30 * SR)
    nen = Do.tuc_thoi(stem["moi-truong"])
    dat("nền không bị bơm to (90% thời gian dưới -33 LUFS)", np.percentile(nen, 90) < -33, f"{np.percentile(nen, 90):.1f}")
    g = nen[int(9.3 * 10):int(11.3 * 10)].mean() - nen[int(18 * 10):int(18.6 * 10)].mean()
    dat("im-lang hạ nền xuống", g < -8, f"{g:.1f} dB")
    # qua cú cắt ở giây 7 (cùng cảnh, cùng nền) mức nền không nhảy
    dat("nền chạy liền qua cú cắt cùng cảnh", abs(nen[66:69].mean() - nen[71:74].mean()) < 3, f"{abs(nen[66:69].mean() - nen[71:74].mean()):.1f} dB")
    f = ma_hoa(tam / "phim.mp4", tong)
    m = Do.do(f, -14, 1, -1)
    dat("sau khi nén AAC trong MP4 vẫn đạt, không vỡ, không rè", m["dat"], f"{m['lufs']} LUFS, {m['dinhThat']} dBTP, {m['loi']}")
    (tam / "la.json").write_text(json.dumps(phim(am=[dict(t=1, id="khong-co-ma-nay", vol=0)])), encoding="utf-8")
    r = subprocess.run([sys.executable, str(GOC / "am-thanh/tron.py"), str(tam / "la.json"), str(tam / "la.wav")], capture_output=True, text=True)
    dat("mã tiếng lạ thì thoát khác 0 và nêu tên", r.returncode == 2 and "khong-co-ma-nay" in r.stderr)
    dat("ghi được thẳng ra tên .wav", (tam / "la.wav").exists() and (tam / "la.tron.json").exists())


def thu_cu_dong():
    """Chủ kênh chê bước chân quá to: tiếng cử động phải đứng sau tiếng kể chuyện, kể cả khi phim rất lặng."""
    import tron
    may = lambda t, ma, vol: dict(t=t, id=ma, vol=vol, xa=2, vang="nha-go", pc="S1", canh="C1", tCanh=t, ts=dict(seed=int(t * 10)))
    def chay(am):
        b = BanTron(phim(am=am, canh={"C1": {}, "C2": {}}))
        b.cu_dong = b.chay().do_cu_dong()
        return b
    buoc = [may(1 + .7 * i, "buoc-go", -18.5) for i in range(8)] + [may(7.5, "vai", -31), may(8.5, "tho-ra", -24)]
    go = [dict(t=12, id="go-cua-trong", vol=0, pan=0, xa=3, vang="nha-go", ts=dict(so=2))]
    b = chay(buoc + go)
    dinh = float(Do.tuc_thoi(b.tong).max())
    cd = b.cu_dong
    dat("phim lặng: bước chân dưới -30 LUFS, thấp hơn tiếng gõ ít nhất 12 dB", cd["buoc"]["giua"] < -30 and dinh - cd["buoc"]["toNhat"] >= 12, f"bước {cd['buoc']}, to nhất phim {dinh:.1f}")
    dat("vải và hơi thở không to hơn bước chân quá 6 dB", max(cd["vai"]["toNhat"], cd["tho"]["toNhat"]) <= cd["buoc"]["toNhat"] + 6, f"vải {cd['vai']['toNhat']}, thở {cd['tho']['toNhat']}")
    dat("chỉ có tiếng đi lại thì phim vẫn nhỏ, không bị kéo lên -14", Do.lufs(chay(buoc).tong) < -28)
    bo = chay([may(1 + .55 * i, "tay-cham", -22) for i in range(10)] + [may(8 + .6 * i, "vai", -28) for i in range(4)] + go).cu_dong
    dat("bò: bàn tay chống sàn và vải cọ liên tiếp cũng dưới -32 LUFS", bo["tay"]["giua"] < -32 and bo["vai"]["giua"] < -32, bo)
    vang = BanTron(phim(am=buoc + [may(1.1 + .7 * i, "go-gian", -25) for i in range(8)], canh={"C1": {}})).chay()
    dat("chỉ có người đi trên ván cót két: không chỗ nào to quá -28 LUFS, không nâng quá 24 dB", float(Do.tuc_thoi(vang.tong).max()) < -28 and vang.so_lieu["tangChung"] <= 24, f"to nhất {float(Do.tuc_thoi(vang.tong).max()):.1f}, nâng {vang.so_lieu['tangChung']}")
    nuot = chay(buoc + go + [dict(t=10, id="nuot-khan", vol=0, muc=-31, pan=0, xa=1.3, vang="kho", ts={})])
    dat("tiếng cơ thể ghi `muc` là cố ý: không bị ghìm như tiếng tự sinh", np.abs(nuot.stem["dong-bo"]).max() > 0 and nuot.cu_dong.get("tho", {}).get("n") == 2)
    cu, tron.TRAN_MAY = tron.TRAN_MAY, 40.0   # cài lại lỗi cũ: cho tiếng cử động nâng chung với cả phim
    try:
        b = chay(buoc + go)
        dat("cài lại lỗi cũ thì phép đo này bắt được", float(Do.tuc_thoi(b.tong).max()) - b.cu_dong["buoc"]["toNhat"] < 12, b.cu_dong["buoc"])
    finally:
        tron.TRAN_MAY = cu


def thu_muc():
    """Ba cách ghi độ to: lệch so với tự nhiên, mức thật (vol ≤ -12), và `muc`."""
    def dinh(**kw):
        b = BanTron(phim(am=[dict(t=2, id="buoc-go", xa=1.5, vang="nha-go", ts=dict(seed=3), **kw)], canh={"C1": {}, "C2": {}}))
        b.dat_am()
        return 20 * np.log10(np.abs(b.stem["dong-bo"]).max() + 1e-9)
    dat("vol -6 nhỏ hơn vol 0 đúng 6 dB", abs(dinh(vol=0) - dinh(vol=-6) - 6) < .2)
    dat("vol -30 nhỏ hơn vol -20 đúng 10 dB", abs(dinh(vol=-20) - dinh(vol=-30) - 10) < .2)
    dat("muc đặt thẳng mức, thắng vol", abs(dinh(muc=-30, vol=-3) - dinh(muc=-40) - 10) < .2)
    b = BanTron(phim(canh={"C1": {"nen": [{"t0": 0, "t1": 20, "id": "u-tram", "vol": -40}]}, "C2": {}}))
    b.dat_nen()
    dat("tiếng có `dai` làm nền được", np.abs(b.nen[3 * SR:8 * SR]).max() > 1e-3 and not b.ma_la)


# ————— khẩu hình và phụ đề —————
def thu_khau():
    from dsp import bang, on
    sr = SR
    am = lambda f1, f2, d: sum(bang(np.sign(np.sin(2 * np.pi * 130 * np.arange(int(d * sr)) / sr)), f, 12) * a for f, a in ((f1, 1), (f2, .5)))
    lang = lambda d: np.zeros(int(d * sr))
    # "pa su": môi khép – a mở – s xát – u chúm
    x = np.r_[lang(.1), am(850, 1300, .25) * .4, lang(.05), on(.16, 1) * .03, am(320, 800, .3) * .4, lang(.15)]
    K, D = khau.khau_hinh(x, sr, "pa su", "en", "pa su", chi_tiet=True)
    K = np.array(K)
    tai = lambda t, c: np.interp(t, K[:, 0], K[:, c])
    dat("khẩu hình 60 mẫu mỗi giây, mọi số trong 0..1", abs(np.diff(K[:, 0]).mean() - 1 / 60) < 1e-3 and K[:, 1:].min() >= 0 and K[:, 1:].max() <= 1)
    dat("a mở to, u chúm và khép bớt", tai(.25, 1) > .5 and tai(.72, 3) > .6 and tai(.72, 1) < .35, [round(float(v), 2) for v in (tai(.25, 1), tai(.72, 3), tai(.72, 1))])
    p = next(d for d in D if d[0] == "p")
    dat("p thì môi khép hẳn", tai((p[1] + p[2]) / 2, 1) < .06)
    dat("môi khép ở m, b, p cả khi lấy 24 khung mỗi giây", all(
        min(np.interp(np.arange(int(a * 24), int(b * 24) + 2) / 24, np.array(k)[:, 0], np.array(k)[:, 1])) < .12
        for k, dd in [khau.khau_hinh(gia_giong(1.6, 3), SR, "maybe someone", "en", "mˈeɪbi sˈʌmwʌn", chi_tiet=True)] for c, a, b in dd if c in khau.MOI))
    y = np.r_[lang(.05), am(850, 1300, .25) * .4, am(250, 900, .2) * .05, lang(.15)]   # "am": m cuối lời phải ngậm tới hết tiếng
    K = np.array(khau.khau_hinh(y, sr, "am", "en", gio=[("a", .05, .3), ("m", .3, .5)]))
    dat("m cuối lời: môi ngậm tới khi hết tiếng", np.interp([.34, .42, .49], K[:, 0], K[:, 4]).min() > .95)
    s = khau.viet_srt([(1, 2.5, "Một câu."), (2.6, 9, "Câu này dài nên phải tách làm hai phần cho người xem đọc kịp, chứ để nguyên thì tràn màn hình mất.")])
    dat("phụ đề tách câu dài, không chồng nhau", s.count("-->") == 3 and "00:00:01,000 --> 00:00:02,560" in s)


def thu_giong(tam, bat_buoc):
    import giong
    may = giong.co_may()
    print("      bộ giọng đã cài:", may)
    cau = [("en1", "en", "en-nu-1", "so", "Hello? Is someone in there?", "kokoro"), ("en2", "en", "en-nam-1", "thi-tham", "Don't open the door... please.", "kokoro"),
           ("ja1", "ja", "ja-nu-1", "thuong", "誰かいますか。", "kokoro"), ("vi1", "vi", "vi-nu-1", "cham", "Ai đó? Có ai ở trong phòng không?", "vieneu")]
    (tam / "thoai.json").write_text(json.dumps([dict(id=i, ngonNgu=n, giong=g, kieu=k, chu=c) for i, n, g, k, c, _ in cau] + [
        dict(id="la", ngonNgu="fr", chu="Bonjour"), dict(id="san", ngonNgu="en", chu="Hello there", wav="loi1.wav")], ensure_ascii=False), encoding="utf-8")
    r = subprocess.run([sys.executable, str(GOC / "am-thanh/giong.py"), str(tam / "thoai.json"), str(tam / "giong.json")], capture_output=True, text=True)
    ket = json.loads((tam / "giong.json").read_text(encoding="utf-8")) if r.returncode == 0 else {}
    dat("giong.py không hỏng khi thiếu giọng, WAV có sẵn vẫn dùng", "la" not in ket and "san" in ket and "thieu-giong la" in r.stderr, r.stderr[-200:] if r.returncode else "")
    for i, n, g, k, c, bo in cau:
        if not may[bo]:
            (dat if bat_buoc else lambda ten, *_: print("bỏ qua", ten))(f"đọc {n} ({g}): chưa cài", False)
            continue
        q = ket.get(i)
        ok = q and .4 < q["dai"] < 8 and not q["kiem"]["cat"] and not q["kiem"]["lang"] and len(q["khau"]) > 10 and q["kiem"].get("dungChu", True)
        dat(f"đọc thật {n} ({g}, {k})", bool(ok), q and f"{q['dai']} giây, nghe lại: {q['kiem'].get('ngheLai', 'chưa cài bộ nghe lại')}")


def main(a):
    t = time.time()
    with tempfile.TemporaryDirectory() as d:
        tam = pathlib.Path(d)
        for ham_thu in (thu_ma, thu_vong, lambda: thu_bat_loi(tam), thu_vat_can, thu_cu_dong, thu_muc, thu_khau, lambda: thu_tron(tam), lambda: thu_giong(tam, "--kem-giong" in a)):
            try:
                ham_thu()
            except Exception as e:   # một phần hỏng không che các phần sau
                traceback.print_exc()
                dat(f"không lỗi chạy: {e!r}", False)
    print(f"{'TRƯỢT ' + str(len(HONG)) if HONG else 'ĐẠT HẾT'} trong {time.time() - t:.0f} giây. Chất tiếng: CHƯA NGHE.")
    return 1 if HONG else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
