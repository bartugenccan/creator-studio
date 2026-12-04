// Anime Explained PoC 01 — render sürücüsü (stageCcPublic kalıbı: geçici public = fonts + PoC medyası; repoya medya girmez).
// Kullanım (repo kökünden):
//   node experiments/anime-explained-poc-01/render.mjs stills            → work/qc/still-{0,4,7,12,14}s.png
//   node experiments/anime-explained-poc-01/render.mjs video [ad.mp4]    → work/out/<ad>.mp4 + render-log.txt
// Süreçler sırayla çalışır (paralel başlatma yok).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const REPO = path.resolve(import.meta.dirname, '..', '..');
const RDIR = path.join(REPO, 'remotion');
const WORK = 'D:/creator-studio/inbox/anime-explained-poc-01/work';
const SRC = 'D:/creator-studio/inbox/anime-explained-poc-01';
const ENTRY = 'src/experiments/anime-explained-poc-01/index.ts';
const [mode = 'stills', name = 'anime-explained-poc-01.mp4'] = process.argv.slice(2);

const pub = fs.mkdtempSync(path.join(os.tmpdir(), 'aepoc-public-'));
const log = [];
const say = (s) => { console.log(s); log.push(s); };
try {
  fs.cpSync(path.join(RDIR, 'public', 'fonts', 'pressstart2p'), path.join(pub, 'fonts', 'pressstart2p'), { recursive: true });
  fs.mkdirSync(path.join(pub, 'aepoc', 'idle'), { recursive: true });
  for (const f of fs.readdirSync(`${WORK}/sprites/idle`)) fs.cpSync(`${WORK}/sprites/idle/${f}`, path.join(pub, 'aepoc', 'idle', f));
  fs.cpSync(`${WORK}/sprites/shikai-blade.png`, path.join(pub, 'aepoc', 'shikai-blade.png'));
  fs.cpSync(`${SRC}/assets/sokyoku-background.png`, path.join(pub, 'aepoc', 'sokyoku-background.png'));
  fs.cpSync(`${WORK}/audio/narration.wav`, path.join(pub, 'aepoc', 'narration.wav'));
  const props = `${WORK}/props.json`;
  const run = (args) => {
    const t0 = Date.now();
    say(`$ npx remotion ${args.join(' ')}`);
    const r = spawnSync('npx', ['remotion', ...args, `--public-dir=${pub}`, `--props=${props}`, '--log=warn'], { cwd: RDIR, shell: true, encoding: 'utf8', timeout: 900000 });
    say(`  exit ${r.status} · ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    if (r.stderr?.trim()) say(r.stderr.trim().split('\n').slice(-15).join('\n'));
    if (r.status !== 0) throw new Error('remotion başarısız');
  };
  if (mode === 'stills') {
    fs.mkdirSync(`${WORK}/qc`, { recursive: true });
    for (const s of (process.argv[3] ?? '0,4,7,12,14').split(',').map(Number)) {
      run(['still', ENTRY, 'AEPoc01', `${WORK}/qc/still-${s}s.png`, `--frame=${Math.round(s * 30)}`]);
    }
  } else {
    fs.mkdirSync(`${WORK}/out`, { recursive: true });
    run(['render', ENTRY, 'AEPoc01', `${WORK}/out/${name}`, '--codec=h264', '--crf=16', '--pixel-format=yuv420p', '--audio-codec=aac', '--concurrency=4']);
  }
} finally {
  fs.rmSync(pub, { recursive: true, force: true });
  fs.appendFileSync(`${WORK}/out/render-log.txt`, `\n## ${new Date().toISOString()} ${mode} ${name}\n${log.join('\n')}\n`);
}
