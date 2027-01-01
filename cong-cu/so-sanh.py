#!/usr/bin/env python3
"""GHÉP HAI BẢN CẠNH NHAU cùng mốc giây: python3 cong-cu/so-sanh.py <a.mp4> <b.mp4> <ra.mp4> [--ten "A|B"] [--cao 480] [--lech 0] [--hieu]
--lech: bản B chạy muộn hơn A bao nhiêu giây. --hieu: thêm ô thứ ba, chênh lệch nhân 4. Ý từ frame-capture/scripts/compare.py (Moh4696/open-3d-skills, MIT), tự viết lại.
In kèm khung lệch nhiều nhất. Chữ vẽ bằng Pillow nên ffmpeg không cần bộ lọc drawtext."""
import argparse, json, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
def tin(f):
    v = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'json', f], capture_output=True, check=True).stdout)['streams'][0]; a, b = map(int, v['r_frame_rate'].split('/')); return v['width'], v['height'], a / b
def doc(f, w, h, fps, tu=0):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', *(['-ss', str(tu)] if tu > 0 else []), '-i', f, '-vf', f'fps={fps},scale={w}:{h}', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    try:
        while len(b := p.stdout.read(w * h * 3)) == w * h * 3: yield np.frombuffer(b, np.uint8).reshape(h, w, 3)
    finally: p.stdout.close(); p.wait()
def chu(c):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'):
        try: return ImageFont.truetype(f, c)
        except OSError: pass
    return ImageFont.load_default()
def ghep(a, b, ra, ten=('A', 'B'), cao=480, lech=0., hieu=False):
    (wa, ha, fps), (wb, hb, _) = tin(a), tin(b); cao -= cao % 2; w1, w2 = (int(round(w * cao / h / 2)) * 2 for w, h in ((wa, ha), (wb, hb))); hieu = hieu and w1 == w2; W = w1 + w2 + (w1 if hieu else 0); D = 28; c = chu(16)
    p = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{cao + D}', '-r', str(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', ra], stdin=subprocess.PIPE); n = 0; lon = (0., 0); tong = 0.
    for x, y in zip(doc(a, w1, cao, fps, max(0, -lech)), doc(b, w2, cao, fps, max(0, lech))):
        K = Image.new('RGB', (W, cao + D), '#14171c'); d = ImageDraw.Draw(K); t = n / fps; d.text((6, 4), f'{ten[0]}   {int(t // 60)}:{t % 60:05.2f}  khung {n}', fill='#ffe9a8', font=c); d.text((w1 + 6, 4), ten[1], fill='#ffe9a8', font=c); K.paste(Image.fromarray(x), (0, D)); K.paste(Image.fromarray(y), (w1, D))
        if w1 == w2:
            e = np.abs(x.astype(int) - y); m = float(e.mean()); tong += m; lon = max(lon, (m, n))
            if hieu: d.text((w1 * 2 + 6, 4), f'chênh ×4   {m:.2f}', fill='#ffe9a8', font=c); K.paste(Image.fromarray(np.clip(e * 4, 0, 255).astype(np.uint8)), (w1 * 2, D))
        p.stdin.write(K.tobytes()); n += 1
    p.stdin.close()
    if p.wait() or not n: raise SystemExit('ghép hỏng')
    return dict(khung=n, chenhTB=round(tong / n, 3), chenhLonNhat=round(lon[0], 3), khungLonNhat=lon[1])
if __name__ == '__main__':
    q = argparse.ArgumentParser(); q.add_argument('a'); q.add_argument('b'); q.add_argument('ra'); q.add_argument('--ten', default='A|B'); q.add_argument('--cao', type=int, default=480); q.add_argument('--lech', type=float, default=0); q.add_argument('--hieu', action='store_true'); o = q.parse_args(); print(json.dumps(ghep(o.a, o.b, o.ra, (o.ten + '|').split('|')[:2], o.cao, o.lech, o.hieu), ensure_ascii=False))
