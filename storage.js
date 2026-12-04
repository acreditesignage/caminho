'use strict';
const fs=require('node:fs'),path=require('node:path');
function storageReady(file,basename,env=process.env){
 try{
  if(typeof file!=='string'||!path.isAbsolute(file)||path.basename(file)!==basename)return false;
  const parent=path.dirname(file);
  if(!fs.statSync(parent).isDirectory()||fs.realpathSync(parent)!==path.resolve(parent))return false;
  if(env.RAILWAY_PROJECT_ID||env.RAILWAY_ENVIRONMENT_ID||env.RAILWAY_VOLUME_MOUNT_PATH){if(env.RAILWAY_VOLUME_MOUNT_PATH!=='/data'||parent!=='/data/caminho'||fs.realpathSync('/data')!=='/data')return false}
  const stat=fs.lstatSync(file,{throwIfNoEntry:false});
  if(stat&&(!stat.isFile()||fs.realpathSync(file)!==path.resolve(file)))return false;
  fs.accessSync(parent,fs.constants.R_OK|fs.constants.W_OK|fs.constants.X_OK);if(fs.existsSync(file))fs.accessSync(file,fs.constants.R_OK|fs.constants.W_OK);
  return true;
 }catch{return false}
}
function prepareRailwayStorage(env=process.env){
 if(env.RAILWAY_VOLUME_MOUNT_PATH!=='/data'||!env.RAILWAY_PROJECT_ID)return false;
 const root='/data',directory='/data/caminho';
 try{
  if(fs.realpathSync(root)!==root||!fs.lstatSync(root).isDirectory())return false;
  fs.mkdirSync(directory,{recursive:true,mode:0o700});
  if(!fs.lstatSync(directory).isDirectory()||fs.realpathSync(directory)!==directory)return false;
  if(typeof process.getuid==='function'&&process.getuid()===0){fs.chownSync(directory,1000,1000);fs.chmodSync(directory,0o700)}
  fs.accessSync(directory,fs.constants.R_OK|fs.constants.W_OK|fs.constants.X_OK);
  return true;
 }catch{return false}
}
module.exports={storageReady,prepareRailwayStorage};
