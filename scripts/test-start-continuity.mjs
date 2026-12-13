import assert from 'node:assert/strict';
import { weights, STOPS } from '../site/previews/start/model.js';
import { createPose, createWake } from '../site/previews/start/motion.js';

const near = (a,b,e=1e-10) => assert.ok(Math.abs(a-b)<e, [a,b]);
const convex = w => { near(w.reduce((a,b)=>a+b,0),1); assert.ok(w.every(v=>v>=-1e-12&&v<=1+1e-12)); };
const stops=Object.values(STOPS), order=[3,0,1,2];
for(let i=0;i<3;i++){
  let prev=0;
  for(let k=0;k<=100;k++){
    const w=weights(stops[i]+(stops[i+1]-stops[i])*k/100);
    convex(w); assert.ok(w[order[i+1]]>=prev-1e-12); prev=w[order[i+1]];
    if(k>0&&k<100)assert.ok(prev>0&&prev<1);
    if(k===50)near(prev,0.5);
  }
}
const p=createPose([1,0],90);
p.sample([0,1],0);
let a=p.sample([0,1],140);
let b=p.sample([1,0],140);
for(let i=0;i<2;i++){ near(a.value[i],b.value[i]); near(a.velocity[i],b.velocity[i]); }
let c=p.sample([1,0],140.001);
for(let i=0;i<2;i++)near((c.value[i]-b.value[i])/0.001,b.velocity[i],1e-6);
for(let t=141;t<2000;t+=17)convex(p.sample([1,0],t).value);
near(p.sample([1,0],2000).value[0],1,1e-7);
assert.deepEqual(p.sample([0,1],2000,true).value,[0,1]);
const resultAt = step => {
  const m=createPose([0],92); m.sample([1],0);
  for(let t=step;t<600;t+=step)m.sample([1],t);
  return m.sample([1],600).value[0];
};
near(resultAt(1000/30),resultAt(1000/120));
const wake=createWake(); let old=wake.sample([0,0,0,1],0);
for(let t=0;t<2000;t+=1000/60){
  const h=t<560?STOPS.raw+(STOPS.columns-STOPS.raw)*t/560:STOPS.columns+(STOPS.rows-STOPS.columns)*Math.min(1,(t-560)/540);
  const w=wake.sample(weights(h),t);
  for(const k of ['fastW','slowW','visualW'])convex(w[k]);
  assert.ok(Math.max(...w.visualW.map((v,i)=>Math.abs(v-old.visualW[i])))<.065);
  old=w;
}
console.log('Continuous intervals, convex poses, C0/C1 retarget, time-step invariance and reduced snap passed');
