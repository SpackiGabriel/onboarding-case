const {chromium}=require('playwright')
;(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1360,height:820}})
p.on('pageerror',e=>console.log(e.message))
await p.goto((process.env.BASE||'http://localhost:4173/')+'#recognition')
await p.waitForSelector('.window.live',{timeout:40000});await p.evaluate(()=>{const b=document.querySelector('.play');if(b.dataset.state==='playing')b.click();let e=document.querySelector('input');e.value=0;e.dispatchEvent(new Event('input'));b.click()})
console.log(await p.evaluate(async()=>{
let f=document.querySelector('canvas'),v=performance.now(),times=[],frames=new Set()
while(performance.now()-v<5000){await new Promise(requestAnimationFrame);times.push(performance.now()-v);frames.add(f.dataset.pose)}
return [times.length,frames.size,times.slice(0,8),times.slice(-8),f.width,f.height]}))
await b.close()})()
