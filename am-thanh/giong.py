#!/usr/bin/env python3
"""Giọng nói chạy tại máy, không mạng, không API trả phí.

    python3 am-thanh/giong.py <thoai.json> <giong.json> [--khong-nghe-lai] [--lam-lai]
    python3 am-thanh/giong.py cai [en] [ja] [vi] [nghe-lai]     cài một lần vào ~/.cache/kinhdi (đổi bằng KINHDI_GIONG)
    python3 am-thanh/giong.py giong                              liệt kê mã giọng
    python3 am-thanh/giong.py may                                phần nào đã cài

thoai.json: danh sách câu, hoặc cả phim.json: [{id, chu, ngonNgu, giong, kieu, toc, wav}].
giong.json: {id: {dai, wav, khau, giong, am, gio, kiem}}. `gio` là [[âm, giây đầu, giây cuối]] lấy từ chính mô hình giọng. Câu không đọc được thì vắng mặt, in `thieu-giong`; phim vẫn trộn được.
WAV có sẵn (`wav`) được giữ nguyên nội dung, chỉ tính thời lượng và khẩu hình.

Trong chữ: "..." là ngập ngừng, [nghi 0.8] là nghỉ đúng 0,8 giây.
Mã thoát: 0 kể cả khi thiếu giọng hay có câu nghe lại không khớp (xem kiem.dungChu); 1 khi file vào hỏng.
"""
import difflib
import hashlib
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import unicodedata

DAY = pathlib.Path(__file__).resolve()
GOC = DAY.parents[1]
NHA = pathlib.Path(os.environ.get("KINHDI_GIONG", pathlib.Path.home() / ".cache" / "kinhdi")).expanduser()
GIO_PHIEN = 1   # đổi khi cách lấy giờ âm vị thay đổi: câu trong cache được đọc lại một lần, tiếng ra y hệt
PHIEN = "1"   # đổi khi cách xử lý tiếng thay đổi, để bỏ cache cũ

# Giọng tổng hợp có sẵn trong model, không nhái ai. Tên nội bộ chỉ nằm ở đây, không bao giờ đưa vào câu đọc.
GIONG = {
    "en-nu-1": ("kokoro", "af_heart", "nữ Mỹ, ấm"), "en-nu-2": ("kokoro", "af_bella", "nữ Mỹ, trẻ"), "en-nu-3": ("kokoro", "af_sarah", "nữ Mỹ, trầm tĩnh"),
    "en-nam-1": ("kokoro", "am_michael", "nam Mỹ, trung niên"), "en-nam-2": ("kokoro", "am_fenrir", "nam Mỹ, dày"), "en-nam-3": ("kokoro", "am_puck", "nam Mỹ, trẻ"),
    "en-anh-nu-1": ("kokoro", "bf_emma", "nữ Anh"), "en-anh-nam-1": ("kokoro", "bm_george", "nam Anh, già"),
    "ja-nu-1": ("kokoro", "jf_alpha", "nữ Nhật"), "ja-nu-2": ("kokoro", "jf_tebukuro", "nữ Nhật, cao"), "ja-nam-1": ("kokoro", "jm_kumo", "nam Nhật"),
    "vi-nu-1": ("vieneu", "Trúc Ly", "nữ Bắc, tự nhiên"), "vi-nu-2": ("vieneu", "Ngọc Linh", "nữ Bắc, kể chuyện"),
    "vi-nam-1": ("vieneu", "Hải Đăng", "nam Bắc, tự nhiên"), "vi-nam-2": ("vieneu", "Thái Sơn", "nam Nam, kể chuyện"),
}
MAC_DINH = {"en": "en-nu-1", "ja": "ja-nu-1", "vi": "vi-nu-1"}
# kiểu nói: (tốc độ, nghỉ giữa câu, nghỉ ở dấu ba chấm)
KIEU = {"thuong": (1.0, .32, .55), "cham": (.86, .5, .8), "so": (.93, .42, .7), "gap": (1.14, .16, .3), "yeu": (.88, .5, .85),
        "thi-tham": (.9, .42, .7), "to": (.97, .3, .5), "het": (1.0, .25, .4)}
GANG = {"to": .6, "het": 1.0}   # mức gắng giọng

KOKORO = {"kokoro-v1.0.onnx": "7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5",
          "voices-v1.0.bin": "bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d"}
KOKORO_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
HF = {  # kho, commit đã kiểm, thư mục, mẫu file
    "vi": [("pnnbao-ump/VieNeu-TTS-v3-Turbo", "b5daee790bf7f94da74232259b4d8388dd2b80a7", "vieneu-v3-turbo",
            ["LICENSE", "NOTICE", "README.md", "denoiser.onnx", "speaker_encoder.onnx", "onnx_int8/*"]),
           ("OpenMOSS-Team/MOSS-Audio-Tokenizer-Nano-ONNX", "ceff0d0749bfb3fa2d61149794ec6feef0d1e1ae", "moss-codec-nano-onnx",
            ["README.md", "LICENSE*", "moss_audio_tokenizer_*", "codec_browser_onnx_meta.json"])],
    "nghe-lai": [("Systran/faster-whisper-small", "536b0662742c02347bc0e980a01041f333bce120", "whisper-small", ["*"])],
}
PY = {"kokoro": NHA / "venv-kokoro/bin/python", "vieneu": NHA / "vieneu/venv/bin/python", "nghe": NHA / "vieneu/venv/bin/python"}


