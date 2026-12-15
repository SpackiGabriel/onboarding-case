const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
 const b=await chromium.launch()
 const p=await b.newPage()
 p.on('pageerror',e=>console.log(e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text())})
 await p.goto('http://localhost:5173')
 await p.waitForTimeout(1650)
 console.log(await p.locator('canvas').first().getAttribute('data-pose',{timeout:2500}))
 for(const [i,w,h] of [[0,1440,900],[1,390,844],[2,1280,800]]){
 await p.setViewportSize({width:w,height:h})
 await p.waitForTimeout(350)
 await p.screenshot({path:'/tmp/s'+i+'.jpg',quality:90})
 }
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.setViewportSize({width:960,height:670})
 for(let i=0;i<3;i++){
 await p.waitForTimeout(300)
 const d=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/webp',.84))
 fs.writeFileSync('public/print'+(i||'')+'.webp',Buffer.from(d.split(',')[1],'base64'))
 await p.click('#next')
 }
 await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
