// Anime in Bits episode template: plan resolution (docs: channels/anime-in-bits/WORKFLOW.md § Daily cadence).
// Pure data, no DOM and no Remotion imports, so tools (cs anime render) and tools/test use it directly.
//
// A production writes only `episode-plan.json`: scenes keyed to narration words, each naming library assets by ID.
// `resolveEpisode` turns that into seconds and staged file paths; EpisodeTemplate.tsx only draws the result.
// Coordinates are on the channel's 180 × 320 pixel grid (1 grid px = 6 output px at 1080 × 1920).

export type Word = { w: string; start: number; end: number };

/** A point in time: a narration word (its start, or its end) plus an optional offset, or plain seconds. */
export type Cue = { word: number; edge?: 'start' | 'end'; offset?: number } | { s: number };

export const BEATS = ['context', 'reveal', 'appearance', 'mechanics', 'demonstration', 'takeaway'] as const;
export type Beat = (typeof BEATS)[number];

export type ActorSpec = {
  /** library `form` (idles through its frames) or `pose` (single drawing) */
  asset: string;
  /** left edge and ground line in grid px; height of the drawn sprite in grid px */
  x: number;
  floor: number;
  height: number;
  flip?: boolean;
  /** pose-first acting: switch the drawing to another library pose/form at each cue (stepped, never tweened) */
  poses?: { asset: string; at: Cue }[];
  /** whole-scene slide, grid px; use poses for body motion, this only for camera-like drift or a dash */
  move?: { dx?: number; dy?: number; from: Cue; to: Cue };
};

export type FxKind = 'petals' | 'pillar' | 'dust' | 'kick';
export type FxSpec = { kind: FxKind; at: Cue; until?: Cue; x: number; y: number };

export type SceneSpec = {
  id: string;
  beat: Beat;
  at: Cue;
  /** library `environment`; push is a centred zoom (1 = full frame), pushTo animates it across the scene */
  bg?: { asset: string; push?: number; pushTo?: number; dim?: number };
  actors?: ActorSpec[];
  tag?: { text: string; until?: Cue };
  fx?: FxSpec[];
  /** grid-px camera shake amplitude for the first 0.4 s of the scene */
  shake?: number;
  captionsTop?: number;
};

export type EpisodePlan = {
  schema: 'anime-in-bits/episode-plan@1';
  id: string;
  /** seconds held after the last word */
  tail: number;
  captionsTop: number;
  scenes: SceneSpec[];
};

/** What the template needs from library.json for one asset (paths are staticFile paths after staging). */
export type LibraryArt = {
  id: string; kind: string; size: [number, number]; baseline: number; frames: string[];
  /** library catalog.mirror; an actor may flip only drawings whose asymmetric details were reviewed (`allowed`) */
  mirror?: 'allowed' | 'forbidden' | 'unreviewed';
};

export type ResolvedArt = { frames: string[]; size: [number, number]; baseline: number };
export type ResolvedActor = {
  x: number; floor: number; height: number; flip: boolean;
  /** drawing schedule: art in effect from `start` seconds */
  timeline: { start: number; art: ResolvedArt }[];
  move?: { dx: number; dy: number; start: number; end: number };
};
export type ResolvedScene = {
  id: string; beat: Beat; start: number; end: number;
  bg?: { frame: string; size: [number, number]; push: number; pushTo: number; dim: number };
  actors: ResolvedActor[];
  tag?: { text: string; end: number };
  fx: { kind: FxKind; start: number; end: number; x: number; y: number }[];
  shake: number;
  captionsTop: number;
};
export type EpisodeProps = { words: Word[]; duration: number; scenes: ResolvedScene[] };

const ACTOR_KINDS = new Set(['form', 'pose', 'expression', 'special-movement']);

export function cueSeconds(cue: Cue, words: readonly Word[]): number {
  if ('s' in cue) {
    if (!(cue.s >= 0)) throw Error(`episode plan: invalid seconds cue ${cue.s}`);
    return cue.s;
  }
  const w = words[cue.word];
  if (!Number.isInteger(cue.word) || !w) throw Error(`episode plan: word ${cue.word} is outside the narration (0–${words.length - 1})`);
  return Math.max(0, (cue.edge === 'end' ? w.end : w.start) + (cue.offset ?? 0));
}

/** Every library asset ID a plan references, for staging (backgrounds, actors, pose switches). */
export function planAssets(plan: EpisodePlan): string[] {
  const ids = new Set<string>();
  for (const s of plan.scenes) {
    if (s.bg) ids.add(s.bg.asset);
    for (const a of s.actors ?? []) {
      ids.add(a.asset);
      for (const p of a.poses ?? []) ids.add(p.asset);
    }
  }
  return [...ids];
}

