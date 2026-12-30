// Interactions 7.16.1
(()=>{

// Le clic termine le geste. Retirer le dialogue dès pointerup pourrait
// envoyer le clic tactile à une commande de l’écran sous-jacent.
function outside750(dlg,panel=()=>dlg){
 let start=null,ready=false;
 function outside(e){
  if(e.target!==dlg||!dlg.open)return false;
  const r=panel()?.getBoundingClientRect();
  return !!r&&(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom)
 }
 function reset(){start=null;ready=false}
 dlg.addEventListener("pointerdown",e=>{
  reset();
  if(e.isPrimary&&e.button===0&&!e.ctrlKey&&outside(e))start={x:e.clientX,y:e.clientY,id:e.pointerId}
 },true);
 function track(e){
  if(start&&(e.pointerId!==start.id||Math.hypot(e.clientX-start.x,e.clientY-start.y)>10||!outside(e)))reset()
 }
 dlg.addEventListener("pointermove",track,true);
 dlg.addEventListener("pointercancel",reset,true);
 dlg.addEventListener("contextmenu",reset,true);
 dlg.addEventListener("close",reset);
 dlg.addEventListener("pointerup",e=>{track(e);ready=!!start;start=null},true);
 dlg.addEventListener("click",e=>{
  const dismiss=ready&&outside(e);
  reset();
  if(!dismiss)return;
  e.preventDefault();e.stopImmediatePropagation();
  // Réutiliser les contrôles de brouillon et le retour d’un seul niveau.
  if(dlg.dispatchEvent(new Event("cancel",{cancelable:true})))dlg.close()
 },true)
}
 const root=document,el=s=>root.querySelector(s),key='ix-guide:'+new URL('.',location.href).pathname+':';
 const memory=new Set();
 function seen(id){try{return memory.has(id)||localStorage.getItem(key+id)==='1'}catch{return memory.has(id)}}
 function mark(id,val=true){if(val)memory.add(id);else memory.delete(id);try{if(val)localStorage.setItem(key+id,'1');else localStorage.removeItem(key+id)}catch{}}

 // La visite est proposée à la demande. Si la personne commence
 // déjà à travailler, ne pas l’interrompre avec une fenêtre tardive.
 const release770=el('#welcome7 header small').textContent.trim().replace(/^V/,'');
 const newsFlag770='news:'+release770;
 const waiting770=()=>!seen('tour770')||!seen(newsFlag770);
 function markWelcome770(){mark('tour770');mark('welcome');mark(newsFlag770);schedule()}
 const reduced750=matchMedia('(prefers-reduced-motion: reduce)');
 let busy750=false,played750=false;
 function intro750(){
  if(document.documentElement.matches("[data-guard760],[data-project760]")||played750||document.hidden)return;
  played750=true;
  if(seen('noIntro')||reduced750.matches||!el('#fatal7').hidden||el('dialog[open]'))return;
  const badge=el('#launch761').content.firstElementChild.cloneNode(true);
  let fallback,down=false,done=false;
  // Le dialogue intercepte le geste entier. Le clic de fermeture ne peut
  // pas se reporter sur une place du plan ou une commande de l’accueil.
  function finish(){
   if(done)return;
   done=true;clearTimeout(fallback);
   window.removeEventListener('keydown',skip,true);
   document.removeEventListener('visibilitychange',background);
   reduced750.removeEventListener?.('change',finish);
   if(badge.open)badge.close();
   badge.remove();
   if(waiting770())scan();
   window.dispatchEvent(new Event('introEnd7'))
  }
  function skip(e){
   if(!badge.isConnected)return finish();
   e.stopImmediatePropagation();
   if(e.key==='Escape'||e.key===' '||e.key==='Enter'){e.preventDefault();finish()}
  }
  function background(){if(document.hidden)finish()}
  badge.addEventListener('pointerdown',()=>{down=true});
  badge.addEventListener('pointercancel',()=>{down=false;finish()});
  badge.addEventListener('pointerup',()=>{down=false;clearTimeout(fallback);fallback=setTimeout(finish,260)});
  badge.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();finish()});
  badge.addEventListener('cancel',e=>{e.preventDefault();finish()});
  badge.addEventListener('animationend',e=>{if(e.target===badge&&!down)finish()});
  document.body.append(badge);
  try{badge.showModal()}catch{badge.remove();return}
  window.addEventListener('keydown',skip,true);
  document.addEventListener('visibilitychange',background);
  reduced750.addEventListener?.('change',finish);
  fallback=setTimeout(finish,3850)
 }
 for(const event of ['pointerdown','keydown','input'])document.addEventListener(event,e=>{if(!e.target.closest?.('#welcome644'))busy750=true},{capture:true});
 document.addEventListener('visibilitychange',intro750);

 const steps=[
  ['Carnet d’observation','Qui participe en classe ?','Compte les prises de parole, aides et rappels. Essaie avec 24 élèves inventés sur cinq périodes. Tes saisies restent dans ce navigateur, séparées de ta classe.'],
  ['Ma classe','Un code par élève','Indique l’effectif et vérifie les codes ou colle une liste sans prénoms. Pour reprendre un carnet, importe sa sauvegarde JSON.'],
  ['Plan de classe','Retrouve ta salle','Dans Plan, choisis une disposition proche de ta classe. Avant la séance ou en pause, utilise Placement libre pour déplacer les tables.'],
  ['En direct','Un appui pour compter','Touche une place pour démarrer et compter. Démarrer seul ouvre une plage sans ajouter de relevé. Maintiens le doigt pour lire la fiche sans compter. Glisse sur le bandeau pour changer de catégorie.'],
  ['Après la séance','Un oubli ?','Dans Différé, choisis un élève ou un groupe. Ajoute les horaires pour compter le relevé dans le bilan. Tu peux aussi garder une simple note.'],
  ['Bilan','Prépare la suite','Depuis la synthèse, ouvre le Journal pour relire les traces. Pour garder un fichier du carnet, ouvre Réglages puis « Sauvegarder mon carnet ».']
 ];
 const tips=[
 ['import','#import7','Reprendre ma classe','Choisis une sauvegarde d’Interactions ou une liste de codes. Vérifie l’aperçu avant de confirmer.'],
 ['home','.home47 .primary47','Observer','En direct pour noter au fil de la séance, en différé pour compléter après.'],
 ['direct','[data-a="scene:aide"]','Sur le plan','Choisis une catégorie, puis touche une place. Maintiens le doigt dessus pour ouvrir la fiche sans compter.'],
 ['late','[data-a="recallMenu"]','Noter le groupe','Choisis plusieurs élèves ici. Pour un seul élève, touche sa place sur le plan.'],
 ['review','[data-a="reportPeriod"]','Consulter le bilan','Choisis la période ici. Sur téléphone, retouche Bilan en bas pour changer de vue.'],
 ['codes','[data-a^="editRoster:"]','Élèves et groupes','Touche une ligne pour modifier le code ou les repères de cet élève.'],
 ['backup','[data-a="private"]','Garder une copie','Sauvegarde ton carnet pour retrouver ta classe et tes observations. Garde cette copie privée.'],
 ['lab','[data-a="lab48:parole"]','Labo de l’année','Choisis une interaction, puis touche une période pour l’explorer.']
 ];
 const dlg=document.createElement('dialog');dlg.id='visit7';dlg.setAttribute('aria-label','Découvrir Interactions');
 const glyphs=el('#intro7').content.querySelectorAll('.orbit7>svg');
 const logo=el('#intro7').content.querySelector('.brand-mark623').outerHTML;

 const art=[logo,'<svg viewBox="0 0 64 64"><circle cx="23" cy="21" r="10"/><path d="M5 53v-5c0-16 36-16 36 0v5H5ZM41 13a9 9 0 0 1 0 18M47 37c7 1 12 5 12 12v4H49"/></svg>','<svg viewBox="0 0 64 64"><rect x="5" y="12" width="21" height="14" rx="4"/><rect x="35" y="7" width="21" height="14" rx="4"/><rect x="5" y="39" width="21" height="14" rx="4"/><path d="M37 47h21m-8-8 8 8-8 8"/></svg>',Array.from(glyphs,g=>g.outerHTML).join(''),'<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="23"/><path d="M32 17v16l11 6"/></svg>','<svg viewBox="0 0 64 64"><path d="M8 9v46h48M19 43V31m12 12V19m12 24V27m12 16V10"/></svg>'];
 const count=steps.length;
 dlg.innerHTML='<header>'+logo+'<b>Visite guidée</b><button id="skip7">Passer</button></header>'+
 '<div id="slides7" aria-roledescription="carrousel" role="group" aria-label="Visite guidée">'+steps.map(([k,t,d],i)=>
 '<section aria-label="'+(i+1)+' sur '+count+'"><div class="art7" aria-hidden="true">'+art[i]+'</div><div><small>'+k+'</small><h2>'+t+'</h2><p>'+d+'</p></div></section>').join('')+'</div>'+
 '<label class="launch750"><input type="checkbox" id="animate750"><span></span></label>'+
 '<footer><button id="prev750" aria-label="Étape précédente">‹</button><div id="dots7">'+steps.map(([k],i)=>
 '<button aria-label="'+(i+1)+' sur '+count+' · '+k+'"></button>').join('')+'</div><button id="next7">Suivant</button></footer>'+
 '<span class="sr750" aria-live="polite"></span>';
 document.body.append(dlg);
 const rail=el('#slides7'),next=el('#next7'),prev=el('#prev750'),dots=[...el('#dots7').children];
 const toggle=el('#animate750');
 function sync750(){
  toggle.checked=!seen('noIntro')&&!reduced750.matches;
  toggle.disabled=reduced750.matches;
  toggle.nextElementSibling.textContent=toggle.disabled?'Animations réduites par le système':'Animation au démarrage'
 }
 toggle.onchange=()=>mark('noIntro',!toggle.checked);
 reduced750.addEventListener?.('change',sync750);
 let page=0,timer,point=null;
 function show(i){
  page=i;
  dots.forEach((b,j)=>{
   b.setAttribute('aria-current',j===i?'step':'false');
   rail.children[j].setAttribute('aria-hidden',String(j!==i))
  });
  next.textContent=i===count-1?'Terminer':'Suivant';
  prev.disabled=i===0;
  dlg.querySelector('.sr750').textContent=(i+1)+' sur '+count+' · '+steps[i][1]
 }
 function go(i,smooth=true){
  if(Math.abs(i-page)>1)smooth=false;
  show(Math.max(0,Math.min(count-1,i)));
  rail.scrollTo({left:rail.clientWidth*page,behavior:smooth&&!reduced750.matches?'smooth':'instant'})
 }
 rail.onscroll=()=>{
  if(!rail.clientWidth)return;
  const v=rail.scrollLeft/rail.clientWidth,i=Math.round(v);
  if(i>=0&&i<count&&i!==page&&Math.abs(v-i)<.02)show(i)
 };
 dots.forEach((b,i)=>b.onclick=()=>go(i));
 dlg.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(page+(e.key==='ArrowRight'?1:-1))}};
 next.onclick=()=>page===count-1?dlg.close():go(page+1);
 prev.onclick=()=>go(page-1);
 el('#openGuide750').onclick=()=>visit();
 outside750(dlg);
 el('#skip7').onclick=()=>dlg.close();
 dlg.onclose=markWelcome770;
 function visit(){if(document.documentElement.hasAttribute("data-project760"))return;hide();sync750();if(!dlg.open){dlg.showModal();go(0,false)}}
 const tip=document.createElement('aside');tip.id='hint7';tip.hidden=true;tip.setAttribute('role','region');tip.setAttribute('aria-label','Conseil');
 tip.innerHTML='<div aria-live="polite"><strong></strong><p></p></div><footer><button>Arrêter les astuces</button><button>Compris</button></footer>';document.body.append(tip);
 function hide(){tip.hidden=true;point=null}
 tip.querySelector('button').onclick=()=>{mark('stop');hide()};
 tip.querySelector('button:last-child').onclick=hide;
 const news=document.createElement('dialog');
 news.id='news770';
 news.setAttribute('aria-labelledby','titleNews770');
 news.innerHTML=`
 <header><img src="./touch-720.png" alt="" width="44" height="44"><div>
 <small>Interactions <span></span></small><h2 id="titleNews770">Quoi de neuf ?</h2></div></header>
 <main tabindex="0">
 <section><h3>Compléter un ancien relevé</h3><p>En différé, ouvre « Noter le groupe », puis « Séance ». Choisis la date et reviens à « Élèves ». Depuis un groupe, tu peux afficher toute la classe à cette date.</p></section>
 <section><h3>Trouver une action</h3><p>Sur l’accueil, touche Rechercher et essaie « faire l’appel », « ordre des élèves » ou « fréquence ». La recherche reste sur cet appareil.</p></section>
 <section><h3>Gérer ma classe</h3><p>L’onglet Groupes devient Classe. Tu y retrouves les élèves et les groupes. Au premier lancement, tu peux aussi ouvrir directement une sauvegarde.</p></section>
 <section><h3>Lire le bilan</h3><p>Le journal est près des relevés. Dans À explorer, ouvre une piste pour vérifier les dates et reviens à la synthèse en gardant tes filtres.</p></section>
 </main>
 <footer><button id="tourNews770">Tester dans l’année fictive</button><button id="closeNews770" autofocus>Compris</button></footer>`;
 news.querySelector('small span').textContent=release770;
 document.body.append(news);
 outside750(news);
 function openNews770(){
  if(document.documentElement.matches('[data-guard760],[data-project760]')||el('dialog[open]')||document.hidden)return;
  hide();news.showModal();news.querySelector('main').scrollTop=0
 }
 window.news770=openNews770;
 news.onclose=markWelcome770;
 el('#closeNews770').onclick=()=>news.close();
 el('#tourNews770').onclick=()=>{news.close();window.try710()};
 function scan(){
  if(document.documentElement.hasAttribute("data-project760"))return hide();
  if(dlg.open||document.hidden||!el('#fatal7').hidden||el('dialog[open]')||el('#welcome644'))return hide();
  if(waiting770()){
   // Attendre que le carnet soit prêt. Aucun panneau automatique en pleine saisie.
   if(!el('#choices7:not([hidden])')&&!el('#app:not([hidden]) .home47'))return;
   if(window.ixSkipTour770||window.ixBlock722?.()||el('.home47 [data-a="pause"],.home47 [data-a="resume711"]'))return;
   if(!busy750&&!el('.veil,input:focus,textarea:focus,#preview7:not([hidden])')){
    if(!seen('welcome')&&el('#choices7:not([hidden])'))markWelcome770();
    else openNews770()
   }
   return
  }
  // Laisser tout le plan et ses commandes disponibles, même en pause.
  if(window.ixBlock722?.()||innerHeight<550||el('#choices7:not([hidden]),#app[data-task47],.seat-card[data-p]'))return hide();
  if(seen('stop')||point||el('input:focus,textarea:focus,[contenteditable]:focus,#welcome7 details[open],#preview7:not([hidden])'))return;
  for(const [id,sel,name,text] of tips){
   if(seen(id))continue;
   const hit=[...root.querySelectorAll(sel)].find(n=>n.offsetWidth);
   if(!hit||!!hit.closest('.veil')!==!!el('#app .veil'))continue;
   const r=hit.getBoundingClientRect(),cx=r.left+r.width/2;
   if(r.top<0||r.bottom>innerHeight||cx<0||cx>innerWidth||!hit.contains(document.elementFromPoint(cx,r.top+r.height/2)))continue;
   tip.querySelector('strong').textContent=name;tip.querySelector('p').textContent=text;tip.hidden=false;
   const h=tip.offsetHeight,w=tip.offsetWidth,below=r.bottom+12+h<innerHeight-6;
   if(!below&&r.top<h+18){hide();continue}
   const x=Math.min(innerWidth-w-8,Math.max(8,cx-w/2));
   tip.style.left=x+'px';tip.style.top=(below?r.bottom+12:r.top-h-12)+'px';
   tip.style.setProperty('--pin',Math.max(16,Math.min(w-16,cx-x))+'px');tip.classList.toggle('above',!below);
   // Aucun conseil flottant devant une commande ni une zone de saisie.
   const rect=tip.getBoundingClientRect();
   const obscures=[...root.querySelectorAll('#app :is(button,input,select,textarea,summary,a,[role=button])')].some(item=>{
    if(!item.offsetWidth)return false;
    const b=item.getBoundingClientRect();
    return b.left<rect.right&&b.right>rect.left&&b.top<rect.bottom&&b.bottom>rect.top
   });
   if(obscures){hide();continue}
   point=hit;mark(id);break;
  }
 }
 function schedule(){
  // Un import peut être plus rapide que le délai de présentation des conseils.
  if(!seen('welcome')&&el('#choices7:not([hidden])')){markWelcome770();return}
  clearTimeout(timer);if(point&&!point.isConnected)hide();timer=setTimeout(scan,620)}
 window.guide7=()=>{mark('stop',false);tips.forEach(t=>mark(t[0],false));visit()};
 document.addEventListener('pointerdown',e=>{if(!tip.contains(e.target))hide()},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
 document.addEventListener('scroll',e=>{if(!tip.contains(e.target))hide()},true);
 window.addEventListener('resize',()=>{hide();if(dlg.open)go(page,false);else schedule()});
 document.addEventListener('visibilitychange',schedule);window.addEventListener('introEnd7',schedule);
 const watch=new MutationObserver(schedule);
 for(const id of ['#app','#welcome7'])watch.observe(el(id),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
 if(!seen('welcome')&&el('#choices7:not([hidden])'))markWelcome770();
 intro750();
 if(waiting770()&&!el("#welcome644"))scan();else schedule()
})();
