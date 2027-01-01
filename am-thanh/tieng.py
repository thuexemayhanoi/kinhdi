#!/usr/bin/env python3
"""Thư viện tiếng động kinh dị, tổng hợp bằng toán, không dùng mẫu thu của ai.

    tao(ma, ts, seed)        → mảng mono hoặc stereo 48 kHz, tất định theo (ma, ts, seed)
    vong(ma, dai, seed)      → tiếng nền stereo dài `dai` giây, lặp không lộ chỗ nối
    python3 am-thanh/tieng.py <mã> ra.wav [--ts '{"luc":0.3}'] [--seed 3]

Cách làm chung: một lực kích (chạm, ma sát, hơi) đi qua dãy cộng hưởng của vật. Lực nhẹ hơn thì chạm
lâu hơn, nên tiếng vừa nhỏ đi vừa tối đi, không chỉ vặn âm lượng.
"""
import json
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import vat_can
from dsp import (SR, bang, cham, cong_huong, dai_pho, dat, dat_muc, dat_vong, dinh_truot, don, gio, hat, loc, mau, noi, on,
                 on_vong, rng, troi, troi_vong, vao_ra)

KHO = {}


def tieng(ma, ten, nhom, loai, muc, mo, ts=None, moc=0.0, kieu="tieng", phu=()):
    """Ghi một tiếng vào kho.

    nhom: dong-bo | moi-truong | hieu-ung (stem sẽ nằm vào). muc: độ to lớn nhất (dB, lọc K, cửa sổ
    50 ms) khi luc ở mặc định; lời thoại nằm quanh -14. moc: giây từ đầu file tới cú chạm chính, bộ trộn
    lùi lại chừng đó để `t` trong phim luôn là lúc chạm. moc có thể là hàm của ts.
    """
    def bo(ham):
        KHO[ma] = dict(id=ma, ten=ten, nhom=nhom, loai=loai, muc=muc, mo=mo, ts=dict(ts or {}), moc=moc, kieu=kieu,
                       ham=ham, phu=phu)
        return ham
    return bo


def moc_cham(ma, ts=None):
    k = KHO[ma]
    d = {**k["ts"], **(ts or {})}
    return float(k["moc"](d) if callable(k["moc"]) else k["moc"])


def tham_so_la(ma, ts):
    """Tham số mà mã này không dùng. `ben` (chân trái, phải) ai cũng được ghi, chỉ để người đọc phim.json."""
    return [k for k in (ts or {}) if k not in KHO[ma]["ts"] and k not in ("seed", "ben")]


def tao(ma, ts=None, seed=1, muc=None):
    """muc: độ to cần đặt (dB, cùng thước với `muc` trong kho). Bỏ trống thì lấy mức tự nhiên của mã, cộng theo luc."""
    if ma not in KHO:
        raise KeyError(f"không có mã tiếng '{ma}'")
    k = KHO[ma]
    d = {**k["ts"], **{a: b for a, b in (ts or {}).items() if b is not None}}
    seed = int(d.pop("seed", seed))
    if k["kieu"] == "nen":
        return vong(ma, d.get("dai", 8), seed)
    x = don(k["ham"](d, hat(ma, seed)))
    # tiếng sau cửa: mức khai trong kho là lúc cửa đóng, mở cửa ra thì phải to lên chứ không bị san phẳng
    chuan = don(k["ham"]({**d, "can": 1.0}, hat(ma, seed))) if "can" in k["ts"] else None
    db = k["muc"] if muc is None else muc
    if muc is None and "luc" in k["ts"]:
        db += 20 * np.log10(max(0.05, d["luc"]) / k["ts"]["luc"])
    if chuan is not None:
        m = np.abs(chuan).max()
        return x * (np.abs(dat_muc(chuan, db)).max() / m if m else 0)
    return dat_muc(x, db)


# ————————————————————————————— BƯỚC CHÂN —————————————————————————————
# mỗi mặt sàn: cộng hưởng [(Hz, giây tắt, biên độ)], hạt sạn (dải Hz, lượng), độ cứng (chạm ngắn lại)
SAN = {
    "go": dict(mode=[(84, .11, .55), (142, .10, .8), (225, .085, 1.0), (390, .065, .95), (700, .045, .75),
                     (1240, .03, .55), (2300, .018, .3)], hat=(900, 5200, .05), cung=1.0),
    "go-cu": dict(mode=[(72, .15, .6), (124, .14, .9), (205, .12, 1.1), (350, .09, 1.0), (620, .06, .8),
                        (1020, .04, .5), (1900, .025, .28)], hat=(700, 4200, .06), cung=.9),
    "chieu": dict(mode=[(74, .06, .7), (128, .05, 1.0), (210, .04, .9), (360, .025, .7), (640, .015, .4)],
                  hat=(1100, 4600, .035), cung=.35),
    "tham": dict(mode=[(70, .05, .7), (118, .045, 1.0), (190, .035, .7), (310, .02, .3)], hat=(500, 2200, .018), cung=.25),
    "gach": dict(mode=[(110, .05, .5), (410, .035, .5), (1150, .03, .5), (2150, .028, .5), (3400, .022, .32),
                       (5200, .016, .14)], hat=(1800, 7000, .05), cung=2.0),
    "be-tong": dict(mode=[(92, .05, .8), (180, .04, .8), (520, .028, .6), (1450, .02, .5), (2700, .014, .25)],
                    hat=(1000, 5200, .075), cung=1.5),
}


def _buoc(ts, seed, san):
    """Gót chạm, bàn chân lăn, mũi chân đặt xuống. Rón rén: gót nhẹ, khoảng lăn dài.

    chan: giay | tat | tran. Chân trần và tất chạm mềm hơn giày, tất có thêm tiếng sợi cọ."""
    r = rng(seed)
    s = SAN[san]
    luc = float(np.clip(ts["luc"], .05, 1.5))
    chan = ts.get("chan", "giay")
    giay = chan not in ("tran", "tat")
    n = mau(.55)
    mem = (.8 if giay else 2.6) / s["cung"] ** .5 * (1.9 - .95 * min(luc, 1.2))
    cach = .055 + .11 * (1 - min(luc, 1)) + r.uniform(-.008, .012)
    kich = cham(n, mem) * (1 if giay else .75) + cham(n, mem * 1.5, cach) * r.uniform(.4, .6)
    kich += .06 * s["cung"] ** .5 * cham(n, .7)   # phần đế hoặc gân chân cứng
    mode = [(f * r.uniform(.95, 1.05), t * r.uniform(.85, 1.15), a * r.uniform(.8, 1.2)) for f, t, a in s["mode"]]
    y = cong_huong(kich, mode)
    # hạt sạn và sợi vải ép dưới bàn chân, dày nhất lúc lăn
    duoi, tren, luong = s["hat"]
    san_ = loc(on(.55, seed + 1), tren, duoi)
    bao_ = noi([0, .004, cach * .5, cach, cach + .05, cach + .16], [0, 1, .45, .7, .25, 0], n)
    vun = np.abs(loc(on(.55, seed + 2), 260)) * 6
    return y + san_ * bao_ * (.35 + vun) * luong * (.6 + .5 * luc) * (1 if giay else 1.5 if chan == "tat" else .7)


def _ghi_buoc(ma, ten, san, muc, mo, chan):
    @tieng(ma, ten, "dong-bo", "buoc", muc, mo, ts=dict(luc=.5, chan=chan))
    def f(ts, seed):
        return _buoc(ts, seed, san)
    return f


_ghi_buoc("buoc-go", "Bước trên sàn gỗ", "go", -31, "Gót rồi mũi chân trên ván chắc; luc nhỏ là rón rén", "giay")
_ghi_buoc("buoc-chieu", "Bước trên chiếu tatami", "chieu", -37, "Trầm, tắt nhanh, có sợi cói sột nhẹ", "tran")
_ghi_buoc("buoc-tham", "Bước trên thảm", "tham", -40, "Gần như chỉ còn sức nặng, không có tiếng gõ", "giay")
_ghi_buoc("buoc-gach", "Bước trên gạch men", "gach", -30, "Gót giày gõ sáng, khô", "giay")
_ghi_buoc("buoc-be-tong", "Bước trên bê tông", "be-tong", -31, "Đục, có sạn nghiến dưới đế", "giay")


def _go_ket(dai, seed, toc, mode, lech=.35):
    """Gỗ cọ gỗ: dính rồi trượt. toc: mảng số lần trượt mỗi giây."""
    n = mau(dai)
    xung = dinh_truot(n, toc, lech, seed)
    return cong_huong(loc(xung, 5200), mode)


VAN = [(285, .05, .8), (470, .045, 1.0), (760, .04, .9), (1180, .03, .65), (1830, .022, .4), (2900, .014, .2)]


@tieng("buoc-go-cu", "Bước trên ván cũ", "dong-bo", "buoc", -30,
       "Như sàn gỗ nhưng ván lỏng; ket là độ kẽo kẹt 0..1 khi dồn trọng lượng",
       ts=dict(luc=.5, chan="giay", ket=.6))
def buoc_go_cu(ts, seed):
    r = rng(seed)
    y = np.r_[_buoc(ts, seed, "go-cu"), np.zeros(mau(.25))]
    if ts["ket"] > 0 and r.random() < .35 + .6 * ts["ket"]:
        d = r.uniform(.22, .42)
        goc = r.uniform(38, 75)
        toc = noi([0, d * .4, d], [goc, goc * r.uniform(1.5, 2.3), goc * .7], mau(d))
        k = _go_ket(d, seed + 5, toc, [(f * r.uniform(.9, 1.1), t, a) for f, t, a in VAN])
        k *= vao_ra(len(k), .05, .09)
        dat(y, k / (np.abs(k).max() + 1e-9) * np.abs(y).max(), r.uniform(.05, .11), .38 * ts["ket"])
    return y


# ————————————————————————————— CƠ THỂ —————————————————————————————
@tieng("vai", "Vải sột soạt", "dong-bo", "co-the", -38, "Vải áo cọ khi xoay người, giơ tay",
       ts=dict(luc=.5, dai=.5))
def vai(ts, seed):
    d = max(.15, ts["dai"])
    n = mau(d)
    r = rng(seed)
    x = loc(on(d, seed), 6500, 900) + .8 * bang(on(d, seed + 1), r.uniform(1300, 1900), 1.2)
    # sợi vải bắt rồi nhả nhau: biên độ gập ghềnh 15–50 lần mỗi giây
    nhan = np.clip(loc(on(d, seed + 2), 45) * 8, 0, None) ** 1.3
    u = np.linspace(0, 1, n)
    dot = sum(np.exp(-((u - c) / w) ** 2) for c, w in ((r.uniform(.22, .35), .14), (r.uniform(.55, .75), .18)))
    return x * (.25 + nhan) * dot * np.sin(np.pi * u) ** .6


