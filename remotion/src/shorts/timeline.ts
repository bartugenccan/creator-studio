/**
 * How Things Groove Short zaman çizelgesi (channels/beat-explainers/FORMAT_KIT.md).
 * Tek kaynak: Remotion sahnesi, HUD ve `cs shorts` (tools/src/shorts.ts) bu dosyayı kullanır; ses motoru
 * (tools/shorts/beatengine.py) bu dosyanın açtığı olay listesini (`events.json`) okur. Desen iki yerde ayrı ayrı
 * açılmaz.
 *
 * Kurallar:
 * - Zaman birimi vuruştur (beat). Kare = floor(saniye·fps + 0.5) (yarım karede yukarı; JS/Python farkı yok).
 * - Makine fazı (`phaseAt`) ilmek/döngü sayısıdır; hız bölümleri (speed[]) döngü/vuruş olarak verilir ve
 *   kapalı biçimde integre edilir. Olay = parçanın faz noktası (parts[].phases) her döngüde.
 * - Ses olayın tam müzikal zamanında çalar; görsel tepki o zamanın karesindedir (±0,5 kare).
 * - Saf fonksiyonlar; import yok (Node tip ayıklamasıyla tools/ tarafından da yüklenir).
 */

export type Instrument = 'kick' | 'hats' | 'clap' | 'bass' | 'stab';
export const INSTRUMENTS: readonly Instrument[] = ['kick', 'hats', 'clap', 'bass', 'stab'];

export type SectionKind = 'hook' | 'slow' | 'x2' | 'drop' | 'outro';
/** machine: yalnız makine sesi (enstrüman yok) · all: her olay çalar · pattern: parts[].pattern süzgeci. */
export type SoundMode = 'machine' | 'all' | 'pattern';

export interface Section {
  id: string;
  kind: SectionKind;
  from: number;
  to: number;
  badge: string;
  sound: SoundMode;
}

/** Hız bölümü: [from, to) vuruş aralığında döngü/vuruş; `cpbTo` verilirse doğrusal rampa. */
export interface SpeedSeg {
  from: number;
  to: number;
  cpb: number;
  cpbTo?: number;
}

export interface Trigger {
  /** Tetiği yapan geometrik olay (K1). */
  event: string;
  /** Görsel tepki listesi: outline-flash, squash, burst:<preset>, fabric-dent, shock-ring … */
  reaction: string[];
  onomatopoeia: string;
}

export interface CloseUp {
  target: [number, number, number];
  distance: number;
  /** derece; 0 = önden (+z), pozitif = sağdan. */
  yaw: number;
  /** derece; pozitif = yukarıdan. */
  pitch: number;
  fov?: number;
}

export interface Part {
  id: string;
  name: string;
  instrument: Instrument;
  /** Döngü içindeki tetik fazları [0,1). */
  phases: number[];
  /** `pattern` bölümlerinde: döngü % every === offset olan döngülerde çalar. */
  pattern: { every: number; offset: number };
  trigger: Trigger;
  closeup: CloseUp;
}

export type ShotKind = 'glide' | 'cut' | 'hero';
export interface Shot {
  kind: ShotKind;
  from: number;
  to: number;
  /** Parça kimliği; hero için 'wide'. */
  target: string;
  /** Kayma süresi (vuruş). glide varsayılan 1; hero varsayılan 1; cut 0. */
  ease?: number;
}

export type TextStyle = 'question' | 'label' | 'big' | 'note';
export interface ScreenText {
  id: string;
  from: number;
  to: number;
  text: string;
  style: TextStyle;
  /** Renk ve konum için parça kimliği (label). */
  part?: string;
  /** claims.md satırı (her ekran yazısının kanıt satırı olur). */
  claim: string;
}

export interface ParticleSpec {
  id: string;
  preset: string;
  /** burst: parçanın çalan olaylarında patlar · path: model yolu boyunca akar. */
  mode: 'burst' | 'path';
  part?: string;
  path?: string;
  count: number;
}

