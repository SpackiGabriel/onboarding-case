"""Render experiments and verify real synthetic interactions, not user outcomes."""
import json, os, subprocess, pathlib, sys
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]; direction=sys.argv[1]; OUT=ROOT/'artifacts'/'previews'/direction; OUT.mkdir(parents=True,exist_ok=True)
server=subprocess.Popen(['node','scripts/serve.mjs'],cwd=ROOT,env={**os.environ,'PORT':'0'},stdout=subprocess.PIPE,text=True)
base=server.stdout.readline().strip(); assert base.startswith('http://127.0.0.1:')
results=[]
try:
 with sync_playwright() as p:
  browser=p.chromium.launch()
  for width in [320,390,1440]:
   for locale,route in [('en','experience.html'),('pt-BR','experience-pt.html')]:
    for theme in ['light','dark']:
     context=browser.new_context(viewport={'width':width,'height':900},color_scheme=theme,reduced_motion='reduce')
     page=context.new_page(); errors=[];bad=[]
     page.on('pageerror',lambda e:errors.append(str(e)))
     page.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
     url=base+'/onboarding-case/previews/'+direction+'/'+route
     assert page.goto(url).status==200
     page.locator('#enhanced').wait_for(state='visible')
     assert page.locator('html').get_attribute('lang')==locale
     assert page.locator('html').get_attribute('data-theme')==theme
     assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
     assert page.locator('#scene-metric').inner_text()=='7 / 10'
     assert page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
     page.screenshot(path=str(OUT/f'{locale}-{theme}-{width}-opening.png'),full_page=False)
     page.keyboard.press('Tab');assert page.locator('.skip').evaluate('(e)=>e===document.activeElement')
     page.locator('#hero-toggle').click();assert page.locator('#hero-feedback').inner_text().strip()
     page.locator('.entry').click()
     page.locator('#actions button').focus();page.keyboard.press('Enter')
     assert page.locator('#scene-title').evaluate('(e)=>e===document.activeElement')
     assert page.locator('#scene-count').inner_text().endswith('2 / 5')
     assert page.locator('#scene-metric').evaluate('(e)=>e.scrollWidth<=e.clientWidth+1')
     page.locator('#scene-title').evaluate('(e)=>e.blur()')
     page.screenshot(path=str(OUT/f'{locale}-{theme}-{width}-revelation.png'),full_page=False)
     page.locator('#actions button').click()
     assert page.locator('#scene-count').inner_text().endswith('3 / 5')
     page.reload();assert page.locator('#scene-count').inner_text().endswith('3 / 5')
     page.locator('#actions button').click();page.locator('#correct').click()
     assert page.locator('#scene-metric').inner_text()=='0'
     page.locator('#actions button').click();assert page.locator('#scene-metric').inner_text()=='10'
     page.locator('#actions button').click()
     page.reload();assert page.locator('#scene-metric').inner_text()=='10'
     page.locator('#audit').evaluate('(e)=>e.open=true')
     assert page.locator('#source tbody tr').count()==12
     assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
     page.locator('.stress').evaluate('(e)=>e.open=true')
     page.locator('#fixture').select_option('sparse');assert page.locator('#scene-metric').inner_text()=='4'
     page.locator('#fixture').select_option('empty');assert page.locator('#scene-metric').inner_text()==''
     page.locator('#actions button').click();assert page.locator('#scene-metric').inner_text()=='7 / 10'
     page.locator('#fail').click();page.wait_for_function("document.querySelector('#status').textContent.includes('failed') || document.querySelector('#status').textContent.includes('falhou')")
     page.locator('#actions button').click();page.wait_for_function("document.querySelector('#scene-metric').textContent==='7 / 10'")
     assert not errors and not bad,(errors,bad)
     results.append({'width':width,'locale':locale,'theme':theme,'status':'passed'});context.close()
  context=browser.new_context(java_script_enabled=False);page=context.new_page();assert page.goto(base+'/onboarding-case/previews/'+direction+'/experience.html').status==200;assert page.locator('h1').is_visible();assert page.locator('#summary').is_visible();context.close();browser.close()
 (OUT/'results.json').write_text(json.dumps({'matrix':results,'no_js_summary':'passed'},indent=2))
 print(f'{len(results)} experimental browser combinations passed; no-JS summary passed')
finally:
 server.terminate();server.wait(timeout=5)
