'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {storageReady}=require('./storage');
const {configuration}=require('./community-server');
const {config:accountsConfig}=require('./accounts-server');
const {config:assistantConfig}=require('./assistant-server');
function safeEqual(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length>200||b.length>200)return false;const hash=s=>crypto.createHash('sha256').update(s).digest();return crypto.timingSafeEqual(hash(a),hash(b))}
function sameOrigin(req){try{if(req.headers['sec-fetch-site']==='cross-site')return false;const origin=req.headers.origin;if(!origin)return true;const u=new URL(origin);return ['http:','https:'].includes(u.protocol)&&u.host===req.headers.host}catch{return false}}
function probeStorage(file,basename,env){
 if(!storageReady(file,basename,env))return false;
 let tmp=null,fd=null,created=false,success=false;
 try{
  tmp=path.join(path.dirname(file),'.caminho-probe-'+crypto.randomUUID());
  fd=fs.openSync(tmp,'wx',0o600);created=true;const probe=crypto.randomBytes(32);
  fs.writeFileSync(fd,probe);fs.fsyncSync(fd);fs.closeSync(fd);fd=null;
  success=probe.equals(fs.readFileSync(tmp));
 }catch{success=false}finally{if(fd!==null)try{fs.closeSync(fd)}catch{success=false}if(created)try{fs.unlinkSync(tmp)}catch{success=false}}
 return success;
}
function preflight(env){
 const communityFile=env.CAMINHO_COMMUNITY_FILE||'',accountsFile=env.CAMINHO_ACCOUNTS_FILE||'';
 const communityStorage=probeStorage(communityFile,'community.json',env);
 const accountsStorage=probeStorage(accountsFile,'accounts.json',env);
 const community=configuration(env),accounts=accountsConfig(env),ai=assistantConfig(env);
 return {storage:{community:communityStorage,accounts:accountsStorage},community:{enabled:community.enabled&&communityStorage},accounts:{enabled:accounts.enabled&&accountsStorage},assistant:{enabled:ai.enabled,credentialsConfigured:ai.key.length>=20,modelConfigured:/^[A-Za-z0-9._-]{1,100}$/.test(ai.model),accessConfigured:ai.code.length>=24&&ai.code.length<=200,liveTest:false}};
}
function send(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});res.end(JSON.stringify(data))}
function createAdminPreflight({env=process.env}={}){
 return async(req,res,url)=>{
 if(url!=='/api/admin/preflight')return false;
 if(req.method!=='POST'){send(res,405,{message:'Método inválido.'});return true}
 const code=env.CAMINHO_ADMIN_ACCESS||'';
 if(code.length<32||code.length>200){send(res,503,{message:'A configuração administrativa ainda não está disponível.'});return true}
 if(!sameOrigin(req)||!safeEqual(req.headers['x-caminho-admin'],code)){send(res,403,{message:'Acesso não autorizado.'});return true}
 if(Number(req.headers['content-length']||0)>0||req.headers['transfer-encoding']){send(res,400,{message:'Esta operação não recebe dados.'});return true}
 try{send(res,200,preflight(env))}catch{send(res,503,{message:'Não foi possível verificar o ambiente.'})}return true;
 };
}
module.exports={createAdminPreflight,probeStorage,preflight};
