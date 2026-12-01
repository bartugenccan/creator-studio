"""Tek seferlik: scene-list.test.json + estimated-timeline.json -> Remotion props (anlatımsız test render'ı).
`cs scene-props` bilinçli olarak kullanılmaz: o yalnız gerçek words.json kabul eder.

    python build_test_props.py <çıktı props.json>
"""
import json, math, pathlib, sys

H = pathlib.Path(__file__).resolve().parent
tl = json.loads((H / 'estimated-timeline.json').read_text(encoding='utf-8'))
sl = json.loads((H / 'scene-list.test.json').read_text(encoding='utf-8'))
W, FPS, TAIL = tl['words'], 30, 0.6
frame = lambda s: math.floor(s * FPS + 0.5)
total = frame(W[-1]['end'] + TAIL)
start_of = lambda i: 0 if i == 0 else frame(W[i]['start'])
end_of = lambda i: total if i + 1 >= len(W) else frame(W[i + 1]['start'])
blocks = []
for b in sl['blocks']:
    d = b.pop('delayFrames', 0)
    if d:
        sp = b.pop('span')
        b['start'], b['end'] = start_of(sp['from']) + d, end_of(sp['to'])
    blocks.append(b)
props = {**sl, 'blocks': blocks, 'words': [{k: w[k] for k in ('w', 'start', 'end')} for w in W], 'tailSeconds': TAIL, 'durationInFrames': total}
pathlib.Path(sys.argv[1]).write_text(json.dumps(props, ensure_ascii=False) + '\n', encoding='utf-8')
print('props:', len(blocks), 'blok,', total, 'kare gövde')
