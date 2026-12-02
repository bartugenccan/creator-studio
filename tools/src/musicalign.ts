/**
 * cs music align — müziği ANLATIM kesimlerine hizalama önerisi (danışma, salt okunur). Anlatım/kesim hiçbir zaman değişmez.
 *
 * Girdi: beat haritası JSON (huashu-motion `om beats <dosya> --json` çıktısı, MIT; ayrı kurulum) + kesim zamanları (sn, anlatım kaynaklı).
 * Çıktı: müzik dosyasının edit-plan `music[].in` değeri için öneri (saniye) ve her kesimin en yakın vuruşa sapması (ms/kare).
 * Narration-first kuralı (Playbook R9.3, R9.5): görüntü/anlatım kilitli; müzik kayar. Beat güveni düşükse (<0.3) hizalama ÖNERİLMEZ.
 * Sapma INFO'dur, hata değil; "kesim beat'te olmalı" kuralı yoktur.
 */
import { readFileSync } from 'node:fs';
import { fail } from './util.ts';

export const MUSIC_ALIGN_SCHEMA = 'creator-studio/music-align@1';
export const MIN_CONFIDENCE = 0.3;
/** huashu track.js CUT_TOLERANCE ile aynı büyüklük: bu sapmanın altı "vuruşta" sayılır. */
export const ON_BEAT_TOL_S = 0.08;

export interface BeatMap {
  bpm: number;
  confidence: number;
  beats: number[];
  downbeats: number[];
  duration?: number;
}
export interface CutFit {
  cut_s: number;
  nearest_beat_music_s: number;
  off_ms: number;
  off_frames: number;
  on_beat: boolean;
  on_downbeat: boolean;
}
export interface AlignResult {
  schema: typeof MUSIC_ALIGN_SCHEMA;
  usable: boolean;
  reason?: string;
  bpm: number;
  confidence: number;
  music_in_s: number | null;
  fits: CutFit[];
  mean_abs_off_ms: number | null;
  baseline_mean_abs_off_ms: number | null;
  note: string;
}

const nearest = (xs: number[], t: number, period = 0): number => {
  // sabit tempo varsayımıyla parça sonu ötesine (ve başı öncesine) ızgarayı uzat: parça filmden kısaysa döngü/uzatma beklenir
  const last = xs[xs.length - 1]!;
  if (period > 0 && t > last + period / 2) return last + Math.round((t - last) / period) * period;
  if (period > 0 && t < xs[0]! - period / 2) return xs[0]! - Math.round((xs[0]! - t) / period) * period;
  let lo = 0;
  let hi = xs.length - 1;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (xs[m]! < t) lo = m + 1;
    else hi = m;
  }
  const a = xs[Math.max(0, lo - 1)]!;
  const b = xs[lo]!;
  return Math.abs(a - t) <= Math.abs(b - t) ? a : b;
};

/** Saf: `in` (müziğin kaç saniyesinden başlanır) taranır; kesim c, müzikte (c − at + in) anına denk gelir. `at` müziğin filmde girdiği an. */
export function alignMusic(map: BeatMap, cuts: number[], opts: { at?: number; fps?: number; step?: number; maxIn?: number } = {}): AlignResult {
  const at = opts.at ?? 0;
  const fps = opts.fps ?? 30;
  const base: AlignResult = { schema: MUSIC_ALIGN_SCHEMA, usable: false, bpm: map.bpm, confidence: map.confidence, music_in_s: null, fits: [], mean_abs_off_ms: null, baseline_mean_abs_off_ms: null, note: '' };
  if (!cuts.length) return { ...base, reason: 'kesim zamanı verilmedi', note: 'Kesim listesi anlatımdan gelir (words.json/edit-plan).' };
  if (map.confidence < MIN_CONFIDENCE || map.beats.length < 4) {
    return { ...base, reason: `beat güveni ${map.confidence} < ${MIN_CONFIDENCE}: ritme hizalama önerilmez; müziği bölüm/yatak olarak kullan`, note: 'Sakin pad ve ritimsiz parçalarda doğru sonuç budur; ritim uydurulmaz.' };
  }
  const period = 60 / map.bpm;
  const step = opts.step ?? 0.005;
  const maxIn = opts.maxIn ?? Math.min(map.beats[0]! + period * 4, 30);
  const cost = (inS: number): number => {
    let s = 0;
    for (const c of cuts) s += Math.abs(nearest(map.beats, c - at + inS, period) - (c - at + inS));
    return s / cuts.length;
  };
  let best = 0;
  let bestC = cost(0);
  for (let i = 0; i <= maxIn; i += step) {
    const v = cost(i);
    if (v < bestC - 1e-9) {
      bestC = v;
      best = i;
    }
  }
  const fits: CutFit[] = cuts.map((c) => {
    const m = c - at + best;
    const nb = nearest(map.beats, m, period);
    const off = (m - nb) * 1000;
    return { cut_s: c, nearest_beat_music_s: Math.round(nb * 1000) / 1000, off_ms: Math.round(off), off_frames: Math.round((off / 1000) * fps * 10) / 10, on_beat: Math.abs(off) <= ON_BEAT_TOL_S * 1000, on_downbeat: map.downbeats.length > 0 && Math.abs(nearest(map.downbeats, m, period * 4) - m) <= ON_BEAT_TOL_S };
  });
  return {
    ...base,
    usable: true,
    music_in_s: Math.round(best * 1000) / 1000,
    fits,
    mean_abs_off_ms: Math.round(bestC * 1000),
    baseline_mean_abs_off_ms: Math.round(cost(0) * 1000),
    note: `Izgara parça sonu ötesine sabit tempoyla uzatıldı (gerçek parça devam/döngü etmeli). Öneri: edit-plan music[].in = ${best.toFixed(3)} sn (anlatım ve kesimler DEĞİŞMEZ). Sapma INFO'dur; vuruşta olmayan kesim hata değildir.`,
  };
}

export function loadBeatMap(path: string): BeatMap {
  let j: any;
  try {
    j = JSON.parse(readFileSync(path, 'utf8'));
  } catch (e) {
    fail(`beat haritası okunamadı: ${(e as Error).message}`);
  }
  if (!Array.isArray(j?.beats) || typeof j?.bpm !== 'number') fail('beat haritası beklenen biçimde değil (huashu `om beats --json`: bpm, confidence, beats[], downbeats[])');
  return { bpm: j.bpm, confidence: Number(j.confidence ?? 0), beats: j.beats as number[], downbeats: (j.downbeats ?? []) as number[], duration: j.duration };
}

export function musicAlignRun(o: { beats?: string; cuts?: string; at?: string; fps?: string }, log: (l: string) => void): number {
  if (!o.beats || !o.cuts) fail('Kullanım: music align --beats <om-beats.json> --cuts 3.2,9.8,17.1 [--at 0] [--fps 30]');
  const cuts = o.cuts.split(',').map((x) => Number(x.trim())).filter((x) => Number.isFinite(x));
  log(JSON.stringify(alignMusic(loadBeatMap(o.beats), cuts, { at: o.at ? Number(o.at) : 0, fps: o.fps ? Number(o.fps) : 30 }), null, 2));
  return 0;
}
