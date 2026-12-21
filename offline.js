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
(()=>{
 const installed="7.10.0",sw=navigator.serviceWorker;
 let message="Vérification en cours…",ready=null,version="",busy=false,applying=false;
 function paint(){
  const blocked=window.ixBlock722?.()||"";
  document.documentElement.classList.toggle("update722",!!ready);
  const el=document.querySelector("#status722");
  if(!el)return;
  el.textContent=message+(ready&&blocked?" "+blocked:"");
  const apply=document.querySelector('[data-a="install722"]');
  apply.hidden=!ready;apply.disabled=!!blocked||busy||applying;
  document.querySelector('[data-a="check722"]').disabled=busy||applying;
 }
 function ask(worker,data){
  return new Promise((ok,fail)=>{
   const ch=new MessageChannel(),timer=setTimeout(()=>fail(Error()),4500);
   ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();ok(e.data)};
   worker.postMessage(data,[ch.port2])
  })
 }
 async function check(){
  if(busy||applying)return;
  busy=true;message="Vérification en cours…";paint();
  try{
   if(!navigator.onLine)throw Error();
   const reg=await sw.ready;
   await reg.update();
   const worker=reg.installing;
   if(worker)await new Promise((ok,fail)=>{
    const timer=setTimeout(()=>fail(Error()),25000);
    function done(){if(worker.state!=="installing"){clearTimeout(timer);worker.removeEventListener("statechange",done);ok()}}
    worker.addEventListener("statechange",done);done()
   });
   if(worker?.state==="redundant")throw Error();
   const candidate=reg.waiting||reg.active;
   const v=await ask(candidate,"version722");
   if(!/^\d+\.\d+\.\d+$/.test(v))throw Error();
   ready=v.localeCompare(installed,"en",{numeric:true})>0?candidate:null;
   version=v;message=ready?"Version "+v+" prête à installer.":v===installed?"Version à jour.":"Version distante plus ancienne. Réessaie plus tard.";
  }catch{message=ready?"Version "+version+" déjà téléchargée.":"Vérification impossible. Réessaie avec Internet."}
  finally{busy=false;paint()}
 }
 async function apply(){
  if(!ready||busy||applying||!window.ixBlock722||window.ixBlock722())return paint();
  applying=true;message="Installation…";paint();
  const app=document.getElementById("app");app.inert=true;
  const fail=m=>{app.inert=false;applying=false;message=m;paint()};
  try{
   if(ready.state==="activated")return location.reload();
   const answer=await ask(ready,{ix:"activate722",version});
   if(answer!=="ok")return fail(answer==="tabs"?"Ferme les autres onglets Interactions puis réessaie.":"Relance la vérification.");
   const end=Date.now()+8000;
   while(sw.controller!==ready&&Date.now()<end)await new Promise(r=>setTimeout(r,80));
   if(sw.controller===ready&&!window.ixBlock722())return location.reload();
   throw Error()
  }catch{fail("Activation non confirmée. Relance la vérification.")}
 }
 window.ixUpdate722={paint,check,apply};
 if(!sw){message="Mise à jour indisponible sur ce navigateur.";return}
 sw.ready.then(reg=>{
  reg.addEventListener("updatefound",()=>{const w=reg.installing;w?.addEventListener("statechange",()=>{if(w.state==="installed"&&!busy)setTimeout(check,150)})});
  check()
 });
 window.addEventListener("online",check);
})();
