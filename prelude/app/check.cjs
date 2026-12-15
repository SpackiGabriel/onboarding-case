const {chromium}=require('playwright')
const {AxeBuilder}=require('@axe-core/playwright')
const assert=require('node:assert/strict')
const {preview}=require('vite')
const fs=require('node:fs')
async function check(){
const server=await preview({preview:{host:'127.0.0.1',port:4199,strictPort:true}})
const browser=await chromium.launch({args:['--no-sandbox']})
try{
await Promise.all([[1440,900],[390,844],[1024,768],[375,812]].map(async ([width,height],i)=>{
const ctx=await browser.newContext({viewport:{width,height},reducedMotion:i>1?'reduce':'no-preference'})
const p=await ctx.newPage(),errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
await p.goto('http://127.0.0.1:4199/'+(i>1?'pt.html':''))
const snap=async name=>{if(process.env.PROOF){fs.mkdirSync(process.env.PROOF,{recursive:true});await p.screenshot({path:process.env.PROOF+'/'+name+i+'.jpg',quality:90})}}
const go=async s=>{await p.locator(s).first().evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await p.waitForTimeout(420)}
await p.waitForTimeout(1350)
await snap('home')
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
await p.click('.switch .next');await p.waitForTimeout(700);await snap('freight')
assert(await p.locator('.freight').isVisible())
await p.click('.switch .prev')
await go('.scenes article');await snap('sol')
await p.locator('summary').first().press('Enter');await p.locator('summary').first().press('Enter')
await go('.scenes article:nth-child(3)');await snap('handoff')
if(width>760)assert.match(await p.locator('.under output').textContent(),/03/)
await go('.demo')
for(let n=0;n<5;n++){
 await p.locator('.seek button').nth(n).evaluate(b=>b.click());await p.waitForTimeout(310);await snap('cargo'+n+'-')
 assert.equal(await p.locator('.viewport img:not([aria-hidden])').getAttribute('alt'),await p.locator('figcaption output').innerText())
}
await p.locator('.demo .expand').click()
assert(await p.locator('dialog').isVisible())
await p.keyboard.press('Escape')
await go('.rule');await p.locator('.options button').last().click()
assert.equal(await p.locator('.compare tbody tr:nth-child(2) td:last-child').textContent(),'—')
await snap('defaults')
const {violations}=await new AxeBuilder({page:p}).analyze()
console.log(width,'axe',violations.map(v=>[v.id,v.nodes[0].target]),await p.evaluate(()=>({bytes:performance.getEntriesByType('resource').reduce((s,r)=>s+r.encodedBodySize,0),load:performance.getEntriesByType('navigation')[0].loadEventEnd})))
assert.deepEqual(errors,[])
assert.equal(violations.length,0)
await ctx.close()
}))
}finally{await browser.close();server.httpServer.close()}
}
check().catch(err=>{console.error(err);process.exitCode=1})
