const root=self.registration.scope,cacheName='ix7-'+root+'-v7-7120stable';
const files=['index.html','projet.html','invite.html','invite.js','offline.js','guide.js','projection.js','interface.css','engine.js','local.js','interface.js','manifest.webmanifest','touch-720.png','icon192.png','icon512.png','icon180.png','favicon-750.svg','favicon-750.png','lien-750.svg'].map(f=>new URL(f,root).href);
// Après éviction partielle du cache, le serveur peut déjà servir la
// livraison suivante. Ne jamais mêler son code à la version active.
function suitable711(path,reply){
 if(!reply?.ok)return false;
 const type=(reply.headers.get('Content-Type')||'').split(';')[0].trim().toLowerCase();
 // Certains hébergeurs répondent par index.html (200, même numéro)
 // à la place d'un module absent. Un tel lot ne peut pas démarrer.
 if(path.endsWith('.html'))return type==='text/html';
 if(path.endsWith('.js'))return /^(?:application|text)\/(?:x-)?(?:java|ecma)script$/.test(type);
 if(path.endsWith('.css'))return type==='text/css';
 return type!=='text/html'
}
async function sameRelease711(path,reply){
 if(!suitable711(path,reply))return false;
 if(!/\.(?:html|css|js)$/.test(path))return true;
 const expected=path===new URL('projection.js',root).href?'7.6.0':release722;
 return (await reply.clone().text()).includes(expected)
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(cacheName);
 await c.addAll(files.map(f=>new Request(f,{cache:'reload',credentials:'omit',redirect:'error'})));
 for(const path of files)if(!suitable711(path,await c.match(path)))throw Error('Ressource invalide');
 for(const f of ['index.html','invite.js','invite.html','projet.html','interface.js','interface.css','offline.js','engine.js','local.js','guide.js','projection.js'])if(!(await (await c.match(new URL(f,root).href)).text()).includes(f==="engine.js"?"7.12.0":f==="projection.js"?"7.6.0":release722))throw Error('Version incomplète');
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 for(const key of await caches.keys())if(key!==cacheName&&key.startsWith('ix7-'+root+'-v7-'))await caches.delete(key)
})()));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(!r.url.startsWith(root)||r.method!=='GET')return;
 const url=new URL(r.url);url.search=url.hash="";
 const path=r.mode==='navigate'?(files.slice(1,3).includes(url.href)?url.href:files[0]):r.url;
 if(!files.includes(path))return;
 e.respondWith((async()=>{
 const c=await caches.open(cacheName);
 const found=await c.match(path);if(found)return found;
 const reply=await fetch(path,{cache:'reload',credentials:'omit',redirect:'error'});
 if(!await sameRelease711(path,reply))return new Response('Version incomplète. Rétablis la connexion et relance Interactions.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
 await c.put(path,reply.clone());return reply
 })())
});
self.addEventListener('message',e=>e.waitUntil((async()=>{
 if(e.data!=='version722'&&e.data!=='check')return;
 const c=await caches.open(cacheName);
 if(e.data==='version722'){e.ports[0].postMessage(release722);return}
 e.ports[0]?.postMessage((await Promise.all(files.map(f=>c.match(f)))).every(Boolean)?'ix71':false)
})()));
const release722="7.12.0";
self.addEventListener("message",e=>{
 if(e.data?.ix!=="activate722")return;
 e.waitUntil((async()=>{
 const clients=await self.clients.matchAll({includeUncontrolled:true,type:"window"});
 if(clients.some(c=>c.url.startsWith(root)&&c.id!==e.source.id))return e.ports[0].postMessage("tabs");
 if(e.data.version!==release722)return e.ports[0].postMessage("changed");
 const cache=await caches.open(cacheName);
 if(!(await Promise.all(files.map(f=>cache.match(f)))).every(Boolean))return e.ports[0].postMessage("incomplete");
 e.ports[0].postMessage("ok");await self.skipWaiting();
 })())
});
