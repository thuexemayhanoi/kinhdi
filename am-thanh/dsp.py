"""Đồ nghề tổng hợp tiếng dùng chung: lọc, cộng hưởng, xung ma sát, vòng lặp liền mạch.

Mọi thứ tính bằng numpy/scipy ở 48 kHz và tất định theo seed.
"""
import zlib

import numpy as np
from scipy.signal import butter, lfilter, oaconvolve, sosfilt, sosfiltfilt

SR = 48000


def rng(seed):
    return np.random.default_rng(int(seed) & 0xFFFFFFFF)


def hat(*phan):
    """Hạt giống ổn định giữa các máy. hash() của Python đổi theo từng lần chạy nên không dùng được."""
    return zlib.crc32("|".join(map(str, phan)).encode()) & 0x7FFFFFFF


def mau(dai):
    """Số mẫu của `dai` giây. Mọi chỗ đổi giây ra mẫu đều đi qua đây để độ dài luôn khớp nhau."""
    return max(1, int(round(dai * SR)))


def gio(dai):
    """Trục thời gian `dai` giây."""
    return np.arange(mau(dai)) / SR


def on(dai, seed):
    """Nhiễu trắng."""
    return rng(seed).normal(size=mau(dai))


def loc(x, thap=None, cao=None, bac=2, hai_chieu=False):
    """Lọc giữ dưới `thap` Hz và trên `cao` Hz."""
    chay = sosfiltfilt if hai_chieu else sosfilt
    if thap and thap < SR * 0.45:
        x = chay(butter(bac, thap, "low", fs=SR, output="sos"), x, axis=0)
    if cao:
        x = chay(butter(bac, cao, "high", fs=SR, output="sos"), x, axis=0)
    return x


def bang(x, f, q=3.0):
    """Lọc dải quanh tần số f."""
    nua = f / q / 2
    duoi, tren = max(20.0, f - nua), min(SR * 0.45, f + nua)
    return sosfilt(butter(2, [duoi, tren], "band", fs=SR, output="sos"), x, axis=0)


def cong_huong(kich, che_do):
    """Cho lực kích đi qua dãy cộng hưởng của vật thể.

    che_do: [(tần số Hz, thời gian tắt 60 dB tính bằng giây, biên độ)].
    Mỗi chế độ là một bộ lọc hai cực, nên tiếng ra phụ thuộc cả vật lẫn cách đánh:
    chạm mềm thì các chế độ cao tự yếu đi, đúng như vật thật.
    """
    ra = np.zeros(len(kich))
    for f, tat, bien in che_do:
        if f >= SR * 0.45:
            continue
        r = np.exp(-6.91 / (max(tat, 1e-3) * SR))
        w = 2 * np.pi * f / SR
        ra += bien * lfilter([0, np.sin(w)], [1, -2 * r * np.cos(w), r * r], kich)
    return ra


def cham(n, ms, tre=0.0):
    """Xung va chạm nửa hình sin. Chạm lâu (ms lớn) là vật mềm, ít tiếng cao."""
    ra = np.zeros(n)
    k = max(3, int(ms * SR / 1000))
    i = int(tre * SR)
    song = np.sin(np.pi * np.arange(k) / (k - 1)) ** 2
    song = song / song.sum()
    m = max(0, min(k, n - i))
    ra[i:i + m] = song[:m]
    return ra


def dinh_truot(n, tan_so, lech=0.15, seed=1, bien=None):
    """Chuỗi xung dính – trượt (bản lề, gỗ cọ gỗ, móng cào).

    tan_so: mảng n mẫu, số lần trượt mỗi giây. Khoảng cách giữa hai lần trượt lệch ngẫu nhiên
    nên nghe ra ma sát khô, không thành nốt nhạc.
    """
    r = rng(seed)
    pha = np.cumsum(np.maximum(tan_so, 0)) / SR
    ra = np.zeros(n + 2)
    moc = 0.0
    while True:
        moc += max(0.15, 1 + lech * r.normal())
        if moc >= pha[-1]:
            break
        vi_tri = np.interp(moc, pha, np.arange(n))
        i = int(vi_tri)
        le = vi_tri - i
        a = (0.55 + 0.45 * r.random()) * (1 if bien is None else bien[i])
        ra[i] += a * (1 - le)
        ra[i + 1] += a * le
    return ra[:n]