def _hoi(dai, seed, khuon, bao_):
    """Hơi thở: nhiễu qua khoang miệng, bao_ là đường bao độ mạnh của luồng hơi."""
    x = on(dai, seed)
    y = sum(a * bang(x, f, q) for f, q, a in khuon)
    return y * bao_ * (1 + .25 * loc(on(dai, seed + 3), 18) * 12)


HIT = [(1450, 2.2, .7), (2700, 2.6, 1.0), (4300, 2.5, .8), (6800, 2.0, .35)]
THO = [(620, 2.0, .9), (1250, 2.2, 1.0), (2450, 2.6, .55), (3900, 2.4, .25)]


@tieng("tho-vao", "Hít vào", "dong-bo", "co-the", -35, "Hơi vào, sáng dần rồi ngắt", ts=dict(luc=.5, dai=1.1))
def tho_vao(ts, seed):
    d = max(.25, ts["dai"])
    u = np.linspace(0, 1, mau(d))
    return _hoi(d, seed, HIT, u ** .8 * (1 - u ** 7) * (.6 + .4 * u))


@tieng("tho-ra", "Thở ra", "dong-bo", "co-the", -36, "Hơi ra, trầm hơn và tắt dần; run>0 là thở run",
       ts=dict(luc=.5, dai=1.5, run=0))
def tho_ra(ts, seed):
    d = max(.3, ts["dai"])
    n = mau(d)
    u = np.linspace(0, 1, n)
    e = np.minimum(1, u / .1) ** 1.2 * np.exp(-2.6 * u) * (1 - u) ** .5
    rung = 1 - ts["run"] * .6 * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(troi(n, 2, seed + 9, 6.5, 9)) / SR))
    return _hoi(d, seed, THO, e * rung)


@tieng("tho-gap", "Thở gấp", "dong-bo", "co-the", -31, "Chuỗi hít – thở ngắn; so là số nhịp, nhip là nhịp mỗi phút",
       ts=dict(luc=.5, so=4, nhip=70))
def tho_gap(ts, seed):
    chu = 60 / max(20, ts["nhip"])
    so = int(np.clip(ts["so"], 1, 40))
    r = rng(seed)
    y = np.zeros(mau(so * chu + .3))
    for i in range(so):
        t = i * chu + r.uniform(0, .03)
        a = tho_vao(dict(dai=chu * .42), seed + i * 7)
        b = tho_ra(dict(dai=chu * .62, run=.25), seed + i * 7 + 3)
        dat(y, a / np.abs(a).max(), t, .8 * r.uniform(.85, 1.1))
        dat(y, b / np.abs(b).max(), t + chu * .44, r.uniform(.85, 1.1))
    return y


@tieng("nin-tho", "Nín thở", "dong-bo", "co-the", -35, "Hít gọn rồi khóa cổ họng, sau đó im; dùng trước khoảng lặng",
       ts=dict(luc=.5))
def nin_tho(ts, seed):
    y = np.zeros(mau(.7))
    a = tho_vao(dict(dai=.36), seed)
    dat(y, a / np.abs(a).max(), 0)
    # nắp thanh quản đóng: tiếng "ực" rất nhỏ
    k = cong_huong(cham(mau(.12), 3), [(240, .03, 1), (520, .025, .6), (1100, .015, .3)])
    return dat(y, k / np.abs(k).max(), .375, .35)


@tieng("nuot-khan", "Nuốt khan", "dong-bo", "co-the", -36, "Hai tiếng ực ướt trong cổ", ts=dict(luc=.5))
def nuot_khan(ts, seed):
    r = rng(seed)
    y = np.zeros(mau(.6))
    for t, f, a in ((.02, 330, .7), (.19, 230, 1.0)):
        g = gio(.13)
        pha = 2 * np.pi * np.cumsum(f * (1 + 1.5 * np.exp(-g * 38)) * r.uniform(.92, 1.08)) / SR
        b = np.sin(pha) * np.exp(-g * 42) * np.minimum(1, g * 400)
        b += bang(on(.13, seed + int(f)), 1500, 2) * np.exp(-g * 60) * .6
        dat(y, b, t, a)
    return y


@tieng("tim", "Tim đập", "dong-bo", "co-the", -28,
       "Hai tiếng thịch – đụp rất thấp, thêm chút bội âm để loa điện thoại còn nghe; so nhịp, nhip là nhịp mỗi phút",
       ts=dict(luc=.5, so=1, nhip=72))
def tim(ts, seed):
    chu = 60 / max(30, ts["nhip"])
    so = int(np.clip(ts["so"], 1, 200))
    r = rng(seed)
    y = np.zeros(mau(so * chu + .35))
    for i in range(so):
        for t, f, a in ((0, 46, 1.0), (.30 * min(1, chu / .8), 61, .62)):
            g = gio(.28)
            pha = 2 * np.pi * np.cumsum(f * (1 + .7 * np.exp(-g * 32))) / SR
            b = (np.sin(pha) + .35 * np.sin(2 * pha + .5) + .13 * np.sin(3 * pha)) * np.exp(-g * 17)
            dat(y, b * np.minimum(1, g * 110), i * chu + t, a * r.uniform(.94, 1.04))
    return y


# ————————————————————————————— CỬA, KHÓA —————————————————————————————
DONG_THAU = [(1730, .05, .6), (2480, .07, 1.0), (3650, .06, .8), (5100, .04, .5), (7300, .03, .25)]
CANH_CUA = [(92, .13, .8), (165, .12, .95), (270, .1, .95), (440, .08, .85), (720, .05, .7), (1180, .035, .5), (2050, .02, .3)]


def _lach(seed, manh=1.0, ms=.5):
    """Một tiếng cạch kim loại nhỏ gắn trên cánh gỗ."""
    r = rng(seed)
    n = mau(.16)
    kich = cham(n, ms)
    y = cong_huong(kich, [(f * r.uniform(.93, 1.07), t, a) for f, t, a in DONG_THAU])
    y += .55 * cong_huong(cham(n, ms * 4), CANH_CUA)
    return y * manh


@tieng("tay-nam-xoay", "Xoay tay nắm", "dong-bo", "cua", -32, "Lò xo căng, lưỡi gà rút vào, khấc cuối; dai là thời gian xoay",
       ts=dict(luc=.5, dai=.55))
def tay_nam_xoay(ts, seed):
    d = max(.2, ts["dai"])
    n = mau(d + .2)
    y = np.zeros(n)
    dat(y, _lach(seed, .3, 1.6), 0)
    m = mau(d * .86)
    toc = noi([0, d * .3, d * .86], [70, 190, 110], m)
    co = cong_huong(dinh_truot(m, toc, .45, seed + 1), DONG_THAU) * vao_ra(m, .05, .05)
    dat(y, co / (np.abs(co).max() + 1e-9), .03, .22)
    dat(y, _lach(seed + 2, .55, .8), d * .52)
    return dat(y, _lach(seed + 3, 1.0, .5), d)


@tieng("tay-nam-nha", "Nhả tay nắm", "dong-bo", "cua", -30, "Lò xo bật về, lưỡi gà đóng, tay nắm rung lắc nhẹ; dai là thời gian tay quay về, không đổi tiếng", ts=dict(luc=.5, dai=0))
def tay_nam_nha(ts, seed):
    y = np.zeros(mau(.45))
    lo = gio(.14)
    lx = np.sin(2 * np.pi * np.cumsum(900 + 1500 * lo / .14) / SR) * np.sin(np.pi * lo / .14) ** 2
    dat(y, lx, 0, .05)
    dat(y, _lach(seed, 1.0, .45), .07)
    for i, t in enumerate((.115, .15, .178)):
        dat(y, _lach(seed + 4 + i, .42 * .6 ** i, .7), t)
    return y


@tieng("khoa-cua", "Chốt khóa cửa", "dong-bo", "cua", -26, "Chốt trượt trong ổ rồi đập vào khung", ts=dict(luc=.6), moc=.12)
def khoa_cua(ts, seed):
    y = np.zeros(mau(.6))
    m = mau(.11)
    truot = loc(on(.11, seed), 6500, 1500) * np.linspace(.3, 1, m) ** 2
    dat(y, truot, .01, .10)
    dat(y, _lach(seed + 1, .45, .6), .012)
    dat(y, _lach(seed + 2, 1.0, .5), .12)
    go_ = cong_huong(cham(mau(.35), 2.2), CANH_CUA)
    return dat(y, go_, .121, 1.5)


@tieng("ban-le-rit", "Bản lề rít", "dong-bo", "cua", -29,
       "Dính – trượt trong bản lề khô, cánh cửa làm thùng đàn; dai là thời gian cửa quay, goc là số độ quay được (quay nhanh thì rít cao hơn), cao là hệ số cao độ",
       ts=dict(luc=.5, dai=1.6, cao=1.0, goc=30))
def ban_le_rit(ts, seed):
    d = max(.3, ts["dai"])
    n = mau(d)
    r = rng(seed)
    cao = ts["cao"] * float(np.clip(abs(ts.get("goc", 30)) / d / 19, .35, 3)) ** .3
    # tốc độ quay: bắt đầu chậm, nhanh ở giữa, khựng lại gần cuối
    u = np.linspace(0, 1, n)
    toc = (.35 + np.sin(np.pi * u ** .8) ** 1.2) * troi(n, 5, seed + 1, .75, 1.3)
    f = 95 * cao * toc + 25
    xung = dinh_truot(n, f, .07, seed + 2)
    thung = [(310, .035, .5), (560, .035, .9), (880, .04, 1.1), (1340, .035, 1.0), (1950, .03, .75), (2750, .02, .4),
             (3900, .015, .2)]
    y = cong_huong(loc(xung, 5000), [(a * cao ** .5 * r.uniform(.94, 1.06), b, c) for a, b, c in thung])
    # tiếng rít có cao độ: bội âm của nhịp trượt, trôi theo tốc độ quay
    pha = 2 * np.pi * np.cumsum(430 * cao * (.7 + .45 * toc)) / SR
    rit = sum(a * np.sin(k * pha + k) for k, a in ((1, 1), (2, .55), (3, .3), (4, .14)))
    hien = np.clip(troi(n, 3.2, seed + 3, -.9, 1), 0, 1) ** 1.5
    y = y / (np.abs(y).max() + 1e-9) + .22 * rit * hien
    khung = np.clip(troi(n, 4.5, seed + 4, -.15, 1.1), .05, 1)
    return y * khung * vao_ra(n, .06, .12)


