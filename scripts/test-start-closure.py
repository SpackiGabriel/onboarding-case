#!/usr/bin/env python3
"""No recording/readback. Default Chromium, actual WebGL renderer and lifecycle stress."""
import argparse,json,math,os,pathlib,statistics,subprocess,time
from playwright.sync_api import sync_playwright, TimeoutError as PWTimeout

ROOT=pathlib.Path(__file__).resolve().parents[1]
ap=argparse.ArgumentParser()
ap.add_argument('--cdp')
ap.add_argument('--base')
ap.add_argument('--out',default='artifacts/motion-v42-closure')
args=ap.parse_args()
out=ROOT/args.out;out.mkdir(parents=True,exist_ok=True)
server=None
if not args.base:
    server=subprocess.Popen(['node','scripts/serve.mjs'],cwd=ROOT,env={**os.environ,'PORT':'0'},stdout=subprocess.PIPE,text=True)
    base=server.stdout.readline().strip()+'/onboarding-case/previews/start/'
else:base=args.base.rstrip('/')+'/'
def pct(a,p):
    return sorted(a)[min(len(a)-1,math.ceil(len(a)*p)-1)] if a else None
def require(ok,msg):
    if not ok:raise AssertionError(msg)
def gpu_info(browser):
    cdp=browser.new_browser_cdp_session()
    try:
        gpu=cdp.send('SystemInfo.getInfo')['gpu']
        return {k:gpu.get(k) for k in ('devices','auxAttributes','featureStatus','driverBugWorkarounds')}
    finally:cdp.detach()
