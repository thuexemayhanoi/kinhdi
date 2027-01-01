#!/usr/bin/env python3
"""MASTER-MATRIX.xlsx lập từ dữ liệu thật: python3 cong-cu/matrix.py [--ra MASTER-MATRIX.xlsx] [--kiem-ke tệp.json]

Không ai ghi tay trạng thái. Mỗi mục lấy trạng thái theo thứ tự:
  HOLD      có lý do trong du-lieu/giu-lai.json
  PLANNED   chưa có mã trong kho
  BUILT     có mã trong kho; hoặc đã thử nhưng mã đổi sau lần thử, hoặc thử trượt
  TESTED    phép thử riêng (qa/kiem-ke.mjs --thu) đạt trên đúng bản mã hiện tại
  REVIEWED  TESTED, và có phiếu xem trong du-lieu/qa-xem/*.json chấm đúng bản mã hiện tại
"Chủ kênh duyệt" là cột riêng, máy và tác nhân không được điền."""
import argparse, collections, glob, json, os, re, subprocess
from openpyxl import Workbook
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J = lambda f, m=None: json.load(open(os.path.join(GOC, f), encoding='utf-8')) if os.path.exists(os.path.join(GOC, f)) else m
DS = [('dien-vien', 'DIỄN VIÊN'), ('thuc-the', 'THỰC THỂ'), ('boi-canh', 'BỐI CẢNH'), ('dao-cu', 'ĐẠO CỤ'), ('chuyen-dong', 'CHUYỂN ĐỘNG'), ('may-quay', 'KIỂU MÁY'), ('hieu-ung-hinh', 'HIỆU ỨNG HÌNH'), ('hieu-ung-am', 'HIỆU ỨNG ÂM'), ('y-tuong', 'Ý TƯỞNG TRUYỆN')]
TT = ['PLANNED', 'BUILT', 'TESTED', 'REVIEWED', 'HOLD']; MAU = dict(PLANNED='D9DDE3', BUILT='F6E3B4', TESTED='CFE3F7', REVIEWED='CDE9D2', HOLD='F3CDC8'); COT = ['ID', 'Tên', 'Mô tả', 'Trường phái', 'File thật', 'Nguồn', 'Quyền dùng', 'Phụ thuộc', 'Phiên bản (băm)', 'Trạng thái', 'Clip dùng', 'Bằng chứng', 'Lỗi', 'Việc tiếp', 'Chủ kênh duyệt']; RONG = [10, 30, 52, 11, 26, 30, 16, 22, 15, 12, 14, 44, 44, 36, 15]
p = argparse.ArgumentParser(); p.add_argument('--ra', default=os.path.join(GOC, 'MASTER-MATRIX.xlsx')); p.add_argument('--kiem-ke'); o = p.parse_args()
if o.kiem_ke: KK = json.load(open(o.kiem_ke))
else:
    r = subprocess.run(['node', os.path.join(GOC, 'qa/kiem-ke.mjs')], capture_output=True, text=True, cwd=GOC)
    if r.returncode: raise SystemExit('kiểm kê hỏng:\n' + r.stderr[-1500:])
    KK = json.loads(r.stdout)
MUC, PHIM, BC, XEM, GIU = KK['muc'], KK['phim'], KK['bangChung'], KK['xem'], J('du-lieu/giu-lai.json', {}); DUNG = collections.defaultdict(list)
for f in PHIM:
    for x in f.get('dung', []): DUNG[x].append(f['ma'])
