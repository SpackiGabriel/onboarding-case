"""Generate the review gallery (EN index.html, PT-BR pt.html). Content lives here so both languages stay in parity."""
import pathlib
OUT=pathlib.Path(__file__).resolve().parents[1]/'site/previews'
C={'en':{
 'lang':'en','title':'Unfold — creative review','kicker':'Review gallery · three directions · not approved',
 'h1':'Unfold, three ways.','lead':'Three working prototypes of one idea: a person’s own spreadsheet already has a structure, so show it before asking for an account. Each uses the same synthetic rent roll and the same four doubts, but a different artistic world. Open one, try its defining interaction, then tell me which to build.',
 'other':'Português','otherhref':'pt.html','open':'Open (EN)','openpt':'Abrir (PT-BR)','mob':'Mobile',
 'items':[
  ('plate','00','Quiet — the plate is the page','Phase 3 of the Chladni direction. One thing asks for your attention at a time; everything the system decided without you is one key away. The title is written in sand, a refused column is drawn, not announced, and Show the work lays the real sheet under the sand with a ledger counted from the code.','WebGL2 particle sim · full-bleed plate · Big Shoulders, Newsreader, Plex Mono','The recommended direction, rebuilt from the research and four rounds of blind critique. Not approved. Weakest on: real-GPU performance (untested), PT-BR native read, the save moment.'),
  ('chladni','01','Chladni plate (phase 2)','Sweep a frequency dial. Sand settles into the real columns, rows and owners of the sheet; grains that will not settle are the genuinely uncertain cells, and only those are asked of you.','WebGL2 particle sim · Big Shoulders, Newsreader, Plex Mono','Strongest interaction and originality in blind critique; weakest on light theme and mobile density.'),
  ('darkroom','02','Darkroom','Hold the dial and the sheet develops like a print, certain rows first. Rows that fail a deterministic check stay in the fog until you answer.','WebGL fog shader over a real table · Instrument Serif, Plex Mono','Most distinctive object (the print). Layout around it needed the most repair; mobile is the open risk.'),
  ('sentence','03','Weighted sentence','The sheet folds into one sentence. Type weight shows what answers your question; each doubtful phrase links to its source cells and resolves from hesitant to bold.','Variable-font CSS, View Transitions · Archivo, Martian Mono','Best single idea in the room, least cinematic; reads more like a form once you start answering.')],
 'how':'How these were made','howp':'Each prototype was built by an isolated producer agent in its own git worktree, then shown as screenshots only to a separate critic that saw no rationale or code. Scores are that critic’s weighted rubric (originality 30, composition 30, five-second clarity 20, craft 10, memorability 10). They are supporting evidence for my judgment, not a result and not a user study.',
 'scores':'Last blind critic scores','honest':'What is real here','honestp':'Everything on screen is a demonstration on independently invented synthetic data. No upload, no account, no analytics. Psychology findings in each Investigation panel are cited with their evidence strength; nothing here is a measured improvement in onboarding.',
 'old':'Round 1 previews (rejected)','oldh':'round1.html','repo':'Source on GitHub','by':'Gabriel Spacki'},
'pt':{
 'lang':'pt-BR','title':'Unfold — revisão criativa','kicker':'Galeria de revisão · três direções · não aprovadas',
 'h1':'Unfold, de três jeitos.','lead':'Três protótipos funcionais de uma mesma ideia: a planilha de uma pessoa já tem estrutura, então mostre-a antes de pedir uma conta. Todos usam a mesma planilha sintética e as mesmas quatro dúvidas, mas em mundos artísticos diferentes. Abra um, teste a interação central e me diga qual construir.',
 'other':'English','otherhref':'index.html','open':'Open (EN)','openpt':'Abrir (PT-BR)','mob':'Mobile',
 'items':[
  ('plate','00','Quiet — a placa é a página','Fase 3 da direção Chladni. Uma coisa por vez pede sua atenção; tudo o que o sistema decidiu sem você está a uma tecla de distância. O título é escrito em areia, uma coluna recusada é desenhada e não anunciada, e Ver bastidores põe a planilha real sob a areia, com um registro contado a partir do código.','Simulação de partículas WebGL2 · placa em tela cheia · Big Shoulders, Newsreader, Plex Mono','A direção recomendada, reconstruída a partir da pesquisa e de quatro rodadas de crítica cega. Não aprovada. Pontos fracos: desempenho em GPU real (não testado), revisão por falante nativo de PT-BR, o momento de salvar.'),
  ('chladni','01','Placa de Chladni (fase 2)','Varra um dial de frequência. A areia assenta nas colunas, linhas e donos reais da planilha; os grãos que não assentam são as células realmente incertas, e só elas vão para você.','Simulação de partículas WebGL2 · Big Shoulders, Newsreader, Plex Mono','Maior interação e originalidade na crítica cega; mais fraco no tema claro e na densidade mobile.'),
  ('darkroom','02','Câmara escura','Segure o dial e a planilha revela como uma cópia, linhas certas primeiro. Linhas que falham numa checagem determinística ficam na névoa até você responder.','Shader de névoa em WebGL sobre uma tabela real · Instrument Serif, Plex Mono','Objeto mais distintivo (a cópia). O layout em volta exigiu mais reparo; o mobile é o risco em aberto.'),
  ('sentence','03','Frase ponderada','A planilha se dobra em uma frase. O peso da fonte mostra o que responde sua pergunta; cada trecho duvidoso aponta para suas células de origem e passa de hesitante a negrito.','CSS com fonte variável, View Transitions · Archivo, Martian Mono','Melhor ideia isolada, menos cinematográfica; parece um formulário quando você começa a responder.')],
 'how':'Como foram feitos','howp':'Cada protótipo foi construído por um agente produtor isolado em seu próprio worktree git, e mostrado apenas como capturas de tela a um crítico separado, que não viu justificativas nem código. As notas são a rubrica ponderada desse crítico (originalidade 30, composição 30, clareza em cinco segundos 20, acabamento 10, memorabilidade 10). São evidência de apoio ao meu julgamento, não um resultado nem um estudo com usuários.',
 'scores':'Últimas notas do crítico cego','honest':'O que é real aqui','honestp':'Tudo na tela é uma demonstração com dados sintéticos inventados de forma independente. Sem upload, sem conta, sem analytics. As descobertas de psicologia em cada painel de Investigação trazem a força da evidência; nada aqui é uma melhora medida de onboarding.',
 'old':'Prévias da rodada 1 (rejeitadas)','oldh':'round1.html','repo':'Código no GitHub','by':'Gabriel Spacki'}}
