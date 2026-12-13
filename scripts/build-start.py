#!/usr/bin/env python3
"""Generate site/previews/start/index.html (EN) and pt.html (PT-BR). Static strings come from copy.json so the first paint
matches the live copy; app.js re-applies the same copy at runtime. The noscript table comes from model.js's synthetic rows."""
import json, pathlib, html, re, subprocess
root = pathlib.Path(__file__).resolve().parent.parent
d = root / 'site/previews/start'
copy = json.loads((d / 'copy.json').read_text(encoding='utf-8'))
e = html.escape
rows = json.loads(subprocess.run(['node', '-e', "import('./site/previews/start/model.js').then(m=>console.log(JSON.stringify(m.ROWS)))"], cwd=root, capture_output=True, text=True, check=True).stdout)

def table(c):
    h = c['table_headers']
    th = ''.join(f'<th scope="col">{e(h[k])}</th>' for k in ['name', 'email', 'phone', 'city', 'birthday', 'group'])
    body = ''.join('<tr>' + ''.join(f'<td>{"" if v is None else e(v)}</td>' for v in r) + '</tr>' for r in rows)
    return f'<table class="nojs"><caption>{e(c["table_caption"])}</caption><thead><tr>{th}</tr></thead><tbody>{body}</tbody></table>'

