"""Phòng vang: xung tổng hợp từ kích thước phòng thật (phản xạ sớm bằng nguồn ảnh, đuôi tắt theo từng dải)."""
import numpy as np
from scipy.signal import oaconvolve

from dsp import SR, hat, loc, mau, rng

# kích thước (m), thời gian vang 60 dB ở dải trầm – trung – cao (giây), độ phản xạ tường, độ ướt (dB so với tiếng thẳng ở 1,5 m)
PHONG = {
    "kho-nho": dict(kich=(1.9, 2.4, 2.4), rt=(.42, .32, .20), phan=.72, uot=-5, mo="Kho chứa đồ nhỏ, dội sát và đục"),
    "phong-khach": dict(kich=(5.2, 6.4, 2.6), rt=(.60, .48, .32), phan=.62, uot=-10, mo="Phòng khách có thảm, ghế bọc"),
    "hanh-lang": dict(kich=(1.3, 9.0, 2.5), rt=(1.05, .95, .55), phan=.82, uot=-6, mo="Lối đi hẹp, dài, tường cứng"),
    "nha-go": dict(kich=(3.6, 5.4, 2.3), rt=(.38, .30, .24), phan=.50, uot=-12, mo="Nhà gỗ vách giấy, vang rất ít"),
    "phong-trong": dict(kich=(4.4, 5.0, 2.7), rt=(.95, .90, .60), phan=.84, uot=-5, mo="Phòng không đồ đạc"),
    "ngoai-troi": dict(kich=(18, 22, 9), rt=(.5, .35, .2), phan=.25, uot=-24, mo="Ngoài trời, gần như khô"),
}
MAC_DINH = "phong-khach"
_kho = {}


def xung(ma):
    """Xung vang hai tai (n, 2), không gồm tiếng thẳng. Năng lượng chuẩn theo `uot`."""
    if ma in _kho:
        return _kho[ma]
    p = PHONG[ma]
    r = rng(hat("phong", ma))
    L = np.array(p["kich"])
    nguon = L * np.array([.36, .62, .42])
    nghe = L * np.array([.57, .27, .58])
    dai = max(p["rt"]) * 1.15 + .05
    n = mau(dai)
    som = np.zeros((4, n + 200, 2))   # tách theo số lần phản xạ để lọc dần tiếng cao
    for i in range(-3, 4):
        for j in range(-3, 4):
            for k in range(-2, 3):
                bac = abs(i) + abs(j) + abs(k)
                if bac == 0 or bac > 4:
                    continue
                o = np.array([(c // 1) * l + (s if c % 2 == 0 else l - s) for c, l, s in zip((i, j, k), L, nguon)])
                d = o - nghe
                xa = np.linalg.norm(d)
                mau_ = int((xa - np.linalg.norm(nguon - nghe)) / 343 * SR + r.uniform(0, 4))
                if not 0 <= mau_ < n:
                    continue
                a = p["phan"] ** bac / xa
                huong = d[0] / xa
                som[min(3, bac - 1), mau_, 0] += a * np.sqrt((1 - .8 * huong) / 2)
                som[min(3, bac - 1), mau_ + int(abs(huong) * 12), 1] += a * np.sqrt((1 + .8 * huong) / 2)
    ra = sum(loc(som[b], 9000 / (1 + b)) for b in range(4))[:n]
    # đuôi khuếch tán: ba dải, mỗi dải tắt một tốc độ
    t = np.arange(n) / SR
    duoi = np.zeros((n, 2))
    for (a, b), rt in zip(((None, 350), (350, 2500), (2500, None)), p["rt"]):
        x = loc(r.normal(size=(n, 2)), b, a) * np.exp(-6.91 * t / rt)[:, None]
        duoi += x * {350: .8, 2500: 1.0, None: .55}[b]
    vao = np.clip((t - .006) / (.02 + L.max() / 343), 0, 1)[:, None]
    duoi *= vao
    ra = ra / np.sqrt((ra ** 2).sum()) + duoi / np.sqrt((duoi ** 2).sum()) * 1.1
    ra = loc(ra, cao=110)
    ra[-480:] *= np.linspace(1, 0, 480)[:, None]
    ra *= 10 ** (p["uot"] / 20) / np.sqrt((ra ** 2).sum() / 2)
    if p.get("tre"):   # khoảng chờ trước phản xạ đầu, tính bằng ms: phòng lớn thì chờ lâu
        ra = np.pad(ra, ((mau(p["tre"] / 1000), 0), (0, 0)))
    _kho[ma] = ra
    return ra


def vang(x, ma, luong=1.0):
    """Phần vang của x (mono hoặc stereo) trong phòng `ma`, dài hơn x một đoạn đuôi."""
    h = xung(ma)
    x = x if x.ndim == 2 else np.stack([x, x], 1)
    return np.stack([oaconvolve(x[:, c], h[:, c]) for c in (0, 1)], 1) * luong
