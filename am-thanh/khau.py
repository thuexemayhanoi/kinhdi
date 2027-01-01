#!/usr/bin/env python3
"""Khẩu hình từ tiếng thật và chữ, kèm phụ đề SRT.

    khau_hinh(x, sr, chu, ngon_ngu, am_vi) → [[t, mo, rong, tron]]   30 mẫu mỗi giây, t tính từ đầu câu
    python3 am-thanh/khau.py cau.wav "Hello? Is someone in there?" en ["âm vị IPA"]

Cách làm: tách câu thành chuỗi âm vị, căn chuỗi đó vào tiếng bằng quy hoạch động có ràng buộc độ dài. Mỗi
khung 10 ms được so bốn đặc trưng với âm vị: độ to, tiếng gió cao (s, sh, ch), độ mở (F1) và độ trước (F2).
Nhờ vậy miệng khép đúng lúc có m/b/p và chúm đúng lúc có o/u/w, chứ không chỉ há theo độ to.

Bảng khẩu hình tiếng Việt chuyển thể từ hoathinh/phim/may/khau_hinh.py (cùng chủ).
"""
import json
import re
import sys
import unicodedata

import numpy as np
from scipy.ndimage import gaussian_filter1d
from scipy.signal import resample_poly

MAU_GIAY = 30
LANG = "_"


def _na(mo, rong, tron, f1, f2, d=.085):
    """Một nguyên âm."""
    return (mo, rong, tron, 1.0, -.6, f1, f2, d)


