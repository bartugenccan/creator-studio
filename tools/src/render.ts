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
import { ANCHORS, type MusicTiming, OUTPUT_PROFILES, OVERLAY_SEQ_RE, type Timeline, type Timing, type Visual, loadWords, musicTimings, outputProfile, outputProfileName, round3, sceneTimings, timeline } from './editplan.ts';
import { validateManifest } from './manifest.ts';
import { ffmpegOk, ffprobe } from './media.ts';
import { requireCutsInSilence } from './pauses.ts';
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
 * Alt-piksel kadraj: kaynağın (W/z × H/z) bölgesi `anchor` yönünde seçilir ve çıkış karesine bükülür
 * (perspective, kübik ara değer). zoompan'ın tam piksel adımları yavaş itmede titreme yapıyordu
 * (pilot G4 rev. 2, ölçüm: kare farkı sapması 1.59 → 0.04).
 */
function perspectiveZoom(z: string, ax: number, ay: number, evalMode: 'init' | 'frame'): string {
  const w = `W/${z}`;
  const h = `H/${z}`;
  const x = `(W-${w})*${ax}`;
  const y = `(H-${h})*${ay}`;
  return `perspective=x0='${x}':y0='${y}':x1='${x}+${w}':y1='${y}':x2='${x}':y2='${y}+${h}':x3='${x}+${w}':y3='${y}+${h}':interpolation=cubic:sense=source:eval=${evalMode}`;
}

/**
 * Bir sahnenin video filtre zinciri (giriş etiketi ve çıkış etiketi hariç). Sıra: tuvale sığdır →
 * yakınlaştır → fps → (tek kare ise sahne boyunca çoğalt) → push → bulanıklık → biçim → letterbox → süreye sabitle.
 * freeze ve durağan görsel (`still`): girişte tek kare okunur, tpad ile sahne boyunca uzatılır.
 * Durağan görsel ve push, 2× tuvalde alt-piksel bükülür, sonra 1920×1080'e küçültülür (titreme yok;
 * aynı görselde sabit zoom ile push aynı kadraj formülünü kullanır, sahne sınırında sıçrama olmaz).
 * `tag`: blur geçişindeki iç etiketlerin öneki (filtre grafiğinde tekil olmalı).
 */
export function sceneFilter(vis: Visual, frames: number, opts: { still?: boolean; tag?: string; vertical?: boolean } = {}): string {
  const base = landscapeSceneFilter(vis, frames, opts);
  return opts.vertical ? `${base},${verticalWrap(opts.tag ?? 'bx')}` : base;
}

/** Dikey sarmalayıcıdaki bulanık dolgu ayarı: arka plan ~%45 koyulaşır, ön plan karesi dokunulmaz. */
export const VERTICAL_FILL = { sigma: 40, brightness: -0.12, saturation: 0.8 } as const;

/**
 * 1920×1080 içerik karesini 1080×1920'ye sarar (açık karar 25): ön plan 1080 genişliğe **küçültülür** (zoom/kırpma yok),
 * arka plan aynı karenin dolduracak kadar büyütülmüş, bulanık ve koyulaştırılmış kopyasıdır. Ön plan dikeyde ortalanır.
 */
export function verticalWrap(tag: string): string {
  const { width: vw, height: vh } = OUTPUT_PROFILES['vertical-1080x1920'];
  const t = `${tag}w`;
  return [
    `split[${t}a][${t}b]`,
    `[${t}b]scale=${vw}:${vh}:force_original_aspect_ratio=increase,crop=${vw}:${vh},gblur=sigma=${VERTICAL_FILL.sigma},eq=brightness=${VERTICAL_FILL.brightness}:saturation=${VERTICAL_FILL.saturation}[${t}g]`,
    `[${t}a]scale=${vw}:-2:flags=lanczos[${t}f]`,
    `[${t}g][${t}f]overlay=(W-w)/2:(H-h)/2,setsar=1,format=yuv420p`,
  ].join(';');
}

