import assert from 'node:assert/strict';
import {analyze,fixtures,initial,transition,validState} from '../site/model.js';
for(const key of Object.keys(fixtures)){
 for(const corrected of [false,true]){
  const a=analyze(key,corrected);
  assert.equal(a.created+a.existing+a.duplicates,a.recognized);
  assert.equal(a.unique,a.created+a.existing);
  assert.equal(a.recognized+a.pending,a.rows.length);
  assert.equal(a.totalCents,a.rows.filter(r=>['new','existing'].includes(r.status)).reduce((n,r)=>n+r.cents,0));
 }
}
const a=analyze('ordinary');assert.deepEqual(a.insight,{kind:'date',day:5,count:7,known:10});assert.equal(a.created,9);assert.equal(a.existing,1);assert.equal(a.pending,1);assert.equal(a.duplicates,1);
assert.equal(analyze('sparse').insight.kind,'scale');assert.equal(analyze('empty').recognized,0);
let s=initial();for(let i=0;i<3;i++)s=transition(s,'next');s=transition(s,'correct');assert.equal(analyze('ordinary',s.corrected).created,10);s=transition(s,'next');s=transition(s,'confirm');assert.equal(s.confirmed,true);assert.ok(validState(s));assert.equal(transition(initial('empty'),'next').scene,0);assert.ok(!validState({...s,scene:99}));assert.ok(!validState({...s,fixture:'__proto__'}));console.log('Synthetic model partitions, insight, recovery and transition assertions passed');