# âm vị → (mở, rộng, tròn, độ to, gió cao, F1, F2, giây chuẩn). Độ to 0..1; gió, F1, F2 trong -1..1
AM = {
    "a": _na(.88, .15, 0, 1, 0), "ɑ": _na(.9, .05, .05, 1, -.6), "æ": _na(.82, .45, 0, .9, .5), "ʌ": _na(.6, .1, 0, .6, -.1, .065),
    "ɐ": _na(.5, .1, 0, .5, 0, .05), "ə": _na(.36, .1, 0, .1, 0, .045), "ɛ": _na(.58, .42, 0, .5, .5), "e": _na(.48, .55, 0, .1, .7),
    "ɪ": _na(.3, .6, 0, -.4, .7, .06), "i": _na(.24, .82, 0, -.9, 1), "ᵻ": _na(.28, .5, 0, -.5, .6, .05), "ɔ": _na(.66, 0, .62, .6, -.8),
    "o": _na(.5, 0, .8, .1, -.9), "ʊ": _na(.3, 0, .7, -.4, -.7, .06), "u": _na(.22, 0, 1, -.8, -.9), "ɯ": _na(.24, .15, .35, -.7, -.2, .06),
    "ɜ": _na(.42, .05, .3, .1, -.2, .1), "ɚ": _na(.36, .05, .3, 0, -.2, .08), "ɤ": _na(.45, .1, .1, .1, -.5), "ɨ": _na(.25, .45, 0, -.7, .2),
    "ɒ": _na(.75, 0, .5, .8, -.8),
    "m": (0, 0, 0, .55, -.9, -.9, -.6, .065), "b": (0, 0, 0, .2, -.7, -.9, -.6, .06), "p": (0, 0, 0, .06, 0, 0, 0, .08),
    "w": (.14, 0, .95, .6, -.8, -.7, -1, .055), "ʍ": (.14, 0, .95, .3, 0, 0, 0, .055), "β": (.08, 0, .35, .4, -.6, -.6, -.6, .05),
    "f": (.07, .15, 0, .25, .6, 0, 0, .09), "v": (.08, .12, 0, .4, -.1, -.6, 0, .06), "ɸ": (.12, 0, .4, .25, .2, 0, 0, .07),
    "θ": (.16, .2, 0, .15, .5, 0, 0, .08), "ð": (.18, .18, 0, .45, -.4, -.5, 0, .045),
    "s": (.1, .45, 0, .4, 1, 0, 0, .1), "z": (.11, .42, 0, .4, .8, 0, 0, .075), "ʃ": (.14, 0, .5, .45, .9, 0, .2, .1),
    "ʒ": (.14, 0, .5, .45, .6, 0, .2, .07), "ɕ": (.12, .35, .1, .45, .95, 0, .5, .1), "ʑ": (.12, .35, .1, .45, .7, 0, .5, .07),
    "ʧ": (.13, .05, .45, .35, .8, 0, .2, .1), "ʤ": (.13, .05, .45, .35, .5, 0, .2, .08), "ʨ": (.12, .35, .1, .35, .85, 0, .5, .1),
    "ʥ": (.12, .35, .1, .35, .6, 0, .5, .08), "ʦ": (.1, .4, 0, .35, .9, 0, 0, .1), "ʣ": (.1, .4, 0, .35, .7, 0, 0, .08),
    "t": (.14, .25, 0, .1, .4, 0, .2, .065), "d": (.16, .2, 0, .25, -.2, -.5, .2, .05), "ɾ": (.22, .2, 0, .6, -.5, -.2, .2, .03),
    "n": (.16, .22, 0, .6, -.8, -.7, .2, .055), "ɲ": (.16, .45, 0, .6, -.8, -.7, .6, .06), "ŋ": (.24, .1, 0, .55, -.8, -.6, 0, .065),
    "ɴ": (.16, .05, 0, .55, -.8, -.6, 0, .08), "l": (.28, .22, 0, .7, -.7, -.2, .1, .055), "ɹ": (.22, 0, .45, .7, -.7, -.2, -.3, .055),
    "r": (.24, .1, .1, .65, -.6, -.2, 0, .04), "j": (.18, .7, 0, .7, -.5, -.8, .9, .045), "k": (.24, .08, 0, .1, .2, 0, 0, .07),
    "ɡ": (.24, .08, 0, .25, -.3, -.4, 0, .055), "q": (.22, .05, 0, .05, 0, 0, 0, .07), "h": (.36, .08, 0, .3, .1, .2, 0, .05),
    "ç": (.16, .6, 0, .35, .7, 0, .6, .07), "x": (.3, .05, 0, .3, .2, 0, 0, .07), "ʔ": (.14, .05, 0, .03, 0, 0, 0, .05),
}
MOI = {"m", "b", "p"}
GHEP = (("tʃ", "ʧ"), ("dʒ", "ʤ"), ("ts", "ʦ"), ("dz", "ʣ"), ("tɕ", "ʨ"), ("dʑ", "ʥ"), ("g", "ɡ"), ("ɫ", "l"), ("ᵊ", "ə"), ("ɝ", "ɜ"), ("ʲ", ""),
        # phụ âm ngạc hóa theo cách ghi của misaki tiếng Nhật
        ("ƫ", "tj"), ("ᶀ", "bj"), ("ᶁ", "dj"), ("ᶃ", "ɡj"), ("ᶄ", "kj"), ("ᶆ", "mj"), ("ᶈ", "pj"), ("ᶉ", "ɾj"))


def chuoi_am(am_vi):
    """IPA → [(âm, hệ số độ dài)]. LANG là chỗ nghỉ: hệ số 1 ở dấu câu, 0 ở ranh giới từ."""
    s = unicodedata.normalize("NFC", am_vi)
    for a, b in GHEP:
        s = s.replace(a, b)
    ra, nhan = [], 1.0
    for c in s:
        if c in AM:
            ra.append([c, nhan])
            if AM[c][3] == 1.0:
                nhan = 1.0
        elif c == "ː" and ra:
            ra[-1][1] *= 1.55
        elif c == "ˈ":
            nhan = 1.25
        elif c == "ˌ":
            nhan = 1.1
        elif c in ",.;:!?—…、。？！" and ra:
            if ra[-1][0] == LANG:
                ra[-1][1] = 1.0
            else:
                ra.append([LANG, 1.0])
        elif c == " " and ra and ra[-1][0] != LANG:
            ra.append([LANG, 0.0])
    while ra and ra[-1][0] == LANG:
        ra.pop()
    return [(a, b) for a, b in ra]