def co_may():
    m = NHA / "vieneu/models"
    k = PY["kokoro"].exists() and all((NHA / "kokoro" / f).exists() for f in KOKORO)
    return {"kokoro": k, "vieneu": PY["vieneu"].exists() and (m / "vieneu-v3-turbo/onnx_int8").is_dir() and (m / "moss-codec-nano-onnx").is_dir(),
            "nghe": PY["nghe"].exists() and (m / "whisper-small/model.bin").exists()}


# ————————————————————————————— CÀI —————————————————————————————
def _venv(duong, goi, khoa):
    """Cài gói vào venv riêng. `khoa` ghim mọi gói phụ thuộc: để tự chọn thì trình cài từng lấy phải bản cũ không chạy được."""
    if not duong.exists():
        if shutil.which("uv"):
            subprocess.run(["uv", "venv", "--python", "3.12", str(duong.parents[1])], check=True)
        else:
            subprocess.run([shutil.which("python3.12") or sys.executable, "-m", "venv", str(duong.parents[1])], check=True)
    cai_goi = ["uv", "pip", "install", "--python", str(duong)] if shutil.which("uv") else [str(duong), "-m", "pip", "install"]
    subprocess.run([*cai_goi, "-q", "-c", str(DAY.parent / "khoa-goi" / khoa), *goi], check=True)


def _bam(f):
    h = hashlib.sha256()
    with open(f, "rb") as r:
        for k in iter(lambda: r.read(1 << 20), b""):
            h.update(k)
    return h.hexdigest()


def cai(phan):
    """Cài phần được yêu cầu. Chạy lại an toàn. Cần mạng tới pypi.org, github.com (en, ja) và huggingface.co (vi, nghe-lai)."""
    phan = set(phan or ["en", "ja", "vi", "nghe-lai"])
    if phan & {"en", "ja"}:
        _venv(PY["kokoro"], ["kokoro-onnx", "soundfile"] + (["misaki[ja]", "pyopenjtalk"] if "ja" in phan else []), "kokoro.txt")
        d = NHA / "kokoro"
        d.mkdir(parents=True, exist_ok=True)
        for ten, ma in KOKORO.items():
            f = d / ten
            if not f.exists() or _bam(f) != ma:
                print("tải", ten, flush=True)
                subprocess.run(["curl", "-fL", "--retry", "3", "-sS", "-o", str(f) + ".tam", KOKORO_URL + ten], check=True)
                if _bam(f"{f}.tam") != ma:
                    sys.exit(f"{ten}: sai sha256, không dùng")
                os.replace(f"{f}.tam", f)
        if "ja" in phan:   # lần gọi đầu thư viện tự tải từ điển, làm luôn lúc cài
            subprocess.run([str(PY["kokoro"]), "-c", "import pyopenjtalk; pyopenjtalk.g2p('あ')"], check=True)
    if phan & {"vi", "nghe-lai"}:
        _venv(PY["vieneu"], ["huggingface_hub", "soundfile"] + (["vieneu", "sea-g2p"] if "vi" in phan else [])
              + (["faster-whisper", "scipy"] if "nghe-lai" in phan else []), "vieneu.txt")
        for p in ("vi", "nghe-lai"):
            for kho, ban, ten, mau_ in HF[p] if p in phan else []:
                print("tải", kho, flush=True)
                subprocess.run([str(PY["vieneu"]), "-c",
                                f"from huggingface_hub import snapshot_download as s; s({kho!r}, revision={ban!r}, local_dir={str(NHA / 'vieneu/models' / ten)!r}, allow_patterns={mau_!r})"], check=True)
    print(json.dumps(co_may()))


# ————————————————————————————— THỢ: chạy trong venv của từng bộ —————————————————————————————
def tung_cau(viec, lam):
    """Làm từng câu; câu hỏng thì bỏ riêng câu đó và nêu lý do."""
    xong = []
    for v in viec:
        try:
            lam(v)
            xong.append(v)
        except Exception as e:
            print(f"bỏ câu {v.get('chu', v.get('khoa'))!r}: {e!r}", file=sys.stderr)
    return xong


TRE_KOKORO = -.05   # giờ trong mạng đi sau tiếng ra hai khung 25 ms; đo bằng tương quan với độ to, gió, F1 trên cả giọng nữ và nam
LOP_CHU_Y, DAU_CHU_Y = 6, {1: .145, 2: .200, 0: .255}   # các đầu chú ý bám chữ của VieNeu v3 Turbo và khoảng nhìn trước (giây) của từng đầu


