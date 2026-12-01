#!/usr/bin/env bash
# Kör karşılaştırma: üç video yan yana (720×1280 panel, X/Y/Z etiketi), anahtar ayrı dosyada.
# Kullanım: compare.sh <A.mp4> <B.mp4> <C.mp4> <mix.wav> <çıktı_klasörü> [tohum]
set -euo pipefail
FONT=font.ttf  # drawtext Windows sürücü harfi kaçışından kaçınmak için çıktı klasörüne kopya, ffmpeg oradan çalışır
a=$(realpath "$1"); b=$(realpath "$2"); c=$(realpath "$3"); mix=$(realpath "$4"); o=$5; seed=${6:-$RANDOM}; mkdir -p "$o"
cp D:/creator-studio/bench/motion-bench/assets/pack/fonts/IBMPlexMono-Medium.ttf "$o/font.ttf"; cd "$o"; o=.
files=("$a" "$b" "$c"); names=(A B C)
order=$(python -c "import random,sys; r=random.Random(int(sys.argv[1])); l=[0,1,2]; r.shuffle(l); print(*l)" "$seed")
read -r i0 i1 i2 <<< "$order"
{ echo "seed=$seed"; echo "X=${names[$i0]}"; echo "Y=${names[$i1]}"; echo "Z=${names[$i2]}"; } > "$o/KEY-acma.txt"
lab() { echo "scale=720:1280,drawtext=fontfile=$FONT:text='$1':x=24:y=24:fontsize=56:fontcolor=white:box=1:boxcolor=black@0.6"; }
ffmpeg -v error -y -i "${files[$i0]}" -i "${files[$i1]}" -i "${files[$i2]}" -i "$mix" \
  -filter_complex "[0:v]$(lab X)[x];[1:v]$(lab Y)[y];[2:v]$(lab Z)[z];[x][y][z]hstack=inputs=3[v]" \
  -map "[v]" -map 3:a -c:v libx264 -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -shortest -movflags +faststart "$o/blind-XYZ.mp4"
echo "kör video → $o/blind-XYZ.mp4 (anahtar: $o/KEY-acma.txt — kullanıcı puanlamadan açılmaz)"
rm -f font.ttf
