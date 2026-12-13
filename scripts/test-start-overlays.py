#!/usr/bin/env python3
"""Focus on annotations, mask release, actual label overlap, and immediate controls."""
import json, os, pathlib, subprocess
from playwright.sync_api import sync_playwright

ROOT=pathlib.Path(__file__).resolve().parents[1]
out=ROOT/'artifacts/motion-v42-overlay';out.mkdir(parents=True,exist_ok=True)
server=subprocess.Popen(['node','scripts/serve.mjs'],cwd=ROOT,env={**os.environ,'PORT':'0'},stdout=subprocess.PIPE,text=True)
base=server.stdout.readline().strip()+'/onboarding-case/previews/start/'
def require(ok,msg):
    if not ok:raise AssertionError(msg)
def snapshot(page):
    return page.evaluate("""()=>{
      const active=['doubt','result','ack'].map(id=>document.getElementById(id)).filter(el=>!el.hidden);
      const overlap=(a,b)=>a.left<b.right-2&&a.right>b.left+2&&a.top<b.bottom-2&&a.bottom>b.top+2;
      const collisions=[];
      for(const el of document.querySelectorAll('.marks li,.raw span')){
        const style=getComputedStyle(el);
        if(el.hidden||style.visibility==='hidden'||+style.opacity<=.05)continue;
        const r=el.getBoundingClientRect();
        if(active.some(a=>overlap(r,a.getBoundingClientRect())))collisions.push(el.textContent);
      }
      return {collisions,annotations:[...document.querySelectorAll('.draw [data-question]')].map(el=>({
        question:el.dataset.question,type:el.tagName,opacity:+getComputedStyle(el).opacity,path:el.getAttribute('d')})),
        masks:__start.params.masks.map((r,i)=>({key:__start.params.maskKeys[i],rect:[...r]})),
        rawVisible:[...document.querySelectorAll('.raw span')].filter(el=>!el.hidden&&getComputedStyle(el).visibility!=='hidden').length,
        rawClip:[...document.querySelectorAll('.raw span')].filter(el=>!el.hidden).map(el=>{
          const r=el.getBoundingClientRect();return {key:el.dataset.i+':'+el.dataset.c,alpha:+(el.style.getPropertyValue('--clip')||1),rect:[r.left,r.top,r.right,r.bottom]};
        }),
        focus:document.activeElement.id||document.activeElement.parentElement.id,
        result:!document.querySelector('#result').hidden,
        merge:__start.S.merge};
    }""")
def checked(page,phase,rows):
    s=snapshot(page);require(not s['collisions'],phase+' visible text collision '+repr(s['collisions']));rows.append({'phase':phase,**s});return s
