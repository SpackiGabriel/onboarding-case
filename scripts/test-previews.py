"""Verify public preview gallery, nested asset paths and independent journey state."""
import pathlib, subprocess, sys, os
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
directions=['fold','cost-of-entry','recognition']
for direction in directions:
 subprocess.run([sys.executable,'scripts/test-preview-direction.py',direction],cwd=ROOT,check=True)
server=subprocess.Popen(['node','scripts/serve.mjs'],cwd=ROOT,env={**os.environ,'PORT':'0'},stdout=subprocess.PIPE,text=True)
base=server.stdout.readline().strip()+'/onboarding-case/previews/'
try:
 with sync_playwright() as p:
  browser=p.chromium.launch();context=browser.new_context(viewport={'width':390,'height':844});page=context.new_page()
  old=base+'round1.html'
  assert page.goto(base).status==200
  assert page.locator('a[href="chladni/index.html"]').count()>=1 and page.locator('a[href="darkroom/index.html"]').count()>=1 and page.locator('a[href="sentence/index.html"]').count()>=1
  assert page.goto(base+'pt.html').status==200 and page.locator('html').get_attribute('lang')=='pt-BR'
  assert page.goto(old).status==200
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  for direction in directions:
   assert page.locator('a[href="./'+direction+'/"]').count()==1
  page.locator('a[href="./fold/"]').click();page.wait_for_function("()=>document.querySelector('#scene-metric')&&document.querySelector('#scene-metric').textContent.trim()==='7 / 10'",timeout=8000)
  page.locator('#actions button').click();page.wait_for_function("x=>document.querySelector('#scene-count')&&document.querySelector('#scene-count').textContent.trim().endsWith(x)",arg='2 / 5',timeout=8000)
  page.goto(old);page.locator('a[href="./cost-of-entry/"]').click();page.wait_for_load_state('load')
  page.wait_for_function("x=>document.querySelector('#scene-count')&&document.querySelector('#scene-count').textContent.trim().endsWith(x)",arg='1 / 5',timeout=8000)
  page.goto(old);page.locator('a[href="./fold/"]').click()
  page.wait_for_function("x=>document.querySelector('#scene-count')&&document.querySelector('#scene-count').textContent.trim().endsWith(x)",arg='2 / 5',timeout=8000)
  page.get_by_role('link',name='PT-BR').click();assert page.locator('html').get_attribute('lang')=='pt-BR'
  page.wait_for_function("x=>document.querySelector('#scene-count')&&document.querySelector('#scene-count').textContent.trim().endsWith(x)",arg='2 / 5',timeout=8000)
  page.goto(old)
  page.locator('a[href="./recognition/"]').click();page.locator('#hero-toggle').click();assert page.locator('#hero-units .match').count()==7

  for slug in ['plate','chladni','darkroom','sentence']:
   for route,lang in [('index.html','en'),('pt.html','pt-BR')]:
    for w,h in [(1440,900),(390,844),(320,640)]:
     ctx=browser.new_context(viewport={'width':w,'height':h});pg=ctx.new_page();errs=[]
     pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'GPU stall' not in m.text else None)
     assert pg.goto(base+slug+'/'+route).status==200
     assert pg.locator('html').get_attribute('lang')==lang and pg.locator('h1').count()>=1 and pg.locator('table').count()>=1
     pg.wait_for_timeout(900)
     assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(slug,route,w)
     assert not errs,(slug,route,w,errs)
     ctx.close()
  browser.close()
 print('Public preview gallery and isolated progress passed')
 subprocess.run([sys.executable,'scripts/test-plate.py','--quick'],cwd=ROOT,check=True)
 subprocess.run([sys.executable,'scripts/test-start.py','--quick'],cwd=ROOT,check=True)
finally:
 server.terminate();server.wait(timeout=5)
