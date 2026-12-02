/**
 * cs qc signals <id> — render üstünde ADVISORY görüntü sinyalleri (G4'ü durdurmaz, open_critical'a girmez).
 *
 * Fikir kaynağı: win4r/video-director `qa_video.py` (MIT, © 2026 win4r) — algoritma TS'de yeniden yazıldı, kod kopyalanmadı.
 * Bizde olmayan boşluk: blackdetect yalnız siyahı görür; tek karelik yanlış kare, ölçülmüş donma ve kare-0 zayıflığı hiçbir ölçümde yok.
 *
 * Ölçülen: 192 px genişlikte gri tam-kare ortalamaları (tek ffmpeg geçişi). Ölçülemeyen (mesaja yazılır, iddia edilmez):
 *   küçük alanlı hareket, 2+ kareli parlama, fotosensitivite (3 flaş/sn) — bu bir fotosensitivite testi DEĞİLDİR.
 * Eşikler `[öneri-denenmemiş]`, tek yerde (SIGNAL_THRESHOLDS). Bilinçli durağanlık hata değildir: her bulgu "kasıtlı mı?" sorusudur.
 */
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import type { Interval } from './media.ts';
import { fail } from './util.ts';

export const SIGNALS_SCHEMA = 'creator-studio/qc-signals@1';
export const SIGNALS_FILE = 'qc/signals.json';

export const SIGNAL_THRESHOLDS = {
  /** analiz genişliği (px); yükseklik orandan */
  width: 192,
  /** flash: d[i] ve d[i+1] > max(flashFloor, flashMult·medyan) ve atlama farkı küçük */
  flashFloor: 2.0,
  flashMult: 4,
  flashSkipRatio: 0.35,
  /** donma: ardışık d < freezeEps en az freezeMinS sn (upstream 1 sn; bizde 3 sn = görsel QC deadTimeS ile hizalı) */
  freezeEps: 0.25,
  freezeMinS: 3,
  /** kare 0: gri std bunun altıysa "boş" */
  frame0Std: 6,
} as const;
export type SignalThresholds = { -readonly [K in keyof typeof SIGNAL_THRESHOLDS]: number };

export interface Advisory {
  code: 'flash-1f' | 'freeze' | 'frame0-weak';
  message: string;
  at?: number;
}
export interface FrameStats {
  n: number;
  fps: number;
  mean0: number;
  std0: number;
  d: Float64Array; // d[0] = 0
  skip: Float64Array; // skip[i] = ort|f[i+1]-f[i-1]|, uçlarda 0
}
export interface SignalsRecord {
  schema: typeof SIGNALS_SCHEMA;
  file: string;
  sha256?: string;
  fps: number;
  frames: number;
  params: SignalThresholds;
  measured: { median_step: number; frame0: { mean: number; std: number } };
  advisory: Advisory[];
  /** Ölçülmeyenler: rapor "geçti" anlamına gelmez. */
  not_measured: string[];
}

export const NOT_MEASURED = ['küçük alanlı hareket (tam-kare ortalaması seyreltir)', '2+ kareli parlama ve fotosensitivite (3 flaş/sn)', 'tane/grain içeren görüntüde donma (d>eps olur)', 'anlam/yaratıcı kalite'];

const median = (a: ArrayLike<number>, from = 1): number => {
  const v = Array.from({ length: Math.max(0, a.length - from) }, (_, i) => a[i + from] as number).sort((x, y) => x - y);
  if (!v.length) return 0;
  return v.length % 2 ? v[(v.length - 1) / 2]! : (v[v.length / 2 - 1]! + v[v.length / 2]!) / 2;
};

/** Saf: kare istatistiklerinden ADVISORY (test edilebilir). `suppress` aralıkları (planlı duraklama, kuyruk, koyu plaka) donmayı etiketler, silmez. */
export function evaluateSignals(s: FrameStats, th: SignalThresholds = { ...SIGNAL_THRESHOLDS }, suppress: { interval: Interval; why: string }[] = []): { advisory: Advisory[]; median_step: number } {
  const adv: Advisory[] = [];
  const med = median(s.d);
  const tf = Math.max(th.flashFloor, th.flashMult * med);
  for (let i = 1; i < s.n - 1; i++) {
    const di = s.d[i]!;
    const dn = s.d[i + 1]!;
    if (di > tf && dn > tf && s.skip[i]! < th.flashSkipRatio * Math.min(di, dn)) {
      adv.push({
        code: 'flash-1f',
        at: round3(i / s.fps),
        message: `kare ${i} (${(i / s.fps).toFixed(2)} sn) komşularından belirgin farklı, komşular birbirine benzer: yanlış kare ya da kasıtlı vuruş mu? Ölçülmeyen: 2+ kareli parlama, küçük alanlı değişim; bu fotosensitivite testi değildir.`,
      });
    }
  }
  // donma: d < eps koşuları
  let a = -1;
  const minF = Math.ceil(th.freezeMinS * s.fps);
  const flush = (b: number): void => {
    if (a < 0) return;
    const len = b - a + 1;
    if (len >= minF) {
      const from = (a - 1) / s.fps;
      const to = (b + 1) / s.fps;
      const hit = suppress.find((x) => from >= x.interval.start - 0.1 && to <= x.interval.end + 0.1);
      const toEnd = b >= s.n - 1;
      const ctx = hit ? ` (${hit.why})` : toEnd ? ' (son tutuş)' : '';
      adv.push({
        code: 'freeze',
        at: round3(Math.max(0, from)),
        message: `görüntü ${from.toFixed(2)}–${to.toFixed(2)} sn (${(len / s.fps).toFixed(1)} sn) neredeyse değişmiyor${ctx}: kasıtlı tutuş mu? Ölçüm tam-kare ortalamasıdır; küçük alan hareketi görünmez, taneli görüntüde donma yakalanmaz.`,
      });
    }
    a = -1;
  };
  for (let i = 1; i < s.n; i++) {
    if (s.d[i]! < th.freezeEps) {
      if (a < 0) a = i;
    } else flush(i - 1);
  }
  flush(s.n - 1);
  if (s.std0 < th.frame0Std) {
    adv.push({ code: 'frame0-weak', at: 0, message: `kare 0: gri ort ${s.mean0.toFixed(0)}, std ${s.std0.toFixed(1)} — neredeyse tek tonlu; kasıtlı düz plaka olabilir. Bu "bitmiş kompozisyon" kanıtı değildir.` });
  }
  return { advisory: adv, median_step: round3(med) };
}
const round3 = (x: number): number => Math.round(x * 1000) / 1000;

