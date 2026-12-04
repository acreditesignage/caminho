const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const packageInfo=require('./package.json'),ctx=vm.createContext({});
vm.runInContext(fs.readFileSync('content.js','utf8')+'\n'+fs.readFileSync('launch-ui.js','utf8')+'\nglobalThis.r={RELEASE,LAUNCH_GROUPS,SUPPORT_STATES,TRACKS};',ctx);
assert.equal(ctx.r.RELEASE,packageInfo.version);assert.equal(ctx.r.TRACKS.length,5);assert.equal(ctx.r.SUPPORT_STATES.length,5);
const ids=ctx.r.LAUNCH_GROUPS.flatMap(g=>g.items.map(i=>i[0]));assert.equal(new Set(ids).size,ids.length);assert.equal(ids.length,16);
const app=fs.readFileSync('app.js','utf8'),index=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),server=fs.readFileSync('server.js','utf8');
for(const id of ids)assert.ok(app.includes(id+':')||new RegExp('\\b'+id+'\\b').test(app),id);
assert.ok(index.includes('src="launch-ui.js"'));assert.ok(sw.includes('caminho-v'+packageInfo.version));assert.ok(sw.includes('./launch-ui.js'));assert.ok(server.includes('/launch-ui.js'));assert.ok(packageInfo.scripts.start.includes('launch.js'));
console.log('OK: navegação agrupada, diagnóstico, versão, rotas e recursos do lançamento.');
