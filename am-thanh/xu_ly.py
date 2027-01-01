"""Xử lý riêng từng tiếng theo trường `xl`, dùng cho kỹ thuật âm thanh. Giờ trong mọi đường là giây kể từ đầu tiếng đó.

loc    [[τ, Hz], …]   chặn phần cao hơn (dốc 24 dB mỗi quãng tám), tần số đổi được theo thời gian
cao    [[τ, Hz], …]   chặn phần thấp hơn
muc    [[τ, dB], …]   tăng giảm theo thời gian
mono   [[τ, 0..1], …] thu hẹp bề ngang; 1 là chụm hẳn vào `pan`
duong  [[τ, góc, mét], …]  đi quanh đầu người nghe: 0 trước mặt, -90 bên trái, ±180 sau gáy, +90 bên phải
nguoc  giây           lấy đuôi vang của tiếng, chạy ngược, dài đúng chừng đó
cat    giây           dừng hẳn ở đó, tắt trong 25 ms
trong  1              tiếng trong đầu nhân vật: không chịu mục `bus` của cảnh
"""
import numpy as np

from dsp import SR, mau
from vat_can import suy_hao

KHOI = 1024
TAI = .00066          # giây, chênh lệch lớn nhất giữa hai tai


def duong(K, t, log=False):
    K = np.array([k[:2] for k in K], float)
    v = np.log(np.maximum(K[:, 1], 1)) if log else K[:, 1]
    y = np.interp(t, K[:, 0], v)
    return np.exp(y) if log else y


def theo_tan(x, ham):
    """Nhân phổ từng khung 21 ms với ham(giờ giữa khung, tần số). Không lệch pha, không tiếng lách cách."""
    x = np.asarray(x, float)
    mot = x.ndim == 1
    X = x[:, None] if mot else x
    h = KHOI // 2
    w = np.sqrt(np.hanning(KHOI + 1)[:-1])
    n = len(X)
    P = np.pad(X, ((KHOI, KHOI), (0, 0)))
    y = np.zeros_like(P)
    f = np.fft.rfftfreq(KHOI, 1 / SR)
    for i in range(0, len(P) - KHOI + 1, h):
        t = (i + h - KHOI) / SR
        y[i:i + KHOI] += np.fft.irfft(np.fft.rfft(P[i:i + KHOI] * w[:, None], axis=0) * ham(t, f)[:, None], KHOI, axis=0) * w[:, None]
    y = y[KHOI:KHOI + n]
    return y[:, 0] if mot else y


def he_so(f, thap=None, cao=None):
    g = np.ones_like(f)
    if thap:
        g = g / np.sqrt(1 + (f / thap) ** 8)
    if cao:
        g = g / np.sqrt(1 + (cao / np.maximum(f, 1)) ** 8)
    return g


def loc_theo(x, loc=None, cao=None):
    if not loc and not cao:
        return x
    return theo_tan(x, lambda t, f: he_so(f, duong(loc, t, True) if loc else None, duong(cao, t, True) if cao else None))


def quanh_dau(x, D):
    """Đi vòng quanh đầu: chênh mức, chênh giờ hai tai, và tối đi khi ở sau gáy."""
    x = x if x.ndim == 1 else x.mean(1)
    n = len(x)
    t = np.arange(n) / SR
    K = np.array(D, float)
    goc = np.radians(np.interp(t, K[:, 0], K[:, 1]))
    xa = np.interp(t, K[:, 0], K[:, 2])
    G = np.interp
    sau = lambda s: (1 - np.cos(np.radians(G(s, K[:, 0], K[:, 1])))) / 2   # 0 trước mặt, 1 sau gáy
    x = theo_tan(x, lambda s, f: 10 ** (-(5.5 * sau(s) * np.clip(np.log2(np.maximum(f, 1) / 2500), 0, 1)) / 20))
    ngang = np.sin(goc)
    tre = ngang * TAI / 2
    L = np.interp(t - tre, t, x) * np.sqrt((1 - .85 * ngang) / 2)   # lệch phải (ngang > 0) thì tai trái nghe muộn và nhỏ hơn
    R = np.interp(t + tre, t, x) * np.sqrt((1 + .85 * ngang) / 2)
    # bỏ phần suy hao mà BanTron.dat sẽ cộng theo `xa` mặc định 1,5 m, rồi tính theo cự ly thật từng lúc
    g = np.array([suy_hao(v) for v in np.interp(np.linspace(0, n / SR, 64), K[:, 0], K[:, 2])]) / suy_hao(1.5)
    return np.stack([L, R], 1) * 2 ** .5 * np.interp(t, np.linspace(0, n / SR, 64), g)[:, None]


