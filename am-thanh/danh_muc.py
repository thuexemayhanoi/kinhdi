#!/usr/bin/env python3
"""Sinh am-thanh/danh-muc.json từ kho tiếng và kho nhạc, để bảng tổng đọc.

    python3 am-thanh/danh_muc.py            ghi lại file
    python3 am-thanh/danh_muc.py --kiem     thoát 1 nếu file đang có không khớp mã nguồn
"""
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import nhac as M
import tieng as T

TEP = pathlib.Path(__file__).resolve().parent / "danh-muc.json"


def lap():
    ra = []
    for k in T.KHO.values():
        ra.append(dict(id=k["id"], ten=k["ten"], nhom="moi-truong" if k["kieu"] == "nen" else k["nhom"], loai=k["loai"] if k["kieu"] != "nen" else "nen",
                       thamSo=k["ts"], mucDb=k["muc"], moTa=k["mo"], nguon="tu-viet", kieu=k["kieu"]))
    for k in M.KHO.values():
        ra.append(dict(id=k["id"], ten=k["ten"], nhom="nhac", loai="nhac", thamSo=k.get("ts") or {}, mucDb=k["muc"], moTa=k["mo"], nguon="tu-viet", kieu="nhac"))
    return ra


def main(a):
    ds = lap()
    chu = "[\n" + ",\n".join(" " + json.dumps(d, ensure_ascii=False) for d in ds) + "\n]\n"
    if "--kiem" in a:
        khop = TEP.exists() and TEP.read_text(encoding="utf-8") == chu
        print("danh mục khớp" if khop else "danh mục cũ, chạy lại python3 am-thanh/danh_muc.py")
        return 0 if khop else 1
    TEP.write_text(chu, encoding="utf-8")
    print(f"{len(ds)} mục:", {k: sum(d["kieu"] == k for d in ds) for k in ("tieng", "nen", "nhac")})
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
