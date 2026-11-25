/**
 * cs render: edit-plan.json + words.json + audio/post anlatımı → render/preview.mp4 (ffmpeg).
 * cs export-final: G4'te onaylanan önizlemeyi bit bit aynı olarak render/final.mp4'e kopyalar.
 *
 * Önce tam manifest doğrulaması çalışır (kapalı-güvenli): yalnız VERIFIED, hash'i tutan ve onaylı
 * kesit içinde kalan dış klip montaja girer. Motion graphics (Remotion) bu modülde yoktur;
 * `own` sahneleri motion/ ya da graphics/ altındaki hazır dosyaları kullanır.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join } from 'node:path';
import { gateValid } from './checks.ts';
import { ANCHORS, OVERLAY_SEQ_RE, type Timing, type Visual, loadWords, sceneTimings } from './editplan.ts';
import { validateManifest } from './manifest.ts';
import { ffmpegOk, ffprobe } from './media.ts';
import { type Config, mediaProductionDir, productionDir, requireMediaDir } from './paths.ts';
import type { State } from './state.ts';
import { fail, fileExists, nowIso, sha256FileSync, toPosix, writeJson } from './util.ts';

export const PREVIEW = 'render/preview.mp4';
export const FINAL = 'render/final.mp4';
export const FPS = 30;
const W = 1920;
const H = 1080;
const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.bmp']);
/** Bir parçada aynı anda açılan en çok kaynak sayısı. */
export const CHUNK_SCENES = 24;

/** ultrafast 8x8dct'yi kapatır → High profil üretilemez (QC CRITICAL); bu yüzden listede yok. */
export type X264Preset = 'veryfast' | 'faster' | 'fast' | 'medium' | 'slow';

export interface RenderResult {
  output: string;
  sha256: string;
  frames: number;
  duration: number;
  scenes: (Timing & { frames: number; type: string })[];
  overlay?: { file: string; frames: number };
  rendered_at: string;
}

/** E1-b: 2.39:1 letterbox çubuğu (1920×1080'de 138 px). */
export const LETTERBOX_BAR = Math.round((H - W / 2.39) / 2);

/**
 * Bir sahnenin video filtre zinciri (giriş etiketi ve çıkış etiketi hariç). Sıra: tuvale sığdır →
 * yakınlaştır (sabit: kırp+ölçekle; push: zoompan) → fps/biçim → letterbox → süreye sabitle.
 * freeze: girişte tek kare okunur, tpad ile sahne boyunca uzatılır.
 */
export function sceneFilter(vis: Visual, frames: number): string {
  // freeze: yalnız `in` anındaki tek kare alınır (sonraki kareler hiç kullanılmaz), tpad sahne boyunca tutar.
  const f: string[] = [...(vis.freeze ? ['trim=end_frame=1'] : []), `scale=${W}:${H}:force_original_aspect_ratio=decrease`, `pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=black`, 'setsar=1'];
  const [ax, ay] = ANCHORS[vis.anchor ?? 'center'];
  if (vis.zoom !== undefined && vis.zoom > 1) {
    f.push(`crop=${W}/${vis.zoom}:${H}/${vis.zoom}:(iw-ow)*${ax}:(ih-oh)*${ay}`, `scale=${W}:${H}`, 'setsar=1');
  }
  f.push(`fps=${FPS}`);
  if (vis.push) {
    const [z0, z1] = vis.push;
    const n = Math.max(1, frames - 1);
    // Önce 2× büyütme: zoompan tam piksel adımlarıyla kaydırır; büyük tuvalde titreme görünmez.
    f.push(
      `scale=${W * 2}:${H * 2}`,
      `zoompan=z='${z0}+(${z1 - z0})*min(on/${n}\\,1)':x='(iw-iw/zoom)*${ax}':y='(ih-ih/zoom)*${ay}':d=1:s=${W}x${H}:fps=${FPS}`,
      'setsar=1',
    );
  }
  if (vis.blur) f.push(`gblur=sigma=${vis.blur}`);
  f.push('format=yuv420p');
  if (vis.letterbox) {
    f.push(`drawbox=x=0:y=0:w=iw:h=${LETTERBOX_BAR}:color=black:t=fill`, `drawbox=x=0:y=ih-${LETTERBOX_BAR}:w=iw:h=${LETTERBOX_BAR}:color=black:t=fill`);
  }
  const pad = vis.freeze ? (frames / FPS + 1).toFixed(3) : '0.2';
  f.push(`tpad=stop_mode=clone:stop_duration=${pad}`, `trim=end_frame=${frames}`, 'setpts=PTS-STARTPTS');
  return f.join(',');
}

