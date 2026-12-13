#!/usr/bin/env python3
"""Temporal evidence, not a proxy for user satisfaction. Run with the local .venv."""
import argparse, json, os, pathlib, subprocess, time
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parents[1]
ap = argparse.ArgumentParser()
ap.add_argument('--base', default='http://127.0.0.1:4700/onboarding-case/previews/start/')
ap.add_argument('--out', default='artifacts/motion-v41')
ap.add_argument('--baseline', action='store_true', help='Capture the unmodified v4 without new motion assertions')
args = ap.parse_args()
out = ROOT / args.out
out.mkdir(parents=True, exist_ok=True)
report = []
def check(value, message):
    if not value:
        raise AssertionError(message)
def capture(browser, width, height, lang, theme, rm=False, fallback=False):
    name = f'{width}-{lang}-{theme}' + ('-rm' if rm else '') + ('-2d' if fallback else '')
    target = out / name; target.mkdir(exist_ok=True)
    ctx = browser.new_context(viewport={'width':width, 'height':height}, color_scheme=theme,
        reduced_motion='reduce' if rm else 'no-preference', has_touch=width<600,
        is_mobile=width<600, record_video_dir=str(target), record_video_size={'width':min(width,720),'height':round(height*min(width,720)/width)})
    if fallback:
        ctx.add_init_script("""const get = HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext = function(type, ...args) {
            if (type === 'webgl2') return null; return get.call(this, type, ...args);
          };""")
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('console', lambda m: errors.append(m.text) if m.type=='error' and 'GPU stall' not in m.text else None)
    page.goto(args.base.rstrip('/')+'/'+('pt.html' if lang=='pt' else 'index.html'))
    page.wait_for_function("window.__start && !document.getElementById('doubt').hidden")
    page.wait_for_timeout(180)
    frames = []
    def shot(label):
        f = target / f'{len(frames):02d}-{label}.png'
        page.screenshot(path=str(f), animations='allow')
        state = page.evaluate("""() => ({h:__start.S.h, w:__start.params.w, visualW:__start.params.visualW,
            energy:__start.params.energy, pulse:__start.params.pulse, now:performance.now(),
            question:document.getElementById('doubt-q').textContent, renderer:__start.kind})""")
        frames.append((f, state)); return state
    shot('opening')
    # Sample in-page RAF independently of expensive screenshot/video readback.
    page.evaluate("""() => {
      const trace = window.__motionTrace = [];
      let t0 = null;
      document.addEventListener('click', () => { t0 = performance.now(); }, {capture:true, once:true});
      function tick(now) {
        if (t0 !== null) {
          const p = __start.params;
          trace.push({ms:now-t0, h:__start.S.h, energy:p.energy ?? 0,
                      visualW:p.visualW ?? p.w, w:p.w, pulse:p.pulse ?? 0});
          if (now-t0 > 2200) return;
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }""")
    page.locator('#opts button').first.click()
    page.wait_for_function("window.__motionTrace.length && window.__motionTrace.at(-1).ms > 2200", timeout=20000)
    trace = page.evaluate('window.__motionTrace')
    (target/'trace.json').write_text(json.dumps(trace,indent=2))
    shot('first-settled')
    if not args.baseline:
        if rm:
            check(all(f['energy']==0 for f in trace),'reduced motion must snap')
        else:
            check(max(f['energy'] for f in trace)>0.05,'first transition must have a visible wake: '+str(trace[:10]))
            check(trace[-1]['energy']<0.035,'wake must settle')
            # At rest, still show movement in the unresolved strands / loose grains.
            a=page.evaluate('__start.checksum()')
            page.wait_for_timeout(180)
            check(a!=page.evaluate('__start.checksum()'),'normal motion must remain perceptible to the renderer')
    page.locator('#opts button').first.click()
    shot('question-3')
    page.locator('#opts button').first.click()
    page.wait_for_function("!document.getElementById('result').hidden")
    shot('result-arrival')
    page.wait_for_timeout(1200)
    shot('result-settled')
    if not args.baseline and not rm:
        page.locator('#b-motion').click()
        page.wait_for_timeout(100)
        check(not page.evaluate('__start.running'),'pause must stop the animation loop')
        a=page.evaluate('__start.checksum()')
        page.wait_for_timeout(180)
        check(a==page.evaluate('__start.checksum()'),'paused frame must be stable')
        page.locator('#b-motion').click()
        check(page.evaluate('__start.running'),'resume must restart animation')
    if not args.baseline:
        check(not errors, f'console errors: {errors}')
        check(page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),'overflow')
        if fallback: check(page.evaluate('__start.kind')=='canvas2d','fallback not activated')
    video = page.video
    page.close(); ctx.close()
    video_path = pathlib.Path(video.path())
    # Extract a sequence of real recorded frames; don't imply exact event alignment.
    if not args.baseline:
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(video_path),
             '-vf','fps=5,scale=360:-1','-frames:v','70',str(target/'video-%03d.jpg')],check=True)
    # contact sheet preserves real captures; actual timestamps are in report.json
    tw = 360 if width > 600 else 195
    th = int(tw*height/width)
    ncol = 3 if width>600 else 5
    sheet = Image.new('RGB',(ncol*tw,((len(frames)+ncol-1)//ncol)*(th+24)), '#252525')
    d=ImageDraw.Draw(sheet)
    for i,(f, st) in enumerate(frames):
        x=(i%ncol)*tw; y=(i//ncol)*(th+24)
        with Image.open(f) as im: sheet.paste(im.convert('RGB').resize((tw,th)),(x,y))
        d.text((x+4,y+th+5),f.stem[:32], fill='white')
    sheet.save(target/'filmstrip.jpg',quality=92)
    item={'scenario':name,'trace_frames':len(trace),'peak_energy':max(f['energy'] for f in trace),'final_energy':trace[-1]['energy'],'frames':[{'file':f.name,**s} for f,s in frames],'errors':errors}
    report.append(item); (out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
    print(name, 'captured',len(frames),'frames; renderer',frames[0][1]['renderer'],flush=True)
with sync_playwright() as p:
    browser=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    capture(browser,1440,900,'en','dark')
    capture(browser,390,844,'pt','light')
    if not args.baseline:
        capture(browser,320,640,'pt','dark',rm=True)
        capture(browser,390,844,'en','dark',fallback=True)
    browser.close()
