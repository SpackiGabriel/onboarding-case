const {chromium}=require('playwright'),{AxeBuilder}=require('@axe-core/playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const base='http://localhost:4173/'
for(let [width,height,pt] of [[1440,900,false],[390,844,true],[320,650,true],[768,1024,false],[1024,768,true],[430,932,false],[844,390,true]]){
 const c=await b.newContext({viewport:{width,height},reducedMotion:'reduce'})
 const p=await c.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 await p.addInitScript(()=>{window.cls=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)cls+=e.value})).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>window.lcp=l.getEntries().at(-1).startTime).observe({type:'largest-contentful-paint',buffered:true})})
 await p.goto(base+(pt?'pt.html':''))
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(450)
 const shot=async n=>p.screenshot({path:'/tmp/a'+width+n+'.jpg',quality:90})
 console.log(width,await p.evaluate(()=>[document.documentElement.scrollWidth,window.lcp,window.cls,performance.getEntriesByType('resource').reduce((n,e)=>n+e.transferSize,0)]))
 await shot('hero')
 assert.equal(await p.locator('.play:visible').count(),0)
 await p.keyboard.press('Tab');assert(await p.locator('.skip').evaluate(e=>e===document.activeElement))
 await p.click('#index');await shot('index');await p.keyboard.press('Escape')
 await p.click('#index');await p.click('dialog a[href="#mapping"]')
 assert.equal(new URL(p.url()).hash,'#mapping')
 await p.locator('details').evaluateAll(els=>els.forEach(e=>e.open=true))
 console.log('width',await p.evaluate(()=>document.documentElement.scrollWidth),errors)
 await p.locator('.mapPair').evaluate(e=>e.scrollIntoView({block:'center'}));await shot('map')
 if([1440,390].includes(width)){
  await p.locator('.ledger').evaluate(e=>e.scrollIntoView({block:'center'}))
  await p.locator('.leases button').nth(1).click()
  await shot('keys')
  assert((await p.locator('.readout').first().innerText()).includes('02'))
  let axe=await new AxeBuilder({page:p}).analyze()
  console.log('axe',axe.violations.map(v=>[v.id,v.nodes.map(n=>n.target).join(' '),v.nodes[0].failureSummary]).slice(0,10))
  await p.locator('footer a:last-child').click()
  await p.click('#sound');assert.equal(await p.getAttribute('#sound','aria-pressed'),'true');await p.click('#sound')
  await p.click('.langs a:not([aria-current])');await p.waitForLoadState('load');assert.equal(await p.getAttribute('html','lang'),pt?'en':'pt-BR')
 }
 await c.close()
}
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
