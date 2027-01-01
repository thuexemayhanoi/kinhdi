"""Tổng hợp thật từng tiếng trong am-thanh/tieng.py rồi đo: python3 qa/kiem_tieng.py <mã>… → JSON. Không thay tai người."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'am-thanh')); import tieng as T
ra = {}
for ma in sys.argv[1:] or list(T.KHO):
    L = []
    try:
        x = np.asarray(T.tao(ma), float); y = np.asarray(T.tao(ma), float); x = x[0] if isinstance(x, tuple) else x; d = float(np.abs(x).max()) if x.size else 0
        if not np.isfinite(x).all(): L.append('có số hỏng')
        if d < 1e-5 and ma not in ('im-lang',): L.append('im hoàn toàn')
        if d > 1.0: L.append(f'vượt trần {d:.2f}')
        if x.shape != y.shape or not np.array_equal(x, y): L.append('hai lần tổng hợp khác nhau')
        so = dict(giay=round(x.shape[0] / 48000, 2), dinh_dB=round(20 * float(np.log10(d + 1e-9)), 1))
    except Exception as e: L.append(f'{type(e).__name__}: {e}'); so = {}
    ra[ma] = dict(loi=L, so=so)
print(json.dumps(ra, ensure_ascii=False))