@tieng("cua-khep", "Cửa khép nhẹ", "dong-bo", "cua", -25, "Lưỡi gà trượt qua mép rồi cánh chạm khung", ts=dict(luc=.4), moc=.09)
def cua_khep(ts, seed):
    y = np.zeros(mau(.7))
    dat(y, loc(on(.07, seed), 4200, 900) * np.linspace(0, 1, mau(.07)) ** 2, .018, .07)
    than = cong_huong(cham(mau(.5), 4.5) + .2 * cham(mau(.5), 1.1, .001), CANH_CUA)
    dat(y, than, .09, 2.2)
    dat(y, _lach(seed + 1, .9, .6), .094)
    return dat(y, _lach(seed + 2, .35, .9), .15)


@tieng("cua-sap", "Cửa sập", "hieu-ung", "cua", -11, "Cánh cửa đập mạnh, khung rung, luồng khí dội", ts=dict(luc=1.0), moc=.12)
def cua_sap(ts, seed):
    d = 1.5
    y = np.zeros(mau(d))
    khi = loc(on(.12, seed), 700, 60) * np.linspace(0, 1, mau(.12)) ** 3
    dat(y, khi, 0, .12)
    nang = [(44, .3, .8), (71, .26, .9)] + [(f * .9, t * 1.6, a) for f, t, a in CANH_CUA] + [(2100, .03, .2)]
    dat(y, cong_huong(cham(mau(1.2), 1.8) + .5 * cham(mau(1.2), .5), nang), .12, 3.0)
    dat(y, loc(on(.2, seed + 1), 5000, 300) * np.exp(-gio(.2) * 55), .12, .16)
    dat(y, _lach(seed + 2, 1.1, .4), .123)
    r = rng(seed)
    for i in range(7):
        dat(y, _lach(seed + 10 + i, .5 * .66 ** i * r.uniform(.7, 1.2), .8), .19 + i * .047 + r.uniform(0, .018))
    return y


@tieng("cua-truot", "Cửa trượt trên ray", "dong-bo", "cua", -29,
       "Khung gỗ chạy trong rãnh, giấy rung nhẹ, chạm cữ ở cuối; dai là thời gian trượt, quang là quãng trượt (m hoặc phần cánh), cu=0 thì không chạm cữ",
       ts=dict(luc=.5, dai=1.1, cu=1, quang=.8))
def cua_truot(ts, seed):
    d = max(.3, ts["dai"])
    n = mau(d)
    r = rng(seed)
    u = np.linspace(0, 1, n)
    toc = np.sin(np.pi * u ** .75) ** .8 * troi(n, 6, seed + 1, .7, 1.15)
    toc *= float(np.clip(ts["quang"] / d / .73, .4, 2)) ** .4
    ma_sat = loc(on(d, seed), 3200, 180) * .5 + bang(on(d, seed + 2), 620, 1.3) + .6 * bang(on(d, seed + 3), 1350, 1.6)
    gon = np.clip(1 + loc(on(d, seed + 4), 60, 8) * 9, .15, 2.4)   # thớ gỗ gợn trong rãnh
    lan = cong_huong(dinh_truot(n, 16 + 42 * toc, .5, seed + 5), [(130, .05, 1), (240, .05, .8), (480, .035, .6), (900, .02, .3)])
    giay = bang(on(d, seed + 6), 2900, 1.4) * np.clip(troi(n, 9, seed + 7, -.5, 1), 0, 1)
    y = ma_sat * gon * toc * .34 + lan / (np.abs(lan).max() + 1e-9) * toc * .55 + giay * toc * .06
    y = np.r_[y * vao_ra(n, .03, .04), np.zeros(mau(.35))]
    if ts["cu"]:
        mep = cong_huong(cham(mau(.3), 2.2), [(118, .08, 1), (225, .07, 1), (410, .05, .8), (870, .035, .5), (1700, .02, .25)])
        dat(y, mep / np.abs(mep).max(), d - .03, 1.25 * r.uniform(.9, 1.1))
    return y


def _go(ts, seed, mode, ms, xuong=.22):
    """xuong: phần khớp xương cứng chạm gỗ trước khi da thịt ép xuống; nhờ nó cú gõ mới có tiếng đanh 1–4 kHz."""
    so = int(np.clip(ts["so"], 1, 20))
    nhip = max(.09, ts["nhip"])
    r = rng(seed)
    y = np.zeros(mau(so * nhip + .8))
    for i in range(so):
        m = mau(.6)
        k = cham(m, ms * r.uniform(.9, 1.15)) + .35 * cham(m, ms, .007 + r.uniform(0, .003))   # hai đốt tay chạm lệch nhau
        k += xuong * cham(m, .4 * r.uniform(.85, 1.2)) + .4 * xuong * cham(m, .35, .008)
        b = cong_huong(k, [(f * r.uniform(.985, 1.015), t, a * r.uniform(.85, 1.15)) for f, t, a in mode])
        dat(y, b, i * nhip + (r.uniform(-.012, .012) if i else 0), r.uniform(.86, 1.0) * (1 if i else .92))
    return y


CUA_GO = [(112, .10, .55), (186, .10, .8), (305, .08, 1.05), (495, .065, 1.15), (810, .05, 1.1), (1320, .034, 1.0),
          (2150, .024, .85), (3300, .015, .6), (4700, .01, .35)]


@tieng("go-cua-go", "Gõ cửa gỗ", "hieu-ung", "go-cua", -17, "Đốt tay gõ cánh cửa; so lần, nhip là giây giữa hai lần",
       ts=dict(luc=.6, so=3, nhip=.38))
def go_cua_go(ts, seed):
    return _go(ts, seed, CUA_GO, 1.9 - .8 * min(1, ts["luc"]))


@tieng("go-cua-trong", "Gõ từ bên trong", "hieu-ung", "go-cua", -23,
       "Cùng cánh cửa nhưng người nghe ở phía kia: mất tiếng cao, thân trầm dài, có hốc kín phía sau. can=1 là cửa đóng, "
       "giảm về 0 khi cửa mở dần", ts=dict(luc=.6, so=3, nhip=.62, can=1.0))
def go_cua_trong(ts, seed):
    y = _go(ts, seed, [(f * .96, t * 1.4, a) for f, t, a in CUA_GO], 2.6 - .9 * min(1, ts["luc"]))
    # hốc kho: dội qua lại giữa hai vách gần
    hoc = np.array(y)
    for tre, a in ((.0063, .5), (.0118, .38), (.0191, .28), (.031, .17)):
        k = mau(tre)
        hoc[k:] += a * loc(y, 1400)[:-k]
    than = bang(y, 96, 2.2)   # cánh cửa bị gõ tự rung nên phần trầm vẫn ra phía ngoài
    return vat_can.qua(hoc, ts["can"]) + .5 * float(np.max(ts["can"])) * than


@tieng("go-tuong", "Gõ trong tường", "hieu-ung", "go-cua", -22, "Gõ sau lớp thạch cao, rỗng, không rõ chỗ", ts=dict(luc=.5, so=2, nhip=.5))
def go_tuong(ts, seed):
    y = _go(ts, seed, [(84, .2, 1.1), (148, .15, 1), (262, .09, .6), (430, .05, .4), (760, .03, .25)], 4.5, .1)
    return loc(y, 1500)


@tieng("rung-tay-nam", "Tay nắm bị lắc", "hieu-ung", "cua", -20, "Ai đó vặn lắc tay nắm đang khóa; dai giây", ts=dict(luc=.7, dai=1.0))
def rung_tay_nam(ts, seed):
    d = max(.3, ts["dai"])
    r = rng(seed)
    y = np.zeros(mau(d + .3))
    t, i = 0.0, 0
    while t < d:
        dat(y, _lach(seed + i, r.uniform(.5, 1), r.uniform(.4, .9)), t)
        if i % 2 == 0:
            dat(y, cong_huong(cham(mau(.25), 2.5), CANH_CUA), t + .004, r.uniform(.6, 1.3))
        t += r.uniform(.055, .12)
        i += 1
    return y


@tieng("chuong-cua", "Chuông cửa", "hieu-ung", "go-cua", -20, "Hai thanh kim loại đính – đong", ts=dict(luc=.6))
def chuong_cua(ts, seed):
    y = np.zeros(mau(3.2))
    for t, f in ((0, 659.3), (.62, 523.3)):
        k = cham(mau(2.5), .9)
        dat(y, cong_huong(k, [(f, 2.2, 1), (f * 2.76, .9, .35), (f * 5.4, .35, .12)]), t)
    return y


# ————————————————————————————— ĐỒ VẬT —————————————————————————————
@tieng("ghe-ket", "Ghế đung đưa kẽo kẹt", "dong-bo", "do-vat", -30,
       "Một nửa chu kỳ: mộng gỗ dính – trượt khi ghế đảo chiều, chân ghế lăn trên sàn; dai là nửa chu kỳ, luc theo biên độ",
       ts=dict(luc=.5, dai=.9, chieu=1))
def ghe_ket(ts, seed):
    d = max(.35, ts["dai"])
    n = mau(d)
    r = rng(seed)
    u = np.linspace(0, 1, n)
    toc = np.sin(np.pi * u)   # nhanh nhất lúc qua giữa
    goc = 34 if ts["chieu"] > 0 else 27
    k = _go_ket(d, seed, goc + 88 * toc * (.6 + .6 * ts["luc"]), [(f * (1 if ts["chieu"] > 0 else .86) * r.uniform(.97, 1.03), t * 1.3, a) for f, t, a in VAN], .22)
    nhom = np.exp(-((u - .24) / .11) ** 2) + .8 * np.exp(-((u - .63) / .13) ** 2)
    y = k / (np.abs(k).max() + 1e-9) * nhom
    lan = loc(on(d, seed + 3), 240, 45) * toc ** 1.5
    y += lan / (np.abs(lan).max() + 1e-9) * .22
    return y * vao_ra(n, .03, .05)


@tieng("go-gian", "Gỗ giãn nở", "moi-truong", "do-vat", -31, "Một tiếng tách của khung nhà ban đêm, có thể kèm tiếng nhỏ theo sau; nhe=1 là ván chỉ khẽ kêu dưới chân", ts=dict(luc=.5, nhe=0))
def go_gian(ts, seed):
    r = rng(seed)
    y = np.zeros(mau(.9))
    dam = [(140, .14, .9), (290, .1, 1.0), (530, .07, .8), (960, .045, .6), (1700, .03, .4)]
    for i in range(1 + int(r.integers(0, 3))):
        m = mau(.4)
        b = cong_huong(cham(m, r.uniform(.4, 1.0) * (2.2 if ts.get("nhe") else 1)), [(f * r.uniform(.85, 1.15), t, a) for f, t, a in dam])
        dat(y, b, i * r.uniform(.07, .17), .8 ** i * (1 if i == 0 else r.uniform(.2, .55)))
    return y


