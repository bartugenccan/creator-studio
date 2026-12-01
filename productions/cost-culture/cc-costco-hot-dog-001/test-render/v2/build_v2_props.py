"""V2 test render props: estimated-timeline.json -> Remotion props for CCCostcoPilotV2 (outside production gates).
`blocks` only feeds visualContext (data blocks with claim ids); the component ignores it.

    python -X utf8 build_v2_props.py <out props.json>
"""
import json, math, pathlib, sys

H = pathlib.Path(__file__).resolve().parent
tl = json.loads((H.parent / 'estimated-timeline.json').read_text(encoding='utf-8'))
W, FPS, TAIL = tl['words'], 30, 0.6
frame = lambda s: math.floor(s * FPS + 0.5)
body = frame(W[-1]['end'] + TAIL)
props = {
    'layout': 'vertical',
    'words': [{k: w[k] for k in ('w', 'start', 'end')} for w in W],
    'tailSeconds': TAIL,
    'durationInFrames': body + 60,
    'blocks': [{'kind': 'DocumentHighlight', 'props': {'claimId': 'C7'}}, {'kind': 'SourceStamp', 'props': {'claimId': 'C1'}}],
}
pathlib.Path(sys.argv[1]).write_text(json.dumps(props, ensure_ascii=False) + '\n', encoding='utf-8')
print('body', body, 'frames, total', body + 60)
