#!/usr/bin/env python3
"""Trộn tiếng một phim.

    python3 am-thanh/tron.py <phim.json> <thư-mục-ra | phim.wav> [--stem]

Ra thư mục: tong.wav (-14 LUFS, đỉnh thật ≤ -1 dBTP), tron.json (số đo, mã lạ, câu thiếu giọng), phu-de.srt khi có lời;
--stem thêm thoai.wav, moi-truong.wav, dong-bo.wav, hieu-ung.wav, nhac.wav, cộng lại đúng bằng tong.wav.
Ra phim.wav: bản tổng ghi đúng tên đó, phần còn lại thành phim.tron.json, phim.srt và thư mục phim.stem/.

Độ to (`vol`, dB): từ -11 trở lên là lệch so với mức tự nhiên của mã, 0 là tự nhiên. Từ -12 trở xuống là mức thật, theo thước
của kho kỹ thuật (-12 cửa đập, -20 kẹt gỗ, -28 tay chạm tường), vì tiếng nhẹ thì mức tự nhiên đã thấp sẵn rồi. Tiếng bộ biên dịch tự
sinh từ chân, cửa, hơi thở luôn là mức thật, xem THANG_MAY. Bước chân, vải, hơi thở có trần nâng riêng, xem TRAN_MAY. Nền: từ -20 trở xuống là LUFS thật. Muốn rõ ràng thì ghi `muc`.

Vật cản (`can`, hoặc `ts.can`): 0..1, 1 là bị cửa đóng che hoàn toàn; [[giây phim, can], ...] khi cửa mở dần;
hoặc mã cửa ("cua1") để tự lấy góc mở của cửa đó trong cảnh.

Mã thoát: 0 xong, 2 xong nhưng có mã tiếng lạ hoặc thiếu file WAV đã khai, 1 lỗi chạy.
"""
import json
import math
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import do as Do
import nhac as M
import tieng as T
import vat_can
import xu_ly
from dinh import bien_dinh, he_so_ham, he_so_tu_dinh, meo
from dsp import SR, hat, loc, mau
from phong import MAC_DINH, PHONG, vang

GOC = pathlib.Path(__file__).resolve().parents[1]
STEM = ("thoai", "moi-truong", "dong-bo", "hieu-ung", "nhac")
MUC_LOI = -20.0          # LUFS của mỗi câu trước khi đưa cả phim về chuẩn
TRAN_LOI = 9.0           # dB, câu thoại chỉ được nâng tới khoảng -11 LUFS; phim còn nhỏ thì nâng phần khác, không ép giọng bẹt ra
# Phim lặng thì để lặng. Trước đây cả phim bị nâng 22-28 dB cho đủ -14 LUFS, nên bước chân, vải, hơi thở to ngang cú đập cửa.
TRAN_NANG = 24.0         # dB, tiếng kể chuyện (người viết đặt) và nhạc; được hơn khi còn dư đỉnh, tức là nâng mà không phải nén
TRAN_MAY = 6.0           # dB, tiếng cơ thể: bước chân, vải, hơi thở, bàn tay chống sàn lúc bò và ngã
# Ngã, bò, trườn làm vải cọ và bàn tay chống liên tiếp: trần mức gốc của từng cú (thước `vol` của bộ biên dịch) trước khi nâng
TRAN_VOL_MAY = {"vai": -26.0, "tay-cham": -16.0, "tho-vao": -23.0, "tho-ra": -23.0}
GAN_MAY = 1.5            # mét: cận cảnh không kéo tiếng cơ thể tự sinh to lên theo máy quay
HON_NEN = 9.0            # dB, lời phải to hơn mọi thứ khác cộng lại ít nhất chừng này trong suốt câu
TRAN_NEN = -34.0         # nền lặp không được vượt mức này trong bản cuối, kẻo khoảng lặng ù lên và lấn lời
TRAN_NEN_LANG = -32.0    # phim không lời: nền được rõ hơn vì không có gì để lấn (chủ kênh xin nâng)
HA_KHI_NOI = {"nhac": 9.0, "moi-truong": 5.0, "dong-bo": 3.0, "hieu-ung": 2.0}   # dB
THANG_KT = -6.0          # `vol` tuyệt đối của kho kỹ thuật đổi sang thước `muc` (kẹt gỗ -20 ↔ -26, tay chạm -28 ↔ -34)
THANG_MAY = -15.0        # `vol` tuyệt đối của bộ biên dịch trừ 15 dB thì trùng thước `muc` trong tieng.py (bước -16 ↔ -31, tay nắm -15 ↔ -30)
DICH, TRAN = -14.0, 0.80  # trần 0,80 = -1,9 dBTP, chừa chỗ cho AAC làm đỉnh nhô lên
# tiếng cơ thể: dù ai đặt cũng chịu trần của tiếng cử động, trừ khi ghi `muc`. Hơi thở kề tai, sau cửa, trên kính là của thực thể nên không tính.
CO_THE = {"vai", "vai-cham", "vai-co-vach", "tho-vao", "tho-ra", "tho-gap", "tho-ra-run", "nin-tho", "nuot-khan", "hoi-tac"}
KHO_TIENG = {"tim", "u-tai", "ha-thanh", "cu-trieu", "hut-gio", "day-cang"}   # nằm trong đầu nhân vật hoặc là nhạc: không vang phòng


