/**
 * cs clips <id>: uzun videonun transkriptinden bağımsız Short / Reel ADAY aralıkları (salt okunur; medya kesmez).
 * Ölçütler youtube-agent-skill `yt-shorts/SKILL.md`'den uyarlandı (MIT, bkz. NOTICE.md): tek başına anlaşılan
 * başlangıç, bir dönüş (iddia → karmaşıklaşma/kanıt), cümleyle biten son.
 *
 * Araç yalnız aralık önerir; seçmek, yeni açılış, ekran metni, döngü ve kadraj görevli modelin işidir. Belirli sayıda
 * Short üretme zorunluluğu yoktur; sıfır aday geçerli sonuçtur.
 *   KLİP  = mevcut görüntü + mevcut ses aynen kesilebilir görünüyor (okuyarak doğrula).
 *   TÜREV = bağlama dayalı açılış: yeni senaryo ve seslendirme ister → ayrı prodüksiyon (G1/G2…, C&C'de ücretli ses
 *           yalnız kullanıcının açık onayıyla).
 */
import { join } from 'node:path';
import { type Word, loadEditPlan, loadWords, sceneTimings, timelineWords } from '../editplan.ts';
import { formatProfile } from '../formats.ts';
import { type Config, productionDir } from '../paths.ts';
import { loadState } from '../state.ts';
import { fail, fileExists, writeFileAtomic } from '../util.ts';
import { sharedTerms } from './hooks.ts';

export interface Sentence {
  text: string;
  start: number;
  end: number;
}

export interface Clip {
  start: number;
  end: number;
  first: string;
  last: string;
  text: string;
  turn: boolean;
  /** açılışın bağlama dayandığını gösteren nedenler; boşsa KLİP adayı */
  context: string[];
}

