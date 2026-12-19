// Interactions 7.6.0
// L'état mémorisé par onglet est un simple drapeau. Aucune copie du carnet.
(()=>{
 "use strict";
 const html=document.documentElement;
 const key="ix-projection:"+new URL(".",location.href).pathname;
 const active=()=>html.hasAttribute("data-project760");
 // Quand la lecture est impossible, seule la confirmation explicite dévoile le carnet.
 function shield(){
  try{if(sessionStorage.getItem(key)!=="1")return false}catch{}
  html.setAttribute("data-project760","");return true
 }
 shield();
 html.removeAttribute("data-guard760");
 let screen,source,restore,opener,mode="curtain",layout,reversed=false;
 let duration=300000,remaining=duration,end=0,interval=0;
 const marks=new Set();
 const icon=path=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
 const icons={
  curtain:icon('<path d="m3 3 18 18M10 5q7-2 12 7l-3 4M6 6Q4 7 2 12q6 10 14 6M10 10a3 3 0 0 0 4 4"/>'),
  plan:icon('<rect x="3" y="6" width="7" height="6" rx="1"/><rect x="14" y="6" width="7" height="6" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/><rect x="14" y="16" width="7" height="5" rx="1"/><path d="M7 2h10"/>'),
  timer:icon('<circle cx="12" cy="14" r="8"/><path d="M10 2h4m-2 0v4m0 8 3-3m3-3 2-2"/>'),
  exit:icon('<path d="M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5"/>'),
  flip:icon('<path d="m4 10 4 4m-4-4-3 4m19 0-4-4m4 4 3-4M4 10a8 8 0 0 1 14-3M20 14a8 8 0 0 1-14 3"/>'),
  clear:icon('<path d="M3 8h18M10 4h4m4 4-1 13H7L6 8m4 4v5m4-5v5"/>')
 };
 const btn=(id,label,attrs="")=>'<button type="button" data-p760="'+id+'" '+attrs+'>'+(icons[id]||'')+label+'</button>';
 const get=id=>screen?.querySelector('[data-p760="'+id+'"]');
 const focus=id=>get(id)?.focus({preventScroll:true});
 const stopClock=()=>{clearInterval(interval);interval=0;end=0};
 function update(){
  if(end){
   remaining=Math.max(0,end-Date.now());
   if(!remaining)stopClock()
  }
  if(mode!=="timer"||!screen)return;
  const seconds=Math.ceil(remaining/1000),fmt=n=>String(n).padStart(2,"0");
  const display=screen.querySelector("time");
  display.textContent=fmt(Math.floor(seconds/60))+":"+fmt(seconds%60);
  display.setAttribute("datetime","PT"+seconds+"S");
  display.style.setProperty("--left760",100*remaining/duration+"%");
  const label=end?"Pause":!remaining?"Relancer":remaining===duration?"Démarrer":"Reprendre";
  if(get("start").textContent!==label)get("start").textContent=label;
  const status=screen.querySelector('[role=status]'),text=!remaining?"Temps écoulé":end?"En cours":remaining===duration?"Durée en minutes":"En pause";
  if(status.textContent!==text)status.textContent=text;
  screen.querySelectorAll("[data-length760]").forEach(b=>{
   b.disabled=!!end;b.setAttribute("aria-pressed",Number(b.dataset.length760)*60000===duration)
  })
 }
 function show(next){
  if(!screen)return;
  mode=next;
  const stage=screen.querySelector(".stage760");
  screen.dataset.view=next;
  for(const name of ["curtain","timer","plan"])get(name).setAttribute("aria-pressed",next===name);
  if(next==="exit"){
   stage.innerHTML='<div class="ask760" role="alertdialog" aria-modal="true" aria-labelledby="exit760" aria-describedby="warn760"><h1 id="exit760">Afficher le carnet privé ?</h1><p id="warn760">Arrête la recopie d’écran avant de continuer.</p><div>'+btn("stay","Rester en projection",'class="main760"')+btn("confirm","Afficher le carnet","disabled")+'</div></div>';
   const confirm=get("confirm");setTimeout(()=>{if(confirm.isConnected)confirm.disabled=false},500);
   focus("stay");return
  }
  if(next==="plan"){
   if(!source){stage.innerHTML='<p role="status">Plan indisponible pour le moment.</p>';return}
   if(!layout)layout=source();
   if(!layout?.xy?.length){
    stage.innerHTML='<p role="status">Aucune table à afficher.</p>';return
   }
   const {xy,rows,size}=layout,w=6000+size,h=(rows-1)*1000+size;
   const flipped=reversed!==layout.flip;
   const desk=(point,index)=>{
    const x=(point[0]+size/2)/w,y=(point[1]+size/2)/h;
    return '<button class="table760" type="button" aria-label="Table '+(index+1)+'" aria-pressed="'+marks.has(index)+'" style="left:'+100*(flipped?1-x:x)+'%;top:'+100*(flipped?1-y:y)+'%"></button>'
   };
   stage.innerHTML='<div class="room760'+(flipped?' reverse760':'')+'"><div class="board760">Tableau</div><div class="floor760" role="group" aria-label="Plan sans noms" style="--dx760:'+91*size/w+'%;--dy760:'+91*size/h+'%">'+xy.map(desk).join('')+'</div></div><div class="tools760">'+btn("flip","Retourner")+btn("clear","Effacer",marks.size?"":"disabled")+'</div>';
   return
  }
  if(next==="timer"){
   stage.innerHTML='<div class="clock760"><strong role="status"></strong><time role="timer"></time><div class="length760">'+[1,3,5,10,15,20].map(n=>'<button type="button" aria-label="'+n+' minute'+(n>1?'s':'')+'" data-length760="'+n+'">'+n+'</button>').join("")+'</div><div class="tools760">'+btn("start","Démarrer",'class="main760"')+btn("reset","Réinitialiser")+'</div></div>';
   update();return
  }
  stage.innerHTML='<div class="still760"><img src="./favicon-750.svg" alt=""><h1>Projection</h1><p>Carnet masqué</p></div>'
 }
 function exit(){
  const target=opener;mode="curtain";
  try{sessionStorage.removeItem(key)}catch{}
  stopClock();marks.clear();layout=null;reversed=false;duration=remaining=300000;
  screen.remove();screen=null;opener=null;
  document.getElementById("app")?.removeAttribute("inert");
  html.removeAttribute("data-project760");
  restore?.();
  const fallback=[...document.querySelectorAll('#app [data-a="project760"],#app [data-a="go760:projection"],#app [data-a="more47"],#app [data-a="menu"]')].find(el=>el.offsetWidth);
  (target?.isConnected&&target.offsetWidth?target:fallback)?.focus({preventScroll:true})
 }
 function choose(e){
  const button=e.target.closest("button");if(!button||button.disabled)return;
  if(mode==="exit"){
   if(button===get("confirm"))exit();
   else if(button===get("stay")){show("curtain");focus("curtain")}
   return
  }
  if(button.classList.contains("table760")){
   const index=Array.prototype.indexOf.call(button.parentNode.children,button);
   if(marks.has(index))marks.delete(index);else marks.add(index);
   button.setAttribute("aria-pressed",marks.has(index));get("clear").disabled=!marks.size;
   return
  }
  if(button.dataset.length760){
   if(!end){duration=remaining=Number(button.dataset.length760)*60000;update()}
   return
  }
  const action=button.dataset.p760;
  if(["plan","timer","curtain","exit"].includes(action))show(action);
  if(action==="flip"){reversed=!reversed;show("plan");focus("flip")}
  if(action==="clear"){marks.clear();show("plan");focus("plan")}
  if(action==="reset"){stopClock();remaining=duration;update()}
  if(action==="start"){
   if(end){update();stopClock()}
   else{if(!remaining)remaining=duration;end=Date.now()+remaining;interval=setInterval(update,250)}
   update()
  }
 }
 function open(){
  if(screen)return true;
  try{sessionStorage.setItem(key,"1")}catch{if(!active())return false}
  opener=document.activeElement;
  html.setAttribute("data-project760","");
  document.getElementById("app")?.setAttribute("inert","");
  screen=document.createElement("section");screen.id="project760";
  screen.setAttribute("role","dialog");screen.setAttribute("aria-modal","true");screen.setAttribute("aria-label","Projection");
  screen.innerHTML='<div class="head760"><strong><img alt="" src="./favicon-750.svg">Interactions</strong>'+btn("exit","Quitter")+'</div><div class="stage760"></div><div class="dock760" role="group" aria-label="Affichage">'+btn("curtain","Rideau")+btn("plan","Plan")+btn("timer","Minuteur")+'</div>';
  document.body.append(screen);screen.addEventListener("click",choose);
  show("curtain");focus("curtain");return true
 }
 // Le mode reste fermé aux raccourcis du carnet, y compris si un autre panneau apparaît.
 for(const type of ["keydown","keypress","keyup"])window.addEventListener(type,e=>{
  if(!active())return;
  e.stopImmediatePropagation();
  if(e.key==="Escape"){
   e.preventDefault();if(e.type==="keydown"&&screen){show("curtain");focus("curtain")}return
  }
  if(e.key==="Tab"&&screen&&e.type==="keydown"){
   const buttons=[...screen.querySelectorAll("button:enabled")].filter(b=>b.offsetWidth);
   const i=buttons.indexOf(document.activeElement);
   if(i<0||(!e.shiftKey&&i===buttons.length-1)||(e.shiftKey&&i===0)){
    e.preventDefault();buttons[e.shiftKey?buttons.length-1:0]?.focus({preventScroll:true})
   }
  }
  if((e.key==="Enter"||e.key===" ")&&(e.repeat||!screen?.contains(e.target)))e.preventDefault()
 },true);
 const blank=()=>{if(screen){show("curtain");focus("curtain")}};
 window.addEventListener("pagehide",blank);
 window.addEventListener("pageshow",e=>{if(e.persisted&&shield()){open();blank()}});
 document.addEventListener("visibilitychange",()=>{if(document.hidden)blank()});
 window.projection760={open,connect(read,onExit){source=read;restore=onExit;if(mode==="plan")show("plan")}};
 if(active())document.addEventListener("DOMContentLoaded",open,{once:true})
})();
