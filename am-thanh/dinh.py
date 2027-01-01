"""Giữ đỉnh và đo méo.

Chỗ nào cần giữ đỉnh dưới trần đều gọi ham(). Không dùng tanh, không cắt ngọn trên giọng, nhạc hay
bản trộn: bẻ cong sóng sinh âm giả ở 2–8 kHz, tai nghe thành tiếng rè.

Chuyển thể từ modules/wuxia/am-thanh/dinh.py của thuexemayhanoi/hoathinh (cùng chủ).
"""
import numpy as np
from scipy.ndimage import minimum_filter1d
from scipy.signal import butter, decimate, hilbert, oaconvolve, resample_poly, sosfiltfilt, stft

SR = 48000


def dinh_that(x):
    """Đỉnh thật từng mẫu của một kênh, nội suy 4 lần, tính theo khối 30 giây cho đỡ tốn RAM."""
    n = len(x)
    khoi = 30 * SR
    ra = np.zeros(n, np.float32)
    for i in range(0, n, khoi):
        a, b = max(0, i - 64), min(n, i + khoi + 64)
        u = np.abs(resample_poly(x[a:b], 4, 1)).reshape(-1, 4).max(1)
        m = min(khoi, n - i)
        ra[i:i + m] = u[i - a:i - a + m]
    return ra


def bien_dinh(x):
    """Đỉnh thật từng mẫu, lấy kênh to hơn. Nhân x với g thì đường này cũng nhân g, nên chỉ cần tính một lần."""
    y = x if x.ndim == 2 else x[:, None]
    return np.max([dinh_that(y[:, c]) for c in range(y.shape[1])], axis=0)


def he_so_tu_dinh(d, tran=0.9, cua=0.06):
    """Từ đường đỉnh ra đường âm lượng cần nhân để không vượt trần."""
    if d.max() <= tran:
        return np.ones(len(d), np.float32)
    d = np.asarray(d, np.float32)
    d = np.maximum(d, np.r_[d[1:], 0])
    w = int(cua * SR) | 1
    k = np.hanning(w + 2)[1:-1]
    k /= k.sum()
    g = minimum_filter1d(np.minimum(1, tran / np.maximum(d, 1e-9)), w, mode="nearest")
    return oaconvolve(np.pad(g, w // 2, mode="edge"), k.astype(np.float32), "valid").astype(np.float32)


def he_so_ham(x, tran=0.9, cua=0.06):
    return he_so_tu_dinh(bien_dinh(x), tran, cua)


def ham(x, tran=0.9, cua=0.06):
    """Hạ âm lượng êm quanh chỗ vượt trần rồi trả lại; hình sóng giữ nguyên, không trễ.

    cua: bề rộng cửa sổ, dài hơn một chu kỳ giọng trầm nên không rung theo giọng.
    """
    g = he_so_ham(x, tran, cua)
    return x * (g if x.ndim == 1 else g[:, None])


def meo(x, y, to=0.25):
    """y là x sau một khâu giữ đỉnh. Trả mức méo (dB so với tiếng) ở dải nặng nhất trong 2–8 kHz.

    Thay đổi âm lượng chậm không tính là méo. Dưới -30 là sạch, trên -20 là nghe rè.
    """
    h = SR // 100
    m = min(len(x), len(y)) // h
    a, b = x[:m * h].reshape(m, h), y[:m * h].reshape(m, h)
    g = (a * b).sum(1) / ((a * a).sum(1) + 1e-9)
    e = y[:m * h] - x[:m * h] * np.interp(np.arange(m * h), np.arange(m) * h + h / 2, g)
    f, _, E = stft(e, SR, nperseg=2048)
    _, _, Y = stft(y[:m * h], SR, nperseg=2048)
    E, Y = np.abs(E) ** 2, np.abs(Y) ** 2
    k = Y.sum(0)
    k = k >= np.quantile(k, 1 - to)

    def ti(p, q):
        d = (f >= p) & (f < q)
        return 10 * np.log10((E[d][:, k].sum() + 1e-12) / (Y[d][:, k].sum() + 1e-9))

    return float(max(ti(2000, 4000), ti(4000, 8000)))


_DAI = [100, 200, 300, 400, 510, 630, 770, 920, 1080, 1270, 1480, 1720, 2000, 2320, 2700, 3150, 3700, 4400,
        5300, 6400, 7700, 9500]


def _dai_rung(x):
    """Với từng dải tần: trả (trọng số tai người, bình phương độ rung, bình phương độ to) ở 2 kHz."""
    def b(duoi, tren, f, kieu):
        return butter(2, [duoi, tren] if tren else duoi, kieu, fs=f, output="sos")

    x = x[:len(x) // 24 * 24]
    for a, c in zip(_DAI, _DAI[1:]):
        e = np.abs(hilbert(sosfiltfilt(b(a, c, SR, "band"), x)))
        e = decimate(decimate(e, 6, ftype="fir"), 4, ftype="fir")
        f = (a * c) ** 0.5
        mau = (f * f + 20.6 ** 2) * ((f * f + 107.7 ** 2) * (f * f + 737.9 ** 2)) ** 0.5 * (f * f + 12194 ** 2)
        w = (12194 ** 2 * f ** 4 / mau) ** 2
        yield w, sosfiltfilt(b(20, 160, 2000, "band"), e) ** 2, sosfiltfilt(b(12, None, 2000, "low"), e) ** 2


def chenh_rung(x):
    """Độ to trừ phần rung 20–160 Hz (dB, có trọng số tai người). Rung cỡ này nghe là rè rè.

    Mốc tham khảo: sáo 27, đàn tranh 16, tạp âm 10, răng cưa 55 Hz 1. Tiếng kéo dài nên từ 12 trở lên.
    """
    rung = tong = 1e-12
    for w, r, t in _dai_rung(x):
        rung += w * np.mean(r)
        tong += w * np.mean(t)
    return float(10 * np.log10(tong / rung))


def chenh_rung_theo_giay(x, cua=1.0, buoc=0.5):
    """Như chenh_rung nhưng trả một số cho mỗi cửa sổ `cua` giây, bước `buoc` giây."""
    w, h = int(cua * 2000), int(buoc * 2000)
    so = max(1, int((len(x) / SR - cua) / buoc + 1e-6) + 1)
    khoi = 20 * SR
    rung, tong = np.full(so, 1e-12), np.full(so, 1e-12)
    for dau in range(0, max(1, len(x) - SR // 2), khoi):   # từng khối 20 giây, chờm 1 giây, để đỡ tốn RAM
        doan = x[dau:dau + khoi + int(cua * SR)]
        if len(doan) < SR // 2:
            break
        for g, r, t in _dai_rung(doan):
            cr, ct = np.cumsum(np.r_[0, r]), np.cumsum(np.r_[0, t])
            for i in range(int(round(dau / SR / buoc)), so):
                a = i * h - int(dau / SR * 2000)
                if a >= khoi / SR * 2000 or a + w > len(r) + 48:
                    break
                e = min(a + w, len(r))
                rung[i] += g * (cr[e] - cr[a]) / w
                tong[i] += g * (ct[e] - ct[a]) / w
    return 10 * np.log10(tong / rung)
