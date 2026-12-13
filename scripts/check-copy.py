#!/usr/bin/env python3
"""Lint site/previews/start/copy.json against the phase 3 voice rulebook and length budget.
Usage: python3 scripts/check-copy.py [--write-deck]   (writes the report between markers in docs/phase3/copy-deck-v4.md)"""
import json, re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((root / 'site/previews/start/copy.json').read_text(encoding='utf-8'))

def flat(o, p=''):
    if isinstance(o, dict):
        for k, v in o.items(): yield from flat(v, f'{p}.{k}' if p else k)
    elif isinstance(o, list):
        for i, v in enumerate(o): yield from flat(v, f'{p}[{i}]')
    else: yield p, o

def words(s): return len(re.findall(r"[^\s]+", re.sub(r'\{[a-z]+\}', 'X', s)))

# (regex on key path, max words, beat)
BUDGET = [
 (r'^title$', 6, 'title'), (r'^captions\.', 8, 'caption'), (r'^merge_caption$', 8, 'merge'), (r'^refusal$', 10, 'refusal'),
 (r'^dial_aria$|^dial_value\.', 6, 'aria'),
 (r'^doubts\.\w+\.prompt$', 18, 'doubt prompt'), (r'^doubts\.\w+\.evidence$', 14, 'doubt evidence'),
 (r'^doubts\.\w+\.options\.', 3, 'option'), (r'^doubts\.\w+\.result\.', 12, 'result'),
 (r'^doubts\.\w+\.undo_name\.', 6, 'undo name'),
 (r'^work\.note$', 14, 'work note'), (r'^rail\.', 4, 'rail'),
 (r'^value\.', 8, 'value'), (r'^handoff\.text$', 20, 'handoff'), (r'^handoff\.(keep|cancel)$', 2, 'button'), (r'^handoff\.kept$', 12, 'kept'),
 (r'^work\.title$', 6, 'work title'), (r'^work\.steps(_asked)?\.\w+\.label$', 12, 'step label'), (r'^result\.', 10, 'result screen'), (r'^work\.ledger', 6, 'ledger'),
 (r'^why\.entries\[\d+\]\.principle$', 12, 'why principle'), (r'^why\.entries\[\d+\]\.moment$', 20, 'why moment'),
 (r'^case\.(lede|pairs\[\d+\]\.(demo|app))$', 60, 'case body'),
 (r'^about\.purpose$', 40, 'about purpose'), (r'^(about|case)\.provenance$', 25, 'provenance'),
 (r'^evidence\.', 6, 'evidence label'),
 (r'^investigation\.entries\[\d+\]\.finding$', 35, 'finding'), (r'^investigation\.not_items\[', 7, 'not-item'),
 (r'^close$', 2, 'button'), (r'^skip_link$', 5, 'skip'), (r'^why\.entries\[\d+\]\.why$', 16, 'why line'), (r'^why\.entries\[\d+\]\.cite$', 8, 'cite'), (r'^doubts\.\w+\.ref$', 12, 'ref'), (r'^work\.group_', 4, 'group'), (r'^masthead\.', 5, 'chrome'), (r'^live\.', 10, 'aria-live'),
]
BANNED = {'en': r"journey|landscape|tapestry|seamless|effortless|unlock|empower|leverage|robust|crucial|pivotal|intelligent|smart|magic|under the hood|dive in|let's|simply|\bjust\b|quickly|delve|showcas|underscore|testament|oops|uh-oh|welcome",
          'pt': r"jornada|paisagem|tapete|tapeçaria|fluida|sem costura|desbloque|potencializ|alavanc|robust|crucial|fundamental|inteligente|mágic|nos bastidores d|mergulh|vamos|simplesmente|rapidamente|ops\b|bem-vind|destarte|outrossim|doravante|vou estar|estaremos|cenário"}
NOTBUT = {'en': r"\bnot (just|only|merely)?\b.*\bbut\b|\bit'?s not\b|\brather than\b|\bno guessing", 'pt': r"\bnão (é )?(só|apenas|somente)?\b.*\bmas\b|\bem vez de\b|\bao invés de\b|\bmais do que\b"}
TRIAD = r"(?<![\w])(?!(?:[A-F]\d+, ))\b\w+(?: \w+){0,2}, \w+(?: \w+){0,2},? (?:and|or|e|ou) \w+(?: \w+){0,2}[.:]?$"

lines, fails = [], 0
def out(s=''): lines.append(s)
out('| Key | EN words | PT words | Budget | Status |'); out('|---|---:|---:|---:|---|')
en, pt = dict(flat(data['en'])), dict(flat(data['pt']))
if set(en) != set(pt):
    out(f'KEY MISMATCH: {sorted(set(en) ^ set(pt))}'); fails += 1
beat_tot = {}
for k in en:
    for rx, mx, beat in BUDGET:
        if re.search(rx, k):
            we, wp = words(en[k]), words(pt.get(k, ''))
            ok = we <= mx and wp <= mx
            if not ok: fails += 1
            beat_tot.setdefault(beat, [0, 0, 0]); b = beat_tot[beat]; b[0] += we; b[1] += wp; b[2] = max(b[2], mx)
            out(f'| `{k}` | {we} | {wp} | {mx} | {"ok" if ok else "OVER"} |'); break
