// Native Windows Chrome probe, separate disposable profile. No forced GL backend,
// recording, or use of the user's existing browser session.
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import assert from 'node:assert/strict';

const exe=process.argv[2] || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const base=process.argv[3] || 'http://127.0.0.1:4782/onboarding-case/previews/start/';
const out=join(dirname(fileURLToPath(import.meta.url)),'../artifacts/motion-v42-windows');
const headed=process.argv.includes('--headed');
await mkdir(out,{recursive:true});
const profile=await mkdtemp(join(tmpdir(),'unfold-gpu-'));
const args=[`--user-data-dir=${profile}`,'--remote-debugging-port=0','--remote-debugging-address=127.0.0.1','--no-first-run','--no-default-browser-check','--window-size=1440,900','about:blank'];
if(!headed)args.unshift('--headless=new');
const chrome=spawn(exe,args,{stdio:'ignore',windowsHide:!headed});
let ws,seq=0;
const pending=new Map(),errors=[];
function cdp(method,params={},sessionId){
  return new Promise((resolve,reject)=>{
    const id=++seq;
    pending.set(id,{resolve,reject});
    ws.send(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})}));
  });
}
async function retry(fn,ms=15000){
  const start=Date.now();let last;
  do{try{const v=await fn();if(v)return v;}catch(e){last=e;}await sleep(50);}while(Date.now()-start<ms);
  throw new Error('Timed out: '+(last||fn));
}
async function evaluate(session,expression){
  const r=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true},session);
  if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));
  return r.result.value;
}
const percentile=(a,p)=>[...a].sort((a,b)=>a-b)[Math.max(0,Math.ceil(a.length*p)-1)]??null;
try{
  const port=await retry(async()=>+(await readFile(join(profile,'DevToolsActivePort'),'utf8')).split(/\r?\n/)[0]);
  const version=await retry(async()=>await (await fetch(`http://127.0.0.1:${port}/json/version`)).json());
  ws=new WebSocket(version.webSocketDebuggerUrl);
  ws.addEventListener('message',e=>{
    const m=JSON.parse(e.data);
    if(m.id){const p=pending.get(m.id);pending.delete(m.id);if(p)m.error?p.reject(m.error):p.resolve(m.result);}
    if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.text);
  });
  await new Promise((resolve,reject)=>{ws.addEventListener('open',resolve,{once:true});ws.addEventListener('error',reject,{once:true});});
  const {gpu}=await cdp('SystemInfo.getInfo');
  const gpuSummary={devices:gpu.devices,featureStatus:gpu.featureStatus,auxAttributes:Object.fromEntries(Object.entries(gpu.auxAttributes||{}).filter(([k])=>/^(glVendor|glRenderer|glVersion|glImplementationParts|displayType|sandboxed|directRenderingVersion)$/.test(k)))};
  console.log(JSON.stringify({browser:version.Browser,headed,gpu:gpu.devices,featureStatus:gpu.featureStatus}));
  await writeFile(join(out,headed?'gpu-headed.json':'gpu.json'),JSON.stringify(gpuSummary,null,2));
  const results=[];
  for(const [width,height,lang] of [[1440,900,'en'],[390,844,'pt']]){
    const {targetId}=await cdp('Target.createTarget',{url:'about:blank'});
    const {sessionId:s}=await cdp('Target.attachToTarget',{targetId,flatten:true});
    await cdp('Target.activateTarget',{targetId});
    await cdp('Runtime.enable',{},s);
    await cdp('Page.enable',{},s);
    await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<600},s);
    await cdp('Page.navigate',{url:base+(lang==='pt'?'pt.html':'index.html')},s);
    await retry(()=>evaluate(s,"!!window.__start&&!document.querySelector('#doubt').hidden"));
    const renderer=await evaluate(s,`(()=>{const gl=document.querySelector('#sand').getContext('webgl2'),e=gl?.getExtension('WEBGL_debug_renderer_info');return {kind:__start.kind,vendor:e?gl.getParameter(e.UNMASKED_VENDOR_WEBGL):null,renderer:e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):null}})()`);
    await evaluate(s,"__start.beginTrace();window.__visibility=[];document.addEventListener('visibilitychange',()=>__visibility.push({state:document.visibilityState,t:performance.now(),draw:__start.S.draws}));true");
    for(const key of ['End','Home','End','Home','End']){
      await evaluate(s,"document.querySelector('#freq').focus();true");
      const code=key==='End'?35:36;
      await cdp('Input.dispatchKeyEvent',{type:'keyDown',key,code:key,windowsVirtualKeyCode:code,nativeVirtualKeyCode:code},s);
      await cdp('Input.dispatchKeyEvent',{type:'keyUp',key,code:key,windowsVirtualKeyCode:code,nativeVirtualKeyCode:code},s);
      await retry(()=>evaluate(s,`Math.abs(__start.S.h-${key==='End'?1:0})<.01`),1200);
      await sleep(35);
    }
    for(const [x,y] of [[30,200],[width*.8,200],[60,height*.5],[width*.6,height*.35]]){
      await cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x,y},s);await sleep(30);
    }
    for(const next of ['city','person',null]){
      const state=await evaluate(s,`(()=>{const a=__start,b=[...a.params.visualW];document.querySelector('#opts button').click();return {next:Object.keys(a.S.answers).find(k=>!a.S.answers[k])??null,noFeedthrough:b.every((v,i)=>v===a.params.visualW[i]),visible:!document.querySelector('#doubt').hidden||!document.querySelector('#result').hidden}})()`);
      assert.equal(state.next,next);assert.ok(state.visible&&state.noFeedthrough);await sleep(45);
    }
    await retry(()=>evaluate(s,'__start.params.visualW[2]>.98&&__start.S.merge>.98'));
    await evaluate(s,"__start.undo('person');true");await sleep(120);
    await evaluate(s,"document.querySelectorAll('#opts button')[1].click();true");
    await retry(()=>evaluate(s,'__start.S.merge<.02'));
    await evaluate(s,'__start.setH(.12);true');await sleep(60);
    const {targetId:other}=await cdp('Target.createTarget',{url:'about:blank'});
    await cdp('Target.activateTarget',{targetId:other});
    let hidden=false;
    try{await retry(()=>evaluate(s,'document.hidden'),1500);hidden=true;}catch{}
    const visibility={observed_hidden:hidden};
    if(hidden){
      const before=await evaluate(s,'({draw:__start.S.draws,w:[...__start.params.visualW],time:__start.params.time})');
      await sleep(600);
      const after=await evaluate(s,'({draw:__start.S.draws,w:[...__start.params.visualW],time:__start.params.time})');
      assert.deepEqual(before,after,'hidden draw state advanced');
      visibility.before=before;visibility.after=after;
    }
    await cdp('Target.activateTarget',{targetId});
    if(hidden){
      await retry(()=>evaluate(s,`!document.hidden&&__start.S.draws>${visibility.before.draw}`));
      visibility.resumed=await evaluate(s,'({draw:__start.S.draws,w:[...__start.params.visualW],time:__start.params.time})');
      assert.ok(Math.abs(visibility.resumed.time-visibility.before.time)<.2,'hidden time entered visual clock');
    }
    await cdp('Target.closeTarget',{targetId:other});
    await retry(()=>evaluate(s,'!document.hidden&&__start.running&&__start.params.visualW[3]>.98'));
    visibility.events=await evaluate(s,'__visibility');
    const trace=await evaluate(s,'__start.endTrace()');
    const intervals=[],steps=[],trailSteps=[],trailPositionSteps=[];
    for(let i=1;i<trace.length;i++){
      const a=trace[i-1],b=trace[i],dt=b.now-a.now;
      if(dt>0&&dt<300){
        intervals.push(dt);steps.push(Math.max(...b.visualW.map((v,j)=>Math.abs(v-a.visualW[j])))*16.667/dt);
        const x=a.trail[0]||[0,0,0],y=b.trail[0]||[0,0,0];
        assert.ok(y.every(Number.isFinite)&&y[2]>=0&&y[2]<=1.000001);
        trailSteps.push(Math.abs(y[2]-x[2])*16.667/dt);
        if(Math.min(x[2],y[2])>.01)trailPositionSteps.push(Math.hypot(y[0]-x[0],y[1]-x[1])/Math.hypot(width,height)*16.667/dt);
      }
    }
    assert.ok(trace.every(f=>Math.abs(f.visualW.reduce((a,b)=>a+b,0)-1)<1e-6));
    assert.ok(Math.max(...steps)<.22);
    assert.ok(Math.max(...trailSteps)<.21,'pointer strength discontinuity');
    assert.ok(Math.max(0,...trailPositionSteps)<.4,'pointer position discontinuity');
    assert.ok(trace.some(f=>f.trail[0]?.[2]>.1),'pointer field not exercised');
    const result={scenario:`${width}-${lang}`,renderer,frames:trace.length,median_ms:percentile(intervals,.5),p95_ms:percentile(intervals,.95),max_normalized_weight_step:Math.max(...steps),max_normalized_trail_amp_step:Math.max(...trailSteps),max_normalized_trail_position_step:Math.max(0,...trailPositionSteps),visibility,errors:[...errors]};
    assert.deepEqual(errors,[]);
    results.push(result);console.log(JSON.stringify(result));
    await writeFile(join(out,`${result.scenario}${headed?'-headed':''}-trace.json`),JSON.stringify(trace));
    await cdp('Target.closeTarget',{targetId});
  }
  await writeFile(join(out,headed?'report-headed.json':'report.json'),JSON.stringify(results,null,2));
  await cdp('Browser.close').catch(()=>{});
}finally{
  ws?.close();
  if(chrome.exitCode===null)await Promise.race([new Promise(r=>chrome.once('exit',r)),sleep(2500)]);
  if(chrome.exitCode===null){chrome.kill();await sleep(1000);}
  await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:200}).catch(e=>console.error('Temporary profile cleanup:',e.message));
}
