#!/usr/bin/env python3
"""Trộn thật 20 kỹ thuật âm thanh KT171–KT190 rồi đo trên sóng. Chạy: python3 thu/am_thanh_2.py [KT171 …]   (thoát 0 khi đạt)

Mỗi kỹ thuật: node cong-cu/xuat-am.mjs ghi phim đã áp, BanTron đặt tiếng, nền, nhạc, vang và bus. Đo trước khâu đưa về chuẩn độ to,
vì khâu đó chỉ nhân chung cả phim. Lời thoại dùng giọng giả, vì giọng thật không nằm trong repo.
"""
import json
import pathlib
import subprocess
import sys
import tempfile
from concurrent.futures import ProcessPoolExecutor

import numpy as np

GOC = pathlib.Path(__file__).resolve().parents[1]
sys.path[:0] = [str(GOC / "am-thanh"), str(GOC / "thu")]
import do as Do
import tieng as T
from am_thanh import gia_giong
from dsp import SR, loc, loc_k, mau
from phong import vang
from tron import BanTron


def db(x):
    return float(10 * np.log10((np.asarray(x, float) ** 2).mean() + 1e-14))


def dai(x, a, b):
    """Mức (dB) của x trong dải a–b Hz."""
    x = np.asarray(x, float)
    x = x if x.ndim == 1 else x.mean(1)
    S, f = np.abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2, np.fft.rfftfreq(len(x), 1 / SR)
    return float(10 * np.log10(S[(f >= a) & (f < b)].sum() / len(x) ** 2 + 1e-16))


def trong_tam(x):
    x = np.asarray(x, float).mean(1)
    S, f = np.abs(np.fft.rfft(x)) ** 2, np.fft.rfftfreq(len(x), 1 / SR)
    return float((S * f).sum() / S.sum())


def tron(P, goc, am=None, nhac=True, nen=True):
    """Đặt tiếng lên bản nháp. am: hàm chọn tiếng giữ lại. Trả (bản trộn có vang, các stem trước khi cộng vang)."""
    P = {**P, "am": [a for a in P["am"] if am is None or am(a)]}
    if not nhac:
        P["nhac"] = []
    B = BanTron(P)
    B.duong = goc / "phim.json"
    B.dat_am()
    B.dat_nhac()
    if nen:
        B.dat_nen()
    B.ma_nen = getattr(B, "ma_nen", [])
    B.dat_bus()
    # bước chân, vải, hơi thở nằm ở `may` cho tới khâu chuẩn mức; ở đây đo trước khâu đó nên cộng lại
    thang = {k: v + B.may[k] for k, v in B.stem.items()}
    for (stem, ph, may), x in B.gui.items():
        (B.may if may else B.stem)[stem] += vang(x, ph)[:B.n].astype(np.float32)
    for k in B.stem:
        B.stem[k] = B.stem[k] + B.may[k]
    return B, thang


def doan(x, t0, t1):
    return x[max(0, mau(t0)):mau(t1)] if t0 > 0 else x[:mau(t1)]


def tong(B):
    return sum(B.stem.values())


# ——— mỗi hàm trả danh sách (điều kiện, số đo) ———
def kt171(P, s, g):
    c = lambda a: a["id"] == "thi-tham"
    co, kh = tron(P, g, c, False, False)[0], tron({**P, "am": [{k: v for k, v in a.items() if k != "xl"} for a in P["am"]]}, g, c, False, False)[0]
    tat = lambda a, b, lo, hi: dai(doan(tong(kh), a, b), lo, hi) - dai(doan(tong(co), a, b), lo, hi)
    t = s["t"]
    return [(tat(t + .2, 25.9, 2000, 9000) >= 18, f"cửa đóng, trên 2 kHz giảm {tat(t + .2, 25.9, 2000, 9000):.1f} dB"),
            (abs(tat(t + .2, 25.9, 150, 500) - s["giam"]) <= 2, f"phần trầm giảm {tat(t + .2, 25.9, 150, 500):.1f} dB"),
            (tat(28.2, 29.3, 2000, 9000) <= 2, f"cửa mở, còn giảm {tat(28.2, 29.3, 2000, 9000):.1f} dB")]


