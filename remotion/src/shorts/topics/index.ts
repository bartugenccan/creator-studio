/** Konu kaydı: short.json `id` → sahne modülü. Yeni konu = topics/<id>/ + buraya bir satır. */
import type { TopicModule } from '../scene';
import { SewingMachineScene } from './beat-explainers-sewing-machine-001/Scene';
import { anchors as sewingAnchors } from './beat-explainers-sewing-machine-001/mechanics';

export const TOPICS: Record<string, TopicModule> = {
  'beat-explainers-sewing-machine-001': {
    Scene: SewingMachineScene,
    anchors: sewingAnchors,
    focusGroups: {
      needle: ['needle', 'presser', 'threads', 'fabric', 'plate'],
      hook: ['hook', 'bobbin', 'threads', 'bed'],
      takeup: ['takeup', 'tension', 'guides', 'threads', 'head'],
      feed: ['feed', 'fabric', 'plate', 'lock'],
      lock: ['lock', 'fabric', 'threads', 'needle'],
    },
    xray: { feed: ['fabric', 'presser'] },
  },
};