def tho_kokoro(viec):
    import numpy as np
    import soundfile as sf
    from kokoro_onnx import Kokoro
    may = {}

    def lam(v):
        if v["ngonNgu"] == "ja":
            if "ja" not in may:
                from misaki import ja as J   # chỉ có khi đã cài phần ja
                may["ja"] = J.JAG2P(version="pyopenjtalk")
            # chuỗi trả thẳng có kèm dấu cao độ ở cuối, chỉ lấy âm vị của từng từ
            v["am"] = "".join(t.phonemes + t.whitespace for t in may["ja"](v["chu"])[1]).strip()
        if "k" not in may and ("ra" in v or v["ngonNgu"] != "ja"):
            import onnxruntime as ort
            s = ort.InferenceSession(mo_dau_ra(NHA / "kokoro/kokoro-v1.0.onnx", ["/encoder/Clip_output_0"]), providers=["CPUExecutionProvider"])
            s._model_path = str(NHA / "kokoro/kokoro-v1.0.onnx")
            k = may["k"] = Kokoro.from_session(s, str(NHA / "kokoro/voices-v1.0.bin"))
            k.has_timings = True
        if v["ngonNgu"] != "ja":
            v["am"] = may["k"].tokenizer.phonemize(v["chu"], "en-gb" if v.get("ten", "").startswith("b") else "en-us")
        if "ra" in v:
            k, sr = may["k"], 24000   # gọi thẳng bước trong: create() thấy có giờ thì tự chèn thêm nghỉ, tiếng sẽ khác bản cũ
            giong_, _, lo = k._prepare(v["am"], v["ten"], v["toc"], "en-us", True, .25, .1)
            x, gio = k._create_batches(lo, giong_, v["toc"], True)
            v["gioKyTu"] = [[g.phoneme, round(float(g.start) + TRE_KOKORO, 4), round(float(g.end) + TRE_KOKORO, 4)] for g in gio]
            sf.write(v["ra"], np.asarray(x, np.float32), sr, subtype="FLOAT")
    return tung_cau(viec, lam)


def tho_vieneu(viec):
    os.environ.update(HF_HUB_OFFLINE="1", HF_HUB_DISABLE_TELEMETRY="1")
    import numpy as np
    import soundfile as sf
    import vieneu._v3_turbo_engine.onnx_runtime_lite as orl
    m = NHA / "vieneu/models"
    goc = orl.OnnxV3LiteEngine.__init__

    def khoi(self, *a, **kw):   # API công khai không cho chỉ thư mục codec, nếu không đặt thì nó đòi mạng
        kw.setdefault("codec_dir", str(m / "moss-codec-nano-onnx"))
        return goc(self, *a, **kw)
    orl.OnnxV3LiteEngine.__init__ = khoi
    from vieneu import Vieneu
    tts = Vieneu(mode="v3turbo", backend="onnx", backbone_repo=str(m / "vieneu-v3-turbo"), onnx_dir=str(m / "vieneu-v3-turbo/onnx_int8"))

    nghe = nghe_chu_y(tts, orl, m / "vieneu-v3-turbo/onnx_int8")

    def lam(v):
        np.random.seed(v["seed"] % 2 ** 32)
        nghe.clear()
        x = tts.infer(v["chu"], voice=v["ten"], apply_watermark=False, temperature=.7)
        sf.write(v["ra"], np.asarray(x, np.float32), 48000, subtype="FLOAT")
        # câu dài bị cắt thành nhiều đợt, hoặc đọc lại vì nghi nói thêm: chỉ tin khi đúng một đợt khớp độ dài tiếng
        hop = [q for q in nghe if q["am"] is not None and (len(q["A"]) - 1) * 3840 <= len(x) <= (len(q["A"]) + 1) * 3840]
        v["am"] = " ".join(dict.fromkeys(q["am"] for q in nghe if q["am"]))
        if hop and len({q["am"] for q in nghe if q["am"]}) == 1:
            v["chuY"] = dict(cat=hop[-1]["cat"], A=np.round(np.stack(hop[-1]["A"]), 3).tolist())
    return tung_cau(viec, lam)