NGUON = J('du-lieu/nguon.json', {}); REPO, DONG = NGUON.get('repo', []), NGUON.get('dong', [])
chu = lambda v: '' if v is None else v if isinstance(v, (str, int, float)) else ', '.join(map(str, v)) if isinstance(v, list) else ', '.join(f'{a} {b}' for a, b in v.items() if not isinstance(b, (dict, list)))
def trang_thai(khoa):
    """(trạng thái, bằng chứng, lỗi, việc tiếp) tính từ kho mã, kết quả thử và phiếu xem của đúng bản mã."""
    m, b, x = MUC.get(khoa), BC.get(khoa), XEM.get(khoa)
    if khoa in GIU: return 'HOLD', '', GIU[khoa], 'Gỡ vướng rồi xóa khỏi du-lieu/giu-lai.json'
    if not m: return 'PLANNED', '', '', 'Dựng'
    if not b: return 'BUILT', '', '', 'Chạy qa/kiem-ke.mjs --thu'
    if b['bam'] != m['bam']: return 'BUILT', f"bản {b['bam']} từng {'đạt' if b['dat'] else 'trượt'}, mã đã đổi", '', 'Thử lại: qa/kiem-ke.mjs --thu'
    if not b['dat']: return 'BUILT', b['phep'], '; '.join(b.get('loi', [])), 'Sửa lỗi rồi thử lại'
    s = f"{b['phep']}" + (f" · {chu(b['so'])}" if b.get('so') else '')
    if x and x.get('bam') == m['bam'] and x.get('ai'):
        return ('REVIEWED' if x.get('dat', True) else 'TESTED'), f"{s} · xem bởi {x['ai']} {x.get('ngay', '')}: {x.get('tep', '')}", '' if x.get('dat', True) else x.get('nhanXet', ''), x.get('viecTiep') or 'Chờ chủ kênh duyệt'
    return 'TESTED', s, '', 'Xem lại bản mới (phiếu cũ chấm bản khác)' if x else 'Người hoặc tác nhân xem và ghi du-lieu/qa-xem/'
def quyen(n):
    if not n: return 'Tự viết trong repo'
    return n.get('giayPhep') or ('Tự viết' if n.get('kieu') == 'tu-viet' else 'CHƯA RÕ')
nguon = lambda n: '' if not n else n if isinstance(n, str) else ' '.join(filter(None, [n.get('repo'), n.get('duong'), f"({n['kieu']})" if n.get('kieu') else '']))
W = Workbook(); W.remove(W.active); DEN = PatternFill('solid', fgColor='20242C'); SO = {}
def trang(ten, cot, rong, hang, tt=None):
    s = W.create_sheet(ten); s.append(cot)
    for h in hang: s.append([chu(v) for v in h])
    for c in s[1]: c.font = Font(bold=True, color='FFFFFF'); c.fill = DEN; c.alignment = Alignment(vertical='center', wrap_text=True)
    for i, r in enumerate(rong, 1): s.column_dimensions[get_column_letter(i)].width = r
    for row in s.iter_rows(min_row=2):
        for c in row:
            c.alignment = Alignment(vertical='top', wrap_text=True)
            if isinstance(c.value, str) and c.value[:1] in '=+@': c.data_type = 's'
    s.freeze_panes = 'C2'; s.auto_filter.ref = s.dimensions
    if tt is not None and len(hang):
        k = get_column_letter(tt + 1); v = f'{k}2:{k}{len(hang) + 1}'
        for t in TT: s.conditional_formatting.add(v, CellIsRule(operator='equal', formula=[f'"{t}"'], fill=PatternFill('solid', bgColor=MAU[t])))
    return s
def hang_muc(x, khoa, loai):
    m = MUC.get(khoa); t, bc, loi, viec = trang_thai(khoa); dx = {'boi-canh': '', 'hieu-ung-am': 'am-thanh/dsp.py'}.get(loai, '') if m else ''
    return [x['ma'], m['ten'] if m else x['ten'], x.get('moTa') or x.get('nhom', ''), {'my': 'Mỹ', 'nhat': 'Nhật'}.get(x.get('truongPhai'), 'Chung'), m['tep'] if m else '', nguon(m.get('nguon') if m else None) or ('Tự viết' if m else 'Ý tưởng nguyên bản'), quyen(m.get('nguon') if m else None), dx, m['bam'] if m else '', t, DUNG.get(khoa, []), bc, loi, viec, '']
