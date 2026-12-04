// Anime Explained PoC 01 · V2 — anlatım sözcük zamanları → Remotion inputProps (work/props-v2.json).
// Kaynak: ElevenLabs with-timestamps karakter hizası (narration-v2.alignment.json). TTS metni alias'lı olabilir;
// alias'lar sözcük sayısını koruduğu için TTS sözcüğü i ↔ kanonik ekran sözcüğü i (altyazı kanonik yazımla).
//   node make_props_v2.mjs          → gerçek anlatım
//   node make_props_v2.mjs --dev    → anlatım yokken tahmini zamanlar (yalnız görsel geliştirme; props-v2-dev.json)
import fs from 'node:fs';

const W = 'D:/creator-studio/inbox/anime-explained-poc-01/work';
const dev = process.argv.includes('--dev');
// Onaylı 60 sn kaydı, ses perdesini koruyarak PoC süresine yaklaştır.
// render-v2.mjs aynı çarpanı sese uygular; kare vuruşları kayıttan gelir.
const narrationTempo = 1.55;
const src = fs.readFileSync(new URL('./voice-v2.ts', import.meta.url), 'utf8');
const lines = [...src.matchAll(/^\s+(['"])(.+)\1,$/gm)].map((m) => m[2].replace(/\\'/g, "'"));
const start = lines.findIndex((l) => l.startsWith('Ichigo Kurosaki revealed'));
const DISPLAY = lines.slice(start, start + 8).join(' ');
const disp = DISPLAY.split(' ');
if (disp.length !== 108) throw new Error(`ekran metni 108 sözcük olmalı: ${disp.length}`);

if (dev) {
  let t = 0;
  const words = disp.map((w) => {
    const d = 0.12 + w.length * 0.034;
    const o = { w, start: +t.toFixed(3), end: +(t + d).toFixed(3) };
    t += d + (/[.]$/.test(w) ? 0.38 : /,$/.test(w) ? 0.14 : 0.03);
    return o;
  });
  fs.writeFileSync(`${W}/props-v2-dev.json`, JSON.stringify({ words, audioSeconds: t, previewLabel: 'DEV TIMING · NO NARRATION' }, null, 1));
  console.log(`dev props: ${words.length} sözcük, ~${t.toFixed(1)} s anlatım`);
  process.exit(0);
}

const al = JSON.parse(fs.readFileSync(`${W}/audio-v2/narration-v2.alignment.json`, 'utf8'));
if (al.display !== DISPLAY) throw new Error('hizalama dosyasındaki ekran metni voice-v2.ts ile aynı değil');
const a = al.alignment;
const chars = a.characters, s0 = a.character_start_times_seconds, s1 = a.character_end_times_seconds;
if (chars.join('') !== al.tts_text) throw new Error('hizalama karakterleri TTS metniyle birebir değil');
const tts = [];
let cur = null;
chars.forEach((c, i) => {
  if (/\s/.test(c)) {
    if (cur) tts.push(cur);
    cur = null;
    return;
  }
  if (!cur) cur = { w: '', start: s0[i], end: s1[i] };
  cur.w += c;
  cur.end = s1[i];
});
if (cur) tts.push(cur);
if (tts.length !== disp.length) throw new Error(`sözcük sayısı uyuşmuyor: TTS ${tts.length} / ekran ${disp.length}`);
const toRenderTime = (s) => +(s / narrationTempo).toFixed(3);
const words = disp.map((w, i) => ({ w, start: toRenderTime(tts[i].start), end: toRenderTime(tts[i].end) }));
const audioSeconds = toRenderTime(s1[s1.length - 1]);
fs.writeFileSync(`${W}/props-v2.json`, JSON.stringify({ words, audioSeconds, narrationTempo }, null, 1));
console.log(`props: ${words.length} sözcük, anlatım ${audioSeconds.toFixed(2)} s`);
