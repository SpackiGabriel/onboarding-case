"""Render gallery thumbnails (JPEG) from the real previews. Run from repo root with the venv."""
import subprocess, os, pathlib, sys
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]; OUT=ROOT/'site/previews/assets'; OUT.mkdir(exist_ok=True)
srv=subprocess.Popen(['node','scripts/serve.mjs'],cwd=ROOT,env={**os.environ,'PORT':'0'},stdout=subprocess.PIPE,text=True)
base=srv.stdout.readline().strip()+'/onboarding-case/previews/'
def setdev(pg,v): pg.evaluate("v=>{const r=document.querySelector('#dev');r.value=v;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))}",v)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for slug in ['plate','darkroom','sentence','chladni']:
      for tag,(w,h,mob) in {'d':(1440,900,False),'m':(390,844,True)}.items():
        ctx=b.new_context(viewport={'width':w,'height':h},color_scheme='dark',device_scale_factor=1,is_mobile=mob,has_touch=mob)
        pg=ctx.new_page(); pg.goto(f'{base}{slug}/index.html',wait_until='networkidle')
        pg.wait_for_timeout(6500 if slug=='chladni' else 1800)
        if slug=='darkroom':
          pg.evaluate("document.querySelector('#dev-out')&&0"); setdev(pg,70); pg.wait_for_timeout(2500)
        pg.screenshot(path=str(OUT/f'{slug}-{tag}.jpg'),type='jpeg',quality=82); ctx.close()
    b.close()
finally:
  srv.terminate(); srv.wait(timeout=5)
print('ok')