TRANG = {}; da = set()
for f, ten in DS:
    dm = J(f'du-lieu/danh-muc/{f}.json', {'muc': []})['muc']; H = []
    for x in dm:
        khoa = 'am:' + x['file'] if f == 'hieu-ung-am' else x['ma']; da.add(khoa)
        if f == 'y-tuong':   # ý tưởng thành phim thì theo phim
            ph = next((q for q in PHIM if q['ma'] == x.get('phim')), None); thieu = [c for c in x['can'] if c not in MUC] + x.get('thieu', [])
            if not ph: t, bc, loi, v = ('HOLD', '', GIU[x['ma']], '') if x['ma'] in GIU else ('PLANNED', '', '', 'Viết kịch bản' if not thieu else 'Còn thiếu: ' + ', '.join(thieu))
            elif ph.get('hong'): t, bc, loi, v = 'BUILT', '', ph['hong'], 'Sửa kịch bản'
            elif ph['loi']: t, bc, loi, v = 'BUILT', 'có kịch bản', '; '.join(ph['loi'][:3]), 'Sửa lỗi soát'
            else: t, bc, loi, v = 'TESTED', f"biên dịch và soát đạt: {ph['khung']} khung", '', 'Dựng, xem, nghe'
            H.append([x['ma'], x['ten'], x['moTa'] + ' — ' + x['cuLat'], {'my': 'Mỹ', 'nhat': 'Nhật'}[x['truongPhai']], ph['tep'] if ph else '', 'Ý tưởng nguyên bản', 'Của kênh', x['can'], ph.get('bam', '') if ph else '', t, [ph['ma']] if ph else '', bc, loi, v, ''])
        else: H.append(hang_muc(x, khoa, f))
    if f == 'hieu-ung-am': [h.__setitem__(4, h[4] and f"{h[4]} ({x['file']})") for h, x in zip(H, dm)]
    TRANG[ten] = H
KT = J('du-lieu/ky-thuat-de-bai.json', []); H = []
for x in KT: da.add(x['id']); m = MUC.get(x['id']); h = hang_muc(dict(ma=x['id'], ten=x['ten'], moTa=f"[{x['nhom']}] {x['moTa']}", truongPhai=x['truongPhai']), x['id'], 'ky-thuat'); n = (m or {}).get('nguon') or x.get('nguon'); h[5], h[6] = nguon(n), quyen(n); H.append(h)
TRANG['KỸ THUẬT'] = H
TRANG['NGOÀI DANH MỤC'] = [[k, *hang_muc(dict(ma=k, ten=m['ten'], moTa=m['loai'], truongPhai=''), k, m['loai'])[1:]] for k, m in sorted(MUC.items()) if k not in da]
# ——— tiến độ: công thức đếm sống ngay trong bảng ———
s = W.create_sheet('TIẾN ĐỘ'); s.append(['Bảng', 'Tổng', *TT, 'Đã dựng (%)', 'Đã thử (%)']); dong = 2
for ten in TRANG:
    n = len(TRANG[ten]); q = f"'{ten}'!$J$2:$J${max(2, n + 1)}"; s.append([ten, f"=COUNTA('{ten}'!$A$2:$A${max(2, n + 1)})", *[f'=COUNTIF({q},"{t}")' for t in TT], f'=IF(B{dong}=0,0,(D{dong}+E{dong}+F{dong})/B{dong})', f'=IF(B{dong}=0,0,(E{dong}+F{dong})/B{dong})']); dong += 1