def nghe_chu_y(tts, orl, d):
    """Ghi lại lúc đọc mỗi khung 80 ms thì mô hình đang nhìn vào âm vị nào. Chỉ đọc thêm đầu ra, không đổi tiếng.
    Không gắn được (đổi bản thư viện) thì trả danh sách rỗng, khẩu hình tự căn bằng tiếng."""
    import numpy as np
    import onnxruntime as ort
    nhat = []
    try:
        e = next(v for v in vars(tts).values() if isinstance(v, orl.OnnxV3LiteEngine))
        lop = f"/Softmax_{LOP_CHU_Y}_output_0"
        so = ort.SessionOptions()
        so.intra_op_num_threads = e.ort_intra_op_threads
        so.add_session_config_entry("session.intra_op.allow_spinning", "0")
        so.add_session_config_entry("session.model_external_initializers_file_folder_path", str(d))
        mo = {k: ort.InferenceSession(mo_dau_ra(d / f"vieneu_{f}.onnx", [lop]), so, providers=["CPUExecutionProvider"])
              for k, f in (("sess_pre", "prefill"), ("sess_dec", "decode_step"))}
    except Exception as loi:
        print(f"bỏ câu -- không lấy được giờ âm vị tiếng Việt, sẽ căn bằng tiếng: {loi!r}", file=sys.stderr)
        return nhat

    class Nghe:
        def __init__(self, ten):
            self.ten = ten

        def run(self, ra, vao):
            q = mo[self.ten].run(ra, vao)
            if self.ten == "sess_pre":
                nhat.append(dict(am=nhat[-1]["am"], cat=nhat[-1]["cat"], A=[]) if nhat and nhat[-1]["A"] else dict(nhat.pop(), A=[]))
            a, c = q[-1][0][:, -1], nhat[-1]["cat"]
            nhat[-1]["A"].append(a[list(DAU_CHU_Y), 2:2 + len(c)])
            return q[:-1]
    goc = e._build_rows

    def hang(am, *a):
        o = e.tokenizer.encode(am, add_special_tokens=False)
        nhat.append(dict(am=am, cat=[list(c) for c in o.offsets], A=[]))
        return goc(am, *a)
    e._build_rows, e.sess_pre, e.sess_dec = hang, Nghe("sess_pre"), Nghe("sess_dec")
    return nhat


