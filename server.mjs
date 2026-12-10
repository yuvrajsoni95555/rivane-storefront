import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Local development server only. Do not expose to the internet.
const root=path.dirname(fileURLToPath(import.meta.url));
const database=process.env.RIVANE_DATABASE_PATH;
if(!database || !path.isAbsolute(database)) throw new Error('Set RIVANE_DATABASE_PATH to an absolute writable SQLite file path.');
const password=process.env.RIVANE_ADMIN_PASSWORD;
if(!password || password.length<16) throw new Error('Set RIVANE_ADMIN_PASSWORD to a unique password of at least 16 characters.');
const db=new DatabaseSync(database);
db.exec(`PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS products(id TEXT PRIMARY KEY,name TEXT NOT NULL,price_paise INTEGER NOT NULL CHECK(price_paise>=0),stock INTEGER NOT NULL CHECK(stock>=0),active INTEGER NOT NULL DEFAULT 0); CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY,action TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);`);
const sessions=new Map();const port=Number(process.env.PORT||8767);const origin=`http://127.0.0.1:${port}`;
const json=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));};
const parseBody=req=>new Promise((resolve,reject)=>{let data='';req.on('data',chunk=>{data+=chunk;if(data.length>32768)req.destroy();});req.on('end',()=>{try{resolve(JSON.parse(data));}catch{reject(new Error('Invalid JSON'));}});req.on('error',reject);});
const getSession=req=>{const cookie=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('rivane_session='));const token=cookie?.slice('rivane_session='.length);const expiry=sessions.get(token);if(!expiry||expiry<Date.now()){sessions.delete(token);return false;}return true;};
const digest=value=>createHash('sha256').update(value).digest();
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.otf':'font/otf'};
const publicFiles=new Set(['index.html','shop.html','product.html','cart.html','about.html','checkout.html','info.html','confirmation-preview.html','admin.html','app.js','pages.js','experience.js','info.js','header.js','admin.js','styles.css','pages.css','experience.css','refinement.css','responsive.css','footer.css','admin.css']);
let attempts=[];
http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,origin);
 if(url.pathname.startsWith('/api/')){
  if(req.method!=='GET' && req.headers.origin!==origin)return json(res,403,{error:'Invalid origin'});
  if(url.pathname==='/api/login' && req.method==='POST'){attempts=attempts.filter(t=>Date.now()-t<60000);if(attempts.length>=5)return json(res,429,{error:'Try again later'});attempts.push(Date.now());const body=await parseBody(req);if(typeof body.password!=='string'||!timingSafeEqual(digest(body.password),digest(password)))return json(res,401,{error:'Invalid credentials'});const token=randomBytes(32).toString('hex');sessions.set(token,Date.now()+3600000);res.setHeader('Set-Cookie',`rivane_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=3600`);attempts=[];return json(res,200,{ok:true});}
  if(url.pathname==='/api/products' && req.method==='GET')return json(res,200,db.prepare('SELECT id,name,price_paise,stock FROM products WHERE active=1 ORDER BY name').all());
  if(!getSession(req))return json(res,401,{error:'Authentication required'});
  if(url.pathname==='/api/logout' && req.method==='POST'){const cookie=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('rivane_session='));if(cookie)sessions.delete(cookie.slice('rivane_session='.length));res.setHeader('Set-Cookie','rivane_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');return json(res,200,{ok:true});}
  if(url.pathname==='/api/admin/products'&&req.method==='GET')return json(res,200,db.prepare('SELECT * FROM products ORDER BY name').all());
  if(url.pathname==='/api/admin/products'&&req.method==='POST'){const b=await parseBody(req);if(typeof b.id!=='string'||! /^[a-z0-9-]{1,50}$/.test(b.id)||typeof b.name!=='string'||!b.name.trim()||b.name.length>120||!Number.isSafeInteger(b.price_paise)||b.price_paise<0||!Number.isSafeInteger(b.stock)||b.stock<0||typeof b.active!=='boolean')return json(res,400,{error:'Invalid product'});db.prepare('INSERT INTO products(id,name,price_paise,stock,active) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,price_paise=excluded.price_paise,stock=excluded.stock,active=excluded.active').run(b.id,b.name.trim(),b.price_paise,b.stock,b.active?1:0);db.prepare('INSERT INTO audit(action) VALUES(?)').run('Updated product '+b.id);return json(res,200,{ok:true});}
  return json(res,404,{error:'Not found'});
 }
 if(req.method!=='GET'&&req.method!=='HEAD')return json(res,405,{error:'Method not allowed'});
 const name=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname.slice(1));if(!publicFiles.has(name)&&!/^assets\/[a-zA-Z0-9_.-]+$/.test(name))return json(res,404,{error:'Not found'});
 try{const content=await readFile(path.join(root,name));res.writeHead(200,{'Content-Type':types[path.extname(name)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'});res.end(req.method==='HEAD'?undefined:content);}catch{return json(res,404,{error:'Not found'});}
}catch{return json(res,400,{error:'Invalid request'});}}).listen(port,'127.0.0.1',()=>console.log(`RIVANE local development server: ${origin}`));
