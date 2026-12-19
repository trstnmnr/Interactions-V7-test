(()=>{
 const root=document,el=s=>root.querySelector(s),key='ix-guide:'+new URL('.',location.href).pathname+':';
 const memory=new Set();
 function seen(id){try{return memory.has(id)||localStorage.getItem(key+id)==='1'}catch{return memory.has(id)}}
 function mark(id,val=true){if(val)memory.add(id);else memory.delete(id);try{if(val)localStorage.setItem(key+id,'1');else localStorage.removeItem(key+id)}catch{}}
 const steps=[
 ['Ma classe','Retrouve ton plan','Importe le fichier JSON de « Sauvegarder le journal » ou colle tes codes. Pour essayer sans fichier, explore l’année fictive.'],
 ['En direct','Un geste par observation','Choisis Parole, Aide ou Rappel, puis touche un élève. Un appui long ouvre sa fiche sans ajouter de relevé.'],
 ['Après la séance','Complète à ton rythme','En différé, choisis un élève ou un groupe. Tu peux aussi écrire une note et la rattacher plus tard.'],
 ['Bilan','Relis la séance','Choisis une période pour comparer les observations ou retrouver un élève. Pense à sauvegarder ton journal dans Fichiers.']
 ];
 const tips=[
 ['import','#welcome7 label:has(#import7)','Importer ma classe','Choisis le JSON de « Sauvegarder le journal ». Vérifie les codes dans l’aperçu avant de confirmer.'],
 ['home','.home47 .primary47','Observer','En direct pour noter au fil de la séance, en différé pour compléter après.'],
 ['direct','[data-a="scene:aide"]','Sur le plan','Choisis un geste, puis touche un élève. Maintiens le doigt sur sa place pour ouvrir sa fiche.'],
 ['late','[data-a="recallMenu"]','Noter le groupe','Utilise ce bouton pour le groupe entier. Pour un seul élève, touche sa place.'],
 ['review','[data-a="reportPeriod"]','Changer de période','Choisis ici les dates du bilan. Les vues par élève et les graphiques suivent cette sélection.'],
 ['codes','[data-a^="editRoster:"]','Élèves et groupes','Touche une ligne pour modifier le code ou les repères de cet élève.'],
 ['backup','[data-a="private"]','Garder une copie','Sauvegarde le journal en JSON pour pouvoir le restaurer ou reprendre ta classe. Le CSV sert à lire les relevés.'],
 ['lab','[data-a="lab48:parole"]','Labo de l’année','Choisis une interaction, puis touche une période pour l’explorer.']
 ];
 const dlg=document.createElement('dialog');dlg.id='visit7';dlg.setAttribute('aria-label','Découvrir Interactions');
 const glyphs=el('#intro7').content.querySelectorAll('.orbit7>svg');
 const logo=el('#intro7').content.querySelector('.brand-mark623').outerHTML;
 dlg.innerHTML='<header>'+logo+'<b>Interactions</b><button id="skip7">Passer</button></header><div id="slides7">'+steps.map(([k,t,d],i)=>'<section aria-label="'+(i+1)+' sur 4"><div class="art7" aria-hidden="true">'+[logo,Array.from(glyphs,g=>g.outerHTML).join(''),'<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="23"/><path d="M32 17v16l11 6"/></svg>','<svg viewBox="0 0 64 64"><path d="M8 9v46h48M19 43V31m12 12V19m12 24V27m12 16V10"/></svg>'][i]+'</div><div><small>'+k+'</small><h2>'+t+'</h2><p>'+d+'</p></div></section>').join('')+'</div><footer><div id="dots7">'+steps.map((x,i)=>'<button aria-label="Étape '+(i+1)+' sur 4"></button>').join('')+'</div><button id="next7">Suivant</button></footer>';
 document.body.append(dlg);
 const rail=el('#slides7'),next=el('#next7'),dots=[...el('#dots7').children];
 let page=0,timer,point=null;
 const show=i=>{page=i;dots.forEach((b,j)=>b.setAttribute('aria-current',j===i?'step':'false'));next.textContent=i===3?'Commencer':'Suivant'};
 function go(i,smooth=true){show(Math.max(0,Math.min(3,i)));rail.scrollTo({left:rail.clientWidth*page,behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'})}
 rail.onscroll=()=>{if(rail.clientWidth)show(Math.round(rail.scrollLeft/rail.clientWidth))};
 dots.forEach((b,i)=>b.onclick=()=>go(i));
 dlg.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();go(page+(e.key==='ArrowRight'?1:-1))}};
 next.onclick=()=>page===3?dlg.close():go(page+1);
 el('#skip7').onclick=()=>dlg.close();
 dlg.onclose=()=>{mark('welcome');schedule()};
 function visit(){hide();if(!dlg.open){dlg.showModal();go(0,false);mark('welcome')}}
 const tip=document.createElement('aside');tip.id='hint7';tip.hidden=true;tip.setAttribute('role','region');tip.setAttribute('aria-label','Conseil');
 tip.innerHTML='<div aria-live="polite"><strong></strong><p></p></div><footer><button>Arrêter les astuces</button><button>Compris</button></footer>';document.body.append(tip);
 function hide(){tip.hidden=true;point=null}
 tip.querySelector('button').onclick=()=>{mark('stop');hide()};
 tip.querySelector('button:last-child').onclick=hide;
 function scan(){
  if(dlg.open||document.hidden||!el('#fatal7').hidden||el('dialog[open]')||el('#welcome644'))return hide();
  if(!seen('welcome'))return visit();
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
   point=hit;mark(id);break;
  }
 }
 function schedule(){clearTimeout(timer);if(point&&!point.isConnected)hide();timer=setTimeout(scan,620)}
 window.guide7=()=>{mark('stop',false);tips.forEach(t=>mark(t[0],false));visit()};
 document.addEventListener('pointerdown',e=>{if(!tip.contains(e.target))hide()},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
 document.addEventListener('scroll',e=>{if(!tip.contains(e.target))hide()},true);
 window.addEventListener('resize',()=>{hide();if(dlg.open)go(page,false);else schedule()});
 document.addEventListener('visibilitychange',schedule);window.addEventListener('introEnd7',schedule);
 const watch=new MutationObserver(schedule);
 for(const id of ['#app','#welcome7'])watch.observe(el(id),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
 schedule()
})();
