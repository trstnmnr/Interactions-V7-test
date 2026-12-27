'use strict';
(async()=>{
// Interactions 7.16.0 · attendre le contrôle du rideau avant d’ouvrir le carnet.
if(document.documentElement.hasAttribute("data-guard760"))return;
const el=id=>document.getElementById(id),info=t=>el('startup').textContent=t;
const idle=n=>new Promise(r=>setTimeout(r,n)),ended=false,old=false,base='ix';
let db,version=0,files=new Map(),dirty=new Set(),temp='',pendingWrite=false,again=false,failed=false,doneJob=null,store,trial,catalog,route;
const dbName='interactions-7-complet:'+new URL('.',location.href).pathname;
// Le miroir en mémoire est propre à une fenêtre. Ouvrir un autre onglet ne
// doit ni fermer sa plage active ni permettre un export d'une ancienne copie.
// Verrou temporaire du navigateur, sans drapeau persistant dans le carnet.
let release711=null,parked711=false,resuming711=false;
function take711(){
 if(!navigator.locks?.request||release711)return;
 return new Promise((ok,no)=>{
  navigator.locks.request(dbName,{ifAvailable:true},lock=>{
   if(!lock){no(Error("Interactions est déjà ouvert dans une autre fenêtre. Reviens dans cette fenêtre ou ferme-la avant de réessayer."));return}
   return new Promise(release=>{release711=release;ok()})
  }).catch(no)
 })
}
function releaseLock711(){release711?.();release711=null}
function latest711(){
 return new Promise((ok,no)=>{
  const tx=db.transaction('journal'),r=tx.objectStore('journal').get('@rev');
  tx.oncomplete=()=>(r.result??0)===version?ok():no(Error('Carnet modifié dans une autre fenêtre. Rouvre Interactions pour retrouver la version enregistrée.'));
  tx.onabort=()=>no(Error('Vérification du stockage impossible.'))
 })
}
function park711(){
 if(!document.hidden||parked711||resuming711||pendingWrite||dirty.size||failed||creating)return;
 if(window.L4&&(window.L4.snapshot()||window.L4.job()||window.ixBlock722?.()))return;
 parked711=true;releaseLock711()
}
async function wake711(){
 if(!parked711||resuming711||document.hidden||failed)return;
 resuming711=true;
 const panel=window.L4?el('app'):el('choices7'),blocked=panel.inert;
 panel.inert=true;
 try{
  await take711();await latest711();
  parked711=false;panel.inert=blocked;
  if(window.L4)window.ixWake634()
 }catch(e){stop(e,true)}
 finally{resuming711=false;park711()}
}
const launch628={fenetre:0,passage:0,local:0,interface:0,boucle630:0,total:0};
const fm={
 joinPath:(a,b)=>a+'/'+b,fileExists:p=>files.has(p),createDirectory:p=>fm.writeString(p,null),
 listContents:p=>Array.from(files.keys()).filter(k=>k.startsWith(p+'/')&&!k.slice(p.length+1).includes('/')).map(k=>k.slice(p.length+1)),
 readString(p){if(p==='@import')return temp;if(!files.has(p))throw Error('Fichier absent');return files.get(p)},
 writeString(p,v){files.set(p,v);dirty.add(p)},remove(p){files.delete(p);dirty.add(p)},
 fileSize:p=>new Blob([fm.readString(p)]).size/1000
};
function openDB7(){
 return new Promise((ok,no)=>{
 const req=indexedDB.open(dbName,1);
 req.onupgradeneeded=()=>req.result.createObjectStore('journal');
 req.onerror=req.onblocked=()=>no(Error('Stockage local indisponible.'));
 req.onsuccess=()=>{
 db=req.result;db.onversionchange=()=>db.close();
 const tx=db.transaction('journal'),q=tx.objectStore('journal').openCursor();
 q.onsuccess=()=>{const c=q.result;if(!c)return;if(c.key==='@rev')version=c.value;else if(!String(c.key).startsWith(prefix))files.set(c.key,c.value);c.continue()};
 tx.oncomplete=ok;tx.onabort=()=>no(Error('Lecture du carnet impossible.'))
 }
 })
}
// Un point de reprise par carnet, au format privé existant. Les JSON sont
// exclus du miroir courant et ne sont chargés qu’à la demande.
const marker='@ixRelease', proof='@ixBefore', prefix=proof+'/', build=el('welcome7').querySelector('small').textContent.trim().replace(/^V/,'');
function readOnlyCatalog(){
 const refuse=()=>{throw Error('Carnet incomplet.')};
 return localCatalog({...fm,writeString:refuse,remove:refuse,createDirectory:refuse},base)
}
function availableBackup(id){
 const p=files.get(proof);
 return p?.books?.find(b=>b.id===id)?p.date:null
}
window.ixBeforeDate=id=>trial?null:availableBackup(id);
async function readBefore(id){
 const p=files.get(proof);
 if(!availableBackup(id))throw Error('Aucune copie avant mise à jour pour ce carnet.');
 const raw=await new Promise((ok,no)=>{
  const t=db.transaction('journal'),st=t.objectStore('journal'),r=st.get(prefix+id),m=st.get(proof);
  t.oncomplete=()=>JSON.stringify(m.result)===JSON.stringify(p)?ok(r.result):no(Error('La copie a changé. Rouvre Interactions.'));
  t.onabort=()=>no(Error('Lecture de la copie impossible.'))
 });
 const d=parse4(raw),book=p.books.find(b=>b.id===id);
 if(d.state.archiveGaps621||d.state.run!==book.run||d.state.rev!==book.rev)throw Error('Copie non vérifiée.');
 return raw
}
async function protectBooks(target,opening){
 if(!files.has('@class'))return;
 const c=readOnlyCatalog();
 if(c.broken||c.recovered630||c.pending626.length)throw Error('Vérifie le répertoire des carnets.');
 const raws=new Map(),books=c.state.books.map(({id,name})=>{
  const book=c.store(id);
  if(!book.initialized||book.blocked||book.pending626.length||book.recoveredState625)throw Error('Un carnet nécessite une vérification.');
  const {raw,gaps}=book.backupReadable621(); // lit les archives et valide avec parse4
  if(gaps.length)throw Error('Une archive est incomplète.');
  raws.set(id,raw);return {id,name,run:book.run634,rev:book.revision632}
 });
 const prior=files.get(proof),reuse=prior?.target===target&&prior.version===version&&JSON.stringify(prior.books)===JSON.stringify(books);
 const meta=reuse?prior:{target,version,date:Date.now(),books};
 // Si la révision a changé depuis le clic d’installation, la première
 // ouverture refait la copie. Le marqueur et les copies sont atomiques.
 await new Promise((ok,no)=>{
  let tx;
  try{tx=db.transaction('journal','readwrite',{durability:'strict'})}
  catch(e){if(e.name!=='TypeError')throw e;tx=db.transaction('journal','readwrite')}
  const st=tx.objectStore('journal'),r=st.get('@rev'),m=st.get(proof),old=st.get(marker);
  old.onsuccess=()=>{
   if((r.result??0)!==version||old.result!==files.get(marker)||JSON.stringify(m.result)!==JSON.stringify(prior)){tx.abort();return}
   if(!reuse){
    for(const b of prior?.books||[])if(!raws.has(b.id))st.delete(prefix+b.id);
    st.put(meta,proof)
   }
   for(const [id,raw] of raws){
    // Même en réutilisation, on exige une relecture identique octet pour octet.
    if(!reuse)st.put(raw,prefix+id);
    const check=st.get(prefix+id);
    check.onsuccess=()=>{if(check.result!==raw)tx.abort()}
   }
   const verify=st.get(proof);
   verify.onsuccess=()=>{if(JSON.stringify(verify.result)!==JSON.stringify(meta))tx.abort()};
   if(opening)st.put(build,marker)
  };
  tx.onabort=()=>no(Error('Vérifie l’espace libre et ferme les autres onglets.'));
  tx.oncomplete=ok
 });
 files.set(proof,meta);
 if(opening)files.set(marker,build);
 await latest711()
}
window.ixProtectBooks=async target=>{
 if(pendingWrite||dirty.size||parked711||resuming711||failed||document.hidden||window.ixBlock722())throw Error('Attends la fin de l’enregistrement.');
 if(trial&&files.has('@class'))throw Error('Quitte l’essai pour mettre à jour tes carnets.');
 pendingWrite=true;
 try{await protectBooks(target,false);await latest711()}
 finally{pendingWrite=false;window.ixWake634()}
};
// Un navigateur peut activer le cache seul à la fermeture du dernier onglet.
// En cas de refus, ne jamais démarrer une migration ni fermer une séance.
// Garder une sortie locale de secours même quand le quota est épuisé.
function blockedUpgrade(){
 stop(Error('Copie interne non vérifiée. Aucune migration du carnet. Vérifie l’espace libre, puis réessaie sans effacer les données du site.'),true);
 try{
  const c=readOnlyCatalog();
  for(const {id,name} of c.state.books){
   const b=document.createElement('button'),result=document.createElement('p');
   b.textContent='Exporter le JSON de « '+name+' »';
   b.onclick=async()=>{
    try{
     const {raw,gaps}=c.store(id).backupReadable621();
     if(gaps.length&&!confirm('Certaines archives sont indisponibles. Exporter une copie partielle ?'))return;
     await DocumentPicker.exportData(raw,'Interactions-'+(gaps.length?'PARTIEL-':'')+'PRIVE-'+day()+'.json');
     result.textContent='Export lancé. Vérifie le fichier dans Fichiers.'
    }catch{result.textContent='Export non confirmé. Aucune donnée remplacée.'}
   };
   el('fatal7').append(b,result)
  }
 }catch{}
}
async function flush(){
 if(failed)throw Error('Recharge l’application.');
 if(!dirty.size)return;
 await new Promise((ok,no)=>{
 let tx;
 try{tx=db.transaction('journal','readwrite',{durability:'strict'})}
 catch(ex){if(ex.name!=='TypeError')throw ex;tx=db.transaction('journal','readwrite')}
 const st=tx.objectStore('journal'),r=st.get('@rev');
 let conflict=false;
 r.onsuccess=()=>{
 if((r.result??0)!==version){conflict=true;tx.abort();return}
 for(const k of dirty)if(files.has(k))st.put(files.get(k),k);else st.delete(k);
 st.put(version+1,'@rev')
 };
 tx.oncomplete=()=>{version++;dirty.clear();ok()};
 tx.onabort=()=>no(Error(conflict?'Carnet modifié dans une autre fenêtre.':'Stockage local indisponible ou plein.'))
 })
}
function stop(e,opening=false){
 document.getElementById('welcome644')?.remove();failed=true;const a=el('fatal7');a.hidden=false;
 const pending=opening?'':window.ixPending711?.();
 releaseLock711();
 el('app').inert=true;el('choices7').inert=true;el('welcome7').hidden=true;
 a.textContent=(opening?'':'Enregistrement non confirmé. ')+e.message;
 if(!opening){
  const note=document.createElement('p');
  note.textContent=(pending?'Gestes à vérifier après réouverture — '+pending+'. ':'')+'Vérifie les derniers relevés avant de les saisir à nouveau.';
  a.append(note)
 }
 const retry=document.createElement('button');retry.type='button';retry.className='primary';
 retry.textContent=opening?'Réessayer':'Rouvrir le carnet enregistré';
 retry.onclick=()=>location.reload();a.append(document.createElement('p'),retry);
 a.tabIndex=-1;a.focus({preventScroll:true})
}
const Data={fromString:s=>s};
const DocumentPicker={
 openFile(){return new Promise((ok,no)=>{
 const input=document.createElement('input');input.type='file';input.hidden=true;document.body.append(input);
 input.oncancel=()=>{input.remove();ok(null)};
 input.onchange=async()=>{try{const f=input.files[0];if(!f)return ok(null);if(f.size>24000000)throw Error('Fichier trop volumineux.');temp=await f.text();ok('@import')}catch(e){no(e)}finally{input.remove()}};
 input.click()
 })},
 async exportData(raw,name){
  await latest711();
 const link=document.createElement('a'),ext=name.split('.').pop();
 link.download=name;link.href=URL.createObjectURL(new Blob([raw],{type:({json:'application/json',html:'text/html',csv:'text/csv'})[ext]||'text/plain'}));
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),60000);return [name]
 }};
