#!/usr/bin/env python3
"""Generate site/previews/plate/index.html (EN) and pt.html (PT-BR) from one template.
Static strings (masthead, title, table caption) are read from copy.json so first paint matches the live copy;
app.js re-applies the same copy at runtime. The table rows come from the same synthetic data as model.js."""
import json, pathlib, html, re
root = pathlib.Path(__file__).resolve().parent.parent
d = root / 'site/previews/plate'
copy = json.loads((d / 'copy.json').read_text(encoding='utf-8'))
model = (d / 'model.js').read_text(encoding='utf-8')
headers = re.search(r"HEADERS = \[(.*?)\]", model).group(1)
headers = [h.strip().strip("'") for h in headers.split("', '")]
rows_src = re.search(r"ROWS = Object.freeze\(\[(.*?)\]\.map", model, re.S).group(1)
rows = []
for m in re.finditer(r"\[(.*?)\]", rows_src):
    cells = []
    for c in re.findall(r"'[^']*'|\d+|null", m.group(1)):
        cells.append(None if c == 'null' else (c.strip("'") if c.startswith("'") else int(c)))
    rows.append(cells)
LET = 'ABCDEF'
e = html.escape

def table(c):
    th = ''.join(f'<th scope="col" data-ref="{LET[i]}1">{e(h)}</th>' for i, h in enumerate(headers))
    dup = {i for i in range(1, len(rows)) if rows[i] == rows[i - 1]}
    body = ''
    for i, r in enumerate(rows):
        tds = ''
        for j, v in enumerate(r):
            cls = ' class="num"' if j in (3, 5) else ''
            tds += f'<td{cls} data-ref="{LET[j]}{i + 2}">{"" if v is None else e(str(v))}</td>'
        dc = ' class="dup"' if i in dup else ''
        body += f'<tr data-row="{i + 2}"{dc}><th scope="row">{i + 2}</th>{tds}</tr>'
    widths = [7, 12, 21, 17, 15, 13, 15]
    cg = ''.join(f'<col style="width:{w}%">' for w in widths)
    return (f'<table id="sheet" class="sheet"><caption>{e(c["table_caption"])}</caption><colgroup>{cg}</colgroup>'
            f'<thead><tr><th scope="col"><span class="sr">#</span></th>{th}</tr></thead><tbody>{body}</tbody></table>')

TEMPLATE = (root / 'scripts/plate-template.html').read_text(encoding='utf-8')
for lang, name, other in (('en', 'index.html', 'pt.html'), ('pt', 'pt.html', 'index.html')):
    c = copy[lang]
    m = c['masthead']
    out = (TEMPLATE
           .replace('{{html_lang}}', 'en' if lang == 'en' else 'pt-BR')
           .replace('{{copy_lang}}', lang)
           .replace('{{other}}', other)
           .replace('{{other_lang}}', 'pt-BR' if lang == 'en' else 'en')
           .replace('{{wordmark}}', e(m['wordmark'])).replace('{{author}}', e(m['author'])).replace('{{github}}', e(m['github']))
           .replace('{{about}}', e(m['about'])).replace('{{engine}}', e(m['engine'])).replace('{{research}}', e(m['investigation']))
           .replace('{{lang_label}}', e(m['lang'])).replace('{{title}}', e(c['title'])).replace('{{hint}}', e(c['first_screen_hint']))
           .replace('{{dial_label}}', e(c['dial_label']))
           .replace('{{table}}', table(c)))
    (d / name).write_text(out, encoding='utf-8')
    print('wrote', name, len(out))
