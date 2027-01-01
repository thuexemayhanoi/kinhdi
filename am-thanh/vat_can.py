"""Vật cản: tiếng đi qua cửa đóng, cửa hé, cửa mở. Tự viết từ công thức vật lý phòng, không lấy từ mã game nào.

can = 1: cửa đóng kín giữa nguồn và người nghe; can = 0: không có gì chắn.

Năng lượng tới tai là tổng hai đường:
  1. xuyên qua cánh: định luật khối lượng, càng cao tần càng bị chặn, cộng khe hở quanh khung;
  2. qua phần đã mở: tỉ lệ với diện tích mở; khe hẹp còn nhiễu xạ nên tiếng cao lọt ít hơn tiếng trầm.
"""
import numpy as np
from scipy.signal import oaconvolve

SR = 48000
KHOI_LUONG = 9.0     # kg mỗi mét vuông, cửa rỗng trong nhà
KHE_HO = 0.004       # phần năng lượng lọt qua khe quanh cánh
NEN_PHIM = 0.80      # cách âm thật nhân hệ số này, để người xem trên điện thoại còn nghe tiếng sau cửa
_N = 2048
_bo = {}


def can_tu_goc(goc_do):
    """Góc mở của cửa bản lề (độ) → can. Khe hở giữa mép cánh và khung bằng 2·sin(góc/2) bề rộng cánh."""
    g = np.clip(np.abs(np.asarray(goc_do, float)), 0, 180)
    return 1 - np.minimum(1, 2 * np.sin(np.radians(np.minimum(g, 60)) / 2))


def can_tu_mo(mo):
    """Cửa trượt: phần đã mở 0..1 → can."""
    return 1 - np.clip(np.asarray(mo, float), 0, 1)


def truyen_qua(f, can):
    """Hệ số biên độ theo tần số khi bị cản mức `can`."""
    f = np.maximum(np.asarray(f, float), 20)
    can = float(np.clip(can, 0, 1))
    cach_am = np.maximum(0, 20 * np.log10(KHOI_LUONG * f) - 47) * NEN_PHIM
    xuyen = (10 ** (-cach_am / 10) + KHE_HO) / (1 + KHE_HO)
    mo = 1 - can
    f_khe = 500 * (.02 + mo) / max(can, 1e-4)        # khe càng hẹp, dải lọt thẳng càng thấp
    lot = mo / (1 + (f / f_khe) ** 1.5)
    return np.sqrt(np.minimum(1, can * xuyen + lot))


def suy_hao(xa, chuan=1.5):
    """Hệ số biên độ theo khoảng cách (m). Ngoài trời là 6 dB mỗi lần xa gấp đôi; trong phòng có phần dội nên dịu hơn: 4,2 dB."""
    return min(2.0, (chuan / max(.4, float(xa))) ** .7)


def tran_cao(xa):
    """Tần số cắt (Hz) theo khoảng cách: không khí, rèm và đồ đạc ăn dần tiếng cao. None khi ở gần."""
    return None if xa <= 2 else 16000 / (1 + (xa - 1.5) * .35)


def bo_loc(can):
    """FIR pha tối thiểu: không có tiếng vang trước cú chạm như lọc pha tuyến tính."""
    khoa = round(float(can), 3)
    if khoa not in _bo:
        f = np.fft.rfftfreq(_N, 1 / SR)
        L = np.log(np.maximum(truyen_qua(f, khoa), 1e-4))
        c = np.fft.irfft(L, _N)
        c[1:_N // 2] *= 2
        c[_N // 2 + 1:] = 0
        h = np.fft.irfft(np.exp(np.fft.rfft(c)), _N)[:1024]
        h[-256:] *= np.linspace(1, 0, 256)
        _bo[khoa] = h
    return _bo[khoa]


def qua(x, can):
    """Cho tiếng đi qua vật cản. can: một số, hoặc mảng cùng độ dài với x khi cửa đang mở dần."""
    x = np.asarray(x, float)
    if np.ndim(can) == 0:
        if can <= 0:
            return x
        h = bo_loc(can)
        return np.stack([oaconvolve(x[:, c], h)[:len(x)] for c in range(x.shape[1])], 1) if x.ndim == 2 else oaconvolve(x, h)[:len(x)]
    can = np.asarray(can, float)[:len(x)]
    can = np.clip(np.pad(can, (0, len(x) - len(can)), mode="edge"), 0, 1)
    nac = np.array([0, .15, .35, .6, .8, .92, 1.0])   # lọc sẵn vài nấc rồi trộn theo đường can
    ra = np.zeros_like(x)
    for i, v in enumerate(nac):
        w = np.interp(can, nac, np.eye(len(nac))[i])
        if w.max() > 0:
            ra += qua(x, float(v)) * (w if x.ndim == 1 else w[:, None])
    return ra


def xuat_mau(ra):
    """Cùng một cú gõ, cùng chỗ nghe, trộn trong một phim nên cùng một mức khuếch đại: cửa đóng, cửa mở, cửa mở dần."""
    import json
    import pathlib

    import soundfile as sf
    import do as Do
    from tron import BanTron
    go = dict(so=3, nhip=.62, luc=.6, seed=5)
    am = [dict(t=1.0, id="go-cua-go", vol=0, pan=.1, xa=3, vang="phong-khach", can=1, ts=go),
          dict(t=7.0, id="go-cua-go", vol=0, pan=.1, xa=3, vang="phong-khach", can=0, ts=go),
          dict(t=13.0, id="go-cua-go", vol=0, pan=.1, xa=3, vang="phong-khach", can=[[13, 1], [14.6, 0]], ts=go)]
    b = BanTron(dict(ma="MAU-CUA", fps=24, khung=24 * 18, dai=18, seed=1, canh={"C1": {}}, am=am,
                     phanCanh=[dict(id="S01", canh="C1", tu=0, den=18, n=24 * 18, k0=0)])).chay()
    ra = pathlib.Path(ra)
    ra.mkdir(parents=True, exist_ok=True)
    so = {}
    for i, ten in enumerate(("cua-dong", "cua-mo", "cua-mo-dan")):
        x = np.asarray(b.tong[i * 6 * SR:(i + 1) * 6 * SR], float)
        sf.write(ra / f"{ten}.wav", x, SR, subtype="PCM_24")
        P = np.abs(np.fft.rfft(x.mean(1))) ** 2
        f = np.fft.rfftfreq(len(x), 1 / SR)
        so[ten] = dict(mucTo=round(float(Do.tuc_thoi(x).max()), 1), trongTamHz=round(float((f * P).sum() / P.sum())),
                       caoTren1kHz=round(float(10 * np.log10(P[f > 1000].sum() / P.sum())), 1),
                       dB={str(c): round(float(10 * np.log10(P[(f > c / 1.414) & (f < c * 1.414)].sum() + 1e-12)), 1) for c in (125, 500, 2000, 4000)})
    so["moHonDong"] = {c: round(so["cua-mo"]["dB"][c] - so["cua-dong"]["dB"][c], 1) for c in so["cua-mo"]["dB"]}
    so["nghe"] = "CHƯA NGHE"
    (ra / "cua.json").write_text(json.dumps(so, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return so


if __name__ == "__main__":
    import json
    import sys
    if len(sys.argv) != 2:
        sys.exit("python3 am-thanh/vat_can.py <thư-mục-ra>   xuất cua-dong.wav, cua-mo.wav, cua-mo-dan.wav và số đo")
    print(json.dumps(xuat_mau(sys.argv[1]), ensure_ascii=False, indent=1))