def so(x, mac_dinh):
    return mac_dinh if x is None else float(x)


class BanTron:
    def __init__(self, duong):
        """duong: đường dẫn phim.json, hoặc thẳng đối tượng phim."""
        if isinstance(duong, dict):
            self.duong, self.P = GOC / "phim.json", duong
        else:
            self.duong = pathlib.Path(duong).resolve()
            self.P = json.loads(self.duong.read_text(encoding="utf-8"))
        P = self.P
        self.fps = P.get("fps") or 24
        khung = P.get("khung") or sum(s["n"] for s in P.get("phanCanh", []))
        self.dai = khung / self.fps if khung else float(P["dai"])
        self.n = mau(self.dai)
        self.stem = {k: np.zeros((self.n, 2), np.float32) for k in STEM}
        self.nen = np.zeros((self.n, 2), np.float32)
        self.may = {k: np.zeros((self.n, 2), np.float32) for k in STEM}   # phần tự sinh của từng nhóm, có trần nâng riêng
        self.trong = np.zeros((self.n, 2), np.float32)   # tiếng trong đầu nhân vật, không chịu `bus`
        self.gui = {}            # (stem, phòng) → tín hiệu gửi vang, chập một lần cho cả phim
        self.canh_bao = []
        self.ma_la = []
        self.thieu_giong = []
        self.cau = []
        self.im = []

    # ——— giờ ———
    def gio_phim(self, canh, t):
        """Giờ cảnh → giờ phim, theo phân cảnh đầu tiên chứa thời điểm đó."""
        for s in self.P.get("phanCanh", []):
            if s["canh"] == canh and s["tu"] - 1e-6 <= t <= s["den"] + 1e-6:
                return s["k0"] / self.fps + (t - s["tu"]) * self._ti_le(s)
        return None

    def _ti_le(self, s):
        return (s["n"] / self.fps) / max(1e-6, s["den"] - s["tu"])

    # ——— đặt tiếng ———
    def dat(self, stem, x, t, db=0.0, pan=0.0, xa=None, phong=MAC_DINH, uot=1.0, can=0.0, may=False):
        """Đặt một tiếng mono hoặc stereo vào không gian.

        xa: mét tới máy quay. Xa thì nhỏ đi (dịu hơn vật lý để người xem còn nghe), tối đi, và vang chiếm nhiều hơn.
        can: mức bị cửa hoặc tường chắn, một số hoặc mảng theo mẫu. Lọc trước khi gửi vang, nên phòng cũng chỉ dội phần lọt qua được.
        """
        xa = max(.4, so(xa, 1.5))
        cat = vat_can.tran_cao(xa)
        if cat:
            x = loc(x, cat)
        x = vat_can.qua(x, can)
        thang = vat_can.suy_hao(xa)
        x = x * 10 ** (db / 20)
        pan = float(np.clip(pan, -1, 1))
        trai, phai = np.sqrt((1 - pan) / 2) * 2 ** .5, np.sqrt((1 + pan) / 2) * 2 ** .5
        y = np.stack([x * trai, x * phai], 1) if x.ndim == 1 else x * np.array([trai, phai])
        i = int(round(t * SR))
        bo = max(0, -i)
        i = max(0, i)
        m = min(len(y) - bo, self.n - i)
        if m <= 0:
            return
        (self.trong if stem == "trong" else (self.may if may else self.stem)[stem])[i:i + m] += (y[bo:bo + m] * thang).astype(np.float32)
        if phong and uot > 0:
            g = self.gui.setdefault((stem, phong, may), np.zeros((self.n, 2), np.float32))
            # phòng trộn đều hướng: phần gửi vang chỉ giữ một nửa độ lệch trái phải
            giua = y[bo:bo + m].mean(1, keepdims=True)
            g[i:i + m] += ((.5 * y[bo:bo + m] + .5 * giua) * uot * min(1.0, (1.5 / xa) ** .25)).astype(np.float32)

    def _phong(self, v, noi):
        if v in (False, "khong", "kho"):
            return None
        if v is None or v is True:
            return MAC_DINH
        if isinstance(v, str) and v.startswith("rt:"):   # "rt:3.2:45": vang 3,2 giây, phản xạ đầu sau 45 ms
            rt, tre = float(v.split(":")[1]), float((v.split(":") + [6])[2])
            co = min(4.0, max(.6, rt ** .8))
            PHONG.setdefault(v, dict(kich=(5 * co, 6 * co, 2.6 + co), rt=(1.1 * rt, rt, .8 * rt), phan=.8, uot=-7, tre=tre, mo="Phòng khai theo thời gian vang"))
        if v not in PHONG:
            self.canh_bao.append(f"{noi}: kiểu phòng lạ '{v}', dùng {MAC_DINH}")
            return MAC_DINH
        return v

    # ——— vật cản ———
    def duong_can(self, e, t0, dai):
        """Trường `can` của một tiếng → số, hoặc mảng theo mẫu kể từ giờ phim t0."""
        v = e.get("can", (e.get("ts") or {}).get("can"))
        if v is None:
            return None
        if isinstance(v, str):
            try:
                v = float(v)
            except ValueError:
                return self._can_cua(e, v.split(".")[0], t0, dai)
        if isinstance(v, (int, float)):
            return float(np.clip(v, 0, 1))
        K = np.array(v, float)
        return np.interp(t0 + np.arange(0, dai, .01), K[:, 0], K[:, 1]).repeat(SR // 100)

    def _can_cua(self, e, cua, t0, dai):
        """Lấy góc mở (cửa bản lề) hoặc phần mở (cửa trượt) từ track của cửa trong cảnh."""
        C = self.P["canh"].get(e.get("canh") or next(iter(self.P["canh"]), None)) or {}
        vat = (C.get("vat") or {}).get(cua)
        if vat is None:
            self.canh_bao.append(f"am {e['id']} lúc {e['t']}: không có cửa '{cua}' trong cảnh, coi như đóng")
            return 1.0
        track = vat.get("track") or {}
        goc = "goc" in track or "mo" not in track
        K = np.array([k[:2] for k in track.get("goc" if goc else "mo") or [[0, 0]]], float)
        t = t0 + np.arange(0, dai, .01) + (e.get("tCanh", e["t"]) - e["t"])
        g = np.interp(t, K[:, 0], K[:, 1])
        return (vat_can.can_tu_goc(g) if goc else vat_can.can_tu_mo(g)).repeat(SR // 100)

    def _nguoi_dat(self):
        """Khóa của các tiếng do người viết đặt, để phân biệt với tiếng bộ biên dịch tự sinh."""
        ra = set()
        for ma, c in (self.P.get("canh") or {}).items():
            for a in (c.get("am") or []) + [a for h in c.get("hienTuong") or [] for a in h.get("am") or []]:
                # lớp ngã, bò, đỡ nhau tự gắn tiếng vải và bàn tay vào khớp nhân vật: là tiếng cử động, không phải tiếng kể chuyện
                if a["id"] in ("vai", "tay-cham") and a.get("muc") is None and str(a.get("tai", "")).split(".")[0] in (self.P.get("vai") or {}):
                    continue
                ra.add((ma, a["id"], round(a["t"], 2), round(so(a.get("vol"), 0), 2)))
        return ra

    def dat_am(self):
        self.so_tieng = 0
        nguoi = self._nguoi_dat()
        for i, e in enumerate(self.P.get("am") or []):
            ma, ts = e["id"], e.get("ts") or {}
            if ma.startswith("thoai:"):
                self.dat_lai_cau(e)
                continue
            if ma not in T.KHO:
                self.ma_la.append(ma)
                continue
            vol = so(e.get("vol"), 0)
            # có `pc` là do bộ biên dịch ghi; không khớp danh sách người đặt thì là tiếng tự sinh
            tu_sinh = "pc" in e and (e.get("canh"), ma, round(e.get("tCanh", -1), 2), round(vol, 2)) not in nguoi
            # ghi `muc` là cố ý cho nghe rõ (kỹ thuật nuốt khan, tiếng da thịt) nên không ghìm
            may = e.get("muc") is None and (ma in CO_THE or ma.startswith(("buoc-", "tay-cham")) and tu_sinh)
            if may and tu_sinh:
                vol = min(vol, TRAN_VOL_MAY.get(ma, 0))
            # đồ vật bị người chạm (cửa, tay nắm, ghế) là tiếng kể chuyện, nhưng đặt thấp hơn cú do người viết đặt
            muc = vol + THANG_MAY - (0 if may else 8) if tu_sinh else vol + THANG_KT if vol <= -12 else None
            if e.get("muc") is not None:
                muc = float(e["muc"])
            dau = e["t"] - (0 if (e.get("xl") or {}).get("nguoc") else T.moc_cham(ma, ts))
            can = self.duong_can(e, dau, 12)
            ts = {k: v for k, v in ts.items() if k != "can"}
            if can is not None and "can" in T.KHO[ma]["ts"]:
                ts, can = {**ts, "can": can}, None   # mã này tự lọc bên trong
            la = T.tham_so_la(ma, ts)
            if la:
                self.canh_bao.append(f"am {ma} lúc {e['t']}: bỏ qua tham số {la}")
            x = T.tao(ma, ts, hat(self.P.get("seed", 1), i), muc)
            nhom = T.KHO[ma]["nhom"]
            phong = None if ma in KHO_TIENG else self._phong(e.get("vang"), f"am {ma}")
            uot = .5 if ma.startswith(("tho-", "nin-", "nuot-", "vai", "buoc-")) else 1.0
            xl, pan, xa = e.get("xl") or {}, so(e.get("pan"), 0), e.get("xa")
            if may and tu_sinh and xa is not None:
                xa = max(GAN_MAY, so(xa, 1.5))
            x, tu_huong = xu_ly.ap(x, xl, lambda y: vang(y, "phong-trong"), pan)
            if tu_huong:
                pan, xa = 0, 1.5
            self.dat("trong" if xl.get("trong") else nhom, x, dau, vol if muc is None else 0, pan, xa, None if xl.get("trong") else phong, uot, 0 if can is None else can, may)
            self.so_tieng += 1

    def dat_lai_cau(self, e):
        """`thoai:<id>`: phát lại đúng file WAV của một câu, ở chỗ khác, có lọc."""
        c = next((c for c in self.P.get("thoai") or [] if c["id"] == e["id"][6:]), None)
        f = tim_wav((c or {}).get("wav"), self.duong.parent)
        if f is None:
            self.thieu_giong.append(dict(id=e["id"], chu=(c or {}).get("chu"), lyDo="không có câu này" if c is None else "chưa có WAV"))
            return
        x = loc(Do.doc(f, 1)[:, 0], cao=75)
        x = x * 10 ** ((MUC_LOI - Do.lufs(np.r_[np.zeros(SR // 2), x, np.zeros(SR // 2)][:, None].repeat(2, 1))) / 20)
        x, _ = xu_ly.ap(x, e.get("xl") or {})
        self.dat("dong-bo", x, e["t"], so(e.get("vol"), 0), so(e.get("pan"), 0), e.get("xa"), self._phong(e.get("vang"), e["id"]), 1.0, self.duong_can(e, e["t"], 12) or 0)
        self.so_tieng += 1

    def dat_bus(self):
        """Mục `bus` của cảnh: cả thế giới lùi lại, chỉ tiếng trong đầu (`xl.trong`) ở nguyên chỗ."""
        B = []
        for ma, c in (self.P.get("canh") or {}).items():
            for b in c.get("bus") or []:
                t = self.gio_phim(ma, b["t0"])
                if t is not None:
                    B.append((t, t + b["t1"] - b["t0"], float(b.get("giam", 20)), b.get("loc"), float(b.get("vao", .4)), float(b.get("ra", .5))))
        if B:
            for x in (*self.stem.values(), *self.may.values(), *self.gui.values(), self.nen):
                xu_ly.ap_bus(x, B)
        self.stem["hieu-ung"] += self.trong

    def dat_thoai(self):
        for c in self.P.get("thoai") or []:
            t = c.get("tPhim")
            if t is None:
                t = self.gio_phim(c.get("canh"), c["t"])
            f = tim_wav(c.get("wav"), self.duong.parent)
            if t is None or f is None:
                self.thieu_giong.append(dict(id=c["id"], chu=c.get("chu"), lyDo="không nằm trong phân cảnh nào" if t is None else "chưa có WAV" if not c.get("wav") else f"không thấy file {c['wav']}"))
                continue
            x = Do.doc(f, 1)[:, 0]
            x = loc(x, cao=75)
            if c.get("cat"):   # câu bị ngắt giữa chừng: dừng đúng `cat` giây, tắt trong 25 ms
                x = x[:mau(float(c["cat"]))].copy()
                d = min(len(x), mau(.025))
                x[-d:] *= np.linspace(1, 0, d)
            x = x * 10 ** ((MUC_LOI - Do.lufs(np.r_[np.zeros(SR // 2), x, np.zeros(SR // 2)][:, None].repeat(2, 1))) / 20)
            giam = -4.0 if c.get("kieu") == "thi-tham" else 0.0
            self.dat("thoai", x, t, so(c.get("vol"), 0) + giam, so(c.get("pan"), 0) * .6, c.get("xa"),
                     self._phong(c.get("vang"), f"thoại {c['id']}"), .45, so(c.get("can"), 0))
            self.cau.append((c, t, len(x) / SR))

    # ——— nền ———
    def dat_nen(self):
        """Nền khai theo giờ cảnh. Cùng một mã chạy liền qua mọi cú cắt: vòng lặp bám giờ phim, không phát lại từ đầu."""
        h = SR // 100
        k = self.n // h + 2
        cong, ts = {}, {}
        for s in self.P.get("phanCanh") or []:
            ti, dau = self._ti_le(s), s["k0"] / self.fps
            for e in (self.P["canh"].get(s["canh"]) or {}).get("nen") or []:
                a = max(s["tu"], so(e.get("t0"), 0))
                b = min(s["den"], so(e.get("t1"), 1e9))
                if b - a <= 1e-6:
                    continue
                if e["id"] not in T.KHO or (T.KHO[e["id"]]["kieu"] != "nen" and "dai" not in T.KHO[e["id"]]["ts"]):
                    self.ma_la.append(e["id"])
                    continue
                g = cong.setdefault(e["id"], np.zeros(k))
                i, j = (int(round((dau + (x - s["tu"]) * ti) * 100)) for x in (a, b))
                v = so(e.get("vol"), 0)
                x = np.full(max(1, j + (1 if j >= k - 2 else 0) - i), 10 ** ((v - T.KHO[e["id"]]["muc"] if v <= -20 else v) / 20))
                if (e.get("xl") or {}).get("muc"):   # đường tăng giảm của nền, giây kể từ t0 của mục
                    x *= 10 ** (xu_ly.duong(e["xl"]["muc"], a - so(e.get("t0"), 0) + np.arange(len(x)) / 100) / 20)
                g[i:i + len(x)] = x[:max(0, k - i)]
                ts[e["id"]] = e.get("ts") or {}
        w = np.hanning(63)[1:-1]   # nối mượt 0,6 giây, không để lộ chỗ đổi nền
        w /= w.sum()
        im = self._duong_im(k)
        for ma, g in cong.items():
            g = np.convolve(np.pad(g, 30, mode="edge"), w, "valid") * 10 ** (-im / 20)
            if T.KHO[ma]["kieu"] == "nen":
                x = T.vong(ma, self.n / SR, hat(self.P.get("seed", 1), ma))[:self.n]
            else:   # tiếng có `dai` (đèn rè, ù trầm, mưa) cũng làm nền được: sinh một mạch phủ đoạn cần
                co = np.flatnonzero(g > 0)
                t0, t1 = co[0] / 100, (co[-1] + 1) / 100
                x = np.zeros((self.n, 2), np.float32)
                y = T.tao(ma, {**ts[ma], "dai": t1 - t0}, hat(self.P.get("seed", 1), ma))
                y = np.pad(y if y.ndim == 2 else y[:, None].repeat(2, 1), ((0, self.n), (0, 0)))
                i = mau(t0) if t0 else 0
                x[i:] = y[:self.n - i]
            self.nen += (x * np.interp(np.arange(self.n), np.arange(k) * h, g)[:, None]).astype(np.float32)
        self.ma_nen = list(cong)

    def _duong_im(self, k):
        """Số dB nền bị hạ ở từng bước 10 ms, do các đoạn im-lang."""
        im = np.zeros(k)
        for t0, t1, ha in self.im:
            t = np.arange(k) / 100
            im = np.maximum(im, ha * np.clip(np.minimum((t - t0) / .12 + 1, (t1 - t) / .5 + 1), 0, 1))
        return im

    # ——— nhạc ———
    def dat_nhac(self):
        for i, e in enumerate(self.P.get("nhac") or []):
            if e["id"] not in M.KHO:
                self.ma_la.append(e["id"])
                continue
            a, b = float(e["t0"]), min(float(e["t1"]), self.dai)
            if b <= a:
                continue
            if e["id"] == "im-lang":
                self.im.append((a, b, so((e.get("ts") or {}).get("ha"), 15)))
                continue
            x = M.soan(e["id"], b - a, hat(self.P.get("seed", 1), "nhac", i), e.get("ts"))
            x, _ = xu_ly.ap(x, e.get("xl") or {}, None, so((e.get("xl") or {}).get("pan"), 0))
            self.dat("nhac", x, a, so(e.get("vol"), 0), 0, None, None)
        if self.im:
            t = np.arange(self.n) / SR
            for a, b, _ in self.im:
                self.stem["nhac"] *= (1 - np.clip(np.minimum((t - a) / .12 + 1, (b - t) / .5 + 1), 0, 1))[:, None].astype(np.float32)

    # ——— hạ khi có lời ———
    def ha_theo_loi(self):
        loi = self.stem["thoai"]
        h = SR // 100
        k = self.n // h
        if not self.cau or k < 2:
            return
        e = 10 * np.log10((loi[:k * h] ** 2).mean(1).reshape(k, h).mean(1) + 1e-12)
        co = np.clip((e + 46) / 14, 0, 1)
        co = np.maximum.reduce([np.roll(np.r_[co, np.zeros(30)], -j)[:k] for j in (0, 5, 10, 15)])   # hạ trước lời 150 ms
        g, v = np.zeros(k), 0.0
        for i, x in enumerate(co):
            v += (x - v) * (.18 if x > v else .022)   # xuống khoảng 60 ms, trả lại khoảng nửa giây
            g[i] = v
        g = np.interp(np.arange(self.n), (np.arange(k) + .5) * h, g)[:, None]
        for ten, db in HA_KHI_NOI.items():
            for s in (self.stem, self.may):
                s[ten] *= (10 ** (-db * g / 20)).astype(np.float32)
        self.nen *= (10 ** (-HA_KHI_NOI["moi-truong"] * g / 20)).astype(np.float32)

    def giu_ro_loi(self, tho):
        """Câu nào vẫn bị lấn sau khi nâng mức thì hạ riêng phần còn lại quanh câu đó."""
        if not self.cau:
            return tho
        h = SR // 100
        k = self.n // h + 2
        ha = np.zeros(k)
        khac = sum(v for ten, v in tho.items() if ten != "thoai")
        for c, t, d in self.cau:
            i, j = mau(max(t, 1e-9)), min(self.n, mau(t + d))
            if j - i < 480:
                continue
            hon = 10 * np.log10(((tho["thoai"][i:j] ** 2).mean() + 1e-12) / ((khac[i:j] ** 2).mean() + 1e-12))
            thieu = float(np.clip(HON_NEN - hon, 0, 16))
            ha[i // h:j // h + 1] = np.maximum(ha[i // h:j // h + 1], thieu)
        if not ha.any():
            return tho
        # xuống trước câu 0,2 giây, lên lại trong nửa giây
        w = np.hanning(43)[1:-1]
        ha = np.convolve(np.pad(np.maximum.reduce([np.roll(ha, j) for j in range(-20, 21, 5)]), 20, mode="edge"), w / w.sum(), "valid")
        g = 10 ** (-np.interp(np.arange(self.n), np.arange(k) * h, ha) / 20)[:, None].astype(np.float32)
        return {ten: v if ten == "thoai" else v * g for ten, v in tho.items()}

    # ——— đưa về chuẩn ———
    def chuan(self):
        """Tìm một mức chung cho cả phim. Tiếng va chạm được giữ đỉnh riêng bằng cửa sổ ngắn, nên cú gõ không kéo nền tụt theo."""
        while self.gui:
            (stem, phong, may), x = self.gui.popitem()
            (self.may if may else self.stem)[stem] += vang(x, phong)[:self.n].astype(np.float32)
        duoi = mau(min(.25, self.dai / 4))
        tat = np.linspace(1, 0, duoi)[:, None] ** 1.5
        dau = np.linspace(0, 1, mau(.005))[:, None]
        for x in (*self.stem.values(), *self.may.values(), self.nen):
            x[-duoi:] *= tat
            x[:len(dau)] *= dau
        muc = {k: dict(tran=TRAN * .97, cua=.06 if k in ("nhac", "thoai") else .016) for k in STEM if k != "moi-truong"}
        dinh = {k: bien_dinh(self.stem[k]) for k in muc}
        dinh_may = {k: bien_dinh(v) for k, v in self.may.items() if v.any()}
        tran_nen = TRAN_NEN if self.P.get("thoai") else TRAN_NEN_LANG
        nen90 = np.percentile(Do.tuc_thoi(self.nen), 90) if self.ma_nen else -99.0

        self.tho_may = {}

        def dung(db):
            """Bản trộn ở mức nâng db: nền có trần riêng, lời có trần riêng, từng nhóm được giữ đỉnh."""
            g = {k: 10 ** ((min(db, TRAN_LOI) if k == "thoai" else db) / 20) for k in STEM}
            ra = {}
            for k in STEM:
                hs = np.float32(1)
                if k in muc:
                    d = dinh[k] * g[k]
                    if k in ("dong-bo", "hieu-ung"):
                        # quá trần trên 12 dB thì hạ cả cú như vặn nhỏ, để cú sập vẫn còn đầu đanh và đuôi tắt
                        cham_ = he_so_tu_dinh(d, 4 * TRAN, .5)
                        hs = cham_ * he_so_tu_dinh(d * cham_, **muc[k])
                    else:
                        hs = he_so_tu_dinh(d, **muc[k])
                    hs = hs[:, None]
                ra[k] = self.stem[k] * np.float32(g[k]) * hs
                if k in dinh_may:
                    gm = 10 ** (min(db, TRAN_MAY) / 20)
                    self.tho_may[k] = self.may[k] * np.float32(gm) * he_so_tu_dinh(dinh_may[k] * gm, TRAN * .97, .016)[:, None]
                    ra[k] = ra[k] + self.tho_may[k]
            ra["moi-truong"] = ra["moi-truong"] + self.nen * np.float32(10 ** (min(db, tran_nen - nen90) / 20))
            return self.giu_ro_loi(ra), g

        nang = max(TRAN_NANG, 20 * math.log10(TRAN * .9 / max(1e-6, *(float(v.max()) for v in dinh.values()))))
        db = min(nang, DICH - max(-60.0, Do.lufs(sum(self.stem.values()) + sum(self.may.values()) + self.nen)))
        cu = None
        for lan in range(14):
            tho = tong = None   # nhả bản cũ trước khi dựng bản mới
            tho, g = dung(db)
            tong = sum(tho.values())
            # lúc dò chỉ nhìn đỉnh mẫu cho nhanh; bản chốt bên dưới mới nội suy tìm đỉnh thật
            I = Do.lufs(tong * he_so_tu_dinh(np.abs(tong).max(1), TRAN * .99)[:, None])
            if abs(I - DICH) < .1 or (db >= nang and I < DICH):   # phim lặng: dừng ở trần nâng, không ép tới -14
                break
            # càng ép đỉnh thì nâng 1 dB càng được ít; đoán bước sau theo độ dốc vừa đo
            doc = np.clip((I - cu[1]) / (db - cu[0]), .25, 1) if cu and abs(db - cu[0]) > .05 else .85
            cu = (db, I)
            db = min(nang, db + float(np.clip((DICH - I) / doc, -12, 12)))
        hs = he_so_ham(tong, TRAN)[:, None]
        giam_nen = min(0.0, tran_nen - nen90 - db) if self.ma_nen else 0.0
        truoc = {k: dinh[k].max() * g[k] for k in muc}
        self.tho = {k: (v * hs).astype(np.float32) for k, v in tho.items()}
        self.tong = tong * hs
        self.so_lieu = dict(tangChung=round(db, 1), nenHaThem=round(giam_nen, 1),
                            giuDinhTong=round(float(-20 * np.log10(hs.min())), 1),
                            giuDinhStem={k: round(float(20 * np.log10(max(1, truoc[k] / (TRAN * .97)))), 1) for k in truoc},
                            meoTong=round(max(meo(tong[i:i + 30 * SR, 0].astype(float), self.tong[i:i + 30 * SR, 0].astype(float)) for i in range(0, max(1, self.n - SR), 30 * SR)), 1) if hs.min() < .999 and self.n > SR else None)

    def do_cu_dong(self):
        """Độ to 400 ms của từng bước chân, tiếng vải, hơi thở trong bản cuối, đo riêng phần cử động nên không lẫn tiếng khác."""
        T_, ra = Do.tuc_thoi(sum(self.tho_may.values())) if self.tho_may else [], {}
        nhip = len(T_) / max(self.dai, 1e-6)
        for e in self.P.get("am") or []:
            k = "buoc" if e["id"].startswith("buoc") else "vai" if e["id"].startswith("vai") else "tho" if e["id"] in CO_THE else "tay" if e["id"] == "tay-cham" and "pc" in e else None
            if k and len(T_):
                i = int(e["t"] * nhip)
                ra.setdefault(k, []).append(float(np.max(T_[max(0, i - 1):i + int(.45 * nhip) + 1], initial=-99)))
        return {k: dict(n=len(v), giua=round(float(np.median(v)), 1), toNhat=round(max(v), 1)) for k, v in ra.items()}

    def chay(self):
        self.dat_thoai()
        self.dat_am()
        self.dat_nhac()
        self.dat_nen()
        self.dat_bus()
        self.ha_theo_loi()
        self.chuan()
        return self

    def ghi(self, ra, stem=False):
        import soundfile as sf
        ra = pathlib.Path(ra)
        if ra.suffix.lower() == ".wav":
            tong, so_do, srt, thu_muc = ra, ra.with_suffix(".tron.json"), ra.with_suffix(".srt"), ra.with_suffix(".stem")
        else:
            tong, so_do, srt, thu_muc = ra / "tong.wav", ra / "tron.json", ra / "phu-de.srt", ra
        tong.parent.mkdir(parents=True, exist_ok=True)
        sf.write(tong, self.tong, SR, subtype="PCM_24")
        for k in STEM:
            f = thu_muc / f"{k}.wav"
            if stem:
                thu_muc.mkdir(exist_ok=True)
                sf.write(f, self.tho[k], SR, subtype="PCM_24")
            elif f.exists():
                f.unlink()   # stem của lần trộn cũ không khớp bản mới
        b = Do.ebur128(tong)
        con = self.tong - self.tho["thoai"]

        def rms(x):
            return float(10 * np.log10((np.asarray(x, float) ** 2).mean() + 1e-12))
        cau = []
        for c, t, d in self.cau:
            i, j = mau(max(t, 1e-9)), min(self.n, mau(t + d))
            if j - i > 480:
                cau.append(dict(id=c["id"], tPhim=round(t, 3), dai=round(d, 3), honNen=round(rms(self.tho["thoai"][i:j]) - rms(con[i:j]), 1)))
        r = dict(ma=self.P.get("ma"), giay=round(self.n / SR, 3), **b, **self.so_lieu, soTieng=self.so_tieng, cuDong=self.do_cu_dong(), nen=self.ma_nen,
                 imLang=[[round(a, 2), round(b_, 2)] for a, b_, _ in self.im], thoai=cau,
                 cauKhoNghe=[c["id"] for c in cau if c["honNen"] < 6], thieuGiong=self.thieu_giong,
                 maLa=sorted(set(self.ma_la)), canhBao=self.canh_bao, nghe="CHƯA NGHE")
        so_do.write_text(json.dumps(r, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        if self.cau:
            from khau import viet_srt
            srt.write_text(viet_srt([(t, t + d, c["chu"]) for c, t, d in self.cau]), encoding="utf-8")
        return r


def tim_wav(w, goc):
    """wav có thể ghi tương đối theo phim.json, theo gốc kho, hoặc tuyệt đối."""
    if not w:
        return None
    for f in (pathlib.Path(w), goc / w, GOC / w):
        if f.is_file():
            return f
    return None


def main(a):
    o = [x for x in a if not x.startswith("--")]
    if len(o) != 2:
        print(__doc__, file=sys.stderr)
        return 1
    r = BanTron(o[0]).chay().ghi(o[1], "--stem" in a)
    print(json.dumps({k: v for k, v in r.items() if k not in ("thoai",)}, ensure_ascii=False))
    for m in r["maLa"]:
        print(f"LỖI: không có mã tiếng '{m}'", file=sys.stderr)
    hong = [x for x in r["thieuGiong"] if x["lyDo"].startswith("không")]
    for x in hong:
        print(f"LỖI: thoại {x['id']}: {x['lyDo']}", file=sys.stderr)
    return 2 if r["maLa"] or hong else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