/** ffmpeg tek geçiş: gri rawvideo akışı; kare başına istatistik (3 karelik halka). */
export function grayStats(file: string, fps: number, w: number, h: number, th: SignalThresholds = { ...SIGNAL_THRESHOLDS }): Promise<FrameStats> {
  const ah = Math.max(2, Math.round((th.width * h) / w / 2) * 2);
  const fsz = th.width * ah;
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', ['-v', 'error', '-i', file, '-vf', `scale=${th.width}:${ah}:flags=area,format=gray`, '-f', 'rawvideo', '-'], { windowsHide: true });
    let buf: Buffer = Buffer.alloc(0);
    let prev: Uint8Array | null = null;
    let prev2: Uint8Array | null = null;
    const d: number[] = [];
    const skip: number[] = [];
    let mean0 = 0;
    let std0 = 0;
    let n = 0;
    let err = '';
    p.stderr.on('data', (c: Buffer) => void (err += c.toString()));
    const absDiff = (x: Uint8Array, y: Uint8Array): number => {
      let s = 0;
      for (let i = 0; i < fsz; i++) s += Math.abs(x[i]! - y[i]!);
      return s / fsz;
    };
    const frame = (f: Uint8Array): void => {
      if (n === 0) {
        let s = 0;
        let s2 = 0;
        for (let i = 0; i < fsz; i++) {
          s += f[i]!;
          s2 += f[i]! * f[i]!;
        }
        mean0 = s / fsz;
        std0 = Math.sqrt(Math.max(0, s2 / fsz - mean0 * mean0));
        d.push(0);
        skip.push(0);
      } else {
        d.push(absDiff(f, prev!));
        // skip[n-1] = |f[n] - f[n-2]| ... i karesi için |f[i+1]-f[i-1]|; i = n-1 şimdi tamamlanır
        skip.push(0);
        if (prev2) skip[n - 1] = absDiff(f, prev2);
      }
      prev2 = prev;
      prev = f;
      n++;
    };
    p.stdout.on('data', (c: Buffer) => {
      buf = buf.length ? Buffer.concat([buf, c]) : c;
      while (buf.length >= fsz) {
        frame(Uint8Array.from(buf.subarray(0, fsz)));
        buf = buf.subarray(fsz);
      }
    });
    p.on('error', (e) => reject(e));
    p.on('close', (code) => {
      if (code !== 0 || n < 2) return reject(new Error(`ffmpeg gri akış okunamadı (kod ${code}, ${n} kare): ${err.trim().slice(0, 200)}`));
      // skip[0] ve skip[n-1] uçlar: 0 (flash döngüsü 1..n-2)
      resolve({ n, fps, mean0, std0, d: Float64Array.from(d), skip: Float64Array.from(skip) });
    });
  });
}

export async function analyzeFile(file: string, info: { fps: number; width: number; height: number }, suppress: { interval: Interval; why: string }[] = [], th: SignalThresholds = { ...SIGNAL_THRESHOLDS }): Promise<SignalsRecord> {
  const st = await grayStats(file, info.fps, info.width, info.height, th);
  const ev = evaluateSignals(st, th, suppress);
  return { schema: SIGNALS_SCHEMA, file, fps: info.fps, frames: st.n, params: th, measured: { median_step: ev.median_step, frame0: { mean: round3(st.mean0), std: round3(st.std0) } }, advisory: ev.advisory, not_measured: [...NOT_MEASURED] };
}

export function signalsSummary(r: SignalsRecord): string {
  const lines = [`ADVISORY görüntü sinyalleri (G4'ü durdurmaz): ${r.advisory.length} · ${r.frames} kare @ ${r.fps} fps · medyan adım ${r.measured.median_step}`];
  for (const a of r.advisory) lines.push(`  ${a.code}${a.at !== undefined ? `@${a.at}` : ''}: ${a.message}`);
  lines.push(`  Ölçülmedi: ${r.not_measured.join('; ')}`);
  return lines.join('\n');
}
export const signalsPath = (mediaProd: string): string => join(mediaProd, SIGNALS_FILE);
void fail;
