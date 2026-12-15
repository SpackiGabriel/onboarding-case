const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
for(let w of [1280,390]){
const p=await browser.newPage({viewport:{width:w,height:w===390?844:800}})
const wait=n=>p.waitForTimeout(n)
const snap=n=>p.screenshot({path:'/tmp/p'+w+n+'.jpg',quality:88})
p.on('pageerror',e=>console.log('ERROR',e.message,e.stack?.slice(0,330)))
p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log('console',m.text().slice(0,210))})
p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())})
await p.goto('http://localhost:4173/'+(w===390?'pt.html':''))
await wait(1350);await snap('cover')
await p.click('.enter');await wait(300);await snap('open')
for(let i=0;i<3;i++){
 const fig=p.locator('.stage').nth(i)
 await fig.evaluate(e=>e.scrollIntoView({block:'center'}))
 await wait(i===0?3000:1000)
 const data=()=>fig.evaluate(el=>[el.querySelector('canvas')?.dataset.pose,el.querySelector('.play').dataset.state,el.querySelector('.readout').innerText])
 console.log(w,i,await data())
 await snap('stage'+i)
 for(const progress of [0,250,500,750,1000]){
  await fig.locator('input').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input'))},progress)
  await wait(100);console.log(progress,await data())
  if(progress===500||progress===1000)await snap('stage'+i+'_'+progress)
 }
}
await p.locator('#notes').evaluate(e=>e.scrollIntoView());await wait(200);await snap('end')
await p.close()
}
await browser.close()})().catch(e=>{console.error(e);process.exit(1)})