@tieng("ong-nuoc", "Ống nước gõ", "moi-truong", "do-vat", -31, "Ống sắt trong tường co lại: vài tiếng coong đục", ts=dict(luc=.5, so=3))
def ong_nuoc(ts, seed):
    r = rng(seed)
    so = int(np.clip(ts["so"], 1, 12))
    y = np.zeros(mau(so * .42 + 1.2))
    f0 = r.uniform(190, 240)
    t = 0.0
    for i in range(so):
        k = cham(mau(1.0), r.uniform(1.0, 1.8))
        mode = [(f0 * a, .5 / a ** .6, b) for a, b in ((1, 1), (2.76, .6), (5.4, .3), (8.9, .12))]
        dat(y, loc(cong_huong(k, mode), 1900), t, r.uniform(.5, 1))
        t += r.uniform(.16, .42)
    nuoc = loc(on(len(y) / SR, seed + 5), 1300, 250) * np.exp(-gio(len(y) / SR) * 1.4)[:len(y)]
    return y + nuoc * .012


@tieng("dong-ho", "Đồng hồ tích tắc", "moi-truong", "do-vat", -35, "Con lắc gỗ, tích và tắc khác nhau; dai giây, nhip là tiếng mỗi phút",
       ts=dict(luc=.5, dai=4, nhip=60))
def dong_ho(ts, seed):
    d = max(.5, ts["dai"])
    chu = 60 / max(20, ts["nhip"])
    r = rng(seed)
    y = np.zeros(mau(d + .25))
    for i in range(int(np.ceil(d / chu - 1e-9))):
        m = mau(.2)
        he = 1.0 if i % 2 == 0 else .84
        k = cham(m, .35) + .45 * cham(m, .5, .009)
        b = cong_huong(k, [(430 * he, .05, .5), (1250 * he, .035, .8), (2650 * he, .025, 1), (4700 * he, .015, .6)])
        dat(y, b, i * chu, r.uniform(.92, 1) * (1 if i % 2 == 0 else .85))
    return y


@tieng("vat-roi", "Vật nhỏ rơi xuống sàn", "hieu-ung", "do-vat", -21, "Rơi, nảy vài lần, lăn rồi nằm yên; loai: go | kim",
       ts=dict(luc=.6, loai="go"))
def vat_roi(ts, seed):
    r = rng(seed)
    y = np.zeros(mau(1.7))
    kim = ts["loai"] == "kim"
    vat = [(1150, .12, .8), (2340, .16, 1), (3900, .12, .7), (6100, .08, .4)] if kim else \
        [(330, .06, .8), (610, .05, 1), (1080, .04, .7), (1900, .025, .4)]
    t, v, nghi = 0.0, 1.0, .24
    for i in range(7):
        m = mau(.4)
        b = cong_huong(cham(m, 1.0), [(f * r.uniform(.9, 1.1), d, a) for f, d, a in vat])
        b += cong_huong(cham(m, 2.5), SAN["go"]["mode"]) * .8
        dat(y, b, t, v)
        t += nghi * r.uniform(.9, 1.05)
        v *= .52
        nghi *= .62
    lan = bang(on(.5, seed + 3), 700, 1.2) * np.sin(np.pi * np.linspace(0, 1, mau(.5))) * .03
    return dat(y, lan, t - .05)


@tieng("keo-le", "Kéo lê trên sàn", "hieu-ung", "do-vat", -25, "Vật nặng bị kéo từng nhịp, nghiến sàn gỗ", ts=dict(luc=.6, dai=2.2))
def keo_le(ts, seed):
    d = max(.5, ts["dai"])
    n = mau(d)
    so = max(1, round(d / .95))
    nhip = np.clip(np.sin(np.pi * ((np.linspace(0, so, n)) % 1) ** .7), 0, 1) ** .8
    k = cong_huong(dinh_truot(n, 24 + 50 * nhip, .5, seed), [(95, .08, 1), (170, .07, 1), (320, .05, .8), (640, .035, .5), (1250, .02, .3)])
    ma = loc(on(d, seed + 1), 1500, 90) + .5 * bang(on(d, seed + 2), 420, 1.2)
    gon = np.clip(1 + loc(on(d, seed + 3), 40, 5) * 9, .1, 2.5)
    return (k / (np.abs(k).max() + 1e-9) + ma * .22 * gon) * nhip * vao_ra(n, .05, .15)


@tieng("co-mong", "Cọ móng lên gỗ", "hieu-ung", "do-vat", -27, "Bốn móng cào chậm trên ván, lệch nhau", ts=dict(luc=.5, dai=1.3))
def co_mong(ts, seed):
    d = max(.3, ts["dai"])
    n = mau(d)
    r = rng(seed)
    y = np.zeros(n)
    u = np.linspace(0, 1, n)
    for i in range(4):
        toc = (70 + 120 * np.sin(np.pi * u) ** .7) * r.uniform(.8, 1.25) * troi(n, 4, seed + i, .8, 1.2)
        k = cong_huong(dinh_truot(n, toc, .5, seed + 11 + i), [(f * r.uniform(.9, 1.1), t, a) for f, t, a in
                       ((820, .018, .4), (1650, .016, .8), (2700, .014, 1), (4100, .01, .8), (6300, .007, .4))])
        vao = r.uniform(0, .12)
        y += k * np.clip((u - vao) / .06, 0, 1) * np.clip((1 - u - r.uniform(0, .1)) / .12, 0, 1)
    return y + loc(on(d, seed + 30), 7000, 2200) * np.sin(np.pi * u) * np.abs(y).max() * .035


@tieng("rung-kinh", "Kính cửa sổ rung", "moi-truong", "do-vat", -32, "Gió giật làm ô kính lỏng rung lạch cạch", ts=dict(luc=.5, dai=1.0))
def rung_kinh(ts, seed):
    d = max(.3, ts["dai"])
    n = mau(d)
    u = np.linspace(0, 1, n)
    k = dinh_truot(n, 17 + 10 * np.sin(np.pi * u), .35, seed)
    y = cong_huong(k, [(210, .05, .8), (480, .04, .6), (1350, .05, .7), (2450, .06, .8), (3900, .05, .5)])
    return y * np.sin(np.pi * u) ** 1.3


@tieng("cong-tac-den", "Công tắc đèn pin", "dong-bo", "dien", -31, "Nút nhựa: nhấn rồi nảy", ts=dict(luc=.5))
def cong_tac_den(ts, seed):
    y = np.zeros(mau(.25))
    nhua = [(920, .018, .5), (2100, .016, 1), (3600, .012, .9), (5900, .008, .5)]
    dat(y, cong_huong(cham(mau(.08), .35), nhua), 0)
    return dat(y, cong_huong(cham(mau(.08), .5), [(f * 1.13, t, a) for f, t, a in nhua]), .055, .55)


@tieng("cong-tac-tuong", "Công tắc tường", "dong-bo", "dien", -28, "Tiếng tách có hộp tường phía sau", ts=dict(luc=.5))
def cong_tac_tuong(ts, seed):
    k = cham(mau(.25), .5) + .4 * cham(mau(.25), .7, .012)
    return cong_huong(k, [(240, .05, .9), (530, .035, .8), (1400, .02, .9), (2900, .014, .9), (4800, .01, .5)])


@tieng("den-chay", "Bóng đèn cháy", "hieu-ung", "dien", -22, "Dây tóc đứt: một tiếng bụp, thủy tinh ngân rất ngắn", ts=dict(luc=.6))
def den_chay(ts, seed):
    y = np.zeros(mau(.9))
    dat(y, loc(on(.05, seed), 7000, 400) * np.exp(-gio(.05) * 130), 0, .5)
    dat(y, cong_huong(cham(mau(.5), 1.0), [(180, .07, 1), (3150, .22, .25), (4720, .18, .2), (6900, .1, .12)]), 0, 1.1)
    u = gio(.35)
    return dat(y, loc(on(.35, seed + 1), 9000, 3000) * np.exp(-u * 16) * (rng(seed).random(len(u)) < .02), .02, 1.2)


@tieng("den-ron", "Đèn huỳnh quang rè", "moi-truong", "dien", -38,
       "Chấn lưu 120 Hz và bội âm, thỉnh thoảng chập chờn; dai giây, chap=0..1 độ chập chờn", ts=dict(luc=.5, dai=4, chap=.4))
def den_ron(ts, seed):
    d = max(.3, ts["dai"])
    n = mau(d)
    t = gio(d)[:n]
    r = rng(seed)
    y = sum(a * np.sin(2 * np.pi * 120 * k * t + r.uniform(0, 6.28)) for k, a in
            ((1, 1), (2, .8), (3, .32), (4, .5), (6, .22), (8, .16), (12, .09), (16, .05)))
    y = y * troi(n, 1.5, seed, .8, 1) + bang(on(d, seed + 1), 5200, 2.5) * .10
    for _ in range(int(r.poisson(d * 1.1 * ts["chap"]))):
        a = r.uniform(0, max(.01, d - .25))
        q = gio(r.uniform(.04, .12))
        dat(y, loc(on(len(q) / SR, int(a * 1e4) + seed), 8000, 1200)[:len(q)] * np.exp(-q * 45), a, r.uniform(.8, 2))
    return y * vao_ra(n, .05, .08)


@tieng("nhieu-song", "Nhiễu sóng", "hieu-ung", "dien", -27, "Máy thu lạc đài: nhiễu có dải hẹp trôi lên xuống", ts=dict(luc=.5, dai=1.5))
def nhieu_song(ts, seed):
    d = max(.2, ts["dai"])
    n = mau(d)
    x = loc(on(d, seed), 4200, 350)
    hut = np.sin(2 * np.pi * np.cumsum(troi(n, 2.5, seed + 1, 700, 2100)) / SR) * troi(n, 4, seed + 2, 0, .8)
    return (x * troi(n, 9, seed + 3, .25, 1) + .5 * hut) * vao_ra(n, .01, .03)


# ————————————————————————————— MÔI TRƯỜNG PHÁT MỘT ĐOẠN —————————————————————————————
@tieng("tu-lanh", "Tủ lạnh ù", "moi-truong", "moi-truong", -43, "Máy nén 50 Hz, lốc nhẹ khi tắt (ngat=1); dai giây", ts=dict(luc=.5, dai=6, ngat=0))
def tu_lanh(ts, seed):
    d = max(1, ts["dai"])
    n = mau(d)
    t = gio(d)[:n]
    r = rng(seed)
    y = sum(a * np.sin(2 * np.pi * 49.3 * k * t + r.uniform(0, 6.28)) for k, a in ((1, .9), (2, 1), (3, .4), (4, .45), (6, .18), (9, .07)))
    y = y * troi(n, .8, seed + 1, .86, 1) + loc(on(d, seed + 2), 700, 120) * .22
    y *= vao_ra(n, .5, .25 if ts["ngat"] else .6)
    if ts["ngat"]:   # máy nén dừng: thân tủ rùng một cái, sau đó phòng bỗng yên
        y = np.r_[y, np.zeros(mau(.6))]
        run = gio(.5)
        dat(y, np.sin(2 * np.pi * np.cumsum(32 * np.exp(-run * 2) + 8) / SR) * np.exp(-run * 7), d - .25, 3.0)
        dat(y, cong_huong(cham(mau(.3), 2), [(130, .1, 1), (330, .06, .6), (900, .03, .3)]), d - .24, 2.5)
    return y


