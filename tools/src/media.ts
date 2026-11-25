/** ffmpeg/ffprobe çağırma ve çıktı ayrıştırma. Kabuk yok; argümanlar dizi olarak geçer. */
import { spawnSync } from 'node:child_process';
import { closeSync, openSync, readSync, statSync } from 'node:fs';
import { fail } from './util.ts';

export interface RunResult {
  code: number;
  stdout: string;
  stderr: string;
}

export function run(bin: string, args: string[]): RunResult {
  const r = spawnSync(bin, args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, windowsHide: true });
  if (r.error) fail(`${bin} çalıştırılamadı: ${r.error.message}`);
  return { code: r.status ?? -1, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
}

export function ffmpeg(args: string[]): RunResult {
  return run('ffmpeg', ['-hide_banner', '-nostdin', ...args]);
}

export function ffmpegOk(args: string[], what: string): RunResult {
  const r = ffmpeg(args);
  if (r.code !== 0) fail(`ffmpeg (${what}) başarısız (çıkış ${r.code}):\n${r.stderr.split('\n').slice(-12).join('\n')}`);
  return r;
}

export function hasFfmpeg(): boolean {
  try {
    return spawnSync('ffmpeg', ['-version'], { windowsHide: true }).status === 0 && spawnSync('ffprobe', ['-version'], { windowsHide: true }).status === 0;
  } catch {
    return false;
  }
}

export interface ProbeStream {
  codec_type: string;
  codec_name?: string;
  profile?: string;
  pix_fmt?: string;
  width?: number;
  height?: number;
  avg_frame_rate?: string;
  r_frame_rate?: string;
  sample_rate?: string;
  channels?: number;
  bit_rate?: string;
  duration?: string;
}

export interface Probe {
  streams: ProbeStream[];
  format: { duration?: string; bit_rate?: string; format_name?: string };
}

export function ffprobe(file: string): Probe {
  const r = run('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]);
  if (r.code !== 0) fail(`ffprobe başarısız: ${r.stderr.trim()}`);
  return JSON.parse(r.stdout) as Probe;
}

export function frameRate(s: string | undefined): number {
  if (!s) return NaN;
  const [a, b] = s.split('/').map(Number);
  return b ? a! / b : Number(a);
}

/** loudnorm print_format=json: stderr'deki son JSON nesnesi. "-inf" değerleri -Infinity olur. */
export function parseLoudnormJson(stderr: string): Record<string, number> {
  const start = stderr.lastIndexOf('{');
  const end = stderr.lastIndexOf('}');
  if (start < 0 || end < start) fail('loudnorm ölçüm çıktısı bulunamadı');
  const raw = JSON.parse(stderr.slice(start, end + 1)) as Record<string, string>;
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw)) {
    const t = String(v).trim();
    out[k] = t === '-inf' ? -Infinity : t === 'inf' ? Infinity : Number(t);
  }
  return out;
}

export interface Loudness {
  integrated: number;
  lra: number;
  true_peak: number;
}

/** ebur128=peak=true çıktısının sondaki "Summary:" bloğu. */
export function parseEbur128(stderr: string): Loudness {
  const i = stderr.lastIndexOf('Summary:');
  if (i < 0) fail('ebur128 özet bloğu bulunamadı');
  const s = stderr.slice(i);
  const grab = (re: RegExp): number => {
    const m = re.exec(s);
    if (!m) return NaN;
    return m[1] === '-inf' ? -Infinity : Number(m[1]);
  };
  return {
    integrated: grab(/I:\s+(-?inf|-?[\d.]+)\s+LUFS/),
    lra: grab(/LRA:\s+(-?inf|-?[\d.]+)\s+LU\b/),
    true_peak: grab(/True peak:[\s\S]*?Peak:\s+(-?inf|-?[\d.]+)\s+dBFS/),
  };
}

export interface Interval {
  start: number;
  end: number;
  duration: number;
}

export function parseBlackdetect(stderr: string): Interval[] {
  const out: Interval[] = [];
  const re = /black_start:\s*([\d.]+)\s+black_end:\s*([\d.]+)\s+black_duration:\s*([\d.]+)/g;
  for (const m of stderr.matchAll(re)) out.push({ start: Number(m[1]), end: Number(m[2]), duration: Number(m[3]) });
  return out;
}

/** silencedetect: dosya sonuna kadar süren sessizlik silence_end yazmaz; total ile kapatılır. */
export function parseSilencedetect(stderr: string, total: number): Interval[] {
  const out: Interval[] = [];
  let open: number | undefined;
  for (const line of stderr.split(/\r?\n/)) {
    const s = /silence_start:\s*(-?[\d.]+)/.exec(line);
    if (s) {
      open = Math.max(0, Number(s[1]));
      continue;
    }
    const e = /silence_end:\s*([\d.]+)\s*\|\s*silence_duration:\s*([\d.]+)/.exec(line);
    if (e && open !== undefined) {
      out.push({ start: open, end: Number(e[1]), duration: Number(e[2]) });
      open = undefined;
    }
  }
  if (open !== undefined && total > open) out.push({ start: open, end: total, duration: Math.round((total - open) * 1000) / 1000 });
  return out;
}

/** MP4 üst düzey kutuları: faststart = moov, mdat'tan önce. Kutu bulunamazsa undefined. */
export function moovBeforeMdat(file: string): boolean | undefined {
  const size = statSync(file).size;
  const fd = openSync(file, 'r');
  try {
    const head = Buffer.alloc(16);
    let pos = 0;
    while (pos + 8 <= size) {
      readSync(fd, head, 0, 16, pos);
      let box = head.readUInt32BE(0);
      const type = head.toString('latin1', 4, 8);
      if (type === 'moov') return true;
      if (type === 'mdat') return false;
      if (box === 1) box = Number(head.readBigUInt64BE(8));
      else if (box === 0) return undefined;
      if (box < 8) return undefined;
      pos += box;
    }
    return undefined;
  } finally {
    closeSync(fd);
  }
}
