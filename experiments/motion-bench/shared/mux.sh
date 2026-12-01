#!/usr/bin/env bash
# Sessiz render + ortak mix.wav → teslim MP4 (H.264 CRF16, yuv420p, CFR30, faststart). Girdi video ya da PNG deseni.
# Kullanım: mux.sh <girdi(.mp4 | 'dizin/%06d.png')> <mix.wav> <çıktı.mp4>
set -euo pipefail
in=$1; mix=$2; out=$3
if [[ $in == *%* ]]; then src=(-framerate 30 -start_number 0 -i "$in"); else src=(-i "$in"); fi
ffmpeg -v error -y "${src[@]}" -i "$mix" -map 0:v -map 1:a -frames:v 420 -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p -r 30 -fps_mode cfr -c:a aac -b:a 256k -shortest -movflags +faststart "$out"
ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=width,height,r_frame_rate,nb_read_frames -of csv=p=0 "$out"
