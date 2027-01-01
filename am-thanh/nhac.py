#!/usr/bin/env python3
"""Nhạc gốc cho phim kinh dị, tổng hợp bằng toán, không giai điệu vay mượn.

    soan(ma, dai, seed, ts) → stereo 48 kHz dài đúng `dai` giây (trừ mã im-lang, bộ trộn tự xử lý)
    python3 am-thanh/nhac.py <mã> ra.wav [giây] [seed]

Nguyên tắc: một ý mỗi đoạn, thưa, có khoảng trống. Không dùng răng cưa dưới 200 Hz vì các dây rung vào nhau
thành tiếng rè (xem dinh.chenh_rung).
"""
import pathlib
import sys

import numpy as np
from scipy.signal import lfilter

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from dsp import SR, bang, cham, cong_huong, dat, gio, hat, loc, loc_k, mau, on, rng, troi, vao_ra
from phong import vang

KHO = {}


def nhac(ma, ten, loai, muc, mo, ts=None):
    """muc: độ to RMS (dB, lọc K) của cả đoạn khi vol = 0. Lời nói nằm quanh -20 theo thước này."""
    def bo(ham):
        KHO[ma] = dict(id=ma, ten=ten, nhom="nhac", loai=loai, muc=muc, mo=mo, ts=dict(ts or {}), moc=0.0, kieu="nhac",
                       ham=ham, phu=())
        return ham
    return bo


def hz(nua_cung):
    """Nửa cung so với La 440."""
    return 440 * 2 ** (nua_cung / 12)


def pan_(x, p):
    return np.stack([x * np.sqrt((1 - p) / 2), x * np.sqrt((1 + p) / 2)], 1)


