#!/usr/bin/env python3
"""Khẩu hình có giờ theo từng âm vị, kèm phụ đề SRT.

    khau_hinh(x, sr, chu, ngon_ngu, am_vi, gio=…) → [[t, mo, rong, tron, khep, rang, luoi, ham]]   60 mẫu mỗi giây, t tính từ đầu câu
    python3 am-thanh/khau.py cau.wav "Hello? Is someone in there?" en ["âm vị IPA"]

Bốn cột đầu giữ nghĩa cũ nên file khẩu hình cũ [[t, mo, rong, tron]] vẫn dùng được. Cột thêm: khep môi ép chặt (m b p), rang môi dưới
chạm răng trên (f v), luoi đầu lưỡi lên răng (l n t d th), ham hàm hạ (tách khỏi môi: s, sh hở môi mà hàm vẫn khép).

Giờ của từng âm lấy theo thứ tự ưu tiên:
 1. `gio` do bộ giọng trả về: Kokoro tự tính độ dài từng âm trước khi đọc; VieNeu thì lấy từ lớp chú ý chữ–tiếng (xem giong.py).
 2. WAV có sẵn: căn chuỗi âm vị vào tiếng bằng quy hoạch động, mỗi khung 10 ms so độ to, tiếng gió cao, F1, F2.
Sau đó chỗ khép môi được đặt lại vào đúng đoạn tắc nghe được trong tiếng. Hình miệng trộn theo mức trội: nguyên âm giữ hình của mình,
phụ âm h k g t mượn hình của âm bên cạnh, môi chúm trước khi tiếng tròn môi vang lên.

Bảng chữ → âm tiếng Việt chuyển thể từ hoathinh/phim/may/khau_hinh.py (cùng chủ).
"""
import json
import re
import sys
import unicodedata

import numpy as np
from scipy.ndimage import gaussian_filter1d
from scipy.signal import resample_poly

MAU_GIAY = 60
KHAU_PHIEN = 3   # đổi khi cách tính hình miệng đổi: giong.py tính lại từ giờ âm vị đã lưu, không đọc lại giọng
LANG = "_"


def _na(mo, rong, tron, f1, f2, d=.085):
    """Một nguyên âm."""
    return (mo, rong, tron, 1.0, -.6, f1, f2, d)


# âm vị → (mở, rộng, tròn, độ to, gió cao, F1, F2, giây chuẩn). Độ to 0..1; gió, F1, F2 trong -1..1
AM = {
    "a": _na(.88, .15, 0, 1, 0), "ɑ": _na(.9, .05, .05, 1, -.6), "æ": _na(.82, .45, 0, .9, .5), "ʌ": _na(.6, .1, 0, .6, -.1, .065),
    "ɐ": _na(.5, .1, 0, .5, 0, .05), "ə": _na(.36, .1, 0, .1, 0, .045), "ɛ": _na(.58, .42, 0, .5, .5), "e": _na(.48, .55, 0, .1, .7),
    "ɪ": _na(.3, .6, 0, -.4, .7, .06), "i": _na(.24, .82, 0, -.9, 1), "ᵻ": _na(.28, .5, 0, -.5, .6, .05), "ɔ": _na(.76, 0, .62, .6, -.8),
    "o": _na(.62, 0, .82, .1, -.9), "ʊ": _na(.3, 0, .7, -.4, -.7, .06), "u": _na(.22, 0, 1, -.8, -.9), "ɯ": _na(.24, .15, .35, -.7, -.2, .06),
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
    "ɣ": (.26, .08, 0, .45, -.3, -.3, 0, .055), "c": (.2, .2, 0, .08, .1, 0, 0, .06), "ɗ": (.18, .2, 0, .3, -.5, -.5, .1, .055),
    # tiếng Việt: ng, c đứng sau o, ô, u thì môi cũng khép lại (ong, ông, úc); ư không chúm môi
    "ŋm": (.05, 0, .35, .5, -.9, -.6, -.3, .08), "kp": (.05, 0, .35, .06, 0, 0, 0, .07), "ư": _na(.26, .4, 0, -.7, .1, .07),
}
MOI = {"m", "b", "p"}
MOI_NHE = {"ŋm", "kp"}
GHEP = (("tʃ", "ʧ"), ("dʒ", "ʤ"), ("ts", "ʦ"), ("dz", "ʣ"), ("tɕ", "ʨ"), ("dʑ", "ʥ"), ("g", "ɡ"), ("ɫ", "l"), ("ᵊ", "ə"), ("ɝ", "ɜ"), ("ʲ", ""),
        # phụ âm ngạc hóa theo cách ghi của misaki tiếng Nhật
        ("ƫ", "tj"), ("ᶀ", "bj"), ("ᶁ", "dj"), ("ᶃ", "ɡj"), ("ᶄ", "kj"), ("ᶆ", "mj"), ("ᶈ", "pj"), ("ᶉ", "ɾj"))