export interface ModelPart {
  id: string;
  name: string;
  moving: boolean;
}

export interface ShortSpec {
  schema: 'beat-short/1';
  id: string;
  topic: string;
  title: string;
  fps: number;
  bpm: number;
  beatsPerBar: number;
  bars: number;
  dropBeat: number;
  sections: Section[];
  speed: SpeedSeg[];
  parts: Part[];
  shots: Shot[];
  texts: ScreenText[];
  particles: ParticleSpec[];
  camera: { wide: CloseUp };
  /** `views`: model onayı still görünüşleri (front, threeq, cutaway; K3). */
  model: { parts: ModelPart[]; views?: Record<string, CloseUp> };
}

export interface ShortEvent {
  part: string;
  instrument: Instrument;
  /** parts[].phases içindeki sıra. */
  phaseIndex: number;
  cycle: number;
  beat: number;
  time: number;
  frame: number;
  section: string;
  /** Enstrüman sesi çalar mı (değilse yalnız makine sesi). */
  sounded: boolean;
}

// ---------- zaman ----------

export const secPerBeat = (s: Pick<ShortSpec, 'bpm'>): number => 60 / s.bpm;
export const beatToSec = (s: Pick<ShortSpec, 'bpm'>, beat: number): number => beat * secPerBeat(s);
export const secToFrame = (s: Pick<ShortSpec, 'fps'>, sec: number): number => Math.floor(sec * s.fps + 0.5);
export const beatToFrame = (s: Pick<ShortSpec, 'bpm' | 'fps'>, beat: number): number => secToFrame(s, beatToSec(s, beat));
/**
 * Kare → vuruş. Bir onaltılık ızgara noktasının karesine (beatToFrame) denk gelen karede o noktaya oturur;
 * böylece vuruşa bağlı kesme, etiket ve bölüm aynı karede başlar (ham bölme bir kare geç kalabilirdi).
 */
export const frameToBeat = (s: Pick<ShortSpec, 'bpm' | 'fps'>, frame: number): number => {
  const raw = frame / s.fps / secPerBeat(s);
  const grid = Math.round(raw * 4) / 4;
  return grid > raw && beatToFrame(s, grid) === frame ? grid : raw;
};
export const totalBeats = (s: Pick<ShortSpec, 'bars' | 'beatsPerBar'>): number => s.bars * s.beatsPerBar;
/** Son kare (döngü): toplam süre kareye yuvarlanır. */
export const totalFrames = (s: ShortSpec): number => beatToFrame(s, totalBeats(s));

const snap = (x: number): number => Math.round(x * 1e6) / 1e6;

// ---------- makine fazı ----------

function segIntegral(g: SpeedSeg, t: number): number {
  const L = g.to - g.from;
  const a = g.cpb;
  const c = g.cpbTo ?? g.cpb;
  const u = Math.max(0, Math.min(L, t));
  return a * u + ((c - a) * u * u) / (2 * L);
}

/** Vuruştaki döngü sayısı (phase). Bölüm dışında son hızla devam eder. */
export function phaseAt(s: Pick<ShortSpec, 'speed'>, beat: number): number {
  let p = 0;
  for (const g of s.speed) {
    if (beat <= g.from) break;
    p += segIntegral(g, beat - g.from);
  }
  return p;
}

/** Vuruştaki anlık hız (döngü/vuruş). */
export function rateAt(s: Pick<ShortSpec, 'speed'>, beat: number): number {
  for (const g of s.speed) {
    if (beat >= g.from && beat < g.to) {
      const c = g.cpbTo ?? g.cpb;
      return g.cpb + ((c - g.cpb) * (beat - g.from)) / (g.to - g.from);
    }
  }
  const last = s.speed[s.speed.length - 1];
  return last ? (last.cpbTo ?? last.cpb) : 0;
}

