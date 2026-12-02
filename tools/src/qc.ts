/**
 * cs qc: gerçek render dosyasını ölçer (plan §4). Sonuç prodüksiyon medya klasöründe
 * qc/measurements.json'a yazılır ve render'ın sha256'sına bağlanır. quality-control ajanı
 * qc-report.md'yi bu ölçümden yazar; G4 ölçümün güncel ve açık CRITICAL'sız olmasını ister.
 *
 * Hedefler [web, plan §4]: H.264 High, yuv420p, faststart; AAC-LC 48 kHz stereo; −14 LUFS / −1 dBTP
 * (endüstri pratiği; YouTube resmi hedef yayımlamıyor). Boyut, fps ve süre sınırı prodüksiyonun format
 * profilinden gelir (formats.ts; uzun 16:9 1920x1080@30, dikey Short 1080x1920@30 ≤60 sn).
 */
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { loadEditPlan, loadWords, sceneTimings, timelineWords } from './editplan.ts';
import { type Interval, type Loudness, ffmpeg, ffprobe, frameRate, moovBeforeMdat, parseBlackdetect, parseEbur128, parseSilencedetect } from './media.ts';
import { FORMAT_PROFILES, type FormatProfile, formatProfile } from './formats.ts';
import { type Config, mediaProductionDir, productionDir, requireMediaDir } from './paths.ts';
import type { State } from './state.ts';
import { fail, fileExists, nowIso, sha256FileSync, toPosix, writeJson } from './util.ts';

export const MEASUREMENTS_SCHEMA = 'creator-studio/qc-measurements@1';
export const MEASUREMENTS_FILE = 'qc/measurements.json';

/** Kodlama hedefleri. width/height/fps uzun 16:9 profilinin değerleridir; değerlendirme profili kullanır. */
export const TARGET = {
  width: 1920,
  height: 1080,
  fps: 30,
  videoCodec: 'h264',
  videoProfile: 'High',
  pixFmt: 'yuv420p',
  audioCodec: 'aac',
  audioProfile: 'LC',
  sampleRate: 48000,
  channels: 2,
  minAudioBitrate: 320_000,
  lufs: -14,
  maxTruePeak: -1.0,
} as const;

/** Ölçüm eşikleri. blackdetect/silencedetect varsayılan 2 sn'dir; kısa kusurlar için açıkça düşürüldü. */
export const DETECT = { blackMin: 0.1, blackPixTh: 0.1, silenceDb: -50, silenceMin: 1.0, durationTolerance: 0.1 } as const;

export type Severity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';

export interface Finding {
  severity: Severity;
  code: string;
  message: string;
  at?: number;
}

export interface Measurements {
  schema: typeof MEASUREMENTS_SCHEMA;
  production: string;
  file: string;
  sha256: string;
  measured_at: string;
  duration: number;
  expected_duration: number | null;
  video: { codec?: string; profile?: string; pix_fmt?: string; width?: number; height?: number; fps: number; bit_rate?: number };
  audio: { codec?: string; profile?: string; sample_rate?: number; channels?: number; bit_rate?: number } | null;
  faststart: boolean | null;
  loudness: Loudness | null;
  black: Interval[];
  silence: Interval[];
  findings: Finding[];
  open_critical: number;
}

