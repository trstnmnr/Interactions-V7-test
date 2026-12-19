(async()=>{
 try{
 const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
 await navigator.serviceWorker.ready;
 if(!navigator.serviceWorker.controller)await new Promise(ok=>navigator.serviceWorker.addEventListener('controllerchange',ok,{once:true}));
 const ch=new MessageChannel();
 ch.port1.onmessage=e=>document.documentElement.classList.toggle('ready7',e.data==='ix71');
 navigator.serviceWorker.controller.postMessage('check',[ch.port2]);
 }catch{document.querySelectorAll('[data-ready7]').forEach(x=>x.textContent='Hors ligne non confirmé')}
})();