/** phaseAt(b) = target olan vuruş (yoksa null). Kapalı biçim; kayan nokta 1e-6 vuruşa yuvarlanır. */
export function beatOfPhase(s: Pick<ShortSpec, 'speed'>, target: number): number | null {
  let p = 0;
  for (const g of s.speed) {
    const L = g.to - g.from;
    const whole = segIntegral(g, L);
    if (target <= p + whole + 1e-12 && whole > 0) {
      const d = Math.max(0, target - p);
      const a = g.cpb;
      const k = ((g.cpbTo ?? g.cpb) - a) / L; // rate = a + k t
      let t: number;
      if (Math.abs(k) < 1e-12) t = d / a;
      else {
        const disc = a * a + 2 * k * d;
        t = (-a + Math.sqrt(Math.max(0, disc))) / k;
      }
      return snap(g.from + Math.max(0, Math.min(L, t)));
    }
    p += whole;
  }
  return null;
}

// ---------- bölümler ve olaylar ----------

export function sectionAt(s: Pick<ShortSpec, 'sections'>, beat: number): Section {
  const sec = s.sections.find((x) => beat >= x.from && beat < x.to) ?? s.sections[s.sections.length - 1];
  if (!sec) throw new Error('sections boş');
  return sec;
}

/** Bütün tetik olayları (çalan ve çalmayan), zamana göre sıralı. */
export function expandEvents(s: ShortSpec): ShortEvent[] {
  const end = totalBeats(s);
  const pEnd = phaseAt(s, end);
  const out: ShortEvent[] = [];
  // Drop öncesi sessizlikte hiçbir enstrüman çalmaz (ses maskelenir, tetik flaşı da yanmaz).
  const hush = cues(s).filter((c) => c.kind === 'silence');
  const inHush = (b: number): boolean => hush.some((c) => b >= c.from - 1e-9 && b < c.to - 1e-9);
  for (const part of s.parts) {
    part.phases.forEach((ph, phaseIndex) => {
      for (let cycle = 0; cycle <= Math.ceil(pEnd); cycle++) {
        const b = beatOfPhase(s, cycle + ph);
        if (b === null || b >= end - 1e-9) continue;
        const sec = sectionAt(s, b);
        const sounded =
          !inHush(b) &&
          (sec.sound === 'all' ||
            (sec.sound === 'pattern' && ((cycle % part.pattern.every) + part.pattern.every) % part.pattern.every === part.pattern.offset));
        const time = beatToSec(s, b);
        out.push({ part: part.id, instrument: part.instrument, phaseIndex, cycle, beat: b, time, frame: secToFrame(s, time), section: sec.id, sounded });
      }
    });
  }
  out.sort((x, y) => x.beat - y.beat || x.part.localeCompare(y.part));
  return out;
}

/** Bir parçanın ilk çalan olayı (yavaş çekim tanıtımı). */
export function introEvents(s: ShortSpec, events: ShortEvent[]): Map<string, ShortEvent> {
  const m = new Map<string, ShortEvent>();
  for (const e of events) if (e.sounded && !m.has(e.part)) m.set(e.part, e);
  return m;
}

export function shotAt(s: Pick<ShortSpec, 'shots'>, beat: number): { shot: Shot; index: number } {
  for (let i = 0; i < s.shots.length; i++) {
    const sh = s.shots[i]!;
    if (beat >= sh.from && beat < sh.to) return { shot: sh, index: i };
  }
  const i = s.shots.length - 1;
  return { shot: s.shots[i]!, index: i };
}

// ---------- geçiş ipuçları (ses + görüntü aynı kaynaktan) ----------

/** Drop öncesi sessizlik süresi ve hız basamağı riser'ı (vuruş). */
export const DROP_SILENCE_BEATS = 0.5;
export const RISER_BEATS = 2;

export interface Cue {
  kind: 'riser' | 'silence' | 'impact';
  /** Hedef bölüm (x2 basamağı ya da drop). */
  section: string;
  from: number;
  to: number;
}