class Alert{addAction(){}addDestructiveAction(){}addCancelAction(){}async presentAlert(){return confirm(this.title+'\n'+this.message)?0:-1}}
 const writeAlerts626=()=>[
  ...store.pending626.map(x=>({...x,source:"carnet",held:false})),...catalog.pending626.map(x=>({...x,source:"reglages",held:false})),
  ...store.held626.map(x=>({...x,source:"carnet",held:true})),...catalog.held626.map(x=>({...x,source:"reglages",held:true}))
 ];

 const searchIndex=()=>store.index.slice(-366).map(x=>({day:x.day,activities:x.activities||[],directTitles60:x.directTitles60,recallTitles60:x.recallTitles60}));
 const sameSaved626=(a,b)=>{const strip=o=>{const x={...o};delete x.metadataRecovery625;return x;};return JSON.stringify(strip(a))===JSON.stringify(strip(b));};
 function persist634(st){
  if(!st)return;
  route.check();catalog.checkCurrent637();
  if(st.run!==store.run634||!count(st.rev,0,1e9))throw Error("Carnet différent. Aucune saisie transférée.");
  if(st.rev>store.revision632)store.save(st);
  else{
   // Confirmation perdue après écriture réussie. Ne pas écrire deux fois.
   if(st.rev!==store.revision632||!sameSaved626(st,store.state))throw Error("Révision obsolète. Vérifie les autres fenêtres du carnet.");
   store.checkCurrent634();
  }
 }
 function payload(extra={}){return {days:[...new Set(store.index.map(x=>x.day))].sort().reverse(),legacy:store.legacy,blocked:store.blocked,trial,writeAlerts626:writeAlerts626(),recoveryWarning625:store.recoveredState625?recoverMsg625:"",resetBackup57:store.resetCopyAvailable57,speechBackup58:store.speechCopyAvailable58,searchIndex:searchIndex(),catalog:catalog.state,...extra};}
 async function file(j){
  if(!j||!count(j.id,1,1e9))return;
  if(doneJob?.id===j.id){await deliver634(doneJob);return;}
  let x=(j.type==="day"||j.type==="recallDay65")?{id:j.id}:payload({id:j.id,msg:""});
  try{
   route.check();catalog.checkCurrent637();
   if(trial&&["beforeJSON","private","privateCSV","restore","preview","share","import3","renameBook","newBook","books","resetBook57","resetBackup57","speechPreview58","speechApply58","speechBackup58"].includes(j.type))throw Error("Quitte l’essai avant de gérer les carnets ou les fichiers.");
   if(j.pack?.paper79)checkPaper79(j.pack,[...window.read79(j.run,j.rev),...store.state.live?[store.state.live]:[]]);
   if(j.type==="launchDetails628")x.launchDetails628={...launch628};
   else if(j.type==="exportPending626"||j.type==="shelvePending626"){
    if(!["carnet","reglages"].includes(j.source))throw Error("Écriture en attente introuvable.");
    const source=j.source==="carnet"?store:catalog;
    if(j.type==="exportPending626"){
     if(![...source.pending626,...source.held626].some(v=>v.name===j.name))throw Error("Écriture en attente introuvable.");
     const {raw,format}=source.exportPending626(j.name);
     const filename=format==="backup"?"Interactions-ECRITURE-A-VERIFIER-PRIVE.json":"Interactions-TRACE-ECRITURE-PRIVE.txt";
     const p=await DocumentPicker.exportData(Data.fromString(raw),filename);
     x.msg=p?.length?(format==="backup"?"Copie privée exportée. Ouvre un carnet neuf pour vérifier le contenu.":"Trace privée exportée. Ce n’est pas une sauvegarde à restaurer."):"Aucun fichier enregistré.";
    }else{
     source.shelvePending626(j.name);
     x=payload({id:j.id,s:store.state,shelved626:true,msg:"Écriture mise de côté sans être appliquée. Sa copie reste disponible."});
    }
   }else if(j.type==="trial"||j.type==="returnClass"){

    const desired=j.type==="trial";
    if(desired&&!route.accepts(j.kind||"legacy"))throw Error("Essai inconnu.");
    if(trial!==desired||desired&&route.kind!==(j.kind||"legacy")){
     const switchAt628=Date.now();
     const candidate=desired?await openTrial628(fm,base,j.kind||"legacy",()=>idle(1),()=>!ended):catalog.store();
     if(ended)throw Error("Fenêtre fermée avant le changement de carnet.");
     if(desired&&(candidate.blocked||candidate.pending626.length))throw Error("Le carnet d’essai n’est pas disponible. Ton carnet n’a pas été changé.");
     route.check();catalog.checkCurrent637();store.checkCurrent634();
     const incoming=candidate.state;
     if(current(incoming)&&!candidate.blocked&&!candidate.pending626.length){closeInterruptedWindow60(incoming);incoming.rev++;candidate.save(incoming);}
     const active=store.state;
     if(current(active)&&!store.blocked&&!store.pending626.length){
      if(trial||!closeSchoolWindow(active,switchAt628))split(active,switchAt628);
      active.rev++;store.save(active);x.s=store.state;
     }
     route.set(desired?(j.kind||"legacy"):"classe");
     store=candidate;trial=desired;
    }
    x=payload({id:j.id,s:store.state,past:[],selectedDay:day(),resetBook:true,msg:trial?(store.state.annual48?"Année fictive · cinq périodes.":"Carnet d’essai fictif."):"Retour au carnet de classe."});
   }else if(j.type==="pick637"||j.type==="create637"){
    const guard637=()=>{
     if(ended||trial||j.book!==catalog.state.active||j.run!==store.run634||j.rev!==store.revision632)throw Error("Le carnet a changé. Rouvre l’import.");
     route.check();catalog.checkCurrent637();store.checkCurrent634();
     if(catalog.broken||store.blocked||catalog.pending626.length||store.pending626.length)throw Error("Vérifie les écritures du carnet avant l’import.");
     if(catalog.state.books.length>=24)throw Error("Maximum de 24 carnets.");
    };
    guard637();
    if(j.type==="pick637"){
     const selected=await DocumentPicker.openFile(),path=Array.isArray(selected)?selected[0]:selected;
     if(!path)x.msg="Import annulé.";
     else{
      guard637();
      if(fm.fileSize(path)>24000)throw Error("Le fichier dépasse la limite de 24 Mo.");
      const projection=classSource637(fm.readString(path));
      classSeed637(projection,true,"all");
      x.source637=projection;
     }
    }else{
     catalog.checkName630(j.name);
     const seed=classSeed637(j.source637,j.levels,j.which);
     const active=store.state;
     if(current(active)){
      if(!closeSchoolWindow(active,Date.now()))split(active,Date.now());
      active.rev++;store.save(active);x.s=store.state;
     }
     store=catalog.create(j.name,seed.codes.length,seed);
     x=payload({id:j.id,s:store.state,past:[],selectedDay:day(),resetBook:true,msg:j.name+" · "+seed.codes.length+" codes importés · journal vide."});
    }
   }else if(j.type==="books"||j.type==="newBook"){
    const currentBook=catalog.state.active;
    if(j.type==="books"&&j.book===currentBook){x.msg="Ce carnet est déjà ouvert.";}
    else{
     let incoming;
     if(j.type==="books"){
      incoming=catalog.store(j.book);
      const st=incoming.state;
      if(current(st)&&!incoming.blocked&&!incoming.pending626.length){closeInterruptedWindow60(st);st.rev++;incoming.save(st);}
     }else{
      catalog.checkName630(String(j.name).trim());
      if(!count(j.count,1,48))throw Error("Choisis un effectif entre 1 et 48.");
     }
     const active=store.state;
     if(current(active)&&!store.blocked&&!store.pending626.length){
      if(!closeSchoolWindow(active,Date.now()))split(active,Date.now());
      active.rev++;store.save(active);x.s=store.state;
     }
     if(j.type==="books")catalog.select(j.book);
     else incoming=catalog.create(j.name,j.count);
     store=incoming;
     x=payload({id:j.id,s:store.state,past:[],selectedDay:day(),resetBook:true,msg:"Carnet ouvert."});
    }
   }else if(j.type==="renameBook"){
    catalog.rename(j.name);x=payload({id:j.id,msg:"Carnet renommé."});
   }else if(j.type==="display"){
    catalog.display(j.display);x=payload({id:j.id,msg:"Affichage enregistré."});
   }else if(j.type==="speechPreview58"){
    x.speechPreview58=store.speechPreview58();
   }else if(j.type==="speechApply58"){
    if(j.book!==catalog.state.active)throw Error("Le carnet a changé. Refais l’aperçu.");
    const st=store.cleanSpeech58(j.run,j.rev,j.days);
    x=payload({id:j.id,s:st,past:[],selectedDay:day(),resetBook:true,msg:"Prises de parole de test retirées · copie privée conservée."});
   }else if(j.type==="speechBackup58"){
    const p=await DocumentPicker.exportData(Data.fromString(store.exportSpeech58()),"Interactions-AVANT-NETTOYAGE-PAROLE-PRIVE.json");
    x.msg=p?.length?"Export lancé · vérifie dans Fichiers.":"Aucun fichier enregistré.";
   }else if(j.type==="resetBook57"){
    if(j.book!==catalog.state.active)throw Error("Le carnet a changé. Vérifie-le avant de recommencer.");
    const st=store.resetObservations57(j.run,j.rev);
    x=payload({id:j.id,s:st,past:[],selectedDay:day(),resetBook:true,msg:"Journal remis à zéro · copie privée conservée."});
   }else if(j.type==="resetBackup57"){
    const p=await DocumentPicker.exportData(Data.fromString(store.exportReset57()),"Interactions-AVANT-REMISE-A-ZERO-PRIVE.json");
    x.msg=p?.length?"Export lancé · vérifie dans Fichiers.":"Aucun fichier enregistré.";
   }else if(j.type==="finish"){
    const d=store.state.live?.day||day();x=payload({id:j.id,s:store.finish(Date.now(),j.review79),past:store.day(d),selectedDay:d,msg:"Séance archivée."});
   }else if(j.type==="recallDay65"){
    if(!agendaDate63(j.d)||j.d>day())throw Error("Date de différé invalide.");
    x.recallDay65={date:j.d,windows:store.day(j.d).flatMap(z=>z.windows)};
   }else if(j.type==="rollRecall68"){
    if(j.run!==store.state.run||j.rev!==store.state.rev)throw Error("La séance a changé. Ton brouillon est conservé.");
    const st=store.rollRecall68(j.pack,Date.now(),!trial);
    x=payload({id:j.id,s:st,recallSaved65:j.pack.d,rolled68:true,msg:"Séance précédente rangée dans le Bilan et nouvelle saisie différée enregistrée."});
   }else if(j.type==="amendRecall626"){
    const change=store.amendRecall626(j.pack,Date.now());
    x=payload({id:j.id,s:change.state,recallPatch626:change.archive,recallChanged626:true,msg:j.pack.restore?"Relevé différé rétabli.":"Relevé différé retiré. Tu peux le rétablir."});
   }else if(j.type==="saveTodayRecall617"){
    if(j.run!==store.state.run||j.rev!==store.state.rev)throw Error("La séance a changé. Ton brouillon est conservé.");
    const st=store.saveTodayRecall617(j.pack,Date.now(),!trial);
    x=payload({id:j.id,s:st,recallSaved65:j.pack.d,todaySaved617:true,msg:"Saisie différée enregistrée."});
   }else if(j.type==="savePastRecall65"){
    if(j.run!==store.state.run)throw Error("Le carnet a changé. Rien n’a été enregistré.");
    const st=store.appendPastRecall65(j.pack,Date.now(),!trial);
    x=payload({id:j.id,s:st,recallSaved65:j.pack.d,msg:"Ajouté en différé au "+j.pack.d.split("-").reverse().join("/")+"."});
   }else if(j.type==="day"){
    if(!isDay(j.d))throw Error("Jour invalide.");
    x.past=store.day(j.d);x.selectedDay=j.d;
    if(j.latest69){
     const live=store.state.live;
     const dates=[...new Set([live?.day,...store.index.map(x=>x.day)].filter(d=>d&&d<=j.d))].sort().reverse();
     for(const d of dates){
      const records=d===j.d?x.past:store.day(d);
      const newest=[...records,...(live?.day===d?[live]:[])].filter(r=>r.windows.length).sort((a,b)=>Math.max(...b.windows.map(w=>w.start))-Math.max(...a.windows.map(w=>w.start)))[0];
      if(newest){x.past=records;x.selectedDay=d;x.latestSelected69=newest.id;break;}
     }
    }
    if(j.range69){
     const {from,to}=j.range69;
     if(!isDay(from)||!isDay(to)||from>to||to>day()||Date.parse(to)-Date.parse(from)>366*86400000)throw Error("Période invalide.");
     x.rangePast69=[...new Set(store.index.filter(z=>z.day>=from&&z.day<=to).map(z=>z.day))].flatMap(d=>d===j.d?x.past:store.day(d));
    }
    if(j.profileWeek||j.compare60)x.profilePast=weekDates54(j.d).flatMap(d=>d===j.d?x.past:store.day(d));
   }else if(j.type==="import3"){
    if(!old||catalog.state.active!=="principal")throw Error("L’import V3 se fait depuis le carnet principal.");
    const source=read3();if(!source)throw Error("Ancienne sauvegarde V3 illisible.");
    x=payload({id:j.id,s:store.import3(source),msg:"Plan et bilans V3 repris, sans modifier la V3."});
   }else if(["preview","share","readableExport69"].includes(j.type)&&(store.recoveredState625||store.state.archiveGaps621?.length)){
    throw Error("Synthèse à partager indisponible : la récupération peut avoir laissé des jours ou des relevés manquants.");
   }else if(j.type==="readableExport69"){
    if(trial)throw Error("Reviens au carnet de classe pour exporter une synthèse.");
    store.all(); // refuse also an archive that became unreadable after the view was prepared
    const html=readableExport69(j.summary);
    const p=await DocumentPicker.exportData(Data.fromString(html),"Interactions-Bilan-"+j.summary.to+".html");
    x.msg=p?.length?"Export lancé · vérifie dans Fichiers.":"Aucun fichier enregistré.";
   }else if(j.type==="preview"){
    const data=shareCSV(store.all());
    x.preview=data.rows;
   }else if(j.type==="share"){
    const data=shareCSV(store.all());if(data.rows.length<2)throw Error("Pas encore assez d’observations pour cette synthèse.");
    const p=await DocumentPicker.exportData(Data.fromString(data.csv),"Interactions-synthese-a-relire.csv");x.msg=p?.length?"Export lancé · vérifie dans Fichiers.":"Aucun fichier enregistré.";
   }else if(j.type==="privateCSV"){
    const d=j.d;if(!isDay(d))throw Error("Jour invalide.");
    const st=store.state, ss=store.day(d), live=st.live?.day===d?st.live:null;
    if(!ss.length&&!live)throw Error("Aucun relevé à exporter pour ce jour.");
    const csv=privateCSV4(ss,live);
    if(csv.trimEnd().split("\r\n").length<2)throw Error("Pas de plage en direct exportable pour ce jour. Le différé reste dans la sauvegarde privée du journal.");
    const p=await DocumentPicker.exportData(Data.fromString(csv),"Interactions-Releve-PRIVE-"+d+".csv");
    x.msg=p?.length?"Export lancé · vérifie dans Fichiers.":"Aucun fichier enregistré.";
   }else if(j.type==="beforeJSON"){
    const raw=await readBefore(catalog.state.active);
    await DocumentPicker.exportData(raw,"Interactions-AVANT-MAJ-PRIVE-"+day()+".json");
    x.msg="Export lancé. Vérifie la copie d’avant mise à jour dans Fichiers.";
   }else if(j.type==="private"){
    const {raw,gaps,size}=store.backupReadable621();
    if(gaps.length){
     const a=new Alert(), dates=[...new Set(gaps.map(g=>g.day))].sort();
     a.title="Copie partielle uniquement";
     a.message=size+" séance(s) lisible(s). "+gaps.length+" archive(s) manquante(s) ou illisible(s) : "+dates.slice(0,8).join(", ")+(dates.length>8?" et "+(dates.length-8)+" autre(s) jour(s)":"")+". La liste complète est conservée dans la copie. Le carnet d’origine ne change pas.";
     a.addAction("Enregistrer la copie partielle");a.addCancelAction("Annuler");
     if(await a.presentAlert()===0){
      const p=await DocumentPicker.exportData(Data.fromString(raw),"Interactions-PARTIEL-PRIVE-"+day()+".json");
     x.msg=p?.length?"Export partiel lancé · vérifie dans Fichiers. Le carnet d’origine n’a pas changé.":"Aucun fichier enregistré.";
     }
    }else{
     const nowUX=new Date(),timeUX=[nowUX.getHours(),nowUX.getMinutes(),nowUX.getSeconds()].map(x=>String(x).padStart(2,"0")).join("-");
     const nameUX="Interactions-V7-PRIVE-"+day(nowUX.getTime())+"_"+timeUX+".json";
     const p=await DocumentPicker.exportData(Data.fromString(raw),nameUX);if(p?.length)pref79("out"+store.state.ix79?.book,new Date().toLocaleString("fr-FR"));
     x.msg=p?.length?(j.baseline?"Copie privée de l’état enregistré. L’écriture en attente n’y figure pas.":"Export lancé. Vérifie dans Fichiers.\n"+nameUX):"Aucun fichier enregistré.";
    }
   }else if(j.type==="restore"){
    if(store.pending626.length)throw Error("Vérifie d’abord l’écriture en attente ou choisis un autre carnet pour restaurer.");
    const selection=await DocumentPicker.openFile(), path=Array.isArray(selection)?selection[0]:selection;
    if(path){
     if(fm.fileSize(path)>24000)throw Error("Sauvegarde trop volumineuse (24 Mo au maximum).");
     const d=parse4(fm.readString(path)),a=new Alert(), gaps=d.state.archiveGaps621;
     if(gaps&&!store.canRestorePartial621())throw Error("Ouvre un nouveau carnet vide avant de restaurer cette copie partielle.");
     a.title=gaps?"Restaurer la copie partielle ?":"Restaurer la sauvegarde ?";
     a.message=d.state.codes.length+" codes et "+d.sessions.length+" séances archivées. Le contenu du carnet « "+catalog.state.books.find(b=>b.id===catalog.state.active).name+" » sera remplacé. "+(gaps?gaps.length+" archive(s) manquante(s) restent signalée(s) ; elles ne sont pas recréées.":"Annule pour le sauvegarder d’abord.");
     a.addDestructiveAction("Restaurer");a.addCancelAction("Annuler");
     if(await a.presentAlert()===0){
      const restored=store.restore(d),d0=day();x=payload({id:j.id,s:restored,past:store.day(d0),selectedDay:d0,resetBook:true,msg:gaps?"Copie partielle restaurée.":"Sauvegarde restaurée."});
     }
    }
   }else throw Error("Action inconnue.");
  }catch(e){
   if(!/cancel|annul/i.test(String(e.message||e)))x.error=String(e.message||e);
   try{x.writeAlerts626=writeAlerts626();}catch(_){}
  }
  doneJob=x;await deliver634(x);
 }

