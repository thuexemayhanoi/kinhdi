#!/bin/bash
# Ghép nhiều ảnh thành một bảng để xem nhanh: bang-anh.sh <ra.jpg> <cột> <rộng ô> ảnh…
ra=$1; cot=$2; rong=$3; shift 3; n=$#; hang=$(( (n + cot - 1) / cot )); i=(); for f in "$@"; do i+=(-i "$f"); done
loc=""; for ((k=0;k<n;k++)); do loc+="[$k:v]scale=$rong:-2,setsar=1,pad=iw+4:ih+4:2:2:white[a$k];"; done; for ((k=0;k<n;k++)); do loc+="[a$k]"; done
vt=""; for ((k=0;k<n;k++)); do x=$((k%cot)); y=$((k/cot)); X=0; Y=0; [ $x -gt 0 ] && X=$(printf 'w0+%.0s' $(seq 1 $x)) && X=${X%+}; [ $y -gt 0 ] && Y=$(printf 'h0+%.0s' $(seq 1 $y)) && Y=${Y%+}; vt+="${X}_${Y}|"; done
[ $n -eq 1 ] && exec cp "$1" "$ra"; ffmpeg -y -loglevel error "${i[@]}" -filter_complex "${loc}xstack=inputs=$n:layout=${vt%|}:fill=black" -frames:v 1 -q:v 3 "$ra"
