#!/usr/bin/env bash
# KIỂM TÍCH HỢP TRÊN BẢN CÀI SẠCH: nhân bản đúng commit hiện tại ra thư mục tạm, cài từ đầu, chạy mọi bài thử, soát phim, lập matrix, dựng KD00 cỡ nhỏ tới MP4 và chấm.
#   bash qa/cai-sach.sh [--khong-dung]      Không đụng vào thư mục đang làm; file chưa commit thì không được tính.
set -uo pipefail; cd "$(dirname "$0")/.."; GOC="$PWD"; T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT; git clone -q --no-hardlinks "file://$GOC" "$T/kd" || exit 1; cd "$T/kd"; echo "bản $(git rev-parse --short HEAD) ở $T/kd"
bash cai-dat.sh > "$T/cai.log" 2>&1 || { tail -20 "$T/cai.log"; echo "HỎNG: cài đặt"; exit 1; }; tail -1 "$T/cai.log"
HONG=0; declare -A P; chay() { local ten="$1"; shift; ( "$@" > "$T/$ten.log" 2>&1 ) & P[$ten]=$!; }
chay bai-thu-node npm run thu; chay soat-phim node kinhdi.mjs kiem; chay matrix python3 cong-cu/matrix.py --ra "$T/M.xlsx"; chay bai-thu-python bash -c 'for f in thu/*.py; do python3 "$f" || exit 1; done'
for k in "${!P[@]}"; do if wait "${P[$k]}"; then echo "đạt   $k"; else echo "HỎNG  $k"; grep -E "^not ok|HỎNG|LỖI|Error" "$T/$k.log" | head -12; HONG=1; fi; done
if [ "${1:-}" != "--khong-dung" ]; then if node kinhdi.mjs lam KD00 --rong 480 --luong 3 > "$T/dung.log" 2>&1 && grep -q '"dat": true' ra/KD00/*.qa-sau.json; then echo "đạt   dựng KD00 tới MP4"; else echo "HỎNG  dựng KD00"; tail -12 "$T/dung.log"; HONG=1; fi; fi
[ $HONG = 0 ] && echo "TÍCH HỢP ĐẠT" || echo "TÍCH HỢP KHÔNG ĐẠT"; exit $HONG
