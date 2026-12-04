// Anime Explained PoC 01 · V2 — render sürücüsü (V1 render.mjs'e dokunmaz; aynı stageCcPublic kalıbı:
// geçici public = fonts + PoC medyası; repoya medya girmez).
//   node render-v2.mjs stills [s1,s2,…] [--dev]   → work/qc-v2/still-Ns.png
//   node render-v2.mjs video [ad.mp4] [--dev]     → work/out/<ad> + out/render-log.txt
//   node render-v2.mjs video --v3                 → approved V2 visuals, V3 narration and timings
// --dev: anlatım yokken tahmini zamanlar + sessiz yer tutucu ses (yalnız görsel geliştirme).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const REPO = path.resolve(import.meta.dirname, '..', '..');
const RDIR = path.join(REPO, 'remotion');
const WORK = 'D:/creator-studio/inbox/anime-explained-poc-01/work';
const SRC = 'D:/creator-studio/inbox/anime-explained-poc-01';
const v3 = process.argv.includes('--v3');
const ENTRY = `src/experiments/anime-explained-poc-01/${v3 ? 'indexV3.tsx' : 'index.ts'}`;
const composition = v3 ? 'AEPoc01V3' : 'AEPoc01V2';
const args = process.argv.slice(2).filter((a) => a !== '--dev' && a !== '--v3');
const dev = process.argv.includes('--dev');
if (dev && v3) throw new Error('V3 requires the approved narration.');
const [mode = 'stills', arg] = args;
const version = v3 ? 'v3' : 'v2';
const props = `${WORK}/props-${version}${dev ? '-dev' : ''}.json`;

const tempRoot = fs.realpathSync(os.tmpdir());
const pub = fs.mkdtempSync(path.join(tempRoot, 'aepoc2-public-'));
const log = [];
const say = (s) => {
  console.log(s);
  log.push(s);
};
const ff = (a) => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr}`);
};
try {
  const S = `${WORK}/sprites-v2`;
  const A = path.join(pub, 'aepoc2');
  fs.cpSync(path.join(RDIR, 'public', 'fonts', 'pressstart2p'), path.join(pub, 'fonts', 'pressstart2p'), { recursive: true });
  for (const d of ['idle', 'release', 'closeup']) fs.cpSync(`${S}/${d}`, path.join(A, d), { recursive: true });
  fs.cpSync(`${S}/ichigo-shikai.png`, path.join(A, 'ichigo-shikai.png'));
  fs.cpSync(`${SRC}/assets/sokyoku-background.png`, path.join(A, 'sokyoku-background.png'));
  // orijinal klip (yalnız iç PoC): 48 kHz stereo wav
  ff(['-i', `${SRC}/ichigo-bankai.mp3`, '-ar', '48000', '-ac', '2', path.join(A, 'ichigo-bankai.wav')]);
  const p = JSON.parse(fs.readFileSync(props, 'utf8'));
  if (dev) ff(['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', String(Math.ceil(p.audioSeconds + 1)), path.join(A, 'narration.wav')]);
  else if (v3) ff(['-i', `${WORK}/audio-v3/narration-v3.mp3`, '-ar', '48000', '-ac', '2', path.join(A, 'narration.wav')]);
  else ff(['-i', `${WORK}/audio-v2/narration-v2.mp3`, '-af', `atempo=${p.narrationTempo ?? 1}`, '-ar', '48000', '-ac', '2', path.join(A, 'narration.wav')]);
  const run = (a) => {
    const t0 = Date.now();
    say(`$ npx remotion ${a.join(' ')}`);
    const r = spawnSync('npx', ['remotion', ...a, `--public-dir=${pub}`, `--props=${props}`, '--log=warn'], { cwd: RDIR, shell: true, encoding: 'utf8', timeout: 1800000 });
    say(`  exit ${r.status} · ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    if (r.stderr?.trim()) say(r.stderr.trim().split('\n').slice(-15).join('\n'));
    if (r.status !== 0) throw new Error('remotion başarısız');
  };
  if (mode === 'stills') {
    fs.mkdirSync(`${WORK}/qc-${version}`, { recursive: true });
    for (const s of (arg ?? '1,10,12,14,16,20,26,32,36,39,42').split(',').map(Number)) {
      run(['still', ENTRY, composition, `${WORK}/qc-${version}/still-${s}s${dev ? '-dev' : ''}.png`, `--frame=${Math.round(s * 30)}`]);
    }
  } else {
    fs.mkdirSync(`${WORK}/out`, { recursive: true });
    const name = arg ?? `anime-explained-poc-01-${version}-${dev ? 'dev' : 'raw'}.mp4`;
    run(['render', ENTRY, composition, `${WORK}/out/${name}`, '--codec=h264', '--crf=16', '--pixel-format=yuv420p', '--color-space=bt709', '--audio-codec=aac', '--concurrency=4']);
  }
} finally {
  if (path.dirname(fs.realpathSync(pub)) === tempRoot) fs.rmSync(pub, { recursive: true, force: true });
  fs.mkdirSync(`${WORK}/out`, { recursive: true });
  fs.appendFileSync(`${WORK}/out/${v3 ? 'render-log-v3.txt' : 'render-log.txt'}`, `\n## ${new Date().toISOString()} ${version.toUpperCase()} ${mode} ${arg ?? ''}${dev ? ' --dev' : ''}\n${log.join('\n')}\n`);
}