async function deliver634(x){await flush();temp='';window.L4.result(copy(x))}
// Protection supplémentaire pour les navigateurs qui préviennent avant
// fermeture. Sur mobile, seule la fin de transaction confirme la saisie.
function waitForSave711(e){
 if(failed)return;
 e.preventDefault();e.returnValue=true
}
async function pump(){
 if(failed||!window.L4)return;
 if(parked711){wake711();return}
 if(pendingWrite){again=true;return}
 pendingWrite=true;let packet;
 try{
 do{
 again=false;packet=JSON.parse(window.L4.poll());
 const st=packet.state;
 if(st||packet.job&&['finish','saveTodayRecall617','savePastRecall65','rollRecall68','amendRecall626'].includes(packet.job.type))window.addEventListener('beforeunload',waitForSave711);
 if(st){persist634(st);await flush();window.L4.ack(st.rev,true,null,null,st.run)}
 if(packet.job&&window.L4.job()&&JSON.parse(window.L4.job()).id===packet.job.id)await file(packet.job)
 }while(again)
 }catch(e){if(packet?.state)window.L4.ack(packet.state.rev,false,e.message,null,packet.state.run);stop(e)}
 finally{window.removeEventListener('beforeunload',waitForSave711);pendingWrite=false;park711()}
}
window.ixWake634=()=>queueMicrotask(pump);
window.exitTrial7=async()=>{
 if(pendingWrite||window.L4.snapshot()||window.L4.job())return alert('Attends la fin de l’enregistrement.');
 pendingWrite=true;try{route.set('classe');await flush();location.replace('./')}catch(e){stop(e)}
};
// Lecture seule, sur demande depuis la page Élèves. Aucun chargement au démarrage.
window.ixRecent724=(run,id)=>{
 if(!store||store.run634!==run||store.blocked||failed||dirty.size)return null;
 const rows=[];
 for(const date of [...new Set(store.index.map(x=>x.day))].sort().reverse().slice(0,10)){
  try{
   for(const z of store.day(date)){
    if(!z.codes.some(c=>c.id===id))continue;
    const windows=new Map(z.windows.map(w=>[w.id,w]));
    for(const e of z.events)if(e.p===id&&!e.cancel&&e.kind==="observation"){
     const w=windows.get(e.w);
     if(w)rows.push({at:e.at,label:obsName(w.scene)+(w.activity?" · "+w.activity:"")});
    }
   }
  }catch{return null}
  if(rows.length>=5)break;
 }
 return rows.sort((a,b)=>b.at-a.at).slice(0,5)
};
async function start(){
 if(store.blocked)throw Error('Carnet inaccessible. Aucune réinitialisation effectuée.');
 window.legacy79=()=>copy(store.legacy);
 window.read79=(run,rev)=>{route.check();catalog.checkCurrent637();store.checkCurrent634();if(failed||dirty.size||store.run634!==run||store.revision632!==rev)throw Error('Carnet modifié ou en attente. Rouvre Mes données.');return store.all()};
 let state=store.state;
 if(!state.ix79&&state.rev&&!store.pending626.length){state.rev++;stamp79(state,null);store.save(state)}
 if(current(state)){window.ixSkipTour770=true;closeInterruptedWindow60(state);state.rev++;store.save(state)}
 await flush();
 launch628.local=Math.round(performance.now());
 window.ixData633=copy(payload({s:store.state,past:[],native:true,clockGuard:true,old:false,catalogBroken:catalog.broken,hasClass:files.has('@class')}));
 el('welcome7').hidden=true;el('app').hidden=false;
 creating=false;
 const js=document.createElement('script');js.src='./interface.js';
 js.onerror=()=>stop(Error('Interface indisponible.'));
 js.onload=()=>{
 if(!window.__l4Ready)return stop(Error(window.__l4StartupError||'Échec du démarrage.'));
 window.readyIntro7?.();launch628.total=Math.round(performance.now());launch628.interface=launch628.total-launch628.local;
 pump();setInterval(()=>{if(!document.hidden&&!pendingWrite)pump()},3500);
 document.addEventListener('visibilitychange',pump);window.addEventListener('pagehide',pump);
 };
 document.head.append(js)
}
function roster7(raw){
 const rows=raw.trim().split(/\r\n?|\n/).filter(x=>x.trim()).map(rosterImportCells);
 if(!rows.length)throw Error('Liste vide.');
 if(rows.length>49)throw Error('Cette liste dépasse 48 élèves. Vérifie que tu as choisi la bonne colonne.');
 const aliases=new Map(Object.entries({id:'id',identifiant:'id',identifiantstable:'id',code:'name',codeeleve:'name',niveau:'level',genre:'group',sexe:'group',fillegarcon:'group'}));
 let cols=rows[0].map(x=>aliases.get(rosterImportKey(x)));
 if(cols.includes('name')){if(!uniq(cols)||cols.includes(undefined))throw Error('Copie uniquement la colonne des codes. Pour ajouter les niveaux et les genres, consulte « Quel fichier choisir ? ».');rows.shift()}else cols=['name','level','group'];
 if(!rows.length||rows.length>48)throw Error('Prévois une ligne par élève, de 1 à 48 lignes.');
 const state=fresh(rows.length),used=new Set();
 rows.forEach((r,i)=>{
 if(r.length>cols.length)throw Error('Il y a trop de colonnes. Copie uniquement la liste des codes, un par ligne.');
 const val=k=>(r[cols.indexOf(k)]||'').toUpperCase();
 const g=val('group'),code=val('name'),level=val('level');
 const bad=why=>{throw Error('Élève '+(i+1)+' · '+why)};
 if(!/^[A-Z0-9]{1,4}$/.test(code))bad('Utilise un code de 1 à 4 lettres sans accent ou chiffres. Ne mets pas de prénom.');
 if(used.has(code))bad('Ce code apparaît deux fois. Chaque élève doit avoir un code différent.');
 used.add(code);
 if(!['','CE1','CE2'].includes(level))bad('Indique CE1 ou CE2 dans la colonne du niveau, ou laisse-la vide.');
 if(!['','F','G','FILLE','GARÇON','GARCON'].includes(g))bad('Indique F ou G dans la colonne du genre, ou laisse-la vide.');
 Object.assign(state.codes[i],{name:val('name'),level:val('level'),group:g==='FILLE'?'F':['GARÇON','GARCON'].includes(g)?'G':g})
 });
 if(!valid(state))throw Error('Vérifie les codes uniques, les niveaux et les genres.');
 return state
}
function preview(raw,restoreOnly=false){
 const pane=el('preview7');pane.hidden=true;
 try{
 raw=raw.replace(/^\uFEFF/,'').trim();
 let state,backup;
 if(raw.startsWith('{')){
 const d=JSON.parse(raw);
 if(d.format==='interactions-v7-1'&&validCodes(d.codes)&&validDesks(d.desks,d.codes.map(c=>c.id))){
 state=fresh(d.codes.length);state.codes=d.codes.map(({id,name,group,level})=>({id,name,group,level}));state.desks=d.desks;state.next=Math.max(...state.codes.map(x=>x.id))+1;
 }else{
 backup=parse4(raw);
 state=classSeed637(classSource637(raw),true,'all');
 state.codes.forEach((c,i)=>c.group=backup.state.codes[i].group)
 }
 }else if(!restoreOnly)state=roster7(raw);
 if(restoreOnly&&!backup)throw Error('Choisis la sauvegarde .json de ton carnet. Pour une liste de codes, utilise « Importer une sauvegarde ou une liste ».');
 if(!valid(state))throw Error('Plan incompatible.');
 const n=state.codes.length,plans=plansAvailable624(state).length;
 el('count7').textContent=n+(n===1?' élève':' élèves')+' · '+plans+(plans===1?' plan':' plans');
 el('codes7').textContent=orderCodes715(state).map(c=>c.name).join('  ·  ');
 el('all7').hidden=!backup||!!backup.state.archiveGaps621;
 el('all7').onclick=()=>create(state,backup);
 el('class7').onclick=()=>create(state);
 el('class7').textContent=backup?'Reprendre uniquement la classe':'Créer ma classe';
 el('onlyClass716').hidden=!backup;
 if(backup)el('class7').setAttribute('aria-describedby','onlyClass716');
 else el('class7').removeAttribute('aria-describedby');
 const history=el('history716');
 history.hidden=!backup;
 history.textContent=!backup?'':backup.state.archiveGaps621?
   'Copie partielle. Des archives manquent. Pour restaurer le journal, ouvre une sauvegarde complète.':
   'Classe, groupes et journal · '+(backup.sessions.length?
    backup.sessions.length+(backup.sessions.length===1?' séance archivée':' séances archivées')+(backup.state.live?' et la séance en cours.':'.'):
    backup.state.live?'séance en cours incluse.':'aucune séance archivée.');
 info('');pane.hidden=false
 }catch(e){info(e instanceof SyntaxError?'Sauvegarde illisible. Choisis le fichier original créé par Interactions.':e.message)}
}
let creating=false;
async function create(state,backup,kind){
 if(creating)return;
 creating=true;el('choices7').inert=true;
 try{
 if(kind){info('Préparation des cinq périodes…');store=await openTrial628(fm,base,kind,()=>idle(1),()=>true);route.set(kind);trial=true}
 else{
 store=catalog.store();store.restore(backup||{state,sessions:[],legacy:[]});fm.writeString('@class','1');fm.writeString(marker,build);trial=false
 }
 await start()
 }catch(e){info(e.message);stop(e)}
}
try{
 await take711();
 await openDB7();
 if(files.has('@class')&&files.get(marker)!==build){
  try{await protectBooks(build,true)}catch{return blockedUpgrade()}
 }
 document.addEventListener('visibilitychange',()=>document.hidden?queueMicrotask(park711):wake711());
 window.addEventListener('pagehide',()=>queueMicrotask(park711));
 window.addEventListener('pageshow',wake711);
 catalog=localCatalog(fm,base);route=route634(fm,base);
 trial=route.kind!=='classe';
 if(trial||files.has('@class')){
 store=trial?route.resume():catalog.store();if(!store)throw Error('Carnet non disponible.');
 await start()
 }else{
 info('');el('choices7').hidden=false;window.readyIntro7?.();
 el('demo7').onclick=()=>create(null,null,'annual48');
 const picker=el('import7'),area=el('paste7'),clip=el('clip7'),status=el('importStatus7');
 let seq=0;
 function reset(message){
   el('preview7').hidden=true;
   el('all7').onclick=el('class7').onclick=null;
   info('');status.textContent=message;
   return ++seq;
 }
 function review(text,restoreOnly=false){
   if(!text.trim()){reset('Colle une liste de codes ou choisis un fichier.');return}
   if(text.length>24000000){reset('Texte trop volumineux.');return}
   preview(text,restoreOnly);
   status.textContent=el('preview7').hidden?el('startup').textContent:'Aperçu prêt. Vérifie les codes avant de choisir.';
   info('');
   if(el('preview7').hidden)status.scrollIntoView({block:'nearest'});
   else step715('confirm');
 }
 const restorePicker=el('restorePicker716');
 restorePicker.oncancel=picker.oncancel=()=>{status.textContent='Aucun nouveau fichier reçu.'};
 restorePicker.onchange=picker.onchange=async event=>{
   const picker=event.currentTarget;
   const f=picker.files[0];if(!f)return;
   const n=reset('Fichier reçu. Lecture en cours…');
   try{
if(f.size>24000000)throw Error('Fichier trop volumineux.');
    if(/\.(xlsx?|ods|numbers|docx?|pdf)$/i.test(f.name)){
     status.textContent='Copie la colonne de codes depuis ton document et colle-la dans la zone de texte.';return
    }
    const text=await f.text();
    if(n===seq&&!creating){area.value='';size770.value='';review(text,picker===restorePicker)}
   }catch(e){if(n===seq)status.textContent=f.size>24000000?e.message:'Lecture impossible. Essaie de coller la liste de codes ou choisis la sauvegarde originale.'}
   finally{picker.value=''}
 };
 const size770=el('size770');
 // Les trois étapes gardent la saisie en mémoire, sans créer de classe avant confirmation.
 function step715(next){
  const confirm=next==='confirm';
  el('choices7').querySelector('.start12').hidden=next!=='home';
  el('setup715').hidden=next==='home';
  el('methods715').hidden=confirm;
  el('prepareClass12').textContent=confirm?(el('history716').hidden?'Vérifier ma classe':'Vérifier la sauvegarde'):'Préparer ma classe';
  el('back715').textContent=confirm?(size770.value||area.value?'‹ Modifier ma saisie':'‹ Revenir au choix du fichier'):'‹ Accueil';
  (next==='home'?el('prepare12'):el('prepareClass12')).focus({preventScroll:true});
  window.scrollTo(0,0);
 }
 el('restore716').onclick=()=>{
  if(creating)return;
  reset('Choisis la sauvegarde de ton carnet (.json).');
  step715('edit');el('restorePicker716').click();
 };
 el('prepare12').onclick=()=>{if(!creating)step715('edit')};
 el('back715').onclick=()=>{
  if(creating)return;
  const editing=el('preview7').hidden;
  reset('Aucune modification avant confirmation.');
  step715(editing?'home':'edit');
 };
 size770.oninput=()=>reset('Indique le nombre d’élèves puis touche Créer les codes.');
 el('generate770').onclick=()=>{
  const number=Number(size770.value);
  reset('');
  if(!Number.isInteger(number)||number<1||number>48){
   status.textContent='Choisis un nombre entier entre 1 et 48.';size770.focus();return
  }
  area.value='';size770.blur();
  review(Array.from({length:number},(_,i)=>'E'+String(i+1).padStart(2,'0')).join('\n'));
  if(!el('preview7').hidden){
   status.textContent=number===1?'Tu pourras modifier le code dans Classe.':'Tu pourras modifier les codes dans Classe.';
   el('class7').textContent='Créer ma classe';
  }
 };
 area.oninput=()=>{size770.value='';return reset(area.value.length?area.value.length.toLocaleString('fr-FR')+' caractères reçus. Touche Vérifier.':'Champ vide.');}
 el('check7').onclick=()=>{reset('');area.blur();review(area.value)};
 clip.hidden=!navigator.clipboard?.readText;
 clip.onclick=async()=>{
   const n=reset('En attente du collage…');
   try{
     const text=await navigator.clipboard.readText();
     if(n!==seq||creating)return;
     if(!text.trim()){status.textContent='Aucun texte reçu. Copie le contenu du fichier.';return}
     if(text.length>24000000){status.textContent='Texte trop volumineux.';return}
     area.value=text;size770.value='';review(text);
   }catch(e){if(n===seq)status.textContent='Collage direct indisponible. Touche le champ, puis choisis Coller.'}
 };
 }
}catch(e){info(e.message);stop(e,true)}
})();