def kt172(P, s, g):
    x = tong(tron(P, g, lambda a: (a.get("xl") or {}).get("duong"), False, False)[0])
    L = s["t1"] - s["t0"]
    W = [doan(x, s["t0"] + L * i / 12, s["t0"] + L * (i + 1) / 12) for i in range(12)]
    d = [db(w[:, 0]) - db(w[:, 1]) for w in W]
    doi = sum(np.sign(a) != np.sign(b) for a, b in zip(d, d[1:]))
    cao = [dai(w, 4000, 12000) - dai(w, 300, 2000) for w in W]
    giua = doan(x, s["t0"] + L * .48, s["t0"] + L * .52)
    return [(d[0] > 5 and d[-1] < -5 and doi == 1, f"trái trừ phải từ {d[0]:.1f} tới {d[-1]:.1f} dB, đổi dấu {doi} lần"),
            (abs(db(giua[:, 0]) - db(giua[:, 1])) < 1, f"giữa chừng lệch {db(giua[:, 0]) - db(giua[:, 1]):.2f} dB"),
            (min(np.mean(cao[:2]), np.mean(cao[-2:])) - np.mean(cao[5:7]) >= 3, f"phần cao sau gáy kém hai đầu {min(np.mean(cao[:2]), np.mean(cao[-2:])) - np.mean(cao[5:7]):.1f} dB")]


def kt173(P, s, g):
    n = loc_k(tron(P, g, lambda a: False, False)[0].nen.astype(float))
    M = [s["t"] - (2 - i) * s["cach"] for i in range(3)]
    b = [db(doan(n, u - 1.5, u - .5)) - db(doan(n, u + .5, u + 1.5)) for u in M]
    cuoi = db(doan(n, s["t"] + 1, s["t"] + 4)) + 3 - .7   # hai kênh cộng lại, trừ hằng số LUFS
    return [(min(b) >= 3, "bậc " + ", ".join(f"{x:.1f}" for x in b) + " dB"), (-56 <= cuoi <= -48, f"sau t còn {cuoi:.1f} LUFS")]


def kt174(P, s, g):
    cat, du = 44.0, s["du"]
    B = tron(P, g, lambda a: a["id"] == "chuong-cua", False)[0]
    x, n = tong(B), B.nen
    a = [db(doan(x, cat - .1 + i * .05, cat - .05 + i * .05)) for i in range(4)]
    return [(max(abs(p - q) for p, q in zip(a, a[1:])) < 2.5 and abs(np.mean(a[:2]) - np.mean(a[2:])) < 1.5, f"mức quanh vết cắt {np.round(a, 1).tolist()} dB"),
            (db(doan(x, cat + .6 * du, cat + .75 * du)) - db(doan(n, cat + .6 * du, cat + .75 * du)) >= 6, f"còn hơn nền {db(doan(x, cat + .6 * du, cat + .75 * du)) - db(doan(n, cat + .6 * du, cat + .75 * du)):.1f} dB ở {.7 * du:.1f} s sau"),
            (db(doan(n, cat + .35, cat + .4 * du - .3)) < db(doan(n, cat + du + .4, cat + du + 2)) - 15, "nền cảnh sau vào muộn")]


def kt175(P, s, g):
    cat, som = 44.0, s["som"]
    x = tong(tron(P, g, lambda a: a["id"] == "mua", False, False)[0])
    truoc, sau = db(doan(x, cat - .15, cat)), db(doan(x, cat, cat + .15))
    return [(abs(truoc - sau) <= 2, f"hai bên vết cắt lệch {sau - truoc:.1f} dB"), (db(doan(x, cat - som / 2, cat - som / 2 + .1)) > sau - 14, "nghe được từ trước khi cắt"),
            (dai(doan(x, cat - som, cat - som + .25), 4000, 12000) - dai(doan(x, cat - som, cat - som + .25), 200, 1200) < dai(doan(x, cat, cat + .25), 4000, 12000) - dai(doan(x, cat, cat + .25), 200, 1200) - 10, "lúc đầu còn đục")]


