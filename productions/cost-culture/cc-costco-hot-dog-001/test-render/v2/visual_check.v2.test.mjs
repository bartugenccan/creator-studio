// Tek seferlik: kit yerleşim ölçümü test props'uyla (cs qc visual'in kural kodu; qc/ ve kapı kaydı YAZMAZ).
//   node visual_check.test.mjs <props.json> <publicDir> <probe.json> <rapor.json>
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { analyzeVisual, parseIntents, visualContext } from '../../../../../tools/src/visualqc.ts';

const [propsFile, publicDir, probeFile, out] = process.argv.slice(2).map((p) => resolve(p));
const repoRoot = resolve(import.meta.dirname, '../../../../..');
const comp = 'CCCostcoPilotV2';
const r = spawnSync(process.execPath, ['scripts/cc-layout-probe.mjs', publicDir, probeFile, '--props', propsFile, comp], { cwd: resolve(repoRoot, 'remotion'), encoding: 'utf8' });
const probe = JSON.parse(readFileSync(probeFile, 'utf8'))[comp];
if (!probe) throw new Error(r.stderr);
const props = JSON.parse(readFileSync(propsFile, 'utf8'));
const intents = parseIntents(JSON.parse(readFileSync(resolve(import.meta.dirname, 'motion-intents.v2.test.json'), 'utf8')));
const res = analyzeVisual(probe, visualContext({ repoRoot }, props, 30), intents);
writeFileSync(out, JSON.stringify({ kind: 'V2 TEST RENDER layout check - not cs qc visual, no gate record', frames: probe.durationInFrames, ...res }, null, 1) + '\n');
for (const f of res.findings) console.log(f.severity, JSON.stringify(f).slice(0, 220));
console.log('advisory', res.advisory.length, '| intents', JSON.stringify(res.intents).slice(0, 900));
