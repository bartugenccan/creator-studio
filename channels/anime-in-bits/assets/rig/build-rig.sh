#!/usr/bin/env bash
# Layers -> PSD -> Rigby2D AutoRig -> shared clips -> transparent PNG frames (twice, hash-compared).
# Usage: build-rig.sh <layer-dir with parts/*.rgba + parts.json> <out-dir> <fps>
#   RIGBY_DIR  pinned Rigby2D install (default %LOCALAPPDATA%/creator-studio/rigby2d/v0.6.2)
# The out-dir must not exist (versioned outputs are never overwritten).
set -euo pipefail
LAYERS=$1; OUT=$2; FPS=${3:-12}
HERE=$(cd "$(dirname "$0")" && pwd)
RIGBY_DIR=${RIGBY_DIR:-"$LOCALAPPDATA/creator-studio/rigby2d/v0.6.2"}
PY=${PYTHON:-python}
case "$(echo "$OUT" | tr '\\' '/' | tr 'A-Z' 'a-z')" in *creator-studio-media*) echo 'forbidden path' >&2; exit 2;; esac
[ -e "$OUT" ] && { echo "exists: $OUT" >&2; exit 2; }
# rig-ready layers need a user-approved master (register_master.py); historical layers pass
if grep -q '"mode": "rig-ready"' "$LAYERS/parts.json"; then
  "$PY" "$HERE/register_master.py" check --library "${RIG_LIBRARY:?set RIG_LIBRARY=<MEDIA_DIR>/library/anime-in-bits}" --parts "$LAYERS/parts.json" || exit 4
fi
[ "$(git -C "$RIGBY_DIR" rev-parse HEAD)" = 5ff59363a6d85ee125d3dd7f94b84fcc2280ad45 ] || { echo 'Rigby2D is not the pinned v0.6.2 commit' >&2; exit 2; }
w() { if command -v cygpath >/dev/null; then cygpath -w "$1"; else echo "$1"; fi; }
mkdir -p "$OUT/parts"
cp "$LAYERS"/parts/*.png "$OUT/parts/"; cp "$LAYERS/parts.json" "$OUT/"
node "$HERE/pack_psd.mjs" "$RIGBY_DIR" "$LAYERS" "$(w "$OUT/rig.psd")"
cd "$RIGBY_DIR"
node bin/rigby.js autorig "$(w "$OUT/rig.psd")" --out "$(w "$OUT/rig.rigby")"
"$PY" "$HERE/set_nearest.py" "$OUT/rig.rigby"
node bin/rigby.js inspect "$(w "$OUT/rig.rigby")" --json | grep -q '"textureFilter": *"nearest"' || { echo 'Nearest filter not applied' >&2; exit 3; }
node bin/rigby.js run "$(w "$OUT/rig.rigby")" --script "$(w "$HERE/clips/shared_clips.py")"
for n in 1 2; do
  node bin/rigby.js export "$(w "$OUT/rig.rigby")" --format spritesheet --sheet frames --name frames \
    --out "$(w "$OUT/export-$n")" --fps "$FPS" --scale 1 --no-trim --no-loop --no-dedupe
done
(cd "$OUT/export-1/frames" && sha256sum *.png) > "$OUT/export-1.sha256"
(cd "$OUT/export-2/frames" && sha256sum *.png) > "$OUT/export-2.sha256"
cmp -s "$OUT/export-1.sha256" "$OUT/export-2.sha256" || { echo 'NON-DETERMINISTIC export' >&2; exit 3; }
rm -rf "$OUT/export-2" "$OUT/export-2.sha256"; mv "$OUT/export-1" "$OUT/motion"; mv "$OUT/export-1.sha256" "$OUT/motion.sha256"
echo "deterministic: $(wc -l < "$OUT/motion.sha256") frames -> $OUT/motion/frames"
