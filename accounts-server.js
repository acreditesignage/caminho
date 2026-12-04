'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const ROLES=new Set(['member','leader']);
const TTL=7*86400000;
const digest=value=>crypto.createHash('sha256').update(value).digest('hex');
function eq(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length>200||b.length>200)return false;return crypto.timingSafeEqual(Buffer.from(digest(a),'hex'),Buffer.from(digest(b),'hex'))}
function config(env){const file=env.CAMINHO_ACCOUNTS_FILE||'',admin=env.CAMINHO_ADMIN_ACCESS||'';let enabled=false;try{enabled=env.CAMINHO_ACCOUNTS_ENABLED==='true'&&admin.length>=32&&admin.length<=200&&path.isAbsolute(file)&&path.basename(file)==='accounts.json'&&fs.statSync(path.dirname(file)).isDirectory();if(enabled)fs.accessSync(path.dirname(file),fs.constants.W_OK)}catch{enabled=false}return {file,admin,enabled}}
function aliasValue(value){if(typeof value!=='string')return null;const s=value.trim();return /^[\p{L}\p{N}][\p{L}\p{N} ._-]{1,39}$/u.test(s)?s:null}
function validId(value){return typeof value==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)}
function validateCounts(value){if(!value||typeof value!=='object'||Array.isArray(value))return null;const limits={journeys:150,school:12,prayer:7};const out={};for(const [k,max] of Object.entries(limits)){if(!Number.isInteger(value[k])||value[k]<0||value[k]>max)return null;out[k]=value[k]}return out}
function read(file,now){if(!fs.existsSync(file))return {accounts:[],shares:[]};const stat=fs.statSync(file);if(!stat.isFile()||stat.size>1024*1024)throw Error('store');const d=JSON.parse(fs.readFileSync(file,'utf8'));if(!d||!Array.isArray(d.accounts)||!Array.isArray(d.shares)||d.accounts.length>200||d.shares.length>500)throw Error('store');for(const a of d.accounts){if(!validId(a.id)||!aliasValue(a.alias)||!ROLES.has(a.role)||typeof a.hash!=='string'||!/^[0-9a-f]{64}$/.test(a.hash))throw Error('store')}for(const s of d.shares){if(!validId(s.id)||!validId(s.from)||!validId(s.to)||!validateCounts(s.counts)||!Number.isSafeInteger(s.expiresAt))throw Error('store')}const previousCount=d.shares.length;d.shares=d.shares.filter(s=>s.expiresAt>now&&d.accounts.some(a=>a.id===s.from&&a.role==='member')&&d.accounts.some(a=>a.id===s.to&&a.role==='leader'));if(d.shares.length!==previousCount)save(file,d);return d}
function save(file,d){const tmp=file+'.'+crypto.randomUUID()+'.tmp';try{fs.writeFileSync(tmp,JSON.stringify(d),{flag:'wx',mode:0o600});fs.renameSync(tmp,file)}finally{try{if(fs.existsSync(tmp))fs.unlinkSync(tmp)}catch{}}}
const publicAccount=({id,alias,role})=>({id,alias,role});
function removeAccount(d,id){d.accounts=d.accounts.filter(a=>a.id!==id);d.shares=d.shares.filter(s=>s.from!==id&&s.to!==id)}
function myView(d,a){return {account:publicAccount(a),shares:d.shares.filter(s=>a.id===s.from||a.id===s.to).map(s=>({id:s.id,from:s.from,to:s.to,peer:d.accounts.find(p=>p.id===(s.from===a.id?s.to:s.from))?.alias||'Conta removida',counts:s.counts,expiresAt:s.expiresAt}))}}
function send(res,status,payload){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});res.end(JSON.stringify(payload))}
function sameOrigin(req){try{const origin=req.headers.origin;if(req.headers['sec-fetch-site']==='cross-site')return false;if(!origin)return true;const u=new URL(origin);return (u.protocol==='https:'||u.protocol==='http:')&&u.host===req.headers.host}catch{return false}}
async function body(req){const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>4096)throw Error('body');chunks.push(chunk)}const d=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!d||typeof d!=='object'||Array.isArray(d))throw Error('body');return d}
function authenticate(d,token){if(typeof token!=='string'||!/^caminho_[A-Za-z0-9_-]{43}$/.test(token))return null;const h=Buffer.from(digest(token),'hex');return d.accounts.find(a=>crypto.timingSafeEqual(h,Buffer.from(a.hash,'hex')))||null}
function createAccounts({env=process.env,clock=Date.now}={}){return async(req,res,url)=>{
 if(!['/api/accounts/status','/api/accounts/admin','/api/accounts/me'].includes(url))return false;
 const c=config(env);
 if(url.endsWith('/status')){send(res,req.method==='GET'?200:405,req.method==='GET'?{enabled:c.enabled}:{message:'Método inválido.'});return true}
 if(!c.enabled){send(res,503,{message:'Piloto de contas ainda não habilitado.'});return true}
 if(!sameOrigin(req)){send(res,403,{message:'Origem não autorizada.'});return true}
 if(!['GET','POST'].includes(req.method)){send(res,405,{message:'Método inválido.'});return true}
 const admin=url.endsWith('/admin'),token=req.headers['x-caminho-account'];
 if(admin&&!eq(req.headers['x-caminho-admin'],c.admin)){send(res,403,{message:'Acesso não autorizado.'});return true}
 let b=null;if(req.method==='POST'){if(!String(req.headers['content-type']||'').startsWith('application/json')||Number(req.headers['content-length']||0)>4096){send(res,400,{message:'Formato inválido.'});return true}try{b=await body(req)}catch{if(!res.destroyed)send(res,400,{message:'Requisição inválida.'});return true}}
 try{const now=clock(),d=read(c.file,now);
 if(admin){
  if(req.method==='GET'){send(res,200,{accounts:d.accounts.map(publicAccount)});return true}
  if(b.action==='create'){const alias=aliasValue(b.alias);if(!alias||!ROLES.has(b.role)||b.authorized!==true){send(res,400,{message:'Informe um apelido, papel e confirme a autorização.'});return true}if(d.accounts.length>=200){send(res,409,{message:'Limite do piloto atingido.'});return true}if(d.accounts.some(a=>a.alias.toLowerCase()===alias.toLowerCase())){send(res,409,{message:'Apelido já utilizado.'});return true}
   const secret='caminho_'+crypto.randomBytes(32).toString('base64url');const a={id:crypto.randomUUID(),alias,role:b.role,hash:digest(secret)};d.accounts.push(a);save(c.file,d);send(res,201,{account:publicAccount(a),accessCode:secret,accounts:d.accounts.map(publicAccount)});return true}
  if(b.action==='remove'&&validId(b.id)&&d.accounts.some(a=>a.id===b.id)){removeAccount(d,b.id);save(c.file,d);send(res,200,{accounts:d.accounts.map(publicAccount)});return true}
  send(res,400,{message:'Operação inválida.'});return true
 }
 const a=authenticate(d,token);if(!a){send(res,403,{message:'Código individual inválido ou revogado.'});return true}
 if(req.method==='GET'){send(res,200,myView(d,a));return true}
 if(b.action==='delete'&&b.confirmed===true){removeAccount(d,a.id);save(c.file,d);send(res,200,{deleted:true});return true}
 if(b.action==='revoke'&&validId(b.id)){const s=d.shares.find(x=>x.id===b.id&&(x.from===a.id||x.to===a.id));if(!s){send(res,404,{message:'Compartilhamento não encontrado.'});return true}d.shares=d.shares.filter(x=>x.id!==s.id);save(c.file,d);send(res,200,myView(d,a));return true}
 if(b.action==='share'){
  const counts=validateCounts(b.counts),leader=d.accounts.find(x=>x.id===b.leaderId&&x.role==='leader');
  if(a.role!=='member'||b.consent!==true||!counts||!validId(b.leaderId)||!leader){send(res,400,{message:'É necessário um líder válido, resumo e consentimento explícito.'});return true}
  d.shares=d.shares.filter(x=>!(x.from===a.id&&x.to===leader.id));if(d.shares.length>=500){send(res,409,{message:'Limite do piloto atingido.'});return true}d.shares.push({id:crypto.randomUUID(),from:a.id,to:leader.id,counts,expiresAt:now+TTL});save(c.file,d);send(res,200,myView(d,a));return true
 }
 send(res,400,{message:'Operação inválida.'});return true
 }catch{send(res,503,{message:'Armazenamento do piloto indisponível.'});return true}
}}
module.exports={createAccounts,config,validateCounts,aliasValue};
