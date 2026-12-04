'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const GROUPS=new Set(['journeys','ministry','school','prayer','guide','missions','assistant']);
const UFS=new Set('AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' '));
function configuration(env){const file=env.CAMINHO_COMMUNITY_FILE||'',code=env.CAMINHO_ADMIN_ACCESS||'';let enabled=false;try{enabled=env.CAMINHO_COMMUNITY_ENABLED==='true'&&code.length>=32&&code.length<=200&&path.isAbsolute(file)&&path.basename(file)==='community.json'&&fs.statSync(path.dirname(file)).isDirectory()}catch{}return {enabled,file,code}}
function sameOrigin(req){try{return req.headers['sec-fetch-site']!=='cross-site'&&(!req.headers.origin||new URL(req.headers.origin).host===req.headers.host)}catch{return false}}
function secureEqual(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length>200)return false;const hash=s=>crypto.createHash('sha256').update(s).digest();return crypto.timingSafeEqual(hash(a),hash(b))}
function textField(value,max){return typeof value==='string'&&value.trim().length>0&&value.trim().length<=max&&!/[\u0000-\u001f\u007f]/.test(value)?value.trim():null}
function churchFields(b){const name=textField(b?.name,120),city=textField(b?.city,100),uf=typeof b?.uf==='string'?b.uf.trim().toUpperCase():'',raw=textField(b?.url,300);if(!name||!city||!UFS.has(uf)||!raw||b.authorized!==true)return null;try{const u=new URL(raw);if(u.protocol!=='https:'||u.username||u.password||u.port||!u.hostname.includes('.'))return null;return {name,city,uf,url:u.href}}catch{return null}}
function reviewFields(b){return b?.confirmed===true&&GROUPS.has(b.group)&&['pending','changes','approved'].includes(b.status)&&typeof b.version==='string'&&/^[A-Za-z0-9._-]{1,40}$/.test(b.version)?{group:b.group,status:b.status,version:b.version}:null}
function read(file){if(!fs.existsSync(file))return {items:[],reviews:{}};const stat=fs.statSync(file);if(!stat.isFile()||stat.size>2*1024*1024)throw Error('invalid store');const d=JSON.parse(fs.readFileSync(file,'utf8'));if(!d||!Array.isArray(d.items)||!d.reviews||typeof d.reviews!=='object'||Array.isArray(d.reviews))throw Error('invalid store');for(const item of d.items){if(typeof item?.id!=='string'||!churchFields({...item,authorized:true}))throw Error('invalid item')}return d}
function save(file,data){const tmp=file+'.'+crypto.randomUUID()+'.tmp';try{fs.writeFileSync(tmp,JSON.stringify(data),{encoding:'utf8',mode:0o600,flag:'wx'});fs.renameSync(tmp,file)}finally{try{if(fs.existsSync(tmp))fs.unlinkSync(tmp)}catch{}}}
function send(res,status,body){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(body))}
async function body(req){let length=0;const chunks=[];for await(const chunk of req){length+=chunk.length;if(length>4096)throw Error('oversize');chunks.push(chunk)}return JSON.parse(Buffer.concat(chunks).toString('utf8'))}
function createCommunity({env=process.env}={}){return async(req,res,url)=>{
 if(!['/api/community/directory','/api/community/admin'].includes(url))return false;
 const c=configuration(env);
 if(url.endsWith('/directory')){if(req.method!=='GET'){send(res,405,{message:'Método inválido.'});return true}if(!c.enabled){send(res,200,{enabled:false,items:[]});return true}try{send(res,200,{enabled:true,items:read(c.file).items.map(({id,name,city,uf,url})=>({id,name,city,uf,url}))})}catch{send(res,503,{message:'Diretório indisponível.'})}return true}
 if(!c.enabled){send(res,503,{message:'Painel ainda não habilitado. É necessário armazenamento persistente e código administrativo.'});return true}
 if(!sameOrigin(req)||!secureEqual(req.headers['x-caminho-admin'],c.code)){send(res,403,{message:'Acesso não autorizado.'});return true}
 if(!['GET','POST'].includes(req.method)){send(res,405,{message:'Método inválido.'});return true}
 if(req.method==='GET'){try{send(res,200,read(c.file))}catch{send(res,503,{message:'Armazenamento indisponível.'})}return true}
 if(!String(req.headers['content-type']||'').startsWith('application/json')||Number(req.headers['content-length']||0)>4096){send(res,400,{message:'Formato inválido.'});return true}
 let b;try{b=await body(req)}catch{if(!res.destroyed)send(res,400,{message:'Requisição inválida.'});return true}
 if(!b||typeof b!=='object'){send(res,400,{message:'Requisição inválida.'});return true}
 try{const d=read(c.file);
 if(b.action==='upsert'){const item=churchFields(b);if(!item){send(res,400,{message:'Confira os dados e a autorização institucional.'});return true}const existing=d.items.find(i=>i.url===item.url&&i.name.toLowerCase()===item.name.toLowerCase());if(!existing&&d.items.length>=1000){send(res,409,{message:'Limite do piloto atingido.'});return true}if(existing)Object.assign(existing,item,{updated:Date.now()});else d.items.push({...item,id:crypto.randomUUID(),updated:Date.now()})}
 else if(b.action==='remove'){if(typeof b.id!=='string'||!d.items.some(i=>i.id===b.id)){send(res,404,{message:'Instituição não encontrada.'});return true}d.items=d.items.filter(i=>i.id!==b.id)}
 else if(b.action==='review'){const r=reviewFields(b);if(!r){send(res,400,{message:'Confirme a revisão humana e a versão.'});return true}d.reviews[r.group]={status:r.status,version:r.version,updated:Date.now()}}
 else{send(res,400,{message:'Operação inválida.'});return true}
 save(c.file,d);send(res,200,d);
 }catch{send(res,503,{message:'Não foi possível acessar o armazenamento persistente.'})}return true;
}}
module.exports={createCommunity,configuration,churchFields,reviewFields};