function landscapeSceneFilter(vis: Visual, frames: number, opts: { still?: boolean; tag?: string }): string {
  const still = !!opts.still;
  const hold = !!vis.freeze || still;
  const big = still || !!vis.push;
  const cw = big ? W * 2 : W;
  const ch = big ? H * 2 : H;
  // hold: yalnız `in` anındaki tek kare alınır (sonraki kareler hiç kullanılmaz), tpad sahne boyunca tutar.
  const f: string[] = [...(hold ? ['trim=end_frame=1'] : []), `scale=${cw}:${ch}:force_original_aspect_ratio=decrease`, `pad=${cw}:${ch}:(ow-iw)/2:(oh-ih)/2:color=black`, 'setsar=1'];
  const [ax, ay] = ANCHORS[vis.anchor ?? 'center'];
  const zoomed = vis.zoom !== undefined && vis.zoom > 1;
  if (!big && zoomed) f.push(`crop=${W}/${vis.zoom}:${H}/${vis.zoom}:(iw-ow)*${ax}:(ih-oh)*${ay}`, `scale=${W}:${H}`, 'setsar=1');
  if (big && !vis.push) f.push(...(zoomed ? [perspectiveZoom(String(vis.zoom), ax, ay, 'init')] : []), `scale=${W}:${H}`, 'setsar=1');
  f.push(`fps=${FPS}`);
  // Tek kare, push ve blur geçişinden önce sahne boyunca çoğaltılır (hareket ve geçiş kare kare uygulanır).
  if (hold) f.push(`tpad=stop_mode=clone:stop_duration=${(frames / FPS + 1).toFixed(3)}`, `trim=end_frame=${frames}`);
  if (vis.push) {
    const [z0, z1] = vis.push;
    const n = Math.max(1, frames - 1);
    f.push(perspectiveZoom(`(${z0}+(${round3(z1 - z0)})*min(on/${n}\\,1))`, ax, ay, 'frame'), `scale=${W}:${H}`, 'setsar=1');
  }
  if (vis.blur) {
    const nIn = vis.blur_in_ms ? Math.max(1, Math.round((vis.blur_in_ms / 1000) * FPS)) : 0;
    const nOut = vis.blur_out_ms ? Math.max(1, Math.round((vis.blur_out_ms / 1000) * FPS)) : 0;
    if (!nIn && !nOut) f.push(`gblur=sigma=${vis.blur}`);
    else {
      if (nIn + nOut > frames) fail(`blur geçişleri (${nIn}+${nOut} kare) sahneden (${frames} kare) uzun`);
      // Net ve bulanık kopya: bulanık kopyanın alfası kare sayısıyla açılır/kapanır, netin üstüne biner.
      const t = opts.tag ?? 'bx';
      const fades = [...(nIn ? [`fade=t=in:s=0:n=${nIn}:alpha=1`] : []), ...(nOut ? [`fade=t=out:s=${frames - nOut}:n=${nOut}:alpha=1`] : [])];
      f.push(`setpts=PTS-STARTPTS,split[${t}n][${t}b];[${t}b]gblur=sigma=${vis.blur},format=yuva420p,${fades.join(',')}[${t}f];[${t}n][${t}f]overlay=format=auto:shortest=1`);
    }
  }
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
  const mu = musicTimings(plan, wr.words.words, t.total);
  if (mu.problems.length) fail(`Müzik ipuçları geçersiz:\n- ${mu.problems.join('\n- ')}`);
  const vertical = outputProfileName(plan) === 'vertical-1080x1920';
  const maxSec = outputProfile(plan).max_seconds;
  if (maxSec !== null && t.total > maxSec) fail(`${outputProfileName(plan)} en çok ${maxSec} sn; plan ${t.total.toFixed(2)} sn (açık karar 23/25: dış içerikli Short ≤60 sn)`);

  const media = requireMediaDir(cfg);
  const prodMedia = mediaProductionDir(media, s.channel, s.id);
  const narration = join(prodMedia, plan.narration);
  if (!fileExists(narration)) fail(`Anlatım dosyası yok: ${plan.narration} (önce cs audio-post)`);
  requireCutsInSilence(cfg, s, plan, wr.words.words);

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
        const src = vis.type === 'own' ? vis.file : vis.type === 'color' ? undefined : rows.get(vis.asset_id!)?.file;
        const still = !!src && IMAGE_EXT.has(extname(src).toLowerCase());
        chains.push(`[${k}:v]${sceneFilter(vis.type === 'color' ? { type: 'color' } : vis, frames[i]!, { still, tag: `b${k}`, vertical })}[v${k}]`);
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
        if (overlayFrames < totalFrames) fail(`overlay ${overlayFrames} kare, video ${totalFrames} kare: overlay kısa (altyazı/grafik sonda kaybolur). Overlay'i yeniden render edin.`);
        // Remotion tam opak kareleri rgb24, diğerlerini rgba PNG yazar. Biçim değişince ffmpeg ana grafiği
        // yeniden kurar ve çok girişli ses karışımıyla kilitlenir (pilot, 2026-11-26; -reinit_filter 0 ise çöker).
        // Bu yüzden dizi önce tek biçimli (bgra) kayıpsız ara videoya çevrilir.
        const ovf = join(work, 'overlay.mkv');
        ffmpegOk(['-nostats', '-y', '-framerate', String(FPS), '-start_number', '0', '-i', of, '-frames:v', String(totalFrames),
          '-vf', 'format=bgra', '-c:v', 'ffv1', '-level', '3', '-slices', '16', ovf], 'render (overlay ara dosyası)');
        args.push('-i', ovf);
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
    // Müzik/SFX ipuçları: overlay girişinden sonra; anlatımla birlikte normalize=0 karışır (anlatım seviyesi değişmez).
    let next = m + 1 + (plan.overlay ? 1 : 0);
    const mixIn: string[] = [];
    const ducks = mu.cues.filter((c) => c.duck_db !== undefined).length;
    let sc = 0;
    for (const c of mu.cues) {
      const f = join(prodMedia, c.file);
      if (!fileExists(f)) fail(`müzik dosyası yok: ${c.file}`);
      requireLength(f, c.in + c.duration, `müzik ${c.id} (${c.file})`);
      args.push('-ss', String(c.in), '-t', c.duration.toFixed(3), '-i', f);
      const label = `m${mixIn.length}`;
      if (c.duck_db === undefined) chains.push(musicChain(c, next, label));
      else chains.push(musicChain(c, next, `${label}r`), `[${label}r][sc${sc++}]${duckFilter(c.duck_db)}[${label}]`);
      mixIn.push(`[${label}]`);
      next++;
    }
    const tl = timeline(plan, wr.words.words).tl;
    if (mixIn.length) {
      // Ducking: anlatım bölünür; bir kopya karışıma, diğerleri yan zincir olarak kısılan ipuçlarına gider.
      if (ducks) {
        chains.push(narrationChain(m, tl, total, 'anr', true));
        chains.push(`[anr]asplit=${ducks + 1}[an]${Array.from({ length: ducks }, (_, i) => `[sc${i}]`).join('')}`);
      } else chains.push(narrationChain(m, tl, total, 'an', true));
      chains.push(`[an]${mixIn.join('')}amix=inputs=${mixIn.length + 1}:normalize=0:duration=first:dropout_transition=0[a]`);
    } else chains.push(narrationChain(m, tl, total, 'a', false));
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

/**
 * Anlatım zinciri: es noktalarında (words.json zamanı) parçalara bölünür, her parçanın sonuna es kadar sessizlik
 * eklenir, parçalar birleştirilir ve intro kadar geciktirilir; sonra video süresine sabitlenir.
 * Es ve intro yoksa zincir eskisiyle aynıdır.
 */
export function narrationChain(input: number, tl: Timeline, total: string, label: string, stereo: boolean): string {
  const head = `[${input}:a]aresample=48000${stereo ? ',aformat=channel_layouts=stereo' : ''}`;
  const tail = `apad,atrim=0:${total},asetpts=PTS-STARTPTS[${label}]`;
  const delay = tl.intro > 0 ? `adelay=${Math.round(tl.intro * 1000)}:all=1,` : '';
  if (!tl.cuts.length) return `${head},${delay}${tail}`;
  const n = tl.cuts.length + 1;
  const parts: string[] = [`${head},asplit=${n}${Array.from({ length: n }, (_, i) => `[np${i}]`).join('')}`];
  tl.cuts.forEach((c, i) => {
    const from = i === 0 ? '0' : String(tl.cuts[i - 1]!.at);
    parts.push(`[np${i}]atrim=start=${from}:end=${c.at},asetpts=PTS-STARTPTS,apad=pad_dur=${c.seconds}[ns${i}]`);
  });
  parts.push(`[np${n - 1}]atrim=start=${tl.cuts.at(-1)!.at},asetpts=PTS-STARTPTS[ns${n - 1}]`);
  parts.push(`${Array.from({ length: n }, (_, i) => `[ns${i}]`).join('')}concat=n=${n}:v=0:a=1,${delay}${tail}`);
  return parts.join(';');
}

/** Bir müzik ipucunun ses zinciri: stereo 48 kHz → süreye kırp → fade → kazanç → video zamanına kaydır. */
export function musicChain(c: MusicTiming, input: number, label: string): string {
  const f = [`[${input}:a]aresample=48000`, 'aformat=channel_layouts=stereo', `atrim=0:${c.duration}`, 'asetpts=PTS-STARTPTS'];
  if (c.fade_in > 0) f.push(`afade=t=in:st=0:d=${c.fade_in}`);
  if (c.fade_out > 0) f.push(`afade=t=out:st=${round3(c.duration - c.fade_out)}:d=${c.fade_out}`);
  if (c.ramps?.length) f.push(`volume='pow(10\\,(${gainExpr(c.gain_db, c.ramps)})/20)':eval=frame`);
  else if (c.gain_db !== 0) f.push(`volume=${c.gain_db}dB`);
  f.push(`adelay=${Math.round(c.start * 1000)}:all=1`);
  return `${f.join(',')}[${label}]`;
}

/**
 * Otomatik ducking ayarı (iyileştirme turu madde 4, 2026-11-27). Anlatım audio-post'ta −14 LUFS'a çekildiği için yan zincir
 * seviyesi sabittir; kısma miktarı müziğin kendi seviyesinden bağımsız olarak eşikten gelir:
 * kısma ≈ (L_sc − eşik_dB)·(1 − 1/ratio)  →  eşik_dB = L_sc − duck_db·ratio/(ratio − 1).
 * L_sc = −13.6 dBFS ölçümle bulundu [çalıştırıldı, 2026-11-27]: konuşma benzeri sentetik fikstürde (pembe gürültü, 5 Hz hece
 * zarfı, −14 LUFS) ve pilot anlatımının 60 sn'lik kesitinde (100 ms pencere medyanı) duck_db 12/18/24 için ölçülen kısma
 * sırasıyla 12.9/18.9/24.9 dB (sentetik) ve 14.4/20.4/26.4 dB (gerçek ses). Konuşma bitince müzik ~0.5 sn'de geri gelir
 * (release; sessiz pencerelerde kısma 0.0–0.2 dB). Hata yönü fazla kısmadır, eksik değil.
 */
export const DUCK = { sc_level_db: -13.6, ratio: 20, attack_ms: 10, release_ms: 500, knee: 1 } as const;

/** duck_db kısma için sidechaincompress filtresi: [müzik][anlatım] → [kısılmış müzik]. */
export function duckFilter(duckDb: number): string {
  const thrDb = DUCK.sc_level_db - (duckDb * DUCK.ratio) / (DUCK.ratio - 1);
  const thr = Math.max(10 ** (thrDb / 20), 0.000977);
  return `sidechaincompress=threshold=${thr.toPrecision(4)}:ratio=${DUCK.ratio}:attack=${DUCK.attack_ms}:release=${DUCK.release_ms}:knee=${DUCK.knee}:detection=rms:link=average`;
}

/**
 * Parça parça doğrusal kazanç (dB) ifadesi; t ipucu başından saniye. Adımlar sıralı ve örtüşmesizdir
 * (musicTimings denetler): her adım öncekinin bittiği kazançtan kendi hedefine gider.
 */
export function gainExpr(g0: number, ramps: { at: number; dur: number; gain_db: number }[]): string {
  let expr = String(g0);
  let prev = g0;
  for (const r of ramps) {
    const end = round3(r.at + r.dur);
    expr = `if(lt(t\\,${r.at})\\,${expr}\\,if(lt(t\\,${end})\\,${prev}+(${round3(r.gain_db - prev)})*(t-${r.at})/${r.dur}\\,${r.gain_db}))`;
    prev = r.gain_db;
  }
  return expr;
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
