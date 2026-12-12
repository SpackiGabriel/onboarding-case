import assert from 'node:assert/strict';
import {readFile, readdir,access} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
const files=await readdir('site');
for(const name of files.filter(x=>x.endsWith('.html'))){const text=await readFile('site/'+name,'utf8');assert.match(text,/<html lang="(?:en|pt-BR)"/);for(const [,href] of text.matchAll(/(?:href|src)="([^"]+)"/g)){if(href.startsWith('#')){assert.ok(text.includes('id="'+href.slice(1)+'"'));continue;}if(href==='/onboarding-case/'&&name==='404.html')continue;assert.ok(href.startsWith('./'),href+' must be relative');await access(resolve(dirname('site/'+name),href));}}
for(const name of files.filter(x=>/\.(html|css|js)$/.test(x))){const text=await readFile('site/'+name,'utf8');assert.doesNotMatch(text,/soleira-app|api[_-]?key|<iframe|https?:\/\//i);}
const wf=await readFile('.github/workflows/verify.yml','utf8');assert.equal((wf.match(/github\.ref == 'refs\/heads\/main'/g)||[]).length,2);assert.match(wf,/needs: verify/);assert.match(wf,/contents: read/);console.log('Static links/assets, public surface and workflow guard smoke checks passed');