def dat(nen, tieng, tai, he_so=1.0):
    """Cộng `tieng` vào `nen` từ giây `tai`, phần thừa cắt bỏ."""
    i = int(round(tai * SR))
    j = max(0, -i)
    i = max(0, i)
    m = min(len(tieng) - j, len(nen) - i)
    if m > 0:
        b = np.array(tieng[j:j + m], float)
        k = min(240, m // 4)   # 5 ms cuối êm về 0, không để đuôi bị cắt ngang thành tiếng lách tách
        if k > 1:
            b[m - k:] = (b[m - k:].T * np.linspace(1, 0, k)).T
        nen[i:i + m] += b * he_so
    return nen


def dat_vong(nen, tieng, tai, he_so=1.0):
    """Như dat() nhưng phần tràn cuối quấn về đầu, dùng cho vòng lặp."""
    i = (int(round(tai * SR)) + np.arange(len(tieng))) % len(nen)
    np.add.at(nen, i, tieng * he_so)
    return nen


def vao_ra(n, vao, ra):
    """Đường bao vào và ra hình cos."""
    e = np.ones(n)
    a, b = min(n, int(vao * SR)), min(n, int(ra * SR))
    if a > 1:
        e[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if b > 1:
        e[n - b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return e


def noi(moc, gia_tri, n):
    """Đường gấp khúc theo giây, làm mượt nhẹ."""
    return np.interp(np.arange(n) / SR, moc, gia_tri)


def troi(n, hz, seed, duoi=0.0, tren=1.0):
    """Đường trôi chậm ngẫu nhiên trong [duoi, tren], đổi khoảng hz lần mỗi giây."""
    k = max(3, int(n / SR * hz) + 3)
    diem = rng(seed).random(k)
    u = np.linspace(0, k - 1.001, n)
    i = u.astype(int)
    f = u - i
    f = f * f * (3 - 2 * f)
    return duoi + (tren - duoi) * (diem[i] * (1 - f) + diem[i + 1] * f)


def on_vong(n, seed, duong_bao_pho):
    """Nhiễu lặp liền mạch tuyệt đối: dựng thẳng trong miền tần số nên mẫu cuối nối đúng vào mẫu đầu.

    duong_bao_pho: hàm nhận mảng tần số, trả biên độ.
    """
    f = np.fft.rfftfreq(n, 1 / SR)
    r = rng(seed)
    pho = (r.normal(size=len(f)) + 1j * r.normal(size=len(f))) * duong_bao_pho(np.maximum(f, 1e-3))
    pho[0] = 0
    pho[f < 18] = 0
    x = np.fft.irfft(pho, n)
    return x / (np.sqrt(np.mean(x * x)) + 1e-12)


def troi_vong(n, so_song, seed, duoi=0.0, tren=1.0):
    """Đường trôi chậm có chu kỳ đúng bằng n mẫu."""
    r = rng(seed)
    t = np.arange(n) / n
    x = sum(r.normal() * np.cos(2 * np.pi * (k * t + r.random())) / k ** 0.5 for k in range(1, so_song + 1))
    x = (x - x.min()) / (np.ptp(x) + 1e-12)
    return duoi + (tren - duoi) * x


def dai_pho(thap, cao, doc_thap=12, doc_cao=12):
    """Đường bao phổ cho on_vong: dải [thap, cao] Hz, dốc hai bên tính bằng dB mỗi quãng tám."""
    def f_(f):
        duoi = np.minimum(1, (f / thap)) ** (doc_thap / 6.02)
        tren = np.minimum(1, (cao / f)) ** (doc_cao / 6.02)
        return duoi * tren
    return f_


def don(x, vao=0.0008, ra=0.02, duoi_hz=22):
    """Dọn đầu cuối: bỏ thành phần một chiều, vào ra êm để không lách tách."""
    x = np.nan_to_num(np.asarray(x, float))
    dem = int(0.01 * SR)
    x = np.concatenate([x, np.zeros((dem,) + x.shape[1:])])
    x = loc(x, cao=duoi_hz)
    e = vao_ra(len(x), vao, ra)
    return x * (e if x.ndim == 1 else e[:, None])


def _he_so_k():
    """Hai tầng lọc K của BS.1770 ở 48 kHz."""
    return (([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585]),
            ([1.0, -2.0, 1.0], [1, -1.99004745483398, 0.99007225036621]))


def loc_k(x):
    for b, a in _he_so_k():
        x = lfilter(b, a, x, axis=0)
    return x


def loc_k_tiep(x, tt=None):
    """loc_k cho từng khúc nối tiếp nhau. Trả (khúc đã lọc, trạng thái để lọc khúc sau)."""
    moi = []
    for i, (b, a) in enumerate(_he_so_k()):
        x, z = lfilter(b, a, x, axis=0, zi=tt[i] if tt else np.zeros((2, x.shape[1])))
        moi.append(z)
    return x, moi


def to_nhat(x, cua=0.05):
    """Độ to lớn nhất (dB, có trọng số K) trong cửa sổ `cua` giây."""
    y = loc_k(x)
    p = y * y if y.ndim == 1 else (y * y).sum(1)
    k = min(len(p), int(cua * SR))
    c = np.cumsum(np.r_[0, p])
    return 10 * np.log10((c[k:] - c[:-k]).max() / int(cua * SR) + 1e-12)


def dat_muc(x, db, cua=0.05, tran=0.95):
    """Đưa chỗ to nhất về mức `db`. Đỉnh không vượt `tran`, hạ cả tiếng chứ không cắt ngọn."""
    x = x * 10 ** ((db - to_nhat(x, cua)) / 20)
    d = np.abs(x).max()
    return x * min(1, tran / (d + 1e-12))


def chap(x, h):
    return oaconvolve(x, h, "full")