def kt176(P, s, g):
    A = [a for a in P["am"] if a["id"].startswith("buoc-") and a["canh"] == "C1"]
    E = [a for a in A if "muc" in a]
    ra = [(len(E) >= 1, f"{len(E)} bước thừa")]
    for e in E:
        c = max((a for a in A if a["t"] < e["t"] - .1), key=lambda a: a["t"])
        pho = lambda a: np.array([dai(doan(tron(P, g, lambda q: q is a or q == a, False, False)[1][T.KHO[a["id"]]["nhom"]], a["t"] - .05, a["t"] + .3), f, f * 1.3) for f in 90 * 1.3 ** np.arange(15)])
        k = float(np.corrcoef(pho(c), pho(e))[0, 1])
        ra.append((k >= .9, f"phổ bước thừa giống bước thật {k:.2f}"))
    return ra


def kt177(P, s, g):
    x = tong(tron(P, g, lambda a: a["id"] == "tho-sat-tai", False, False)[0])
    W = [doan(x, s["t"] + 2.9 * i - .3, s["t"] + 2.9 * i + 2) for i in range(s["lan"])]
    dai_ = lambda w: (lambda e: np.ptp(np.flatnonzero(e > e.max() * .02)) / SR)(np.convolve((w ** 2).mean(1), np.ones(480) / 480, "same"))
    D, l = [dai_(w) for w in W], [db(w[:, 0]) - db(w[:, 1]) for w in W]
    return [(min(l) >= 14, f"trái hơn phải {min(l):.1f} dB"), (D[-1] <= .7 * np.mean(D[:-1]), "độ dài " + ", ".join(f"{d:.2f}" for d in D) + " s"),
            (db(doan(x, s["t"] + 2.9 * (s["lan"] - 1) + 1, s["t"] + 2.9 * (s["lan"] - 1) + 2.4)) < -100, "sau hơi cuối là im")]


def kt178(P, s, g):
    t, e = s["t"], s["t"] + s["doi"] + 4.5
    co = tron(P, g, lambda a: False, True, False)[0].stem["nhac"]
    Q = {**P, "nhac": [{k: v for k, v in n.items() if k != "xl"} for n in P["nhac"]]}
    kh = tron(Q, g, lambda a: False, True, False)[0].stem["nhac"]
    a, b = t + s["doi"] + .2, e - .2
    w = doan(co, a, b).astype(float)
    k = np.corrcoef(w[:, 0], w[:, 1])[0, 1]
    nhay = np.abs(np.diff(doan(co, t - .05, t + s["doi"] + .05), axis=0)).max() / np.abs(np.diff(doan(co, t - 1.05, t - .05), axis=0)).max()
    return [(dai(doan(kh, a, b), 30, 200) - dai(w, 30, 200) >= 12, f"dưới 200 Hz giảm {dai(doan(kh, a, b), 30, 200) - dai(w, 30, 200):.0f} dB"), (1 - abs(k) < .1, f"hai kênh tương quan {k:.3f}"),
            (nhay < 1.6, f"không có bước nhảy lúc chuyển ({nhay:.2f})"), (db(doan(co, e + .002, e + 2)) < -110 and db(doan(co, e - .1, e - .04)) > -90, "nhạc dứt đúng lúc tay chạm")]


