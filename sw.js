const root=self.registration.scope,cacheName='ix7-'+root+'-v7-1104';
const files=['index.html','offline.js','guide.js','interface.css','engine.js','local.js','interface.js','manifest.webmanifest','apple-touch-icon.png','icon192.png','icon512.png','icon180.png'].map(f=>new URL(f,root).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName);
 await c.addAll(files.map(f=>new Request(f,{cache:'reload',credentials:'omit',redirect:'error'})));
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 for(const key of await caches.keys())if(key!==cacheName&&key.startsWith('ix7-'+root+'-v7-'))await caches.delete(key)
})()));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(!r.url.startsWith(root)||r.method!=='GET')return;
 const path=r.mode==='navigate'?files[0]:r.url;
 if(!files.includes(path))return;
 e.respondWith((async()=>{
 const c=await caches.open(cacheName);
 const found=await c.match(path);if(found)return found;
 const reply=await fetch(path,{cache:'reload',credentials:'omit',redirect:'error'});
 if(reply.ok)await c.put(path,reply.clone());return reply
 })())
});
self.addEventListener('message',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName);
 e.ports[0]?.postMessage((await Promise.all(files.map(f=>c.match(f)))).every(Boolean)?'ix71':false)
})()));