/** Sahne sınırları kareye yuvarlanır; toplam kare = round(total·FPS), kayma birikmez. */
export function frameSplit(timings: Timing[], total: number): number[] {
  const edges = [...timings.map((t) => Math.round(t.start * FPS)), Math.round(total * FPS)];
  return timings.map((_, i) => edges[i + 1]! - edges[i]!);
}

export function renderPreview(cfg: Config, s: Pick<State, 'channel' | 'id'>, opts: { preset?: X264Preset; chunkScenes?: number } = {}): RenderResult {
  const v = validateManifest(cfg, s);
  if (!v.ok || !v.plan) fail(`Render yapılmaz; manifest/edit-plan doğrulaması geçmedi:\n- ${v.problems.join('\n- ')}`);
  const plan = v.plan;
  const dir = productionDir(cfg, s.channel, s.id);
  const wr = loadWords(dir);
  if (!wr.words) fail(`words.json geçersiz:\n- ${wr.problems.join('\n- ')}`);
  const t = sceneTimings(plan, wr.words.words);
  if (t.problems.length) fail(`Sahne zamanlaması geçersiz:\n- ${t.problems.join('\n- ')}`);

  const media = requireMediaDir(cfg);
  const prodMedia = mediaProductionDir(media, s.channel, s.id);
  const narration = join(prodMedia, plan.narration);
  if (!fileExists(narration)) fail(`Anlatım dosyası yok: ${plan.narration} (önce cs audio-post)`);

  const frames = frameSplit(t.timings, t.total);
  const totalFrames = frames.reduce((a, b) => a + b, 0);
  if (frames.some((f) => f <= 0)) fail(`Bir sahne bir kareden kısa: ${t.timings.filter((_, i) => frames[i]! <= 0).map((x) => x.id).join(', ')}`);
  const durationOf = (i: number): number => frames[i]! / FPS;

  const rows = v.used.length ? new Map(v.used.map((r) => [r.asset_id, r])) : new Map();
  /** Bir sahnenin giriş argümanları (args'a eklenir). */
  const sceneInput = (args: string[], i: number): void => {
    const sc = plan.scenes[i]!;
    const d = durationOf(i);
    const slack = (d + 0.5).toFixed(3);
    const vis = sc.visual;
    const input = (f: string, what: string, start: number): void => {
      if (IMAGE_EXT.has(extname(f).toLowerCase())) args.push('-loop', '1', '-framerate', String(FPS), '-t', slack, '-i', f);
      else if (vis.freeze) {
        requireLength(f, start + 0.1, what);
        args.push('-ss', String(start), '-t', '0.5', '-i', f);
      } else {
        requireLength(f, start + d, what);
        args.push('-ss', String(start), '-t', slack, '-i', f);
      }
    };
    if (vis.type === 'color') {
      args.push('-f', 'lavfi', '-i', `color=c=0x${vis.color!.slice(1)}:s=${W}x${H}:r=${FPS}:d=${slack}`);
    } else if (vis.type === 'own') {
      input(join(prodMedia, vis.file!), `sahne ${sc.id} (${vis.file})`, vis.in ?? 0);
    } else {
      const row = rows.get(vis.asset_id!);
      if (!row) fail(`sahne ${sc.id}: ${vis.asset_id} doğrulanmış satırlarda yok`);
      input(join(media, toPosix(row.file)), `sahne ${sc.id} (${vis.asset_id})`, vis.in!);
    }
  };

  const n = plan.scenes.length;
  const total = (totalFrames / FPS).toFixed(6);
  const out = join(prodMedia, PREVIEW);
  const tmp = join(prodMedia, 'render/.preview.partial.mp4');
  const work = join(prodMedia, 'render/.chunks');
  mkdirSync(dirname(out), { recursive: true });
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work, { recursive: true });
  // Uzun planlarda filtre grafiği Windows komut satırı sınırını (32 767) aşar; dosyadan okunur (ffmpeg ≥ 7: -/opsiyon dosya).
  const runGraph = (args: string[], chains: string[], name: string): void => {
    const graph = join(work, `${name}.filtergraph.txt`);
    writeFileSync(graph, chains.join(';\n'));
    args.splice(args.indexOf('@GRAPH@'), 1, '-/filter_complex', graph);
    ffmpegOk(args, `render (${name})`);
  };

  // 1) Parçalar: aynı anda en çok CHUNK_SCENES kaynak açılır (150+ eşzamanlı çözücü bellek/komut satırı riski).
  //    Ara dosyalar görsel kayıpsıza yakın (crf 12) ve kare sayısı sabittir.
  const chunks: string[] = [];
  let overlayCount: number | undefined;
  try {
    const per = Math.max(1, opts.chunkScenes ?? CHUNK_SCENES);
    for (let c0 = 0; c0 < n; c0 += per) {
      const ids = Array.from({ length: Math.min(per, n - c0) }, (_, k) => c0 + k);
      const args: string[] = ['-nostats', '-y'];
      const chains: string[] = [];
      ids.forEach((i, k) => {
        sceneInput(args, i);
        const vis = plan.scenes[i]!.visual;
        chains.push(`[${k}:v]${sceneFilter(vis.type === 'color' ? { type: 'color' } : vis, frames[i]!)}[v${k}]`);
      });
      chains.push(`${ids.map((_, k) => `[v${k}]`).join('')}concat=n=${ids.length}:v=1:a=0[v]`);
      const file = join(work, `chunk-${String(chunks.length).padStart(3, '0')}.mkv`);
      args.push('@GRAPH@', '-map', '[v]', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', '-r', String(FPS), file);
      runGraph(args, chains, `chunk-${chunks.length}`);
      chunks.push(file);
    }

    // 2) Birleştirme + overlay + anlatım.
    const args: string[] = ['-nostats', '-y'];
    for (const f of chunks) args.push('-i', f);
    const m = chunks.length;
    args.push('-i', narration);
    const chains: string[] = [];
    let vOut = '[v]';
    let overlayFrames: number | undefined;
    if (plan.overlay) {
      const of = join(prodMedia, plan.overlay.file);
      if (OVERLAY_SEQ_RE.test(plan.overlay.file)) {
        overlayFrames = countSequence(of);
        args.push('-framerate', String(FPS), '-start_number', '0', '-i', of);
      } else {
        if (!fileExists(of)) fail(`overlay dosyası yok: ${plan.overlay.file}`);
        overlayFrames = Math.floor(Number(ffprobe(of).format.duration ?? 0) * FPS + 1e-6);
        if (/\.webm$/i.test(of)) args.push('-c:v', 'libvpx-vp9');
        args.push('-i', of);
      }
      if (overlayFrames < totalFrames) fail(`overlay ${overlayFrames} kare, video ${totalFrames} kare: overlay kısa (altyazı/grafik sonda kaybolur). Overlay'i yeniden render edin.`);
      vOut = '[vo]';
    }
    chains.push(`${chunks.map((_, k) => `[${k}:v]`).join('')}concat=n=${m}:v=1:a=0,setpts=PTS-STARTPTS[v]`);
    if (plan.overlay) chains.push(`[${m + 1}:v]fps=${FPS},setpts=PTS-STARTPTS[ov];[v][ov]overlay=0:0:format=auto:eof_action=pass:shortest=0,format=yuv420p,trim=end_frame=${totalFrames}[vo]`);
    chains.push(`[${m}:a]aresample=48000,apad,atrim=0:${total},asetpts=PTS-STARTPTS[a]`);
    args.push(
      '@GRAPH@',
      '-map', vOut, '-map', '[a]',
      '-c:v', 'libx264', '-preset', opts.preset ?? 'medium', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', String(FPS),
      '-b:v', '8M', '-maxrate', '12M', '-bufsize', '16M', '-g', String(FPS / 2), '-bf', '2',
      '-c:a', 'aac', '-profile:a', 'aac_low', '-b:a', '384k', '-ar', '48000', '-ac', '2',
      '-movflags', '+faststart', '-f', 'mp4', tmp,
    );
    runGraph(args, chains, 'final');
    renameSync(tmp, out);
    overlayCount = overlayFrames;
  } finally {
    rmSync(tmp, { force: true });
    rmSync(work, { recursive: true, force: true });
  }
  const result: RenderResult = {
    output: PREVIEW,
    sha256: sha256FileSync(out),
    frames: totalFrames,
    duration: totalFrames / FPS,
    scenes: t.timings.map((x, i) => ({ ...x, frames: frames[i]!, type: plan.scenes[i]!.visual.type })),
    ...(plan.overlay ? { overlay: { file: plan.overlay.file, frames: overlayCount! } } : {}),
    rendered_at: nowIso(),
  };
  writeJson(join(prodMedia, 'render/preview.json'), result);
  return result;
}