@tieng("gio-khe", "Gió rít khe cửa", "moi-truong", "moi-truong", -33, "Gió lùa qua khe: nhiễu hẹp đổi cao độ theo sức gió", ts=dict(luc=.5, dai=4, cao=1.0))
def gio_khe(ts, seed):
    d = max(.6, ts["dai"])
    n = mau(d)
    suc = troi(n, 1.3, seed, .1, 1) ** 1.3
    # bộ lọc trôi: trộn các dải cạnh nhau theo sức gió
    f = ts["cao"] * (330 + 520 * suc)
    tam = ts["cao"] * np.geomspace(300, 950, 14)
    x = on(d, seed + 1)
    y = np.zeros(n)
    for c in tam:
        y += bang(x, c, 14) * np.exp(-(np.log2(f / c) / .11) ** 2)
        y += .3 * bang(x, c * 2.02, 16) * np.exp(-(np.log2(f / c) / .11) ** 2)
    nen_ = loc(on(d, seed + 2), 420, 70) * .12
    return (y * 1.0 + nen_) * suc * vao_ra(n, .35, .5)


@tieng("mua", "Mưa gần", "moi-truong", "moi-truong", -33, "Một đoạn mưa: màn mưa và giọt rơi riêng lẻ; dai giây", ts=dict(luc=.5, dai=6))
def mua(ts, seed):
    d = max(1, ts["dai"])
    n = mau(d)
    y = loc(on(d, seed), 8500, 900) * .2
    r = rng(seed + 1)
    for _ in range(int(d * 55)):
        q = gio(.012)
        f = r.uniform(1500, 5200)
        dat(y, np.sin(2 * np.pi * f * q) * np.exp(-q * r.uniform(350, 900)), r.uniform(0, d), r.uniform(.05, .5) ** 1.3)
    return y * vao_ra(n, .5, .8)


def _de(n, seed, vong_lap):
    """Dế: mỗi con một nốt, cánh gảy thành chùm ngắn."""
    r = rng(seed)
    y = np.zeros(n)
    d = n / SR
    for _ in range(4):
        f = round(r.uniform(3300, 4700) * d) / d
        chu = d / max(1, round(d / r.uniform(.55, 1.3)))
        so, a = int(r.integers(3, 6)), r.uniform(.15, .7)
        pha0 = r.uniform(0, chu)
        for j in range(round(d / chu)):
            for k in range(so):
                q = gio(.024)
                b = np.sin(2 * np.pi * f * q) * np.sin(np.pi * q / q[-1]) ** 1.5
                (dat_vong if vong_lap else dat)(y, b, pha0 + j * chu + k * .037, a * (.6 + .4 * k / so))
    return y


@tieng("con-trung", "Côn trùng đêm", "moi-truong", "moi-truong", -41, "Vài con dế xa gần khác nhau; dai giây", ts=dict(luc=.5, dai=6))
def con_trung(ts, seed):
    n = mau(max(1, ts["dai"]))
    return _de(n, seed, False) * vao_ra(n, .4, .8)


def _giot(r, sau=1.0):
    """Giọt nước: bọt khí co lại nên cao độ vút lên."""
    f = r.uniform(620, 1250) * sau
    q = gio(.13)
    pha = 2 * np.pi * (f * q + f * r.uniform(1.6, 3.2) * q * q)
    return np.sin(pha) * np.exp(-q * r.uniform(32, 55)) * np.minimum(1, q * 900)


@tieng("giot-nuoc", "Giọt nước", "moi-truong", "moi-truong", -30, "Giọt rơi xuống mặt nước; so giọt, nhip là giây giữa hai giọt", ts=dict(luc=.5, so=1, nhip=1.1))
def giot_nuoc(ts, seed):
    so = int(np.clip(ts["so"], 1, 60))
    r = rng(seed)
    y = np.zeros(mau(so * ts["nhip"] + .5))
    for i in range(so):
        t = i * ts["nhip"] + (r.uniform(-.04, .04) if i else 0)
        dat(y, loc(on(.01, seed + i), 9000, 2500) * np.exp(-gio(.01) * 600), t, .25)
        dat(y, _giot(r), t + .008, r.uniform(.8, 1))
        dat(y, _giot(r, 1.5), t + r.uniform(.07, .1), .22)
    return y


# ————————————————————————————— HIỆN TƯỢNG, NHẠC CỤ LẺ —————————————————————————————
NGUYEN_AM = {"a": (760, 1250, 2600), "e": (480, 1850, 2550), "i": (310, 2250, 3000), "o": (480, 860, 2450), "u": (340, 760, 2350)}


@tieng("thi-tham", "Thì thầm không lời", "hieu-ung", "hien-tuong", -27,
       "Chỉ có hơi qua miệng với nguyên âm ngẫu nhiên; không phải giọng người thật và không thành từ nào", ts=dict(luc=.5, dai=1.8))
def thi_tham(ts, seed):
    d = max(.4, ts["dai"])
    n = mau(d)
    r = rng(seed)
    y = np.zeros(n + SR)
    t = .03
    while t < d - .12:
        a = r.uniform(.11, .24)
        f1 = NGUYEN_AM["aeiou"[r.integers(5)]]
        f2 = NGUYEN_AM["aeiou"[r.integers(5)]]
        m = mau(a)
        x = on(a, int(r.integers(1 << 30)))
        u = np.linspace(0, 1, m)
        am = sum(g * (bang(x, p * 1.08, 7) * (1 - u) + bang(x, q * 1.08, 7) * u) for p, q, g in zip(f1, f2, (.8, 1, .7)))
        am = am / (np.abs(am).max() + 1e-9) * np.sin(np.pi * u) ** .8
        dat(y, am, t, r.uniform(.5, 1))
        if r.random() < .55:   # phụ âm xát mở đầu
            b = r.uniform(.04, .09)
            xat = bang(on(b, int(r.integers(1 << 30))), r.choice([3600, 5200, 6800]), 2.2)
            dat(y, xat / np.abs(xat).max() * np.sin(np.pi * np.linspace(0, 1, len(xat))), t - b * .5, r.uniform(.25, .6))
        t += a * r.uniform(.75, 1.05) + (r.uniform(.12, .3) if r.random() < .22 else 0)
    y = y[:n]
    return (y + loc(on(d, seed + 4), 5000, 700) * .02) * vao_ra(n, .08, .2)


@tieng("ha-thanh", "Hạ thanh", "hieu-ung", "hien-tuong", -24,
       "Khối trầm 32–46 Hz dâng rồi lui, kèm bội âm 90–180 Hz để loa nhỏ còn cảm được; đỉnh được khống chế", ts=dict(luc=.5, dai=4))
def ha_thanh(ts, seed):
    d = max(.8, ts["dai"])
    n = mau(d)
    r = rng(seed)
    f = troi(n, .7, seed, 34, 40)
    pha = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(pha) + .5 * np.sin(1.34 * pha + 1) + .22 * np.sin(3 * pha + 2) + .10 * np.sin(4.02 * pha) + .05 * np.sin(5.03 * pha + r.uniform(0, 6))
    u = np.linspace(0, 1, n)
    return y * np.sin(np.pi * u ** .8) ** 1.4 * troi(n, 1.1, seed + 2, .75, 1)


@tieng("cu-trieu", "Cú trầm", "hieu-ung", "hien-tuong", -15, "Một cú nện trầm mềm đầu, rơi cao độ; dùng thay cho tiếng hét tăng âm", ts=dict(luc=.7))
def cu_trieu(ts, seed):
    t = gio(2.2)
    pha = 2 * np.pi * np.cumsum(38 + 62 * np.exp(-t * 11)) / SR
    y = (np.sin(pha) + .3 * np.sin(2 * pha) + .12 * np.sin(3 * pha)) * np.exp(-t * 2.3) * np.minimum(1, t * 130)
    return y + loc(on(2.2, seed), 420, 60)[:len(t)] * np.exp(-t * 9) * .7


@tieng("hut-gio", "Hút ngược", "hieu-ung", "hien-tuong", -22, "Dâng lên rồi cắt cụt đúng lúc t; đặt ngay trước cú cắt", ts=dict(luc=.6, dai=1.4), moc=lambda d: d["dai"])
def hut_gio(ts, seed):
    d = max(.2, ts["dai"])
    n = mau(d)
    u = np.linspace(0, 1, n)
    x = on(d, seed)
    y = sum(bang(x, f, 1.6) * np.exp(-((u - c) / .3) ** 2) for f, c in ((240, .35), (480, .6), (950, .8), (1900, .97)))
    chuong_ = cong_huong(cham(n, 1.5), [(277, 1.6 * d, 1), (415, 1.3 * d, .7), (739, d, .4)])[::-1]
    return (y * .5 + chuong_ / np.abs(chuong_).max()) * u ** 2.4 * vao_ra(n, .05, .012)


@tieng("day-cang", "Dây kéo căng", "hieu-ung", "nhac-cu", -25, "Một dây thép bị siết: cao độ nhích lên, run ở cuối", ts=dict(luc=.5, dai=2.5))
def day_cang(ts, seed):
    d = max(.5, ts["dai"])
    n = mau(d)
    u = np.linspace(0, 1, n)
    r = rng(seed)
    f = 150 * (1 + .42 * u ** 1.7) * (1 + .004 * np.sin(2 * np.pi * 7 * u * d) * u)
    pha = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * pha * (1 + .0006 * k * k) + r.uniform(0, 6.28)) * (1 / k ** .9) * np.exp(-((k - 2 - 8 * u) / 7) ** 2) for k in range(1, 19))
    co = bang(on(d, seed + 1), 1700, 1.2) * np.clip(1 + loc(on(d, seed + 2), 30) * 14, 0, 3)
    return (y + .18 * co) * (.25 + .75 * u) * vao_ra(n, .15, .1)