/**
 * Geçiş ipuçları: her `x2` ve `drop` bölümünden önce riser (drop'ta sessizlikle biter), drop öncesi sessizlik,
 * drop karesinde vuruş (impact: from = to = drop başlangıcı). Drop.tsx ve beatengine.py (events.json) bunu okur.
 */
export function cues(s: Pick<ShortSpec, 'sections'>): Cue[] {
  const out: Cue[] = [];
  for (const sec of s.sections) {
    if (sec.kind !== 'x2' && sec.kind !== 'drop') continue;
    const end = sec.kind === 'drop' ? sec.from - DROP_SILENCE_BEATS : sec.from;
    out.push({ kind: 'riser', section: sec.id, from: Math.max(0, sec.from - RISER_BEATS), to: end });
    if (sec.kind === 'drop') {
      out.push({ kind: 'silence', section: sec.id, from: end, to: sec.from });
      out.push({ kind: 'impact', section: sec.id, from: sec.from, to: sec.from });
    }
  }
  return out;
}

/** Ses motoru girdisi (tools/shorts/beatengine.py). Zaman saniye; Python zaman çizelgesi hesabı yapmaz. */
export interface AudioTimeline {
  schema: 'short-events/1';
  id: string;
  bpm: number;
  fps: number;
  duration: number;
  sections: (Pick<Section, 'id' | 'kind' | 'sound'> & { from: number; to: number })[];
  cues: (Cue & { fromSec: number; toSec: number })[];
  events: (Pick<ShortEvent, 'part' | 'instrument' | 'cycle' | 'phaseIndex' | 'section' | 'sounded' | 'time' | 'frame'> & { rate: number })[];
}

export function audioTimeline(s: ShortSpec): AudioTimeline {
  const sec = (b: number): number => beatToSec(s, b);
  return {
    schema: 'short-events/1',
    id: s.id,
    bpm: s.bpm,
    fps: s.fps,
    duration: totalFrames(s) / s.fps,
    sections: s.sections.map((x) => ({ id: x.id, kind: x.kind, sound: x.sound, from: sec(x.from), to: sec(x.to) })),
    cues: cues(s).map((c) => ({ ...c, fromSec: sec(c.from), toSec: sec(c.to) })),
    events: expandEvents(s).map((e) => ({
      part: e.part,
      instrument: e.instrument,
      cycle: e.cycle,
      phaseIndex: e.phaseIndex,
      section: e.section,
      sounded: e.sounded,
      time: e.time,
      frame: e.frame,
      rate: rateAt(s, e.beat),
    })),
  };
}

// ---------- doğrulama ----------

const SHOT_KINDS: readonly ShotKind[] = ['glide', 'cut', 'hero'];
const SECTION_KINDS: readonly SectionKind[] = ['hook', 'slow', 'x2', 'drop', 'outro'];
const SOUND_MODES: readonly SoundMode[] = ['machine', 'all', 'pattern'];
const TEXT_STYLES: readonly TextStyle[] = ['question', 'label', 'big', 'note'];
const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const isStr = (x: unknown): x is string => typeof x === 'string' && x.length > 0;

