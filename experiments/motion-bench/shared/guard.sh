#!/usr/bin/env bash
# Benchmark yazma bekçisi. `cs snapshot/audit` yalnız prodüksiyon/fikir hedefini tanıdığı için deney klasöründe
# bu hafif eşdeğer kullanılır (plandan sapma; kullanıcıya raporlandı).
# Kullanım: guard.sh snapshot <motor> | guard.sh audit <motor>
# Kapsam: HEAD, izlenen dosyaların farkı (git diff, tümü) ve izlenmeyen her dosyanın sha256'sı; <motor> klasörü hariç.
# 2026-11-29'dan beri motor klasörleri repo dışında (C:/Users/bartu/motion-bench-engines/); fiilen tüm repo denetlenir.
# Kapsam dışı: .gitignore'daki dosyalar (node_modules, .env ...). İhlali TESPİT eder, önlemez.
set -euo pipefail
cmd=${1:?snapshot|audit}; eng=${2:?remotion|hyperframes|motion-canvas}
root=$(git -C "$(dirname "$0")" rev-parse --show-toplevel)
allow="experiments/motion-bench/$eng/"
state="$root/.cs-local/motion-bench"; mkdir -p "$state"
take() {
  cd "$root"
  echo "HEAD $(git rev-parse HEAD)"
  echo "DIFF $(git diff --binary | sha256sum | cut -c1-64)"
  git ls-files -o --exclude-standard | grep -v "^$allow" | LC_ALL=C sort | while IFS= read -r f; do
    echo "U $(sha256sum "$f" | cut -c1-64) $f"
  done
}
case $cmd in
  snapshot) take > "$state/$eng.snap"; echo "snapshot: $(wc -l < "$state/$eng.snap") satır → $state/$eng.snap" ;;
  audit)
    take > "$state/$eng.now"
    if diff -u "$state/$eng.snap" "$state/$eng.now" > "$state/$eng.diff"; then
      echo "audit OK: $allow dışında değişiklik yok"
    else
      echo "AUDIT İHLALİ: $allow dışında değişiklik:"; grep '^[+-][^+-]' "$state/$eng.diff"; exit 3
    fi ;;
  *) echo "bilinmeyen komut: $cmd"; exit 2 ;;
esac
