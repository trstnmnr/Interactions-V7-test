(()=>{
 try{
 const key='ix-matin:'+new URL('.',location.href).pathname,day=new Date().toDateString();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||localStorage.getItem(key)===day)return;
 const box=document.getElementById('intro7').content.firstElementChild.cloneNode(true);
 let out=false;
 const retire=()=>{
 if(out)return;
 out=true;
 requestAnimationFrame(()=>requestAnimationFrame(()=>box.classList.add('exit644')));
 document.documentElement.classList.add('arrive7');
 setTimeout(()=>box.remove(),515);
 setTimeout(()=>document.documentElement.classList.remove('arrive7'),850);
 };
 window.readyIntro7=()=>{retire();try{localStorage.setItem(key,day)}catch{}};
 setTimeout(retire,2300);
 document.body.append(box);
 }catch{}
})();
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