/** PNG dizisi desenindeki (…%05d.png) 0'dan başlayan kesintisiz kare sayısı. */
export function countSequence(pattern: string): number {
  const m = /%0([1-9])d\.png$/.exec(pattern);
  if (!m) fail(`overlay deseni geçersiz: ${pattern}`);
  const dir = dirname(pattern);
  const prefix = basename(pattern).slice(0, -m[0].length);
  if (!existsSync(dir)) fail(`overlay klasörü yok: ${dir}`);
  const re = new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\d{${m[1]}})\\.png$`);
  const nums = new Set(readdirSync(dir).map((f) => re.exec(f)?.[1]).filter((x): x is string => !!x).map(Number));
  let k = 0;
  while (nums.has(k)) k++;
  return k;
}

function requireLength(file: string, needed: number, what: string): void {
  const d = Number(ffprobe(file).format.duration ?? NaN);
  if (!(d + 1e-3 >= needed)) fail(`${what}: kaynak ${Number.isFinite(d) ? d.toFixed(3) : '?'} sn, gereken ${needed.toFixed(3)} sn — sahne kaynağın sonuna taşıyor`);
}

/** G4 geçerli olmalı ve onaylanan önizlemenin hash'i korunmalı. final.mp4 = önizleme (yeniden kodlama yok). */
export function exportFinal(cfg: Config, s: State): { output: string; sha256: string } {
  if (s.stage < 21) fail(`export-final yalnız aşama 21'de (FINAL EXPORT) ve sonrasında çalışır; şu an aşama ${s.stage}.`);
  const g = gateValid(cfg, s, 'G4');
  if (!g.ok) fail(`G4 geçerli değil:\n- ${g.problems.join('\n- ')}`);
  const approved = s.gates.G4!.files[`media:${PREVIEW}`];
  if (!approved) fail(`G4 kaydında media:${PREVIEW} yok.`);
  const prodMedia = mediaProductionDir(requireMediaDir(cfg), s.channel, s.id);
  const src = join(prodMedia, PREVIEW);
  const dst = join(prodMedia, FINAL);
  copyFileSync(src, dst);
  const h = sha256FileSync(dst);
  if (h !== approved) {
    rmSync(dst, { force: true });
    fail('final.mp4 hash\'i G4\'te onaylanan önizlemeyle eşleşmiyor; dosya silindi.');
  }
  return { output: FINAL, sha256: h };
}