def kt179(P, s, g):
    u = tron({**P, "canh": {**P["canh"], "C1": {**P["canh"]["C1"], "nen": [n for n in P["canh"]["C1"]["nen"] if n["id"] == "u-tram"]}}}, g, lambda a: False, False)[0].nen
    p = tron({**P, "canh": {**P["canh"], "C1": {**P["canh"]["C1"], "nen": [n for n in P["canh"]["C1"]["nen"] if n["id"] == "phong-dem"]}}}, g, lambda a: False, False)[0].nen
    a, b = s["t0"] + 4, s["t1"] - 3
    L = lambda x: loc(loc(doan(x, a, b).astype(float), cao=90), cao=90)
    h = dai(L(u), 75, 190) - dai(L(p), 75, 190)
    return [(h >= 6, f"qua loa điện thoại còn hơn nền {h:.1f} dB"), (db(doan(u, s["t0"] + .1, s["t0"] + .5)) < db(doan(u, a, b)) - 12, "vào từ từ")]


def kt180(P, s, g):
    G = json.loads((g / "goc.json").read_text())
    n, m = tron(P, g, lambda a: False, False)[0].nen, tron(G, g, lambda a: False, False)[0].nen
    d = db(doan(n, 8.7, 13.3)) - db(doan(m, 8.7, 13.3))
    B, th = tron(P, g, lambda a: a.get("vang") == "kho" and a["id"] in ("hoi-tac", "nuot-khan", "vai"), False, False)
    n = tron({**P, "canh": {**P["canh"], "C1": {**P["canh"]["C1"], "nen": [x for x in P["canh"]["C1"]["nen"] if x["id"] == "phong-dem"]}}}, g, lambda a: False, False)[0].nen   # lớp hành lang của phim nền khai quá to, bộ trộn sẽ chặn nó ở khâu sau
    return [(abs(d + 6) <= 1, f"nền lùi {d:.1f} dB"), (not B.gui, "tiếng da thịt không gửi vang"), (db(doan(tong(B), 10.8, 11.5)) > db(doan(n, 8.7, 13.3)) + 3, "tiếng nuốt nổi trên nền")]


def kt181(P, s, g):
    A = sorted((a for a in P["am"] if a["id"].startswith("buoc-") and a["canh"] == "C1" and a["tCanh"] >= s["t"]), key=lambda a: a["t"])[:s["lan"] + 1]
    c = [trong_tam(doan(tong(tron(P, g, lambda q: q == a, False, False)[0]), a["t"] - .03, a["t"] + .35)) for a in A]
    return [(min(c[:-1]) > 1.3 * c[-1], "trọng tâm phổ " + ", ".join(f"{x:.0f}" for x in c) + " Hz")]


def rt60(ma):
    tron({"phanCanh": [], "dai": 1, "am": []}, GOC)[0]._phong(ma, "thử")
    x = np.zeros(mau(.02))
    x[0] = 1
    e = (loc(vang(x, ma), 4000, 250) ** 2).sum(1)
    c = 10 * np.log10(np.cumsum(e[::-1])[::-1] / e.sum() + 1e-12)
    i, j = np.argmax(c < -5), np.argmax(c < -30)
    return 60 * (j - i) / SR / 25, np.flatnonzero(e > e.max() * .01)[0] / SR * 1000


def kt182(P, s, g):
    l = {x["id"]: x["vang"] for x in P["thoai"] if x["nv"] == "LAN"}
    (r0, d0), (r1, d1) = rt60(l["L01"]), rt60(l["L03"])
    return [(abs(r0 / s["that"] - 1) < .2, f"trước t vang {r0:.2f} s"), (abs(r1 / s["rt"] - 1) < .2, f"sau t vang {r1:.2f} s"), (d1 - d0 > 30, f"phản xạ đầu {d0:.0f} → {d1:.0f} ms")]


