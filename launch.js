'use strict';
const {spawnSync}=require('node:child_process');
const {version}=require('./package.json');
const {prepareRailwayStorage}=require('./storage');
const env=process.env;
const railway=Boolean(env.RAILWAY_PROJECT_ID||env.RAILWAY_ENVIRONMENT_ID||env.RAILWAY_VOLUME_MOUNT_PATH||env.RAILWAY_RUN_UID==='0');
if(railway){
 const ready=prepareRailwayStorage(env);
 if(typeof process.getuid==='function'&&process.getuid()===0){
  try{
   process.setgroups([]);process.setgid(1000);process.setuid(1000);
   if(process.getuid()===0||process.getgid()===0)throw Error('privileges');
   env.HOME='/tmp';env.npm_config_cache='/tmp/caminho-npm-cache';
  }catch{console.error('CAMINHO: não foi possível reduzir os privilégios.');process.exit(1)}
 }
 if(!ready)console.warn('CAMINHO: preparação do volume indisponível; verificando permissões com usuário restrito.');
}
const result=spawnSync('npm',['test'],{cwd:__dirname,stdio:'inherit',timeout:60000,env:{...env,CAMINHO_STARTUP_CHECKS:'',CAMINHO_STORAGE_CHECKS:''}});
if(result.error||result.status!==0){console.error('CAMINHO: verificação de inicialização falhou.');process.exit(1)}
const {probeStorage}=require('./admin-preflight');
const editorial=probeStorage(env.CAMINHO_COMMUNITY_FILE||'','community.json',env);
const accounts=probeStorage(env.CAMINHO_ACCOUNTS_FILE||'','accounts.json',env);
env.CAMINHO_STORAGE_CHECKS=editorial&&accounts?'ready':'pending';
if(env.CAMINHO_STORAGE_CHECKS!=='ready')console.warn('CAMINHO: verificação de gravação no volume pendente.');
env.CAMINHO_STARTUP_CHECKS=version;
require('./server');
