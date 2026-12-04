/**
 * Free, local SFX bed for the Bankai release r2 (director-notes § Bankai release r2, SFX column).
 * Cues come from the same words the picture uses (props JSON), never hard-coded seconds.
 * Output: MEDIA_DIR/productions/anime-in-bits/aib-byakuya-bankai-002/audio/sfx/bankai-release-<rev>.wav
 * Usage: node make-release-sfx.ts <props.json> <out.wav>
 * No music, no paid service. Speech priority: everything above 250 Hz stays well under the voice.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';

type Word = { w: string; start: number; end: number };
const [propsPath, out] = process.argv.slice(2);
if (!propsPath || !out) throw Error('usage: make-release-sfx.ts <props.json> <out.wav>');
if (existsSync(out)) throw Error('Output exists; choose a new revision: ' + out);
const props = JSON.parse(readFileSync(propsPath, 'utf8')) as { words: Word[]; duration: number; internalReveal?: { bankai: Word } };
const w = props.words, I = props.internalReveal;
const at = (i: number) => w[i]!.start, end = (i: number) => w[i]!.end;
const T0 = Math.round(at(36) * 30) / 30;
const A1 = end(40), A2 = I ? I.bankai.start : at(41), A3 = I ? at(41) : end(42), A5 = I ? end(42) + .1 : at(48);
const A6 = at(49), A8 = at(52), A9 = at(55), him = at(50), macroEnd = at(64);
const winEnd = A5 - .4;
const FR: Record<string, [number, number]> = { R7: [0, 4], R6: [.17, 4], R5: [.32, 4], R4: [.45, 4], R3: [.56, 4], R2: [.67, 4], R1: [.79, 5] };
const db = (v: number) => Math.pow(10, v / 20);

const inputs: string[] = [];
const chains: string[] = [];
let n = 0;
const add = (src: string, start: number, filters: string) => {
  inputs.push('-f', 'lavfi', '-i', src);
  const ms = Math.max(0, Math.round(start * 1000));
  chains.push(`[${n}:a]aformat=sample_rates=48000:channel_layouts=stereo,${filters},adelay=${ms}|${ms}[s${n}]`);
  n++;
};
const noise = (color: string, d: number) => `anoisesrc=color=${color}:d=${d.toFixed(3)}:r=48000:a=1:seed=${7 + n}`;
const tone = (expr: string, d: number) => `aevalsrc='${expr}':d=${d.toFixed(3)}:s=48000`;

// B1 sink: stone grind + wind bed, rising with the dark, hard cut at A1 (B2 silence)
const dSink = A1 - T0;
add(noise('brown', dSink), T0, `lowpass=f=250,volume='${db(-21)}+(${db(-11)}-${db(-21)})*t/${dSink.toFixed(3)}':eval=frame,afade=t=out:st=${(dSink - .02).toFixed(3)}:d=0.02`);
add(noise('pink', dSink), T0, `bandpass=f=750:width_type=h:w=800,tremolo=f=0.3:d=0.6,volume='${db(-34)}+(${db(-26)}-${db(-34)})*t/${dSink.toFixed(3)}':eval=frame,afade=t=out:st=${(dSink - .02).toFixed(3)}:d=0.02`);

// B3 tremor: 40 Hz sub swell + stone ticks
const dTrem = A5 - A2;
add(tone(`sin(2*PI*40*t)*${db(-24)}*min(1,t/${(A3 - A2).toFixed(3)})`, dTrem), A2, `afade=t=out:st=${(dTrem - .5).toFixed(3)}:d=0.5`);
for (const f of [.15, .4, .62, .85]) add(noise('white', .07), A2 + f * (A3 - A2), `lowpass=f=900,volume=${db(-20)},afade=t=out:st=0.01:d=0.06`);

// B4 eruption: each row a thud, louder toward the lens
Object.entries(FR).forEach(([, [f, fr]], i) => {
  const land = A3 + f * (winEnd - A3) + fr / 15;
  const lv = -34 + i * 2;
  add(tone(`sin(2*PI*(70*t-100*t*t))*exp(-t*14)*${db(lv + 6)}`, .3), land - .02, 'anull');
  add(noise('brown', .2), land - .02, `lowpass=f=300,volume=${db(lv)},afade=t=out:st=0.02:d=0.18`);
});
// R0 boom on A5: 80→32 Hz sweep + crack + debris rattle
add(tone(`sin(2*PI*(80*t-34.3*t*t))*exp(-t*2.6)*${db(-9)}`, .9), A5, 'anull');
add(noise('white', .07), A5, `lowpass=f=4000,volume=${db(-16)},afade=t=out:st=0.01:d=0.06`);
add(noise('brown', .6), A5 + .05, `bandpass=f=900:width_type=h:w=1200,tremolo=f=22:d=0.8,volume=${db(-22)},afade=t=out:st=0.1:d=0.5`);
// rumble tail through the wide hold
if (A6 - A5 > 1) add(noise('brown', A6 - A5), A5 + .3, `lowpass=f=120,volume=${db(-22)},afade=t=out:st=0:d=${(A6 - A5 - .3).toFixed(3)}`);

// B5 hero: steel shimmer + "shing" on "him"
const dHero = A8 - A6;
add(tone(`(sin(2*PI*2200*t)+sin(2*PI*2203*t)+sin(2*PI*3100*t)+sin(2*PI*4400*t))*${db(-46)}`, dHero), A6, `afade=t=in:d=0.3,afade=t=out:st=${(dHero - .1).toFixed(3)}:d=0.1`);
add(noise('white', .32), him, `highpass=f=2500,lowpass=f=7000,volume=${db(-26)},afade=t=in:d=0.12,afade=t=out:st=0.14:d=0.18`);

// B6 fracture: shatter + 30 tinks
add(noise('white', .45), A8, `highpass=f=2000,volume='${db(-14)}*exp(-t*12)':eval=frame`);
for (let k = 0; k < 30; k++) {
  const hz = 3000 + ((k * 7919) % 4000);
  add(tone(`sin(2*PI*${hz}*t)*exp(-t*90)*${db(-30)}`, .05), A8 + .05 + ((k * 0.61803) % 1) * .8, 'anull');
}

// B7 stream: swarm rustle, 10 Hz flutter, into the macro, fade 0.3 s
const dSw = Math.max(1, macroEnd - A9);
add(noise('pink', dSw), A9, `bandpass=f=4500:width_type=h:w=3000,tremolo=f=10:d=0.5,volume=${db(-9)},afade=t=in:d=0.25,afade=t=out:st=${(dSw - .3).toFixed(3)}:d=0.3`);

const mix = chains.map((_, i) => `[s${i}]`).join('') + `amix=inputs=${n}:normalize=0:duration=longest,apad,atrim=duration=${props.duration.toFixed(3)}[a]`;
mkdirSync(dirname(out), { recursive: true });
const r = spawnSync('ffmpeg', ['-nostdin', '-v', 'error', '-n', ...inputs, '-filter_complex', chains.join(';') + ';' + mix,
  '-map', '[a]', '-c:a', 'pcm_s24le', '-ar', '48000', out], { encoding: 'utf8' });
if (r.status !== 0) throw Error('ffmpeg failed: ' + (r.stderr || '').slice(-2000));
console.log(JSON.stringify({ out, sources: n, cues: { T0, A1, A2, A3, A5, A6, A8, A9, him, macroEnd } }));
