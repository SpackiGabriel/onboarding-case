import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const child=spawn(process.execPath,['scripts/serve.mjs'],{env:{...process.env,PORT:'0'}});
try {
  const base=await new Promise((resolve,reject)=>{child.stdout.once('data',d=>resolve(String(d).trim()));child.once('error',reject);child.once('exit',code=>reject(new Error('Server exited '+code)));});
  for(const path of ['/','/onboarding-case/','/onboarding-case/pt.html','/onboarding-case/style.css','/onboarding-case/theme.js']) {
    const response=await fetch(base+path); assert.equal(response.status,200); console.log(path,response.status);
  }
  assert.equal((await fetch(base+'/onboarding-case/missing.html')).status,404);
  console.log('404 route passed');
} finally {child.kill();}