# ————— chữ → âm vị khi không có bộ đọc —————
_VI_DAU = "ngh ng nh gh gi kh ph th tr ch qu b c d đ g h k l m n p r s t v x".split()
_VI_CUOI = "ng nh ch c m n p t i y u o".split()
_VI_IPA = {"ngh": "ŋ", "ng": "ŋ", "nh": "ɲ", "gh": "ɡ", "gi": "z", "kh": "x", "ph": "f", "th": "t", "tr": "ʧ", "ch": "ʧ", "qu": "kw",
           "c": "k", "d": "z", "đ": "d", "g": "ɡ", "r": "z", "s": "s", "x": "s", "ă": "a", "â": "ʌ", "ê": "e", "e": "ɛ", "y": "i",
           "o": "ɔ", "ô": "o", "ơ": "ɤ", "ư": "ɯ"}
_VI_BAN_NGUYEN = {"i": "j", "y": "j", "u": "w", "o": "w"}
_EN_IPA = {"tion": "ʃən", "igh": "aɪ", "oo": "uː", "ee": "iː", "ea": "iː", "ou": "aʊ", "ow": "oʊ", "oa": "oʊ", "ay": "eɪ", "ai": "eɪ",
           "oy": "ɔɪ", "er": "ɚ", "sh": "ʃ", "ch": "ʧ", "th": "ð", "ph": "f", "wh": "w", "ck": "k", "ng": "ŋ", "qu": "kw", "a": "æ",
           "e": "ɛ", "i": "ɪ", "o": "ɒ", "u": "ʌ", "c": "k", "g": "ɡ", "j": "ʤ", "r": "ɹ", "x": "ks", "y": "i"}
_KANA = dict(zip("あいうえおアイウエオ", "aiɯeoaiɯeo"))


def _bo_thanh(w):
    d = unicodedata.normalize("NFD", w.lower())
    return unicodedata.normalize("NFC", "".join(c for c in d if c not in "\u0300\u0301\u0303\u0309\u0323"))


def _am_vi_viet(chu):
    ra = []
    for w in re.findall(r"[A-Za-zÀ-ỹĐđ]+|[,.!?…:;]", chu):
        if not w[0].isalpha():
            ra.append(w)
            continue
        s = re.sub(r"[^a-zăâđêôơư]", "", _bo_thanh(w))
        dau = next((o for o in _VI_DAU if s.startswith(o) and len(s) > len(o)), "")
        van = s[len(dau):]
        cuoi = next((c for c in _VI_CUOI if len(van) > len(c) and van.endswith(c)), "")
        giua = van[:len(van) - len(cuoi)] if cuoi else van
        ra.append(_VI_IPA.get(dau, dau) + "ˈ" + "".join(_VI_IPA.get(c, c) for c in giua)
                  + (_VI_BAN_NGUYEN.get(cuoi) or _VI_IPA.get(cuoi, cuoi)))
    return " ".join(ra)


def _am_vi_anh(chu):
    ra = []
    for w in re.findall(r"[a-z']+|[,.!?…:;]", chu.lower()):
        if len(w) > 3 and w.endswith("e") and w[-2] not in "aeiou":
            w = w[:-1]
        i = 0
        while i < len(w):
            khuc = next((w[i:i + k] for k in (4, 3, 2, 1) if w[i:i + k] in _EN_IPA), w[i])
            ra.append(_EN_IPA.get(khuc, khuc))
            i += len(khuc)
        ra.append(" ")
    return "".join(ra)


def am_vi_tu_chu(chu, ngon_ngu):
    """Đoán âm vị khi chỉ có chữ. Tiếng Anh và tiếng Nhật ở đây là đoán thô; có bộ đọc thì dùng âm vị của bộ đọc."""
    if ngon_ngu == "vi":
        return _am_vi_viet(chu)
    if ngon_ngu == "ja":
        return "".join(_KANA.get(c, "," if c in "、。？！…" else "ka") for c in chu if not c.isspace())
    return _am_vi_anh(chu)


