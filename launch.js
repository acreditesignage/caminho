'use strict';
const {spawnSync}=require('node:child_process');
const {version}=require('./package.json');
const result=spawnSync('npm',['test'],{cwd:__dirname,stdio:'inherit',timeout:60000,env:{...process.env,CAMINHO_STARTUP_CHECKS:''}});
if(result.error||result.status!==0){console.error('CAMINHO: verificação de inicialização falhou.');process.exit(1)}
process.env.CAMINHO_STARTUP_CHECKS=version;
require('./server');
