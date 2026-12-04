// Character Motion System registry rules (docs/character-motion.md). Pure checks over
// library.json items of kind rig / clip / motion; file paths and hashes stay in anime.ts.
import { fail } from './util.ts';

export const CLIP_CATEGORIES = ['idle', 'hold', 'raise', 'drop', 'hand-raise', 'guide', 'defend', 'dodge', 'dash',
  'attack-prep', 'attack', 'recover', 'react'] as const;

export interface MotionRecord {
  id: string;
  kind: string;
  provider?: { name?: string; version?: string; commit?: string; project?: { path?: string; sha256?: string } };
  layers?: { path: string; sha256: string }[];
  joints?: Record<string, unknown>;
  category?: string;
  source?: { file?: string; animation?: string };
  timing?: { anticipation?: number; action?: number; follow_through?: number; recovery?: number };
  frames?: { path: string; sha256: string }[];
  fps?: number;
  hold?: number;
  derived_from?: { rig?: string; clip?: string; profile?: string };
}

const isNum = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v > 0;

/** Validates every rig/clip/motion record; other kinds pass through untouched. */
export function validateMotionRecords(items: MotionRecord[], profiles: string[] = []): void {
  const kindOf = new Map(items.map((i) => [i.id, i.kind]));
  for (const i of items) {
    if (i.kind === 'rig') {
      const p = i.provider;
      if (!p?.name || !p.version || !p.commit || !p.project?.path || !p.project.sha256) fail(`Rig ${i.id}: provider name/version/commit/project required.`);
      if (!i.layers?.length) fail(`Rig ${i.id}: layers required.`);
      if (!i.joints || !Object.keys(i.joints).length) fail(`Rig ${i.id}: joints required.`);
    } else if (i.kind === 'clip') {
      if (!CLIP_CATEGORIES.includes(i.category as (typeof CLIP_CATEGORIES)[number])) fail(`Clip ${i.id}: unknown category ${i.category}.`);
      if (!i.source?.file || !i.source.animation) fail(`Clip ${i.id}: source file and animation required.`);
      const t = i.timing;
      if (!t || ![t.anticipation, t.action, t.follow_through, t.recovery].every((v) => typeof v === 'number' && v >= 0)) {
        fail(`Clip ${i.id}: timing needs anticipation/action/follow_through/recovery (seconds).`);
      }
    } else if (i.kind === 'motion') {
      if (!i.frames?.length) fail(`Motion ${i.id}: frames required.`);
      if (!isNum(i.fps) || i.fps! > 60) fail(`Motion ${i.id}: fps must be in (0, 60].`);
      if (i.hold !== undefined && !(Number.isInteger(i.hold) && i.hold >= 1)) fail(`Motion ${i.id}: hold must be a whole number of output frames.`);
      const d = i.derived_from;
      if (!d?.rig || kindOf.get(d.rig) !== 'rig') fail(`Motion ${i.id}: derived_from.rig must name a rig.`);
      if (!d?.clip || kindOf.get(d.clip) !== 'clip') fail(`Motion ${i.id}: derived_from.clip must name a clip.`);
      if (d?.profile && profiles.length && !profiles.includes(d.profile)) fail(`Motion ${i.id}: unknown motion profile ${d.profile}.`);
    }
  }
}
