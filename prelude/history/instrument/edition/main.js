import {softwarePlayback,softwareGPU} from './fallback'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {typeFx} from './type-fx'
import {EASE} from './ease'
gsap.registerPlugin(ScrollTrigger)
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const pt=document.documentElement.lang==='pt-BR',t=(a,b)=>pt?b:a
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const dialog=$('dialog')
$('#index').onclick=()=>dialog.showModal()
dialog.onclick=e=>{if(e.target===dialog||e.target.closest('a,button'))dialog.close()}
all('.langs a').forEach(a=>a.addEventListener('click',()=>{
 let nearest=all('main>section').filter(e=>e.getBoundingClientRect().top<=innerHeight*.25).at(-1)
 if(nearest?.id)a.hash=nearest.id
}))
let audio,master,timer,beat=0
const sound=$('#sound')
function note(midi,volume=.08){
 if(!audio||audio.state!=='running'||document.hidden)return
 const t=audio.currentTime
 for(const [partial,gain] of [[1,1],[2.001,.24],[3.02,.07],[5.04,.04]]){
  let o=audio.createOscillator(),g=audio.createGain()
  o.frequency.value=440*2**((midi-69)/12)*partial
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume*gain,t+.016)
  g.gain.exponentialRampToValueAtTime(.0001,t+3/Math.sqrt(partial))
  o.connect(g).connect(master);o.start(t);o.stop(t+3.1)
 }
}
function melody(){
 const score=[50,57,62,65,69,65,62,57,46,53,62,65,69,72,69,65,48,55,64,67,74,67,64,55,50,57,62,65,69,64,62,57]
 const i=beat++%score.length
 if(i%8===0)note(score[i]-12,.076)
 note(score[i],.055)
}
sound.onclick=async()=>{
 if(!audio){
  audio=new AudioContext();master=audio.createGain();master.connect(audio.destination)
  await audio.resume();melody();timer=setInterval(melody,580)
 }else{
  clearInterval(timer);const a=audio
  master.gain.setTargetAtTime(.0001,a.currentTime,.03)
  setTimeout(()=>a.close(),220);audio=null
 }
 sound.setAttribute('aria-pressed',String(!!audio))
 sound.lastElementChild.textContent=audio?t('Sound on','Som ligado'):t('Sound off','Som desligado')
}
const media=gsap.matchMedia()
media.add('(prefers-reduced-motion: no-preference)',()=>{
 const fx=typeFx($('h1'),'blur-resolve',{colors:['#f6eddb'],blur:5,track:.02})
 gsap.fromTo(fx,{p:.13},{p:1,duration:1,ease:'none'})
 const hero=$('.perform')
 gsap.from(hero,{scale:1.04,y:15,duration:1.12,ease:EASE.arrive})
 const tl=gsap.timeline({scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}})
 tl.to('.art',{yPercent:21,scale:1.17,ease:'none'},0).to('.intro',{y:65,opacity:0,ease:'power2.in'},0)
 const pointer=e=>{
  if(e.pointerType!=='mouse')return
  gsap.to(hero,{x:(e.clientX/innerWidth-.5)*16,y:(e.clientY/innerHeight-.5)*11,ease:'power2.out',duration:.7,overwrite:'auto'})
 }
 $('.hero').addEventListener('pointermove',pointer)
 return ()=>{fx.destroy?.();$('.hero').removeEventListener('pointermove',pointer)}
})
let viewer,loading,active=null
const leases=all('.leases>div'),routes=all('.route')
const clips=[[1,85,7.2],[96,151,6],[154,240,8.4]]
const names=t(['Recognition','Continuity','Judgment'],['Reconhecimento','Continuidade','Decisão'])
const approval=$('.decision').textContent
async function load(){
 if(!loading){
  const live=new URLSearchParams(location.search).has('webgl')
  const player=!live&&softwareGPU()?Promise.resolve(softwarePlayback()):import('./viewer').then(v=>v.makePlayer()).catch(()=>softwarePlayback())
  loading=player.then(v=>viewer=v)
 }
 return loading
}
const instances=all('.stage').map((stage,id)=>{
 const box=stage.querySelector('.window'),btn=stage.querySelector('button'),input=stage.querySelector('input')
 const [first,last,seconds]=clips[id]
 const readout=document.createElement('div')
 readout.className='readout';stage.append(readout)
 let movie,progress=1,playing=false,raf=0,start,pointer=0,lastBeat=-1
 function update(v,show=true){
  progress=v
  const frame=first+(last-first)*v
  if(show&&viewer)viewer.render(box,frame,pointer,v,seconds)
  input.value=Math.round(1000*v)
  input.style.setProperty('--progress',v*100+'%')
  stage.querySelector('.elapsed').textContent=(v*seconds).toFixed(1)+' / '+seconds.toFixed(1)+' s'
  if(id===0){
   const count=Math.max(0,Math.min(6,1+Math.floor((frame-12)/11)))
   leases.forEach((el,i)=>{el.classList.toggle('pending',i>=count);el.classList.toggle('reading',count===i+1&&v<.95)})
   const day=leases[Math.max(0,count-1)].dataset.day
   if(lastBeat!==count&&playing&&count)note(day==='10'?69:day==='5'?62:65)
   lastBeat=count
   readout.textContent=frame<12?t('Reading six leases…','Lendo seis contratos…'):frame<71?
    'A–0'+count+'   /   '+t('Due on day ','Vence no dia ')+day+'   /   '+leases[count-1].lastElementChild.textContent:
    t('4 rents due on the 10th  ·  R$ 9,000 per month','4 aluguéis vencem no dia 10  ·  R$ 9.000 por mês')
  }else if(id===1){
   $('.seam').style.setProperty('--place',(10+v*80)+'%')
   const step=v<.35?0:v<.67?1:2
   if(lastBeat!==step&&playing)note([52,59,64][step])
   lastBeat=step
   readout.textContent=t(['Before sign-up · six leases recognized','Sign-up · checking ownership','Account ready · no second upload'],['Antes do cadastro · seis contratos reconhecidos','Cadastro · conferindo a titularidade','Conta criada · sem reenviar a planilha'])[step]
  }else{
   const step=frame<168?0:frame<181?1:frame<218?2:3
   $('.quantity').dataset.step=step
   if(lastBeat!==step&&playing)note([53,60,64,69][step])
   lastBeat=step
   routes.forEach((row,j)=>{
    const end=row.querySelector('strong')
    end.textContent=j<step?end.dataset.final:j===2?'?':'—'
    row.style.setProperty('--join',j<step?1:.14)
   })
   readout.textContent=$('.decision').textContent=step===3?approval:step===2?t('10 shipments or 10 boxes? A person needs to confirm.','10 embarques ou 10 caixas? Alguém precisa confirmar.'):t('De → Origin city · Para → Destination city','De → Origem · Para → Destino')
  }
  input.setAttribute('aria-valuetext',readout.textContent)
 }
 function status(){
  const state=playing?'playing':progress>=1?'ended':'paused'
  btn.dataset.state=state
  btn.setAttribute('aria-label',(playing?t('Pause','Pausar'):progress>=1?t('Replay','Repetir'):t('Play','Reproduzir'))+' · '+names[id])
 }
 function stop(){playing=false;movie?.pause();cancelAnimationFrame(raf);status()}
 function tick(time){
  if(!playing)return
  const p=Math.min(1,Math.max(0,movie&&!movie.error&&!movie.paused?movie.currentTime/seconds:(time-start)/(seconds*1000)))
  update(p)
  if(p>=1)stop();else raf=requestAnimationFrame(tick)
 }
 function play(){
  active?.stop();active=api
  if(progress>=1)progress=0
  playing=true;status();start=performance.now()-progress*seconds*1000
  if(reduced.matches){update(1,false);stop();return}
  if(viewer?.track){
   movie=viewer.track(box)
   movie.currentTime=progress*seconds
   movie.play().catch(()=>{})
  }
  raf=requestAnimationFrame(tick)
 }
 btn.onclick=()=>{if(playing)stop();else play()}
 input.oninput=()=>{active?.stop();active=api;stop();update(input.valueAsNumber/1000,!reduced.matches);status()}
 function seek(v){active?.stop();active=api;stop();update(v,!reduced.matches);status()}
 const api={play,stop,box,update,stage,seek,seekEnd(){update(1,false);status();movie?.pause();if(movie)movie.currentTime=seconds},get progress(){return progress},get playing(){return playing},resize(){viewer?.resize();update(progress,!reduced.matches)}}
 box.onpointermove=e=>{
  if(!viewer||reduced.matches||e.pointerType!=='mouse'||active!==api)return
  pointer=(e.clientX-box.getBoundingClientRect().x)/box.clientWidth-.5
  if(!playing)update(progress)
 }
 update(1,false);status()
 return api
})
const near=new IntersectionObserver(entries=>{
 if(!reduced.matches&&entries.some(e=>e.isIntersecting))load()
},{rootMargin:'650px'})
const seen=new Set()
const observer=new IntersectionObserver(async entries=>{
 for(const e of entries){
  const api=instances.find(i=>i.stage===e.target)
  if(!e.isIntersecting){if(api.playing){api.stop();api.seekEnd()}continue}
  if(reduced.matches||e.intersectionRatio<.45)continue
  await load()
  const rect=e.target.getBoundingClientRect()
  if(rect.bottom<0||rect.top>innerHeight||reduced.matches)continue
  if(!seen.has(api)){seen.add(api);api.play()}
  else if(!api.playing){active?.stop();active=api;api.update(api.progress)}
 }
},{threshold:[0,.45]})
for(const i of instances){near.observe(i.stage);observer.observe(i.stage)}
leases.forEach((row,i)=>{
 row.querySelector('button').onclick=async()=>{
  if(!reduced.matches)await load()
  seen.add(instances[0])
  instances[0].seek((14+i*11)/84)
  note([62,69,69,65,69,69][i])
 }
})
function cut(){
 for(const i of instances){
  i.stop();i.box.classList.remove('live','sampled');i.update(1,false)
  i.stage.querySelector('button').hidden=reduced.matches
 }
 if(!reduced.matches)load().then(()=>active?.resize())
}
if(reduced.matches)cut()
reduced.onchange=cut
addEventListener('resize',()=>active?.resize())
document.addEventListener('visibilitychange',()=>{if(document.hidden)active?.stop()})