def chuoi_am(am_vi, vi_tri=False):
    """IPA → [(âm, hệ số độ dài)]. LANG là chỗ nghỉ: hệ số 1 ở dấu câu, 0 ở ranh giới từ. `vi_tri`: kèm [đầu, cuối) trong chuỗi gốc."""
    o = [(c, i) for i, c in enumerate(am_vi if vi_tri else unicodedata.normalize("NFC", am_vi))]
    for a, b in GHEP:
        ra, i = [], 0
        while i < len(o):
            if "".join(c for c, _ in o[i:i + len(a)]) == a:
                ra += [(c, o[i][1]) for c in b]
                i += len(a)
            else:
                ra.append(o[i])
                i += 1
        o = ra
    ra, nhan, dau = [], 1.0, None
    for c, i in o:
        if c in AM:
            ra.append([c, nhan, i if dau is None else dau, i + 1])
            dau = None
            if AM[c][3] == 1.0:
                nhan = 1.0
            continue
        if c == "ː" and ra:
            ra[-1][1] *= 1.55
        elif c in "ˈˌ":
            nhan, dau = (1.25 if c == "ˈ" else 1.1), i   # dấu trọng âm có độ dài riêng trong bộ đọc, tính vào âm đứng sau
            continue
        elif c in ",.;:!?—…、。？！" and ra:
            if ra[-1][0] == LANG:
                ra[-1][1] = 1.0
            else:
                ra.append([LANG, 1.0, i, i])
        elif c == " " and ra and ra[-1][0] != LANG:
            ra.append([LANG, 0.0, i, i])
        if ra:
            ra[-1][3] = i + 1
    while not vi_tri and ra and ra[-1][0] == LANG:
        ra.pop()
    return [tuple(r) if vi_tri else tuple(r[:2]) for r in ra]


def am_viet(ipa):
    """IPA của bộ đọc tiếng Việt → cách ghi của bảng AM, giữ nguyên số ký tự để còn tra được giờ: bỏ số thanh điệu, y là ư."""
    s = re.sub(r"ɜ(?!ː)", "0", ipa.replace("e-", "ɛ0"))   # ɜ ở đây là dấu sắc, không phải nguyên âm
    return s.replace("y", "ɨ")


def moi_cuoi_viet(am):
    """ong, ông, ung, óc, úc: âm cuối khép cả môi. am: danh sách bắt đầu bằng tên âm."""
    ra = [list(a) for a in am]
    for t, a in zip(ra, ra[1:]):
        if t[0] in ("ɔ", "o", "u") and a[0] in ("ŋ", "k"):
            a[0] = {"ŋ": "ŋm", "k": "kp"}[a[0]]
    return [("ư" if a[0] == "ɨ" else a[0], *a[1:]) for a in ra]


# ————— chữ → âm vị khi không có bộ đọc —————
_VI_DAU = "ngh ng nh gh gi kh ph th tr ch qu b c d đ g h k l m n p r s t v x".split()
_VI_CUOI = "ng nh ch c m n p t i y u o".split()
_VI_IPA = {"ngh": "ŋ", "ng": "ŋ", "nh": "ɲ", "gh": "ɡ", "gi": "z", "kh": "x", "ph": "f", "th": "t", "tr": "ʧ", "ch": "ʧ", "qu": "kw",
           "c": "k", "d": "z", "đ": "d", "g": "ɡ", "r": "z", "s": "s", "x": "s", "ă": "a", "â": "ʌ", "ê": "e", "e": "ɛ", "y": "i",
           "o": "ɔ", "ô": "o", "ơ": "ɤ", "ư": "ɨ"}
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
    md = dai(450, 4500)   # phần tiếng chỉ thoát ra khi miệng mở: phân biệt m, n, ng với nguyên âm, dù độ to ngang nhau
    mieng = np.clip((md - np.percentile(md, 96) + 30) / 28, 0, 1.1)
    return to, gio, chuan(dai(550, 1150) - dai(150, 450)), chuan(dai(1700, 3200) - dai(450, 1200)), mieng


