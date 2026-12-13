import { copy } from './instrument-copy.js';
import { ROWS, DOUBTS, OPTIONS, initial, change, derive, dateOf, cityOf, groups, checks, duplicates, cityEvidence, shared, sheetRow } from './instrument-model.js';
const lang=document.documentElement.dataset.lang, c=copy[lang], locale=lang==='pt'?'pt-BR':'en-GB', study=lang==='pt'?'study-pt.html':'study.html';
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const link=(id,label)=>`<a href="${study}#${id}">${label} ↗</a>`;
const fmtDate=d=>d.month===null?c.unresolvedDate:new Intl.DateTimeFormat(locale,{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(Date.UTC(2000,d.month-1,d.day)));
const fmtCity=v=>v==='Berlin'&&lang==='pt'?'Berlim':v??c.notSet;
const fmtGroup=v=>c[v.toLowerCase()];
let state={...initial}, history=[];
const rm=matchMedia('(prefers-reduced-motion: reduce)');
document.title='Unfold — '+c.title;
$('#instrument').innerHTML=`
<a class="skip" href="#source">${c.sourceJump}</a>
<header class="mast"><a class="wordmark" href="${lang==='pt'?'pt.html':'index.html'}">UNFOLD<span>05</span></a><nav aria-label="${lang==='pt'?'Navegação':'Navigation'}"><a href="${study}">${c.study} ↗</a><a href="${lang==='pt'?'index.html':'pt.html'}" lang="${lang==='pt'?'en':'pt-BR'}">${c.lang}</a><button id="theme" type="button" aria-label="${c.theme}">◐</button></nav></header>
<main><header class="opening"><div><p class="eyebrow">${c.export} / 01</p><h1>${c.title}</h1><p class="dek">${c.subtitle}</p></div><div class="counter"><div><b id="raw-count">${ROWS.length}</b><span>${c.rows}</span></div><span class="arrow" aria-hidden="true">⟶</span><div><b id="contact-count"></b><span>${c.entries}</span></div></div></header>
<div class="statusbar"><div class="status"><span class="stamp">✓ ${duplicates.length} ${c.auto}</span><span id="pending"></span></div><div class="toolbar"><button id="undo" type="button">↶ ${c.undo}</button><button id="reset" type="button">${c.reset}</button></div></div>
<div id="mobile-result"><a href="#output"><span id="mobile-contacts"></span> <span>${c.resultJump} ↓</span></a></div>
<div class="workspace"><section id="source" tabindex="-1" aria-labelledby="source-title"><div class="section-head"><div><p class="eyebrow">01 / CSV</p><h2 id="source-title">${c.source}</h2></div></div><p class="small-intro">${c.sourceIntro}</p><div id="material"></div></section>
<aside id="output" tabindex="-1" aria-labelledby="output-title"><div class="section-head"><div><p class="eyebrow">02 / ${c.entries}</p><h2 id="output-title">${c.output}</h2></div><a href="#source" class="mobile-link">${c.sourceJump} ↑</a></div><p class="small-intro" id="result-status"></p><div class="result-paper"><div class="result-summary" id="result-summary"></div><div id="contact-groups"></div><div class="result-bottom">${link('value',c.value)}</div></div></aside></div>
<footer><p>${c.foot}</p>${link('evidence',c.evidenceLink)}</footer><div id="announcement" class="sr" role="status" aria-live="polite"></div></main>`;
const sourceRow=(i,extra='')=>{
 const [name,email,phone,city,date,group]=ROWS[i],dup=duplicates.find(d=>d.i===i);
 return `<tr class="record ${extra}" data-row="${i}" id="source-r${i}" tabindex="-1" ${dup?'data-duplicate':''}>
 <th scope="row"><span class="record-head"><span class="record-id">${String(sheetRow(i)).padStart(2,'0')}</span><span>${esc(name)}</span></span><span class="record-email">${esc(email)}</span>${DOUBTS.person.rows.includes(i)||DOUBTS.city.rows.includes(i)?`<span class="record-phone">${esc(phone)}</span>`:''}</th>
 <td><span class="date-value" data-date="${i}"></span><span class="original" data-original-date="${i}"></span></td>
 <td><span class="city-value" data-city="${i}"></span><span class="original" data-original-city="${i}"></span></td></tr>`;
};
const caption=(n,t)=>`<tr class="group-caption"><th colspan="3" scope="colgroup"><span>${n}</span> ${t}</th></tr>`;
const decision=(key,label,note,anchor,detail)=>`<tr class="decision-row ${key}"><td colspan="3"><div class="decision" role="group" aria-label="${label}"><span class="key">${label}</span><div class="decision-buttons">${OPTIONS[key].map(v=>`<button type="button" data-key="${key}" data-value="${v}" aria-pressed="false">${c[v]}</button>`).join('')}<button type="button" class="clear" data-key="${key}" data-value="null" aria-label="${c.clear}: ${label}" disabled>↶</button></div></div><p class="decision-note">${note} ${link(anchor,c[anchor==='recognition'?'recognition':anchor==='agency'?'agency':'selectivity'])}</p>${detail||''}</td></tr>`;
const evidence=(label,html)=>`<details class="evidence"><summary>${label}</summary>${html}</details>`;
const originalList=indices=>`<p>${c.name} / ${c.phone} / ${c.city} / ${c.date} / ${c.group}</p><ul>${indices.map(i=>`<li>${c.sourceRow} ${sheetRow(i)} · ${ROWS[i].map((v,j)=>j===5?fmtGroup(v):esc(v??'—')).join(' / ')}</li>`).join('')}</ul>`;
$('#material').innerHTML=`<table class="source-sheet"><colgroup><col><col><col></colgroup><thead><tr><th scope="col">${c.name}</th><th scope="col">${c.date}</th><th scope="col">${c.city}</th></tr></thead>
<tbody class="issue" id="marina-pair">${caption('A',c.dateHead)}${sourceRow(0)}${sourceRow(4)}
${decision('birthday',c.read,c.dateNote,'recognition',evidence(c.evidence,`<p>Caio · 25/12</p>${originalList([0,4,1])}`))}
${decision('person',c.identity,c.identityNote,'agency',evidence(c.evidence,`<p>${c.phone}: ${esc(ROWS[0][2])} · 03/04</p>${originalList([0,4])}`))}</tbody>
<tbody class="issue" id="city-block">${caption('B',c.cityHead)}${[1,2,3].map(i=>sourceRow(i)).join('')}
${decision('city',c.cityOperation,c.cityNote,'selectivity',evidence(c.evidence,`<ul>${cityEvidence.map(e=>`<li>${ROWS[e.i][0]} · ${e.prefix} → ${e.known.join(', ')}</li>`).join('')}</ul>${originalList([0,1,2,3,5])}`))}</tbody>
<tbody id="known-block">${caption('C',c.known)}${sourceRow(5)}${sourceRow(6)}<tr class="decision-row"><td colspan="3"><div class="auto-line">✓ ${c.dup} ${sheetRow(5)} · ${c.excluded}${evidence(c.evidence,`<p>${c.autoEvidence}</p>${originalList([5,6])}`)}</div></td></tr>${sourceRow(7)}${sourceRow(8)}<tr><td colspan="3">${evidence(`${checks.checks.n} ${c.checks}`,`<p>${c.refused}</p>${originalList([7,8])}${link('evidence',c.evidenceLink)}`)}</td></tr></tbody></table>`;
const groupNodes=new Map(),contactNodes=new Map(),animations=new Map();
let dragged=null;
for(const g of groups){
 const section=document.createElement('section');section.className='contact-group';
 section.innerHTML=`<div class="group-header"><h3>${fmtCity(g)}</h3><span></span></div><ul class="contact-list" role="list"></ul>`;
 $('#contact-groups').append(section);groupNodes.set(g,section);
}
const metric=(key,label)=>`<div><b id="${key}">0</b><span>${label}</span></div>`;
$('#result-summary').innerHTML=metric('march-count',c.march)+metric('april-count',c.april)+metric('missing-count',c.missing);
function makeContact(key){
 const el=document.createElement('li');el.className='contact';el.dataset.contact=key;
 el.innerHTML='<div><p class="contact-name"></p><div class="contact-emails"></div><span class="identity-label"></span><span class="contact-source"><button type="button"></button></span></div><div class="contact-date"></div>';
 const b=$('button',el);b.addEventListener('click',()=>showSources(el._sources));
 if(['r0','r4'].includes(key)){
  el.addEventListener('dragstart',event=>{
   if(state.person==='same'){event.preventDefault();return;}
   dragged=key;event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',key);el.dataset.dragging='true';
  });
  el.addEventListener('dragover',event=>{
   if(dragged&&dragged!==key&&state.person!=='same'){event.preventDefault();event.dataTransfer.dropEffect='move';el.dataset.drop='true';}
  });
  el.addEventListener('dragleave',()=>delete el.dataset.drop);
  el.addEventListener('drop',event=>{
   if(dragged&&dragged!==key&&state.person!=='same'){event.preventDefault();delete el.dataset.drop;dragged=null;update(change(state,'person','same'));}
  });
  el.addEventListener('dragend',()=>{dragged=null;for(const node of contactNodes.values()){delete node.dataset.dragging;delete node.dataset.drop;}});
 }
 contactNodes.set(key,el);return el;
}
function showSources(indices){
 $$('.record').forEach(r=>r.dataset.highlight=String(indices.includes(+r.dataset.row)));
 const row=$('#source-r'+indices[0]);row.focus({preventScroll:true});row.scrollIntoView({block:'center',behavior:'auto'});
}
function visualSnapshot(){
 const rects=new Map();for(const [k,el] of contactNodes)if(el.isConnected&&!el.hidden)rects.set(k,el.getBoundingClientRect());
 for(const [k,a] of animations){a.cancel();animations.delete(k);}
 return rects;
}
let ghost=null;
function moveGhost(rect,to,el,opacity=.8){
 if(!rect||!to||rm.matches||!el)return;
 if(ghost){ghost.remove();ghost=null;}
 const clone=el.cloneNode(true);clone.classList.add('contact-ghost');clone.removeAttribute('data-contact');clone.inert=true;clone.setAttribute('aria-hidden','true');
 Object.assign(clone.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
 document.body.append(clone);ghost=clone;
 const a=clone.animate([{transform:'translate(0,0)',opacity},{transform:`translate(${to.left-rect.left}px,${to.top-rect.top}px)`,opacity:0}],{duration:240,easing:'cubic-bezier(.2,.7,.2,1)'});
 a.onfinish=()=>{clone.remove();if(ghost===clone)ghost=null;};
}
function paint(animate=true){
 const old=visualSnapshot(), model=derive(state), s=model.summary;
 const oldGhost=ghost?{rect:ghost.getBoundingClientRect(),opacity:+getComputedStyle(ghost).opacity}:null;
 if(ghost){ghost.remove();ghost=null;}
 if(oldGhost&&!old.has('r4'))old.set('r4',oldGhost.rect);
 for(const i of ROWS.keys()){
  const d=dateOf(i,state),dc=$('[data-date="'+i+'"]'),dc0=$('[data-original-date="'+i+'"]');
  dc.textContent=d.raw;
  dc.classList.toggle('marked',d.month===null);dc.classList.toggle('applied',DOUBTS.birthday.rows.includes(i)&&d.month!==null);
  dc0.textContent=DOUBTS.birthday.rows.includes(i)?(d.month!==null?'→ '+fmtDate(d):'? '+c.datePending):'';
  const city=cityOf(i,state),cc=$('[data-city="'+i+'"]'),cc0=$('[data-original-city="'+i+'"]');
  cc.textContent=ROWS[i][3]??'—';
  cc.classList.toggle('marked',!city&&state.city===null);cc.classList.toggle('applied',!!city||state.city==='empty');
  cc0.textContent=ROWS[i][3]===null?(city?'→ '+fmtCity(city):state.city==='empty'?c.cityKept:c.notSet):'';
 }
 $('#marina-pair').dataset.identity=state.person??'pending';$('#city-block').dataset.assignment=state.city??'pending';
 $('.person .key').textContent=state.person==='same'?'2 → 1 ✓':state.person==='two'?'2 → 2 ✓':c.identity;
 $('.city .key').textContent=state.city==='sp'?'3 → '+fmtCity('São Paulo')+' ✓':state.city==='empty'?'3 → — ✓':c.cityOperation;
 $$('button[data-key]').forEach(b=>{const v=b.dataset.value;b.disabled=v==='null'&&state[b.dataset.key]===null;if(v!=='null')b.setAttribute('aria-pressed',String(state[b.dataset.key]===v));});
 $('#contact-count').textContent=model.contacts.length;$('#pending').textContent=model.pending?model.pending+' '+c.pending:c.done;$('#result-status').textContent=model.pending?c.partial:c.ready;
 $('#undo').disabled=!history.length;$('#reset').disabled=Object.values(state).every(v=>v===null);
 $('#march-count').textContent=s.march.length;$('#april-count').textContent=s.april.length;$('#missing-count').textContent=s.withoutCity.length;
 const example=model.contacts.find(v=>v.key==='r5');$('#mobile-contacts').textContent=example.name+' · '+fmtDate(example.date)+' · '+fmtCity(example.city);
 const current=new Set(model.contacts.map(v=>v.key)),removed=contactNodes.get('r4');
 for(const [k,el] of contactNodes)if(!current.has(k))el.remove();
 for(const g of groups){
  const sec=groupNodes.get(g),list=$('ul',sec),rows=model.contacts.filter(v=>v.city===g);
  sec.hidden=rows.length===0;$('span',sec).textContent=rows.length;
  const rank=k=>k==='r0'?0:k==='r4'?1:2;rows.sort((a,b)=>rank(a.key)-rank(b.key));
  for(const [i,row] of rows.entries()){
   const el=contactNodes.get(row.key)||makeContact(row.key);
   if(list.children[i]!==el)list.insertBefore(el,list.children[i]||null);
   el._sources=row.sources;el.draggable=['r0','r4'].includes(row.key)&&state.person!=='same';el.dataset.provisional=String(row.date.month===null||row.city===null||(['r0','r4'].includes(row.key)&&state.person===null));
   $('.contact-name',el).textContent=row.name;
   const em=$('.contact-emails',el);const emailText=row.emails.join('\n');
   if(em.dataset.value!==emailText){em.dataset.value=emailText;em.replaceChildren(...row.emails.map(email=>{const sp=document.createElement('span');sp.className='contact-email';sp.textContent=email;return sp;}));}
   const id=$('.identity-label',el);id.textContent=['r0','r4'].includes(row.key)?(state.person==='same'?c.identityMerged:state.person==='two'?c.identitySeparate:c.identityPending):'';
   if(['r0','r4'].includes(row.key)){
    let direct=$('.contact-operation',el);
    if(!direct){direct=document.createElement('div');direct.className='contact-operation';el.firstElementChild.append(direct);
      const b=document.createElement('button');b.type='button';b.addEventListener('click',()=>update(change(state,'person',state.person==='same'?'two':'same')));direct.append(b);
    }
    const b=$('button',direct);b.textContent=state.person==='same'?(lang==='pt'?'Separar novamente':'Split again'):(lang==='pt'?'Unir registros':'Join records');
    direct.hidden=row.key==='r4';
   }
   const date=$('.contact-date',el);date.textContent=fmtDate(row.date);date.classList.toggle('unknown',row.date.month===null);
   $('button',el).textContent=c.sourceLink+' · '+row.sources.map(sheetRow).join(' + ');$('button',el).setAttribute('aria-label',c.sourceLink+': '+row.name+' · '+row.sources.map(sheetRow).join(' + '));
  }
 }
 if(animate&&!rm.matches){
  if(state.person==='same'&&old.has('r4'))moveGhost(old.get('r4'),contactNodes.get('r0').getBoundingClientRect(),removed,oldGhost?.opacity??.8);
  for(const [k,el] of contactNodes){
   if(!el.isConnected)continue;const to=el.getBoundingClientRect(),from=old.get(k)||(k==='r4'?old.get('r0'):null);if(!from)continue;
   const dx=from.left-to.left,dy=from.top-to.top;if(Math.abs(dx)+Math.abs(dy)<1)continue;
   const a=el.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'translate(0,0)'}],{duration:230,easing:'cubic-bezier(.2,.7,.2,1)'});
   animations.set(k,a);a.onfinish=()=>{if(animations.get(k)===a)animations.delete(k);};
  }
 }
 $('#instrument').dataset.ready='1';
}
function update(next){
 if(JSON.stringify(next)===JSON.stringify(state))return;
 history.push(state);state=next;paint();announce();
}
function announce(){const d=derive(state);$('#announcement').textContent=c.changed+' · '+d.contacts.length+' '+c.entries+' · '+d.pending+' '+c.pending;}
$('#material').addEventListener('click',e=>{
 const b=e.target.closest('button[data-key]');if(!b)return;
 update(change(state,b.dataset.key,b.dataset.value==='null'?null:b.dataset.value));
 if(b.disabled)$(`button[data-key="${b.dataset.key}"][data-value]:not(:disabled)`).focus();
});
$('#undo').addEventListener('click',()=>{if(history.length){state=history.pop();paint();announce();if($('#undo').disabled)$('button[data-key=birthday]').focus();}});
$('#reset').addEventListener('click',()=>{update({...initial});$('button[data-key=birthday]').focus();});
$('#theme').addEventListener('click',()=>{const root=document.documentElement;root.dataset.theme=getComputedStyle(root).colorScheme==='dark'?'light':'dark';});
rm.addEventListener('change',()=>{if(rm.matches){visualSnapshot();ghost?.remove();ghost=null;}});
paint(false);
window.__instrument={get state(){return {...state}},get result(){return derive(state)},change:(k,v)=>update(change(state,k,v)),get history(){return history.length}};