def soan(ma, dai, seed=1, ts=None):
    if ma not in KHO:
        raise KeyError(f"không có mã nhạc '{ma}'")
    k = KHO[ma]
    dai = max(.5, float(dai))
    d = {**k["ts"], **(ts or {})}
    x = k["ham"](dai, hat(ma, d.pop("seed", seed)), d)
    n = mau(dai)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    x = np.r_[x, np.zeros((max(0, n - len(x)), 2))][:n]
    if ma == "im-lang":
        return x
    x = loc(np.nan_to_num(x), cao=24)
    x = x * vao_ra(n, .012 if ma in DAP else min(1.5, dai * .2), .03 if ma == "riser" else min(1.8, dai * .25))[:, None]
    # mức lấy trên nửa to hơn của đoạn, nhạc thưa không bị bơm lên vì có nhiều chỗ trống
    p = (loc_k(x) ** 2).sum(1)
    o = p[:len(p) // 4800 * 4800].reshape(-1, 4800).mean(1)
    to = np.sort(o)[len(o) // 2:].mean()
    x = x * 10 ** (k["muc"] / 20) / np.sqrt(to + 1e-15)
    return x * min(1, .7 / (np.abs(x).max() + 1e-12))


DAP = {"cu-roi", "col-legno", "piano-lac", "koto"}   # vào thẳng, không mờ dần


# ————————————————————————————— NHẠC CỤ —————————————————————————————
def day(f, d, seed, sang=.5, tat=.996, go=.13, uon=None):
    """Dây gảy Karplus–Strong, trễ phân số. uon: hàm thời gian → nửa cung."""
    n = mau(d)
    N = SR / f
    M = int(N)
    kich = lfilter([sang, 1 - sang], [1], rng(seed).uniform(-1, 1, M + 2))
    p = max(1, int(M * go))
    kich[p:] -= kich[:-p] * .9
    x = np.zeros(n)
    x[:len(kich)] = kich[:n]
    le = N - M
    a = (1 - le) / (1 + le)
    mau_so = np.zeros(M + 2)
    mau_so[0] = 1
    mau_so[M] -= tat * .5
    mau_so[M + 1] -= tat * .5
    y = lfilter([a, 1], [1, a], lfilter([1], mau_so, x))
    if uon is not None:
        t = np.arange(n) / SR
        y = np.interp(np.cumsum(2 ** (uon(t) / 12)), np.arange(n), y, right=0)
    return y * np.minimum(1, (n - np.arange(n)) / (.05 * SR))


def phim_dan(f, d, seed, luc=.5, lac=0.0):
    """Piano cũ: bội âm không điều hòa, ba dây lệch nhau, tắt hai giai đoạn. lac: lệch giọng tính bằng cent."""
    t = gio(d)
    r = rng(seed)
    y = np.zeros(len(t))
    B = 4e-4 * (f / 220) ** 1.2
    for s in range(3):
        fs = f * 2 ** ((lac + r.normal(0, 3.5)) / 1200)
        for k in range(1, 13):
            fk = fs * k * np.sqrt(1 + B * k * k)
            if fk > 9000:
                break
            bien = np.exp(-k * (.62 - .32 * luc)) * (1 if k % 7 else .3)
            g = .9 + .32 * k + f / 700
            y += bien * np.sin(2 * np.pi * fk * t + r.uniform(0, 6.28)) * (.72 * np.exp(-t * g * 2.1) + .28 * np.exp(-t * g * .42))
    bua = cong_huong(cham(len(t), 1.8), [(160, .06, 1), (430, .04, .8), (1100, .02, .4)])
    return (y / 3 + .06 * bua) * np.minimum(1, t * 500) * luc


def phim_loi(n, seed, f, lech=(0, 3, -4)):
    """Một nốt nền sạch: vài sin lệch rất ít, nhịp đập chậm hơn 1 Hz."""
    r = rng(seed)
    t = np.arange(n) / SR
    return sum(a * np.sin(2 * np.pi * f * 2 ** (c / 1200) * t + r.uniform(0, 6.28)) for c, a in zip(lech, (1, .3, .25)))


def sao_truc(f, d, seed, luc=.6, vao_tu=-1.4, rung=.35):
    """Ống trúc kiểu shakuhachi: hơi nhiều, vào nốt từ dưới trượt lên, rung sâu dần."""
    n = mau(d)
    t = np.arange(n) / SR
    u = t / d
    cao = vao_tu * np.exp(-t * 7) + rung * np.sin(2 * np.pi * np.cumsum(3.6 + 1.3 * u) / SR) * np.clip((t - .7) * .9, 0, 1) - .5 * np.clip((u - .86) / .14, 0, 1) ** 2
    pha = 2 * np.pi * np.cumsum(f * 2 ** (cao / 12)) / SR
    bao_ = np.minimum(1, t / .11) ** 1.5 * np.clip((1 - u) / .22, 0, 1) ** 1.2 * (.75 + .25 * troi(n, 1.5, seed))
    am = np.sin(pha) + .28 * np.sin(2 * pha + .3) + .14 * np.sin(3 * pha + 1) + .04 * np.sin(4 * pha)
    hoi = bang(on(d, seed), f * 1.02, 5) * 1.5 + bang(on(d, seed + 1), min(5200, f * 3.1), 1.3) * .5
    bat = np.exp(-t * 11)   # hơi phụt lúc mở nốt (muraiki)
    return (am * (.9 - .35 * bat) + hoi * (.13 + .8 * bat)) * bao_ * luc


# ————————————————————————————— CÁC BÀI —————————————————————————————
@nhac("im-lang", "Im lặng có chủ ý", "im-lang", -99,
      "Không phát nhạc; trong khoảng này bộ trộn tắt nhạc khác và hạ nền, mặc định 15 dB. Dài quá 1 giây vẫn giữ chút nền để không thành lỗi kỹ thuật",
      ts=dict(ha=15))
def im_lang(dai, seed, ts):
    return np.zeros((mau(dai), 2))


@nhac("day-tram", "Nền trầm kéo dài", "nen", -37, "Một nốt trầm và quãng năm lệch, trôi rất chậm, đủ tiếng giữa để loa nhỏ nghe được", ts=dict(goc=-31))
def day_tram(dai, seed, ts):
    n = mau(dai)
    f = hz(ts["goc"])
    ra = np.zeros((n, 2))
    for i, (k, a, p) in enumerate(((1, .9, 0), (2, .62, -.25), (2.997, .30, .35), (4, .26, .15), (6.02, .10, -.5), (8.05, .05, .6))):
        x = phim_loi(n, seed + i, f * k) * troi(n, .12 + .03 * i, seed + 40 + i, .25, 1)
        ra += pan_(x * a, p)
    hoi = bang(on(dai, seed + 77), f * 8, 9) * troi(n, .2, seed + 78, 0, 1) ** 2
    return ra + pan_(hoi * .5, .2)


@nhac("day-rit", "Dây cao kéo căng", "cang-thang", -38, "Chùm nốt cao sát nhau, vĩ kéo gần ngựa đàn, siết dần về cuối", ts=dict(goc=10, siet=1.0))
def day_rit(dai, seed, ts):
    n = mau(dai)
    u = np.linspace(0, 1, n)
    r = rng(seed)
    ra = np.zeros((n, 2))
    for i, c in enumerate((0, 1.02, 2.1, 5.9)):
        cao = ts["goc"] + c + ts["siet"] * u ** 2 * (.9 + .25 * i) + .05 * np.sin(2 * np.pi * (5.1 + .4 * i) * u * dai + i)
        pha = 2 * np.pi * np.cumsum(hz(0) * 2 ** (cao / 12)) / SR
        x = np.sin(pha) + .4 * np.sin(2 * pha + 1) + .17 * np.sin(3 * pha + 2)
        x += .35 * bang(on(dai, seed + 9 + i), hz(ts["goc"] + c) * 2, 7)   # tiếng lông vĩ
        ra += pan_(x * troi(n, 1.1, seed + 20 + i, .55, 1) * np.clip((u - .1 * i) * 6, 0, 1), r.uniform(-.7, .7))
    return ra * (.35 + .65 * u[:, None])


@nhac("col-legno", "Gõ thân vĩ lên dây", "cang-thang", -34, "Cán vĩ gõ dây trầm, thưa và lệch nhịp, có cộng hưởng thùng đàn", ts=dict(goc=-26, mat_do=1.0))
def col_legno(dai, seed, ts):
    n = mau(dai)
    r = rng(seed)
    ra = np.zeros((n, 2))
    t, i = .02, 0
    while t < dai - .15:
        for v in range(int(r.integers(1, 4))):
            f = hz(ts["goc"] + r.choice([0, 1, 6, 7, 13]))
            b = day(f, .7, seed + i * 9 + v, .32, .975, .06)
            b = b / (np.abs(b).max() + 1e-9) * .5
            m = len(b)
            go = cong_huong(cham(m, .6), [(f * 2, .05, .4), (620, .04, .9), (1180, .03, .8), (2300, .02, .6)])
            dat(ra, pan_(loc(b + .9 * go, 5200), r.uniform(-.6, .6)), t + r.uniform(0, .035), r.uniform(.35, 1))
        t += r.choice([.5, .75, 1, 1.5, 2.25]) / ts["mat_do"] * r.uniform(.92, 1.08)
        i += 1
    return ra + .5 * vang(ra, "phong-trong")[:n]


@nhac("piano-lac", "Piano lạc giọng", "giai-dieu", -33, "Vài nốt thưa trên cây đàn lâu không lên dây; quãng hai thứ và ba cung treo lại", ts=dict(goc=-9, cach=2.4))
def piano_lac(dai, seed, ts):
    n = mau(dai)
    r = rng(seed)
    ra = np.zeros((n, 2))
    lech = {k: r.normal(0, 17) for k in range(24)}   # mỗi phím lạc một kiểu, gõ lại vẫn lạc đúng thế
    bac = [0, 3, 1, 8, 6, 13, 12, 7]
    t, i = .02, int(r.integers(0, 8))
    while t < dai - .6:
        k = bac[i % 8]
        b = phim_dan(hz(ts["goc"] + k), min(5.5, dai - t + .3), seed + i, r.uniform(.3, .62), lech[k])
        dat(ra, pan_(b, r.uniform(-.25, .25)), t)
        if r.random() < .25:
            dat(ra, pan_(phim_dan(hz(ts["goc"] + k - 11), min(5.5, dai - t + .3), seed + i + 50, .25, lech[k + 9]), -.3), t + .05)
        t += ts["cach"] * r.choice([.5, 1, 1, 1.5, 2]) * r.uniform(.94, 1.1)
        i += int(r.choice([1, 1, 2, 5]))
    ra = loc(ra, 4200)
    return ra + .9 * vang(ra, "phong-trong")[:n]


MIYAKO = [0, 1, 5, 7, 8, 12, 13]   # thang miyako-bushi: nửa cung sát âm chủ tạo màu u tối


@nhac("shakuhachi", "Sáo trúc đơn độc", "giai-dieu", -33, "Vài hơi sáo dài trên thang miyako-bushi, giữa các hơi là khoảng trống (ma)", ts=dict(goc=-7, cach=1.6))
def shakuhachi(dai, seed, ts):
    n = mau(dai)
    r = rng(seed)
    ra = np.zeros(n)
    t, i = .15, 3
    while t < dai - .8:
        d = min(r.uniform(1.9, 3.8), dai - t)
        dat(ra, sao_truc(hz(ts["goc"] + MIYAKO[i]), d, seed + int(t * 100), r.uniform(.45, .8), r.choice([-1.6, -.9, .8])), t)
        t += d + ts["cach"] * r.uniform(.6, 1.5)
        i = int(np.clip(i + r.choice([-2, -1, -1, 1, 2]), 0, 6))
    ra = pan_(ra, .12)
    return ra + 1.2 * vang(ra, "phong-trong")[:n]


@nhac("koto", "Đàn koto thưa", "giai-dieu", -33, "Dây gảy trên thang miyako-bushi, có nhấn dây sau khi gảy", ts=dict(goc=-14, cach=1.5))
def koto(dai, seed, ts):
    n = mau(dai)
    r = rng(seed)
    ra = np.zeros((n, 2))
    t, i = .02, int(r.integers(0, 5))
    while t < dai - .3:
        nhan = r.choice([0, 0, 1.0, .9])
        b = day(hz(ts["goc"] + MIYAKO[i] + (12 if r.random() < .35 else 0)), 2.6, seed + int(t * 100), .6, .9966, .1,
                (lambda s, c=nhan: c * np.clip((s - .22) * 6, 0, 1) * np.exp(-np.maximum(0, s - .5) * 2.2)))
        b = loc(b + .3 * bang(b, 2200, 2), 7000, 100)
        dat(ra, pan_(b / (np.abs(b).max() + 1e-9), (i - 3) * .12), t, r.uniform(.45, .9))
        t += ts["cach"] * r.choice([.33, .5, 1, 1, 2]) * r.uniform(.95, 1.08)
        i = int(np.clip(i + r.choice([-2, -1, 1, 1, 2]), 0, 6))
    return ra + .6 * vang(ra, "phong-trong")[:n]


@nhac("sho", "Khèn shō", "nen", -38, "Chùm âm cao đứng yên như ánh sáng lạnh, phồng xẹp theo hơi", ts=dict(goc=0))
def sho(dai, seed, ts):
    n = mau(dai)
    ra = np.zeros((n, 2))
    t = np.arange(n) / SR
    tho = .55 + .45 * np.sin(2 * np.pi * t / 7.5 - 1.3)
    for i, c in enumerate((0, 2, 7, 9, 14, 16)):
        f = hz(ts["goc"] + c)
        x = sum(a * np.sin(2 * np.pi * f * k * t + k * i) for k, a in ((1, 1), (2, .5), (3, .42), (4, .16), (5, .15)) if f * k < 7000)
        ra += pan_(x * np.clip(tho * 1.3 - .06 * i, 0, 1) * (1 / (1 + .35 * i)), (-1) ** i * .12 * i)
    return ra + .5 * vang(ra, "phong-trong")[:n]


@nhac("riser", "Dâng lên rồi cắt", "chuyen", -31, "Căng dần tới hết đoạn rồi cắt cụt; đặt t1 đúng khung lộ diện", ts=dict(goc=-24))
def riser(dai, seed, ts):
    n = mau(dai)
    u = np.linspace(0, 1, n)
    ra = np.zeros((n, 2))
    for i, c in enumerate((0, 7.05, 12.1, 18, 24.2)):
        pha = 2 * np.pi * np.cumsum(hz(ts["goc"] + c) * 2 ** (u ** 2 * (5 + i * .35) / 12)) / SR
        x = (np.sin(pha) + .4 * np.sin(2 * pha + 1) + .15 * np.sin(3 * pha)) * np.clip(u * 3 - i * .45, 0, 1)
        ra += pan_(x, (-1) ** i * .15 * i)
    nhip = .5 + .5 * np.sin(2 * np.pi * np.cumsum(2 + 9 * u ** 2) / SR)   # run nhanh dần
    gio_ = sum(bang(on(dai, seed + i), f, 1.5) * np.exp(-((u - c) / .3) ** 2) for i, (f, c) in enumerate(((500, .4), (1100, .7), (2400, 1))))
    return (ra * (.6 + .4 * nhip)[:, None] + pan_(gio_, 0) * .9) * (.03 + .97 * u[:, None] ** 2.2)


@nhac("cu-roi", "Cú rơi", "chuyen", -24, "Nện trầm có thân, rồi cao độ trượt xuống và tan; đặt t0 đúng khung lộ diện", ts=dict(goc=-31))
def cu_roi(dai, seed, ts):
    n = mau(dai)
    t = np.arange(n) / SR
    f = hz(ts["goc"])
    pha = 2 * np.pi * np.cumsum(f * (.72 + 1.5 * np.exp(-t * 9) + .28 * np.exp(-t * .8))) / SR
    than = (np.sin(pha) + .4 * np.sin(2 * pha) + .2 * np.sin(3 * pha) + .1 * np.sin(5 * pha)) * np.exp(-t * 1.25)
    chum = sum(phim_dan(hz(ts["goc"] + c), min(6, dai), seed + i, .8, 20 * (i - 1))[:n] for i, c in enumerate((0, 1, 13)) if True)
    chum = np.r_[chum, np.zeros(max(0, n - len(chum)))]
    ra = pan_(than, 0) + pan_(chum, -.1) * .55 + pan_(loc(on(dai, seed), 900, 80) * np.exp(-t * 7), 0) * .5
    return ra + .7 * vang(ra, "phong-trong")[:n]


@nhac("hop-nhac", "Hộp nhạc cũ", "giai-dieu", -35, "Lược thép nhỏ, lò xo yếu dần nên chậm lại", ts=dict(goc=10, cach=.42))
def hop_nhac(dai, seed, ts):
    n = mau(dai)
    r = rng(seed)
    ra = np.zeros(n)
    bac = [0, 7, 3, 8, 7, 3, 2, -5, 0, 3, 7, 12, 11, 8, 7, 2]
    t, i = .03, 0
    while t < dai - .2:
        f = hz(ts["goc"] + bac[i % 16]) * 2 ** (r.normal(0, 9) / 1200)
        if r.random() > .14:   # lược gãy vài răng
            dat(ra, cong_huong(cham(mau(1.8), .22), [(f, 1.5, 1), (f * 5.9, .25, .22), (f * 2.01, .5, .12)]), t, r.uniform(.5, 1))
        t += ts["cach"] * (1 + 1.3 * (t / dai) ** 2) * r.uniform(.96, 1.05)
        i += 1
    ra = pan_(ra, .1)
    return ra + .6 * vang(ra, "phong-khach")[:n]


@nhac("hoi-tinh", "Hồi tĩnh", "nen", -38, "Hợp âm thấp, mềm, sau cao trào; không an ủi hẳn", ts=dict(goc=-21))
def hoi_tinh(dai, seed, ts):
    n = mau(dai)
    ra = np.zeros((n, 2))
    for i, (c, a) in enumerate(((0, 1), (7, .7), (12, .5), (15, .4), (22, .22))):
        ra += pan_(phim_loi(n, seed + i, hz(ts["goc"] + c)) * a * troi(n, .18, seed + 30 + i, .35, 1), (-1) ** i * .14 * i)
    return ra


def main(a):
    if not a:
        for k in KHO.values():
            print(f"{k['id']:12} {k['loai']:10} {k['ten']}")
        return
    import soundfile as sf
    sf.write(a[1], soan(a[0], float(a[2]) if len(a) > 2 else 12, int(a[3]) if len(a) > 3 else 1), SR, subtype="PCM_24")


if __name__ == "__main__":
    main(sys.argv[1:])