@tieng("furin", "Chuông gió furin", "moi-truong", "nhac-cu", -29, "Chuông thủy tinh Nhật: vài tiếng leng lệch nhau, ngân mỏng", ts=dict(luc=.5, so=2))
def furin(ts, seed):
    r = rng(seed)
    so = int(np.clip(ts["so"], 1, 12))
    y = np.zeros(mau(so * .5 + 2.6))
    f0 = r.uniform(2150, 2650)
    t = 0.0
    for _ in range(so):
        k = cham(mau(2.4), .28)
        mode = [(f0 * a * (1 + e), tat, b) for a, tat, b in ((1, 1.9, 1), (2.32, 1.0, .45), (4.05, .5, .2)) for e in (0, .0016)]
        dat(y, cong_huong(k, mode), t, r.uniform(.45, 1))
        t += r.choice([.13, .28, .46]) * r.uniform(.85, 1.2)
    return y


@tieng("mo-go", "Mõ gỗ", "hieu-ung", "nhac-cu", -24, "Mõ rỗng kiểu hyoshigi, gõ khô; so tiếng, nhip giây, dồn=1 thì dồn dập dần", ts=dict(luc=.5, so=1, nhip=.6, don=0))
def mo_go(ts, seed):
    so = int(np.clip(ts["so"], 1, 40))
    r = rng(seed)
    cach = [ts["nhip"] * (.86 ** i if ts["don"] else 1) for i in range(so)]
    y = np.zeros(mau(sum(cach) + .5))
    t = 0.0
    for c in cach:
        k = cham(mau(.35), .7)
        dat(y, cong_huong(k, [(690, .09, 1), (1610, .05, .6), (2950, .03, .35), (4600, .015, .15)]), t, r.uniform(.88, 1))
        t += max(.05, c)
    return y


@tieng("u-tai", "Ù tai", "hieu-ung", "hien-tuong", -33, "Tiếng rít mảnh trong tai sau cú sốc, nhạt dần; dùng cho âm thanh chủ quan", ts=dict(luc=.5, dai=3))
def u_tai(ts, seed):
    d = max(.5, ts["dai"])
    t = gio(d)
    y = np.sin(2 * np.pi * 3320 * t) + .35 * np.sin(2 * np.pi * 3352 * t * 1.5 + 1)
    return y * np.exp(-t * 1.6 / d * 1.5) * vao_ra(len(t), .25, .6)


@tieng("xuong-rac", "Khớp kêu răng rắc", "hieu-ung", "hien-tuong", -26, "Khớp cổ, khớp tay xoay quá mức: chùm tiếng rắc khô, không máu me", ts=dict(luc=.5, dai=.8))
def xuong_rac(ts, seed):
    d = max(.15, ts["dai"])
    r = rng(seed)
    y = np.zeros(mau(d + .2))
    t = 0.0
    while t < d:
        m = mau(.1)
        b = cong_huong(cham(m, r.uniform(.25, .6)), [(f * r.uniform(.8, 1.2), tt, a) for f, tt, a in
                       ((310, .02, .9), (900, .014, 1), (1900, .01, .9), (3600, .007, .5))])
        dat(y, b, t, r.uniform(.25, 1) ** 1.5)
        t += r.exponential(.055) + .012
    return y


@tieng("hong-rung", "Tiếng rung cổ họng", "hieu-ung", "hien-tuong", -27, "Chuỗi tiếng nứt chậm trong họng rỗng, không phải giọng người thật; dai giây", ts=dict(luc=.5, dai=1.6))
def hong_rung(ts, seed):
    d = max(.3, ts["dai"])
    n = mau(d)
    k = dinh_truot(n, noi([0, d * .3, d], [34, 21, 11], n) * troi(n, 4, seed, .8, 1.2), .28, seed + 1)
    y = cong_huong(k, [(290, .03, .8), (640, .03, 1), (1180, .022, .8), (2300, .015, .45), (3300, .01, .25)])
    return y * vao_ra(n, .04, .2) + loc(on(d, seed + 2), 2600, 500)[:n] * .004


@tieng("xe-giay", "Giấy shoji rách", "hieu-ung", "do-vat", -24, "Giấy cửa bị xé chậm: sợi giấy đứt liên tiếp", ts=dict(luc=.5, dai=.9))
def xe_giay(ts, seed):
    d = max(.2, ts["dai"])
    n = mau(d)
    u = np.linspace(0, 1, n)
    k = dinh_truot(n, 260 + 700 * np.sin(np.pi * u) ** .7, .9, seed)
    y = cong_huong(k, [(900, .006, .5), (1900, .005, .9), (3600, .004, 1), (6200, .003, .8)])
    return (y + loc(on(d, seed + 1), 9000, 2500) * .05) * np.clip(troi(n, 11, seed + 2, .05, 1.1), 0, 1) * vao_ra(n, .02, .06)


# ————————————————————————————— NỀN LẶP —————————————————————————————
# Trả stereo một vòng. Nhiễu dựng trong miền tần số, sự kiện quấn đầu đuôi, nên chỗ nối không tồn tại.
def nen(ma, ten, dai_vong, muc, mo):
    def bo(ham):
        KHO[ma] = dict(id=ma, ten=ten, nhom="moi-truong", loai="nen-lap", muc=muc, mo=mo, ts=dict(dai=dai_vong), moc=0.0,
                       kieu="nen", ham=ham, dai_vong=dai_vong, phu=())
        return ham
    return bo


# ————————————————————————————— BỔ SUNG THEO KHO KỸ THUẬT —————————————————————————————
@tieng("co-nhe", "Cọ nhẹ", "hieu-ung", "co-the", -36, "Một cái cọ rất khẽ của vải hoặc da lên đồ vật, không rõ là gì", ts=dict(luc=.3, dai=.35))
def co_nhe(ts, seed):
    d = max(.1, ts["dai"])
    n = mau(d)
    x = bang(on(d, seed), 1700, .9) + .5 * loc(on(d, seed + 1), 900, 250)
    gai = np.clip(loc(on(d, seed + 2), 70) * 9, .1, 2.2)
    return x * gai * np.sin(np.pi * np.linspace(0, 1, n) ** .7) ** 1.5


@tieng("tay-cham", "Bàn tay đặt lên vật", "dong-bo", "co-the", -38, "Lòng bàn tay áp vào tường, kính, vai: bịch rất khẽ rồi da miết", ts=dict(luc=.4))
def tay_cham(ts, seed):
    y = np.zeros(mau(.4))
    dat(y, cong_huong(cham(mau(.2), 4.5) + .1 * cham(mau(.2), 1.2), [(105, .05, .8), (190, .045, 1), (360, .03, .8), (720, .018, .5)]), 0, 3)
    return dat(y, loc(on(.18, seed), 3200, 500) * np.sin(np.pi * np.linspace(0, 1, mau(.18))) ** 2, .03, .035)


@tieng("go-ngon", "Gõ bằng đầu ngón", "dong-bo", "co-the", -30, "Móng và đầu ngón gõ khẽ lên gỗ; so lần, nhip là giây giữa hai lần", ts=dict(luc=.3, so=1, nhip=.28))
def go_ngon(ts, seed):
    return _go(ts, seed, [(210, .035, .5), (430, .03, .8), (880, .024, 1), (1650, .018, .9), (2900, .012, .6), (4600, .008, .3)], .9, .5)


@tieng("keo-ghe", "Kéo ghế", "dong-bo", "do-vat", -25, "Chân ghế gỗ miết sàn: rung bần bật rồi bật tiếng kêu ngắn; dai giây", ts=dict(luc=.5, dai=.9))
def keo_ghe(ts, seed):
    d = max(.25, ts["dai"])
    n = mau(d)
    u = np.linspace(0, 1, n)
    toc = np.sin(np.pi * u ** .8) ** .7 * troi(n, 7, seed, .6, 1.2)
    k = cong_huong(dinh_truot(n, 34 + 70 * toc, .3, seed), [(150, .06, .8), (285, .05, 1), (520, .04, .9), (940, .03, .7), (1700, .02, .4)])
    ma = bang(on(d, seed + 1), 1100, 1.1) * .25
    return (k / (np.abs(k).max() + 1e-9) + ma) * toc * vao_ra(n, .03, .09)


@tieng("lan-go", "Vật gỗ lăn", "dong-bo", "do-vat", -28, "Vật tròn lăn trên ván: rầm rì, lộc cộc qua khe; dai giây, chậm dần", ts=dict(luc=.5, dai=2.5))
def lan_go(ts, seed):
    d = max(.4, ts["dai"])
    n = mau(d)
    toc = (1 - np.linspace(0, 1, n)) ** .7
    k = cong_huong(dinh_truot(n, 6 + 26 * toc, .25, seed), [(160, .04, .9), (330, .035, 1), (610, .028, .8), (1150, .02, .5)])
    nen_ = loc(on(d, seed + 1), 900, 90) * np.clip(1 + loc(on(d, seed + 2), 25, 3) * 8, .2, 2)
    return (k / (np.abs(k).max() + 1e-9) * .8 + nen_ * .25) * (.15 + toc) * vao_ra(n, .05, .2)


@tieng("vo-go", "Gỗ vỡ", "hieu-ung", "do-vat", -15, "Thanh gỗ gãy: nứt một loạt rồi vỡ, mảnh vụn rơi theo", ts=dict(luc=.9), moc=.05)
def vo_go(ts, seed):
    r = rng(seed)
    y = np.zeros(mau(1.3))
    for i in range(9):
        dat(y, _go_ket(.09, seed + i, np.full(mau(.09), 190.0), [(620, .02, 1), (1400, .014, .9), (2900, .008, .6)]), r.uniform(0, .05) + .004 * i, .25)
    dat(y, cong_huong(cham(mau(.5), 1.1) + .4 * cham(mau(.5), .35), [(140, .09, .8), (290, .07, 1), (560, .05, 1), (1050, .03, .9), (2100, .02, .7), (3800, .012, .4)]), .05, 3)
    dat(y, loc(on(.12, seed + 20), 7000, 500) * np.exp(-gio(.12) * 45), .05, .3)
    for i in range(8):
        dat(y, cong_huong(cham(mau(.1), .6), [(r.uniform(500, 2600), .02, 1)]), .25 + i * .08 + r.uniform(0, .06), r.uniform(.1, .45) * .8 ** i)
    return y


