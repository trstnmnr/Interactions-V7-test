const root=self.registration.scope,cacheName='ix7-'+root+'-v7-761a';
const files=['index.html','offline.js','guide.js','projection.js','interface.css','engine.js','local.js','interface.js','manifest.webmanifest','touch-720.png','icon192.png','icon512.png','icon180.png','favicon-750.svg','favicon-750.png','lien-750.svg'].map(f=>new URL(f,root).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName);
 await c.addAll(files.map(f=>new Request(f,{cache:'reload',credentials:'omit',redirect:'error'})));
 for(const f of ['index.html','interface.js','interface.css','offline.js','engine.js','local.js','guide.js','projection.js'])if(!(await (await c.match(new URL(f,root).href)).text()).includes(f==="engine.js"?"7.5.0":["projection.js","local.js"].includes(f)?"7.6.0":release722))throw Error('Version incomplète');
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 for(const key of await caches.keys())if(key!==cacheName&&key.startsWith('ix7-'+root+'-v7-'))await caches.delete(key)
})()));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(!r.url.startsWith(root)||r.method!=='GET')return;
 if(new URL(r.url).pathname===new URL('essai-local.html',root).pathname)return;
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
 if(e.data==='version722'){e.ports[0].postMessage(release722);return}
 e.ports[0]?.postMessage((await Promise.all(files.map(f=>c.match(f)))).every(Boolean)?'ix71':false)
})()));
const release722="7.6.1";
self.addEventListener("message",e=>{
 if(e.data?.ix!=="activate722")return;
 e.waitUntil((async()=>{
 const clients=await self.clients.matchAll({includeUncontrolled:true,type:"window"});
 if(clients.some(c=>c.url.startsWith(root)&&c.id!==e.source.id))return e.ports[0].postMessage("tabs");
 if(e.data.version!==release722)return e.ports[0].postMessage("changed");
 e.ports[0].postMessage("ok");await self.skipWaiting();
 })())
});
