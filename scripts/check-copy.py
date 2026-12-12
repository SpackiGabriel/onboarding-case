#!/usr/bin/env python3
"""Lint site/previews/plate/copy.json against the phase 3 voice rulebook and length budget.
Usage: python3 scripts/check-copy.py [--write-deck]   (writes the report between markers in docs/phase3/copy-deck.md)"""
import json, re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((root / 'site/previews/plate/copy.json').read_text(encoding='utf-8'))

def flat(o, p=''):
    if isinstance(o, dict):
        for k, v in o.items(): yield from flat(v, f'{p}.{k}' if p else k)
    elif isinstance(o, list):
        for i, v in enumerate(o): yield from flat(v, f'{p}[{i}]')
    else: yield p, o

def words(s): return len(re.findall(r"[^\s]+", re.sub(r'\{[a-z]+\}', 'X', s)))

# (regex on key path, max words, beat)
BUDGET = [
 (r'^title$', 6, 'title'), (r'^first_screen_hint$', 10, 'hint'), (r'^readout\.', 8, 'readout'),
 (r'^decoy_refused$', 8, 'decoy'), (r'^doubts\.\w+\.prompt$', 18, 'doubt prompt'),
 (r'^doubts\.\w+\.options\.', 3, 'option'), (r'^doubts\.\w+\.result\.', 12, 'result'),
 (r'^overlay_note$', 14, 'overlay note'), (r'^result_line$|^handoff\.kept$', 12, 'result screen'),(r'^engine_room\.steps', 8, 'step label'),(r'^engine_room\.ledger', 6, 'ledger'),
 (r'^handoff\.(keep|cancel)$', 2, 'button'), (r'^about\.purpose$', 40, 'about purpose'),
 (r'^about\.provenance$', 25, 'provenance'), (r'^evidence\.', 6, 'evidence label'),
 (r'^investigation\.entries\[\d+\]\.finding$', 35, 'finding'), (r'^investigation\.not_items\[', 6, 'not-item'),
 (r'^engine_room\.close$|^about\.close$', 2, 'button'), (r'^masthead\.', 3, 'chrome'),
 (r'^dial_aria$', 20, 'aria'), (r'^live\.', 10, 'aria-live'), (r'^answer\.template$', 20, 'answer'),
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
        if re.search(TRIAD, re.sub(r'\b[A-F]\d+\b','REF',v)) and not re.search(r'REF, REF',re.sub(r'\b[A-F]\d+\b','REF',v)): flags.append(f'{lang} `{k}` list/triad: {v}')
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
# first screen: chrome at load + title + hint + dial label
fs = ['masthead.wordmark', 'masthead.author', 'masthead.github', 'masthead.about', 'masthead.lang', 'masthead.theme_dark', 'title', 'first_screen_hint', 'dial_label']
fe, fp = sum(words(en[k]) for k in fs), sum(words(pt[k]) for k in fs)
out(); out(f'First screen (wordmark, author, GitHub, About, lang, one theme label, title, hint, dial label): EN {fe}, PT {fp}, budget 35.')
if fe > 35 or fp > 35: fails += 1
# primary path: title+hint+readouts(3)+columns(6)+decoy+3 prompts+3 options max set+3 results (longest)+overlay+answer
prim = ['title', 'first_screen_hint', 'readout.columns', 'readout.rows', 'readout.owners', 'decoy_refused', 'overlay_note', 'answer.template'] + [f'doubts.{d}.prompt' for d in ('fee', 'due', 'owner')] + [f'columns.{c}' for c in 'ABCDEF']
def primary(d):
    n = sum(words(d[k]) for k in prim)
    for dk in ('fee', 'due', 'owner'):
        n += sum(words(v) for kk, v in d.items() if kk.startswith(f'doubts.{dk}.options.'))
        n += max(words(v) for kk, v in d.items() if kk.startswith(f'doubts.{dk}.result.'))
    return n + words(d['result_line']) + words(d['handoff.keep'])
pe, pp = primary(en), primary(pt)
out(f'Primary path total (everything met in a full run, longest result per doubt, placeholders = 1 word): EN {pe}, PT {pp}, budget 120.')
if pe > 120 or pp > 120: fails += 1
text = '\n'.join(lines)
print(text)
if '--write-deck' in sys.argv:
    deck = root / 'docs/phase3/copy-deck.md'; s = deck.read_text(encoding='utf-8')
    block = f'<!-- REPORT:START -->\n```\n{text}\n```\n<!-- REPORT:END -->'
    s = re.sub(r'<!-- REPORT:START -->.*<!-- REPORT:END -->', lambda m: block, s, flags=re.S)
    deck.write_text(s, encoding='utf-8')
sys.exit(1 if fails else 0)
