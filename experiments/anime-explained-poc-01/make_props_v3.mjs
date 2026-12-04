// V3 uses the native timing of the continuous, approved take.
// Insert scene holds at two quiet sentence boundaries without discarding narration samples.
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';

const work = 'D:/creator-studio/inbox/anime-explained-poc-01/work';
const source = `${work}/audio-v3/narration-v3.mp3`;
const fps = 30;
const receipt = JSON.parse(fs.readFileSync(`${work}/audio-v3/narration-v3.alignment.json`, 'utf8'));
const sourceHash = createHash('sha256').update(fs.readFileSync(source)).digest('hex');
if (sourceHash !== receipt.mp3Sha256) throw new Error('V3 narration does not match its synthesis receipt.');

const a = receipt.alignment;
const displayWords = receipt.display.split(' ');
const tokens = Array.from(receipt.tts_text.matchAll(/\S+/g));
if (a.characters.join('') !== receipt.tts_text || tokens.length !== displayWords.length) {
  throw new Error('V3 alignment does not map to canonical display words.');
}
const sourceWords = tokens.map((token, i) => {
  const start = a.character_start_times_seconds[token.index];
  const end = a.character_end_times_seconds[token.index + token[0].length - 1];
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end < start) {
    throw new Error(`Invalid V3 alignment at word ${i}.`);
  }
  return { w: displayWords[i], start, end };
});
const cue = (index, expected) => {
  if (sourceWords[index]?.w !== expected) throw new Error(`V3 cue ${index} must match "${expected}".`);
  return index;
};
const releaseAfter = cue(24, 'time.');
const throat = cue(89, 'throat.');
const cues = {
  ichigo: cue(5, 'Ichigo'), byakuya: cue(8, 'Byakuya'), sokyoku: cue(11, 'Sōkyoku'),
  opposite: releaseAfter, enormous: cue(32, 'massive'), slim: cue(37, 'slender,'),
  sword: cue(39, 'blade.'), long: cue(42, 'clothing'), coat: cue(43, 'changed.'),
  concentrating: cue(52, 'concentrating'), compact: cue(58, 'compact'), speed: cue(63, 'speed.'),
  mobility: cue(63, 'speed.'), byakuya2: cue(64, 'Byakuya'),
  react: cue(79, 'instant,'), ichigo2: cue(80, 'Ichigo'), throat, faster: cue(100, 'size.'),
};
if (sourceWords.length !== 101) throw new Error('Unexpected V3 caption word count.');

const probe = ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', source];
const audioSeconds = Number(execFileSync('ffprobe', probe, { encoding: 'utf8' }).trim());
if (!Number.isFinite(audioSeconds) || audioSeconds < sourceWords.at(-1).end) throw new Error('Invalid V3 narration duration.');

const scan = ['-hide_banner', '-nostats', '-i', source, '-af', 'silencedetect=n=-44dB:d=0.06', '-f', 'null', '-'];
const silenceResult = spawnSync('ffmpeg', scan, { encoding: 'utf8' });
if (silenceResult.status !== 0) throw new Error('V3 narration silence could not be measured.');
const silence = Array.from(silenceResult.stderr.matchAll(/silence_start: ([\d.]+)[\s\S]*?silence_end: ([\d.]+)/g))
  .map(([, start, end]) => [Number(start), Number(end)]);
const splitFrame = (after) => {
  const { end } = sourceWords[after];
  const { start } = sourceWords[after + 1];
  const frame = Math.round(((end + start) / 2) * fps);
  const seconds = frame / fps;
  if (seconds <= end || seconds >= start || !silence.some(([a, b]) => seconds > a && seconds < b)) {
    throw new Error(`V3 cut after "${sourceWords[after].w}" falls outside a verified quiet gap.`);
  }
  return frame;
};
const firstCut = splitFrame(releaseAfter);
const lastCut = splitFrame(throat);
const lead = 15;
const release = 39;
const clip = 60;
const reveal = 33;
const hold = 60;
const tail = 48;
const bankaiBreak = release + clip + reveal;
const segment = (first, last, offset) => ({ src0: first / fps, src1: last / fps, t0: (first + offset) / fps });
const end = Math.ceil(audioSeconds * fps);
const narrationEdit = {
  cues,
  segs: [
    segment(0, firstCut, lead),
    segment(firstCut, lastCut, lead + bankaiBreak),
    segment(lastCut, end, lead + bankaiBreak + hold),
  ],
  releaseStart: (firstCut + lead) / fps,
  clipStart: (firstCut + lead + release) / fps,
  closeUpEnd: (lastCut + lead + bankaiBreak + hold) / fps,
  total: (end + lead + bankaiBreak + hold + tail) / fps,
};
const words = sourceWords.map(({ w, start, end }, i) => {
  const offset = (lead + (i > releaseAfter ? bankaiBreak : 0) + (i > throat ? hold : 0)) / fps;
  return { w, start: start + offset, end: end + offset };
});
fs.writeFileSync(`${work}/props-v3.json`, JSON.stringify({ words, audioSeconds, narrationEdit }, null, 2) + '\n');
console.log(JSON.stringify({ words: words.length, audioSeconds, firstCut, lastCut, ...narrationEdit }, null, 2));
