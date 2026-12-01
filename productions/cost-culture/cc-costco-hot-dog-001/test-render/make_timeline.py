"""Tek seferlik: script.v6.md -> TAHMİNİ kelime zaman çizelgesi (anlatımsız test render'ı).
Transkripsiyon DEĞİLDİR; Whisper ya da ses kaydı kullanılmaz. Süre hece ağırlığı + noktalama esinden tahmin edilir."""
import hashlib, json, pathlib, re

HERE = pathlib.Path(__file__).resolve().parent
SCRIPT = HERE.parent / 'script.v6.md'
TARGET_END = 53.4          # son kelimenin bitişi (sn); +0.6 kuyruk = 54 sn gövde
LEAD = 0.15
# konuşulan biçimin hece sayısı (script `say` notları)
SPOKEN = {'$1.50': 5, '1985': 5, '2025': 5, '2018': 4, "U.S.": 2, "Costco's": 2}
raw = SCRIPT.read_bytes()
sections, cur = [], None
for line in raw.decode('utf-8').split('---', 2)[2].splitlines():
    s = line.strip()
    if s.startswith('## '):
        cur = {'name': s[3:], 'lines': []}; sections.append(cur)
    elif cur and s and not s.startswith('<!--') and not s.startswith('['):
        cur['lines'].append(s)

def syllables(w):
    k = w.strip('.,?!:;"')
    if w.rstrip(',?!:;') in SPOKEN: return SPOKEN[w.rstrip(',?!:;')]
    if k in SPOKEN: return SPOKEN[k]
    k = re.sub(r"[^a-z]", '', k.lower())
    n = len(re.findall(r'[aeiouy]+', k))
    if k.endswith('e') and not k.endswith(('le', 'ee')) and n > 1: n -= 1
    return max(1, n)

items = []   # (word, section_index, speech_units, pause_after_seconds)
for si, sec in enumerate(sections):
    for li, line in enumerate(sec['lines']):
        toks = line.split()
        for wi, w in enumerate(toks):
            pause = 0.0
            if w.endswith(('.', '?', '!')) and w != 'U.S.': pause = 0.34
            elif w.endswith(','): pause = 0.14
            last_of_section = li == len(sec['lines']) - 1 and wi == len(toks) - 1
            if last_of_section: pause = 0.55
            if w == 'Why?': pause = 0.5
            if line.startswith('To me') and last_of_section is False and wi == len(toks) - 1: pause = 0.65
            items.append((w, si, syllables(w) * 0.8 + 0.55, pause))
# dramatik es: "To me" cümlesinden önce
for i, (w, si, u, p) in enumerate(items):
    if i + 1 < len(items) and items[i + 1][0] == 'To' and items[i + 2][0] == 'me,': items[i] = (w, si, u, 0.75)
items[-1] = items[-1][:3] + (0.0,)
pauses = sum(p for *_, p in items)
unit = (TARGET_END - LEAD - pauses) / sum(u for _, _, u, _ in items)
t, words, bounds = LEAD, [], {}
for i, (w, si, u, p) in enumerate(items):
    d = u * unit
    words.append({'w': w, 'start': round(t, 3), 'end': round(t + d, 3)})
    bounds.setdefault(si, [i, i])[1] = i
    t += d + p
out = {
    'kind': 'ESTIMATED_TIMELINE_NOT_A_TRANSCRIPTION',
    'estimated': True,
    'source': 'script.v6.md (metin); ses kaydı ve Whisper kullanılmadı',
    'script_sha256': hashlib.sha256(raw).hexdigest(),
    'method': f'hece ağırlığı + noktalama esi; son kelime {TARGET_END} sn; {unit:.4f} sn/birim',
    'word_count': len(words),
    'sections': [{'name': sections[k]['name'], 'from': v[0], 'to': v[1]} for k, v in sorted(bounds.items())],
    'words': words,
}
(HERE / 'estimated-timeline.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')
idx = '\n'.join(f"{s['name']}: " + ' '.join(f"{i}:{words[i]['w']}@{words[i]['start']:.1f}" for i in range(s['from'], s['to'] + 1)) for s in out['sections'])
print(len(words), 'kelime; gövde', words[-1]['end'] + 0.6, 'sn;', round(len(words) / (words[-1]['end'] / 60)), 'wpm\n' + idx)
