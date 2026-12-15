const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {AxeBuilder}=require('@axe-core/playwright')
;(async()=>{
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
for(const width of [1440,390]){
 const ctx=await b.newContext({viewport:{width,height:width===390?844:900}})
 const p=await ctx.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 const wait=t=>p.waitForTimeout(t), snap=n=>p.screenshot({path:'/tmp/live'+width+n+'.jpg',quality:92})
 await p.goto('http://localhost:4173/'+(width===390?'pt.html':''))
 await p.evaluate(()=>document.fonts.ready)
 await wait(1250);await snap('cover')
 const poly=p.locator('#reeds polygon').nth(11)
 const hit=await poly.evaluate(el=>{const pts=[...el.points],q=pts[2],r=pts[11],v=new DOMPoint((q.x+r.x)/2,(q.y+r.y)/2).matrixTransform(el.getScreenCTM());return [v.x,v.y]})
 await p.mouse.click(...hit);await wait(90);console.log('reed hit',hit,await p.locator('#sound').getAttribute('aria-pressed'))
 if(await p.getAttribute('#sound','aria-pressed')==='true')await p.click('#sound')
 await p.locator('#reeds').focus();await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');await wait(140)
 assert.equal(await p.getAttribute('#sound','aria-pressed'),'true');await p.click('#sound')
 await p.mouse.wheel(0,240);await wait(320);await snap('transition')
 await p.click('.enter');await wait(120)
 for(let id=0;id<3;id++){
 const f=p.locator('.stage').nth(id)
 await f.evaluate(e=>e.scrollIntoView({block:'center'}))
 const vid=f.locator('video')
 await vid.waitFor({timeout:10000})
 await wait(650)
 const r=await vid.evaluate(async v=>{
  let now=performance.now(),frames=new Set(),samples=[]
  while(performance.now()-now<1300){await new Promise(requestAnimationFrame);frames.add(v.dataset.frame);samples.push(v.currentTime)}
  return [frames.size,samples[0],samples.at(-1),v.videoWidth,v.getVideoPlaybackQuality().droppedVideoFrames,v.error?.message]
 })
 console.log(width,id,r)
 assert(r[0]>10&&r[2]>r[1])
 await f.locator('button').click()
 const row=[]
 for(const v of [0,250,500,750,1000]){
  await f.locator('input').evaluate((input,v)=>{input.value=v;input.dispatchEvent(new Event('input'))},v)
  await wait(180)
  row.push(await vid.evaluate(v=>[+v.currentTime.toFixed(2),v.dataset.frame]))
  if(v===500||v===1000)await snap(id+'-'+v)
 }
 console.log(row)
 await f.locator('button').click()
 await wait(320);assert.equal(await f.locator('button').getAttribute('data-state'),'playing')
 await f.locator('button').click()
 }
 await p.click('#switch');assert((await p.locator('.preview tr').nth(2).innerText()).includes(width===390?'Vazio':'Blank'))
 await p.click('#switch')
 await p.locator('details summary').nth(1).click()
 const [download]=await Promise.all([p.waitForEvent('download'),p.click('a[download]')]);assert.equal(download.suggestedFilename(),'claim_test.py')
 const axe=await new AxeBuilder({page:p}).analyze();console.log('axe-motion',axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),errors)
 await ctx.close()
}
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
