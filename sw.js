const CACHE='caminho-v0.7.0';
const ASSETS=['./','./index.html','./style.css','./app.js','./content.js','./resources.js','./care.js','./community.js','./accounts.js','./launch-ui.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable-512.png'];
const assetURLs=new Set(ASSETS.map(s=>new URL(s,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(s=>new Request(new URL(s,self.registration.scope),{cache:'reload'}))))));
// Allow existing pages to finish with their original release; the new worker activates after they close.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('caminho-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin)return;
 if(r.mode==='navigate'){
  const u=new URL(r.url);if(u.pathname!==new URL('./',self.registration.scope).pathname&&u.pathname!==new URL('./index.html',self.registration.scope).pathname)return;
  e.respondWith(caches.open(CACHE).then(async c=>(await c.match(new URL('./index.html',self.registration.scope).href))||fetch(r)));return;
 }
 if(assetURLs.has(r.url))e.respondWith(caches.open(CACHE).then(async c=>(await c.match(r))||fetch(r)));
});
