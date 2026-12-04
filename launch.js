'use strict';
const {spawnSync}=require('node:child_process');
const {version}=require('./package.json');
const {prepareRailwayStorage}=require('./storage');
if(process.env.RAILWAY_VOLUME_MOUNT_PATH==='/data'&&process.env.RAILWAY_PROJECT_ID){
 const ready=prepareRailwayStorage();
 if(typeof process.getuid==='function'&&process.getuid()===0){
  try{process.setgroups([]);process.setgid(1000);process.setuid(1000);process.env.HOME='/tmp';process.env.npm_config_cache='/tmp/caminho-npm-cache'}catch{console.error('CAMINHO: não foi possível reduzir os privilégios.');process.exit(1)}
 }
 if(!ready)console.warn('CAMINHO: armazenamento persistente indisponível; recursos protegidos permanecerão inativos.');
}
const result=spawnSync('npm',['test'],{cwd:__dirname,stdio:'inherit',timeout:60000,env:{...process.env,CAMINHO_STARTUP_CHECKS:''}});
if(result.error||result.status!==0){console.error('CAMINHO: verificação de inicialização falhou.');process.exit(1)}
process.env.CAMINHO_STARTUP_CHECKS=version;
require('./server');