out(); out('Placeholder parity (EN vs PT):')
bad = [k for k in en if sorted(re.findall(r'\{\w+\}', en[k])) != sorted(re.findall(r'\{\w+\}', pt.get(k, '')))]
out(', '.join(bad) if bad else 'ok'); fails += len(bad)
out(); out('Rule flags (word-level, em dash, semicolon, not-X-but-Y, triad):')
flags = []
for lang, d in (('en', en), ('pt', pt)):
    for k, v in d.items():
        if re.search(BANNED[lang], v, re.I): flags.append(f'{lang} `{k}` banned word: {v}')
        if re.search(NOTBUT[lang], v, re.I): flags.append(f'{lang} `{k}` not-X-but-Y: {v}')
        if re.search(TRIAD, v) and not re.search(r'Caio, Lia|Work, Friend|Trabalho, Amigos|et al\.', v) and not k.endswith('.ref') and not k.startswith('why.entries') : flags.append(f'{lang} `{k}` list/triad: {v}')
        if '—' in v or '–' in v: flags.append(f'{lang} `{k}` dash: {v}')
        if ';' in v: flags.append(f'{lang} `{k}` semicolon: {v}')
        if re.search(r'[!]|…|\.\.\.', v): flags.append(f'{lang} `{k}` exclamation/ellipsis: {v}')
        if lang == 'pt' and re.search(r'\b(tu|teu|tua)\b|\w+ando\b|\w+endo\b', v): flags.append(f'pt `{k}` tu/gerund check: {v}')
out('\n'.join(f'- {f}' for f in flags) if flags else 'none')
tot_dash = sum(v.count('—') for v in list(en.values()) + list(pt.values()) if isinstance(v, str))
out(); out(f'Em dashes in all copy: {tot_dash}. Failures (budget/parity/keys): {fails}.')
out(); out('Running word counts per beat (sum of all strings in the beat, EN / PT; budget is per string, shown as max):')
out('| Beat | EN total | PT total | Max per string |'); out('|---|---:|---:|---:|')
for b, (e, p, m) in beat_tot.items(): out(f'| {b} | {e} | {p} | {m} |')
# first screen: all chrome (worst case, everything visible) + title + first caption
fs = ['masthead.wordmark','masthead.author','masthead.about','masthead.github','masthead.lang','masthead.theme_dark','masthead.tagline','masthead.work','masthead.why','masthead.case','masthead.research','title','captions.raw']
fe, fp = sum(words(en[k]) for k in fs), sum(words(pt[k]) for k in fs)
out(); out(f'First screen (all chrome, title, first caption): EN {fe}, PT {fp}, budget 35.')
if fe > 35 or fp > 35: fails += 1
# primary path: what a visitor reads in one full run (longest variant of each)
def primary(d):
    def mx(prefix): return max(words(v) for kk, v in d.items() if kk.startswith(prefix))
    def sm(prefix): return sum(words(v) for kk, v in d.items() if kk.startswith(prefix))
    n = sum(words(d[k]) for k in ['title','captions.raw','merge_caption','refusal','rail.count.other','handoff.text','handoff.keep','result.counter','result.line'])
    for dk in ('birthday','city','person'):
        n += words(d[f'doubts.{dk}.prompt']) + words(d[f'doubts.{dk}.evidence']) + sm(f'doubts.{dk}.options.') + mx(f'doubts.{dk}.result.') 
    n += 1 + words(d['value.unit.other']) + mx('value.places.') + mx('value.march.')  # big number + unit + sentence
    return n
pe, pp = primary(en), primary(pt)
out(f'Primary path total (everything met in a full run: longest result, undo name, value variants; placeholders = 1 word): EN {pe}, PT {pp}, budget 120.')
if pe > 120 or pp > 120: fails += 1
# why / case totals
cw = lambda d: sum(words(v) for kk, v in d.items() if re.match(r'^case\.(lede|pairs\[\d+\]\.(demo|app))$', kk))
out(f'Case panel body words (excl. provenance): EN {cw(en)}, PT {cw(pt)}, budget 60.')
if cw(en) > 60 or cw(pt) > 60: fails += 1
# coordinate lint: no cell coordinates in primary strings (exempt: secondary evidence refs)
COORD = re.compile(r'\b[A-Z]{1,2}\d{1,3}\b')
EXEMPT = re.compile(r'^work\.steps|^investigation|^about|^why|^evidence|^doubts\.show_aria')
coord = [f'{l} `{k}`: {v}' for l, d in (('en', en), ('pt', pt)) for k, v in d.items() if COORD.search(v) and not (EXEMPT.search(k) and (k.endswith('.ref') or k.startswith('work.steps') and k.endswith('.ref')))]
out('Coordinate lint (primary strings): ' + ('; '.join(coord) if coord else 'ok'))
fails += len(coord)
# instruction lint: no imperative control labels
INSTR = re.compile(r'\b(drag|slide|tap|click|swipe|turn the|arraste|deslize|toque|clique)\b', re.I)
ins = [f'{l} `{k}`: {v}' for l, d in (('en', en), ('pt', pt)) for k, v in d.items() if INSTR.search(v)]
out('Instruction lint: ' + ('; '.join(ins) if ins else 'ok'))
fails += len(ins)
text = '\n'.join(lines)
print(text)
if '--write-deck' in sys.argv:
    deck = root / 'docs/phase3/copy-deck-v4.md'; s = deck.read_text(encoding='utf-8')
    block = f'<!-- REPORT:START -->\n```\n{text}\n```\n<!-- REPORT:END -->'
    s = re.sub(r'<!-- REPORT:START -->.*<!-- REPORT:END -->', lambda m: block, s, flags=re.S)
    deck.write_text(s, encoding='utf-8')
sys.exit(1 if fails else 0)
