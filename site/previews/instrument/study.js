import { ledger, reading, ROWS } from '../start/model.js';

const pt = document.documentElement.lang.startsWith('pt');
const byId = id => document.getElementById(id);
const text = (id, value) => { byId(id).textContent = String(value); };

// Keep the reference and all three source records visible in either representation.
const reference = byId('reference-question');
document.querySelectorAll('[data-reference]').forEach(button => button.addEventListener('click', () => {
  const mode = button.dataset.reference;
  reference.textContent = reference.dataset[mode];
  document.querySelectorAll('[data-reference]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
}));

const audit = ledger();
text('check-count', audit.checks.n);
text('duplicate-count', audit.merged.length);
text('refused-count', audit.refused.length);
text('decision-count', audit.asked.length);
const checkNames = pt
  ? { namedRanges:'Reconhecimento dos campos',matchHeader:'Correspondência dos cabeçalhos',shapeEmail:'Formato de e-mail',shapePhone:'Formato de telefone',validDates:'Estrutura das datas',knownGroups:'Grupos conhecidos',rowWidth:'Largura das linhas',askBirthday:'Data ambígua',askCity:'Cidade ausente',askPerson:'Identidade ambígua' }
  : { namedRanges:'Field recognition',matchHeader:'Header matching',shapeEmail:'Email format',shapePhone:'Phone format',validDates:'Date structure',knownGroups:'Known groups',rowWidth:'Row width',askBirthday:'Ambiguous date',askCity:'Missing city',askPerson:'Ambiguous identity' };
for (const step of [...audit.checks.steps,...audit.asked]) {
  const li = document.createElement('li');
  li.textContent = (checkNames[step.step] || step.step) + ': ' + (Array.isArray(step.cells) ? step.cells.join(' ') : step.cells);
  byId('check-list').append(li);
}

// This is a local interpretation of the same two immutable rows.
let identity = 'two', previous = null;
const identityView = byId('identity'), identityStatus = byId('identity-status'), undo = byId('identity-undo');
function identityRecord(rows) {
  const el = document.createElement('div'), name = document.createElement('b');
  name.textContent = rows[0][0]; el.append(name);
  for (const row of rows) { const address = document.createElement('span'); address.textContent = row[1]; el.append(address); }
  return el;
}
function drawIdentity() {
  identityView.dataset.merged = String(identity === 'same');
  identityView.replaceChildren(...(identity === 'same' ? [identityRecord([ROWS[0], ROWS[4]])] : [identityRecord([ROWS[0]]), identityRecord([ROWS[4]])]));
  identityStatus.textContent = identityStatus.dataset[identity === 'same' ? 'one' : 'two'];
  document.querySelectorAll('[data-identity]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.identity === identity)));
  undo.disabled = previous === null;
}
document.querySelectorAll('[data-identity]').forEach(button => button.addEventListener('click', () => {
  if (button.dataset.identity !== identity) { previous = identity; identity = button.dataset.identity; drawIdentity(); }
}));
undo.addEventListener('click', () => { if(previous !== null) { identity = previous; previous = null; drawIdentity(); document.querySelector('[data-identity="'+identity+'"]').focus(); } });

const choices = byId('value-choices');
const names = values => values.length ? values.join(', ') : (pt ? 'Nenhum confirmado' : 'None confirmed');
function drawValue() {
  const answers = Object.fromEntries([...choices.querySelectorAll('select')].map(s => [s.name, s.value || null]));
  const result = reading(answers);
  text('people-count', result.people);
  text('city-list', result.cityList.map(c => pt && c === 'Berlin' ? 'Berlim' : c).join(', '));
  text('without-city', result.withoutCity.length ? result.withoutCity.join(', ') : (pt ? 'Nenhum' : 'None'));
  text('march-list', names(result.march));
  text('april-list', names(result.april));
  byId('open-status').hidden = !!answers.person;
}
choices.addEventListener('change', drawValue);
drawValue();
document.querySelectorAll('[data-enhanced]').forEach(el => el.hidden = false);