for ten, a, b in (('CỘNG DANH MỤC 240', 2, 1 + len(DS)), ('CỘNG KỸ THUẬT 240', 2 + len(DS), 2 + len(DS))): s.append([ten, *[f'=SUM({c}{a}:{c}{b})' for c in 'BCDEFG'], f'=IF(B{dong}=0,0,(D{dong}+E{dong}+F{dong})/B{dong})', f'=IF(B{dong}=0,0,(E{dong}+F{dong})/B{dong})']); dong += 1
s.append([]); s.append(['Lập từ commit', KK['commit']]); s.append(['Cách tính', 'Trạng thái suy ra từ kho mã, kết quả thử và phiếu xem của đúng bản mã. Cột "Chủ kênh duyệt" chỉ chủ kênh điền.'])
for c in s[1]: c.font = Font(bold=True, color='FFFFFF'); c.fill = DEN
for i, r in enumerate([26, 9, 11, 9, 9, 11, 9, 14, 14], 1): s.column_dimensions[get_column_letter(i)].width = r
for row in s.iter_rows(min_row=2, max_row=dong - 1, min_col=8, max_col=9):
    for c in row: c.number_format = '0%'
for r in (dong - 2, dong - 1):
    for c in s[r]: c.font = Font(bold=True)
for ten, H in TRANG.items():
    w = trang(ten, COT, RONG, H, 9); dv = DataValidation(type='list', formula1='"Duyệt,Sửa,Bỏ"', allow_blank=True); w.add_data_validation(dv); dv.add(f'O2:O{max(2, len(H) + 1)}')
# ——— phim, cảnh quay, nguồn, lỗi, QA ———
def dg(f):
    d = f.get('danhGia') or {}; return [d.get('ban', ''), d.get('xem') or 'CHƯA XEM', d.get('nghe') or 'CHƯA NGHE', ', '.join(f"{k} {v.get('so')}" for k, v in (d.get('diem') or {}).items() if v)]
