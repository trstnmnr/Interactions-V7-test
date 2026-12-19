const root=self.registration.scope, cacheName='ix7-'+root+'-v7-001';
const url=f=>new URL(f,root).href;
const files=['index.html','base.js','app.js','style.css','theme.css','manifest.webmanifest','icon180.png','icon192.png','icon512.png'].map(url);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(files.map(f=>new Request(f,{cache:'reload',credentials:'omit',redirect:'error'})));
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(!r.url.startsWith(root))return;
 const path=r.mode==='navigate'?files[0]:r.url;
 e.respondWith((async()=>{
  if(r.method!=='GET'||!files.includes(path))return Response.error();
  return (await (await caches.open(cacheName)).match(path))||Response.error();
 })())
});
self.addEventListener('message',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName);
 e.ports[0]?.postMessage((await Promise.all(files.map(f=>c.match(f)))).every(Boolean))
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys()){
  if(key.startsWith('ix7-'+root+'-v7-')&&key!==cacheName)await caches.delete(key)
 }
})()))