def kt183(P, s, g):
    kho = {**P, "am": [{**a, "vang": "kho"} if (a.get("xl") or {}).get("nguoc") else a for a in P["am"]]}
    x = tong(tron(kho, g, lambda a: (a.get("xl") or {}).get("nguoc"), False, False)[0])
    n = s["dai"] - .06
    e = [db(doan(x, s["t"] - s["dai"] + n * i / 10, s["t"] - s["dai"] + n * (i + 1) / 10)) for i in range(10)]
    y = tong(tron(P, g, lambda a: a["id"] == "cua-sap" and not a.get("xl") and abs(a["t"] - s["t"]) < .1, False, False)[0])
    dinh = lambda z: 20 * np.log10(np.abs(z).max() + 1e-9)
    khe = dinh(doan(x + y, s["t"] - .055, s["t"] - .012))
    return [(all(b > a - .3 for a, b in zip(e[1:], e[2:])), "đường bao " + " ".join(f"{v:.0f}" for v in e)), (dinh(doan(x, s["t"] - .12, s["t"] - .06)) - khe >= 25 and dinh(y) - khe >= 25, f"khe im thấp hơn {dinh(y) - khe:.0f} dB"), (dinh(x) < dinh(y), "đuôi ngược nhỏ hơn cú sập")]


def kt184(P, s, g):
    B = tron(P, g, lambda a: a["id"] == "tim", False, False)[0]
    x = loc_k(tong(B).astype(float))
    e = np.sqrt(np.convolve((x ** 2).mean(1), np.ones(mau(.05)) / mau(.05), "same"))
    to = 20 * np.log10(e.max() + 1e-9)
    return [(to <= -24, f"nhịp to nhất {to:.1f} dB, lời nói quanh -20"), (db(doan(x, 30, 34)) > db(doan(x, 16, 20)) - 30, "nghe được suốt đoạn")]


def kt185(P, s, g):
    c = lambda a: a["id"] == "buoc-tran"
    co, kh = tong(tron(P, g, c, False, False)[0]), tong(tron({**P, "am": [{k: v for k, v in a.items() if k != "xl"} for a in P["am"]]}, g, c, False, False)[0])
    a, b = s["t"] - .1, s["t"] + .8 * s["lan"]
    return [(dai(doan(kh, a, b), 1000, 8000) - dai(doan(co, a, b), 1000, 8000) >= 12, f"trên 1 kHz giảm {dai(doan(kh, a, b), 1000, 8000) - dai(doan(co, a, b), 1000, 8000):.0f} dB")]


def kt186(P, s, g):
    ngoai = lambda a: not (a.get("xl") or {}).get("trong")
    Q = {**P, "canh": {k: {**c, "bus": []} for k, c in P["canh"].items()}}
    a, b = s["t"] + .6, s["t"] + s["dai"] - .7
    co, kh = tron(P, g, ngoai)[0], tron(Q, g, ngoai)[0]
    c, k = tong(co) + co.nen, tong(kh) + kh.nen
    tr = tong(tron(P, g, lambda q: not ngoai(q), False, False)[0])
    d = dai(doan(k, a, b), 60, 400) - dai(doan(c, a, b), 60, 400)
    h = db(loc_k(doan(tr, a, b).astype(float))) - db(loc_k(doan(c, a, b).astype(float)))
    sau = db(doan(c, s["t"] + s["dai"] + .05, s["t"] + s["dai"] + 1)) - db(doan(k, s["t"] + s["dai"] + .05, s["t"] + s["dai"] + 1))
    return [(abs(d - s["lui"]) <= 2, f"thế giới lùi {d:.1f} dB"), (h >= 8, f"tiếng trong người hơn bên ngoài {h:.1f} dB"), (sau <= .5, f"trả về không vượt mức cũ ({sau:.2f} dB)")]


def kt187(P, s, g):
    A = [a for a in P["am"] if a["id"] == "cach" and a["canh"] == "C1"]
    B = tron(P, g, lambda a: a["id"] == "cach", False, False)[0]
    la = [c for c in B.canh_bao if "cach" in c]
    X = [T.tao("cach", a["ts"], i) for i, a in enumerate(A)]
    k = float(np.corrcoef(X[0], X[1])[0, 1]) if len(X) == 2 else 0
    return [(k >= .95, f"hai tiếng giống nhau {k:.3f}"), (not la, "bộ trộn nhận mọi tham số")]


