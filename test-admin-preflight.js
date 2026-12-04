'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http');
const {createAdminPreflight,probeStorage}=require('./admin-preflight');
(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'caminho-preflight-'));
 const code='test-only-admin-code-12345678901234567890',file=path.join(dir,'community.json'),account=path.join(dir,'accounts.json');
 const env={CAMINHO_ADMIN_ACCESS:code,CAMINHO_COMMUNITY_FILE:file,CAMINHO_ACCOUNTS_FILE:account,CAMINHO_COMMUNITY_ENABLED:'false',CAMINHO_ACCOUNTS_ENABLED:'false',CAMINHO_AI_ENABLED:'false'};
 const handle=createAdminPreflight({env});
 const server=http.createServer(async(req,res)=>{if(!await handle(req,res,new URL(req.url,'http://localhost').pathname)){res.statusCode=404;res.end()}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const url='http://127.0.0.1:'+server.address().port+'/api/admin/preflight';
 const request=(key,origin,body)=>fetch(url,{method:'POST',headers:{'X-Caminho-Admin':key,...(origin?{Origin:origin}:{})},...(body?{body}:{})});
 try{
  assert.equal((await fetch(url)).status,405);assert.equal((await request('wrong')).status,403);assert.equal((await request(code,'https://other.invalid')).status,403);assert.equal((await request(code,null,'x')).status,400);
  fs.writeFileSync(file,'{"items":[],"reviews":{}}',{mode:0o600});const before=fs.readFileSync(file,'utf8');
  const r=await request(code);assert.equal(r.status,200);const d=await r.json();assert.deepEqual(d.storage,{community:true,accounts:true});assert.equal(d.community.enabled,false);assert.equal(d.accounts.enabled,false);assert.equal(d.assistant.liveTest,false);assert.equal(JSON.stringify(d).includes(code),false);assert.equal(fs.readFileSync(file,'utf8'),before);assert.deepEqual(fs.readdirSync(dir),['community.json']);
  env.CAMINHO_COMMUNITY_ENABLED='true';env.CAMINHO_ACCOUNTS_ENABLED='true';const ready=await(await request(code)).json();assert.equal(ready.community.enabled,true);assert.equal(ready.accounts.enabled,true);
  env.CAMINHO_ACCOUNTS_FILE=path.join(dir,'missing','accounts.json');assert.equal((await(await request(code)).json()).storage.accounts,false);assert.equal(probeStorage(file,'wrong.json',env),false);
  env.CAMINHO_ADMIN_ACCESS='';assert.equal((await request(code)).status,503);
  console.log('OK: preflight protegido, origem, gravação temporária, limpeza e ausência de dados privados ou chamadas de IA.');
 }finally{await new Promise(r=>server.close(r));fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1});
