(()=>{
 try{
 const key='ix-matin2:'+new URL('.',location.href).pathname,day=new Date().toDateString();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||localStorage.getItem(key)===day)return;
 const box=document.getElementById('intro7').content.firstElementChild.cloneNode(true);
 let out=false;
 box.removeAttribute('aria-hidden');box.setAttribute('role','button');box.setAttribute('aria-label','Passer l’animation');box.tabIndex=0;
 const remove=()=>{box.remove();if(!out)document.querySelector('.home47 header .brand-mark623')?.classList.add('echo76');window.dispatchEvent(new Event('introEnd7'))};
 const leave=(quick=false)=>{
 if(!box.isConnected)return;
 if(quick){out=true;remove();return}
 if(out)return;
 out=true;box.classList.add('exit644');setTimeout(remove,340)
 };
 box.onclick=()=>leave(true);
 box.onkeydown=e=>{if(['Enter',' ','Escape'].includes(e.key)){e.preventDefault();leave(true)}};
 window.readyIntro7=()=>{try{localStorage.setItem(key,day)}catch{}};
 const orbit=box.querySelector('.orbit7');
 for(let i=0;i<23;i++){
  const dot=document.createElement('span');
  dot.className='light7';
  dot.setAttribute('aria-hidden','true');
  dot.style.cssText='--a:'+i*360/23+'deg;--size:'+(3+i%3)+'px;--r:-'+(118+i*13%27)+'px;--lag:'+(i%5*175+i%3*35)+'ms;color:'+(i%3?'#98e6dc':'#ffe19a');
  orbit.append(dot);
 }
 document.body.append(box);
 setTimeout(()=>leave(),3660);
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
