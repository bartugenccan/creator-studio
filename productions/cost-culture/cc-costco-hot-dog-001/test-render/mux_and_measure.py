"""Tek seferlik: sessiz render + test miksi -> anlatımsız test videosu + ölçüm (cs qc DEĞİLDİR, kapı kaydı üretmez).

    python mux_and_measure.py <silent.mp4> <mix-raw.wav> <çıktı.mp4> <ölçüm.json>
"""
import hashlib, json, pathlib, re, subprocess, sys

silent, mix, out, report = sys.argv[1:5]
pathlib.Path(out).parent.mkdir(parents=True, exist_ok=True)
run = lambda *a: subprocess.run(list(a), capture_output=True, text=True, encoding='utf-8', errors='replace', check=True)
TARGET = 'I=-14:TP=-2.0:LRA=11'
first = run('ffmpeg', '-hide_banner', '-nostats', '-i', mix, '-af', f'loudnorm={TARGET}:print_format=json', '-f', 'null', '-').stderr
m = json.loads(first[first.rindex('{'):first.rindex('}') + 1])
af = (f'loudnorm={TARGET}:measured_I={m["input_i"]}:measured_TP={m["input_tp"]}:measured_LRA={m["input_lra"]}'
      f':measured_thresh={m["input_thresh"]}:offset={m["target_offset"]}:linear=true,aresample=48000')
run('ffmpeg', '-y', '-loglevel', 'error', '-i', silent, '-i', mix, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-af', af,
    '-c:a', 'aac', '-profile:a', 'aac_low', '-b:a', '384k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart',
    '-metadata', 'comment=NARRATIONLESS TEST RENDER - estimated timing, not a transcription; not for publishing', out)
probe = json.loads(run('ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,channels,sample_rate,nb_frames:format=duration,size', '-of', 'json', out).stdout)
e = run('ffmpeg', '-hide_banner', '-nostats', '-i', out, '-af', 'ebur128=peak=true', '-vf', 'blackdetect=d=0.5:pix_th=0.04', '-f', 'null', '-').stderr
summary = e[e.rindex('Summary:'):]
rec = {
    'kind': 'TEST RENDER MEASUREMENT - not cs qc, no gate record',
    'file': out,
    'sha256': hashlib.sha256(pathlib.Path(out).read_bytes()).hexdigest(),
    'probe': probe,
    'integrated_lufs': float(re.search(r'I:\s+(-?[\d.]+) LUFS', summary).group(1)),
    'true_peak_dbtp': float(re.search(r'Peak:\s+(-?[\d.]+) dBFS', summary).group(1)),
    'black_segments': re.findall(r'black_start:[\d.]+ black_end:[\d.]+', e),
}
pathlib.Path(report).write_text(json.dumps(rec, indent=1) + '\n', encoding='utf-8')
print(json.dumps({k: rec[k] for k in ('integrated_lufs', 'true_peak_dbtp', 'black_segments', 'sha256')}))
print(probe['format'], [s for s in probe['streams']])
