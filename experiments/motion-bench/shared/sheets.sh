#!/usr/bin/env bash
# Kontakt sayfası + geçiş şeritleri + vuruş kareleri. Kullanım: sheets.sh <video.mp4> <çıktı_klasörü>
# 4 kare/sn kontakt (6×4 ızgara, sayfa başına 6 sn), B2–B4 (f110–140), B6 (f225–260), B7–B8 (f270–345) tam kare şeritleri.
set -euo pipefail
FONT=font.ttf  # drawtext Windows sürücü harfi kaçışından kaçınmak için çıktı klasörüne kopya, ffmpeg oradan çalışır
v=$(realpath "${1:?video}"); o=${2:?out}; mkdir -p "$o/strips" "$o/beats"
cp D:/creator-studio/bench/motion-bench/assets/pack/fonts/IBMPlexMono-Medium.ttf "$o/font.ttf"; cd "$o"; o=.
ffmpeg -v error -y -i "$v" -vf "fps=4,scale=270:480,drawtext=fontfile=$FONT:text='%{eif\:n/4*30\:d}':x=6:y=6:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6,tile=6x4" "$o/contact-%02d.png"
strip() { # $1 ad, $2 ilk kare, $3 son kare
  ffmpeg -v error -y -i "$v" -vf "select='between(n\,$2\,$3)',scale=216:384,drawtext=fontfile=$FONT:text='f%{eif\:n+$2\:d}':x=4:y=4:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6,tile=8x4" -frames:v 1 -fps_mode passthrough "$o/strips/$1.png"
}
strip B2-B4 110 141; strip B6 225 256; strip B7-B8a 270 301; strip B7-B8b 302 333
for f in 0 8 60 104 112 120 125 128 133 160 200 214 230 245 270 300 320 330 350 365 419; do
  ffmpeg -v error -y -i "$v" -vf "select='eq(n\,$f)'" -frames:v 1 -fps_mode passthrough "$o/beats/f$(printf %03d $f).png"
done
echo "sheets → $o"
rm -f font.ttf
