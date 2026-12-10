import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

test('local admin protects and persists catalogue records',async t=>{
 const dir=await mkdtemp(path.join(os.tmpdir(),'rivane-test-'));
 const port=18677;const base=`http://127.0.0.1:${port}`;
 const child=spawn(process.execPath,['server.mjs'],{cwd:process.cwd(),env:{...process.env,PORT:String(port),RIVANE_ADMIN_PASSWORD:'test-only-strong-password',RIVANE_DATABASE_PATH:path.join(dir,'test.sqlite')}});
 t.after(()=>child.kill());
 let ready=false;for(let i=0;i<50;i++){try{await fetch(base);ready=true;break;}catch{await delay(100);}}assert.ok(ready,'server started');
 let response=await fetch(base+'/api/admin/products');assert.equal(response.status,401);
 response=await fetch(base+'/api/login',{method:'POST',headers:{'Content-Type':'application/json',Origin:base},body:JSON.stringify({password:'wrong'})});assert.equal(response.status,401);
 response=await fetch(base+'/api/login',{method:'POST',headers:{'Content-Type':'application/json',Origin:base},body:JSON.stringify({password:'test-only-strong-password'})});assert.equal(response.status,200);const cookie=response.headers.get('set-cookie').split(';')[0];
 const payload={id:'test-shirt',name:'Test shirt',price_paise:74900,stock:4,active:true};
 response=await fetch(base+'/api/admin/products',{method:'POST',headers:{'Content-Type':'application/json',Origin:'http://untrusted.example',Cookie:cookie},body:JSON.stringify(payload)});assert.equal(response.status,403);
 response=await fetch(base+'/api/admin/products',{method:'POST',headers:{'Content-Type':'application/json',Origin:base,Cookie:cookie},body:JSON.stringify({...payload,stock:-1})});assert.equal(response.status,400);
 response=await fetch(base+'/api/admin/products',{method:'POST',headers:{'Content-Type':'application/json',Origin:base,Cookie:cookie},body:JSON.stringify(payload)});assert.equal(response.status,200);
 response=await fetch(base+'/api/products');assert.deepEqual((await response.json()).map(p=>p.id),['test-shirt']);
 response=await fetch(base+'/server.mjs');assert.equal(response.status,404);
 response=await fetch(base+'/api/logout',{method:'POST',headers:{'Content-Type':'application/json',Origin:base,Cookie:cookie},body:'{}'});assert.equal(response.status,200);
 response=await fetch(base+'/api/admin/products',{headers:{Cookie:cookie}});assert.equal(response.status,401);
});