trang('TẬP PHIM', ['Mã', 'Tên', 'Trường phái', 'Thư mục', 'Giây', 'Khung', 'Phân cảnh', 'Băm phim', 'Soát trước khi dựng', 'Cảnh báo', 'Phiếu chấm bản', 'Xem', 'Nghe', 'Điểm', 'Mục dùng', 'Chủ kênh duyệt'], [8, 30, 11, 14, 8, 8, 10, 13, 30, 40, 14, 14, 14, 36, 60, 15], [[f['ma'], f.get('ten', ''), f.get('truongPhai', ''), f['tep'], f.get('dai', ''), f.get('khung', ''), len(f.get('canh', [])), f.get('bam', ''), 'KHÔNG BIÊN DỊCH ĐƯỢC: ' + f['hong'] if f.get('hong') else 'ĐẠT' if not f['loi'] else f"{len(f['loi'])} lỗi", '; '.join(f.get('canhBao', [])[:6]), *dg(f), f.get('dung', []), ''] for f in PHIM])
trang('CẢNH QUAY', ['Phim', 'Phân cảnh', 'Cảnh', 'Bối cảnh', 'Từ (s)', 'Đến (s)', 'Khung', 'Khung đầu', 'Máy', 'Chủ thể', 'Lỗi soát'], [8, 11, 9, 11, 9, 9, 9, 11, 12, 18, 70], [[f['ma'], c['id'], c['canh'], c['boi'], c['tu'], c['den'], c['n'], c['k0'], c['may'], c['chuThe'], '; '.join(e for e in f.get('loi', []) + f.get('canhBao', []) if re.search(r'\b' + re.escape(c['id']) + r'\b', e))] for f in PHIM for c in f.get('canh', [])])
trang('NGUỒN', ['Repo', 'SHA', 'Giấy phép', 'File giấy phép', 'Ngoại lệ, lưu ý', 'Số dòng đã đọc'], [38, 44, 14, 22, 90, 14], [[r.get(k) for k in ('repo', 'sha', 'giayPhep', 'tepGiayPhep', 'ngoaiLe', 'soDong')] for r in REPO] or [['du-lieu/nguon.json chưa có']])
# ——— tích hợp mã nguồn ngoài ——— người đọc nguồn khai quyết định; "đã nhập / đã gọi / đã kiểm chứng" thì máy tự xét, lệch với lời khai thì nêu ra
GOI = set(KK.get('goi', [])); LECH = []; TH = []; tach = lambda v: v if isinstance(v, list) else [x.strip() for x in re.split(r'[,;]\s*', v or '') if x.strip()]
def dich_goi(d): return bool(DUNG.get(d) or DUNG.get('am:' + d)) if d in MUC or 'am:' + d in MUC else d.split(':')[0].split('#')[0] in GOI
for r in DONG:
    kt = [k for k in r.get('kyThuat') or [] if k in MUC]; d = tach(r.get('fileDich')) + kt; co = [x for x in d if x in MUC or os.path.exists(os.path.join(GOC, x.split(':')[0].split('#')[0]))]; g = [x for x in co if dich_goi(x)]; thu = [t for t in re.findall(r'thu/[\w.-]+\.(?:js|py|mjs)', str(r.get('baiThu') or '')) if os.path.exists(os.path.join(GOC, t))]; kiem = [x for x in g if (x in MUC and trang_thai(x)[0] in ('TESTED', 'REVIEWED')) or thu]
    kq = 'BỎ' if r.get('quyetDinh') == 'bo' else 'HOLD' if r.get('trangThai') == 'HOLD' or r['ma'] in GIU else 'ĐÃ KIỂM CHỨNG' if kiem else 'ĐÃ GỌI KHI CHẠY' if g else 'CHƯA TÍCH HỢP'
    # lời khai cao hơn điều máy xác nhận được thì nêu ra, không âm thầm chấp nhận
    mo = [x for x in tach(r.get('fileDich')) + tach(r.get('baiThu')) if re.match(r'^[\w.-]+/', x) and not os.path.exists(os.path.join(GOC, x.split(':')[0].split(' ')[0]))]
    if mo: LECH.append((r['ma'], 'khai file không có thật: ' + ', '.join(mo)))
    if r.get('trangThai') == 'DA-TICH-HOP' and kq != 'ĐÃ KIỂM CHỨNG': LECH.append((r['ma'], f'khai DA-TICH-HOP nhưng máy chỉ xác nhận {kq}'))
    if r.get('trangThai') == 'DA-NHAP' and not co: LECH.append((r['ma'], 'khai DA-NHAP nhưng không thấy mã'))
    TH.append([r['ma'], r['repo'], r.get('sha', ''), r.get('duong', '') + (':' + r['dong'] if r.get('dong') else ''), r.get('giayPhep', ''), r.get('yTuong', ''), {'dung-nguyen': 'dùng nguyên', 'chuyen-the': 'chuyển thể', 'tu-viet': 'tự viết', 'bo': 'bỏ'}.get(r.get('quyetDinh'), r.get('quyetDinh', '')), d or r.get('dichDuKien') and 'dự kiến: ' + chu(r['dichDuKien']), sorted({f for x in d for f in DUNG.get(x, [])}) or r.get('maCanh', ''), r.get('baiThu', '') or ('phép đo riêng của ' + ', '.join(kt) if kt else ''), 'có', 'có' if co else '', 'có' if g else '', 'có' if kiem else '', kq, r.get('bangChung', ''), r.get('lyDo', '') or r.get('ngoaiLe', '')])
n_ = len(TH); tg = collections.Counter(h[14] for h in TH); s = trang('NGUON_TICH_HOP', ['Mã', 'Repo', 'SHA', 'File nguồn', 'Giấy phép', 'Ý lấy được', 'Quyết định', 'File hoặc mã đích', 'Phim dùng', 'Bài thử', 'Đã đọc', 'Đã nhập', 'Đã gọi khi chạy', 'Đã kiểm chứng', 'Kết quả', 'Bằng chứng', 'Ghi chú'], [9, 34, 13, 44, 12, 50, 12, 34, 12, 34, 8, 8, 10, 10, 17, 40, 40], TH)
if n_:
    w = W['TIẾN ĐỘ']; w.append([]); w.append(['TÍCH HỢP NGUỒN NGOÀI', 'Số dòng']); w.cell(w.max_row, 1).font = Font(bold=True)
    for ten, cot in (('Đã đọc', 'K'), ('Đã nhập', 'L'), ('Đã gọi khi chạy', 'M'), ('Đã kiểm chứng', 'N')): w.append([ten, f"=COUNTIF(NGUON_TICH_HOP!${cot}$2:${cot}${n_ + 1},\"có\")"])
    for k in ('BỎ', 'HOLD', 'CHƯA TÍCH HỢP'): w.append([k, f"=COUNTIF(NGUON_TICH_HOP!$O$2:$O${n_ + 1},\"{k}\")"])