SCORES=pathlib.Path(__file__).with_name('gallery-scores.json')
import json; S=json.loads(SCORES.read_text()) if SCORES.exists() else {}
CSS="""<style>
:root{color-scheme:dark;--bg:#0b0b0c;--fg:#ece6d6;--dim:#9a9484;--ac:#ff5a36;--rule:#2a2824}
*{box-sizing:border-box}html{background:var(--bg)}body{margin:0;color:var(--fg);font:1rem/1.55 'Iowan Old Style','Palatino Linotype',Palatino,Georgia,serif}
a{color:inherit}a:focus-visible{outline:2px solid var(--ac);outline-offset:3px}
.skip{position:absolute;left:-999px}.skip:focus{left:1rem;top:1rem;background:var(--fg);color:var(--bg);padding:.5rem}
header,main,footer{max-width:78rem;margin:auto;padding:0 clamp(1.1rem,4vw,3rem)}
.bar{display:flex;justify-content:space-between;gap:1rem;padding-top:1.4rem;font:.8rem/1.4 ui-monospace,Menlo,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--dim)}
h1{font:800 clamp(2.8rem,8vw,6.2rem)/.9 'Arial Narrow','Helvetica Neue',Impact,sans-serif;letter-spacing:-.02em;margin:clamp(1.2rem,3vw,2rem) 0 1rem;text-transform:uppercase}
h1 em{color:var(--ac);font-style:normal}
.lead{max-width:44rem;font-size:clamp(1rem,1.6vw,1.2rem);color:#d9d2c0}
.work{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:clamp(1.2rem,3vw,3rem);align-items:start;border-top:1px solid var(--rule);padding:clamp(1.5rem,3vw,2.5rem) 0}
.shots{display:grid;grid-template-columns:3fr 1fr;gap:.8rem;align-items:end}
.shots img{display:block;width:100%;height:auto;border:1px solid var(--rule);background:#111}
.n{font:.8rem ui-monospace,Menlo,monospace;color:var(--ac);letter-spacing:.1em}
h2{font:800 clamp(2rem,4.5vw,3.6rem)/.95 'Arial Narrow','Helvetica Neue',Impact,sans-serif;text-transform:uppercase;margin:.3rem 0 .8rem}
.tech{font:.8rem/1.5 ui-monospace,Menlo,monospace;color:var(--dim)}
.go{display:flex;gap:.7rem;flex-wrap:wrap;margin:1.1rem 0}
.go a{display:inline-block;padding:.7rem 1.1rem;border:1px solid var(--fg);text-decoration:none;font:600 .85rem ui-monospace,Menlo,monospace;letter-spacing:.04em}
.go a:first-child{background:var(--ac);border-color:var(--ac);color:#0b0b0c}.go a:hover{background:var(--fg);color:var(--bg);border-color:var(--fg)}
.verdict{border-left:3px solid var(--ac);padding-left:.9rem;color:#cfc8b6}
.score{font:.8rem ui-monospace,Menlo,monospace;color:var(--dim)}
section.plain{border-top:1px solid var(--rule);padding:clamp(2rem,5vw,3.5rem) 0;display:grid;grid-template-columns:1fr 2fr;gap:2rem}
section.plain h3{font:700 1.3rem 'Arial Narrow',Impact,sans-serif;text-transform:uppercase;margin:0}
footer{padding-bottom:3rem;font:.85rem ui-monospace,Menlo,monospace;color:var(--dim);display:flex;gap:1.5rem;flex-wrap:wrap}
@media(max-width:760px){.work,section.plain{grid-template-columns:1fr}.shots{grid-template-columns:2fr 1fr}}
</style>"""
def page(k):
  c=C[k]; items=''
  for slug,n,name,desc,tech,verdict in c['items']:
    sc=S.get(slug,'')
    items+=f"""<article class="work"><div class="shots"><a href="{slug}/{'index' if k=='en' else 'pt'}.html" aria-label="{name}"><img src="assets/{slug}-d.jpg" width="1440" height="900" alt="{name} — desktop" loading="lazy"></a><img src="assets/{slug}-m.jpg" width="390" height="844" alt="{name} — {c['mob']}" loading="lazy"></div>
<div><span class="n">{n}</span><h2>{name}</h2><p>{desc}</p><p class="tech">{tech}</p><p class="verdict">{verdict}</p><p class="score">{c['scores']}: {sc}</p><div class="go"><a href="{slug}/index.html">{c['open']}</a><a href="{slug}/pt.html">{c['openpt']}</a></div></div></article>"""
  return f"""<!doctype html><html lang="{c['lang']}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>{c['title']}</title>{CSS}</head><body><a class="skip" href="#main">Skip</a>
<header><div class="bar"><span>{c['kicker']}</span><span><a href="{c['otherhref']}" hreflang="{'pt-BR' if k=='en' else 'en'}">{c['other']}</a> · <a href="https://github.com/SpackiGabriel/onboarding-case">{c['repo']} ↗</a></span></div><h1>Unfold,<br><em>{c['h1'].split(',')[1].strip() if ',' in c['h1'] else c['h1']}</em></h1><p class="lead">{c['lead']}</p></header>
<main id="main">{items}<section class="plain"><h3>{c['how']}</h3><p>{c['howp']}</p></section><section class="plain"><h3>{c['honest']}</h3><p>{c['honestp']}</p></section></main>
<footer><span>{c['by']}</span><a href="{c['oldh']}">{c['old']}</a></footer></body></html>"""
(OUT/'index.html').write_text(page('en')); (OUT/'pt.html').write_text(page('pt'))
print('gallery written')