/** Şema denetimi: boş dizi = geçerli. */
export function validateShort(raw: unknown): string[] {
  const e: string[] = [];
  const s = raw as ShortSpec;
  if (!s || typeof s !== 'object') return ['short.json nesne değil'];
  if (s.schema !== 'beat-short/1') e.push(`schema "beat-short/1" olmalı (${String(s.schema)})`);
  for (const k of ['id', 'topic', 'title'] as const) if (!isStr(s[k])) e.push(`${k} eksik`);
  for (const k of ['fps', 'bpm', 'beatsPerBar', 'bars', 'dropBeat'] as const) if (!isNum(s[k]) || s[k] <= 0) e.push(`${k} pozitif sayı olmalı`);
  if (e.length) return e;
  if (s.fps !== 30) e.push('fps 30 olmalı (görsel sözleşme)');
  const end = totalBeats(s);
  const dur = beatToSec(s, end);
  if (dur < 35 || dur > 45) e.push(`süre ${dur.toFixed(2)} sn; 35–45 sn olmalı`);

  if (!Array.isArray(s.sections) || !s.sections.length) e.push('sections boş');
  else {
    let at = 0;
    for (const x of s.sections) {
      if (!isStr(x.id) || !SECTION_KINDS.includes(x.kind) || !SOUND_MODES.includes(x.sound) || !isStr(x.badge)) e.push(`section ${x.id}: id/kind/sound/badge geçersiz`);
      if (x.from !== at) e.push(`section ${x.id}: ${at} vuruşunda başlamalı (boşluk ya da bindirme)`);
      if (!(x.to > x.from)) e.push(`section ${x.id}: to > from olmalı`);
      at = x.to;
    }
    if (at !== end) e.push(`sections ${at} vuruşunda bitiyor; toplam ${end}`);
    const drop = s.sections.find((x) => x.kind === 'drop');
    if (!drop) e.push('drop bölümü yok');
    else if (drop.from !== s.dropBeat) e.push(`dropBeat (${s.dropBeat}) drop bölümünün başı (${drop.from}) olmalı`);
    if (!s.sections.some((x) => x.kind === 'slow')) e.push('slow bölümü yok');
  }

  if (!Array.isArray(s.speed) || !s.speed.length) e.push('speed boş');
  else {
    let at = 0;
    for (const g of s.speed) {
      if (!isNum(g.from) || !isNum(g.to) || !isNum(g.cpb) || g.cpb < 0 || (g.cpbTo !== undefined && (!isNum(g.cpbTo) || g.cpbTo < 0))) e.push(`speed ${g.from}: sayılar geçersiz`);
      if (g.from !== at) e.push(`speed ${g.from}: ${at} vuruşunda başlamalı`);
      if (!(g.to > g.from)) e.push(`speed ${g.from}: to > from olmalı`);
      at = g.to;
    }
    if (at !== end) e.push(`speed ${at} vuruşunda bitiyor; toplam ${end}`);
    const p0 = phaseAt(s, 0);
    const p1 = phaseAt(s, end);
    if (Math.abs(p1 - Math.round(p1) - (p0 - Math.round(p0))) > 1e-6) e.push(`döngü: son faz (${p1}) başlangıçla (${p0}) aynı kesirde değil (başa dönüş kayar)`);
  }

  const partIds = new Set<string>();
  if (!Array.isArray(s.parts) || !s.parts.length) e.push('parts boş');
  else
    for (const p of s.parts) {
      if (!isStr(p.id) || partIds.has(p.id)) e.push(`part ${String(p.id)}: id yok ya da tekrar`);
      partIds.add(p.id);
      if (!isStr(p.name)) e.push(`part ${p.id}: name yok`);
      if (!INSTRUMENTS.includes(p.instrument)) e.push(`part ${p.id}: instrument geçersiz`);
      if (!Array.isArray(p.phases) || !p.phases.length || p.phases.some((x) => !isNum(x) || x < 0 || x >= 1)) e.push(`part ${p.id}: phases [0,1) olmalı`);
      if (!p.pattern || !Number.isInteger(p.pattern.every) || p.pattern.every < 1 || !Number.isInteger(p.pattern.offset) || p.pattern.offset < 0 || p.pattern.offset >= p.pattern.every) e.push(`part ${p.id}: pattern geçersiz`);
      if (!p.trigger || !isStr(p.trigger.event) || !Array.isArray(p.trigger.reaction) || !p.trigger.reaction.length || !isStr(p.trigger.onomatopoeia))
        e.push(`part ${p.id}: trigger (event, reaction[], onomatopoeia) eksik — K1`);
      if (!p.closeup || !Array.isArray(p.closeup.target) || p.closeup.target.length !== 3 || !isNum(p.closeup.distance)) e.push(`part ${p.id}: closeup eksik — K2`);
    }
  const instr = new Set((s.parts ?? []).map((p) => p.instrument));
  for (const i of INSTRUMENTS) if (!instr.has(i)) e.push(`enstrüman ${i} hiçbir parçaya bağlı değil`);

  if (!Array.isArray(s.shots) || !s.shots.length) e.push('shots boş');
  else {
    let at = 0;
    for (const sh of s.shots) {
      if (!SHOT_KINDS.includes(sh.kind)) e.push(`shot ${sh.from}: kind geçersiz`);
      if (sh.from !== at) e.push(`shot ${sh.from}: ${at} vuruşunda başlamalı (boşluk ya da bindirme) — K2`);
      if (!(sh.to > sh.from)) e.push(`shot ${sh.from}: to > from olmalı`);
      if (sh.kind === 'hero' ? sh.target !== 'wide' : !partIds.has(sh.target)) e.push(`shot ${sh.from}: hedef ${sh.target} geçersiz`);
      at = sh.to;
    }
    if (at !== end) e.push(`shots ${at} vuruşunda bitiyor; toplam ${end} — K2`);
  }

  if (!Array.isArray(s.texts)) e.push('texts dizi olmalı');
  else
    for (const t of s.texts) {
      if (!isStr(t.id) || !isStr(t.text) || !TEXT_STYLES.includes(t.style) || !isStr(t.claim)) e.push(`text ${String(t.id)}: id/text/style/claim eksik`);
      if (!(t.to > t.from)) e.push(`text ${t.id}: to > from olmalı`);
      if (t.part && !partIds.has(t.part)) e.push(`text ${t.id}: part ${t.part} yok`);
    }

  if (!Array.isArray(s.particles)) e.push('particles dizi olmalı');
  if (!s.camera?.wide) e.push('camera.wide yok');
  const mp = s.model?.parts;
  if (!Array.isArray(mp)) e.push('model.parts yok — K3');
  else {
    if (mp.length < 12) e.push(`model.parts ${mp.length} parça; en az 12 adlandırılmış alt parça — K3`);
    const ids = new Set(mp.map((m) => m.id));
    for (const p of s.parts ?? []) if (!ids.has(p.id)) e.push(`part ${p.id} model.parts içinde değil (hareketli parça ayrı mesh) — K3`);
  }
  return e;
}

