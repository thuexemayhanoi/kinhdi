"""Bài thử cong-cu/so-sanh.py: ghép đúng số khung, đúng cỡ, chỉ ra đúng khung lệch nhất, và --lech kéo hai bản về cùng mốc. Chạy: python3 thu/so_sanh.py"""
import importlib.util, os, subprocess, sys, tempfile
import numpy as np
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); s = importlib.util.spec_from_file_location('ss', os.path.join(G, 'cong-cu', 'so-sanh.py')); S = importlib.util.module_from_spec(s); s.loader.exec_module(S); W, H, N = 320, 180, 48; hong = 0
def dung(f, h): p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', f'{W}x{H}', '-r', '24', '-i', '-', '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', f], stdin=subprocess.PIPE); p.stdin.write(b''.join(a.tobytes() for a in h)); p.stdin.close(); assert p.wait() == 0
def dat(ten, ok, so=''): global hong; hong += not ok; print('đạt  ' if ok else 'HỎNG ', ten, so)
def ve(i): a = np.full((H, W), 60, np.uint8); a[40:140, 10 + i * 4:60 + i * 4] = 200; return a
with tempfile.TemporaryDirectory() as d:
    a, b, c, r = (os.path.join(d, x) for x in ('a.mp4', 'b.mp4', 'c.mp4', 'r.mp4')); A = [ve(i) for i in range(N)]; B = [x.copy() for x in A]; B[30][:] = 250; dung(a, A); dung(b, B); dung(c, [A[0]] * 12 + A[:-12])
    k = S.ghep(a, b, r, ('A', 'B'), cao=180, hieu=True); w, h, fps = S.tin(r); dat('đủ khung, đúng cỡ', k['khung'] == N and (w, h, fps) == (W * 3, H + 28, 24), str((w, h, fps, k['khung']))); dat('chỉ đúng khung 30 lệch nhất', k['khungLonNhat'] == 30, str(k)); k = S.ghep(a, a, r, cao=180); dat('hai bản giống nhau thì chênh 0', k['chenhLonNhat'] == 0)
    le, bu = S.ghep(a, c, r, cao=180)['chenhTB'], S.ghep(a, c, r, cao=180, lech=.5)['chenhTB']; dat('--lech 0,5 kéo bản trễ về cùng mốc', bu < le / 10, f'{le} → {bu}')
sys.exit(1 if hong else 0)