def run(browser,width,height,locale,rm):
    ctx=browser.new_context(viewport={'width':width,'height':height},reduced_motion='reduce' if rm else 'no-preference')
    page=ctx.new_page();errors=[];rows=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(base+('pt.html' if locale=='pt' else 'index.html'))
    page.wait_for_function("window.__start&&!document.querySelector('#doubt').hidden")
    page.evaluate("__start.setH(.38)")
    page.wait_for_function('__start.params.visualW[0]>.98')
    checked(page,'columns',rows)
    page.evaluate("document.querySelector('#opts button').click()")
    page.wait_for_function('__start.params.visualW[1]>.98')
    checked(page,'rows',rows)
    page.evaluate("document.querySelector('#opts button').click()")
    page.wait_for_function('__start.params.visualW[2]>.98 && __start.params.questionW[2]>.98')
    old=checked(page,'person-before',rows)
    if width>=900:
        require(any(a['type']=='path' and a['question']=='person' and a['opacity']>.75 for a in old['annotations']),'person leader never visible')
    state=page.evaluate("""()=>{
      const el=document.querySelector('.draw path[data-question=person]'),alpha=+el.style.opacity,path=el.getAttribute('d');
      window.__oldLeader=el;
      document.querySelector('#opts button').click();
      return {sameNode:el===document.querySelector('.draw path[data-question=person]'),
        sameAlpha:alpha===+el.style.opacity,sameGeometry:path===el.getAttribute('d'),
        result:!document.querySelector('#result').hidden};
    }""")
    require(state['sameNode'] and state['result'],'leader identity or result not immediate')
    if not rm:require(state['sameAlpha'] and state['sameGeometry'],'outgoing SVG changed in semantic task')
    for dt in [0,20,50,100,180,280,400]:
        if dt:page.wait_for_timeout(dt)
        checked(page,'result-'+str(dt),rows)
    page.wait_for_function('__start.S.merge>.98')
    settled=checked(page,'result-settled',rows)
    require(all(a['opacity']<.01 for a in settled['annotations']),'outgoing leader not settled')
    phase=[r for r in rows if r['phase'].startswith('result-')]
    def amp(row,key):return next((m['rect'][4] for m in row['masks'] if m['key']==key),0)
    incoming=[amp(r,'result') for r in phase];outgoing=[amp(r,'doubt') for r in phase]
    if rm:
        require(incoming[0]>.999 and outgoing[0]<.001,'reduced masks must snap')
    else:
        require(incoming[0]<.01 and outgoing[0]>.99,'mask changed in semantic task')
        require(all(a<=b+.001 for a,b in zip(incoming,incoming[1:])),'result mask not monotonic')
        require(all(a>=b-.001 for a,b in zip(outgoing,outgoing[1:])),'old mask not monotonic')
        require(any(.01<a<.99 for a in incoming),'no intermediate result mask sample')
    require(incoming[-1]>.99 and outgoing[-1]<.01,'masks did not settle')
    result_rect=next(m['rect'] for m in settled['masks'] if m['key']=='result')
    page.evaluate("__start.undo('person')")
    immediate=checked(page,'undo-immediate',rows)
    if not rm:
        previous={r['key']:r for r in settled['rawClip']}
        for r in immediate['rawClip']:
            a=previous[r['key']]['rect'];b=result_rect
            overlap=a[0]<b[2] and a[2]>b[0] and a[1]<b[3] and a[3]>b[1]
            if overlap:require(r['alpha']<.01,'old result label popped back before mask release')
    page.wait_for_function('__start.S.merge<.02 && __start.params.questionW[2]>.98')
    returned=checked(page,'undo-settled',rows)
    require(page.evaluate("window.__oldLeader===document.querySelector('.draw path[data-question=person]')"),'leader replaced on undo')
    if width>=900:
        require(any(a['type']=='path' and a['question']=='person' and a['opacity']>.75 for a in returned['annotations']),'leader did not return')
    # Ref disclosure alters layout; masks/collision protection must track it.
    if page.locator('#doubt-ref summary').is_visible():
        page.locator('#doubt-ref summary').click()
        page.wait_for_timeout(250)
        checked(page,'details-open',rows)
        page.locator('#doubt-ref summary').click()
        page.wait_for_timeout(250)
        checked(page,'details-closed',rows)
    page.evaluate("document.querySelectorAll('#opts button')[1].click()")
    page.wait_for_function('__start.params.questionW[3]>.98')
    checked(page,'different-person-result',rows)
    require(not errors,'page errors '+repr(errors))
    name=f'{width}-{locale}'+('-rm' if rm else '')
    (out/(name+'.json')).write_text(json.dumps({'state':state,'samples':rows,'errors':errors},indent=2))
    print(name,len(rows),'overlay samples passed; stable annotation identity, no visible collisions',flush=True)
    ctx.close()
try:
    with sync_playwright() as p:
        browser=p.chromium.launch()
        for args in [(1440,900,'en',False),(390,844,'pt',False),(320,640,'pt',True)]:run(browser,*args)
        browser.close()
finally:
    server.terminate();server.wait()