// Each hit area is a projection of the corresponding reed in the cover camera.
import bank from './keys.json'
const keyButton=$('#reeds'),keyboard=keyButton.querySelector('svg')
keyboard.innerHTML=bank.map((pts,i)=>`<polygon data-key="${i}" points="${pts.map(p=>p.join(',')).join(' ')}"/>`).join('')
const keys=[...keyboard.children]
let key=8
keys[key].classList.add('current')
function strike(i){
 keys[key].classList.remove('current')
 key=(i+24)%24
 const reed=keys[key];reed.classList.add('hit','current')
 clearTimeout(reed.release)
 reed.release=setTimeout(()=>reed.classList.remove('hit'),160)
 note(45+Math.floor(key/5)*12+[0,3,5,7,10][key%5],.095)
}
keyButton.onpointerover=e=>{
 if(e.target.dataset.key!=null&&e.pointerType==='mouse')strike(+e.target.dataset.key)
}
keyButton.onclick=async e=>{
 if(!audio)await sound.onclick()
 strike(e.target.dataset.key!=null?+e.target.dataset.key:key)
}
keyButton.onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();strike(key+(e.key==='ArrowLeft'?-1:1))}
}
const toggle=$('#switch')
toggle.onclick=()=>{
 const on=toggle.getAttribute('aria-pressed')!=='true'
 toggle.setAttribute('aria-pressed',String(on))
 const basic=t('Rigid truck','Truck')
 const data=on?[basic,t('Blank','Vazio'),t('Articulated','Carreta')]:[basic,basic,basic]
 all('.preview tbody td:last-child').forEach((el,i)=>el.textContent=data[i])
 $('.preview small').textContent=on?t('The vehicle column takes priority. The empty cell on the second route stays blank.','A coluna tem prioridade. A célula vazia da segunda rota continua vazia.'):t('No vehicle column. I applied one shared value to all three routes.','Sem coluna de veículos. Apliquei um só valor às três rotas.')
}