function luma(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

/** edit-plan'daki koyu `color` sahneleri: buradaki siyah kasıtlıdır. */
function intendedDark(prodDir: string): { ranges: Interval[]; total: number | null } {
  const ep = loadEditPlan(prodDir);
  const wr = loadWords(prodDir);
  if (!ep.plan || !wr.words) return { ranges: [], total: null };
  const t = sceneTimings(ep.plan, wr.words.words);
  if (t.problems.length) return { ranges: [], total: null };
  const ranges = ep.plan.scenes
    .map((s, i) => ({ s, t: t.timings[i]! }))
    .filter(({ s }) => s.visual.type === 'color' && typeof s.visual.color === 'string' && luma(s.visual.color) <= DETECT.blackPixTh)
    .map(({ t }) => ({ start: t.start, end: t.end, duration: t.duration }));
  return { ranges, total: t.total };
}

/** Beyan edilmiş, anlatım beklenmeyen sessizlik penceresi (video zamanı). */
export interface PlannedSilence extends Interval {
  why: 'intro' | 'pause' | 'tail';
}

/** Kelime/silencedetect sınır belirsizliği payı (sn). */
const SIL_EPS = 0.15;

/**
 * Planlı sessizlik pencereleri: edit-plan'da BEYAN edilmiş ve içinde anlatım kelimesi olmayan aralıklar —
 * `intro_seconds` (> 0) öncesi, her `pauses` es'i (kesimden sonraki kelimeye kadar) ve `tail_seconds` (> 0) beyanlıysa son kelimeden sonrası.
 * Beyan dışındaki sessizlik (kayıp anlatım, bozuk ses, beklenmeyen boşluk) HIGH kalır.
 */
export function plannedSilenceWindows(plan: { intro_seconds?: number; tail_seconds?: number; pauses?: { before_word: number; seconds: number; cut_at?: number }[] }, words: { w: string; start: number; end: number }[], total: number | null): PlannedSilence[] {
  const tw = timelineWords(plan, words);
  if (tw.problems.length || !tw.words.length) return [];
  const w = tw.words;
  const out: PlannedSilence[] = [];
  const add = (start: number, end: number, why: PlannedSilence['why']): void => {
    if (end > start) out.push({ start, end, duration: Math.round((end - start) * 1000) / 1000, why });
  };
  if ((plan.intro_seconds ?? 0) > 0) add(0, w[0]!.start, 'intro');
  for (const p of plan.pauses ?? []) {
    const prev = w[p.before_word - 1];
    const next = w[p.before_word];
    if (prev && next) add(prev.end, next.start, 'pause');
  }
  if (total !== null && (plan.tail_seconds ?? 0) > 0) add(w.at(-1)!.end, total, 'tail');
  return out;
}

function intendedSilence(prodDir: string, total: number | null): PlannedSilence[] {
  const ep = loadEditPlan(prodDir);
  const wr = loadWords(prodDir);
  if (!ep.plan || !wr.words) return [];
  return plannedSilenceWindows(ep.plan, wr.words.words, total);
}

const EPS = 0.05;
const inside = (x: Interval, rs: Interval[]): boolean => rs.some((r) => x.start >= r.start - EPS && x.end <= r.end + EPS);

/** Saf değerlendirme: ölçümlerden bulgular (test edilebilir). */
export function evaluate(m: Omit<Measurements, 'findings' | 'open_critical'>, dark: Interval[], profile: FormatProfile = FORMAT_PROFILES['long-16x9'], planned: PlannedSilence[] = []): Finding[] {
  const f: Finding[] = [];
  const crit = (code: string, message: string, at?: number): void => void f.push({ severity: 'CRITICAL', code, message, ...(at !== undefined ? { at } : {}) });
  const v = m.video;
  if (v.codec !== TARGET.videoCodec) crit('video-codec', `video codec ${String(v.codec)} (hedef ${TARGET.videoCodec})`);
  if (v.profile !== TARGET.videoProfile) crit('video-profile', `H.264 profili ${String(v.profile)} (hedef ${TARGET.videoProfile})`);
  if (v.pix_fmt !== TARGET.pixFmt) crit('pix-fmt', `piksel biçimi ${String(v.pix_fmt)} (hedef ${TARGET.pixFmt})`);
  if (v.width !== profile.width || v.height !== profile.height) crit('resolution', `çözünürlük ${v.width}x${v.height} (hedef ${profile.width}x${profile.height}, ${profile.key})`);
  if (Math.abs(v.fps - profile.fps) > 0.01) crit('fps', `kare hızı ${v.fps} (hedef ${profile.fps})`);
  if (profile.maxDuration !== null && m.duration > profile.maxDuration + DETECT.durationTolerance) crit('max-duration', `süre ${m.duration} sn > ${profile.key} sınırı ${profile.maxDuration} sn`);
  if (m.faststart !== true) crit('faststart', `moov kutusu mdat'tan önce değil (faststart yok)`);
  const a = m.audio;
  if (!a) crit('audio-missing', 'ses akışı yok');
  else {
    if (a.codec !== TARGET.audioCodec) crit('audio-codec', `ses codec ${String(a.codec)} (hedef ${TARGET.audioCodec})`);
    if (a.profile !== TARGET.audioProfile) crit('audio-profile', `AAC profili ${String(a.profile)} (hedef ${TARGET.audioProfile})`);
    if (a.sample_rate !== TARGET.sampleRate) crit('sample-rate', `örnekleme ${String(a.sample_rate)} Hz (hedef ${TARGET.sampleRate})`);
    if (a.channels !== TARGET.channels) crit('channels', `kanal sayısı ${String(a.channels)} (hedef ${TARGET.channels})`);
    if (a.bit_rate !== undefined && a.bit_rate < TARGET.minAudioBitrate) {
      f.push({ severity: 'MEDIUM', code: 'audio-bitrate', message: `ses bit hızı ${Math.round(a.bit_rate / 1000)} kbps (hedef ~384)` });
    }
  }
  if (!m.loudness || !Number.isFinite(m.loudness.integrated)) crit('loudness', 'tümleşik loudness ölçülemedi (sessiz ya da ses yok)');
  else {
    const d = Math.abs(m.loudness.integrated - TARGET.lufs);
    const off = `tümleşik loudness ${m.loudness.integrated} LUFS, hedeften ${Math.round(d * 10) / 10} LU uzak (hedef ${TARGET.lufs} ±1`;
    if (d > 2) crit('loudness', `${off}; 2 LU'dan fazla sapma CRITICAL)`);
    else if (d > 1) f.push({ severity: 'HIGH', code: 'loudness', message: `${off}; 1–2 LU sapma HIGH)` });
    if (!(m.loudness.true_peak <= TARGET.maxTruePeak)) crit('true-peak', `true peak ${m.loudness.true_peak} dBTP (en fazla ${TARGET.maxTruePeak})`);
  }
  for (const b of m.black) {
    if (inside(b, dark)) f.push({ severity: 'INFO', code: 'black-intended', message: `siyah ${b.start}–${b.end} sn edit-plan'daki koyu renk sahnesinde`, at: b.start });
    else crit('black', `beklenmeyen siyah kare ${b.start}–${b.end} sn (${b.duration} sn)`, b.start);
  }
  for (const s of m.silence) {
    // Planlı sessizlik (beyan edilmiş es/intro/kuyruk, içinde anlatım kelimesi yok) kusur değildir → INFO.
    const p = planned.find((r) => s.start >= r.start - SIL_EPS && s.end <= r.end + SIL_EPS);
    if (p) f.push({ severity: 'INFO', code: 'silence-planned', message: `sessizlik ${s.start}–${s.end} sn edit-plan'da beyan edilmiş ${p.why} penceresinde (${p.start}–${p.end} sn; anlatım beklenmiyor)`, at: s.start });
    else f.push({ severity: 'HIGH', code: 'silence', message: `sessizlik ${s.start}–${s.end} sn (${s.duration} sn) — kasıtlı mı?`, at: s.start });
  }
  if (m.expected_duration !== null && Math.abs(m.duration - m.expected_duration) > DETECT.durationTolerance) {
    f.push({ severity: 'HIGH', code: 'duration', message: `süre ${m.duration} sn, edit-plan ${m.expected_duration} sn` });
  }
  return f;
}

/** `rel` prodüksiyon medya klasörüne göre (varsayılan render/preview.mp4). */
export function runQc(cfg: Config, s: Pick<State, 'channel' | 'id'> & Partial<Pick<State, 'format'>>, rel = 'render/preview.mp4'): Measurements {
  const relPosix = toPosix(rel);
  if (!relPosix.startsWith('render/') || relPosix.includes('..')) fail(`QC yalnız render/ altındaki dosyayı ölçer: ${rel}`);
  const media = requireMediaDir(cfg);
  const prodMedia = mediaProductionDir(media, s.channel, s.id);
  const file = join(prodMedia, relPosix);
  if (!fileExists(file)) fail(`Ölçülecek dosya yok: ${relPosix}`);
  const sha256 = sha256FileSync(file);

  const probe = ffprobe(file);
  const vs = probe.streams.find((x) => x.codec_type === 'video');
  const as = probe.streams.find((x) => x.codec_type === 'audio');
  if (!vs) fail('Video akışı yok.');
  const duration = Number(probe.format.duration ?? vs.duration ?? NaN);

  const black = parseBlackdetect(ffmpeg(['-nostats', '-i', file, '-vf', `blackdetect=d=${DETECT.blackMin}:pix_th=${DETECT.blackPixTh}`, '-an', '-f', 'null', '-']).stderr);
  let loudness: Loudness | null = null;
  let silence: Interval[] = [];
  if (as) {
    loudness = parseEbur128(ffmpeg(['-nostats', '-i', file, '-vn', '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-']).stderr);
    silence = parseSilencedetect(ffmpeg(['-nostats', '-i', file, '-vn', '-af', `silencedetect=noise=${DETECT.silenceDb}dB:d=${DETECT.silenceMin}`, '-f', 'null', '-']).stderr, duration);
  }
  const dark = intendedDark(productionDir(cfg, s.channel, s.id));
  const base: Omit<Measurements, 'findings' | 'open_critical'> = {
    schema: MEASUREMENTS_SCHEMA,
    production: s.id,
    file: relPosix,
    sha256,
    measured_at: nowIso(),
    duration,
    expected_duration: dark.total,
    video: {
      ...(vs.codec_name ? { codec: vs.codec_name } : {}),
      ...(vs.profile ? { profile: vs.profile } : {}),
      ...(vs.pix_fmt ? { pix_fmt: vs.pix_fmt } : {}),
      ...(vs.width ? { width: vs.width } : {}),
      ...(vs.height ? { height: vs.height } : {}),
      fps: frameRate(vs.avg_frame_rate ?? vs.r_frame_rate),
      ...(vs.bit_rate ? { bit_rate: Number(vs.bit_rate) } : {}),
    },
    audio: as
      ? {
          ...(as.codec_name ? { codec: as.codec_name } : {}),
          ...(as.profile ? { profile: as.profile } : {}),
          ...(as.sample_rate ? { sample_rate: Number(as.sample_rate) } : {}),
          ...(as.channels ? { channels: as.channels } : {}),
          ...(as.bit_rate ? { bit_rate: Number(as.bit_rate) } : {}),
        }
      : null,
    faststart: moovBeforeMdat(file) ?? null,
    loudness,
    black,
    silence,
  };
  const findings = evaluate(base, dark.ranges, formatProfile(s.channel, s.format), intendedSilence(productionDir(cfg, s.channel, s.id), dark.total));
  const m: Measurements = { ...base, findings, open_critical: findings.filter((x) => x.severity === 'CRITICAL').length };
  const out = join(prodMedia, MEASUREMENTS_FILE);
  mkdirSync(dirname(out), { recursive: true });
  writeJson(out, m);
  return m;
}

export function qcSummary(m: Measurements): string {
  const lines = [
    `${m.file} · sha256 ${m.sha256.slice(0, 12)} · ${m.duration} sn${m.expected_duration !== null ? ` (edit-plan ${m.expected_duration})` : ''}`,
    `video: ${m.video.codec}/${m.video.profile} ${m.video.pix_fmt} ${m.video.width}x${m.video.height} ${m.video.fps} fps · faststart ${String(m.faststart)}`,
    `ses: ${m.audio ? `${m.audio.codec}/${m.audio.profile} ${m.audio.sample_rate} Hz ${m.audio.channels} kanal` : 'yok'}`,
    `loudness: ${m.loudness ? `${m.loudness.integrated} LUFS · TP ${m.loudness.true_peak} dBTP · LRA ${m.loudness.lra} LU` : '—'}`,
    `bulgular (${m.findings.length}, açık CRITICAL ${m.open_critical}):`,
    ...m.findings.map((f) => `  [${f.severity}] ${f.code}: ${f.message}`),
  ];
  return lines.join('\n');
}
