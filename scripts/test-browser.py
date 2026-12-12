"""Browser smoke, not full WCAG certification. No network or real data."""
import json, os, subprocess, pathlib, urllib.request
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'artifacts'; OUT.mkdir(exist_ok=True)
server=subprocess.Popen(['node','scripts/serve.mjs'],cwd=ROOT,env={**os.environ,'PORT':'0'},stdout=subprocess.PIPE,text=True)
base=server.stdout.readline().strip(); assert base.startswith('http://127.0.0.1:')
results=[]
try:
 with sync_playwright() as p:
  options={'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}
  browser=p.chromium.launch(**options)
  for width in [320,390,1440]:
   for lang,route in [('en',''),('pt-BR','pt.html')]:
    for theme in ['light','dark']:
     context=browser.new_context(viewport={'width':width,'height':900},color_scheme=theme,reduced_motion='reduce')
     page=context.new_page(); errors=[]; bad=[]
     page.on('pageerror',lambda e:errors.append(str(e)))
     page.on('response',lambda r:bad.append(r.url) if r.status>=400 else None)
     assert page.goto(base+'/onboarding-case/'+route).status==200
     assert page.locator('html').get_attribute('lang')==lang
     assert page.locator('h1').inner_text()=='Unfold'
     assert page.get_by_role('main').count()==1
     assert page.get_by_role('navigation').count()==1
     assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
     assert page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
     assert page.locator('html').get_attribute('data-theme')==theme
     page.keyboard.press('Tab'); assert page.locator('.skip').evaluate('(e)=>e===document.activeElement')
     page.keyboard.press('Enter'); assert page.locator('main').evaluate('(e)=>e===document.activeElement')
     button=page.get_by_role('button'); assert button.is_visible()
     for _ in range(5):
      if button.evaluate('(e)=>e===document.activeElement'):break
      page.keyboard.press('Tab')
     assert button.evaluate('(e)=>e===document.activeElement')
     page.keyboard.press('Enter'); other='dark' if theme=='light' else 'light'
     assert page.locator('html').get_attribute('data-theme')==other
     assert button.evaluate('(e)=>e===document.activeElement')
     page.reload(); assert page.locator('html').get_attribute('data-theme')==other
     page.goto(base+'/onboarding-case/'+route); assert page.locator('html').get_attribute('data-theme')==other
     page.goto(base+'/onboarding-case/'+route+'?theme='+theme)
     assert page.locator('html').get_attribute('data-theme')==theme
     assert page.evaluate('''()=>{const lum=c=>{const v=c.match(/\\d+/g).slice(0,3).map(n=>{const s=+n/255;return s<=.04045?s/12.92:((s+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};const s=getComputedStyle(document.body),b=lum(s.backgroundColor);return [s.color,getComputedStyle(document.querySelector('nav a')).color].every(c=>{const f=lum(c);return (Math.max(f,b)+.05)/(Math.min(f,b)+.05)>=4.5})}''')
     assert not errors and not bad,(errors,bad)
     page.screenshot(path=str(OUT/f'{lang}-{theme}-{width}.png'),full_page=True)
     results.append({'width':width,'language':lang,'theme':theme,'status':'passed'});context.close()
  c=browser.new_context(java_script_enabled=False); page=c.new_page(); assert page.goto(base+'/onboarding-case/').status==200; assert page.get_by_role('heading',name='Unfold').is_visible();page.get_by_role('link',name='Português').click();assert page.locator('html').get_attribute('lang')=='pt-BR';c.close()
  browser.close()
 assert urllib.request.urlopen(base+'/').status==200
 (OUT/'results.json').write_text(json.dumps({'matrix':results,'no_js_navigation':'passed','root_http':'passed'},indent=2))
 print(f'{len(results)} browser combinations passed; no-JS navigation and root HTTP passed')
finally:
 server.terminate();server.wait(timeout=5)
