import {fixtures,analyze,initial,transition,validState} from './model.js';
const $=id=>document.getElementById(id), pt=document.documentElement.lang==='pt-BR';
const L=(en,br)=>pt?br:en;const num=n=>new Intl.NumberFormat(pt?'pt-BR':'en-US').format(n);
const money=c=>new Intl.NumberFormat(pt?'pt-BR':'en-US',{style:'currency',currency:'BRL'}).format(c/100);
const key='unfold-preview-cost-of-entry-v1';let state=initial(),busy=false,failed=false,ticket=0;
try{const saved=JSON.parse(localStorage.getItem(key));if(validState(saved))state=saved}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
function node(tag,value,cls){const el=document.createElement(tag);if(value!==undefined)el.textContent=value;if(cls)el.className=cls;return el}
const labels={new:L('New','Novo'),existing:L('Existing','Existente'),duplicate:L('Duplicate','Duplicado'),pending:L('Needs review','Pendente')};
function table(f){const t=node('table');t.append(node('caption',L('Fictional workbook · original row numbers','Planilha fictícia · linhas originais')));const head=node('thead'),tr=node('tr');for(const h of [L('Row','Linha'),L('Unit','Unidade'),L('Rent','Aluguel'),L('Due day','Vencimento'),L('Result','Resultado')]){const th=node('th',h);th.scope='col';tr.append(th)}head.append(tr);t.append(head);const body=node('tbody');for(const r of f.rows){const tr=node('tr');if(f.insight.kind==='date'&&r.due===f.insight.day&&['new','existing'].includes(r.status))tr.className='highlight';for(const v of [r.row,r.id,r.cents===null?'—':money(r.cents),r.due??'—',labels[r.status]])tr.append(node('td',v));body.append(tr)}t.append(body);return t}
function button(label,fn){const b=node('button',label);b.type='button';b.addEventListener('click',fn);return b}
function act(event){state=transition(state,event);save();render(true)}
function announce(msg){$('status').textContent=msg}
function choose(key){ticket++;busy=false;failed=false;state=initial(key);save();announce('');render(true)}
function simulate(fail){let own=++ticket;busy=true;failed=false;announce(L('Analyzing the fictional file. You can leave or cancel.','Analisando o arquivo fictício. Você pode sair ou cancelar.'));render(false);setTimeout(()=>{if(own!==ticket)return;busy=false;failed=fail;announce(fail?L('The simulated connection failed. Retry or choose another example.','A conexão simulada falhou. Tente de novo ou escolha outro exemplo.'):L('Analysis ready.','Análise pronta.'));render(false)},matchMedia('(prefers-reduced-motion: reduce)').matches?0:500)}
function render(focus=false){
 const f=analyze(state.fixture,state.corrected),s=state.scene;
 $('fixture').value=state.fixture;
 $('scene-count').textContent=L('Scene','Cena')+' '+(s+1)+' / 5';
 const title=$('scene-title'),lead=$('scene-lead'),metric=$('scene-metric'),detail=$('scene-detail'),actions=$('actions');metric.textContent='';metric.dataset.kind=s===1&&!busy&&!failed?'currency':'number';detail.textContent='';actions.replaceChildren();$('source').replaceChildren(table(f));
 $('decision').hidden=busy||failed||s!==3||state.fixture!=='ordinary'||state.corrected;
 $('result').textContent=L('Recognized rows','Linhas reconhecidas')+': '+num(f.recognized)+' · '+L('New records','Novos registros')+': '+num(f.created);
 if(busy){title.textContent=L('The work continues.','O trabalho continua.');lead.textContent=L('No additional information is required. This is a simulated wait, not a real upload.','Nenhuma informação adicional é necessária. Esta é uma espera simulada, não um envio real.');actions.append(button(L('Cancel wait','Cancelar espera'),()=>choose(state.fixture)));}
 else if(failed){title.textContent=L('An interruption, not a dead end.','Uma interrupção, não um beco sem saída.');lead.textContent=L('The fictional file is still selected.','O arquivo fictício continua selecionado.');actions.append(button(L('Retry','Tentar de novo'),()=>simulate(false)));}
 else if(!f.recognized){title.textContent=L('Nothing to confirm yet.','Nada para confirmar ainda.');lead.textContent=L('This file has no complete rent rows. Showing a discovery would be misleading.','Este arquivo não tem linhas de aluguel completas. Mostrar uma descoberta seria enganoso.');actions.append(button(L('Try a different example','Tentar outro exemplo'),()=>choose('ordinary')));}
 else if(s===0){title.textContent=L('Find what is already there.','Encontre o que já está ali.');if(f.insight.kind==='date'){metric.textContent=num(f.insight.count)+' / '+num(f.insight.known);lead.textContent=L('known due dates fall on day '+f.insight.day+'.','vencimentos conhecidos caem no dia '+f.insight.day+'.');detail.textContent=L('Only distinct recognized units with known due dates are counted.','Contamos apenas unidades distintas reconhecidas com vencimento conhecido.');}else{metric.textContent=num(f.unique);lead.textContent=L('distinct units recognized. No strong date pattern is available.','unidades distintas reconhecidas. Não há um padrão forte de vencimentos.');}actions.append(button(L('See the scale','Ver a dimensão'),()=>act('next')));}
 else if(s===1){title.textContent=L('A portfolio, not a pile of rows.','Uma carteira, não um amontoado de linhas.');metric.textContent=money(f.totalCents);lead.textContent=L('monthly rent across '+f.unique+' distinct recognized units.','de aluguel mensal em '+f.unique+' unidades distintas reconhecidas.');detail.textContent=L('Existing units are included once; missing rents and duplicate rows are excluded.','Unidades existentes entram uma vez; valores ausentes e linhas duplicadas ficam de fora.');actions.append(button(L('Continue with this work','Continuar com este trabalho'),()=>act('next')));}
 else if(s===2){title.textContent=L('A threshold, not a restart.','Uma passagem, não um recomeço.');metric.textContent=num(f.unique);lead.textContent=L('units stay with the same fictional analysis.','unidades permanecem na mesma análise fictícia.');detail.textContent=L('A real product must establish ownership before exposing details. Here the account boundary is simulated; no account, token or personal data exists.','Um produto real precisa estabelecer a titularidade antes de expor detalhes. Aqui a passagem é simulada; não há conta, token ou dado pessoal.');actions.append(button(L('Simulate continuing','Simular continuação'),()=>act('next')));}
 else if(s===3){title.textContent=L('One decision at a time.','Uma decisão por vez.');metric.textContent=num(f.pending);lead.textContent=f.pending?L('rows still need information. Review the fictional amount or leave it unresolved.','linhas ainda precisam de informação. Confira o valor fictício ou deixe pendente.'):L('unresolved rows. You can inspect the entire workbook.','linhas pendentes. Você pode conferir a planilha inteira.');actions.append(button(L('Review outcome','Revisar resultado'),()=>act('next')));}
 else {title.textContent=state.confirmed?L('The next step becomes possible.','O próximo passo se torna possível.'):L('Count what will actually happen.','Conte o que realmente vai acontecer.');metric.textContent=num(f.created);lead.textContent=L('new records in this simulation.','novos registros nesta simulação.');detail.textContent=L(f.existing+' existing · '+f.duplicates+' duplicate · '+f.pending+' unresolved. No actual records are created.',f.existing+' existentes · '+f.duplicates+' duplicados · '+f.pending+' pendentes. Nenhum registro real é criado.');if(!state.confirmed)actions.append(button(L('Confirm simulated review','Confirmar revisão simulada'),()=>act('confirm')));else actions.append(button(L('Start again','Recomeçar'),()=>choose(state.fixture)));}
 $('back').disabled=s===0||busy||failed;$('wait').disabled=busy;$('fail').disabled=busy;
 if(focus)title.focus();
}
$('fixture').addEventListener('change',e=>choose(e.target.value));$('back').onclick=()=>act('back');$('reset').onclick=()=>choose('ordinary');$('correct').onclick=()=>act('correct');$('wait').onclick=()=>simulate(false);$('fail').onclick=()=>simulate(true);
$('enhanced').hidden=false;render();