def _mieng(a):
    """Mức dải miệng chờ đợi ở một âm, 0..1."""
    if a in MOI or a in MOI_NHE:
        return .22 if a in ("p", "kp") else .38
    if a in "nŋɲɴ":
        return .48
    if AM[a][3] == 1.0:
        return .8 if a in "iuɨưɯʊɪ" else .97
    return .8 if a in "lɹwjr" else AM[a][3] * .9


W_MIENG, W_MOC = 2.0, .3   # mốc của mô hình chỉ giữ cho khỏi lạc câu, ranh giới do tiếng quyết (đo bằng mức tụt dải miệng ở m b p)


def can_am(x, sr, am, moc=None):
    """Chia trục thời gian cho chuỗi âm vị. Trả ([(âm, giây đầu, giây cuối)], độ to từng 10 ms).
    moc: (giây của từng cột, bảng âm × cột) xác suất mô hình đang đọc âm đó; có mốc thì tiếng chỉ còn việc chỉnh ranh giới."""
    to, gio, f1, f2, mieng = _dac_trung(x, sr)
    co = np.flatnonzero(to > .12)
    if not len(co) or not am:
        return [], to
    b0, b1 = int(co[0]), int(co[-1]) + 1
    T = b1 - b0
    am = list(am)
    while am and sum(a[0] != LANG for a in am) * 2 > T:   # câu quá ngắn so với số âm vị
        am, moc = am[::2], None
    if moc is not None:
        k = (np.arange(b0, b1) + .5) / 100
        mm = np.stack([np.interp(k, moc[0], h) for h in moc[1]])
        mm = -W_MOC * np.log(np.maximum(mm, .02))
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
            c = c + W_MIENG * (np.minimum(mieng[s], 1) - _mieng(a)) ** 2
            chuan[i] = d * he * 100
        gia[i, 1:] = np.cumsum(c if moc is None else c + mm[i])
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