def scenario(browser,width,height,locale,rm=False):
    ctx=browser.new_context(viewport={'width':width,'height':height},color_scheme='dark',reduced_motion='reduce' if rm else 'no-preference')
    page=ctx.new_page();errors=[];events=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(base+('pt.html' if locale=='pt' else 'index.html'))
    page.wait_for_function("window.__start && !document.querySelector('#doubt').hidden")
    renderer=page.evaluate("""()=>{const a=__start,gl=document.querySelector('#sand').getContext('webgl2');
      const ext=gl?.getExtension('WEBGL_debug_renderer_info');return {kind:a.kind,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null,
      vendor:ext?gl.getParameter(ext.UNMASKED_VENDOR_WEBGL):null};}""")
    page.evaluate("""()=>{__start.beginTrace();window.__visibility=[];document.addEventListener('visibilitychange',()=>__visibility.push({state:document.visibilityState,t:performance.now(),draw:__start.S.draws}));}""")
    # Actual native keyboard changes the range immediately and real pointer events perturb the sand.
    freq=page.locator('#freq')
    freq.focus()
    for key in ['End','Home','ArrowRight','End','Home','End']:
        page.keyboard.press(key)
        if key in ('End','Home'):require(abs(page.evaluate('__start.S.h')-(1 if key=='End' else 0))<.01,'native range key did not update logical handle')
        page.wait_for_timeout(24)
    page.wait_for_function('__start.params.visualW[2]>.95')
    for x,y in [(30,220),(width*.8,240),(50,height*.5),(width*.65,height*.35),(70,190),(width*.7,220)]:
        page.mouse.move(x,y)
        page.wait_for_timeout(22)
    page.wait_for_timeout(120)
    # Question state must advance in the same task and keep keyboard focus.
    for expected in ['city','person',None]:
        state=page.evaluate("""()=>{const a=__start,b=[...a.params.visualW];document.querySelector('#opts button').focus();
          document.querySelector('#opts button').click();return {next:Object.keys(a.S.answers).find(k=>!a.S.answers[k])??null,
          same:b.every((v,i)=>v===a.params.visualW[i]),focus:document.activeElement.id||document.activeElement.parentElement.id,
          visible:!document.querySelector('#result').hidden||!document.querySelector('#doubt').hidden};}""")
        require(state['next']==expected and state['visible'],'immediate semantic control')
        if not rm:require(state['same'],'same-task position feedthrough')
        events.append({'event':'answer',**state})
        page.wait_for_timeout(35)
    page.wait_for_function('__start.params.visualW[2]>.98 && __start.S.merge>.98')
    page.evaluate("__start.undo('person')")
    page.wait_for_timeout(100)
    page.locator('#opts button').nth(1).click()
    page.wait_for_function('__start.S.merge<.02')
    # Actual browser tab activation, not forged document.hidden or a synthetic visibilitychange.
    page.evaluate('__start.setH(.12)')
    page.wait_for_timeout(65)
    other=ctx.new_page()
    other.bring_to_front()
    hidden=False
    try:
        page.wait_for_function('document.hidden',timeout=1500)
        hidden=True
    except PWTimeout:pass
    visibility={'observed_hidden':hidden}
    if hidden:
        before=page.evaluate('({draw:__start.S.draws,w:[...__start.params.visualW],time:__start.params.time})')
        time.sleep(.6)
        after=page.evaluate('({draw:__start.S.draws,w:[...__start.params.visualW],time:__start.params.time})')
        require(before==after,'hidden state advanced')
        page.bring_to_front()
        page.wait_for_function('!document.hidden && __start.running',timeout=4000)
        resumed=page.evaluate('({w:[...__start.params.visualW],time:__start.params.time})')
        visibility.update(before=before,after=after,resumed=resumed)
        require(abs(resumed['time']-before['time'])<.2,'hidden time entered the visual clock')
    else:
        page.bring_to_front()
    other.close()
    page.wait_for_function('__start.params.visualW[3]>.98')
    trace=page.evaluate('__start.endTrace()')
    visibility['events']=page.evaluate('__visibility')
    intervals=[b['now']-a['now'] for a,b in zip(trace,trace[1:]) if 0<b['now']-a['now']<300]
    steps=[max(abs(x-y) for x,y in zip(a['visualW'],b['visualW']))*16.667/(b['now']-a['now']) for a,b in zip(trace,trace[1:]) if 0<b['now']-a['now']<300]
    require(not errors,'page errors '+repr(errors))
    require(all(abs(sum(f['visualW'])-1)<1e-6 for f in trace),'non-convex weights')
    if not rm:require(max(steps,default=0)<.22,'presentation step')
    trail_steps=[];trail_pos_steps=[]
    for a,b in zip(trace,trace[1:]):
        dt=b['now']-a['now']
        if not 0<dt<300:continue
        x=a['trail'][0] if a['trail'] else [0,0,0]
        y=b['trail'][0] if b['trail'] else [0,0,0]
        require(all(math.isfinite(v) for v in y) and 0<=y[2]<=1.000001,'invalid pointer field')
        trail_steps.append(abs(y[2]-x[2])*16.667/dt)
        if min(x[2],y[2])>.01:trail_pos_steps.append(math.hypot(y[0]-x[0],y[1]-x[1])/math.hypot(width,height)*16.667/dt)
    require(max(trail_steps,default=0)<.21,'pointer strength discontinuity')
    require(max(trail_pos_steps,default=0)<.4,'pointer position discontinuity')
    require(any(f['trail'] and f['trail'][0][2]>.1 for f in trace),'pointer stress never produced visible field')
    name=f'{width}-{locale}'+('-rm' if rm else '')
    report={'scenario':name,'renderer':renderer,'frames':len(trace),'median_ms':statistics.median(intervals) if intervals else None,'p95_ms':pct(intervals,.95),'max_ms':max(intervals,default=0),'max_normalized_weight_step':max(steps,default=0),'max_normalized_trail_amp_step':max(trail_steps,default=0),'max_normalized_trail_position_step':max(trail_pos_steps,default=0),'visibility':visibility,'errors':errors}
    (out/(name+'-trace.json')).write_text(json.dumps({'events':events,'frames':trace},separators=(',',':')))
    ctx.close()
    print(json.dumps(report),flush=True)
    return report
try:
    with sync_playwright() as pw:
        browser=pw.chromium.connect_over_cdp(args.cdp) if args.cdp else pw.chromium.launch()
        gpu=gpu_info(browser)
        print(json.dumps({'gpu_devices':gpu['devices'],'featureStatus':gpu['featureStatus']},default=str),flush=True)
        (out/'gpu.json').write_text(json.dumps(gpu,indent=2))
        reports=[]
        for width,height,lang in [(1440,900,'en'),(390,844,'pt')]:
            reports.append(scenario(browser,width,height,lang))
            (out/'report.json').write_text(json.dumps(reports,indent=2))
        browser.close()
finally:
    if server:server.terminate();server.wait()