// Optional opening interactions operate on the same fictional model, never on private data.
const direction=document.body.dataset.direction;
const heroToggle=$('hero-toggle'),heroFeedback=$('hero-feedback');
if(direction==='fold'&&heroToggle){
 const fold=$('fold-object');let opened=false;
 heroToggle.addEventListener('click',()=>{opened=!opened;fold.dataset.open=String(opened);heroToggle.setAttribute('aria-expanded',String(opened));heroToggle.textContent=opened?L('Fold the sheet','Dobrar a folha'):L('Unfold the sheet','Desdobrar a folha');heroFeedback.textContent=opened?L('The sheet and its interpretation are one connected artifact.','A folha e sua interpretação são um único artefato conectado.'):'';});
}
if(direction==='cost'&&heroToggle){
 const compare=$('cost-object');let after=false;
 heroToggle.addEventListener('click',()=>{after=!after;compare.dataset.selected=after?'after':'before';heroToggle.setAttribute('aria-pressed',String(after));heroFeedback.textContent=after?L('One obligation before discovery: provide the file.','Uma obrigação antes da descoberta: fornecer o arquivo.'):L('Two obligations before discovery: account and file.','Duas obrigações antes da descoberta: conta e arquivo.');});
}
if(direction==='recognition'&&heroToggle){
 const facts=analyze('ordinary'),rows=facts.rows.filter(row=>['new','existing'].includes(row.status));let grouped=false;
 const list=$('hero-units');
 function showUnits(){list.replaceChildren();const ordered=grouped?[...rows].sort((a,b)=>a.due-b.due||a.row-b.row):rows;for(const row of ordered){const li=node('li');const label=node('span',row.id);const due=node('strong',L('Day ','Dia ')+String(row.due).padStart(2,'0'));li.append(label,due);if(grouped&&row.due===facts.insight.day)li.className='match';list.append(li)}heroToggle.setAttribute('aria-pressed',String(grouped));heroToggle.textContent=grouped?L('Restore original order','Restaurar ordem original'):L('Group by due date','Agrupar por vencimento');heroFeedback.textContent=grouped?L('Seven of ten known dates fall on day five. The source values did not change.','Sete de dez vencimentos conhecidos caem no dia cinco. Os valores de origem não mudaram.'):L('Ten distinct units in original row order.','Dez unidades distintas na ordem original das linhas.');}
 heroToggle.addEventListener('click',()=>{grouped=!grouped;showUnits()});showUnits();
}