export function resolveEpisode(plan: EpisodePlan, words: readonly Word[], library: ReadonlyMap<string, LibraryArt>): EpisodeProps {
  if (plan.schema !== 'anime-in-bits/episode-plan@1') throw Error('episode plan: unknown schema ' + String(plan.schema));
  if (!words.length) throw Error('episode plan: narration has no words');
  if (!plan.scenes.length) throw Error('episode plan: no scenes');
  if (!(plan.tail >= 0)) throw Error('episode plan: tail must be ≥ 0');
  const duration = words[words.length - 1]!.end + plan.tail;
  const ids = new Set<string>();
  const art = (id: string, actor: boolean): ResolvedArt => {
    const a = library.get(id);
    if (!a) throw Error(`episode plan: asset ${id} is not in the library`);
    if (actor && !ACTOR_KINDS.has(a.kind)) throw Error(`episode plan: ${id} is a ${a.kind}, not a character drawing`);
    if (!a.frames.length) throw Error(`episode plan: ${id} has no drawable file`);
    return { frames: a.frames, size: a.size, baseline: a.baseline };
  };
  const starts = plan.scenes.map((s) => cueSeconds(s.at, words));
  if (starts[0] !== 0) throw Error('episode plan: the first scene must start at 0 s');
  const scenes = plan.scenes.map((s, i): ResolvedScene => {
    if (ids.has(s.id)) throw Error('episode plan: duplicate scene id ' + s.id);
    ids.add(s.id);
    if (!BEATS.includes(s.beat)) throw Error(`episode plan: ${s.id} has unknown beat ${s.beat}`);
    const start = starts[i]!;
    const end = i + 1 < starts.length ? starts[i + 1]! : duration;
    if (!(end > start)) throw Error(`episode plan: scene ${s.id} starts at ${start.toFixed(2)} s but the next starts at ${end.toFixed(2)} s`);
    const inScene = (c: Cue, what: string) => {
      const t = cueSeconds(c, words);
      if (t < start - 1e-6 || t > end + 1e-6) throw Error(`episode plan: ${s.id} ${what} at ${t.toFixed(2)} s is outside the scene (${start.toFixed(2)}–${end.toFixed(2)} s)`);
      return t;
    };
    let bg: ResolvedScene['bg'];
    if (s.bg) {
      const a = library.get(s.bg.asset);
      if (!a || a.kind !== 'environment' || !a.frames[0]) throw Error(`episode plan: ${s.id} background ${s.bg.asset} is not a library environment`);
      const push = s.bg.push ?? 1;
      bg = { frame: a.frames[0], size: a.size, push, pushTo: s.bg.pushTo ?? push, dim: s.bg.dim ?? 1 };
      if (bg.push < 1 || bg.pushTo < 1) throw Error(`episode plan: ${s.id} push must be ≥ 1 (the background always covers the frame)`);
    }
    const actors = (s.actors ?? []).map((a): ResolvedActor => {
      if (!(a.height > 0)) throw Error(`episode plan: ${s.id} actor ${a.asset} needs a height`);
      const timeline = [{ start, art: art(a.asset, true) }];
      for (const p of a.poses ?? []) {
        const t = inScene(p.at, 'pose ' + p.asset);
        if (t < timeline[timeline.length - 1]!.start) throw Error(`episode plan: ${s.id} poses must be in time order`);
        timeline.push({ start: t, art: art(p.asset, true) });
      }
      if (a.flip) {
        for (const id of [a.asset, ...(a.poses ?? []).map((p) => p.asset)]) {
          if (library.get(id)!.mirror !== 'allowed') throw Error(`episode plan: ${s.id} flips ${id}, but its catalog.mirror is not "allowed" (review asymmetric costume and weapon details first)`);
        }
      }
      const move = a.move && { dx: a.move.dx ?? 0, dy: a.move.dy ?? 0, start: inScene(a.move.from, 'move'), end: inScene(a.move.to, 'move') };
      if (move && !(move.end > move.start)) throw Error(`episode plan: ${s.id} move must end after it starts`);
      return { x: a.x, floor: a.floor, height: a.height, flip: !!a.flip, timeline, ...(move ? { move } : {}) };
    });
    const fx = (s.fx ?? []).map((f) => {
      const fs = inScene(f.at, f.kind);
      const fe = f.until ? inScene(f.until, f.kind + ' end') : end;
      if (!(fe > fs)) throw Error(`episode plan: ${s.id} ${f.kind} must end after it starts`);
      return { kind: f.kind, start: fs, end: fe, x: f.x, y: f.y };
    });
    return {
      id: s.id, beat: s.beat, start, end, bg, actors, fx,
      ...(s.tag ? { tag: { text: s.tag.text, end: s.tag.until ? inScene(s.tag.until, 'tag') : end } } : {}),
      shake: s.shake ?? 0,
      captionsTop: s.captionsTop ?? plan.captionsTop,
    };
  });
  const beats = new Set(scenes.map((s) => s.beat));
  const missing = BEATS.filter((b) => !beats.has(b) && b !== 'appearance');
  if (missing.length) throw Error('episode plan: missing beats ' + missing.join(', ') + ' (EPISODE_TEMPLATE.md)');
  return { words: [...words], duration, scenes };
}

/** Drawing on screen for an actor at `t` seconds: stepped schedule, idles at 5 drawings/s for multi-frame art. */
export function actorFrame(actor: ResolvedActor, t: number): { art: ResolvedArt; frame: string } {
  let cur = actor.timeline[0]!;
  for (const e of actor.timeline) if (t >= e.start) cur = e;
  const n = cur.art.frames.length;
  return { art: cur.art, frame: cur.art.frames[n > 1 ? Math.floor(t * 5) % n : 0]! };
}