TEMPLATE = r'''<!doctype html>
<html lang="{{html_lang}}" data-copy="{{copy_lang}}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{{wordmark}} · {{title}}</title>
<meta name="color-scheme" content="dark light">
<meta name="robots" content="noindex">
<link rel="alternate" hreflang="{{other_lang}}" href="{{other}}">
<link rel="preload" href="fonts/bigshoulders.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<script>try{var t=localStorage.getItem('unfold-start-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}</script>
<link rel="stylesheet" href="start.css">
<noscript><style>html,body{overflow:auto!important;height:auto!important}#sand,.marks,.draw,.dial,#raw,.over,.rail{display:none!important}.nojs{display:table!important;margin:16px}</style></noscript>
</head>
<body data-view="plate">
<div class="raw" id="raw" aria-hidden="true"></div>
<canvas id="sand" aria-hidden="true"></canvas>
<a class="skip" id="skip" href="#doubt">{{skip}}</a>
<main id="stage">
  <h1 id="title" class="sr">{{title}}</h1>
  <div class="marks" id="marks"><ol id="m-cols"></ol><ol id="m-rows"></ol><ol id="m-ppl"></ol><ol id="m-cells"></ol><ol id="m-guess"></ol></div>
  <svg class="draw" id="draw" aria-hidden="true"><g id="sheet-grid" class="sheet-grid"><path id="grid-columns" pathLength="1"/><path id="grid-rows" pathLength="1"/></g><line id="g-line" class="gdash"/><g id="g-x" class="gx"><line/><line/></g><line id="strike" class="strike"/><rect id="ring" class="ring" hidden/><path id="leader" class="leader" hidden/></svg>
  <ul class="rail" id="rail" aria-label="{{rail_aria}}"></ul>
  <p class="raw-cap" id="rawcap" hidden></p>
  <fieldset class="doubt over" id="doubt" hidden><legend id="doubt-q"></legend><p class="ev" id="doubt-ev"></p><div class="opts" id="opts"></div><details class="ref" id="doubt-ref"><summary></summary><p></p></details></fieldset>
  <p class="ack over" id="ack" hidden></p>
  <section class="result over" id="result" hidden aria-labelledby="res-n">
    <p class="big"><strong class="num" id="res-n"></strong> <span id="res-u"></span></p>
    <p class="sent" id="res-s"></p>
    <div class="principle"><p class="count" id="res-c"></p><p class="line" id="res-l"></p></div>
    <div class="acts"><button type="button" class="primary" id="r-why"></button><div class="acts2"><button type="button" class="link" id="r-work"></button><button type="button" class="quiet" id="h-keep"></button></div></div>
    <p class="kept" id="offer-t"></p>
  </section>
  <div class="dial" id="dial">
    <div class="track" id="track">
      <div class="rule"></div><div id="stops"></div><div id="ghosts"></div>
      <div class="knob" id="knob"></div>
      <input id="freq" type="range" min="0" max="100" step="1" value="12">
    </div>
    <div class="ticks" id="ticks"></div>
  </div>
</main>
<header class="mast">
  <span class="brand"><span class="mk">{{wordmark}}</span><span class="tagl" id="tagline">{{tagline}}</span></span>
  <span class="sp"></span>
  <button type="button" id="b-motion" aria-label="{{motion_pause}}" title="{{motion_pause}}"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path class="pause-icon" d="M9 5v14M15 5v14"/><path class="play-icon" d="M9 5l10 7-10 7Z"/></svg></button>
  <button type="button" id="b-more" popovertarget="more" aria-expanded="false" aria-label="{{more}}">&middot;&middot;&middot;</button>
  <div id="more" popover>
    <button type="button" id="b-work" aria-haspopup="dialog">{{work}}</button>
    <button type="button" id="b-why" aria-haspopup="dialog">{{why}}</button>
    <button type="button" id="b-case" aria-haspopup="dialog">{{case}}</button>
    <button type="button" id="b-research" aria-haspopup="dialog">{{research}}</button>
    <button type="button" id="b-about" aria-haspopup="dialog">{{about}}</button>
    <a class="gh" href="https://github.com/SpackiGabriel/onboarding-case" rel="noopener">{{github}}</a>
    <a class="lang" href="{{other}}" hreflang="{{other_lang}}" lang="{{other_lang}}">{{lang_label}}</a>
    <button type="button" id="b-theme"></button>
  </div>
</header>
<div class="live sr" id="live" role="status" aria-live="polite"></div>
<noscript>{{table}}</noscript>
<dialog id="panel" aria-labelledby="panel-h" closedby="any"><div class="pbox">
  <header class="phead"><h1 id="panel-h" class="sr"></h1><form method="dialog"><button value="close" id="panel-close"></button></form></header>
  <div role="tablist" id="tabs" aria-label="{{title}}"></div>
  <div id="tp-work" role="tabpanel" aria-labelledby="tab-work" hidden></div>
  <div id="tp-why" role="tabpanel" aria-labelledby="tab-why" hidden></div>
  <div id="tp-case" role="tabpanel" aria-labelledby="tab-case" hidden></div>
  <div id="tp-research" role="tabpanel" aria-labelledby="tab-research" hidden></div>
</div></dialog>
<dialog id="about" aria-labelledby="about-h" closedby="any"><form method="dialog" class="pbox">
  <h1 id="about-h"></h1><p id="about-purpose"></p><p id="about-author"></p><p id="about-comp"></p><p id="about-prov"></p>
  <div class="acts2"><a id="about-repo" href="https://github.com/SpackiGabriel/onboarding-case" rel="noopener"></a><button value="close" id="about-close" autofocus></button></div>
</form></dialog>
<script type="module" src="app.js"></script>
</body>
</html>
'''
for lang, name, other in (('en', 'index.html', 'pt.html'), ('pt', 'pt.html', 'index.html')):
    c = copy[lang]; m = c['masthead']
    out = (TEMPLATE.replace('{{html_lang}}', 'en' if lang == 'en' else 'pt-BR').replace('{{copy_lang}}', lang)
           .replace('{{other}}', other).replace('{{other_lang}}', 'pt-BR' if lang == 'en' else 'en').replace('{{lang_label}}', e(m['lang']))
           .replace('{{wordmark}}', e(m['wordmark'])).replace('{{title}}', e(c['title'])).replace('{{tagline}}', e(m['tagline'])).replace('{{skip}}', e(c['skip_link'])).replace('{{work}}', e(m['work'])).replace('{{why}}', e(m['why']))
           .replace('{{case}}', e(m['case'])).replace('{{research}}', e(m['research'])).replace('{{about}}', e(m['about'])).replace('{{github}}', e(m['github']))
           .replace('{{motion_pause}}', e(m['motion_pause'])).replace('{{more}}', e(' · '.join([m['why'], m['case'], m['research'], m['about']]))).replace('{{rail_aria}}', e(c['rail']['list_aria'])).replace('{{table}}', table(c)))
    (d / name).write_text(out, encoding='utf-8'); print('wrote', name, len(out))
