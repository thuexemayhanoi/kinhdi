#!/usr/bin/env bash
# CÀI VÀ KIỂM PHỤ THUỘC trên Linux sạch (Ubuntu/Debian) hoặc container Claude. Chạy lại bao nhiêu lần cũng được.
#   bash cai-dat.sh           cài thứ còn thiếu rồi kiểm
#   bash cai-dat.sh --kiem    chỉ kiểm, không cài
set -euo pipefail; cd "$(dirname "$0")"; CHI_KIEM=0; [ "${1:-}" = "--kiem" ] && CHI_KIEM=1
co() { command -v "$1" >/dev/null 2>&1; }; noi() { printf '%s\n' "$*"; }; root() { if [ "$(id -u)" = 0 ]; then "$@"; elif co sudo; then sudo "$@"; else noi "cần quyền root để chạy: $*"; return 1; fi; }
chrome() { for f in "${KINHDI_CHROME:-}" /opt/pw-browsers/chromium /usr/bin/google-chrome /usr/bin/google-chrome-stable /usr/bin/chromium /usr/bin/chromium-browser; do [ -n "$f" ] && [ -x "$f" ] && { echo "$f"; return 0; }; done; ls -d "$HOME"/.cache/ms-playwright/chromium-*/chrome-linux*/chrome 2>/dev/null | tail -1 | grep . ; }
if [ $CHI_KIEM = 0 ]; then
  if ! co ffmpeg || ! co ffprobe; then noi "cài ffmpeg"; root apt-get update -qq; root apt-get install -y -qq ffmpeg; fi
  if ! co python3 || ! python3 -m pip --version >/dev/null 2>&1; then noi "cài python3-pip"; root apt-get update -qq; root apt-get install -y -qq python3 python3-pip; fi
  if ! co node || ! node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||a==22&&b>=15?0:1)'; then noi "LỖI: cần Node >= 22.15 (https://nodejs.org hoặc nvm install 22)"; exit 1; fi
  if ! python3 -c 'import numpy,scipy,PIL,openpyxl,soundfile' 2>/dev/null; then noi "cài gói Python"; python3 -m pip install -q -r requirements.txt 2>/dev/null || python3 -m pip install -q --break-system-packages -r requirements.txt; fi
  if [ ! -d node_modules/three ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then noi "cài gói Node"; PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm ci --no-audit --no-fund --loglevel=error; fi
  if ! chrome >/dev/null; then noi "tải Chromium"; npx --no-install playwright-core install chromium; fi
  if ! co fc-list || ! fc-list | grep -qi 'dejavu\|liberation'; then root apt-get install -y -qq fonts-dejavu-core 2>/dev/null || noi "lưu ý: thiếu phông DejaVu, chữ trên bảng khung sẽ xấu"; fi
fi
HONG=0; dong() { if [ -n "$2" ]; then printf '  có    %-10s %s\n' "$1" "$2"; else printf '  THIẾU %-10s\n' "$1"; HONG=1; fi; }
dong node "$(node -v 2>/dev/null || true)"; dong ffmpeg "$(ffmpeg -version 2>/dev/null | head -1 | cut -d' ' -f3 || true)"; dong x264 "$(ffmpeg -hide_banner -encoders 2>/dev/null | grep -o libx264 | head -1 || true)"; dong python "$(python3 -c 'import sys,numpy,scipy,PIL,openpyxl,soundfile;print(sys.version.split()[0],"numpy",numpy.__version__,"scipy",scipy.__version__)' 2>/dev/null || true)"
dong three "$(node -p 'require("./node_modules/three/package.json").version' 2>/dev/null || true)"; C="$(chrome || true)"; dong chromium "$C"
if [ -n "$C" ] && [ -d node_modules/playwright-core ]; then W="$(KINHDI_CHROME="$C" node --input-type=module -e 'import{mo}from"./cong-cu/trinh-duyet.mjs";const{pg,dong}=await mo([64,64]);console.log(await pg.evaluate(()=>{const g=document.createElement("canvas").getContext("webgl2");return g?g.getParameter(g.VERSION):""}));await dong();' 2>/dev/null || true)"; dong webgl2 "$W"; fi
[ -n "$C" ] && ! [[ "$C" =~ ^(/opt/pw-browsers|/usr/bin)/ ]] && noi "  đặt biến: export KINHDI_CHROME=\"$C\""
[ $HONG = 0 ] && noi "ĐỦ PHỤ THUỘC" || { noi "CÒN THIẾU PHỤ THUỘC"; exit 1; }
