"""V3 2D editorial opening props: estimated-timeline.json -> Remotion props for CCCostcoOpenV3 (outside production gates).
The composition is fixed at 540 frames (first 18 s); words after that are passed but never shown.

    python -X utf8 build_v3_props.py <out props.json>
"""
import json, pathlib, sys

H = pathlib.Path(__file__).resolve().parent
tl = json.loads((H.parent / 'estimated-timeline.json').read_text(encoding='utf-8'))
props = {
    'layout': 'vertical',
    'words': [{k: w[k] for k in ('w', 'start', 'end')} for w in tl['words']],
    'tailSeconds': 0.6,
}
pathlib.Path(sys.argv[1]).write_text(json.dumps(props, ensure_ascii=False) + '\n', encoding='utf-8')
print('words', len(props['words']), '-> 540 frames')
