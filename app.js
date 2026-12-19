'use strict';
const trial=new URLSearchParams(location.search).has('essai');
if(trial)document.querySelector('header small').textContent='Essai séparé';
let todayShown=day();
const $=s=>document.querySelector(s), main=$('#main'), nav=$('nav'), tools=$('#tools');
const format='interactions-v7-1', maxSize=4000000;
const modes={direct:['play','Direct'],late:['clock','Différé'],book:['book','Carnet']},icons={parole:'speech',aide:'support',reussite:'star',rappel:'bell',note:'pencil'};
let db, rows=[], busy=false, mode='direct', scene='parole', draft={text:'',date:day(),p:1};
const code=p=>roster[p-1].name;
const dateLabel=d=>new Date(d+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'});
let roster=[],places=[],snapshot='';
const pack=items=>({format,codes:roster,desks:places,items});
function readClass(codes,desks,items=[]){
 if(!validCodes(codes)||!validDesks(desks,codes.map(c=>c.id)))throw Error('Codes ou plan invalides. Vérifie les doublons et les places.');
 const ids=codes.map(c=>c.id);
 return {format,codes:codes.map(({name,level,group},i)=>({id:i+1,name,level,group})),desks:desks.map(p=>p>0?ids.indexOf(p)+1:p),items}
}
function parse(raw){
 raw=raw.replace(/^\uFEFF/,'').trim();
 if(!raw)throw Error('Fichier vide.');
 if(raw.startsWith('{')){
  const d=JSON.parse(raw);
  if(d.format===format)return [validate(d),'Sauvegarde V7 complète'];
  if(d.format==='lucioles-v4-prive'&&d.schema===1)return [readClass(d.state.codes,d.state.desks),'V6 · Codes et plan actif uniquement. Les relevés, notes, groupes et autres plans restent dans la sauvegarde V6.'];
  if(d.format==='interactions-forge-pilote-1'){
   if(!trial)throw Error('Pour P2, ouvre l’essai séparé en bas de page.');
   if(!Array.isArray(d.items))throw Error('Fichier P2 incomplet.');
   const codes=Array.from({length:24},(_,i)=>({id:i+1,name:'X'+pad(i+1),level:'111111111111222222222222'[i]==='1'?'CE1':'CE2',group:'FFGGFFGGFFGGFFGGFFGGFFGG'[i]}));
   return [validate(readClass(codes,[1, 2, -1, 11, 12, 13, 14, 3, 4, -1, 15, 16, 17, 18, 5, 6, 7, 19, 20, 21, -1, 8, 9, 10, 22, 23, 0, -1, -1, -1, -1, -1, 24, -1, -1],d.items)),'P2 · Plan d’essai reconstitué et relevés du fichier.'];
  }
  throw Error('Format JSON non reconnu.')
 }
 const lines=raw.split(/\r\n?|\n/).filter(x=>x.trim()).map(rosterImportCells);
 const keys=new Map(Object.entries({id:'id',identifiant:'id',identifiantstable:'id',code:'name',codeeleve:'name',niveau:'level',genre:'group',sexe:'group',fillegarcon:'group'}));
 let cols=lines[0].map(c=>keys.get(rosterImportKey(c)));
 if(cols.includes('name')){
  if(!uniq(cols)||cols.includes(undefined))throw Error('En-têtes non reconnus.');
  lines.shift()
 }else cols=['name','level','group'];
 const codes=lines.map((r,i)=>{
  if(r.length>cols.length)throw Error('Colonne en trop.');
  const val=k=>(r[cols.indexOf(k)]||'').toUpperCase();
  const g=val('group'),level=val('level');
  return {id:cols.includes('id')?Number(val('id')):i+1,name:val('name'),level:['-','—'].includes(level)?'':level,group:['-','—'].includes(g)?'':g==='FILLE'?'F':['GARÇON','GARCON'].includes(g)?'G':g}
 });
 const desks=Array.from({length:Math.ceil(codes.length/7)*7},(_,i)=>codes[i]?.id||0);
 return [readClass(codes,desks),'Liste de classe · Placement dans l’ordre du fichier. Tu pourras déplacer les élèves.']
}
function welcome(){
 mode='welcome';nav.replaceChildren();
 tools.innerHTML='<div class="intro">'+ic('roster')+'<strong>Ton premier plan</strong><small>Les saisies restent sur cet appareil.</small></div>';
 main.innerHTML='<section class="panel start"><h1>'+ic('book')+' Nouveau carnet</h1><p>Importe ta classe pour commencer.</p><label class="choose">'+ic('file')+' Importer un fichier<input type="file" id="file"></label><p class="hint">Liste CSV, TSV ou TXT · Sauvegarde JSON V6, P2 ou V7</p><details><summary>Coller une liste de codes</summary><p>Un code par ligne ou code;niveau;genre. De 1 à 4 lettres ou chiffres par code, 48 élèves maximum.</p><textarea id="paste" aria-label="Liste des codes" maxlength="16000"></textarea><button id="review">Voir le plan</button></details><div id="preview"></div><a class="switch" href="'+(trial?'./':'./?essai')+'">'+(trial?'Retour au carnet principal':'Ouvrir un essai séparé')+'</a></section>';
 const zone=$('.start');
 zone.ondragover=e=>e.preventDefault();zone.ondrop=e=>{e.preventDefault();load(e.dataTransfer.files[0])};
 $('#file').onchange=e=>{load(e.target.files[0]);e.target.value=''};
 $('#review').onclick=()=>review($('#paste').value);
 let seq=0;
 async function load(f){
  if(!f||busy)return;
  const n=++seq;$('#preview').replaceChildren();
  try{if(f.size>maxSize)throw Error('Fichier supérieur à 4 Mo.');const raw=await f.text();if(n===seq)review(raw)}
  catch(e){warn(e.message)}
 }
 function review(raw){
  if(busy)return;seq++;$('#error').hidden=true;
  const pane=$('#preview');pane.replaceChildren();
  try{
   const [data,label]=parse(raw); validate(data);
   pane.innerHTML='<h2>Aperçu · '+data.codes.length+' élève(s)</h2><p>'+label+'</p><div class="mini">'+data.desks.map(p=>'<span>'+(p>0?data.codes[p-1].name:'')+'</span>').join('')+'</div><p>'+data.items.length+' saisie(s) à importer</p><div class="actions"><button id="back">Annuler</button><button id="confirm">Confirmer</button></div>';
   $('#back').onclick=()=>{if(!busy)welcome()};
   $('#confirm').onclick=async()=>{if(await commit(data,'Classe importée',true))navigate('direct')};
   pane.scrollIntoView({block:'nearest'})
  }catch(e){warn(e instanceof SyntaxError||e instanceof TypeError?'Sauvegarde illisible.':e.message)}
 }
}

function validate(data){
 const fail=()=>{throw Error('Sauvegarde V7 invalide.')};
 if(data?.format!==format||Object.keys(data).length!==4||!validCodes(data.codes)||data.codes.some((c,i)=>c.id!==i+1||Object.keys(c).length!==4)||!validDesks(data.desks,data.codes.map(c=>c.id))||!Array.isArray(data.items)||data.items.length>10000||new Blob([JSON.stringify(data)]).size>maxSize)fail();
 const seen=new Set();
 for(const x of data.items){
  if(!x||!safeId(x.id)||seen.has(x.id)||!count(x.p,1,data.codes.length)||!isDay(x.date)||!/^20/.test(x.date)||day(new Date(x.date+'T12:00:00'))!==x.date)fail();
  seen.add(x.id);
  if(x.kind==='note'){
   if(typeof x.text!=='string'||!x.text.trim()||x.text.length>4000||Object.keys(x).sort().join()!=='date,id,kind,p,text')fail()
  }else if(!K.includes(x.kind)||!time(x.at)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(x.hour)||Object.keys(x).sort().join()!=='at,date,hour,id,kind,p')fail()
 }
 return data
}
function openDB(){
 return new Promise((ok,no)=>{
  const req=indexedDB.open(format+':'+new URL('.',location.href).pathname+(trial?'#essai':''),1);
  req.onupgradeneeded=()=>req.result.createObjectStore('carnet');
  req.onsuccess=()=>ok(req.result);req.onerror=req.onblocked=()=>no(Error('Stockage indisponible'))
 })
}
// Lire, contrôler la version et écrire dans la même transaction. Aucun affichage anticipé.
function transaction(next,restore=false){
 return new Promise((ok,no)=>{
  const t=db.transaction('carnet',next?'readwrite':'readonly');
  const st=t.objectStore('carnet'),q=st.get('essai');
  let result,reason;
  t.oncomplete=()=>ok(result);
  t.onabort=()=>no(reason||Error('Écriture locale interrompue.'));
  q.onsuccess=()=>{
   try{
    result=q.result===undefined?null:validate(q.result);
    if(!next)return;
    if(restore&&result)throw Error('Un carnet existe déjà.');
    if((result?JSON.stringify(result):'')!==snapshot)throw Error('Carnet modifié dans un autre onglet. Recharge la page.');
    result=validate(next);st.put(result,'essai');
   }catch(e){reason=e;t.abort()}
  }
 })
}
async function commit(items,message,restore=false){
 if(busy)return false;
 busy=true;statusText('Écriture en cours…');
 try{
  applyData(await transaction(Array.isArray(items)?pack(items):items,restore));
  $('#error').hidden=true;statusText(message);return true
 }catch(e){warn('Non enregistré. '+e.message);statusText('Échec de l’écriture');return false}
 finally{busy=false}
}
document.addEventListener("click",e=>{if(e.target.closest(".switch")&&(busy||(draft.text&&!confirm("Quitter sans enregistrer la note en cours ?"))))e.preventDefault()});
let hide;function warn(msg){clearTimeout(hide);hide=setTimeout(()=>$('#error').hidden=true,5500);$('#error').textContent=msg;$('#error').hidden=false}
function statusText(t){$('#status').textContent=t}
function applyData(data){
 snapshot=JSON.stringify(data);roster=data.codes;places=data.desks;rows=data.items
}
function observation(p){
 const at=Date.now();return {id:id4(),kind:scene,p,date:day(at),at,hour:timeTxt(at)}
}
function counts(){
 const today=day();
 return K.map(k=>{const counts=new Map();let total=0;
 for(const x of rows)if(x.kind===k&&x.date===today){counts.set(x.p,(counts.get(x.p)||0)+1);total++}
 return {counts,total}})
}
let moving=false,chosen=-1;
const button=(k,label,attr='')=>'<button type="button" '+attr+'>'+navMark(k,label)+'</button>';
function navigate(m){
 if(busy)return;
 if(!draft.text&&m==='late')draft.date=day();
 moving=false;chosen=-1;mode=m;viewport();nav.innerHTML=Object.entries(modes).map(([k,[i,label]])=>button(i,label,'data-tab="'+k+'" '+(mode===k?'aria-current="page"':''))).join('');
 tools.replaceChildren();main.replaceChildren();main.scrollTop=0;
 if(m==='direct')direct();else if(m==='late')editor();else book()
}
function direct(){
 todayShown=day();
 const tally=counts();
 tools.innerHTML='<div class="types">'+K.map((k,i)=>button(icons[k],LABEL[k]+' <b>'+tally[i].total+'</b>','data-type="'+k+'" aria-pressed="'+(k===scene)+'"')).join('')+'</div><p>Touche un élève pour noter '+({parole:'une prise de parole',aide:'une aide',rappel:'un rappel',reussite:'une réussite'})[scene]+'.</p>';
 if(moving)tools.innerHTML='<p>'+(chosen<0?'Choisis un élève à déplacer.':'Choisis sa nouvelle place.')+'</p>'+button('check','Terminer','id="done"');
 const numbers=tally[K.indexOf(scene)].counts;
 main.innerHTML='<section class="plan"><div class="between"><strong>'+ic('school')+' Classe</strong><small>'+roster.length+' élèves</small><button id="move">'+(moving?'Terminer':'Placer')+'</button></div><div class="board">'+places.map((p,i)=>{
 if(moving)return '<button class="seat" data-pos="'+i+'" aria-pressed="'+(i===chosen)+'">'+(p>0?code(p):'＋')+'</button>';
 if(p<1)return '<span></span>';
 const c=roster[p-1],n=numbers.get(p)||0;
 return '<button class="seat '+seatLook(c,{level:'couleur',group:'forme'})+'" data-p="'+p+'" aria-label="'+c.name+' · '+c.level+' · '+LABEL[scene]+' '+n+'"><span>'+c.name+'</span>'+(n?'<b>'+n+'</b>':'')+'</button>'
 }).join('')+'</div><div class="legend"><span>CE1</span><span>CE2</span><small>Aujourd’hui</small></div></section>';
 $('.board').style.gridTemplateRows='repeat('+places.length/7+',minmax(39px,1fr))';
 $('#move').onclick=()=>{if(!busy){moving=!moving;chosen=-1;direct()}};
 if(moving){
 $('#done').onclick=()=>$('#move').click();
 $('.board').onclick=async e=>{
 const el=e.target.closest('[data-pos]');if(!el||busy)return;
 const i=+el.dataset.pos;
 if(chosen<0){if(places[i]>0)chosen=i;direct();return}
 const desks=places.slice();[desks[i],desks[chosen]]=[desks[chosen],desks[i]];
 if(await commit({...pack(rows),desks},'Plan enregistré')){chosen=-1;direct()}
 }
 }
}
function editor(){
 main.innerHTML='<section class="panel editor"><h1>'+ic('pencil')+' Note en différé</h1><div class="fields"><label>Élève<select id="pupil">'+roster.map(c=>'<option value="'+c.id+'">'+c.name+' · '+c.level+'</option>').join('')+'</select></label><label>Jour observé<input id="date" type="date" min="2000-01-01" max="'+day()+'"></label></div><textarea id="text" aria-label="Note" autocomplete="off" spellcheck="false" maxlength="4000" placeholder="Écris ta note…"></textarea><div class="between"><small>Sans horaire</small>'+button('chevronDown','Réduire','id="fold"')+''+button('check','Enregistrer','id="save"')+'</div></section>';
 $('#pupil').value=draft.p;$('#date').value=draft.date;$('#text').value=draft.text;
 const sync=()=>{draft={p:+$('#pupil').value,date:$('#date').value,text:$('#text').value};$('#save').disabled=!draft.text.trim()||!$('#date').value||!$('#date').validity.valid};
 main.oninput=()=>{if(mode==='late')sync()};sync();
 $('#fold').onclick=()=>$('#text').blur();
 $('#save').onclick=async()=>{
  sync();if(busy||$('#save').disabled)return;
  const x={...draft,kind:'note',id:id4()};
  $('#text').readOnly=true;
  if(await commit([...rows,x],'Note enregistrée · '+code(x.p))){draft={text:'',date:day(),p:x.p};navigate('book')}
  else {$('#text').readOnly=false;$('#text').blur()}
 }
}
function book(){
 const tally=K.map(k=>rows.filter(r=>r.kind===k).length),notes=rows.filter(x=>x.kind==='note').length;
 tools.innerHTML='<div class="summary">'+[...K,'note'].map((k,i)=>'<div>'+ic(icons[k])+(LABEL[k]||'Notes')+'<b>'+(tally[i]??notes)+'</b></div>').join('')+'</div>';
 main.innerHTML='<section class="panel"><div class="between"><h1>Mon carnet</h1><small>Toutes les dates</small></div><div class="actions">'+button('download','Exporter','id="export" ')+'</div><a class="switch" href="'+(trial?'./':'./?essai')+'">'+(trial?'Retour au carnet principal':'Ouvrir un essai séparé')+'</a><div id="list"></div></section>';
 let shown=0;
 function more(){
  $('#more')?.remove();
  const part=rows.slice(Math.max(0,rows.length-shown-50),rows.length-shown).reverse();shown+=part.length;
  $('#list').insertAdjacentHTML('beforeend',part.map(x=>'<article>'+ic(icons[x.kind])+'<div><strong>'+code(x.p)+' · '+(LABEL[x.kind]||'Note en différé')+'</strong><small>'+dateLabel(x.date)+(x.hour?' · '+x.hour:'')+'</small>'+(x.text?'<p>'+esc(x.text)+'</p>':'')+'</div></article>').join('')+(!rows.length?'<p>Aucune saisie.</p>':''));
  if(shown<rows.length){$('#list').insertAdjacentHTML('beforeend',button('chevronDown','Afficher la suite','id="more"'));$('#more').onclick=more}
 }
 more();
 $('#export').onclick=()=>{
  const link=document.createElement('a');link.download='Interactions-V7-'+day()+'.json';
  link.href=URL.createObjectURL(new Blob([JSON.stringify(pack(rows))],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)
 };
}
nav.onclick=e=>{const el=e.target.closest('[data-tab]');if(el&&mode!==el.dataset.tab)navigate(el.dataset.tab)};
tools.onclick=e=>{const el=e.target.closest('[data-type]');if(el&&!busy){scene=el.dataset.type;direct()}};
main.onclick=async e=>{
 const el=e.target.closest('[data-p]');if(!el||busy)return;
 let x;const p=+el.dataset.p;
 try{x=observation(p)}catch{warn('Non enregistré. Observation impossible.');return}
 if(await commit([...rows,x],code(p)+' · '+LABEL[x.kind]+' · Enregistré')){
  draft.p=draft.text?draft.p:p;direct();const target=$('[data-p="'+p+'"]');if(e.detail===0)target.focus();
  target.classList.add('flash')
 }
};
async function prepare(){
 const node=$('#install');
 setTimeout(()=>{if(!node.classList.contains('ready'))node.textContent='Hors ligne non confirmé · recharge en HTTPS'},12000);
 try{
  await navigator.serviceWorker.register('./sw.js',{scope:'./'});
  await navigator.serviceWorker.ready;
  if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}));
  const channel=new MessageChannel();
  channel.port1.onmessage=e=>{node.textContent=e.data?'✓ Prêt hors ligne':'Cache incomplet · recharge en ligne';node.classList.toggle('ready',e.data)};
  navigator.serviceWorker.controller.postMessage('check',[channel.port2])
 }catch{node.textContent='Hors ligne non confirmé · recharge en HTTPS'}
}
function viewport(){
 const v=window.visualViewport;
 document.documentElement.style.setProperty('--top',(v?.offsetTop||0)+'px');
 document.documentElement.style.setProperty('--height',(v?.height||innerHeight)+'px');
 document.body.classList.toggle('typing',!!v&&v.height<innerHeight-90&&mode==='late')
}
visualViewport?.addEventListener('resize',viewport);visualViewport?.addEventListener('scroll',viewport);viewport();
$('#logo').innerHTML=logo48();
prepare();
setInterval(()=>{if(!busy&&db&&roster.length&&todayShown!==day()&&mode==='direct'&&main.childElementCount)direct()},15000);
(async()=>{
 let stage='ouverture';try{db=await openDB();stage='lecture';const saved=await transaction();if(!saved){statusText('Carnet vide');welcome();return}applyData(saved);stage='affichage';statusText('Carnet local · '+rows.length+' saisie'+(rows.length===1?'':'s'));navigate('direct')}
 catch(err){nav.replaceChildren();tools.replaceChildren();main.replaceChildren();warn('Saisie bloquée · '+stage+' · '+err.name+' · '+err.message.slice(0,100));statusText('Carnet indisponible')}
})();
