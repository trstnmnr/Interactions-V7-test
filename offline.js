(()=>{
 try{
 const key='ix-matin2:'+new URL('.',location.href).pathname,day=new Date().toDateString();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||localStorage.getItem(key)===day)return;
 const box=document.getElementById('intro7').content.firstElementChild.cloneNode(true);
 let out=false;
 box.removeAttribute('aria-hidden');box.setAttribute('role','button');box.setAttribute('aria-label','Passer l’animation');box.tabIndex=0;
 const remove=()=>{box.remove();window.dispatchEvent(new Event('introEnd7'))};
 const leave=(quick=false)=>{
 if(!box.isConnected)return;
 if(quick){out=true;remove();return}
 if(out)return;
 out=true;box.classList.add('exit644');setTimeout(remove,340)
 };
 box.onclick=()=>leave(true);
 box.onkeydown=e=>{if(['Enter',' ','Escape'].includes(e.key)){e.preventDefault();leave(true)}};
 window.readyIntro7=()=>{try{localStorage.setItem(key,day)}catch{}};
 document.body.append(box);
 setTimeout(()=>leave(),1730);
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
