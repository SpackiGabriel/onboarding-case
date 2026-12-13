import assert from 'node:assert/strict';
import {ROWS,initial,change,derive,dateOf,cityOf,cityEvidence,duplicates} from '../site/previews/instrument/instrument-model.js';
const raw=JSON.stringify(ROWS);
let n=0;
for(const birthday of [null,'mar4','apr3'])for(const city of [null,'sp','empty'])for(const person of [null,'same','two']){
 const state={birthday,city,person},r=derive(state);
 assert.equal(r.contacts.length,person==='same'?7:8);
 assert.equal(r.contacts.length,r.summary.people);
 assert.equal(r.pending,Object.values(state).filter(v=>v===null).length);
 assert.deepEqual(r.contacts.flatMap(c=>c.sources).sort((a,b)=>a-b),[0,1,2,3,4,5,6,7,8]);
 assert.deepEqual([...new Set(r.contacts.flatMap(c=>c.emails))].sort(),[...new Set(ROWS.map(r=>r[1]))].sort());
 const marina=r.contacts.filter(c=>c.name==='Marina Duarte');
 assert.equal(marina.length,person==='same'?1:2);
 if(person==='same'){assert.deepEqual(marina[0].emails,[ROWS[0][1],ROWS[4][1]]);assert.deepEqual(marina[0].sources,[0,4]);}
 const month=birthday==='mar4'?3:birthday==='apr3'?4:null;
 assert.ok(marina.every(c=>c.date.month===month));
 assert.equal(r.summary.march.length,month===3?marina.length:0);
 assert.equal(r.summary.april.length,month===4?marina.length:0);
 assert.equal(r.summary.withoutCity.length,city==='sp'?0:3);
 for(const i of [1,2,3])assert.equal(cityOf(i,state),city==='sp'?'São Paulo':null);
 assert.deepEqual(r.contacts.find(c=>c.key==='r5').sources,[5,6]);
 n++;
}
assert.deepEqual(duplicates,[{i:6,of:5}]);
assert.ok(cityEvidence.every(e=>e.prefix==='+55 11'&&e.known.includes('São Paulo')));
assert.equal(dateOf(1,initial).day,25);
assert.equal(dateOf(1,initial).month,12);
let state=change(initial,'birthday','mar4');state=change(state,'birthday',null);assert.deepEqual(state,initial);
assert.throws(()=>change(initial,'city','invalid'));
assert.throws(()=>change(initial,'invalid',null));
assert.equal(JSON.stringify(ROWS),raw);
console.log(n+' partial and complete model combinations passed; immutable fixture, provenance, duplicate, dates, city, emails, reversal');