# 20 nhóm chuyển động: đọc thẳng phiếu chấm, máy đo do qa/v7.mjs giữ cổng
V7 = [json.load(open(f, encoding='utf8')) for f in sorted(glob.glob(os.path.join(GOC, 'du-lieu/qa-v7/*.json')))]
trang('CHUYỂN ĐỘNG V7', ['Nhóm', 'Tên', 'Điểm', 'Phiếu', 'Người chấm', 'Commit', 'Bằng chứng đã xem', 'Còn lỗi', 'Chủ kênh duyệt'], [8, 32, 8, 12, 44, 10, 90, 70, 16],
      [[p['nhom'], p['ten'], p.get('diem'), p['trangThai'], p.get('nguoiCham', ''), p.get('commit', ''), '; '.join(f"{b['phim']} {b['giay']}s {b['thay']}" for b in p.get('bangChung', [])), '; '.join(f"{c['phim']} {c['giay']}s {c['loi']}" if isinstance(c, dict) else str(c) for c in p.get('con', [])), None] for p in V7])
LOI = [[m, 'nguồn', 'LỖI', e] for m, e in LECH] + [[f['ma'], 'phim', m, e] for f in PHIM for m, E in (('LỖI', f.get('loi', []) + ([f['hong']] if f.get('hong') else [])), ('cảnh báo', f.get('canhBao', []))) for e in E] + [[k, MUC[k]['loai'], 'LỖI', e] for k, b in sorted(BC.items()) if k in MUC and not b['dat'] and b['bam'] == MUC[k]['bam'] for e in b.get('loi', [])]
trang('LỖI', ['Chỗ', 'Loại', 'Mức', 'Lỗi'], [12, 16, 11, 130], LOI or [['', '', '', 'Không có lỗi máy đo được']])
trang('QA', ['Mục', 'Loại', 'Phép thử', 'Kết quả', 'Bản đã thử', 'Bản hiện tại', 'Còn hiệu lực', 'Số đo', 'Xem bởi', 'Nhận xét'], [16, 16, 50, 10, 13, 13, 12, 60, 18, 50], [[k, MUC[k]['loai'], b['phep'], 'đạt' if b['dat'] else 'TRƯỢT', b['bam'], MUC[k]['bam'], 'có' if b['bam'] == MUC[k]['bam'] else 'HẾT', b.get('so'), XEM.get(k, {}).get('ai', ''), XEM.get(k, {}).get('nhanXet', '')] for k, b in sorted(BC.items()) if k in MUC])
W.active = 0; os.makedirs(os.path.dirname(os.path.abspath(o.ra)), exist_ok=True); W.save(o.ra)
for ten, H in TRANG.items(): c = collections.Counter(h[9] for h in H); print(f'{ten:16} {len(H):4}  ' + '  '.join(f'{t} {c[t]}' for t in TT if c[t]))
n = sum(len(TRANG[t]) for _, t in DS); print('tích hợp:', dict(tg)); print(f'danh mục {n}, kỹ thuật {len(KT)}, tích hợp {len(TH)}, lỗi {len([x for x in LOI if x[2] == "LỖI"])} → {o.ra}')
if n != 240: raise SystemExit(f'danh mục phải đúng 240 mục, đang {n}')
