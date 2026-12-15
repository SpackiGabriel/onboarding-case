import {gsap} from 'gsap'
import {EASE} from './ease'
import {typeFx} from './type-fx'
import {sculpture} from './art'
const $=s=>document.querySelector(s), pt=document.documentElement.lang==='pt-BR'
const still=matchMedia('(prefers-reduced-motion: reduce)'),dialog=$('dialog')
$('#index').onclick=()=>dialog.showModal()
dialog.onclick=e=>{if(e.target===dialog||e.target.closest('a,button'))dialog.close()}
for(const a of document.querySelectorAll('.lang a'))a.addEventListener('click',()=>sessionStorage.setItem('position',String(scrollY)))
const last=sessionStorage.getItem('position')
if(last){sessionStorage.removeItem('position');document.fonts.ready.then(()=>scrollTo(0,Number(last)))}
let ac,timer,beat=0
const sound=$('#sound')
function play(){
 const notes=[[50,57,64,65,69,64,57,60],[48,55,62,64,67,71,64,55],[46,53,60,65,69,65,60,57]][index]
 const n=notes[beat++%8]
 for(const oct of [1,2,3]){
  const o=ac.createOscillator(), g=ac.createGain(), t=ac.currentTime
  o.frequency.value=440*2**((n-69)/12)*oct
  g.gain.setValueAtTime(0,t)
  g.gain.linearRampToValueAtTime(.072/oct**2,t+.045)
  g.gain.exponentialRampToValueAtTime(.00001,t+3.9/oct)
  o.connect(g).connect(ac.destination)
  o.start(t);o.stop(t+4)
 }
}
sound.onclick=()=>{
 if(ac){clearInterval(timer);ac.close();ac=null}
 else{ac=new AudioContext();ac.resume();play();timer=setInterval(play,680)}
 sound.setAttribute('aria-pressed',String(!!ac))
 sound.lastElementChild.textContent=ac?(pt?'Som ligado':'Sound on'):(pt?'Som desligado':'Sound off')
}
const canvas=$('canvas'), img=$('.print img'), labels=$('.views').dataset.labels.split('|')
const poses=[[.26,-.28,-.26,1.08],[1.02,.64,.4,1.06],[-.5,1.22,-.85,1.12]]
let index=0,render
const view={...poses[0],scroll:0,dx:0,dy:0,entry:0}
let finish
function paint(full=false){

 if(!render)return
 const {scroll:s,entry:e,dx,dy}=view
 clearTimeout(finish)
 const fast=!still.matches && full!==true
 if(fast)finish=setTimeout(()=>paint(true),90)
 render(view[0]+dy+s*.36,view[1]+dx-s*.7+e*.2,view[2]+s*.18,view[3]*(15/(15-s*4)-e*.07),fast)
 img.hidden=true
}
function request(){paint()}
function resize(){
 
 scrollScene(); request()
}
function scrollScene(){
 const progress=still.matches?0:Math.min(1,Math.max(0,scrollY/Math.max(1,$('.reel').offsetHeight-$('.cover').offsetHeight)))
 if(progress===view.scroll)return
 gsap.set(view,{scroll:progress})
 $('.sun').style.transform='translateY('+(9*progress)+'%)'
 request()
}
function select(dir){
 index=(index+dir+3)%3
 $('.count').firstChild.nodeValue='0'+(index+1)+' '
 $('.label').textContent=labels[index]
 if(!render)img.src='./print'+(index||'')+'.webp'
 gsap.to(view,{...poses[index],duration:still.matches?0:.95,ease:EASE.inShot,onUpdate:request,overwrite:'auto'})
 if(ac){beat=0;play()}
}
$('#next').onclick=()=>select(1)
$('#prev').onclick=()=>select(-1)
addEventListener('resize',resize)
addEventListener('scroll',scrollScene,{passive:true})
still.onchange=()=>{if(still.matches){gsap.killTweensOf(view);Object.assign(view,poses[index],{dx:0,dy:0,entry:0})}resize()}
addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||still.matches||scrollY>innerHeight)return
 gsap.to(view,{dx:(e.clientX/innerWidth-.5)*.13,dy:(e.clientY/innerHeight-.5)*.12,duration:.6,ease:'power2.out',onUpdate:request,overwrite:'auto'})
})
resize()
if(!still.matches){
 const fx=typeFx($('h1'),'blur-resolve',{blur:6,track:.035,colors:['#1b1a17']})
 gsap.fromTo(fx,{p:.11},{p:1,duration:1,ease:'none'})
}
sculpture(canvas).then(draw=>{
 render=draw
 if(!still.matches)gsap.fromTo(view,{entry:1},{entry:0,duration:1.05,ease:EASE.arrive,onUpdate:request})
 paint()
}).catch(()=>{canvas.hidden=true})