# ————— căn âm vị vào tiếng —————
def _dac_trung(x, sr):
    """Bốn đặc trưng mỗi 10 ms: độ to 0..1, gió cao, F1, F2 (chuẩn hóa theo chính câu nói, về khoảng -1..1)."""
    if sr != 16000:
        g = int(np.gcd(int(sr), 16000))
        x = resample_poly(x, 16000 // g, int(sr) // g)
    h, w = 160, 480
    n = max(1, len(x) // h)
    y = np.pad(x, (w // 2, w))
    k = np.stack([y[i * h:i * h + w] for i in range(n)]) * np.hanning(w)
    P = np.abs(np.fft.rfft(k, 512)) ** 2
    f = np.fft.rfftfreq(512, 1 / 16000)

    def dai(a, b):
        return 10 * np.log10(P[:, (f >= a) & (f < b)].sum(1) + 1e-9)

    db = 10 * np.log10(P.sum(1) + 1e-9)
    to = np.clip((db - np.percentile(db, 96) + 34) / 32, 0, 1.1)
    gio = np.clip((dai(3500, 7900) - dai(150, 1500) + 8) / 14, -1, 1)

    def chuan(v):
        co = to > .55
        a, b = np.percentile(v[co], [12, 88]) if co.sum() > 8 else (v.min(), v.max() + 1)
        return np.clip((v - (a + b) / 2) / max(2, (b - a) / 2), -1.2, 1.2)
    return to, gio, chuan(dai(550, 1150) - dai(150, 450)), chuan(dai(1700, 3200) - dai(450, 1200))


def can_am(x, sr, am):
    """Chia trục thời gian cho chuỗi âm vị. Trả ([(âm, giây đầu, giây cuối)], độ to từng 10 ms)."""
    to, gio, f1, f2 = _dac_trung(x, sr)
    co = np.flatnonzero(to > .12)
    if not len(co) or not am:
        return [], to
    b0, b1 = int(co[0]), int(co[-1]) + 1
    T = b1 - b0
    am = list(am)
    while am and sum(a[0] != LANG for a in am) * 2 > T:   # câu quá ngắn so với số âm vị
        am = am[::2]
    gia = np.zeros((len(am), T + 1))
    chuan = np.zeros(len(am))
    s = slice(b0, b1)
    for i, (a, he) in enumerate(am):
        if a == LANG:
            c = 6.0 * np.clip(to[s] - .1, 0, 1) ** 1.2
            chuan[i] = 18 if he else 0
        else:
            _, _, _, e, g, a1, a2, d = AM[a]
            c = 2.4 * (np.minimum(to[s], 1) - e * .9) ** 2 + .9 * (gio[s] - g) ** 2 * (1.0 if abs(g) > .5 else .35)
            if e == 1.0 or a in "mnŋlɹwj":
                c = c + .38 * (f1[s] - a1) ** 2 + .38 * (f2[s] - a2) ** 2
            chuan[i] = d * he * 100
        gia[i, 1:] = np.cumsum(c)
    that = [i for i, a in enumerate(am) if a[0] != LANG]
    chuan[that] *= np.clip((to[s] > .12).sum() / max(1, chuan[that].sum()), .4, 2.5)
    N, VC = len(am), 1e12
    D = np.full((N + 1, T + 1), VC)
    B = np.zeros((N + 1, T + 1), int)
    D[0, 0] = 0
    for i in range(1, N + 1):
        la_lang, m = am[i - 1][0] == LANG, chuan[i - 1]
        ngan, xa = (0, 130) if la_lang else (2, int(max(8, m * 3.6)))
        for k in range(ngan, min(xa, T) + 1):
            if la_lang:
                phat = (2.5 if k == 0 else 0) if m else (1.2 if k else 0)   # dấu câu nên nghỉ, ranh giới từ không nên
            else:
                phat = 2.6 * np.log(k / m) ** 2
            cu = D[i - 1, :T + 1 - k] + gia[i - 1, k:] - gia[i - 1, :T + 1 - k] + phat
            hon = np.flatnonzero(cu < D[i, k:])
            D[i, k + hon] = cu[hon]
            B[i, k + hon] = k
    if D[N, T] >= VC:   # không chia nổi: chia đều theo độ dài chuẩn
        moc = np.r_[0, np.cumsum(np.maximum(chuan, 1e-6))] / max(1e-6, chuan.sum()) * T
        return [(a[0], (b0 + moc[i]) / 100, (b0 + moc[i + 1]) / 100) for i, a in enumerate(am)], to
    ra, j = [], T
    for i in range(N, 0, -1):
        k = int(B[i, j])
        ra.append((am[i - 1][0], (b0 + j - k) / 100, (b0 + j) / 100))
        j -= k
    return ra[::-1], to


def khau_hinh(x, sr, chu, ngon_ngu="en", am_vi=None, mau_giay=MAU_GIAY, chi_tiet=False):
    x = np.asarray(x, float)
    x = x.mean(1) if x.ndim == 2 else x
    ipa = am_vi or am_vi_tu_chu(chu, ngon_ngu)
    if ngon_ngu == "ja":
        ipa = ipa.replace("u", "ɯ")   # u tiếng Nhật gần như không chúm môi
    doan, to = can_am(x, sr, chuoi_am(ipa))
    if not doan:
        return ([], []) if chi_tiet else []
    n = len(to) + 20
    dich = np.zeros((n, 3))
    for a, t0, t1 in doan:
        i, j = int(round(t0 * 100)), int(round(t1 * 100))
        if a == LANG:   # nghỉ ngắn giữa hai từ thì môi chỉ khép hờ
            dich[i:j] = (.1, .05, .05) if t1 - t0 < .14 else 0
        else:
            dich[i:j] = AM[a][:3]
    e = np.r_[to, np.zeros(20)]
    dich[:, 0] *= np.clip(.62 + .48 * gaussian_filter1d(e, 3), .55, 1.1)
    # môi bắt đầu chúm trước khi phát âm, nên độ tròn lan rộng hơn độ mở
    q = np.stack([gaussian_filter1d(dich[:, c], s) for c, s in ((0, 2.3), (1, 3.2), (2, 4.0))], 1)
    k = np.arange(n)
    for a, t0, t1 in doan:
        if a in MOI:   # khép hẳn suốt lúc môi chạm, mở lại trong 40 ms; đủ rộng để 24 khung mỗi giây không bỏ lọt
            giua, nua = (t0 + t1) * 50, max(2.6, (t1 - t0) * 50)
            q[:, 0] *= np.clip((np.abs(k - giua) - nua) / 4.0, 0, 1)
    ra = []
    for s in np.arange(int(np.ceil((n - 1) / 100 * mau_giay))) / mau_giay:
        ra.append([round(float(s), 3)] + [round(float(np.clip(np.interp(s * 100, k, q[:, c]), 0, 1)), 3) for c in range(3)])
    while len(ra) > 2 and max(ra[-2][1:]) < .01 and max(ra[-1][1:]) < .01:
        ra.pop()
    return (ra, doan) if chi_tiet else ra


# ————— phụ đề —————
def _gio_srt(t):
    ms = int(round(max(0, t) * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def _tach(chu, toi_da):
    """Chia câu dài ở dấu câu hoặc khoảng trắng gần giữa nhất."""
    if len(chu) <= toi_da:
        return [chu]
    giua = len(chu) / 2
    cho = ([m.end() for m in re.finditer(r"[,.!?;:…、。？！]\s*", chu[:-1])]
           or [m.end() for m in re.finditer(r"\s", chu)] or [int(giua)])
    c = min(cho, key=lambda v: abs(v - giua))
    return _tach(chu[:c].strip(), toi_da) + _tach(chu[c:].strip(), toi_da)


def viet_srt(cau, toi_da=84, giu=.25):
    """cau: [(giây đầu, giây cuối, chữ)] theo tiếng thật. Câu dài chia theo số ký tự; hai phụ đề không chồng nhau."""
    manh = []
    for a, b, chu in sorted(cau):
        o = _tach(re.sub(r"\s+", " ", chu).strip(), toi_da)
        tong, t = sum(map(len, o)), a
        for m in o:
            d = (b - a) * len(m) / tong
            manh.append((t, t + d, m))
            t += d
    ra = []
    for i, (a, b, m) in enumerate(manh):
        sau = manh[i + 1][0] - .04 if i + 1 < len(manh) else 1e9
        cuoi = min(max(b + giu, a + .8), sau) if sau > a else b
        ra.append(f"{i + 1}\n{_gio_srt(a)} --> {_gio_srt(cuoi)}\n{m}\n")
    return "\n".join(ra)


if __name__ == "__main__":
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    import soundfile as sf
    am_, tan = sf.read(sys.argv[1])
    print(json.dumps(khau_hinh(am_, tan, sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else None), ensure_ascii=False))
