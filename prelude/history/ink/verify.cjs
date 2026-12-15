const {chromium}=require('playwright'),{AxeBuilder}=require('@axe-core/playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch()
const base=process.env.BASE||'http://localhost:4173/'
for(const [width,height,pt] of [[1366,768,false],[390,844,true],[320,640,false],[768,1024,true],[1024,768,false],[430,932,false]]){
 const c=await b.newContext({viewport:{width,height},hasTouch:width<600}),p=await c.newPage()
 const wait=t=>p.waitForTimeout(t),shot=n=>p.screenshot({path:'/tmp/'+width+n+'.jpg',quality:86}),pose=()=>p.locator('canvas').getAttribute('data-pose')
 p.on('pageerror',e=>console.error(e))
 await p.addInitScript(()=>{window.shifts=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)window.shifts+=e.value})).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>window.lcp=l.getEntries().at(-1).startTime).observe({type:'largest-contentful-paint',buffered:true})})
 await p.goto(base+(pt?'pt.html':''));await p.waitForSelector('canvas[data-pose]')
 const opening=await pose();await wait(1300);await shot('home')
 console.log(width,opening,await pose(),await p.evaluate(()=>[document.documentElement.scrollWidth,window.lcp,window.shifts,performance.getEntriesByType('resource').reduce((n,e)=>n+e.transferSize,0)]))
 assert(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth))
 if(width!==1366&&width!==390){await c.close();continue}
 const a=await new AxeBuilder({page:p}).analyze()
 console.log('axe',a.violations.map(v=>[v.id,v.nodes.map(n=>n.target).join(',')]))
 await p.keyboard.press('Tab');assert(await p.locator('.skip').evaluate(e=>e===document.activeElement))
 await p.mouse.move(width*.9,120);await wait(800);console.log('pointer',await pose())
 await p.click('#sound');assert.equal(await p.getAttribute('#sound','aria-pressed'),'true');await p.click('#sound')
 await p.click('#next')
 const frames=await p.evaluate(()=>new Promise(resolve=>{let last=performance.now(),dt=[],poses=new Set();function measure(t){dt.push(t-last);last=t;poses.add(document.querySelector('canvas').dataset.pose);if(dt.reduce((a,b)=>a+b,0)>1200)resolve([dt.length,poses.size,Math.max(...dt)]);else requestAnimationFrame(measure)}requestAnimationFrame(measure)}))
 console.log('frames, poses, max gap',frames);await shot('next')
 await p.click('#prev');await wait(1200)
 for(const f of [0,.25,.5,.75,1,2.5]){
 await p.evaluate(f=>scrollTo(0,(document.querySelector('.reel').offsetHeight-document.querySelector('.cover').offsetHeight)*f),f);await wait(220);console.log(f,await pose());if(f===1||f===2.5)await shot('scroll'+f)
 }
 await p.evaluate(()=>scrollTo(0,0));await p.click('#index');await shot('menu');await p.keyboard.press('Escape')
 for(let i=0;i<4;i++){await p.locator('#s'+i).evaluate(e=>e.scrollIntoView());await wait(100);await shot('section'+i)}
 await p.click('footer a:last-child');await p.click('.read');await wait(150);assert.equal(new URL(p.url()).hash,'#s0')
 await p.evaluate(()=>scrollTo(0,0));await p.click('.lang a:not([aria-current])');await p.waitForLoadState('load')
 assert.equal(await p.getAttribute('html','lang'),pt?'en':'pt-BR')
 await p.emulateMedia({reducedMotion:'reduce'});await p.reload();await p.waitForSelector('canvas[data-pose]');await shot('still');await p.click('#next');await wait(180);const after=await pose();await p.mouse.wheel(0,140);await wait(250);assert.equal(await pose(),after)
 await c.close()
}
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
