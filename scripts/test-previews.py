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
  assert page.goto(base).status==200
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  for direction in directions:
   assert page.locator('a[href="./'+direction+'/"]').count()==1
  page.locator('a[href="./fold/"]').click();assert page.locator('#scene-metric').inner_text()=='7 / 10'
  page.locator('#actions button').click();assert page.locator('#scene-count').inner_text().endswith('2 / 5')
  page.get_by_role('link',name='All previews').click();page.locator('a[href="./cost-of-entry/"]').click()
  assert page.locator('#scene-count').inner_text().endswith('1 / 5')
  page.get_by_role('link',name='All previews').click();page.locator('a[href="./fold/"]').click()
  assert page.locator('#scene-count').inner_text().endswith('2 / 5')
  page.get_by_role('link',name='PT-BR').click();assert page.locator('html').get_attribute('lang')=='pt-BR'
  assert page.locator('#scene-count').inner_text().endswith('2 / 5')
  page.get_by_role('link',name='Todos os previews').click()
  page.locator('a[href="./recognition/"]').click();page.locator('#hero-toggle').click();assert page.locator('#hero-units .match').count()==7
  browser.close()
 print('Public preview gallery and isolated progress passed')
finally:
 server.terminate();server.wait(timeout=5)