# ————— chỗ khép môi nghe được —————
def nang_luong_mieng(x, sr, buoc=.005):
    """Năng lượng dải 350–4500 Hz (dB) mỗi 5 ms. Dải này chỉ thoát ra được khi miệng mở, nên tụt xuống đúng lúc hai môi chạm nhau,
    kể cả ở m và b vẫn còn tiếng rung trong họng và mũi."""
    from scipy.signal import butter, sosfiltfilt
    y = sosfiltfilt(butter(3, [350, min(4500, sr * .45)], "band", fs=sr, output="sos"), x)
    h = int(round(buoc * sr))
    n = max(1, len(y) // h)
    w = np.hanning(2 * h + 2)[1:-1]
    k = np.pad(y * y, (h // 2, 2 * h))
    return 10 * np.log10(np.array([k[i * h:i * h + 2 * h] @ w for i in range(n)]) / w.sum() + 1e-10)


def khep_moi(x, sr, doan):
    """Đoạn hai môi chạm nhau: [(giây khép, giây bật ra, là âm môi nhẹ)]. Ranh giới là chỗ năng lượng miệng đi qua nửa dốc hai bên đáy."""
    E = nang_luong_mieng(x, sr)
    n, san = len(E), np.percentile(E, 97) - 45
    E = np.maximum(E, san)
    cum, ra = [], []
    for i, (a, t0, t1) in enumerate(doan):
        if a in MOI or a in MOI_NHE:
            if cum and cum[-1][3] == i - 1 and a in MOI and cum[-1][4] in MOI:   # mp, mb: một lần khép
                cum[-1][2:] = [t1, i, a]
            else:
                cum.append([i, t0, t1, i, a])
    for i0, t0, t1, i1, a in cum:
        dai0 = doan[i0 - 1][2] - doan[i0 - 1][1] if i0 else .1
        dai1 = doan[i1 + 1][2] - doan[i1 + 1][1] if i1 + 1 < len(doan) else .1
        u, v = t0 - min(.05, dai0 * .6), t1 + min(.05, dai1 * .6)   # không dò quá giữa âm bên cạnh
        p, q = max(0, int(u * 200)), min(n, int(np.ceil(v * 200)) + 1)
        if q - p < 4:
            ra.append((t0, t1, a in MOI_NHE))
            continue
        giua = (t0 + t1) * 100
        # lần tụt đầu tiên trong tầm của âm, không phải chỗ thấp nhất: "stop" còn một khoảng im nữa sau khi môi đã bật ra
        g = E[p:q] + .03 * np.abs(np.arange(p, q) - giua)
        m_cuoi = a == "m" and (i1 + 1 >= len(doan) or doan[i1 + 1][0] == LANG and doan[i1 + 1][2] - doan[i1 + 1][1] > .08)
        # m cuối lời: đáy là mức của chính tiếng m, không phải khoảng im sau lời
        day = np.median(g[max(0, int(t0 * 200) - p):max(1, int((t0 + .6 * (t1 - t0)) * 200) - p + 1)]) if m_cuoi else g.min()
        m = p + int(np.argmax(g <= day + max(3, .22 * (E[max(0, p - 10):q].max() - day))))
        while m + 1 < q and g[m + 1 - p] <= g[m - p] and (not m_cuoi or g[m - p] > day):
            m += 1
        tr, ph = E[max(0, m - 26):m + 1].max(), E[m:min(n, m + 30)].max()
        c0, c1 = t0, t1
        if tr - E[m] > 5:
            j = m
            while j > max(0, m - 30) and E[j] < E[m] + .45 * (tr - E[m]):
                j -= 1
            c0 = (j + 1) / 200
        if ph - E[m] > 5:
            j = m
            while j < min(n - 1, m + 30) and E[j] < E[m] + .45 * (ph - E[m]):
                j += 1
            c1 = j / 200
        # đáy lan sang chỗ nghỉ hay âm tắc bên cạnh thì tin giờ âm vị ở phía đó
        im = lambda j: not 0 <= j < len(doan) or AM.get(doan[j][0], (0, 0, 0, 0))[3] < .3
        c0, c1 = max(c0, t0 - (.01 if im(i0 - 1) else .05)), min(c1, t1 + (.01 if im(i1 + 1) else .05))
        if m_cuoi:
            c1 = max(c1, t1)   # m cuối lời không có tiếng bật: môi ngậm tới khi hết tiếng
        if c1 - c0 < .035:
            c0, c1 = min(c0, c1 - .035), max(c1, c0 + .035)
        ra.append((c0, c1, a in MOI_NHE))
    return ra


# ————— hình miệng —————
# mức trội theo từng kênh (mở, rộng, tròn): âm nào không cần hình môi riêng thì để số nhỏ, nó sẽ mượn hình của âm bên cạnh
TROI = {**{a: (.35, .04, .04) for a in "mbp"}, "ŋm": (.5, .3, .5), "kp": (.5, .3, .5), **{a: (1.1, .25, .35) for a in "fv"},
        **{a: (1.2, .35, .3) for a in "szʦʣ"}, **{a: (1.1, .5, .8) for a in "ʃʒʧʤ"}, **{a: (1.1, .6, .4) for a in "ɕʑʨʥ"},
        **{a: (.8, .2, .15) for a in "θð"}, **{a: (.6, .12, .10) for a in "tdɾnlɗc"}, "ɲ": (.6, .4, .2), **{a: (.3, .05, .05) for a in "kɡqŋɴhxɣʔr"},
        "j": (.7, .9, .7), "ç": (.7, .7, .5), "w": (1.2, 1, 1.6), "ʍ": (1.2, 1, 1.6), "ɹ": (.5, .3, .7), LANG: (.5, .4, .4)}
LUOI = {**{a: 1.0 for a in "lθð"}, **{a: .8 for a in "ntdɾɗ"}, **{a: .35 for a in "szʦʣ"}, "ɲ": .3}
# lan sang hai bên (giây): hàm nặng nên đi chậm, môi chúm sớm hơn tiếng
LAN = ((.030, .034), (.050, .045), (.075, .050))


def khau_hinh(x, sr, chu, ngon_ngu="en", am_vi=None, mau_giay=MAU_GIAY, chi_tiet=False, gio=None):
    """gio: [(âm, giây đầu, giây cuối)] nếu bộ giọng đã cho giờ; không có thì căn vào tiếng. Xem đầu file."""
    x = np.asarray(x, float)
    x = x.mean(1) if x.ndim == 2 else x
    if gio:
        doan, to = [tuple(d) for d in gio], _dac_trung(x, sr)[0]
    else:
        ipa = am_vi or am_vi_tu_chu(chu, ngon_ngu)
        if ngon_ngu == "ja":
            ipa = ipa.replace("u", "ɯ")   # u tiếng Nhật gần như không chúm môi
        am = chuoi_am(am_viet(ipa) if ngon_ngu == "vi" and am_vi else ipa)
        doan, to = can_am(x, sr, moi_cuoi_viet(am) if ngon_ngu == "vi" else am)
    if not doan:
        return ([], []) if chi_tiet else []
    dai = len(x) / sr
    n = int(np.ceil((dai + .2) * 200))
    k = np.arange(n) / 200
    e = np.interp(k, (np.arange(len(to)) + .5) / 100, gaussian_filter1d(to, 3), right=0)
    tu, mau = np.zeros((3, n)), np.full((3, n), 1e-4)   # nền: miệng nghỉ
    luoi, rang, ham = np.zeros(n), np.zeros(n), np.zeros(n)
    ham_m = np.full(n, 1e-4)
    for a, t0, t1 in [(LANG, -1, doan[0][1])] + doan + [(LANG, doan[-1][2], k[-1] + 1)]:
        if t1 <= t0:
            continue
        hinh = ((.1, .05, .05) if t1 - t0 < .14 else (0, 0, 0)) if a == LANG else AM[a][:3]
        troi = TROI.get(a, (1, 1, 1))
        xa = np.maximum(t0 - k, 0), np.maximum(k - t1, 0)
        for c in range(3):
            T, S = LAN[c]
            # giữa âm đạt đích, ra tới mép thì đã nhường một nửa cho âm kế
            m = troi[c] * np.exp(-(xa[0] / T) ** 1.3 - (xa[1] / S) ** 1.3) * (.35 + .65 * np.clip(np.minimum(k - t0, t1 - k) / .03 + .5, 0, 1))
            dich = hinh[c] * (np.clip(.66 + .42 * e, .6, 1.08) if c == 0 else 1)
            tu[c] += m * dich
            mau[c] += m
        h = 0 if a == LANG else .02 if a in "szʃʒʧʤʦʣɕʑʨʥ" else .10 if a in "fv" or a in MOI or a in MOI_NHE else hinh[0]
        # âm khép môi kéo cả hàm lên; để hàm hạ sẵn thì lúc bật môi miệng mở toang trong một khung
        m = (1.5 if a in MOI or a in MOI_NHE else max(.5, troi[0])) * np.exp(-((xa[0] + xa[1]) / .05) ** 1.3)
        ham += m * h * np.clip(.66 + .42 * e, .6, 1.08)
        ham_m += m
        mem = np.exp(-((xa[0] + xa[1]) / .026) ** 2)
        if a in LUOI:
            luoi = np.maximum(luoi, LUOI[a] * mem)
        if a in "fv":
            rang = np.maximum(rang, mem)
    q = tu / mau
    q = np.stack([gaussian_filter1d(q[c], s) for c, s in ((0, 1.6), (1, 3), (2, 3.6))])
    ham = np.minimum(gaussian_filter1d(ham / ham_m, 3.2), 1)
    khep = np.zeros(n)
    for c0, c1, nhe in khep_moi(x, sr, doan):
        # môi chạm đúng lúc tiếng tắc; tối thiểu 46 ms để 24 khung mỗi giây luôn có một khung khép. Thiếu thì khép sớm hơn, không bật trễ
        c0 = min(c0, c1 - .046)
        g = np.clip(np.minimum((k - c0) / .055 + 1, (c1 - k) / .060 + 1), 0, 1)
        khep = np.maximum(khep, g * g * (3 - 2 * g) * (.95 if nhe else 1))
    q[0] *= 1 - khep
    rang *= 1 - khep
    cot = np.clip(np.stack([*q, khep, rang, luoi * (1 - khep), ham]), 0, 1)
    ra = []
    for s in np.arange(int(np.ceil((dai + .1) * mau_giay))) / mau_giay:
        ra.append([round(float(s), 3)] + [round(float(np.interp(s, k, v)), 3) for v in cot])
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
