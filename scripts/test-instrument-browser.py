#!/usr/bin/env python3
"""V5 instrument: browser interactions, state, provenance, keyboard and captures."""
import itertools,json,os,pathlib,subprocess
from playwright.sync_api import sync_playwright

ROOT=pathlib.Path(__file__).resolve().parents[1]
out=ROOT/'artifacts/instrument-v5-final';out.mkdir(parents=True,exist_ok=True)
server=subprocess.Popen(['node','scripts/serve.mjs'],cwd=ROOT,env={**os.environ,'PORT':'0'},stdout=subprocess.PIPE,text=True)
base=server.stdout.readline().strip()+'/onboarding-case/previews/instrument/'
reports=[]
def check(ok,msg):
    if not ok:raise AssertionError(msg)
def choice(page,key,val):
    page.locator(f'button[data-key="{key}"][data-value="{val}"]').click()
def shot(page,dest,name,full=False):
    page.screenshot(path=str(dest/(name+'.png')),full_page=full,animations='disabled')
def verify(page,birthday,city,person):
    d=page.evaluate('__instrument.result')
    n=7 if person=='same' else 8
    check(d['summary']['people']==n and len(d['contacts'])==n,'contact count')
    check(page.locator('#contact-count').text_content()==str(n),'count not immediate')
    check(page.locator('[data-contact]').count()==n,'DOM count')
    check(page.locator('.record').count()==9,'source rows lost')
    check(page.locator('[data-duplicate]').count()==1,'duplicate not visible')
    check(page.locator('[data-date="0"]').text_content()=='03/04' and page.locator('[data-date="4"]').text_content()=='03/04','raw dates mutated')
    check(page.locator('[data-date="1"]').text_content()=='25/12','unambiguous source date not visible')
    check(all(page.locator(f'[data-city="{i}"]').text_content()=='—' for i in [1,2,3]),'raw blanks mutated')
    check(page.locator('#missing-count').text_content()==('0' if city=='sp' else '3'),'unknown city count')
    check(page.locator('#march-count').text_content()==str((1 if person=='same' else 2) if birthday=='mar4' else 0),'March')
    check(page.locator('#april-count').text_content()==str((1 if person=='same' else 2) if birthday=='apr3' else 0),'April')
    marina=page.locator('[data-contact="r0"]')
    if person=='same':
        check(marina.locator('.contact-email').all_text_contents()==['marina@studio.com','marina.d@mail.com'],'merge lost email')
        check(marina.locator('.contact-source button').text_content().endswith('2 + 6'),'provenance lost')
    else:
        check(page.locator('[data-contact="r4"]').count()==1,'split lost record')
    check(page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),'horizontal overflow')
    check(page.evaluate('!document.querySelector(".contact-ghost:not([aria-hidden=true])")'),'ghost semantic leak')
def run(browser,w,h,lang,theme,rm=False,exhaustive=False):
    name=f'{w}-{lang}-{theme}'+('-rm' if rm else '')
    dest=out/name;dest.mkdir(exist_ok=True)
    ctx=browser.new_context(viewport={'width':w,'height':h},color_scheme=theme,reduced_motion='reduce' if rm else 'no-preference',is_mobile=w<600,has_touch=w<600)
    page=ctx.new_page();errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
    page.goto(base+('pt.html' if lang=='pt' else 'index.html'))
    page.wait_for_function('!!window.__instrument')
    page.evaluate('document.fonts.ready')
    verify(page,None,None,None)
    first=page.locator('button[data-key=birthday][data-value=mar4]')
    rect=first.bounding_box()
    check(rect is not None,'initial first operation invisible')
    first_in_view=rect['y']+rect['height']<=h+1
    if w<=390:check(first_in_view,'first operation below fold '+str(rect))
    shot(page,dest,'00-arrival')
    first.focus();page.keyboard.press('Enter')
    verify(page,'mar4',None,None)
    check(page.evaluate('document.activeElement.dataset.value')=='mar4','keyboard focus lost')
    shot(page,dest,'01-date')
    choice(page,'city','sp')
    verify(page,'mar4','sp',None)
    shot(page,dest,'02-city',True)
    choice(page,'person','same')
    verify(page,'mar4','sp','same')
    page.wait_for_timeout(270)
    page.locator('#output').scroll_into_view_if_needed()
    shot(page,dest,'03-merged',True)
    page.locator('[data-contact="r0"] .contact-operation button').focus();page.keyboard.press('Enter')
    verify(page,'mar4','sp','two')
    check(page.evaluate('document.activeElement.classList.contains("contact-operation")||document.activeElement.closest(".contact-operation")!==null'),'split focus lost')
    page.locator('#undo').click()
    verify(page,'mar4','sp','same')
    page.locator('#reset').click()
    verify(page,None,None,None)
    page.locator('#undo').click()
    verify(page,'mar4','sp','same')
    page.locator('#reset').click()
    verify(page,None,None,None)
    # Source inspection lives in place, not in a modal.
    page.locator('#marina-pair details summary').first.click()
    check(page.locator('#marina-pair details').first.get_attribute('open') is not None,'evidence disclosure')
    check(page.locator('#marina-pair details').first.inner_text().find('25/12')>=0,'Caio evidence')
    page.locator('#marina-pair details summary').first.click()
    page.locator('[data-contact="r5"] .contact-source button').click()
    check(page.evaluate('document.activeElement.id')=='source-r5','source focus')
    check(page.locator('#source-r6').get_attribute('data-highlight')=='true','duplicate source provenance')
    if w>=900:
        page.locator('[data-contact="r4"]').drag_to(page.locator('[data-contact="r0"]'))
        verify(page,None,None,'same')
        page.locator('#undo').click()
        verify(page,None,None,None)
    combos=0
    if exhaustive:
        for birthday,city,person in itertools.product(['mar4','apr3'],['sp','empty'],['same','two']):
            choice(page,'birthday',birthday);choice(page,'city',city);choice(page,'person',person)
            verify(page,birthday,city,person)
            combos+=1
        # A rapid same-task reversal retains both source identities and only one semantic result.
        page.evaluate("()=>{__instrument.change('person','same');__instrument.change('person','two');__instrument.change('person','same');__instrument.change('person','two')}")
        verify(page,'apr3','empty','two')
        page.wait_for_timeout(300)
        check(page.locator('.contact-ghost').count()==0,'stale ghost after retarget')
        shot(page,dest,'04-alternate',True)
    before=page.evaluate('getComputedStyle(document.documentElement).colorScheme')
    page.locator('#theme').click()
    after=page.evaluate('getComputedStyle(document.documentElement).colorScheme')
    check(before!=after,'theme control')
    check(not errors,'page errors '+repr(errors))
    if rm:check(page.evaluate('document.getAnimations().length===0'),'reduced motion animation')
    reports.append({'scenario':name,'first_action_in_view':first_in_view,'complete_combinations':combos,'errors':errors,'theme_toggle':True,'source_rows':9})
    print(json.dumps(reports[-1]),flush=True);ctx.close()
try:
    with sync_playwright() as p:
        browser=p.chromium.launch()
        for w,h,l,t,rm,all_ in [(1440,900,'en','dark',False,True),(1440,900,'pt','light',False,False),(390,844,'en','light',False,False),(390,844,'pt','dark',False,False),(320,640,'en','dark',False,False),(320,640,'pt','light',True,False)]:
            run(browser,w,h,l,t,rm,all_)
        browser.close()
finally:
    (out/'report.json').write_text(json.dumps(reports,indent=2))
    server.terminate();server.wait()