@tieng("sam", "Sấm", "hieu-ung", "moi-truong", -16, "Sét xé rồi ầm lăn dài; gan=0..1 càng gần càng có tiếng xé", ts=dict(luc=.8, dai=5, gan=.4))
def sam(ts, seed):
    d = max(1.5, ts["dai"])
    n = mau(d)
    t = gio(d)[:n]
    r = rng(seed)
    bao_ = sum(a * np.clip((t - c) / .05, 0, 1) * np.exp(-np.maximum(0, t - c) / v) for c, a, v in
               [(.0, 1, d * .16)] + [(r.uniform(.25, d * .5), r.uniform(.3, .8), r.uniform(.3, d * .18)) for _ in range(5)])
    am_ = loc(on(d, seed), 190 + 160 * ts["gan"], 32) * 2.2 + .35 * loc(on(d, seed + 1), 900, 150)
    xe = loc(on(d, seed + 2), 7000, 700) * np.clip(loc(on(d, seed + 3), 90) * 9, 0, 3) * np.exp(-t * 9) * ts["gan"]
    return (am_ * bao_ * troi(n, 3, seed + 4, .6, 1.2) + xe * .8) * vao_ra(n, .01, min(1, d * .25))


@tieng("xe-qua", "Xe chạy qua ngoài đường", "moi-truong", "moi-truong", -31, "Lốp và máy lướt qua sau vách, trầm dần khi đi xa; dai giây", ts=dict(luc=.5, dai=6))
def xe_qua(ts, seed):
    d = max(1.5, ts["dai"])
    n = mau(d)
    u = np.linspace(-1, 1, n)
    gan = 1 / (1 + (u * 4) ** 2)
    f = 62 * (1 - .07 * np.tanh(u * 5))   # Doppler: qua mặt thì tụt cao độ
    may = sum(a * np.sin(2 * np.pi * k * np.cumsum(f) / SR + k) for k, a in ((1, 1), (2, .8), (3, .4), (4, .25)))
    lop = loc(on(d, seed), 1500, 180) * .9 + loc(on(d, seed + 1), 480, 90)
    return (lop + may * .35) * gan * vao_ra(n, .4, .5)


@tieng("dien-cup", "Mất điện", "hieu-ung", "dien", -25, "Rơ le nhả, tiếng ù của cả nhà tụt xuống rồi tắt", ts=dict(luc=.6))
def dien_cup(ts, seed):
    d = 1.1
    n = mau(d)
    t = gio(d)[:n]
    f = 120 * np.exp(-t * 1.6)
    u = sum(a * np.sin(2 * np.pi * k * np.cumsum(f) / SR) for k, a in ((1, 1), (2, .6), (3, .35), (5, .15))) * np.exp(-t * 3.4)
    y = u * .35 * np.minimum(1, t / .01)
    return dat(y, _lach(seed, 1.3, .5), 0, 1.2)


@tieng("dien-len", "Có điện lại", "hieu-ung", "dien", -27, "Rơ le đóng, tiếng ù dâng lên, đèn kêu lách tách", ts=dict(luc=.6))
def dien_len(ts, seed):
    d = 1.3
    n = mau(d)
    t = gio(d)[:n]
    u = sum(a * np.sin(2 * np.pi * k * 120 * t) for k, a in ((1, 1), (2, .6), (3, .35), (5, .15)))
    y = u * .22 * np.clip(t / .25, 0, 1) * np.clip((d - t) / .8, 0, 1)
    dat(y, _lach(seed, 1.2, .5), 0, 1.2)
    for i, c in enumerate((.12, .21, .37)):
        dat(y, _lach(seed + 3 + i, .5, .25), c, .5)
    return y


@tieng("khan-kinh", "Lau kính", "dong-bo", "do-vat", -31, "Khăn hoặc lòng tay miết trên mặt kính ẩm, rít ngắn ở cuối đường", ts=dict(luc=.5, dai=.8))
def khan_kinh(ts, seed):
    d = max(.25, ts["dai"])
    n = mau(d)
    u = np.linspace(0, 1, n)
    mem = bang(on(d, seed), 1300, .9) * .5 * np.sin(np.pi * u) ** .8
    f = 620 + 420 * u + 60 * troi(n, 8, seed + 1, -1, 1)
    rit = np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return mem + rit * .10 * np.clip((u - .55) / .2, 0, 1) * np.clip((1 - u) / .1, 0, 1) * np.clip(troi(n, 25, seed + 2, -.3, 1), 0, 1)


@tieng("bui-roi", "Bụi rơi từ trần", "moi-truong", "do-vat", -40, "Vữa và bụi lạo xạo rơi xuống sàn", ts=dict(luc=.4, dai=1.2))
def bui_roi(ts, seed):
    d = max(.3, ts["dai"])
    r = rng(seed)
    y = np.zeros(mau(d + .1))
    for _ in range(int(70 * d)):
        q = gio(.02)
        dat(y, np.sin(2 * np.pi * r.uniform(1800, 5200) * q) * np.exp(-q * r.uniform(250, 600)), d * r.beta(1.4, 2.6), r.uniform(.05, 1) ** 2)
    return y


@tieng("chia-cham", "Chìa chạm ổ khóa", "dong-bo", "cua", -28, "Mũi chìa trượt quanh lỗ khóa, chùm chìa lách cách", ts=dict(luc=.5))
def chia_cham(ts, seed):
    r = rng(seed)
    y = np.zeros(mau(.7))
    for i in range(6):
        b = cong_huong(cham(mau(.2), .25), [(r.uniform(2300, 2700), .05, .8), (r.uniform(3900, 4700), .06, 1), (r.uniform(6100, 7200), .04, .6)])
        dat(y, b, .01 + i * .07 + r.uniform(0, .04), r.uniform(.25, 1) * .85 ** i)
    return dat(y, loc(on(.16, seed + 1), 5200, 1600) * np.sin(np.pi * np.linspace(0, 1, mau(.16))), .03, .05)


@tieng("nhac-may", "Nhấc máy", "dong-bo", "do-vat", -29, "Ống nghe rời giá: nhựa chạm, lẫy bật lên", ts=dict(luc=.5))
def nhac_may(ts, seed):
    y = np.zeros(mau(.5))
    nhua = [(480, .03, .8), (1050, .025, 1), (1900, .018, .7), (3100, .01, .4)]
    dat(y, cong_huong(cham(mau(.15), .8), nhua), 0, 1)
    dat(y, cong_huong(cham(mau(.15), .6), nhua), .09, .6)
    return dat(y, _lach(seed, .6, .5), .17, .5)


@tieng("u-tram", "Ù trầm", "moi-truong", "hien-tuong", -34, "Ba âm trầm chồng nhau, trôi rất chậm; goc là tần số gốc (Hz), am2 là mức bậc tám trên (dB), dai giây", ts=dict(luc=.5, dai=6, goc=55, am2=-5.2))
def u_tram(ts, seed):
    d = max(.5, ts["dai"])
    n = mau(d)
    y = np.zeros(n)
    b = 10 ** (ts["am2"] / 20)
    for k, a in ((1, 1), (2, b), (3, b * .455), (4, b * .22)):
        y += a * troi(n, .4, seed + k, .7, 1) * np.sin(2 * np.pi * np.cumsum(ts["goc"] * k * (1 + .004 * troi(n, .3, seed + 9 + k, -1, 1))) / SR + k)
    return y * vao_ra(n, min(3, d * .3), min(2, d * .3))


@tieng("buoc-nuoc", "Bước lội nước", "dong-bo", "buoc-chan", -28, "Bàn chân đặt xuống một lớp nước nông: toé nhẹ, bọt vỡ, rồi nước rút", ts=dict(luc=.5, chan="tran"))
def buoc_nuoc(ts, seed):
    n = mau(.62)
    r = rng(seed)
    t = np.arange(n) / SR
    toe = loc(r.normal(size=n), 7500, 900) * np.exp(-t / .07) * np.clip(t / .006, 0, 1) * (.5 + .5 * ts["luc"])
    rut = loc(r.normal(size=n), 3800, 700) * np.exp(-((t - .24) / .11) ** 2) * .30
    y = toe + rut
    for _ in range(int(16 + 14 * ts["luc"])):   # mỗi bọt là một tiếng vỡ ngắn, tần số vút lên
        a, f, d = r.uniform(.01, .42), r.uniform(700, 2600), r.uniform(.012, .035)
        k = np.maximum(0, t - a)
        y += (t > a) * r.uniform(.15, .6) * np.exp(-k / d) * np.sin(2 * np.pi * f * k * (1 + 2.2 * k / .1))
    return y


def _nhu(goc, **mac):
    """Tên khác của một tiếng đã có, với tham số mặc định riêng."""
    k = KHO[goc]
    return lambda ts, seed: k["ham"]({**k["ts"], **mac, **ts}, seed)


# kho kỹ thuật gọi các tên này; mỗi dòng là một tiếng có sẵn, chỉnh tham số cho đúng việc
tieng("ban-le", "Bản lề kêu", "dong-bo", "cua", -29, "Như ban-le-rit, ngắn", ts=dict(luc=.4, dai=.7, goc=8), moc=KHO["ban-le-rit"]["moc"])(_nhu("ban-le-rit"))
tieng("cua-dap", "Cửa đập", "hieu-ung", "cua", -12, "Như cua-sap", ts=dict(luc=.9), moc=.12)(_nhu("cua-sap"))
tieng("khoa-mo", "Mở khóa", "hieu-ung", "cua", -26, "Chốt thụt vào, như khoa-cua", ts=dict(luc=.5), moc=KHO["khoa-cua"]["moc"])(_nhu("khoa-cua"))
tieng("khoa-dong", "Khóa cứng", "hieu-ung", "cua", -25, "Vặn mà chốt giữ lại, như rung-tay-nam ngắn", ts=dict(luc=.5, dai=.35))(_nhu("rung-tay-nam"))
tieng("lo-xo-khoa", "Lò xo tay nắm", "hieu-ung", "cua", -32, "Lò xo nén dần khi tay nắm quay, như tay-nam-xoay", ts=dict(luc=.3, dai=1.0))(_nhu("tay-nam-xoay"))
tieng("cach", "Tay nắm bật về", "hieu-ung", "cua", -28, "Như tay-nam-nha", ts=dict(luc=.6))(_nhu("tay-nam-nha"))
tieng("go-ket", "Gỗ kẽo kẹt", "hieu-ung", "do-vat", -30, "Một tiếng kẹt ở cuối nhịp đung đưa, như ghe-ket", ts=dict(luc=.5))(_nhu("ghe-ket"))
tieng("go-vo", "Vật gỗ vỡ", "hieu-ung", "do-vat", -15, "Như vo-go", ts=dict(luc=.9), moc=.05)(_nhu("vo-go"))
tieng("mong-tay-go", "Móng tay bấu gỗ", "hieu-ung", "co-the", -33, "Như co-mong, nhẹ và ngắn", ts=dict(luc=.3, dai=.7))(_nhu("co-mong"))
tieng("tay-cham-tuong", "Tay vịn tường", "dong-bo", "co-the", -38, "Như tay-cham", ts=dict(luc=.4))(_nhu("tay-cham"))
tieng("vai-cham", "Tay đặt lên vai", "hieu-ung", "co-the", -33, "Như tay-cham, mạnh hơn", ts=dict(luc=.6))(_nhu("tay-cham"))
tieng("vai-co-vach", "Áo cọ vách", "hieu-ung", "co-the", -37, "Như vai, kéo dài", ts=dict(luc=.4, dai=1.1))(_nhu("vai"))
tieng("cong-tac", "Bấm công tắc", "dong-bo", "dien", -28, "Như cong-tac-tuong", ts=dict(luc=.5))(_nhu("cong-tac-tuong"))
tieng("cong-tac-nang", "Cầu dao nặng", "hieu-ung", "dien", -23, "Như cong-tac-tuong, nặng tay", ts=dict(luc=1.0))(_nhu("cong-tac-tuong"))
tieng("o-dien-re", "Ổ điện rè", "moi-truong", "dien", -36, "Như den-ron, chập chờn nhiều", ts=dict(luc=.5, dai=3, chap=1))(_nhu("den-ron"))
tieng("cao-tan", "Cao tần của tivi", "moi-truong", "dien", -40, "Như u-tai", ts=dict(luc=.3, dai=6))(_nhu("u-tai"))
tieng("buoc-tran", "Bước chân tầng trên", "hieu-ung", "buoc", -30, "Bước trên ván nghe xuyên qua trần", ts=dict(luc=.7, chan="giay", ket=.6))(
    lambda ts, seed: vat_can.qua(buoc_go_cu(ts, seed), .96))