def dao_duoi(x, dai, vang_ham):
    """Đuôi vang chạy ngược: lên đều theo dB rồi dừng đột ngột ở cuối."""
    x = x if x.ndim == 2 else np.stack([x, x], 1)
    n = mau(dai)
    d = vang_ham(x)
    i = int(np.abs(d).max(1).argmax())
    d = d[i:i + n]
    d = np.pad(d, ((0, n - len(d)), (0, 0)))
    # san phẳng đường bao thật rồi đặt lại độ dốc 40 dB, để tiếng nào cũng lên đều
    h = mau(.05)
    e = np.sqrt(np.convolve((d ** 2).mean(1), np.ones(h) / h, "same") + 1e-14)
    doc = 10 ** (-40 * np.arange(n) / n / 20)
    y = (d / np.maximum(e, e.max() * 1e-4)[:, None] * doc[:, None])[::-1].copy()
    y *= np.sqrt((x ** 2).mean()) / max(1e-9, np.sqrt((y ** 2).mean()))
    y[:mau(.02)] *= np.linspace(0, 1, mau(.02))[:, None]
    y[-mau(.006):] *= np.linspace(1, 0, mau(.006))[:, None]
    return y


def ap(x, xl, vang_ham=None, pan=0.0):
    """Áp `xl` lên một tiếng. Trả (tiếng, đã tự đặt hướng chưa)."""
    if not xl:
        return x, False
    if xl.get("nguoc"):
        x = dao_duoi(x, float(xl["nguoc"]), vang_ham)
    if xl.get("cat"):
        x = x[:mau(float(xl["cat"]))].copy()
        d = min(len(x), mau(.025))
        x[-d:] = (x[-d:].T * np.linspace(1, 0, d)).T
    x = loc_theo(x, xl.get("loc"), xl.get("cao"))
    t = np.arange(len(x)) / SR
    if xl.get("muc"):
        x = (x.T * 10 ** (duong(xl["muc"], t) / 20)).T
    if xl.get("mono") and x.ndim == 2:
        m = duong(xl["mono"], t)[:, None]
        giua = x.mean(1)
        p = float(np.clip(pan, -1, 1))
        x = x * (1 - m) + np.stack([giua * np.sqrt(1 - p), giua * np.sqrt(1 + p)], 1) * m
    if xl.get("duong"):
        return quanh_dau(x, xl["duong"]), True
    return x, False


def ap_bus(x, B):
    """Hạ cả một bản trộn trong các đoạn B = [(t0, t1, giam dB, loc Hz, vao, ra)], giờ phim."""
    for t0, t1, giam, loc, vao, ra in B:
        i, j = max(0, mau(t0) - KHOI), min(len(x), mau(t1) + KHOI)
        if j <= i:
            continue
        k = lambda t: np.clip(np.minimum((t + i / SR - t0) / max(.01, vao), (t1 - t - i / SR) / max(.01, ra)), 0, 1)
        d = x[i:j].astype(float)
        if loc:
            d = theo_tan(d, lambda t, f: he_so(f, float(np.exp(np.log(20000) + (np.log(loc) - np.log(20000)) * k(t)))) if k(t) > 0 else np.ones_like(f))
        t = np.arange(j - i) / SR
        x[i:j] = (d * 10 ** (-giam * k(t) / 20)[:, None]).astype(x.dtype)
    return x
