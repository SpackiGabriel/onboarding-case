import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {typeFx} from './type-fx'
import {EASE} from './ease'
gsap.registerPlugin(ScrollTrigger)
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const pt=document.documentElement.lang==='pt-BR'
const t=(a,b)=>pt?b:a
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const motion=gsap.matchMedia()
motion.add('(prefers-reduced-motion: no-preference)',()=>{
 const fx=typeFx($('h1'),'blur-resolve',{colors:['#f6efe2'],blur:5,track:.018})
 gsap.fromTo(fx,{p:.18},{p:1,duration:.85,ease:'none'})
 gsap.from('.pair:first-child .sheet',{y:24,opacity:.25,duration:.85,ease:EASE.arrive})
 gsap.from('.pair:first-child .print',{y:56,opacity:0,duration:.95,delay:.12,ease:EASE.arrive})
 gsap.from('.pair:first-child .hit',{boxShadow:'none',background:'transparent',stagger:.11,duration:.42,delay:.42})
 const tl=gsap.timeline({scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}})
 tl.to('.art',{yPercent:13,ease:'none'},0).to('.intro',{opacity:.12,y:40,ease:'power2.in'},0)
 const move=e=>{
  if(e.pointerType==='mouse')gsap.to('.stack',{rotateY:(e.clientX/innerWidth-.5)*7,rotateX:(.5-e.clientY/innerHeight)*7,duration:.8,overwrite:true})
 }
 $('.hero').addEventListener('pointermove',move)
 return ()=>{$('.hero').removeEventListener('pointermove',move);fx.destroy()}
})
let cargo=false
all('.switch button').forEach(button=>button.onclick=()=>{
 cargo=!cargo
 const pair=all('.pair')[Number(cargo)]
 all('.pair').forEach(p=>p.hidden=p!==pair)
 $('.switch output').innerHTML=(cargo?'02':'01')+' <b>/ 02</b> <strong>'+(cargo?'CargoPrice':'Soleira')+'</strong>'
 if(!reduced.matches)gsap.fromTo(pair.children,{opacity:.2,y:22},{opacity:1,y:0,duration:.55,stagger:.08,ease:'power3.out',overwrite:true})
})
function reveal(list,index){
 list.forEach((img,i)=>{
  img.toggleAttribute('aria-hidden',i!==index)
  if(i!==index)img.setAttribute('aria-hidden','true')
  gsap.to(img,{opacity:i===index?1:0,duration:reduced.matches?0:.24,overwrite:true})
 })
}
const stills=all('.screen img')
let scene=0
function select(i){
 if(scene===i)return
 scene=i
 reveal(stills,i)
 $('.under output').textContent='0'+(i+1)+' / 04'
}
motion.add('(min-width:761px)',()=>{
 const articles=all('.scenes article')
 ScrollTrigger.create({trigger:'.story',start:'top bottom',end:'bottom top',onUpdate(){
  const i=articles.findLastIndex(a=>a.getBoundingClientRect().top<=innerHeight*.5)
  select(Math.max(0,i))
 }})
})
all('details').forEach(d=>d.ontoggle=()=>ScrollTrigger.refresh())
const frames=all('.viewport img'),seek=all('.seek button'),play=$('.play')
let frame=0,timer,entered=false
function show(i){
 frame=(i+frames.length)%frames.length
 reveal(frames,frame)
 $('figcaption output').textContent=frames[frame].alt
 seek.forEach((button,n)=>button.setAttribute('aria-pressed',n===frame))
}
function run(on){
 clearInterval(timer)
 timer=undefined
 play.classList.toggle('playing',on)
 play.setAttribute('aria-label',on?t('Pause','Pausar'):t('Play','Reproduzir'))
 if(on){
  if(frame===4)show(0)
  timer=setInterval(()=>{show(frame+1);if(frame===4)run(false)},3300)
 }
}
play.onclick=()=>run(!timer)
seek.forEach((b,i)=>b.onclick=()=>{run(false);show(i)})
$('.demo .next').onclick=()=>{run(false);show(frame+1)}
$('.demo .prev').onclick=()=>{run(false);show(frame-1)}
new IntersectionObserver(([entry])=>{
 if(entry.isIntersecting&&!entered&&!reduced.matches){entered=true;run(true)}
 if(!entry.isIntersecting)run(false)
},{threshold:.38}).observe($('.demo'))
document.onvisibilitychange=()=>{if(document.hidden)run(false)}
reduced.onchange=()=>run(false)
all('.options button').forEach((b,i)=>b.onclick=()=>{
 all('.options button').forEach(el=>el.setAttribute('aria-pressed',b===el))
 const cell=$('.compare tbody tr:nth-child(2) td:last-child')
 cell.textContent=i?'—':'Truck'
 $('.compare output').textContent=i?t('Londrina → Itu stays blank for review.','Londrina → Itu fica em branco para revisão.'):t('One default applies to all three routes.','Um valor padrão para as três rotas.')
 if(!reduced.matches)gsap.fromTo(cell,{backgroundColor:'#ff966b44'},{backgroundColor:'transparent',duration:.7})
})
const modal=$('dialog')
all('.expand').forEach(b=>b.onclick=()=>{
 run(false)
 const wide=!!b.closest('.demo'),img=$('dialog img'),src=wide?frames[frame]:stills[scene]
 img.src=src.getAttribute('src');img.alt=src.alt;img.classList.toggle('wide',wide)
 modal.showModal()
 $('dialog div').scrollTo(0,0)
})
modal.onclick=e=>{if(!e.target.closest('div'))modal.close()}
all('.langs a').forEach(a=>a.onclick=()=>{a.hash=window.location.hash})