/** K2 yakın çekim denetimi (FORMAT_KIT.md § K2). Boş dizi = geçerli. */
export function checkK2(s: ShortSpec, events: ShortEvent[] = expandEvents(s)): string[] {
  const e: string[] = [];
  const intro = introEvents(s, events);
  const inShot = (beat: number, target: string, kinds: ShotKind[]): boolean =>
    s.shots.some((sh) => kinds.includes(sh.kind) && sh.target === target && beat >= sh.from && beat < sh.to);
  for (const p of s.parts) {
    const ev = intro.get(p.id);
    if (!ev) {
      e.push(`${p.id}: hiç çalan olayı yok`);
      continue;
    }
    if (!inShot(ev.beat, p.id, ['glide', 'cut'])) e.push(`${p.id}: tanıtım vuruşu (${ev.beat}) kendi yakın çekiminde değil`);
  }
  const drop = s.sections.find((x) => x.kind === 'drop');
  if (drop) {
    for (const p of s.parts)
      if (!s.shots.some((sh) => sh.kind === 'cut' && sh.target === p.id && sh.from >= drop.from && sh.from < drop.to)) e.push(`${p.id}: drop'ta kendi kesme planı yok`);
    for (const sh of s.shots) {
      if (sh.kind !== 'cut') continue;
      const hit = events.some((ev) => ev.sounded && ev.part === sh.target && Math.abs(ev.beat - sh.from) < 1e-6);
      if (!hit) e.push(`cut ${sh.from} → ${sh.target}: kesme bu parçanın çalan bir vuruşunda değil`);
    }
  }
  return e;
}