tieng("tho-ra-run", "Thở ra run", "dong-bo", "co-the", -34, "Như tho-ra, run=1", ts=dict(luc=.6, dai=1.6, run=1))(_nhu("tho-ra"))
tieng("hoi-tac", "Hơi tắc trong họng", "dong-bo", "co-the", -35, "Muốn kêu mà không ra tiếng, như hong-rung ngắn", ts=dict(luc=.3, dai=.5))(_nhu("hong-rung"))
tieng("tho-sau-cua", "Thở sau cửa", "hieu-ung", "co-the", -33, "Hơi thở chậm nghe qua cánh cửa", ts=dict(luc=.5, dai=2.2))(
    lambda ts, seed: vat_can.qua(tho_ra({"run": 0, **ts}, seed), .75))
tieng("tho-sat-tai", "Thở sát tai", "hieu-ung", "co-the", -29, "Như tho-ra, gần và ẩm", ts=dict(luc=.7, dai=1.3))(_nhu("tho-ra"))
tieng("tho-sat-kinh", "Thở lên kính", "hieu-ung", "co-the", -35, "Như tho-ra", ts=dict(luc=.5, dai=1.1))(_nhu("tho-ra"))
tieng("tho-trong", "Thở nghe từ bên trong đầu", "hieu-ung", "co-the", -31, "Nhịp thở của chính mình, nghe bí", ts=dict(luc=.6, so=3, nhip=24))(
    lambda ts, seed: loc(tho_gap(ts, seed), 1300, 120))
tieng("mau-tai", "Mạch đập trong tai", "hieu-ung", "co-the", -28, "Như tim", ts=dict(luc=.6, so=4))(_nhu("tim"))


def _hai_tai(f, seed, chung=.45):
    """Hai tai cùng một không gian: một phần chung, một phần riêng."""
    g, a, b = f(seed), f(seed + 101), f(seed + 202)
    r = (1 - chung) ** .5
    return np.stack([g * chung ** .5 + a * r, g * chung ** .5 + b * r], 1)


@nen("phong-dem", "Phòng ban đêm", 20, -47, "Nền phòng kín ban đêm: hơi trầm của không khí, gần như không có tiếng cao")
def phong_dem(n, seed):
    def f(q):
        x = on_vong(n, q, dai_pho(70, 240, 12, 9)) * troi_vong(n, 5, q + 1, .8, 1)
        return x + .12 * on_vong(n, q + 2, dai_pho(300, 1400, 6, 9))
    return _hai_tai(f, seed)


@nen("nha-ngoai-o", "Nhà ngoại ô", 24, -45, "Trong nhà kiểu Mỹ ban đêm: điều hòa xa, dế ngoài cửa kính, khung nhà thỉnh thoảng tách")
def nha_ngoai_o(n, seed):
    d = n / SR

    def f(q):
        x = on_vong(n, q, dai_pho(85, 300, 12, 9)) * troi_vong(n, 4, q + 1, .85, 1)
        return x + .10 * on_vong(n, q + 2, dai_pho(350, 2200, 6, 9))
    y = _hai_tai(f, seed)
    t = np.arange(n) / SR
    for k, a in ((1, .30), (2, .22), (4, .07)):   # quạt điều hòa, số chu kỳ chẵn theo vòng lặp
        y += a * np.sin(2 * np.pi * round(59.5 * k * d) / d * t + k)[:, None]
    de_ = loc(_de(n, seed + 5, True), 4600, 2500) * .10
    y += np.stack([de_, np.roll(de_, 31)], 1)
    for i, a in ((1, .30), (2, .22)):
        b = go_gian(dict(luc=.5), seed + 20 + i)
        cho = rng(seed + i).uniform(.15 + .45 * i, .4 + .45 * i) * d * .7
        for c, p in ((0, .6), (1, 1)):
            kenh = y[:, c]
            dat_vong(kenh, loc(b / np.abs(b).max(), 1400), cho, a * p * 2)
    return y


@nen("nha-nhat-cu", "Nhà Nhật cũ", 24, -46, "Nhà gỗ vách giấy: gió lọt nhẹ, gỗ co, côn trùng nghe rõ hơn vì vách mỏng")
def nha_nhat_cu(n, seed):
    d = n / SR

    def f(q):
        gio_ = on_vong(n, q, dai_pho(160, 520, 12, 10)) * troi_vong(n, 7, q + 1, .25, 1) ** 1.5
        return on_vong(n, q + 3, dai_pho(75, 210, 12, 9)) * .8 + gio_ * .7
    y = _hai_tai(f, seed)
    de_ = _de(n, seed + 5, True) * .16
    y += np.stack([de_ * .7, np.roll(de_, 27)], 1)
    for i in range(3):
        b = go_gian(dict(luc=.5), seed + 40 + i)
        cho = (i + rng(seed + i).uniform(.2, .8)) / 3 * d
        for c, p in ((0, 1 - .3 * i), (1, .4 + .3 * i)):
            kenh = y[:, c]
            dat_vong(kenh, loc(b / np.abs(b).max(), 2200), cho, .55 * p)
    return y


@nen("mua-ngoai", "Mưa ngoài nhà", 20, -41, "Mưa nghe từ trong phòng: mái và kính chắn bớt tiếng cao, vài giọt gần từ hiên")
def mua_ngoai(n, seed):
    d = n / SR

    def f(q):
        x = on_vong(n, q, dai_pho(240, 1500, 9, 9)) * troi_vong(n, 6, q + 1, .78, 1)
        x += .5 * on_vong(n, q + 2, dai_pho(70, 200, 12, 12))
        r = rng(q + 3)
        for _ in range(int(d * 16)):
            g = gio(.02)
            b = np.sin(2 * np.pi * r.uniform(700, 2300) * g) * np.exp(-g * r.uniform(180, 420)) * np.minimum(1, g * 2500)
            dat_vong(x, b, r.uniform(0, d), r.uniform(.15, 1.1))
        return x
    return _hai_tai(f, seed, .3)


@nen("hanh-lang", "Hành lang dài", 22, -46, "Khoảng rỗng dài: cộng hưởng trầm của lối đi, hơi gió đều, đèn xa")
def hanh_lang(n, seed):
    d = n / SR

    def f(q):
        x = on_vong(n, q, dai_pho(80, 260, 12, 10))
        for c, a in ((96, .5), (143, .4), (191, .3), (287, .16)):   # sóng đứng theo bề ngang, bề cao
            x += a * on_vong(n, q + int(c), lambda f_, c=c: np.exp(-((f_ - c) / (c * .03)) ** 2))
        return x * troi_vong(n, 5, q + 1, .7, 1) + .10 * on_vong(n, q + 2, dai_pho(500, 2600, 6, 9))
    y = _hai_tai(f, seed)
    t = np.arange(n) / SR
    for k, a in ((1, .05), (2, .035), (4, .012)):
        y += a * np.sin(2 * np.pi * round(120 * k * d) / d * t)[:, None]
    return y


@nen("phong-trong", "Phòng trống", 18, -52, "Chỉ còn không khí: dùng khi mọi tiếng quen đã tắt dần")
def phong_trong(n, seed):
    return _hai_tai(lambda q: on_vong(n, q, dai_pho(60, 200, 12, 9)) + .05 * on_vong(n, q + 2, dai_pho(300, 1200, 6, 9)), seed)


@nen("phong-ngay", "Phòng ban ngày", 22, -44, "Phố xa qua cửa đóng, sáng hơn phong-dem một chút")
def phong_ngay(n, seed):
    def f(q):
        x = on_vong(n, q, dai_pho(90, 420, 12, 9)) * troi_vong(n, 7, q + 1, .6, 1)
        return x + .2 * on_vong(n, q + 2, dai_pho(400, 2600, 6, 9)) * troi_vong(n, 4, q + 3, .5, 1)
    return _hai_tai(f, seed)


_vong = {}


def vong(ma, dai, seed=1, bat_dau=0.0):
    """Nền stereo dài `dai` giây, bắt đầu từ giây bat_dau của vòng lặp. Mức tính theo RMS cả vòng (lọc K)."""
    k = KHO[ma]
    if k["kieu"] != "nen":
        raise KeyError(f"'{ma}' không phải tiếng nền lặp")
    khoa = (ma, int(seed))
    if khoa not in _vong:
        n = k["dai_vong"] * SR
        y = k["ham"](n, hat(ma, seed))
        y = y - y.mean(0)
        from dsp import loc_k
        r = np.sqrt((loc_k(np.concatenate([y, y]))[n:] ** 2).sum(1).mean())
        _vong[khoa] = y * 10 ** (k["muc"] / 20) / r
    y = _vong[khoa]
    i = (mau(bat_dau) + np.arange(int(round(dai * SR)))) % len(y)
    return y[i]


def main(a):
    if not a:
        for k in KHO.values():
            print(f"{k['id']:16} {k['nhom']:11} {k['kieu']:6} {k['ten']}")
        return
    import soundfile as sf
    ts = json.loads(a[a.index("--ts") + 1]) if "--ts" in a else {}
    seed = int(a[a.index("--seed") + 1]) if "--seed" in a else 1
    x = tao(a[0], ts, seed)
    sf.write(a[1], x, SR, subtype="PCM_24")
    print(a[1], round(len(x) / SR, 2), "giây")


if __name__ == "__main__":
    main(sys.argv[1:])