export function sentences(words: Word[]): Sentence[] {
  const out: Sentence[] = [];
  let cur: Word[] = [];
  const flush = (): void => {
    if (cur.length) out.push({ text: cur.map((w) => w.w).join(' '), start: cur[0]!.start, end: cur.at(-1)!.end });
    cur = [];
  };
  for (const w of words) {
    cur.push(w);
    if (/[.?!]["”']?$/.test(w.w.trim())) flush();
  }
  // noktalamasız kuyruk "cümleyle biten son" sayılmaz
  return out;
}

const DEPENDENT = /^(the (first|second|third|other|latter|former|next|last|rest|result)|this|that|these|those|so|but|and|or|it|its|he|she|they|them|their|which|then|also|again|because|however|instead|still|yet|here|there|now|the same|such|another|second|third|finally|next)\b/i;
const REFERENCE = /\b(as (i|we) (said|saw|mentioned)|earlier|remember|like i said|a (minute|moment) ago|back to|coming up|in the next|later in this video|above|that example)\b/i;
const TURN = /\b(but|yet|however|except|instead|until|so why|the catch|turns out|only)\b/i;

export function openingContext(first: string): string[] {
  const out: string[] = [];
  const dep = DEPENDENT.exec(first.trim());
  if (dep) out.push(`"${dep[0]}" ile başlıyor`);
  if (/^[^.?!]{0,60}?\b(this|these|those) (is|was|means|happens|number|company|model)\b/i.test(first) && !dep) out.push('işaret zamiri önceki bağlama dayanabilir');
  return out;
}

/** Her başlangıç cümlesi için en uygun bitiş; sonra çakışmayanlar (bağlamsız ve dönüşlü olanlar önce). */
export function findClips(s: Sentence[], min = 20, max = 55): Clip[] {
  const all: Clip[] = [];
  for (let i = 0; i < s.length; i++) {
    let best: Clip | null = null;
    for (let j = i; j < s.length; j++) {
      const dur = s[j]!.end - s[i]!.start;
      if (dur > max) break;
      if (dur < min) continue;
      const text = s.slice(i, j + 1).map((x) => x.text).join(' ');
      const context = openingContext(s[i]!.text);
      if (REFERENCE.test(text)) context.push('metinde videonun başka yerine gönderme var');
      const clip: Clip = { start: s[i]!.start, end: s[j]!.end, first: s[i]!.text, last: s[j]!.text, text, turn: TURN.test(text), context };
      // dönüş içeren en kısa aralık; dönüş yoksa en kısa aralık
      if (!best || (!best.turn && clip.turn)) best = clip;
      if (best.turn) break;
    }
    if (best) all.push(best);
  }
  const ranked = [...all].sort((a, b) => a.context.length - b.context.length || Number(b.turn) - Number(a.turn) || a.start - b.start);
  const picked: Clip[] = [];
  for (const c of ranked) if (c.turn && !picked.some((p) => c.start < p.end && p.start < c.end)) picked.push(c);
  return picked.sort((a, b) => a.start - b.start);
}

const stamp = (s: number): string => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;

export function renderClips(id: string, clips: Clip[], scenes: { id: string; start: number; end: number; visual: string }[], notes: string[]): string {
  const L = [`# Short / Reel adayları — ${id}`, '', 'Araç önerisi (`cs clips`); karar değil. Sayı zorunluluğu yok. Her adayı transkriptten ve videodan doğrula: bağlamsız anlaşılıyor mu, iddia → gelişme → payoff bütün mü?', ''];
  if (!clips.length) L.push('Ölçütleri karşılayan aralık yok. Bu geçerli bir sonuçtur: Short zorla çıkarılmaz.', '');
  clips.forEach((c, i) => {
    const used = scenes.filter((s) => s.start < c.end && c.start < s.end);
    L.push(`## K${i + 1} · ${stamp(c.start)}–${stamp(c.end)} (${(c.end - c.start).toFixed(1)} sn) · ${c.context.length ? 'TÜREV (yeni açılış gerekir)' : 'KLİP adayı'}`);
    L.push(`- ilk cümle: "${c.first}"`, `- son cümle: "${c.last}"`);
    if (c.context.length) L.push(`- bağlam sorunu: ${c.context.join('; ')}`);
    if (used.length) L.push(`- mevcut materyal: ${used.map((s) => `${s.id} (${s.visual})`).join(', ')}`);
    const echo = sharedTerms(c.first, c.last);
    L.push(`- döngü ipucu: ${echo.length ? `ilk ve son cümlede ortak: ${echo.join(', ')}` : 'sözcük yankısı yok; doğal döngü varsa yaz, zorlama'}`);
    L.push('- [ ] karar (al / alma + gerekçe, karar veren):', '- [ ] yeni açılış cümlesi (gerekirse; yeni ses ister):', '- [ ] ilk 2 sn ekran metni (söylenenden farklı sözcükler):', '- [ ] 9:16 kadraj ve kompozisyon (16:9\'dan ne kırpılıyor; kendi grafik yeniden dizilmeli mi):', '- [ ] Carousel\'e uygun mu (aynı iddialar):', '');
    L.push(`> ${c.text}`, '');
  });
  if (notes.length) L.push('## Notlar', '', ...notes.map((n) => `- ${n}`), '');
  return L.join('\n');
}

export interface ClipsOptions {
  min?: string;
  max?: string;
  out?: string;
}

export function clipsRun(cfg: Config, id: string, opts: ClipsOptions, log: (l: string) => void): number {
  const s = loadState(cfg, id);
  if (formatProfile(s.channel, s.format).key === 'short-9x16') fail(`${id} zaten dikey Short; cs clips uzun videolar içindir.`);
  const min = opts.min === undefined ? 20 : Number(opts.min);
  const max = opts.max === undefined ? 55 : Number(opts.max);
  if (!(min > 0) || !(max > min) || max > 60) fail('--min / --max: 0 < min < max ≤ 60 sn');
  const dir = productionDir(cfg, s.channel, s.id);
  const w = loadWords(dir);
  if (!w.words) fail(`words.json gerekli:\n- ${w.problems.join('\n- ')}`);
  const notes: string[] = [];
  let words = w.words.words;
  let scenes: { id: string; start: number; end: number; visual: string }[] = [];
  const ep = loadEditPlan(dir);
  if (ep.plan && !ep.problems.length) {
    const tw = timelineWords(ep.plan, words);
    const st = sceneTimings(ep.plan, words);
    if (!tw.problems.length && !st.problems.length) {
      words = tw.words;
      scenes = st.timings.map((t, i) => ({ id: t.id, start: t.start, end: t.end, visual: ep.plan!.scenes[i]!.visual.type }));
      notes.push('zamanlar kurgu zaman çizelgesidir (intro/es dahil)');
    } else notes.push(`kurgu planı uygulanamadı: ${[...tw.problems, ...st.problems][0]}; zamanlar ham kayıt zamanıdır`);
  } else notes.push('edit-plan.json yok ya da geçersiz: zamanlar ham kayıt zamanıdır');
  const report = renderClips(id, findClips(sentences(words), min, max), scenes, notes);
  if (opts.out) {
    if (fileExists(opts.out)) fail(`${opts.out} zaten var; üzerine yazılmaz.`);
    writeFileAtomic(opts.out, report);
    log(`Yazıldı: ${opts.out}`);
  } else log(report);
  return 0;
}
