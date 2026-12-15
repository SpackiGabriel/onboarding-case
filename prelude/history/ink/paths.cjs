const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch()
 for(const w of [1440,375]){
 const p=await b.newPage({viewport:{width:w,height:w>800?900:812}})
 await p.goto('http://localhost:4173/'+(w===375?'pt.html':''))
 await p.waitForTimeout(1400)
 await p.screenshot({path:'production/cover-'+w+'.jpg',quality:93})
 await p.click('#index');await p.click('dialog a[href="#s2"]')
 await p.waitForURL(url=>url.hash==='#s2',{timeout:2500})
 await p.locator('.proof').evaluate(e=>e.scrollIntoView({block:'center'}))
 await p.screenshot({path:'/tmp/test'+w+'.jpg'})
 const [download]=await Promise.all([p.waitForEvent('download'),p.click('[download]')])
 assert.equal(download.suggestedFilename(),'claim_test.py')
 console.log(w,'index jump, proof, download OK')
 await p.close()
 }
 const c=await b.newContext({javaScriptEnabled:false})
 const p=await c.newPage()
 await p.goto('http://localhost:4173/');await p.click('.read');assert(p.url().endsWith('#s0'))
 console.log('JS off reading OK')
 await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
