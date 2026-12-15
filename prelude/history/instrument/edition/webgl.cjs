const {chromium}=require('playwright')
;(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:1024,height:768}})
p.on('pageerror',e=>console.log(e.message))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,280))})
await p.goto('http://localhost:4173/?webgl')
for(let i=0;i<3;i++){
const f=p.locator('figure.stage').nth(i)
await f.evaluate(e=>e.scrollIntoView({block:'center'}))
await f.locator('canvas').waitFor({timeout:24000})
const poses=[]
for(const value of [0,250,500,750,1000]){
 poses.push(await f.evaluate((e,value)=>{const el=e.querySelector('input');el.value=value;el.dispatchEvent(new Event('input'));return e.querySelector('canvas').dataset.pose},value))
 if(value===500)await p.screenshot({path:'/tmp/wgl'+i+'.jpg',quality:90})
}
console.log('webgl',i,poses)
if(new Set(poses).size<5)throw Error('Stationary poses')
}
await b.close()})().catch(e=>{console.error(e);process.exit(1)})