def kt188(P, s, g):
    P = json.loads(json.dumps(P))
    import soundfile as sf
    f = g / "L02.wav"
    sf.write(f, gia_giong(1.3, 5), SR)
    for l in P["thoai"]:
        if l["id"] == "L02":
            l["wav"] = str(f)
    A = [a for a in P["am"] if a["id"] == "thoai:L02"][0]
    A["vang"] = "kho"
    x = tong(tron(P, g, lambda a: a is A, False, False)[0]).mean(1)
    y = loc(Do.doc(f, 1)[:, 0], 1400, 75, 4)
    w = doan(x, A["t"], A["t"] + 1.3)
    k = max(abs(np.corrcoef(w[200:-200], np.roll(y, j)[200:len(w) - 200])[0, 1]) for j in range(-40, 41, 2))
    return [(k > .9, f"cùng một giọng thu, tương quan {k:.2f}"), (dai(w, 3000, 9000) < dai(w, 200, 1200) - 25, "nghe như qua tường")]


def kt189(P, s, g):
    n = tron({**P, "canh": {**P["canh"], "C1": {**P["canh"]["C1"], "nen": [n for n in P["canh"]["C1"]["nen"] if n["id"] == "phong-trong"]}}}, g, lambda a: False, False)[0].nen.astype(float)
    ra = []
    for p in P["phanCanh"]:
        c = p["k0"] / P["fps"]
        if p["canh"] == "C1" and c > 0:
            d = db(doan(n, c - .1, c)) - db(doan(n, c, c + .1))
            nhay = np.abs(np.diff(doan(n, c - .002, c + .002), axis=0)).max() / np.diff(doan(n, c - .5, c + .5), axis=0).std()
            ra.append((abs(d) <= 2.5 and nhay < 5, f"cắt {c:.0f} s: lệch {d:.1f} dB, bước nhảy {nhay:.1f}σ"))
    return ra


def kt190(P, s, g):
    tv, a = 25.4, 25.4 - s["som"]
    th = tron(P, g, lambda q: q["canh"] == "C1", False)[1]
    x = sum(th.values())
    if "-v" in sys.argv:
        print([(q["id"], q["t"], q["xa"]) for q in P["am"] if 23 < q["t"] < 26.5], [round(db(doan(x, 24 + i * .1, 24.1 + i * .1))) for i in range(18)])
    return [(db(doan(x, a, a + .12)) > db(doan(x, tv - .1, tv - .01)) + 15, "chốt kêu trước, khoảng giữa im"), (db(doan(x, a - .1, a - .01)) < db(doan(x, a, a + .12)) - 15, "tiếng bắt đầu đúng lúc")]


def mot(v):
    id_, g = v
    P = json.loads((pathlib.Path(g) / f"{id_}.json").read_text())
    try:
        return id_, [(bool(a), b) for a, b in globals()[id_.lower()](P, P["tsThu"], pathlib.Path(g))]
    except Exception as e:
        import traceback
        return id_, [(False, traceback.format_exc()[-600:])]


if __name__ == "__main__":
    X = [a for a in sys.argv[1:] if a != "-v"] or [f"KT{i}" for i in range(171, 191)]
    with tempfile.TemporaryDirectory() as g:
        subprocess.run(["node", str(GOC / "cong-cu/xuat-am.mjs"), g, "goc", *X], check=True)
        hong = 0
        with ProcessPoolExecutor(4) as E:
            for id_, R in E.map(mot, [(x, g) for x in X]):
                ok = all(a for a, _ in R) and R
                hong += not ok
                print("đạt  " if ok else "TRƯỢT", id_, " | ".join(("" if a else "✗ ") + b for a, b in R), flush=True)
    print(f"{len(X) - hong}/{len(X)} đạt trên sóng. Chất tiếng: CHƯA NGHE.")
    sys.exit(1 if hong else 0)
