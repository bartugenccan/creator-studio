"""Creator Studio transkripsiyon (aşama 13).

faster-whisper ile kelime zamanlarını çıkarır ve JSON'u stdout'a yazar. Hiçbir dosyaya yazmaz:
words.json'ı (`creator-studio/words@1`, audio_sha256 dahil) `cs transcribe` Node tarafında yazar.

Kullanım (doğrudan değil, `npm run cs -- transcribe <id>` üzerinden):
    uv run --project tools/transcribe python tools/transcribe/transcribe.py --audio <wav> [--model small.en]

Varsayılan CPU int8 (plan §5: Ryzen 5600G). GPU yolu denenmedi: Pascal (GTX 1080 Ti) float16
desteklemez, yalnız int8 + CUDA 12.x/cuDNN 9 ile mümkün olabilir [web].
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys

SAMPLE_RATE = 16000


def decode_with_ffmpeg(path: str) -> bytes:
    """16 kHz mono float32 PCM. PyAV yerine sistemdeki ffmpeg: faster-whisper 1.2.1, PyAV 19 ile
    uyumsuz (`metadata_errors`), PyAV <15'in bu platformda hazır wheel'i yok. Diğer cs komutları da
    aynı ffmpeg'i kullanır."""
    cmd = ["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-i", path,
           "-ac", "1", "-ar", str(SAMPLE_RATE), "-f", "f32le", "-acodec", "pcm_f32le", "-"]
    r = subprocess.run(cmd, capture_output=True, check=False)
    if r.returncode != 0:
        sys.stderr.write(r.stderr.decode("utf-8", "replace"))
        raise SystemExit(1)
    return r.stdout


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--audio", required=True, help="mutlak yol, okunur")
    ap.add_argument("--model", default="small.en")
    ap.add_argument("--language", default="en")
    ap.add_argument("--device", default="cpu", choices=["cpu", "cuda"])
    ap.add_argument("--compute-type", default="int8")
    ap.add_argument("--beam-size", type=int, default=5)
    a = ap.parse_args()

    import numpy as np
    from faster_whisper import WhisperModel  # içe aktarma yavaş; --help hızlı kalsın

    audio = np.frombuffer(decode_with_ffmpeg(a.audio), dtype=np.float32)
    if audio.size == 0:
        print("ses çözülemedi ya da boş", file=sys.stderr)
        return 1
    model = WhisperModel(a.model, device=a.device, compute_type=a.compute_type)
    segments, info = model.transcribe(
        audio,
        language=a.language,
        beam_size=a.beam_size,
        word_timestamps=True,
        vad_filter=False,  # anlatımdaki duraklamalar kelime zamanını kaydırmasın
        condition_on_previous_text=False,  # uzun kayıtta tekrar döngüsü riskini azaltır
    )
    words = []
    for seg in segments:
        for w in seg.words or []:
            text = w.word.strip()
            if not text:
                continue
            words.append({"w": text, "start": round(w.start, 3), "end": round(max(w.end, w.start), 3), "p": round(w.probability, 3)})
    out = {
        "model": f"faster-whisper {a.model} ({a.device} {a.compute_type})",
        "language": info.language,
        "duration": round(info.duration, 3),
        "words": words,
    }
    json.dump(out, sys.stdout, ensure_ascii=False)
    sys.stdout.write("\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
