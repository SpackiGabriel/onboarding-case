const root = document.documentElement;
const button = document.querySelector('#theme');
const system = matchMedia('(prefers-color-scheme: dark)');
const valid = v => v === 'light' || v === 'dark';
let stored;
try { stored = localStorage.getItem('unfold-theme'); } catch {}
const query = new URL(location.href).searchParams.get('theme');
let explicit = valid(query) ? query : valid(stored) ? stored : null;
function render(){ const theme = explicit ?? (system.matches?'dark':'light'); root.dataset.theme=theme; button.textContent = root.lang==='pt-BR' ? (theme==='dark'?'Usar tema claro':'Usar tema escuro') : (theme==='dark'?'Use light theme':'Use dark theme'); }
button.addEventListener('click',()=>{ explicit=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('unfold-theme',explicit)}catch{} const url=new URL(location.href);url.searchParams.set('theme',explicit);history.replaceState(null,'',url);render(); });
system.addEventListener('change',render);render();button.hidden=false;
