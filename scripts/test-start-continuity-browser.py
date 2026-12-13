#!/usr/bin/env python3
# Actual draw timestamps and presentation channels; software rendering is not a device benchmark.
import argparse, json, math, os, pathlib, shutil, statistics, subprocess
from playwright.sync_api import sync_playwright

ROOT=pathlib.Path(__file__).resolve().parents[1]
ap=argparse.ArgumentParser()
ap.add_argument('--out',default='artifacts/motion-v42')
ap.add_argument('--video',action='store_true')
args=ap.parse_args()
out=ROOT/args.out; out.mkdir(parents=True,exist_ok=True)
server=subprocess.Popen(['node','scripts/serve.mjs'],cwd=ROOT,env={**os.environ,'PORT':'0'},stdout=subprocess.PIPE,text=True)
base=server.stdout.readline().strip()+'/onboarding-case/previews/start/'
report=[]
def ensure(cond,message):
    if not cond: raise AssertionError(message)
def pct(values,p):
    values=sorted(values)
    return values[min(len(values)-1,math.ceil(len(values)*p)-1)] if values else 0
def run(browser,width,height,lang,theme,rm=False,fallback=False):
    name=f'{width}-{lang}-{theme}'+('-rm' if rm else '')+('-2d' if fallback else '')
    dest=out/name; dest.mkdir(exist_ok=True)
    options=dict(viewport={'width':width,'height':height},color_scheme=theme,
        reduced_motion='reduce' if rm else 'no-preference',has_touch=width<600,is_mobile=width<600)
    if args.video: options.update(record_video_dir=str(dest),record_video_size={'width':min(width,720),'height':round(height*min(width,720)/width)})
    ctx=browser.new_context(**options)
    if fallback: ctx.add_init_script("""const get=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:get.call(this,type,...args);};""")
    page=ctx.new_page(); errors=[]; events=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(base+('pt.html' if lang=='pt' else 'index.html'))
    page.wait_for_function("window.__start && !document.getElementById('doubt').hidden")
    page.wait_for_timeout(200)
    ensure(page.evaluate('__start.kind')==('canvas2d' if fallback else 'webgl2'),name+' renderer')
    page.screenshot(path=str(dest/'opening.png'))
    page.evaluate('__start.beginTrace()')
    def answer(next_key,option=0):
        data=page.evaluate("""([next,option])=>{
          const a=__start, before=[...a.params.visualW], merge=a.S.merge, t=performance.now();
          document.querySelectorAll('#opts button')[option].click();
          const question=Object.keys(a.S.answers).find(k=>!a.S.answers[k])??null;
          return {t,expected:next,question,visible:next===null?!document.getElementById('result').hidden:
            !document.getElementById('doubt').hidden&&[...document.querySelectorAll('#opts button')].every(b=>!b.disabled),
            noFeedthrough:before.every((v,i)=>v===a.params.visualW[i])&&merge===a.S.merge};
        }""",[next_key,option])
        ensure(data['question']==next_key and data['visible'],name+' immediate next control')
        if not rm: ensure(data['noFeedthrough'],name+' same-task feedthrough')
        events.append({'event':'answer',**data})
    answer('city')
    page.wait_for_function('__start.params.visualW[1]>.95')
    page.screenshot(path=str(dest/'rows.png'))
    answer('person')
    page.wait_for_timeout(120 if not rm else 25)
    answer(None)
    page.screenshot(path=str(dest/'result-arrival.png'))
    page.wait_for_function('__start.params.visualW[2]>.98 && __start.S.merge>.98')
    page.screenshot(path=str(dest/'result-settled.png'))
    page.evaluate("__start.undo('person')")
    events.append({'event':'undo','t':page.evaluate('performance.now()')})
    answer(None,1)
    for h in [.12,.9,.38,.9]:
        data=page.evaluate("""h=>{const a=__start,b=[...a.params.visualW];a.setH(h);
          return {t:performance.now(),h:a.S.h,noFeedthrough:b.every((v,i)=>v===a.params.visualW[i])};}""",h)
        ensure(abs(data['h']-h)<.001,name+' handle immediate')
        if not rm:ensure(data['noFeedthrough'],name+' scrub same-task feedthrough')
        events.append({'event':'scrub',**data})
        page.wait_for_timeout(45)
    page.wait_for_function('__start.params.visualW[2]>.98 && __start.S.merge<.02')
    trace=page.evaluate('__start.endTrace()')
    ensure(len(trace)>3,name+' trace length')
    ensure(not errors,name+' page errors: '+repr(errors))
    intervals=[]; normalized=[]
    for i,f in enumerate(trace):
        for key in ('visualW','fastW','slowW'):
            ensure(abs(sum(f[key])-1)<1e-6 and min(f[key])>=-1e-6,name+' invalid pose')
        if rm:ensure(f['energy']==0 and f['visualW']==f['rawW'],name+' reduced snap')
        if i:
            dt=f['now']-trace[i-1]['now']
            if dt>0:
                intervals.append(dt)
                normalized.append(max(abs(v-w) for v,w in zip(f['visualW'],trace[i-1]['visualW']))*16.667/dt)
    if not rm:
        ensure(pct(normalized,.95)<.12,name+' excessive normalized presentation step')
        ensure(max(normalized,default=0)<.22,name+' extreme normalized presentation step')
    (dest/'trace.json').write_text(json.dumps({'events':events,'frames':trace},indent=2))
    result={'scenario':name,'frames':len(trace),'renderer':trace[-1]['renderer'],'frame_ms_median':round(statistics.median(intervals),2) if intervals else None,
        'frame_ms_p95':round(pct(intervals,.95),2),'normalized_weight_step_p95':round(pct(normalized,.95),4),
        'normalized_weight_step_max':round(max(normalized,default=0),4),'errors':errors}
    if args.video:
        video=page.video; page.close();ctx.close()
        path=pathlib.Path(video.path());result['video']=path.name
        # Retain native recording and extract at 25fps; source may contain repeated frames.
        ffmpeg=shutil.which('ffmpeg')
        if not ffmpeg:
            import imageio_ffmpeg
            ffmpeg=imageio_ffmpeg.get_ffmpeg_exe()
        subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-y','-i',str(path),'-vf','fps=25,scale=360:-1',str(dest/'frame-%04d.jpg')],check=True)
    else:ctx.close()
    report.append(result);(out/'report.json').write_text(json.dumps(report,indent=2))
    print(json.dumps(result),flush=True)
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        run(browser,1440,900,'en','dark')
        run(browser,390,844,'pt','light')
        run(browser,390,844,'en','dark',fallback=True)
        run(browser,320,640,'pt','dark',rm=True)
        browser.close()
finally:
    server.terminate();server.wait()