def tho_nghe(viec):
    os.environ.update(HF_HUB_OFFLINE="1")
    import numpy as np
    import soundfile as sf
    from faster_whisper import WhisperModel
    from scipy.signal import resample_poly
    w = WhisperModel(str(NHA / "vieneu/models/whisper-small"), device="cpu", compute_type="int8", cpu_threads=2)
    for v in viec:
        x, sr = sf.read(v["f"])   # đưa thẳng mẫu vào, khỏi phụ thuộc PyAV
        x = resample_poly(x, 1, sr // 16000).astype(np.float32)
        doan, _ = w.transcribe(x, language=v["ngonNgu"], beam_size=3, condition_on_previous_text=False)
        v["nghe"] = " ".join(d.text.strip() for d in doan)
    return viec


def _varint(n):
    r = b""
    while n > 127:
        r += bytes([n & 127 | 128])
        n >>= 7
    return r + bytes([n])


def mo_dau_ra(tep, ten):
    """Nội dung file ONNX có thêm đầu ra cho các tensor nằm giữa mạng, không đổi trọng số nên tiếng không đổi.
    Protobuf cho nối hai bản tin lại thì các trường lặp được gộp, nên chỉ cần nối một GraphProto chỉ chứa `output`."""
    g = b""
    for t in ten:
        v = b"\x0a" + _varint(len(t.encode())) + t.encode()
        g += b"\x62" + _varint(len(v)) + v
    return pathlib.Path(tep).read_bytes() + b"\x3a" + _varint(len(g)) + g


THO = {"kokoro": tho_kokoro, "vieneu": tho_vieneu, "nghe": tho_nghe}


def goi_tho(may, viec, tam):
    if not viec:
        return []
    vao, ra = tam / f"{may}.vao.json", tam / f"{may}.ra.json"
    vao.write_text(json.dumps(viec, ensure_ascii=False), encoding="utf-8")
    ra.unlink(missing_ok=True)
    env = {**os.environ, "OMP_NUM_THREADS": os.environ.get("OMP_NUM_THREADS", "2"), "TOKENIZERS_PARALLELISM": "false"}
    r = subprocess.run([str(PY[may]), str(DAY), "--tho", may, str(vao), str(ra)], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    if r.returncode or not ra.exists():
        print(f"giọng: bộ {may} hỏng: {r.stderr.strip()[-400:]}", file=sys.stderr)
        return []
    print("".join(f"giọng: {d}\n" for d in r.stderr.splitlines() if d.startswith("bỏ câu")), end="", file=sys.stderr)
    return json.loads(ra.read_text(encoding="utf-8"))


# ————————————————————————————— XỬ LÝ TIẾNG —————————————————————————————
def thi_tham(x, sr):
    """Nói thường → thì thầm: giữ hình ống miệng (LPC), thay dây thanh rung bằng hơi thở."""
    import numpy as np
    from scipy.linalg import solve_toeplitz
    from scipy.signal import lfilter
    from dsp import hat, loc, rng
    dai, buoc, bac = int(.024 * sr), int(.006 * sr), 22
    w = np.hanning(dai)
    y = np.pad(np.append(x[0], x[1:] - .95 * x[:-1]), dai)
    on = rng(hat("thi-tham", len(x))).standard_normal(len(y))
    ra = np.zeros(len(y))
    for i in range(0, len(y) - dai, buoc):
        k = y[i:i + dai] * w
        nl = float(k @ k)
        if nl < 1e-7:
            continue
        r = np.correlate(k, k, "full")[dai - 1:dai + bac]
        r[0] *= 1.0005
        a = solve_toeplitz(r[:-1], r[1:])
        e = lfilter([1], np.r_[1, -a * .992 ** np.arange(1, bac + 1)], on[i:i + dai] * w)   # nới cộng hưởng: thanh quản mở
        ra[i:i + dai] += e * w * np.sqrt(nl / (float(e @ e) + 1e-12))
    ra = ra[dai:dai + len(x)] * (buoc / (w @ w) * 1.0)
    return loc(ra, sr * .44, 260) if sr == 48000 else ra


def to_tieng(x, sr, k):
    """Giọng thường → nói to: dây thanh đóng gấp nên dải 1–4 kHz nổi lên, tiếng đều và hơi gắt. Không đổi cao độ, không đổi giờ."""
    import numpy as np
    from scipy.ndimage import gaussian_filter1d
    from scipy.signal import butter, sosfiltfilt
    y = x + sosfiltfilt(butter(1, [1100, 4200], "band", fs=sr, output="sos"), x) * 1.5 * k
    bao = np.sqrt(gaussian_filter1d(y * y, .012 * sr) + 1e-9)
    y = y * (bao / (np.percentile(bao, 95) + 1e-9) + .03) ** (-.35 * k)
    y /= np.abs(y).max() + 1e-9
    return np.tanh(y * (1 + 1.2 * k)) / np.tanh(1 + 1.2 * k) * np.abs(x).max()


def gio_goc(v, x, sr):
    """Giờ từng âm trong một mảnh vừa đọc, trước khi cắt lặng: [[âm, đầu, cuối]] hoặc None."""
    import numpy as np
    from khau import am_viet, can_am, chuoi_am, moi_cuoi_viet
    if v.get("gioKyTu"):
        g = v["gioKyTu"]
        am = chuoi_am("".join(q[0][:1] or " " for q in g), True)
        if v["ngonNgu"] == "ja":
            am = [("ɯ" if a[0] == "u" else a[0], *a[1:]) for a in am]
        return [[a, g[i][1], g[j - 1][2]] for a, _, i, j in am]
    if v.get("chuY") and v["ngonNgu"] == "vi":
        am = chuoi_am(am_viet(v["am"]), True)
        A = np.array(v["chuY"]["A"])   # khung × đầu × mẩu chữ
        t = np.arange(len(A)) - .5
        k = np.arange(0, len(x) / sr, .01)
        P = np.zeros((len(am), len(k)))
        for m, (a, b) in enumerate(v["chuY"]["cat"]):
            h = sum(np.interp(k, t * .08 + tre, A[:, d, m], left=0, right=0) for d, tre in enumerate(DAU_CHU_Y.values())) / len(DAU_CHU_Y)
            for i, e in enumerate(am):
                P[i] += h * max(0, min(b, e[3]) - max(a, e[2])) / max(1, b - a)
        tong = P.sum(0)
        P = np.where(tong > .25, P / np.maximum(tong, 1e-6), 1)   # chỗ không đầu nào nhìn tới thì để tiếng quyết
        return [list(d) for d in can_am(x, sr, [a[:2] for a in moi_cuoi_viet(am)], (k, P))[0]] or None
    return None


def doi_gio(gio, f, dai):
    """Áp phép đổi giờ f, bỏ âm rơi hẳn vào phần đã cắt."""
    if gio is None:
        return None
    ra = [[a, min(max(f(t0), 0), dai), min(max(f(t1), 0), dai)] for a, t0, t1 in gio]
    return [q for q in ra if q[2] - q[1] > .004 or q[0] != "_"]


def tia(x, sr, lang=1e9, ca_gio=False):
    """Cắt lặng hai đầu, rút khoảng lặng lạ ở giữa về nửa giây. `ca_gio`: trả kèm hàm đổi giờ cũ → giờ mới."""
    import numpy as np
    h = sr // 100
    n = len(x) // h
    if n < 3:
        return (x, lambda t: t) if ca_gio else x
    e = 10 * np.log10((x[:n * h] ** 2).reshape(n, h).mean(1) + 1e-12)
    co = e > max(np.percentile(e, 95) - 42, -62)
    vt = np.flatnonzero(co)
    if not len(vt):
        return (x[:0], lambda t: 0) if ca_gio else x[:0]
    a, b = max(0, vt[0] - 3), min(n, vt[-1] + 7)
    giu = np.zeros(n, bool)
    giu[a:b] = True
    i = a
    while i < b:
        if not co[i]:
            j = i
            while j < b and not co[j]:
                j += 1
            if j - i > lang * 100:
                giu[i + 25:j - 25] = False
            i = j
        else:
            i += 1
    y = x[:n * h].reshape(n, h)[giu].ravel().copy()
    m = min(len(y) // 2, int(.008 * sr))
    y[:m] *= np.linspace(0, 1, m)
    y[-m:] *= np.linspace(1, 0, m)
    if ca_gio:
        con = np.r_[0, np.cumsum(giu)] * h / sr
        return y, lambda t: float(np.interp(t, np.arange(n + 1) * h / sr, con))
    return y


def manh_cau(chu, kieu):
    """Chữ → [(chữ hoặc None, giây nghỉ sau)]."""
    _, nghi, cham_lung = KIEU[kieu]
    ra = []
    for doan in re.split(r"(\[nghi\s*[\d.]+\])", chu):
        m = re.match(r"\[nghi\s*([\d.]+)\]", doan)
        if m:
            if ra:
                ra[-1] = (ra[-1][0], float(m[1]))
            continue
        for c in re.findall(r"[^.!?…。！？]+[.!?…。！？]*[\"”'’」)]*", doan):
            c = c.strip()
            if not re.search(r"\w", c):
                continue
            lung = bool(re.search(r"\.\.|…", c))
            # bộ đọc hay đọc hỏng dấu ba chấm, nên thay bằng dấu phẩy rồi tự chèn nghỉ
            c = re.sub(r"\.{2,}|…+", "、" if re.search(r"[\u3040-\u30ff]", c) else ",", c)
            ra.append((c, cham_lung if lung else nghi))
    return ra


def ghep(manh, sr):
    import numpy as np
    from math import gcd
    from scipy.signal import resample_poly
    ra = []
    for i, (x, nghi) in enumerate(manh):
        g = gcd(48000, sr)
        ra.append(resample_poly(x, 48000 // g, sr // g))
        if i < len(manh) - 1:
            ra.append(np.zeros(int(nghi * 48000)))
    return np.r_[np.zeros(1440), np.concatenate(ra), np.zeros(2880)]


def chuan_chu(s, ngon_ngu):
    s = unicodedata.normalize("NFKC", s).lower()
    return re.sub(r"[\W_]+", "", s) if ngon_ngu == "ja" else re.sub(r"[^\w]+", " ", s.replace("'", "")).strip()


def khac(a, b):
    """0 là giống hệt, 1 là khác hẳn."""
    return round(1 - difflib.SequenceMatcher(None, a, b, autojunk=False).ratio(), 3)


# ————————————————————————————— CHÍNH —————————————————————————————
def doc_cau(c, may):
    """Chọn bộ đọc cho một câu. Trả None nếu chưa có giọng dùng được."""
    nn = c.get("ngonNgu") or "en"
    ma = c.get("giong") if c.get("giong") in GIONG else MAC_DINH.get(nn)
    if ma and not ma.startswith(nn):
        ma = MAC_DINH.get(nn)   # vai đổi ngôn ngữ thì không đọc tiếng Nhật bằng giọng Việt
    if not ma or not may[GIONG[ma][0]]:
        return None
    kieu = c.get("kieu") if c.get("kieu") in KIEU else "thuong"
    toc = float(c.get("toc") or 1) * KIEU[kieu][0]
    khoa = hashlib.sha1(json.dumps([PHIEN, ma, GIONG[ma][:2], c["chu"], kieu, round(toc, 3)], ensure_ascii=False).encode()).hexdigest()[:20]
    return dict(c=c, nn=nn, ma=ma, kieu=kieu, toc=toc, khoa=khoa, bo=GIONG[ma][0], ten=GIONG[ma][1])


def doc(ds, tam, lan):
    """Đọc một loạt câu, trả {khoa: (tiếng 48 kHz, âm vị, bản có thanh để nghe lại, giờ từng âm hoặc None)}."""
    import soundfile as sf
    viec = {"kokoro": [], "vieneu": []}
    for q in ds:
        q["manh"] = manh_cau(q["c"]["chu"], q["kieu"])
        for i, (c, _) in enumerate(q["manh"]):
            viec[q["bo"]].append(dict(chu=c, ngonNgu=q["nn"], ten=q["ten"], toc=round(q["toc"] * (1 - .03 * lan), 3),
                                      seed=int(q["khoa"][:8], 16) + 977 * lan, ra=str(tam / f"{q['khoa']}-{i}.wav")))
    am = {v["ra"]: v for bo in viec for v in goi_tho(bo, viec[bo], tam)}
    ra = {}
    for q in ds:
        manh, thanh, ipa, gio, luc, sr = [], [], [], [], .03, 48000
        for i, (_, nghi) in enumerate(q["manh"]):
            f = str(tam / f"{q['khoa']}-{i}.wav")
            if f not in am or not pathlib.Path(f).exists():
                break
            x, sr = sf.read(f)
            g = gio_goc(am[f], x, sr)
            x, doi = tia(x, sr, .6, True)
            g = doi_gio(g, doi, len(x) / sr)
            if q["bo"] == "vieneu" and abs(q["toc"] - 1) > .02:   # bộ tiếng Việt không có tham số tốc độ
                x = co_gian(x, sr, q["toc"])
                g = doi_gio(g, lambda t: t / q["toc"], len(x) / sr)
            thanh.append((x, nghi))
            if q["kieu"] == "thi-tham":
                x = thi_tham(x, sr)
            elif q["kieu"] in GANG:
                x = to_tieng(x, sr, GANG[q["kieu"]])
            manh.append((x, nghi))
            ipa.append(am[f].get("am") or "")
            if gio is not None and g:
                gio += ([["_", gio[-1][2], luc + g[0][1]]] if gio else []) + [[a, luc + t0, luc + t1] for a, t0, t1 in g]
            else:
                gio = None   # một mảnh không có giờ thì cả câu căn bằng tiếng
            luc += len(x) / sr + nghi
        else:
            if manh:
                ra[q["khoa"]] = (ghep(manh, sr), " , ".join(ipa) if all(ipa) else None, ghep(thanh, sr),
                                   [[a, round(t0, 3), round(t1, 3)] for a, t0, t1 in gio] if gio else None)
    return ra


def co_gian(x, sr, toc):
    """Đổi tốc độ, giữ cao độ, nhờ bộ lọc atempo của ffmpeg."""
    import numpy as np
    r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", f"atempo={toc:.3f}", "-f", "f32le", "-"],
                       input=x.astype(np.float32).tobytes(), stdout=subprocess.PIPE, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(float)


def kiem_tieng(x):
    import numpy as np
    import do as Do
    lang = [d for d in Do.khoang_lang(x) if d[1] - d[0] > 1.2]
    return dict(cat=bool(Do.cat_dinh(x)["biCat"]), re=bool(Do.tim_re(x)["biRe"]), lang=[[round(a, 2), round(b, 2)] for a, b in lang],
                dinh=round(float(20 * np.log10(np.abs(x).max() + 1e-9)), 1))


def chay(vao, ra, nghe_lai=True, lam_lai=False):
    import numpy as np
    import soundfile as sf
    sys.path.insert(0, str(DAY.parent))
    import do as Do
    from dsp import loc
    from khau import KHAU_PHIEN, khau_hinh
    from tron import tim_wav
    P = json.loads(pathlib.Path(vao).read_text(encoding="utf-8"))
    ds = P["thoai"] if isinstance(P, dict) else P
    may = co_may()
    kho, tam = NHA / "cau", NHA / "tam" / str(os.getpid())
    kho.mkdir(parents=True, exist_ok=True)
    tam.mkdir(parents=True, exist_ok=True)
    ket, thieu, can = {}, [], []
    for c in ds:
        f = tim_wav(c.get("wav"), pathlib.Path(vao).resolve().parent)
        if f and kho not in f.parents and not c.get("tuDoc"):
            x, sr = sf.read(f, always_2d=True)
            ket[c["id"]] = dict(dai=round(len(x) / sr, 3), wav=c["wav"], khau=khau_hinh(x.mean(1), sr, c["chu"], c.get("ngonNgu") or "en"), giong="wav-co-san")
            continue
        if not re.search(r"\w", re.sub(r"\[nghi.*?\]", "", c["chu"])):
            thieu.append((c["id"], "câu không có chữ để đọc"))
            continue
        q = doc_cau(c, may)
        if q:
            can.append(q)
        else:
            thieu.append((c["id"], f"chưa cài giọng {c.get('ngonNgu') or 'en'}"))

    def xong_roi(q):
        f = kho / f"{q['khoa']}.json"
        if lam_lai or not f.exists():
            return False
        j = json.loads(f.read_text(encoding="utf-8"))
        if j.get("gioPhien") != GIO_PHIEN:   # câu đọc từ trước khi có giờ âm vị
            return False
        if j.get("khauPhien") != KHAU_PHIEN and (kho / f"{q['khoa']}.wav").exists():   # chỉ tính lại hình miệng, không đọc lại giọng
            x, sr = sf.read(kho / f"{q['khoa']}.wav")
            j |= dict(khau=khau_hinh(x, sr, q["c"]["chu"], q["nn"], j.get("am"), gio=j.get("gio")), khauPhien=KHAU_PHIEN)
            f.write_text(json.dumps(j, ensure_ascii=False), encoding="utf-8")
        return not (nghe_lai and may["nghe"]) or "ngheLai" in j["kiem"]
    moi = {q["khoa"]: q for q in can if not xong_roi(q)}
    sai = []
    for lan in range(3):   # câu nghe lại thấy sai chữ thì đọc lại, tối đa hai lần
        xong = doc(list(moi.values()), tam, lan)
        con = {}
        for khoa, (x, am, thanh, gio) in xong.items():
            q = moi[khoa]
            x = loc(x, cao=70)
            x *= 10 ** ((-20 - Do.lufs(np.r_[np.zeros(24000), x, np.zeros(24000)])) / 20)
            x *= min(1, .89 / np.abs(x).max())
            f = kho / f"{khoa}.wav"
            sf.write(f, x, 48000, subtype="PCM_24")
            sf.write(tam / f"{khoa}.nghe.wav", thanh, 48000)   # kiểm chữ trên bản có thanh: bộ nhận dạng không nghe nổi thì thầm
            am_tiet = max(1, len(re.findall(r"[aeiouyăâêôơưɐ-ʯ]+", chuan_chu(q["c"]["chu"], q["nn"]), re.I)) if q["nn"] != "ja" else len(chuan_chu(q["c"]["chu"], "ja")))
            kiem = kiem_tieng(x) | dict(amTietGiay=round(am_tiet / max(.2, len(x) / 48000 - .09), 1), lanDoc=lan + 1)
            (kho / f"{khoa}.json").write_text(json.dumps(dict(
                dai=round(len(x) / 48000, 3), khau=khau_hinh(x, 48000, q["c"]["chu"], q["nn"], am, gio=gio), giong=q["ma"], am=am,
                gio=gio, gioTu=("mo-hinh" if gio else "can-tieng"), gioPhien=GIO_PHIEN, khauPhien=KHAU_PHIEN, kiem=kiem), ensure_ascii=False), encoding="utf-8")
        if nghe_lai and may["nghe"] and xong:
            nghe = goi_tho("nghe", [dict(f=str(tam / f"{k}.nghe.wav"), ngonNgu=moi[k]["nn"], khoa=k) for k in xong], tam)
            amvi = {}
            if may["kokoro"]:   # tiếng Nhật so bằng âm vị: cùng một tiếng có thể viết kanji hoặc kana
                nhat = [dict(chu=s, ngonNgu="ja", khoa=n["khoa"], ben=b) for n in nghe if n["ngonNgu"] == "ja" and n["nghe"]
                        for b, s in (("goc", moi[n["khoa"]]["c"]["chu"]), ("nghe", n["nghe"]))]
                amvi = {(v["khoa"], v["ben"]): re.sub(r"[^\w]", "", v["am"]) for v in goi_tho("kokoro", nhat, tam)}
            for n in nghe:
                k, q = n["khoa"], moi[n["khoa"]]
                a = amvi.get((k, "goc")) or chuan_chu(re.sub(r"\[nghi.*?\]", "", q["c"]["chu"]), q["nn"])
                b = amvi.get((k, "nghe")) or chuan_chu(n["nghe"], q["nn"])
                j = json.loads((kho / f"{k}.json").read_text(encoding="utf-8"))
                j["kiem"] |= dict(ngheLai=n["nghe"], khac=khac(a, b))
                j["kiem"]["dungChu"] = khac(a, b) <= .34
                (kho / f"{k}.json").write_text(json.dumps(j, ensure_ascii=False), encoding="utf-8")
                if not j["kiem"]["dungChu"]:
                    con[k] = q
        moi = con
        if not moi:
            break
    sai = list(moi)
    thu_muc = pathlib.Path(ra).resolve().parent / "giong"
    for q in can:
        f = kho / f"{q['khoa']}.json"
        if not f.exists():
            thieu.append((q["c"]["id"], f"bộ {q['bo']} không đọc được"))
            continue
        thu_muc.mkdir(parents=True, exist_ok=True)
        w = thu_muc / f"{q['c']['id']}.wav"
        shutil.copyfile(kho / f"{q['khoa']}.wav", w)
        ket[q["c"]["id"]] = json.loads(f.read_text(encoding="utf-8")) | dict(wav=str(w.relative_to(GOC)) if GOC in w.parents else str(w), tuDoc=True)
        if q["khoa"] in sai:
            print(f"giọng: câu {q['c']['id']} nghe lại không khớp chữ: «{ket[q['c']['id']]['kiem'].get('ngheLai')}»", file=sys.stderr)
    shutil.rmtree(tam, ignore_errors=True)
    pathlib.Path(ra).parent.mkdir(parents=True, exist_ok=True)
    pathlib.Path(ra).write_text(json.dumps(ket, ensure_ascii=False), encoding="utf-8")
    for i, ly in thieu:
        print(f"thieu-giong {i}: {ly}", file=sys.stderr)
    print(f"giọng: {len(ket)}/{len(ds)} câu có tiếng, {len(thieu)} thieu-giong, {len(sai)} câu sai chữ. CHƯA NGHE")
    return 0


def main(a):
    if a[:1] == ["--tho"]:
        sys.path.pop(0)   # thư mục này có dsp.py, do.py; đừng để thư viện trong venv nhặt nhầm
        ket = THO[a[1]](json.loads(pathlib.Path(a[2]).read_text(encoding="utf-8")))
        pathlib.Path(a[3]).write_text(json.dumps(ket, ensure_ascii=False), encoding="utf-8")
        return 0
    if a[:1] == ["cai"]:
        cai(a[1:])
        return 0
    if a[:1] == ["giong"]:
        for m, (bo, _, mo) in GIONG.items():
            print(f"{m:14} {bo:8} {mo}")
        return 0
    if a[:1] == ["may"]:
        print(json.dumps(co_may()))
        return 0
    o = [x for x in a if not x.startswith("--")]
    if len(o) != 2:
        print(__doc__, file=sys.stderr)
        return 1
    return chay(o[0], o[1], "--khong-nghe-lai" not in a, "--lam-lai" in a)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
