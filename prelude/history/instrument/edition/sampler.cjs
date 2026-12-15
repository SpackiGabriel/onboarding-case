const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{const b=await chromium.launch({args:['--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:720,height:528}})
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,450))})
await p.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0"><div style="width:720px;height:528px"></div>'}))
await p.goto('http://localhost:5173/blank')
await p.evaluate(async()=>{window.v=await (await import('/edition/viewer.js')).makePlayer()})
for(const [i,a,z,n] of [[0,1,85,108],[1,96,151,90],[2,154,240,126]]){
const dir='/tmp/score'+i
fs.mkdirSync(dir,{recursive:true})
for(let k=0;k<=n;k++){
 const data=await p.evaluate(frame=>{
  const e=document.querySelector('div')
  v.render(e,frame)
  const c=document.createElement('canvas');c.width=720;c.height=528
  const ctx=c.getContext('2d')
  ctx.fillStyle='#1c1916';ctx.fillRect(0,0,720,528);ctx.drawImage(e.firstChild,0,0,720,528)
  return c.toDataURL('image/jpeg',.96).split(',')[1]
 },a+(z-a)*k/n)
 fs.writeFileSync(dir+'/'+k+'.jpg',Buffer.from(data,'base64'))
 if(k%15===0)console.log(i,k,Date.now())
}
require('child_process').execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','15','-i',dir+'/%d.jpg','-c:v','libx264','-g','10','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart','public/movement'+i+'.mp4'])
}
await b.close()})().catch(e=>{console.log(e);process.exit(1)})
