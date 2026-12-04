// words (senaryo yazımı + faster-whisper zamanları) → Remotion inputProps. Yazım senaryodan gelir, zaman whisper'dan.
import fs from 'node:fs';
const W = 'D:/creator-studio/inbox/anime-explained-poc-01/work';
const NARRATION = "Why did Ichigo's sword get so much smaller when he revealed his Bankai? Tensa Zangetsu condenses its power into a compact form built for speed. Byakuya refused to believe it was a Bankai. Then Ichigo closed the distance in an instant.";
const wh = JSON.parse(fs.readFileSync(`${W}/audio/whisper.json`, 'utf8').replace(/^\uFEFF/, ''));
const toks = NARRATION.split(' ');
if (toks.length !== wh.words.length) throw new Error(`kelime sayısı uyuşmuyor: ${toks.length} vs ${wh.words.length}`);
const norm = (s) => s.toLowerCase().replace(/[^a-z']/g, '');
const words = toks.map((w, i) => {
  if (norm(w) !== norm(wh.words[i].w)) console.warn(`yazım farkı #${i}: ${w} ~ ${wh.words[i].w}`);
  return { w, start: wh.words[i].start, end: wh.words[i].end };
});
fs.writeFileSync(`${W}/props.json`, JSON.stringify({ words, audioSeconds: wh.duration }, null, 1));
console.log(`props: ${words.length} kelime, ses ${wh.duration}s`);
