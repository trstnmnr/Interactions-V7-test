// Interactions 7.16.1

window.__l4Ready=false;window.__l4StartupError="";
window.addEventListener("error",function(e){
 if(!window.__l4Ready){
   window.__l4StartupError=(e.message||"Erreur JavaScript")+" (ligne "+(e.lineno||"?")+")";
   var n=document.getElementById("startup");if(n)n.textContent="L’interface n’a pas démarré : "+window.__l4StartupError;
 }
});

;

"use strict";
const subjects54=["Français","Mathématiques","EPS","Musique","Arts plastiques","Questionner le monde","EMC","Langues","Autre"];
const validSubject54=v=>v===undefined||v===""||subjects54.includes(v);
const subjectTitles55={
 "Français":["Fluence","Dictée","Lectorino","Lectorinette","Lecture","Grammaire","Orthographe","Conjugaison","Production d’écrits"],
 "Mathématiques":["Calcul mental","Géométrie","Numération","Résolution de problèmes","Mesures"],
 "EPS":["EPS","Course","Jeux collectifs"],
 "Musique":["Musique","Chant","Écoute musicale"],
 "Arts plastiques":["Arts plastiques","Dessin","Peinture"],
 "Questionner le monde":["Questionner le monde","Sciences"],
 "EMC":["EMC","Conseil de classe"],
 "Langues":["Anglais","Allemand","Espagnol"]
};
function knownSubject55(name){
 const key=activityKey(name).replace(/^seance (?:de |d[’'] ?)?/,"").replace(/ (?:ce1|ce2)$/,"");
 if(key==="maths"||key==="math")return "Mathématiques";
 if(key==="art plastique")return "Arts plastiques";
 return Object.keys(subjectTitles55).find(k=>[k,...subjectTitles55[k]].some(n=>activityKey(n)===key))||"";
}
const validMoment55=v=>v===undefined||["","Déplacement","Récréation"].includes(v);
const validClass55=v=>v===undefined||(!!v&&validActivity(v.activity)&&validSubject54(v.discipline)&&count(v.phase,0,PH.length-1)&&["plan","grille"].includes(v.mode));
function switchPlace55(s,place,t=Date.now()){
 if(!L.includes(place)||place===s.place)return;
 if(s.place==="classe")s.classContext={activity:s.activity||"",discipline:s.discipline||"",phase:s.phase,mode:s.mode};
 const defaults=place==="classe"?(s.classContext||{activity:"",discipline:"",phase:0,mode:"plan"}):
  {activity:"",discipline:"",phase:place==="couloir"?4:0,mode:"grille"};
 const moment=place==="couloir"?"Déplacement":place==="cour"?"Récréation":"";
 change(s,{...defaults,place,moment},t);
}
function pickSubject55(s,discipline,t=Date.now()){
 if(!subjects54.includes(discipline)&&discipline!=="")return;
 // A new discipline must not retain an old title belonging to a different discipline.
 const patch={discipline,activity:"",moment:discipline?"":s.moment||""};
 if(Object.keys(patch).some(k=>(s[k]||"")!==patch[k]))change(s,patch,t);
}

function weekDates54(last){
 if(!isDay(last))throw Error("Jour invalide.");
 const d=new Date(last+"T12:00:00Z");
 if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==last)throw Error("Jour invalide.");
 return Array.from({length:7},(_,i)=>new Date(d.getTime()-86400000*i).toISOString().slice(0,10));
}
const K=["parole","aide","rappel"], L=["classe","couloir","cour","autre"], PH=["Sans phase","Mise en commun","Travail autonome","Binômes","Transition"], LABEL={parole:"Parole",aide:"Aide",rappel:"Rappel"};
const copy=x=>JSON.parse(JSON.stringify(x));
const id4=()=>Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,12);
const uniq=a=>new Set(a).size===a.length, safeId=x=>typeof x==="string"&&/^[a-z0-9-]{4,70}$/.test(x);
const count=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const time=n=>count(n,0,8640000000000000);
const pad=n=>String(n).padStart(2,"0");
const day=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());};
const isDay=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d);
const obsName=k=>LABEL[k]||k;
const init=()=>({version:4,rev:0,run:id4(),v3:false,codes:Array.from({length:23},(_,i)=>({id:i+1,name:"L"+pad(i+1),level:"",group:""})),next:24,desks:[1,2,-1,11,12,13,14,3,4,-1,15,16,17,18,5,6,7,19,20,21,-1,8,9,10,22,23,0,-1,-1,-1,-1,-1,0,-1,-1],absent:[],scene:"parole",place:"classe",phase:0,cohort:"tous",locked:false,mode:"plan",live:null});
const displayAisle61=s=>s.boardBelow?7-(s.aisleAfter61??3):(s.aisleAfter61??3);
function setVisibleAisle61(s,n){
 if(!count(n,1,6))throw Error("Choisis un espace entre deux colonnes.");
 s.aisleAfter61=s.boardBelow?7-n:n;
}
const activeCodes=s=>s.codes.map(c=>c.id);
const validActivity=v=>typeof v==="string"&&v===v.trim()&&v.length<=42&&!/[\u0000-\u001f\u007f]/.test(v);
function teachingTime(t=Date.now()){
 const d=new Date(t),m=d.getHours()*60+d.getMinutes();return m>=480&&m<1020;
}
function teachingEnd(t){const d=new Date(t);return d.setHours(17,0,0,0);}
function schoolWindowExpired(s,t=Date.now()){const w=current(s);return !!w&&(!teachingTime(w.start)||t>=teachingEnd(w.start));}
function closeInterruptedWindow60(s){
 const w=current(s);if(!w)return false;
 w.end=s.live.events.reduce((end,e)=>e.w===w.id?Math.max(end,e.at):end,w.start);
 w.partial=true;w.interrupted60=true;return true;
}
function closeSchoolWindow(s,t=Date.now()){
 const w=current(s);if(!w)return false;
 const limit=teachingEnd(w.start);
 if(t<limit&&teachingTime(w.start))return false;
 const last=s.live.events.filter(e=>e.w===w.id).at(-1)?.at||w.start;
 w.end=Math.max(w.start,last,Math.min(t,limit));w.partial=true;return true;
}
function setActivity(s,value,t=Date.now(),protect=false){
 const name=String(value).trim();if(!validActivity(name))throw Error("Intitulé : 42 caractères maximum.");
 const recent=(s.activityRecent||[]).filter(n=>n.toLocaleLowerCase("fr")!==name.toLocaleLowerCase("fr"));
 if(name)recent.unshift(name);
 s.activityRecent=recent.slice(0,8);
 if((s.activity||"")===name)return;
 if(protect&&current(s)&&!teachingTime(t))closeSchoolWindow(s,t);
 change(s,{activity:name},t);
}
const displayDefault=()=>({level:"texte",group:"forme",legend:true});
const displayModes=["masque","texte","couleur","forme"];
const viewOrders=["places","codes","groupes"];
const bilanDefault610=["synthese","graph","tableau","profil","compare60","replay","deferred","journal"];
const validBilanOrder610=d=>Array.isArray(d)&&d.length===bilanDefault610.length&&d.every(x=>bilanDefault610.includes(x))&&new Set(d).size===bilanDefault610.length;
const validDisplay=d=>!!d&&(d.text630===undefined||[100,115,130].includes(d.text630))&&displayModes.includes(d.level)&&displayModes.includes(d.group)&&typeof d.legend==="boolean"&&(d.theme===undefined||["auto","clair","sombre"].includes(d.theme))&&(d.seatLevel===undefined||typeof d.seatLevel==="boolean")&&(d.seatShape===undefined||typeof d.seatShape==="boolean")&&(d.order===undefined||viewOrders.includes(d.order))&&(d.subject===undefined||d.subject===""||validLabel(d.subject))&&(d.bilanOrder610===undefined||validBilanOrder610(d.bilanOrder610));
const groupList=s=>Array.isArray(s.groups)?s.groups:[];
const validLabel=n=>typeof n==="string"&&n===n.trim()&&n.length>=1&&n.length<=30&&!/[\u0000-\u001f\u007f]/.test(n);
function extras48(g){
 return {...(g?.criterion48?{criterion48:g.criterion48}:{}),...(g?.due48?{due48:g.due48}:{}),...(g?.brief48?{brief48:true}:{})}
}
const goalText48=a=>typeof a==="string"&&a===a.trim()&&a.length>0&&a.length<=85&&!/[\x00-\x1f\x7f]/.test(a);
const validGroups=(a,ids)=>Array.isArray(a)&&a.length<=16&&a.every(g=>g&&safeId(g.id)&&(g.brief48===undefined||g.brief48===true)&&(g.due48===undefined||typeof g.due48==="string"&&agendaDate63(g.due48))&&(g.criterion48===undefined||goalText48(g.criterion48))&&validLabel(g.name)&&(g.subject===undefined||validLabel(g.subject))&&Array.isArray(g.members)&&g.members.length>0&&g.members.length<=48&&uniq(g.members)&&g.members.every(p=>ids.includes(p)))&&uniq(a.map(g=>g.id))&&uniq(a.map(g=>g.name.toLocaleLowerCase("fr")));
const selectedCodes=s=>{
 if(s.cohort==="tous")return activeCodes(s);
 if(s.cohort==="CE1"||s.cohort==="CE2")return s.codes.filter(c=>c.level===s.cohort).map(c=>c.id);
 return groupList(s).find(g=>g.id===s.cohort)?.members||[];
};
const cohortTitle=s=>s.cohort==="tous"?"Toute la classe":groupList(s).find(g=>g.id===s.cohort)?.name||s.cohort;
function fresh(n){
 if(!count(n,1,48))throw Error("Choisis un effectif entre 1 et 48.");
 const s=init();s.codes=Array.from({length:n},(_,i)=>({id:i+1,name:"L"+pad(i+1),level:"",group:""}));s.next=n+1;
 if(n!==23){
  s.desks=Array(Math.max(5,Math.ceil(n/6))*7).fill(-1);
  let p=1;for(let i=0;i<s.desks.length&&p<=n;i++)if(i%7!==3)s.desks[i]=p++;
 }
 return s;
}
function updateProfiles(s,draft,meta,t=Date.now()){
 const edits=Object.keys(meta).length>0;
 const resume=edits&&current(s)?split(s,t):false;
 applyCodePlan(s,draft);
 for(const c of s.codes)if(meta[c.id])Object.assign(c,meta[c.id]);
 if((s.cohort==="CE1"||s.cohort==="CE2")&&!selectedCodes(s).length)s.cohort="tous";
 if(resume)openWindow(s,t);
}
function reviseGroup(s,id,name,members,t=Date.now(),subject,fields){
 name=String(name).trim(); const groups=groupList(s),old=groups.find(g=>g.id===id);
 if(!validLabel(name)||groups.some(g=>g.id!==id&&g.name.toLocaleLowerCase("fr")===name.toLocaleLowerCase("fr")))throw Error("Choisis un nom de groupe unique (1 à 30 caractères).");
 if(name!==old?.name&&["tous","toute la classe","classe entiere","ce1","ce2"].includes(activityKey(name)))throw Error("Ce nom de groupe est réservé à la classe ou aux niveaux. Choisis un autre nom.");
 if(name!==old?.name&&groups.some(g=>g.id!==id&&activityKey(g.name)===activityKey(name)))throw Error("Deux noms de groupe se lisent de la même façon dans l’emploi du temps. Choisis un nom distinct.");
 if(!old&&groups.length===16)throw Error("Seize groupes personnalisés au maximum.");
 subject=String(subject??old?.subject??"").trim();
 if(subject&&!validLabel(subject))throw Error("La matière doit tenir en 30 caractères.");
 const g={...extras48(fields??old),id:old?old.id:id4(),name,members:activeCodes(s).filter(id=>members.includes(id)),...(subject?{subject}:{})};
 if(!g.members.length)throw Error("Sélectionne au moins un élève.");
 const next=old?groups.map(x=>x.id===id?g:x):[...groups,g];
 if(s.cohort===g.id)change(s,{groups:next},t);else s.groups=next;
}
function removeGroup(s,id,t=Date.now()){
 const groups=groupList(s).filter(g=>g.id!==id);
 if(s.cohort===id)change(s,{groups,cohort:"tous"},t);else s.groups=groups;
}
function validCodes(a){
 return Array.isArray(a)&&a.length>=1&&a.length<=48&&a.every(c=>c&&count(c.id,1,1e8)&&typeof c.name==="string"&&/^[A-Z0-9]{1,4}$/.test(c.name)&&["","CE1","CE2"].includes(c.level)&&["","F","G"].includes(c.group))&&uniq(a.map(c=>c.id))&&uniq(a.map(c=>c.name));
}
const rosterGroup616=g=>g?{...extras48(g),id:g.id,name:g.name,members:[...g.members],...(g.subject?{subject:g.subject}:{})}:null;
const rosterRow616=c=>c?{id:c.id,name:c.name,level:c.level,group:c.group}:null;
function validRosterUndo616(u){
 if(!u||!["profiles","groups"].includes(u.kind)||!Array.isArray(u.rows)||!count(u.rows.length,1,u.kind==="profiles"?48:16))return false;
 const profiles=u.kind==="profiles";
 return u.rows.every(r=>r&&(profiles?count(r.id,1,1e8):safeId(r.id))&&(r.before||r.after)&&[r.before,r.after].every(x=>x===null?!profiles:x&&x.id===r.id&&(profiles?validCodes([x]):Array.isArray(x.members)&&x.members.every(id=>count(id,1,1e8))&&validGroups([x],x.members)))&&(!profiles?count(r.position,0,15):true))&&uniq(u.rows.map(r=>r.id));
}
function rosterChange616(s,kind,fn){
 const profiles=kind==="profiles", get=profiles?o=>o.codes.map(rosterRow616):o=>groupList(o).map(rosterGroup616);
 const before=get(s);fn(s);const after=get(s),ids=new Set([...before,...after].map(x=>x.id)),rows=[];
 for(const id of ids){
  const first=before.find(x=>x.id===id)||null,last=after.find(x=>x.id===id)||null;
  if(JSON.stringify(first)!==JSON.stringify(last))rows.push({id,before:first,after:last,...(profiles?{}:{position:Math.max(0,before.findIndex(x=>x.id===id))})});
 }
 if(rows.length)s.rosterUndo616={kind,rows};
}
function undoRoster616(s,t=Date.now()){
 const u=s.rosterUndo616;
 if(!validRosterUndo616(u))throw Error("Aucune modification enregistrée à annuler.");
 const conflict=()=>{throw Error("Impossible d’annuler sans conflit avec des changements plus récents. Rien n’a été modifié.");};
 const saved=new Map(u.rows.map(r=>[r.id,r]));
 if(u.kind==="profiles"){
  for(const r of u.rows)if(JSON.stringify(rosterRow616(s.codes.find(c=>c.id===r.id)))!==JSON.stringify(rosterRow616(r.after)))conflict();
  const next=s.codes.map(c=>saved.has(c.id)?{...c,...rosterRow616(saved.get(c.id).before)}:c);
  if(!validCodes(next))conflict();
  const meta=u.rows.some(r=>r.before.level!==r.after.level||r.before.group!==r.after.group);
  const resume=meta&&split(s,t);
  s.codes=next;
  if((s.cohort==="CE1"||s.cohort==="CE2")&&!selectedCodes(s).length)s.cohort="tous";
  if(resume)openWindow(s,t);
 }else{
  const groups=groupList(s);
  for(const r of u.rows)if(JSON.stringify(rosterGroup616(groups.find(g=>g.id===r.id)))!==JSON.stringify(rosterGroup616(r.after)))conflict();
  const next=groups.map(g=>saved.has(g.id)?rosterGroup616(saved.get(g.id).before):g).filter(Boolean);
  for(const r of u.rows.filter(r=>!r.after).sort((a,b)=>a.position-b.position))next.splice(r.position,0,rosterGroup616(r.before));
  if(!validGroups(next,activeCodes(s)))conflict();
  if(saved.has(s.cohort))change(s,{groups:next,cohort:next.some(g=>g.id===s.cohort)?s.cohort:"tous"},t);
  else s.groups=next;
 }
 delete s.rosterUndo616;
}
function validDesks(a,c){
 return Array.isArray(a)&&a.length>=7&&a.length<=84&&a.length%7===0&&a.every(v=>v===-1||v===0||c.includes(v))&&a.filter(x=>x>0).length===c.length&&uniq(a.filter(x=>x>0));
}
function validRecall(entry,session,ids){
 return entry&&safeId(entry.id)&&K.includes(entry.scene)&&validActivity(entry.activity)&&time(entry.from)&&time(entry.to)&&time(entry.at)&&
  day(entry.from)===session.day&&day(entry.to)===session.day&&
  (session.retro65===true?day(entry.at)>session.day:day(entry.at)===session.day&&(!session.end||entry.at<=session.end))&&
  entry.from<entry.to&&entry.to<=entry.at&&
  Array.isArray(entry.values)&&entry.values.length>0&&entry.values.length<=48&&entry.values.every(v=>Array.isArray(v)&&v.length===2&&ids.includes(v[0])&&count(v[1],0,99))&&uniq(entry.values.map(v=>v[0]));
}
function saveRecall(s,{scene,activity,from,to,values},at=Date.now(),protect=true){
 activity=String(activity).trim();
 if(protect&&(!teachingTime(from)||to>teachingEnd(from)))throw Error("Le créneau observé doit être compris entre 8 h et 17 h. Tu peux le renseigner plus tard.");
 if(s.live&&s.live.day!==day(at))throw Error("Archive la séance du jour précédent avant de saisir en différé.");
 if(!s.live)s.live={id:id4(),day:day(at),start:at,end:null,codes:copy(s.codes),windows:[],events:[]};
 const x=s.live,item={id:id4(),scene,activity,from,to,at,values};
 if(!validRecall(item,x,x.codes.map(c=>c.id)))throw Error("Renseigne un créneau terminé aujourd’hui et des nombres de 0 à 99.");
 const list=x.deferred||[];
 if(list.some(v=>v.scene===scene&&v.from===from&&v.to===to&&v.values.some(([p])=>values.some(([q])=>p===q))))throw Error("Un relevé différé existe déjà pour ce type, ce créneau et un élève sélectionné.");
 if(list.length>=100)throw Error("Limite de saisies différées pour cette séance.");
 x.deferred=[...list,item];
}
function validSession(s){
 if(!s||!safeId(s.id)||!isDay(s.day)||!time(s.start)||!(s.end===null||time(s.end)&&s.end>=s.start)||!validCodes(s.codes)||!Array.isArray(s.windows)||s.windows.length>350||!Array.isArray(s.events)||s.events.length>12000)return false;
 if(!validExtra79(s))return false;
 if(s.retro65!==undefined&&(s.retro65!==true||s.end===null||s.windows.length||s.events.length||!Array.isArray(s.deferred)||!s.deferred.length||
    day(s.start)!==s.day||day(s.end)!==s.day||!s.deferred.every(e=>e&&e.from>=s.start&&e.to<=s.end)))return false;
 const a=s.codes.map(c=>c.id), w=new Map();
 if(s.deferred!==undefined&&(!Array.isArray(s.deferred)||s.deferred.length>100||!s.deferred.every(v=>validRecall(v,s,a))||!uniq(s.deferred.map(v=>v.id))))return false;
 if(s.recallVoids626!==undefined&&!validRecallVoids626(s,a))return false;
 for(const x of s.windows){
  if(!x||!safeId(x.id)||w.has(x.id)||!time(x.start)||x.start<s.start||!(x.end===null||time(x.end)&&x.end>=x.start&&(!s.end||x.end<=s.end))||!K.includes(x.scene)||!validSubject54(x.discipline)||!validMoment55(x.moment)||!L.includes(x.place)||!count(x.phase,0,PH.length-1)||!Array.isArray(x.present)||!uniq(x.present)||!x.present.every(i=>a.includes(i))||typeof x.partial!=="boolean"||(x.activity!==undefined&&!validActivity(x.activity))||(x.groupName!==undefined&&!validLabel(x.groupName))||(x.plan624!==undefined&&!planRef624(x.plan624))||(x.cohortId!==undefined&&!["CE1","CE2","tous"].includes(x.cohortId)&&!safeId(x.cohortId))||
    (x.meta!==undefined&&(!Array.isArray(x.meta)||x.meta.length>48||!x.meta.every(p=>Array.isArray(p)&&p.length===3&&x.present.includes(p[0])&&["","CE1","CE2"].includes(p[1])&&["","F","G"].includes(p[2]))||!uniq(x.meta.map(p=>p[0])))))return false;
  if(x.planned48!==undefined&&(!Array.isArray(x.planned48)||x.planned48.length>48||!uniq(x.planned48)||!x.planned48.every(i=>a.includes(i))||!x.present.every(i=>x.planned48.includes(i))))return false;
  if(x.criterion48!==undefined&&!goalText48(x.criterion48))return false;
  w.set(x.id,x);
 }
 if(s.windows.some((x,i)=>i>0&&(s.windows[i-1].end===null||s.windows[i-1].end>x.start))||(s.end!==null&&s.windows.some(x=>x.end===null)))return false;
 const ids=new Set();
 for(const e of s.events){
  const x=e&&w.get(e.w);
  if(!x||!safeId(e.id)||ids.has(e.id)||!time(e.at)||e.at<x.start||(x.end!==null&&e.at>x.end)||!(e.p===null||x.present.includes(e.p))||!(e.d===null||count(e.d,0,83))||typeof e.cancel!=="boolean"||typeof e.flag!=="boolean"||(e.note!==undefined&&(typeof e.note!=="string"||e.note.length>220))||(e.undoOrder!==undefined&&(!e.cancel||e.kind!=="observation"||!count(e.undoOrder,1,1e9)))||!(e.kind==="observation"||e.kind==="note"))return false;
  ids.add(e.id);
 }
 return true;
}
// Les notes libres appartiennent uniquement au carnet courant. Ne pas les agréger aux observations.

function check635(x){
 const r=x.late635;if(r===undefined)return true;
 return !!r&&[r.from,r.to,r.activity].every(v=>v===undefined||typeof v==="string"&&v.length<=100)&&count(r.id,1,1e8)&&agendaDate63(r.d)&&x.links.some(l=>l.key==="eleve:"+r.id)&&r.values&&typeof r.values==="object"&&Object.keys(r.values).length>0&&Object.entries(r.values).every(([k,v])=>K.includes(k)&&count(v,0,99));
}
function attach635(state,pack){
 const a=pack.memo635;if(!a)return;
 const list=state.notes634??=[],c=recallCode716(state,a.id);
 if(!c||pack.items.some(t=>t.values.length!==1||t.values[0][0]!==a.id))throw Error("Vérifie le code du relevé.");
 const i=list.findIndex(x=>x.id===a.ref);
 if(a.ref&&(i<0||list[i].late635?.id!==a.id||list[i].edited!==a.edit))throw Error("Ce brouillon a changé. Rouvre Mes notes.");
 const text=a.text.trim();
 if(!text){if(i>=0)list.splice(i,1);return;}
 const x=i>=0?list[i]:{id:id4(),at:Date.now(),links:[{key:"eleve:"+c.id,label:c.name}]};
 delete x.late635;x.text=text;x.edited=Date.now();
 x.context635=pack.d+" · "+timeTxt635(pack.from)+"–"+timeTxt635(pack.to)+" · "+(pack.activity||"Différé");
 if(i<0)list.push(x);
 if(!validNotes634(list))throw Error("Vérifie le texte et la capacité du carnet.");
}
function timeTxt635(t){const a=new Date(t);return pad(a.getHours())+":"+pad(a.getMinutes());}

function checkWin638(x){
 const r=x.win638;if(r===undefined)return true;
 return !!r&&typeof r==="object"&&typeof r.criterion==="string"&&r.criterion.length<=85&&typeof r.date==="string"&&agendaDate63(r.date)&&typeof r.help==="string"&&count(r.n,0,999)&&count(r.tries,0,999)&&(r.tries?r.n<=r.tries:r.n>0)&&x.links.length===1&&typeof x.links[0]?.key==="string"&&x.links[0].key.startsWith("eleve:");
}
function checkBar638(s){
 const a=s.bar638,f=s.fav638;
 return (f===undefined||Array.isArray(f)&&f.length<=16&&f.every(x=>typeof x==="string"&&x.length<=85))&&(a===undefined||a&&Array.isArray(a.order)&&a.order.length===4&&uniq(a.order)&&a.order.every(x=>[...K,"win"].includes(x))&&Array.isArray(a.hide)&&a.hide.every(x=>K.includes(x)));
}
function validNotes634(notes){
 if(notes===undefined)return true;
 if(!Array.isArray(notes)||notes.length>5000)return false;
 const seen=new Set();
 for(const x of notes){
  if(!x||!safeId(x.id)||seen.has(x.id)||!time(x.at)||!time(x.edited)||typeof x.text!=="string"||!x.text.trim()||x.text.length>4000||!Array.isArray(x.links)||x.links.length>96)return false;
  if(!checkWin638(x)||!check635(x)||(x.context635!==undefined&&(typeof x.context635!=="string"||x.context635.length>150)))return false;seen.add(x.id);const links=new Set();
  for(const a of x.links){
   if(!a||typeof a.key!=="string"||!/^(?:org|classe|eleve|groupe|niveau|matiere|lieu|seance):[A-Za-z0-9-]{1,72}$/.test(a.key)||links.has(a.key)||typeof a.label!=="string"||a.label.length<1||a.label.length>120||/[\u0000-\u001f]/.test(a.label))return false;
   links.add(a.key);
  }
 }
 return true;
}

// Ordre de consultation uniquement. Les plans, groupes et instantanés gardent leurs propres séquences.
function validOrder715(o){
 const a=o.order715;
 if(a===undefined||a==="code")return true;
 if(!Array.isArray(a)||!Array.isArray(o.codes)||!a.length||!uniq(a))return false;
 const known=new Set([...o.codes.map(c=>c?.id),...(o.roll714||[]).map(r=>r.id)]);
 return a.every(id=>count(id,1,o.next-1)&&known.has(id))
}
function orderCodes715(o,mode=o.order715,withFormer=false){
 const rows=[...o.codes];
 if(withFormer)for(const r of o.roll714||[])if(r.former)rows.push(r.former);
 if(mode==="code"){
  const cmp=new Intl.Collator("fr",{numeric:true,sensitivity:"base"}).compare;
  return rows.sort((a,b)=>cmp(a.name,b.name)||a.id-b.id)
 }
 const ranks=new Map(Array.isArray(mode)?mode.map((id,i)=>[id,i]):[]);
 return rows.sort((a,b)=>(ranks.get(a.id)??ranks.size)-(ranks.get(b.id)??ranks.size)||a.id-b.id)
}
// En mode manuel, un départ libère la ligne, mais le rang reste réservé pour un retour.
function manualOrder715(o,mode,active){
 const ids=new Set(o.codes.map(c=>c.id));
 if(active.length!==ids.size||!uniq(active)||!active.every(id=>ids.has(id)))throw Error("La liste a changé. Rouvre-la.");
 let i=0;
 return orderCodes715(o,mode,true).map(c=>ids.has(c.id)?active[i++]:c.id)
}

// Les intervalles sont inclusifs. Un début inconnu reste inconnu pour les anciens carnets.
// Les séances archivées et leurs instantanés de présence ne sont jamais recalculés.
function validRoll714(o){
 if(o.roll714===undefined)return true;
 const rows=o.roll714;
 if(!Array.isArray(rows)||!Array.isArray(o.codes))return false;
 const names=new Set(o.codes.map(c=>c?.name)),ids=new Set();
 for(const r of rows){
  if(!r||!count(r.id,1,o.next-1)||ids.has(r.id)||!Array.isArray(r.spans)||!r.spans.length)return false;
  ids.add(r.id);
  let prev=null;
  for(const [i,t] of r.spans.entries()){
   if(!t||(!(i===0&&t.from===null)&&!agendaDate63(t.from))||
    (i&&(!prev||t.from<prev))||(t.to!==null&&(!agendaDate63(t.to)||(t.from&&t.from>t.to))))return false;
   prev=t.to;
  }
  const active=o.codes.some(c=>c?.id===r.id);
  if(active!==!prev)return false;
  if(active){if(r.former!==undefined)return false}
  else{
   if(!validCodes([r.former])||r.former.id!==r.id||names.has(r.former.name))return false;
   names.add(r.former.name)
  }
 }
 return true
}
function eligible714(o,id,d){
 const r=o.roll714?.find(x=>x.id===id);
 return !r||r.spans.some(t=>(!t.from||d>=t.from)&&(!t.to||d<=t.to))
}
// Même identifiant après un retour. Les profils connus ne prouvent ni
// la présence ce jour-là, ni l'appartenance passée à un atelier.
function recallCode716(o,id){
 return o.codes.find(c=>c.id===id)||o.roll714?.find(r=>r.id===id)?.former
}
function pastCodes716(o,d){
 return orderCodes715(o,o.order715,true).filter(c=>eligible714(o,c.id,d))
}
function dateGuard714(o,id,d){
 const c=recallCode716(o,id);
 if(!c)throw Error("Code introuvable.");
 if(!eligible714(o,id,d))throw Error("Le "+prettyDay(d)+", "+c.name+" est hors de sa période d’inscription. Vérifie la date ou vide sa case.")
}
function place714(n,id,seat){
 let j=seat==null?n.desks.indexOf(0):seat;
 if(j<0&&n.free750)addFreeDesk750(n,id);
 else{
  if(j<0)j=n.desks.indexOf(-1);
  if(j<0)throw Error("Aucun emplacement libre sur le plan.");
  if(n.desks[j]>0||j>=n.desks.length)throw Error("Cette place n’est plus disponible.");
  n.desks[j]=id
 }
 addToOtherPlans624(n,id)
}
function changeRoll714(n,{kind,date,id,name,level,seat},archives=[],now=day()){
 if(n.live)throw Error("Termine la séance avant de modifier l’effectif, même si elle est en pause.");
 if(!agendaDate63(date)||date>now||date<"1900-01-01")throw Error("Choisis une date valide, aujourd’hui ou avant.");
 const rows=n.roll714??=[],r=rows.find(x=>x.id===id);
 if(kind==="out"){
  const p=n.codes.find(c=>c.id===id);
  if(!p)throw Error("Choisis l’élève qui quitte la classe.");
  if(n.codes.length<=1)throw Error("Le carnet doit garder au moins un élève.");
  const row=r||{id,spans:[{from:null,to:null}]},t=row.spans.at(-1);
  if(t.from&&date<t.from)throw Error("Le départ précède l’arrivée du "+prettyDay(t.from)+".");
  const conflict=archives.find(z=>z.day>date&&(z.windows.some(w=>w.present.includes(id))||
    [...z.deferred||[],...(z.recallVoids626||[]).map(x=>x.entry)].some(d=>d.values.some(v=>v[0]===id))));
  const note=(n.notes634||[]).find(x=>x.links.some(l=>l.key==="eleve:"+id)&&(x.win638?.date>date||x.late635?.d>date));
  if(conflict||note)throw Error("Une présence ou un relevé existe le "+prettyDay(conflict?.day||note.win638?.date||note.late635.d)+". Choisis ce jour ou une date ultérieure.");
  if(!r)rows.push(row);
  t.to=date;row.former=rosterRow616(p);
  n.codes=n.codes.filter(c=>c.id!==id);n.absent=n.absent.filter(v=>v!==id);
  n.desks=n.desks.map(v=>v===id?0:v);removeFromOtherPlans624(n,id);
  n.groups=groupList(n).map(g=>({...g,members:g.members.filter(v=>v!==id)})).filter(g=>g.members.length);
  if(!selectedCodes(n).length)n.cohort="tous"
 }else{
  if(n.codes.length>=48)throw Error("Le carnet contient déjà 48 élèves.");
  if(kind==="in"){
   if(!/^[A-Z0-9]{1,4}$/.test(name)||!["","CE1","CE2"].includes(level))throw Error("Saisis un code de 1 à 4 lettres ou chiffres.");
   if(n.codes.some(c=>c.name===name))throw Error("Ce code est déjà dans la classe.");
   if(rows.some(x=>x.former?.name===name))throw Error("Code réservé. Utilise « Réintégrer » pour le même élève ou choisis un autre code.");
   id=n.next++;n.codes.push({id,name,level,group:""});rows.push({id,spans:[{from:date,to:null}]})
  }else if(kind==="back"&&r?.former){
   const last=r.spans.at(-1).to;
   if(date<last)throw Error("Le retour précède le départ du "+prettyDay(last)+".");
   n.codes.push(r.former);delete r.former;r.spans.push({from:date,to:null})
  }else throw Error("Choisis un ancien élève.");
  place714(n,id,seat)
 }
 delete n.rosterUndo616;
 return id
}

function valid(s){
 if(s&&(!validRoll714(s)||!validOrder715(s)))return false;
 if(s?.contextDay711!==undefined&&!agendaDate63(s.contextDay711))return false;
 if(s?.ix79!==undefined&&!good79(s.ix79))return false;
 if(s&&(!checkBar638(s)||!validNotes634(s.notes634)))return false;
 return !!s&&s.version===4&&(s.metadataRecovery625===undefined||s.metadataRecovery625===true)&&(s.archiveGaps621===undefined||validArchiveGaps621(s.archiveGaps621))&&(s.rosterUndo616===undefined||validRosterUndo616(s.rosterUndo616))&&(s.exceptions68===undefined||validExceptions68(s.exceptions68))&&(s.opening65===undefined||validOpening65(s.opening65))&&(s.agenda63===undefined||agendaValid63(s.agenda63))&&count(s.rev,0,1e9)&&safeId(s.run)&&typeof s.v3==="boolean"&&validCodes(s.codes)&&(s.plans624===undefined||validPlans624(s))&&s.codes.every(c=>count(s.next,c.id+1,1e8))&&validDesks(s.desks,activeCodes(s))&&validGaps637(s)&&validFree750(s)&&Array.isArray(s.absent)&&uniq(s.absent)&&s.absent.every(i=>activeCodes(s).includes(i))&&K.includes(s.scene)&&validSubject54(s.discipline)&&validMoment55(s.moment)&&validClass55(s.classContext)&&(["tous","CE1","CE2"].includes(s.cohort)||groupList(s).some(g=>g.id===s.cohort))&&(s.groups===undefined||validGroups(s.groups,activeCodes(s)))&&L.includes(s.place)&&count(s.phase,0,PH.length-1)&&typeof s.locked==="boolean"&&(s.activity===undefined||validActivity(s.activity))&&(s.activityRecent===undefined||(Array.isArray(s.activityRecent)&&s.activityRecent.length<=8&&uniq(s.activityRecent)&&s.activityRecent.every(v=>v&&validActivity(v))))&&(s.boardBelow===undefined||typeof s.boardBelow==="boolean")&&(s.aisleAfter61===undefined||count(s.aisleAfter61,1,6))&&(s.aisleRow69===undefined||count(s.aisleRow69,1,s.desks.length/7-1))&&(s.activityPresets===undefined||(Array.isArray(s.activityPresets)&&s.activityPresets.length<=8&&s.activityPresets.every(isActivityPreset)))&&["plan","grille"].includes(s.mode)&&(s.live===null||validSession(s.live)&&s.live.end===null);
}
function tick(s,t=Date.now()){
 const x=s.live,w=x&&x.windows[x.windows.length-1],e=x&&x.events[x.events.length-1];
 return Math.max(t,x?.start||0,w?.start||0,w?.end||0,e?.at||0,...(x?.deferred||[]).map(d=>d.at),...(x?.recallVoids626||[]).map(d=>d.entry.at));
}
const current=s=>{const w=s.live?.windows.slice(-1)[0];return w&&w.end===null?w:null;};
function split(s,t,mark=false){const w=current(s);if(w){w.end=tick(s,t);if(mark)w.partial=true;}return !!w;}
function openWindow(s,t){
 if(s.live&&s.live.day!==day(t))throw Error("Archive la séance du jour précédent avant de reprendre.");
 if(current(s))return;
 t=tick(s,t);
 if(!s.live)s.live={id:id4(),day:day(t),start:t,end:null,codes:copy(s.codes),windows:[],events:[]};
 if(s.live.windows.length>=350)throw Error("Termine la séance avant d’ouvrir une nouvelle plage.");
 const present=selectedCodes(s).filter(id=>!s.absent.includes(id)),baseline=new Map(s.live.codes.map(c=>[c.id,c]));
 const meta=s.codes.filter(c=>present.includes(c.id)&&(c.level!==baseline.get(c.id)?.level||c.group!==baseline.get(c.id)?.group)).map(c=>[c.id,c.level,c.group]);
 s.live.windows.push({id:id4(),start:t,end:null,scene:s.scene,place:s.place,phase:s.phase,present,partial:false,cohortId:s.cohort,...(s.cohort==="tous"?{}:{planned48:[...selectedCodes(s)],...extras48(groupList(s).find(g=>g.id===s.cohort))}),...(s.activity?{activity:s.activity}:{}),...(s.discipline?{discipline:s.discipline}:{}),...(s.plans624&&s.place==="classe"?{plan624:{id:s.plans624.id,name:s.plans624.name}}:{}),...(s.moment?{moment:s.moment}:{}),...(meta.length?{meta}:{}),...(s.cohort!=="tous"?{groupName:cohortTitle(s)}:{})});snapshot79(s);
}
function capture(s,p,t=Date.now()){
 if(p!==null&&(!selectedCodes(s).includes(p)||s.absent.includes(p)))throw Error("Cet élève n’est pas présent dans le groupe.");
 if(p===null&&s.scene==="parole")throw Error("Le comptage de la parole est individuel.");
 if(s.live?.events.length>=12000)throw Error("Termine la séance avant de saisir de nouveau.");
 openWindow(s,t);const w=current(s);
 for(const e of editTrail(s).redo)delete e.undoOrder;
 s.live.events.push({id:id4(),w:w.id,at:tick(s,t),p,d:s.place==="classe"&&p!==null?s.desks.indexOf(p):null,kind:"observation",cancel:false,flag:false});
}
function change(s,patch,t=Date.now()){
 const resume=split(s,t);Object.assign(s,patch);if(resume)openWindow(s,t);
}
function toggleAbsent(s,id,t=Date.now()){
 if(!activeCodes(s).includes(id))throw Error("Code introuvable.");
 change(s,{absent:s.absent.includes(id)?s.absent.filter(i=>i!==id):[...s.absent,id]},t);
}
function undo(s){
 const e=s.live?.events.slice().reverse().find(e=>!e.cancel&&e.kind==="observation");if(e)e.cancel=true;
}
// New windows identify the selected cohort by ID, never by title.
const windowCohort=w=>w.cohortId??(w.groupName===undefined?"tous":null);
function observerCounts(s){
 const windows=new Set((s.live?.windows||[]).filter(w=>w.scene===s.scene&&windowCohort(w)===s.cohort).map(w=>w.id));
 const counts=new Map();let total=0,last=null;
 for(const e of s.live?.events||[])if(e.kind==="observation"&&!e.cancel&&windows.has(e.w)){
  counts.set(e.p,(counts.get(e.p)||0)+1);total++;last=e;
 }
 return {counts,total,last,observed:windows.size>0};
}
function editTrail(s){
 const wins=new Set((s.live?.windows||[]).filter(w=>w.scene===s.scene&&windowCohort(w)===s.cohort).map(w=>w.id));
 const all=(s.live?.events||[]).filter(e=>e.kind==="observation");
 const inside=e=>wins.has(e.w);
 const orders=new Set(all.filter(e=>inside(e)&&e.cancel&&e.undoOrder).map(e=>e.undoOrder));
 return {all,undo:all.filter(e=>!e.cancel&&inside(e)).reverse(),redo:all.filter(e=>e.cancel&&orders.has(e.undoOrder)).sort((a,b)=>b.undoOrder-a.undoOrder)};
}
function amendTrail(s,type,n=1){
 amendEvents638(s,type,n);
 const lookup=new Map((s.live?.events||[]).map(e=>[e.id,e.cancel]));
 for(const x of s.notes634||[])if(x.win638?.event&&lookup.has(x.win638.event))x.win638.cancelled=lookup.get(x.win638.event);
}
function amendEvents638(s,type,n=1){
 const t=editTrail(s);
 if(type==="redo"){
  const orders=new Set([...new Set(t.redo.map(e=>e.undoOrder))].slice(0,n));
  for(const e of t.redo)if(orders.has(e.undoOrder)){delete e.undoOrder;e.cancel=false;}
  return;
 }
 const list=type==="reset"?t.all.filter(e=>!e.cancel):t.undo.slice(0,n);
 const order=t.all.reduce((v,e)=>Math.max(v,e.undoOrder||0),0)+1;
 list.forEach((e,i)=>{e.cancel=true;e.undoOrder=type==="reset"?order:order+i;});
}
function undoObserver(s){amendTrail(s,"undo");}
function flag(s,p,txt="",t=Date.now()){
 const w=current(s)||s.live?.windows.slice(-1)[0];
 if(!w||!w.present.includes(p))throw Error("Ouvre une plage avec cet élève présent avant de noter un repère.");
 if(s.live.events.length>=12000)throw Error("La séance a atteint sa limite.");
 // Les notes ajoutées en pause sont rattachées à la dernière plage, non comptées.
 s.live.events.push({id:id4(),w:w.id,at:w.end??tick(s,t),p,d:null,kind:"note",cancel:false,flag:!txt,note:txt.slice(0,220)});
}
function finish(s,t=Date.now()){if(!s.live)return null;const past=s.live.day!==day(t);if(past){closeInterruptedWindow60(s);t=tick(s,0);}else split(s,t);const x=s.live;x.end=tick(s,t);s.live=null;
 const temp=groupList(s).filter(g=>g.brief48).map(g=>g.id);
 if(temp.length){
  s.groups=s.groups.filter(g=>!g.brief48);
  if(temp.includes(s.cohort))s.cohort="tous";
  if(s.rosterUndo616?.kind==="groups"&&s.rosterUndo616.rows.some(r=>temp.includes(r.id)||r.before?.brief48))delete s.rosterUndo616;
 }
 return x;}
function fromThree(s,o){
 if(s.plans624)throw Error("Ouvre un carnet sans plans nommés avant un import V3.");
 if(!o||o.version!==3||!Array.isArray(o.codes)||!Array.isArray(o.desks))throw Error("Plan V3 introuvable.");
 const codes=o.codes.map(c=>({id:c.id,name:c.name,level:"",group:""}));
 const next={...s,next:o.next,codes,desks:o.desks.slice(),absent:[],v3:true};
 delete next.free750;
 if(!valid(next))throw Error("Plan V3 invalide.");
 const legacy=Array.isArray(o.archive)?o.archive.filter(a=>time(a?.at)&&Array.isArray(a.present)&&Array.isArray(a.counts)).slice(0,3).map(a=>({day:day(a.at),present:a.present.length,voices:a.counts.filter(x=>Array.isArray(x)&&x[1]>0).length,total:a.counts.reduce((n,x)=>n+(Array.isArray(x)&&count(x[1],1,9999)?x[1]:0),0)})):[];
 return {next,legacy};
}
function summarize(sessions,live=null,now=Date.now(),filter=null){
 const a=live?[...sessions,live]:sessions;
 const out={events:{parole:0,aide:0,rappel:0},ms:{parole:0,aide:0,rappel:0},complete:{parole:0,aide:0,rappel:0},partial:0,voices:new Set(),eligible:{level:{},group:{}},series:[]};
 const heard=new Map();
 const attrs=(s,x,id)=>{const a=x.meta?.find(p=>p[0]===id);return a?{level:a[1],group:a[2]}:s.codes.find(c=>c.id===id);};
 for(const s of a){
  const w=new Map(s.windows.filter(x=>!filter||filter===x.place).map(x=>[x.id,x]));
  for(const x of w.values()){
   const dur=Math.max(0,(x.end??now)-x.start);out.ms[x.scene]+=dur;
   if(x.partial)out.partial++;else out.complete[x.scene]+=dur;
   if(x.scene==="parole")for(const id of x.present){
    const c=attrs(s,x,id);if(!c)continue;
    for(const by of ["level","group"]){const key=c[by]||"?";(out.eligible[by][key]??={p:new Set(),h:new Set()}).p.add(id);}
   }
  }
  for(const e of s.events){
   const x=w.get(e.w);if(!x||e.cancel||e.kind!=="observation")continue;
   out.events[x.scene]++;
   if(x.scene==="parole"&&e.p!==null){
    out.voices.add(e.p);const c=attrs(s,x,e.p);
    if(c)for(const by of ["level","group"]){const g=out.eligible[by][c[by]||"?"];if(g)g.h.add(e.p);}
    if(!heard.has(e.p)||e.at<heard.get(e.p))heard.set(e.p,e.at);
   }
  }
 }
 out.series=[...heard.values()].sort((a,b)=>a-b);return out;
}
// Projection à champs fermés. Aucun événement, horaire, groupe fin ou identifiant n’est exporté.
function shareCSV(sessions){
 const rows=[["situation","observations","minutes_observees_completes","interactions_relevees"]];
 for(const k of K){
  const good=sessions.filter(s=>s.windows.some(w=>w.end!==null&&w.end>w.start&&w.scene===k&&!w.partial));
  const days=new Set(good.map(s=>s.day));
  const people=new Set();
  for(const s of good)for(const w of s.windows)if(w.scene===k&&!w.partial&&w.end>w.start)for(const p of w.present)people.add(p);
  const x=summarize(good.map(s=>({...s,windows:s.windows.filter(w=>w.end!==null&&!w.partial&&w.end>w.start)})));
  if(days.size<3||people.size<8||x.events[k]<10)continue;
  const band=(n,step)=>Math.floor(n/step)*step+"–"+(Math.floor(n/step)*step+step-1);
  rows.push([obsName(k),band(good.length,5),band(Math.floor(x.complete[k]/60000),5),band(x.events[k],5)]);
 }
 return {rows, csv:"\ufeff"+rows.map(r=>r.join(";")).join("\r\n")+"\r\n"};
}
const maxBackupBytes621=24000000,maxBackupChars621=20000000;
function validArchiveGaps621(g){
 return Array.isArray(g)&&g.length>=1&&g.length<=3600&&g.every(x=>x&&isDay(x.day)&&safeId(x.id))&&uniq(g.map(x=>x.day+"/"+x.id));
}
function backupFits621(raw){
 if(typeof raw!=="string"||raw.length>maxBackupChars621)return false;
 let size=0;
 for(let i=0;i<raw.length;i++){
  const u=raw.charCodeAt(i);
  if(u<0x80)size++;
  else if(u<0x800)size+=2;
  else if(u>=0xd800&&u<=0xdbff&&i+1<raw.length&&raw.charCodeAt(i+1)>=0xdc00&&raw.charCodeAt(i+1)<=0xdfff){size+=4;i++;}
  else size+=3;
  if(size>maxBackupBytes621)return false;
 }
 return true;
}
function backup4(state,sessions,legacy=[]){if(!valid(state)||!Array.isArray(sessions)||!sessions.every(s=>validSession(s)&&s.end!==null))throw Error("Données incohérentes.");return JSON.stringify({format:state.archiveGaps621?"interactions-copie-partielle-621":"lucioles-v4-prive",schema:1,state,sessions,legacy});}
function parse4(raw){
 if(!backupFits621(raw))throw Error("Sauvegarde trop volumineuse pour être restaurée. Rien n’a été modifié.");
 const d=JSON.parse(raw);
 if(!d||d.schema!==1||!valid(d.state)||d.format!==(d.state.archiveGaps621?"interactions-copie-partielle-621":"lucioles-v4-prive")||!Array.isArray(d.sessions)||d.sessions.length>1800||!d.sessions.every(s=>validSession(s)&&s.end!==null)||!uniq(d.sessions.map(s=>s.id))||d.sessions.some(s=>s.id===d.state.live?.id)||!Array.isArray(d.legacy)||d.legacy.length>3||!d.legacy.every(x=>x&&isDay(x.day)&&count(x.present,0,48)&&count(x.voices,0,48)&&count(x.total,0,9999)))throw Error("Ce fichier n’est pas une sauvegarde Interactions valide.");
 const a=d.state.ix79;
 if(a&&(a.rev!==d.state.rev||!d.state.codes.every(c=>safeId(a.ids[c.id]))))throw Error("Identifiants ou révision incomplets.");
 return d;
}
function privateCSV4(sessions,live=null){
 const rows=[["ligne","seance","plage","evenement","debut_ou_heure","fin","scene","lieu","phase","code","table","qualite","effectif_concerne"]];
 const fmt=t=>t===null?"":new Date(t).toISOString();
 for(const x of live?[...sessions,live]:sessions){
  const wm=new Map(x.windows.map(w=>[w.id,w])),codes=new Map(x.codes.map(c=>[c.id,c.name]));
  for(const w of x.windows)rows.push(["plage",x.id,w.id,"",fmt(w.start),fmt(w.end),obsName(w.scene),w.place,PH[w.phase],"","",w.partial?"partielle":w.end===null?"ouverte":"observee",w.present.length]);
  for(const e of x.events){
   if(e.cancel||e.kind!=="observation")continue;
   const w=wm.get(e.w);if(!w)continue;
   rows.push(["releve",x.id,w.id,e.id,fmt(e.at),"",obsName(w.scene),w.place,PH[w.phase],e.p===null?"Collectif":(codes.get(e.p)||""),e.d===null?"":e.d+1,w.partial?"partielle":"observee",""]);
  }
 }
 return "\ufeff"+rows.map(row=>row.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(";")).join("\r\n")+"\r\n";
}

function codePlan(s, draft){
 const checked=s.codes.map(c=>{
  const raw=Object.prototype.hasOwnProperty.call(draft,c.id)?String(draft[c.id]):c.name;
  return {id:c.id,old:c.name,name:raw.trim().toUpperCase()};
 });
 const errors={}, owners=new Map();
 for(const x of checked){
  if(s.roll714?.some(r=>r.former?.name===x.name)){errors[x.id]="Ce code est réservé à un ancien élève.";continue}
  if(!/^[A-Z0-9]{1,4}$/.test(x.name)){errors[x.id]="1 à 4 lettres ou chiffres, sans espace.";continue;}
  (owners.get(x.name)||owners.set(x.name,[]).get(x.name)).push(x.id);
 }
 for(const ids of owners.values())if(ids.length>1)for(const id of ids)errors[id]="Ce code est déjà utilisé dans le tableau.";
 return {checked,errors,changed:checked.filter(x=>x.name!==x.old).length};
}
function applyCodePlan(s,draft){
 const plan=codePlan(s,draft);
 if(Object.keys(plan.errors).length)throw Error("Corrige les lignes signalées. Aucun code n’a changé.");
 s.codes=plan.checked.map((x,i)=>({...s.codes[i],name:x.name}));
 return plan.changed;
}
const activityKey=v=>String(v||"").trim().toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ");
const isActivityPreset=p=>p&&p.name&&validActivity(p.name)&&L.includes(p.place)&&count(p.phase,0,PH.length-1)&&["plan","grille"].includes(p.mode)&&K.includes(p.scene)&&typeof p.cohort==="string"&&validSubject54(p.discipline);
const activityPresets=s=>Array.isArray(s.activityPresets)?s.activityPresets.filter(isActivityPreset):[];
function rememberActivity(s){
 if(!s.activity)return;
 const {activity:name,cohort,place,phase,mode,scene,discipline}=s;
 s.activityPresets=[{name,cohort,place,phase,mode,scene,discipline},...activityPresets(s).filter(p=>activityKey(p.name)!==activityKey(name)||p.place!==place)].slice(0,8);
}
function resumeActivity(s,value,t=Date.now(),protect=false,disciplineOverride){
 const name=String(value??"").trim();if(!validActivity(name))throw Error("Intitulé : 42 caractères maximum.");
 if(protect&&schoolWindowExpired(s,t))closeSchoolWindow(s,t);
 const p=activityPresets(s).find(p=>activityKey(p.name)===activityKey(name)&&p.place===s.place);
 if(!p){
  const old=s.activity||"";
  const next=disciplineOverride!==undefined&&validSubject54(disciplineOverride)?disciplineOverride:
   knownSubject55(name)||(old===name||!old?s.discipline||"":"");
  const moment=name||next?"":s.place==="cour"?"Récréation":s.place==="couloir"?"Déplacement":"";
  if(old!==name){s.discipline=next;s.moment=moment;setActivity(s,name,t,protect);}
  else if((s.discipline||"")!==next||(s.moment||"")!==moment)change(s,{discipline:next,moment},t);
  rememberActivity(s);return false;
 }
 rememberActivity(s);
 const {place,phase,mode}=p,scene=s.locked?s.scene:p.scene;
 let cohort=p.cohort;
 if(!(["tous","CE1","CE2"].includes(cohort)||groupList(s).some(g=>g.id===cohort))||!selectedCodes({...s,cohort}).length)cohort="tous";
 const patch={activity:p.name,cohort,place,phase,mode,scene,discipline:disciplineOverride!==undefined&&validSubject54(disciplineOverride)?disciplineOverride:p.discipline!==undefined?p.discipline:knownSubject55(p.name),moment:""};
 if(Object.keys(patch).some(k=>patch[k]!==s[k])){split(s,t);Object.assign(s,patch);}
 s.activityRecent=[p.name,...(s.activityRecent||[]).filter(n=>activityKey(n)!==activityKey(p.name))].slice(0,8);
 rememberActivity(s);return true;
}
function rosterImportCells(line){
 if(!/[;,\t"]/.test(line))return [line.trim()];
 const quoteSafe=line.replace(/"(?:[^"]|"")*"/g,"");
 const delim=quoteSafe.includes("\t")?"\t":quoteSafe.includes(";")?";":",";
 const out=[];let v="",q=false,closed=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(q){if(c==='"'&&line[i+1]==='"'){v+='"';i++;}else if(c==='"'){q=false;closed=true;}else v+=c;}
  else if(c===delim){out.push(v.trim());v="";closed=false;}
  else if(c==='"'&&!closed&&!v.trim()){q=true;v="";}
  else if(c==='"'||(closed&&!/\s/.test(c)))throw Error("guillemets mal placés");
  else if(!closed)v+=c;
 }
 if(q)throw Error("champ entre guillemets non fermé");
 out.push(v.trim());return out;
}
const rosterImportKey=x=>String(x).toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"");
function planRosterImport(s,raw,mode="match"){
 const errors=[],draft={},meta={},changed=[],bad=(line,text)=>errors.push((line?"Ligne "+line+" : ":"")+text);
 const res=()=>({errors,changed:errors.length?[]:changed,draft:errors.length?{}:draft,meta:errors.length?{}:meta});
 if(!["match","ordered"].includes(mode)){bad(0,"Mode d’import inconnu.");return res();}
 raw=String(raw??"").replace(/^\uFEFF/,"");if(raw.length>16000){bad(0,"Texte trop long.");return res();}
 let rows=raw.split(/\r\n?|\n/).map((text,i)=>({text,line:i+1})).filter(row=>row.text.trim());
 if(!rows.length){bad(0,"Colle d’abord une liste de codes.");return res();}
 if(rows.length>49){bad(0,"48 lignes élèves au maximum.");return res();}
 rows=rows.map(({text,line})=>{try{return {cells:rosterImportCells(text),line};}catch(e){bad(line,e.message+".");return {cells:[],line};}});
 const aliases=new Map(Object.entries({id:"id",identifiant:"id",identifiantstable:"id",code:"name",codeeleve:"name",niveau:"level",genre:"group",sexe:"group",fillegarcon:"group"}));
 const head=rows[0].cells.map(v=>aliases.get(rosterImportKey(v))||"");
 const header=head.includes("name")||(head.includes("id")&&head.some(k=>k==="level"||k==="group"));
 const cols=header?head:["name","level","group"];
 if(header){const headRow=rows.shift();if(head.includes("")||!uniq(head)){bad(headRow.line,"Colonnes non reconnues ou répétées.");return res();}}
 if(!rows.length){bad(0,"Aucun élève sous l’en-tête.");return res();}
 if(mode==="ordered"&&rows.length!==s.codes.length){bad(0,"La liste ordonnée doit contenir exactement "+s.codes.length+" lignes élèves.");return res();}
 const codes=new Map(s.codes.map(p=>[p.name,p])),ids=new Map(s.codes.map(p=>[p.id,p])),seenIds=new Set(),seenCodes=new Set();
 const pick=(raw,kind,line)=>{
  if(raw==null||raw==="")return undefined;
  if(raw==="-"||raw==="—")return "";
  const k=rosterImportKey(raw);
  if(kind==="level"&&["ce1","ce2"].includes(k))return k.toUpperCase();
  if(kind==="group"&&["f","fille","g","garcon"].includes(k))return k[0].toUpperCase();
  bad(line,kind==="level"?"niveau attendu : CE1 ou CE2.":"genre attendu : Fille/F ou Garçon/G.");
 };
 const ordered=mode==="ordered"?orderCodes715(s):null;
 rows.forEach(({cells,line},pos)=>{
  if(cells.length>cols.length||!cells.length){bad(line,"Nombre de colonnes invalide.");return;}
  const f=Object.fromEntries(cols.map((k,i)=>[k,cells[i]??""]));
  const n=(f.name||"").toUpperCase(), id=f.id||"";
  if(n&&!/^[A-Z0-9]{1,4}$/.test(n)){bad(line,"Code : 1 à 4 lettres ou chiffres.");return;}
  if(!n&&!id){bad(line,"Indique un code ou un identifiant.");return;}
  const eid=id&&/^[1-9]\d*$/.test(id)?ids.get(Number(id)):null;
  if(id&&!eid){bad(line,"Identifiant inconnu.");return;}
  const named=n?codes.get(n):null;
  if(eid&&named&&eid.id!==named.id){bad(line,"Le code et l’identifiant correspondent à deux élèves différents.");return;}
  const p=ordered?ordered[pos]:(eid||named);
  if(!p){bad(line,"Code inconnu. Pour attribuer de nouveaux codes, utilise une liste complète ordonnée.");return;}
  if((eid&&eid.id!==p.id)||(named&&named.id!==p.id)){bad(line,"Ce code ou identifiant ne correspond pas à cette position du carnet.");return;}
  if(mode==="match"&&n&&n!==p.name){bad(line,"Un nouveau code exige une liste complète ordonnée.");return;}
  if(seenIds.has(p.id)||n&&seenCodes.has(n)){bad(line,"Doublon dans la liste.");return;}
  seenIds.add(p.id);if(n)seenCodes.add(n);
  const level=pick(f.level,"level",line),group=pick(f.group,"group",line);
  const d={};if(level!==undefined&&level!==p.level)d.level=level;if(group!==undefined&&group!==p.group)d.group=group;
  if(n&&n!==p.name)draft[p.id]=n;if(Object.keys(d).length)meta[p.id]=d;
  if(draft[p.id]||meta[p.id])changed.push({line,id:p.id,old:{name:p.name,level:p.level,group:p.group},next:{name:n||p.name,level:level??p.level,group:group??p.group}});
 });
 if(!errors.length&&Object.keys(codePlan(s,draft).errors).length)bad(0,"Une modification créerait un code en double.");
 return res();
}
function applyRosterImport(s,raw,mode,t=Date.now()){
 const p=planRosterImport(s,raw,mode);
 if(p.errors.length)throw Error(p.errors.join(" "));
 if(p.changed.length)updateProfiles(s,p.draft,p.meta,t);
 return p.changed;
}

// A speech cleanup affects direct pupil observations only, including cancelled entries.
function speech58(x){
 if(!x)return [];
 const speech=new Set(x.windows.filter(w=>w.scene==="parole").map(w=>w.id));
 return x.events.filter(e=>e.kind==="observation"&&speech.has(e.w));
}
function withoutSpeech58(x){
 const rows=speech58(x);if(!rows.length)return x;
 const ids=new Set(rows.map(e=>e.id)),windows=new Set(rows.map(e=>e.w));
 const events=x.events.filter(e=>!ids.has(e.id)),retained=new Set(events.map(e=>e.w));
 return {...x,events,windows:x.windows.filter(w=>!windows.has(w.id)||retained.has(w.id)).map(w=>windows.has(w.id)?{...w,partial:true}:w)};
}

const agendaDays63=["","Lun.","Mar.","Mer.","Jeu.","Ven.","Sam.","Dim."];
const agendaHour63=x=>typeof x==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x);
const agendaDate63=x=>isDay(x)&&Number.isFinite(Date.parse(x+"T12:00:00Z"))&&new Date(x+"T12:00:00Z").toISOString().slice(0,10)===x;
function agendaValid63(rows){
 return Array.isArray(rows)&&rows.length<=250&&rows.every(r=>r&&
  (agendaDate63(r.date)?!r.weekday:count(r.weekday,1,7)&&!r.date)&&agendaHour63(r.from)&&agendaHour63(r.to)&&r.from<r.to&&
  validActivity(r.activity)&&!!r.activity&&validSubject54(r.discipline)&&L.includes(r.place)&&(!r.group||validLabel(r.group)));
}

const days65=["Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"];
function openingDefaults65(){
 const day=(end,afternoon=true)=>afternoon?[["08:30","11:30"],["13:20",end]]:[["08:30","11:30"]];
 return {auto:true,slots:[[],day("16:30"),day("15:00"),day("",false),day("16:30"),day("15:00"),[]]};
}
function validOpening65(v){
 return !!v&&typeof v.auto==="boolean"&&Array.isArray(v.slots)&&v.slots.length===7&&v.slots.every(row=>
  Array.isArray(row)&&row.length<=2&&row.every((span,i)=>Array.isArray(span)&&span.length===2&&span.every(agendaHour63)&&span[0]<span[1]&&(!i||row[i-1][1]<=span[0])));
}
function openingMode65(s,t=Date.now()){
 const v=s.opening65||openingDefaults65(),d=new Date(t),h=pad(d.getHours())+":"+pad(d.getMinutes());
 return v.auto&&!v.slots[d.getDay()].some(([from,to])=>from<=h&&h<to)?"late":"direct";
}

function checkRecallArchives617(records,pack){
 for(const x of pack.items)if(records.some(s=>s.day===pack.d&&(s.deferred||[]).some(e=>e.scene===x.scene&&e.from===pack.from&&e.to===pack.to&&e.values.some(([p])=>x.values.some(([q])=>p===q)))))throw Error("Un relevé différé existe déjà pour ce type, ce créneau et un élève sélectionné.");
}
function todayRecall617(s,archives,pack,at=Date.now(),protect=true){
 if(pack?.paper79)checkPaper79(pack,[...archives,...s.live?[s.live]:[]]);
 if(!pack||pack.d!==day(at)||!Array.isArray(pack.items)||!pack.items.length||pack.items.length>K.length||!uniq(pack.items.map(x=>x.scene)))throw Error("La date ou le carnet a changé. Rien n’a été enregistré.");
 const n=copy(s);
 if(protect&&schoolWindowExpired(n,at))closeInterruptedWindow60(n);
 for(const {scene,values} of pack.items)saveRecall(n,{scene,activity:pack.activity,from:pack.from,to:pack.to,values},at,protect);
 if(pack.paper79)for(const d of n.live.deferred.slice(-pack.items.length))d.paper79=copy(pack.paper79);
 checkRecallArchives617(archives,pack);attach635(n,pack);
 return n;
}
function pastRecall65(s,archives,{d,activity,from,to,items,paper79},at=Date.now(),protect=true){
 if(!agendaDate63(d)||d>=day(at)||!Array.isArray(items)||!items.length||items.length>K.length||!uniq(items.map(x=>x.scene)))throw Error("Choisis un jour déjà passé et des compteurs à renseigner.");
 if(!time(from)||!time(to)||day(from)!==d||day(to)!==d||from>=to)throw Error("Vérifie les heures du créneau choisi.");
 if(protect&&(!teachingTime(from)||to>teachingEnd(from)))throw Error("L’observation doit se situer entre 8 h et 17 h.");
 for(const x of items)for(const [id] of x.values)dateGuard714(s,id,d);
 const prior=[...archives,...(s.live?.day===d?[s.live]:[])].filter(x=>x.day===d);
 if(paper79)checkPaper79({d,from,to,items,paper79},prior);
 for(const id of paper79?.absent||[])dateGuard714(s,id,d);
 let roster=pastCodes716(s,d);
 // Un remplacement le même jour peut dépasser la limite de 48 profils
 // d'une archive. Garder alors tous les codes cités, sans tronquer de relevé.
 if(roster.length>48){
  const used=new Set([...items.flatMap(x=>x.values.map(v=>v[0])),...(paper79?.absent||[])]);
  if(used.size>48)throw Error("Un relevé peut concerner au maximum 48 élèves.");
  roster=roster.filter(c=>used.has(c.id))
 }
 const codes=copy(roster),ids=codes.map(c=>c.id),clean=String(activity).trim();
 const report={id:id4(),day:d,start:from,end:to,codes,windows:[],events:[],retro65:true,
  deferred:items.map(x=>({id:id4(),scene:x.scene,activity:clean,from,to,at,values:x.values}))};
 if(paper79)for(const d of report.deferred)d.paper79=copy(paper79);
 if(!validSession(report)||report.deferred.some(x=>!validRecall(x,report,ids)))throw Error("Renseigne au moins un compteur de 0 à 99 pour un élève du carnet.");
 for(const d of report.deferred)if(prior.some(x=>(x.deferred||[]).some(e=>e.scene===d.scene&&e.from===d.from&&e.to===d.to&&e.values.some(([p])=>d.values.some(([q])=>p===q)))))throw Error("Un relevé différé existe déjà pour ce type, ce créneau et un élève sélectionné.");
 return report;
}

function occurrenceKey68(r){
 return JSON.stringify([r.date||"",r.weekday||0,r.from,r.to,r.activity,r.discipline||"",r.place,r.group||""]);
}
function validExceptions68(list){
 return Array.isArray(list)&&list.length<=250&&list.every(x=>x&&agendaDate63(x.day)&&agendaValid63([x.original])&&
  (x.original.date===x.day||(!x.original.date&&x.original.weekday===(new Date(x.day+"T12:00:00Z").getUTCDay()||7)))&&
  (x.replacement===null||x.replacement?.date===x.day&&agendaValid63([x.replacement])))&&
  uniq(list.map(x=>x.day+"|"+occurrenceKey68(x.original)));
}

function rollTodayRecall68(state,pack,at=Date.now(),protect=true){
 if(!state.live||state.live.day>=day(at)||pack.d!==day(at)||!Array.isArray(pack.items)||!pack.items.length||pack.items.length>K.length||!uniq(pack.items.map(x=>x.scene)))throw Error("La séance ou la date a changé. Rien n’a été enregistré.");
 const n=copy(state),archive=finish(n,at);
 if(!archive||!validSession(archive))throw Error("La séance précédente ne peut pas être archivée. Ton brouillon est conservé.");
 for(const item of pack.items)saveRecall(n,{scene:item.scene,activity:pack.activity,from:pack.from,to:pack.to,values:item.values},at,protect);
 attach635(n,pack);if(!valid(n))throw Error("Le différé n’a pas pu être préparé. Rien n’a été modifié.");
 return {state:n,archive};
}

// Le plan actif garde les champs historiques. Seules les géométries inactives sont rangées à part.
const CLASS_PLAN624="classe-624";
const planSet624=s=>s.plans624||{id:CLASS_PLAN624,name:"Plan de classe",others:[]};
const planName624=v=>typeof v==="string"&&v===v.trim()&&v.length>=1&&v.length<=36&&!/[\x00-\x1f\x7f]/.test(v);
const planKey624=v=>v.normalize("NFC").toLocaleLowerCase("fr");
const planFields624=["boardBelow","aisleAfter61","aisleRow69","gaps637","free750"];
// Les indices de desks demeurent les identifiants de place des observations.
// Les coordonnées d'un plan libre sont indépendantes de la vue du tableau.
function validFree750(p){
 if(!p||!Array.isArray(p.desks))return false;
 const f=p.free750;
 if(f===undefined)return true;
 if(!f||Object.keys(f).length!==3||!count(f.rows,5,12)||![900,760,620].includes(f.size)||
    !Array.isArray(f.xy)||f.xy.length!==p.desks.length||f.xy.length>84)return false;
 for(let i=0;i<f.xy.length;i++){
  const a=f.xy[i];
  if(p.desks[i]===-1){if(a!==null)return false;continue}
  if(!Array.isArray(a)||a.length!==2||!count(a[0],0,6000)||!count(a[1],0,(f.rows-1)*1000))return false;
  for(let j=0;j<i;j++){
   const b=f.xy[j];
   if(b&&Math.abs(a[0]-b[0])<f.size&&Math.abs(a[1]-b[1])<f.size)return false;
  }
 }
 return true;
}

// Chercher une place sans jamais déplacer les tables déjà installées.
function addFreeDesk750(p,id=0){
 const f=p.free750;
 let i=p.desks.indexOf(-1);
 if(!f||i<0&&p.desks.length>=84)throw Error("Aucune table ne peut être ajoutée à ce plan.");
 const points=f.xy.filter(Boolean);
 const place=(x,y,rows,size)=>{
  if(i<0){i=p.desks.length;p.desks.push(...Array(7).fill(-1));f.xy.push(...Array(7).fill(null))}
  p.desks[i]=id;f.xy[i]=[x,y];f.rows=rows;f.size=size;
  return i;
 };
 for(const size of [900,760,620]){
  if(size>f.size)continue;
  const fits=(x,y)=>points.every(([a,b])=>Math.abs(x-a)>=size||Math.abs(y-b)>=size);
  for(let y=0;y<f.rows*1000;y+=1000)for(let x=0;x<=6000;x+=1000)
   if(fits(x,y))return place(x,y,f.rows,size);
  // La première place possible commence sur un bord du plan ou d'une zone occupée.
  const edges=(axis,max)=>[0,...points.map(a=>a[axis]+size).filter(v=>v<=max)].sort((a,b)=>a-b);
  const xs=edges(0,6000),ys=edges(1,(f.rows-1)*1000);
  for(const y of ys)for(const x of xs)if(fits(x,y))return place(x,y,f.rows,size);
  if(f.rows<12)return place(0,f.rows*1000,f.rows+1,size);
 }
 throw Error("Libère de la place dans « "+(p.name||"ce plan")+" » avant d’ajouter une table.");
}

function validGaps637(p){
 if(p.gaps637===undefined)return true;
 const check=(a,max)=>Array.isArray(a)&&a.length<max&&a.every((x,i)=>count(x,1,max-1)&&(!i||a[i-1]<x));
 const g=p.gaps637;
 return !!g&&Object.keys(g).length===2&&check(g.v,7)&&check(g.h,p.desks.length/7);
}
const planRef624=p=>!!p&&safeId(p.id)&&planName624(p.name);
function validPlans624(s){
 const p=s.plans624;
 if(!planRef624(p)||!Array.isArray(p.others)||p.others.length>7)return false;
 const ids=activeCodes(s),all=[p,...p.others];
 return all.every(planRef624)&&all.some(x=>x.id===CLASS_PLAN624)&&uniq(all.map(x=>x.id))&&uniq(all.map(x=>planKey624(x.name)))&&
 p.others.every(q=>validDesks(q.desks,ids)&&validGaps637(q)&&validFree750(q)&&(q.boardBelow===undefined||typeof q.boardBelow==="boolean")&&
 (q.aisleAfter61===undefined||count(q.aisleAfter61,1,6))&&(q.aisleRow69===undefined||count(q.aisleRow69,1,q.desks.length/7-1)));
}
function planGeom624(s,p=planSet624(s)){
 return {id:p.id,name:p.name,desks:s.desks.slice(),...Object.fromEntries(planFields624.filter(k=>s[k]!==undefined).map(k=>[k,copy(s[k])]))};
}
function plansAvailable624(s){
 const p=planSet624(s);return [planGeom624(s,p),...p.others].sort((a,b)=>a.id===CLASS_PLAN624?-1:b.id===CLASS_PLAN624?1:a.name.localeCompare(b.name,"fr"));
}
function newPlanName624(s,raw,except){
 const name=String(raw).trim().normalize("NFC");
 if(!planName624(name)||plansAvailable624(s).some(p=>p.id!==except&&planKey624(p.name)===planKey624(name)))throw Error("Choisis un nom distinct, de 1 à 36 caractères.");
 return name;
}
function assertPlanIdle624(s){if(current(s))throw Error("Mets l’observation en pause avant de changer de plan.");}
function duplicatePlan624(s,raw){
 assertPlanIdle624(s);const p=planSet624(s),name=newPlanName624(s,raw);
 if(p.others.length>=7)throw Error("Huit plans par carnet au maximum.");
 s.plans624={id:id4(),name,others:[...p.others,planGeom624(s,p)]};
}
function choosePlan624(s,id){
 assertPlanIdle624(s);const p=planSet624(s);
 if(id===p.id)return;
 const q=p.others.find(z=>z.id===id);if(!q)throw Error("Plan introuvable.");
 const old=planGeom624(s,p);
 s.desks=q.desks.slice();
 for(const k of planFields624){if(q[k]===undefined)delete s[k];else s[k]=copy(q[k]);}
 s.plans624={id:q.id,name:q.name,others:[...p.others.filter(x=>x.id!==id),old]};
}
function renamePlan624(s,raw){
 assertPlanIdle624(s);const p=planSet624(s),name=newPlanName624(s,raw,p.id);
 if(p.id===CLASS_PLAN624)throw Error("Le plan de classe conserve son nom.");
 s.plans624={...p,name};
}
function removePlan624(s,id){
 assertPlanIdle624(s);const p=planSet624(s);
 if(s.star45===id)delete s.star45;
 if(id===CLASS_PLAN624||id===p.id||!p.others.some(x=>x.id===id))throw Error("Tu ne peux retirer qu’un plan secondaire inactif.");
 s.plans624={...p,others:p.others.filter(x=>x.id!==id)};
}
function addToOtherPlans624(s,id){
 for(const p of planSet624(s).others){
  let j=p.desks.indexOf(0);
  if(j===-1&&p.free750){addFreeDesk750(p,id);continue}
  if(j===-1){
   if(p.desks.length>=84)throw Error("Libère d’abord une place dans « "+p.name+" ». Aucun code n’a été ajouté.");
   j=p.desks.length;p.desks.push(...Array(7).fill(-1));
  }
  p.desks[j]=id;
 }
}
function removeFromOtherPlans624(s,id){
 for(const p of planSet624(s).others)p.desks=p.desks.map(v=>v===id?0:v);
}

/* Un retrait vise un compteur par identifiant, jamais un rang ni un intitulé. */
const recallHead626=e=>JSON.stringify([e.id,e.scene,e.activity,e.from,e.to,e.at]);
const recallKey626=(id,p)=>id+"~"+p;
function validRecallVoids626(s,ids){
 const list=s.recallVoids626;
 if(!Array.isArray(list)||list.length>4800)return false;
 const active=new Map((s.deferred||[]).map(e=>[e.id,e])),heads=new Map(),keys=new Set();
 for(const x of list){
  if(!x||typeof x.retro!=="boolean"||!x.entry||!time(x.withdrawn)||x.withdrawn<x.entry.at||
     (x.entry?.paper79!==undefined&&!paperOK79(x.entry.paper79))||!validRecall(x.entry,{...s,retro65:x.retro||undefined},ids)||x.entry.values.length!==1||
     (x.retro&&(s.end===null||s.windows.length||s.events.length||x.entry.from<s.start||x.entry.to>s.end)))return false;
  const [p]=x.entry.values[0], k=recallKey626(x.entry.id,p),head=recallHead626(x.entry), e=active.get(x.entry.id);
  if(keys.has(k)||heads.has(x.entry.id)&&heads.get(x.entry.id)!==head||
    e&&(recallHead626(e)!==head||e.values.some(([i])=>i===p)))return false;
  keys.add(k);heads.set(x.entry.id,head);
 }
 return true;
}
function changeRecall626(record, pack, sameDayRecords, at=Date.now()){
 if(!pack||record.id!==pack.session||record.day!==pack.day||!safeId(pack.entry)||!count(pack.pupil,1,1e8)||!count(pack.value,0,99)||typeof pack.restore!=="boolean")throw Error("La sélection a changé. Rien n’a été modifié.");
 const x=copy(record), list=x.deferred||[],e=list.find(v=>v.id===pack.entry);
 const removed=x.recallVoids626||[],q=removed.find(y=>y.entry.id===pack.entry&&y.entry.values[0][0]===pack.pupil);
 if(pack.restore){
  if(!q||q.entry.values[0][1]!==pack.value)throw Error("Ce relevé retiré n’est plus disponible.");
  checkRecallArchives617(sameDayRecords,{d:x.day,from:q.entry.from,to:q.entry.to,items:[{scene:q.entry.scene,values:q.entry.values}]});
  if(e)e.values.push(...q.entry.values);else list.push(q.entry);
  x.deferred=list;
  if(q.retro)x.retro65=true;
  const keep=removed.filter(y=>y!==q);
  if(keep.length)x.recallVoids626=keep;else delete x.recallVoids626;
 }else{
  const v=e?.values.find(y=>y[0]===pack.pupil);
  if(!v||v[1]!==pack.value||q)throw Error("Ce relevé a changé depuis son affichage.");
  x.recallVoids626=[...removed,{retro:x.retro65===true,entry:{...e,values:[v.slice()]},withdrawn:Math.max(at,e.at)}];
  e.values=e.values.filter(y=>y[0]!==pack.pupil);
  x.deferred=list.filter(y=>y.values.length);
  if(!x.deferred.length)delete x.retro65;
 }
 if(!validSession(x))throw Error("Relevé incohérent ou limite atteinte : l’original est conservé.");
 return x;
}

function agendaMerge63(old,rows){
 if(!agendaValid63(rows))throw Error("Emploi du temps invalide.");
 const key=r=>r.date||"jour"+r.weekday;
 const replace=new Set(rows.map(key)), result=[...(old||[]).filter(r=>!replace.has(key(r))),...rows];
 if(!agendaValid63(result))throw Error("L’emploi du temps est limité à 250 lignes. Retire quelques journées avant de réimporter.");
 return result;
}
function agendaBase68(s,d=day()){
 if(!agendaDate63(d))return [];
 const all=s.agenda63||[], wd=new Date(d+"T12:00:00Z").getUTCDay()||7;
 const fixed=all.filter(x=>x.date===d);
 return (fixed.length?fixed:all.filter(x=>x.weekday===wd)).slice().sort((a,b)=>a.from.localeCompare(b.from)||a.to.localeCompare(b.to));
}
function agendaEntries68(s,d=day()){
 const originals=agendaBase68(s,d),exceptions=(s.exceptions68||[]).filter(x=>x.day===d);
 const map=new Map(exceptions.map(x=>[occurrenceKey68(x.original),x]));
 const seen=new Set(),rows=originals.map(source=>{
   const key=occurrenceKey68(source),patch=map.get(key);seen.add(key);return {source,patch,current:patch?patch.replacement:source};
 });
 for(const patch of exceptions)if(!seen.has(occurrenceKey68(patch.original)))rows.push({source:patch.original,patch,current:null,detached:true});
 return rows;
}
function agendaFor63(s,d=day()){
 return agendaEntries68(s,d).map(x=>x.current).filter(Boolean).sort((a,b)=>a.from.localeCompare(b.from)||a.to.localeCompare(b.to));
}
function setException68(s,d,source,replacement,remove=false){
 if(!agendaDate63(d)||!source)throw Error("Choisis un créneau précis.");
 const key=occurrenceKey68(source);
 const present=agendaBase68(s,d).some(row=>occurrenceKey68(row)===key);
 if(!remove&&!present)throw Error("Ce créneau a changé dans l’emploi du temps. Rouvre la journée.");
 const next=(s.exceptions68||[]).filter(x=>x.day!==d||occurrenceKey68(x.original)!==key);
 if(!remove)next.push({day:d,original:copy(source),replacement:replacement===null?null:copy(replacement)});
 if(!validExceptions68(next))throw Error("Vérifie la date, les heures et l’intitulé. L’emploi du temps n’a pas changé.");
 s.exceptions68=next;
}
function agendaAt63(d,hm){
 if(!agendaDate63(d)||!agendaHour63(hm))return NaN;
 const [h,m]=hm.split(":").map(Number);return +new Date(d+"T12:00:00").setHours(h,m,0,0);
}
const validAgendaCohort624=(s,id)=>id==="tous"||(["CE1","CE2"].includes(id)?s.codes.some(c=>c.level===id):groupList(s).some(g=>g.id===id));
function agendaCohortCandidates624(s,group){
 if(!group)return [];
 const n=activityKey(group), builtin=({"tous":"tous","toute la classe":"tous","classe entiere":"tous","ce1":"CE1","ce2":"CE2"})[n];
 const ids=builtin&&validAgendaCohort624(s,builtin)?[builtin]:[];
 return ids.concat(groupList(s).filter(g=>activityKey(g.name)===n).map(g=>g.id));
}
function agendaCohort63(s,group){
 const options=agendaCohortCandidates624(s,group);
 return options.length===1?options[0]:null;
}
function applyAgenda63(s,r,t=Date.now(),explicitCohort){
 const place=r.place,disc=r.discipline||knownSubject55(r.activity), resolved=explicitCohort??agendaCohort63(s,r.group);
 if(explicitCohort!==undefined&&!validAgendaCohort624(s,explicitCohort))throw Error("Ce groupe n’est plus disponible.");
 if(r.group&&!resolved)throw Error("Groupe prévu introuvable ou ambigu. Choisis le groupe avant de changer de séance.");
 const cohort=resolved||s.cohort;
 const navigation={place,mode:place==="classe"?(s.place==="classe"?s.mode:s.classContext?.mode||"plan"):"grille",phase:place==="couloir"?4:0,
  activity:r.activity,discipline:disc,cohort,moment:""};
 if(s.place==="classe"&&place!=="classe")navigation.classContext={activity:s.activity||"",discipline:s.discipline||"",phase:s.phase,mode:s.mode};
 if(Object.entries(navigation).some(([k,val])=>JSON.stringify(s[k]??"")!==JSON.stringify(val)))change(s,navigation,t);
}
function applyImportedGroups63(s,rows){
 const old=groupList(s),keys=new Set(old.map(x=>activityKey(x.name)));
 if(old.length+rows.length>16)throw Error("Seize groupes personnalisés maximum. Aucun groupe n’a été importé.");
 for(const row of rows){
  const k=activityKey(row.name);
  if(keys.has(k))throw Error("Le groupe « "+row.name+" » existe déjà. Renomme-le dans le fichier : rien n’est écrasé.");
  keys.add(k);
  reviseGroup(s,null,row.name,row.ids,Date.now(),row.subject,row);
 }
}

function makeStore(fm,base,folder="lucioles-v4",seed=null,expected630=false){
 const root=fm.joinPath(base,folder);if(!fm.fileExists(root))fm.createDirectory(root,true);
 const pair=[0,1].map(n=>fm.joinPath(root,"etat-"+n+".json"));
 const gate626=writeGate626(fm,root,"ecritures-626");
 function read(p){try{return fm.fileExists(p)?JSON.parse(fm.readString(p)):null;}catch(e){return null;}}
 function write(p,value){
  const raw=JSON.stringify(value);
  fm.writeString(p,raw);
  // Une indisponibilité ponctuelle de la lecture ne doit pas provoquer
  // une seconde écriture. Une seule relecture supplémentaire, à l’identique.
  for(let i=0;i<2;i++)try{if(fm.readString(p)===raw)return;}catch(_){}
  throw Error("La copie locale n’a pas pu être vérifiée.");
 }
 const archivePath=(run,key)=>fm.joinPath(root,"a-"+run+"-"+key+".json");
 const physicalKey631=x=>x.storageKey631??x.id;
 const validMeta=m=>m&&valid(m.state)&&Array.isArray(m.index)&&m.index.length<=1800&&m.index.every(x=>x&&isDay(x.day)&&safeId(x.id)&&(x.storageKey631===undefined||safeId(x.storageKey631))&&(x.activities===undefined||(Array.isArray(x.activities)&&x.activities.length<=32&&x.activities.every(validActivity))))&&uniq(m.index.map(x=>x.id))&&uniq(m.index.map(physicalKey631))&&Array.isArray(m.legacy)&&m.legacy.length<=3;
 function validSlot625(m){try{return !!validMeta(m);}catch(_){return false;}}
 // Lire et valider chaque état une fois à l’ouverture. Chaque vérification de
 // concurrence relit toujours les deux emplacements depuis le disque.
 // Entre les contrôles d’une même écriture, toujours relire les deux fichiers.
 // Ne réutiliser une validation que si la chaîne intégrale est restée identique.
 function slot632(p,i,cache){
  try{
   if(!fm.fileExists(p))return null;
   const raw=fm.readString(p);
   if(typeof raw!=="string")return null;
   if(cache&&cache[i]?.raw===raw)return cache[i].value;
   const m=JSON.parse(raw),value=validSlot625(m)?m:null;
   if(cache)cache[i]={raw,value};
   return value;
  }catch(_){return null;}
 }
 function newest(atOpen630=false,cache=null){
  const slots=pair.map((p,i)=>({m:slot632(p,i,cache),i})).filter(x=>x.m).sort((a,b)=>b.m.state.rev-a.m.state.rev);
  const best=slots[0];
  if(atOpen630&&best)best.recovered630=pair.some((p,i)=>!slots.some(x=>x.i===i)&&fm.fileExists(p));
  return best;
 }
 const saved=newest(true);let meta=saved?.m||{state:seed||init(),index:[],legacy:[]},slot=saved?.i??-1,blocked=!saved&&(expected630||pair.some(p=>fm.fileExists(p))||
  (!folder.startsWith("interactions-essai-")&&typeof fm.listContents==="function"&&fm.listContents(root).some(x=>x.startsWith("a-")&&x.endsWith(".json"))));
 let fallback625=!!saved?.recovered630;
 function preserveBadSlot625(p){
  const raw=fm.readString(p);
  if(typeof raw!=="string")throw Error("Fichier illisible impossible à préserver. Aucune réécriture.");
  let dest;do{dest=fm.joinPath(root,"illisible-"+id4()+".txt");}while(fm.fileExists(dest));
  fm.writeString(dest,raw);
  if(fm.readString(dest)!==raw)throw Error("Impossible de vérifier la copie du fichier illisible. Aucune réécriture.");
 }
 function indexRecord(s,storageKey631){const activities=[...new Set([...s.windows.map(w=>w.activity),...(s.deferred||[]).map(d=>d.activity)].filter(Boolean))].slice(0,32);return {day:s.day,id:s.id,...(storageKey631?{storageKey631}:{}),...(activities.length?{activities,directTitles60:[...new Set(s.windows.map(w=>w.activity).filter(Boolean))].slice(0,32),recallTitles60:[...new Set((s.deferred||[]).map(d=>d.activity).filter(Boolean))].slice(0,32)}:{})};}
 function archiveRead(x){const s=read(archivePath(meta.state.run,physicalKey631(x)));if(!validSession(s)||s.end===null||s.id!==x.id||s.day!==x.day)throw Error("Une archive est illisible. Les autres données sont conservées.");return s;}
 function assertFresh631(cache=null){
  const found=newest(false,cache);if((!found&&slot>=0)||(found&&JSON.stringify(found.m)!==JSON.stringify(meta)))throw Error("Ferme l’autre fenêtre Interactions et relance.");
 }
 // Never stage an archive under the logical key, or over a file another window can read.
 function stageArchive631(run,a){
  let key;do{key="v631-"+id4();}while(fm.fileExists(archivePath(run,key)));
  write(archivePath(run,key),a);return indexRecord(a,key);
 }
 function commit(next,recovery=false){
  if(blocked&&!recovery)throw Error("Données locales illisibles. Utilise Restaurer dans Fichiers.");
  if(next.state!==meta.state&&next.state.rev)stamp79(next.state,meta.state);
  if(!recovery&&next.state!==meta.state&&next.state.ix79?.book&&next.state.ix79.book===meta.state.ix79?.book){
   const keep=new Set(next.index.map(x=>x.id));if(next.state.live)keep.add(next.state.live.id);
   const id=next.state.ix79.revision;
   for(const x of [...meta.index,...meta.state.live?[meta.state.live]:[]])if(!keep.has(x.id))next.state.ix79.gone.push(["session",x.id,id]);
   next.state.ix79.gone=next.state.ix79.gone.slice(-512);
  }
  if(!validMeta(next))throw Error("État invalide.");
  const cache632=[],verify632=()=>assertFresh631(cache632);
  verify632();
  const i=slot===0?1:0,p=pair[i];
  const damaged=!blocked&&fm.fileExists(p)&&!slot632(p,i,cache632);
  if(damaged)preserveBadSlot625(p);
  if(!recovery&&(fallback625||damaged||meta.state.metadataRecovery625))next={...next,state:{...next.state,metadataRecovery625:true}};
  gate626.commit(slot<0?"initial":meta.state.run+"-"+meta.state.rev,next,verify632,()=>write(p,next));
  meta=next;slot=i;blocked=false;fallback625=false;
 }
 function getRecovery57(key="resetCopy57"){
  if(!safeId(meta[key]))return null;
  const p=fm.joinPath(root,"avant-remise-a-zero-"+meta[key]+".json");
  return fm.fileExists(p)?p:null;
 }
 return {
  get speechCopyAvailable58(){return !!getRecovery57("speechCopy58");},
  exportSpeech58(){const p=getRecovery57("speechCopy58");if(!p)throw Error("Aucune copie avant nettoyage.");const raw=fm.readString(p);parse4(raw);return raw;},
  speechPreview58(){
   if(blocked)throw Error("Restaure d’abord une sauvegarde.");
   const byDay=new Map();
   for(const a of [...meta.index.map(archiveRead),meta.state.live].filter(Boolean)){
    const rows=speech58(a);if(!rows.length)continue;
    const line=byDay.get(a.day)||{day:a.day,total:0,cancelled:0};
    line.total+=rows.length;line.cancelled+=rows.filter(e=>e.cancel).length;
    byDay.set(a.day,line);
   }
   return {rev:meta.state.rev,run:meta.state.run,days:[...byDay.values()].sort((a,b)=>b.day.localeCompare(a.day))};
  },
  cleanSpeech58(run,rev,days){
   if(blocked||run!==meta.state.run||rev!==meta.state.rev)throw Error("Le carnet a changé. Refais l’aperçu avant de recommencer.");
   if(!Array.isArray(days)||!days.length||days.length>1801||!days.every(isDay)||!uniq(days))throw Error("Choisis les jours de test à nettoyer.");
   const sessions=meta.index.map(archiveRead), hasDay=new Set([...sessions,meta.state.live].filter(x=>speech58(x).length).map(x=>x.day));
   if(!days.every(d=>hasDay.has(d)))throw Error("La sélection a changé. Refais l’aperçu.");
   const chosen=new Set(days);
   const raw=backup4(meta.state,sessions,meta.legacy);parse4(raw);
   const id=id4(),dest=fm.joinPath(root,"avant-remise-a-zero-"+id+".json");
   fm.writeString(dest,raw);
   if(fm.readString(dest)!==raw)throw Error("La copie privée n’a pas pu être vérifiée. Le journal est conservé.");
   const st=copy(meta.state);
   if(st.live&&chosen.has(st.live.day)&&speech58(st.live).length){
    st.live=withoutSpeech58(st.live);
    if(!st.live.windows.length&&!st.live.events.length&&!st.live.deferred?.length&&!st.live.recallVoids626?.length)st.live=null;
   }
   st.run=id4();st.rev++;
   const use=sessions.map(x=>chosen.has(x.day)?withoutSpeech58(x):x).filter((x,i)=>x===sessions[i]||x.windows.length||x.events.length||x.deferred?.length||x.recallVoids626?.length);
   assertFresh631();
   const index=use.map(x=>{if(!validSession(x))throw Error("Séance incohérente. Le journal est conservé.");return stageArchive631(st.run,x);});
   commit({...meta,state:st,index,speechCopy58:id});
   return copy(st);
  },
  get resetCopyAvailable57(){return !!getRecovery57();},
  exportReset57(){const p=getRecovery57();if(!p)throw Error("Aucune copie avant remise à zéro.");const raw=fm.readString(p);parse4(raw);return raw;},
  resetObservations57(run,rev){
   if(blocked||run!==meta.state.run||rev!==meta.state.rev)throw Error("Le carnet a changé. Vérifie-le avant de recommencer.");
   if(!meta.state.live&&!meta.index.length&&!meta.legacy.length)throw Error("Il n’y a aucun relevé à vider.");
   const raw=backup4(meta.state,meta.index.map(archiveRead),meta.legacy);
   parse4(raw);
   const id=id4(),dest=fm.joinPath(root,"avant-remise-a-zero-"+id+".json");
   fm.writeString(dest,raw);
   if(fm.readString(dest)!==raw)throw Error("La copie privée n’a pas pu être vérifiée. Le journal est conservé.");
   const st=copy(meta.state);
   Object.assign(st,{run:id4(),rev:st.rev+1,live:null,absent:[]});
   commit({state:st,index:[],legacy:[],resetCopy57:id,...(meta.speechCopy58?{speechCopy58:meta.speechCopy58}:{})});
   return copy(st);
  },
  get pending626(){return gate626.list(()=>pair.map(read).filter(validSlot625));},
  get held626(){return gate626.held();},
  exportPending626(name){
   const trace=gate626.raw(name),candidate=gate626.decode(name)?.next;
   if(!validSlot625(candidate))return {raw:trace,format:"trace"};
   try{
    const sessions=candidate.index.map(x=>{
     const a=read(archivePath(candidate.state.run,physicalKey631(x)));
     if(!validSession(a)||a.end===null||a.day!==x.day||a.id!==x.id)throw Error("Archive non disponible.");
     return a;
    });
    const raw=backup4(candidate.state,sessions,candidate.legacy);parse4(raw);return {raw,format:"backup"};
   }catch(_){return {raw:trace,format:"trace"};}
  },
  shelvePending626(name){if(!this.pending626.some(x=>x.name===name))throw Error("Écriture en attente introuvable.");gate626.shelve(name);},
  get recoveredState625(){return fallback625||meta.state.metadataRecovery625===true;},
  get initialized(){return slot>=0;},get revision632(){return meta.state.rev;},get run634(){return meta.state.run;},checkCurrent634:assertFresh631,get state(){return copy(meta.state);}, get index(){return copy(meta.index);},get legacy(){return copy(meta.legacy);},get blocked(){return blocked;},
  initialize(){if(slot===-1&&!blocked)commit(meta);},
  save(s){if(s.run!==meta.state.run||s.rev<=meta.state.rev)throw Error("Révision obsolète.");commit({...meta,state:s});},
  finish(at,review){
   if(blocked)throw Error("Restaure d’abord une sauvegarde.");
   assertFresh631();
   if(meta.index.length>=1800)throw Error("Limite d’archives atteinte. Sauvegarde tes données avant de créer un nouveau carnet.");
   const s=copy(meta.state),a=finish(s,at);if(!a)return s;
   if(review)a.review79=review;
   s.rev++;if(!validSession(a))throw Error("Séance incohérente.");
   const entry=stageArchive631(s.run,a);
   commit({...meta,state:s,index:[...meta.index,entry]});return copy(s);
  },
  amendRecall626(pack,at=Date.now()){
   if(blocked||!pack||pack.run!==meta.state.run||pack.rev!==meta.state.rev||!isDay(pack.day))throw Error("Le carnet a changé. Rouvre le relevé.");
   assertFresh631();
   const n=copy(meta.state);
   const archiveSlots=meta.index.filter(e=>e.day===pack.day);
   const records=[...archiveSlots.map(archiveRead),...(n.live?.day===pack.day?[n.live]:[])];
   const original=records.find(e=>e.id===pack.session);
   if(!original)throw Error("Séance introuvable. Aucun relevé n’a changé.");
   const changed=changeRecall626(original,pack,records,at);
   n.rev++;let index=meta.index;
   const wasLive=original===n.live;
   if(wasLive)n.live=changed;
   else{
    const entry=stageArchive631(n.run,changed);
    index=meta.index.map(e=>e.id===original.id?entry:e);
   }
   commit({...meta,state:n,index});
   return {state:copy(meta.state),archive:wasLive?null:changed};
  },
  saveTodayRecall617(pack,at=Date.now(),protect=true){
   if(blocked)throw Error("Restaure d’abord une sauvegarde.");
   if(!pack||pack.d!==day(at))throw Error("Le jour a changé. Ton brouillon est conservé.");
   assertFresh631();
   const n=todayRecall617(meta.state,meta.index.filter(e=>e.day===pack.d).map(archiveRead),pack,at,protect);
   n.rev++;commit({...meta,state:n});return copy(n);
  },
  rollRecall68(pack,at=Date.now(),protect=true){
   if(blocked)throw Error("Restaure d’abord une sauvegarde.");
   assertFresh631();
   if(meta.index.length>=1800)throw Error("Limite d’archives atteinte. Rien n’a été enregistré.");
   const {state:n,archive}=rollTodayRecall68(meta.state,pack,at,protect);
   checkRecallArchives617(meta.index.filter(e=>e.day===pack.d).map(archiveRead),pack);
   const entry=stageArchive631(n.run,archive);
   n.rev++;commit({...meta,state:n,index:[...meta.index,entry]});return copy(n);
  },
  appendPastRecall65(pack,at=Date.now(),protect=true){
   if(blocked)throw Error("Restaure d’abord une sauvegarde.");
   assertFresh631();
   if(meta.index.length>=1800)throw Error("Limite d’archives atteinte. Sauvegarde tes données avant de créer un nouveau carnet.");
   const n=copy(meta.state);
   const report=pastRecall65(n,meta.index.filter(e=>e.day===pack.d).map(archiveRead),pack,at,protect);
   attach635(n,pack);const entry=stageArchive631(n.run,report);
   n.rev++;commit({...meta,state:n,index:[...meta.index,entry]});return copy(n);
  },
  import3(o){if(meta.state.v3||meta.state.live||meta.index.length)throw Error("Import réservé à un carnet V4 encore vide.");const d=fromThree(meta.state,o);d.next.rev++;commit({state:d.next,index:[],legacy:d.legacy});return copy(d.next);},
  day(key){return meta.index.filter(x=>x.day===key).map(archiveRead);},
  all(){return meta.index.map(archiveRead);},
  backupReadable621(){
   if(blocked)throw Error("Restaure d’abord une sauvegarde.");
   assertFresh631();
   const state=copy(meta.state),sessions=[], gaps=new Map((state.archiveGaps621||[]).map(x=>[x.day+"/"+x.id,x]));
   for(const entry of meta.index){
    const gapKey=entry.day+"/"+entry.id;
    try{sessions.push(archiveRead(entry));gaps.delete(gapKey);}
    catch(_){gaps.set(gapKey,{day:entry.day,id:entry.id});}
   }
   assertFresh631();
   if(gaps.size)state.archiveGaps621=[...gaps.values()];else delete state.archiveGaps621;
   if(fallback625)state.metadataRecovery625=true;
   const raw=backup4(state,sessions,meta.legacy);parse4(raw);
   return {raw,gaps:state.archiveGaps621||[],size:sessions.length};
  },
  canRestorePartial621(){
   const s=meta.state;
   if(blocked||fallback625||s.rev!==0||meta.index.length||meta.legacy.length||meta.resetCopy57||meta.speechCopy58)return false;
   const blank=fresh(s.codes.length);blank.run=s.run;if(s.ix79)blank.ix79=copy(s.ix79);
   return JSON.stringify(s)===JSON.stringify(blank);
  },
  async seedFiction628(d,yieldUI,stillOpen=()=>true){
   if(slot>=0||blocked||meta.index.length||!root.includes("/interactions-essai-24-donnees"))throw Error("L’installation d’un exemple est réservée à un carnet d’essai neuf.");
   if(!valid(d.state)||!Array.isArray(d.sessions)||d.sessions.length>1800||!d.sessions.every(x=>validSession(x)&&x.end!==null)||!uniq(d.sessions.map(x=>x.id)))throw Error("Carnet fictif incohérent.");
   const s=copy(d.state);s.run=id4();s.rev=meta.state.rev+1;stamp79(s,null,true);
   assertFresh631();
   const index=[];
   try{
   for(let i=0;i<d.sessions.length;i++){
    if(i%5===0){await yieldUI();if(!stillOpen())throw Error("Fenêtre fermée avant l’ouverture de l’essai.");assertFresh631();}
    index.push(stageArchive631(s.run,d.sessions[i]));
   }
   if(!stillOpen())throw Error("Fenêtre fermée avant l’ouverture de l’essai.");
   }catch(error){
    // Seuls les nouveaux fichiers de cette tentative, avant toute publication de l’index.
    for(const entry of index){
     try{
      const path=archivePath(s.run,entry.storageKey631);
      if(fm.fileExists(path)&&read(path)?.id===entry.id)fm.remove(path)
     }catch(_){}
    }
    throw error
   }
   commit({state:s,index,legacy:[]},true);
  },
  restore(d){
   if(d.state.archiveGaps621&&!this.canRestorePartial621())throw Error("Ouvre un nouveau carnet vide avant de restaurer cette copie partielle.");
   const s=copy(d.state);s.run=id4();s.rev=meta.state.rev+1;stamp79(s,null,true);
   if(current(s))closeInterruptedWindow60(s);
   if(blocked)for(const p of pair)if(fm.fileExists(p))preserveBadSlot625(p);
   assertFresh631();
   const index=d.sessions.map(a=>stageArchive631(s.run,a));
   commit({state:s,index,legacy:d.legacy,...(meta.resetCopy57?{resetCopy57:meta.resetCopy57}:{}),...(meta.speechCopy58?{speechCopy58:meta.speechCopy58}:{})},true);return copy(s);
  }
 };
}

// Ne faire franchir à l’interface que les données autorisées, jamais le journal source.
function classSource637(text){
 let d;
 try{d=parse4(text.replace(/^\uFEFF/,""));}
 catch(_){throw Error("Fichier incompatible ou incomplet. Choisis la sauvegarde JSON de « Sauvegarder le journal », pas le CSV.");}
 const src=d.state;
 const codes=src.codes.map(({id,name,level})=>({id,name,level,group:""}));
 const plans=plansAvailable624(src).map(q=>planGeom624(q,q));
 const data={codes,plans,partial:!!src.archiveGaps621};
 const visible=orderCodes715(src).map(c=>c.id);
 if(src.order715==="code")data.order715="code";
 else if(Array.isArray(src.order715)||visible.some((id,i)=>codes[i].id!==id))data.order715=visible;
 return data;
}
function classSeed637(data,levels,which){
 if(!data||!validCodes(data.codes)||typeof levels!=="boolean"||!["base","all","none"].includes(which))throw Error("Sélection invalide. Rouvre la sauvegarde.");
 const n=fresh(data.codes.length);
 const ids=new Map(data.codes.map((c,i)=>[c.id,i+1]));
 if(data.order715==="code")n.order715="code";
 else if(Array.isArray(data.order715))n.order715=data.order715.map(id=>ids.get(id));
 for(const [i,c] of data.codes.entries()){
  n.codes[i].name=c.name;
  if(levels)n.codes[i].level=c.level;
 }
 if(which!=="none"){
  if(!Array.isArray(data.plans)||!count(data.plans.length,1,8)||data.plans[0]?.id!==CLASS_PLAN624)throw Error("Plan de classe introuvable.");
  const plans=(which==="all"?data.plans:data.plans.slice(0,1)).map(q=>{
   if(!planRef624(q)||!validDesks(q.desks,[...ids.keys()])||!validFree750(q))throw Error("Les places ne correspondent pas aux codes.");
   const p=planGeom624(q,q);
   p.desks=p.desks.map(x=>x>0?ids.get(x):x);
   return p;
  });
  const primary=plans[0];
  n.desks=primary.desks;
  for(const field of planFields624)if(primary[field]!==undefined)n[field]=primary[field];
  if(plans.length>1)n.plans624={id:CLASS_PLAN624,name:"Plan de classe",others:plans.slice(1).map(p=>({...p,id:id4()}))};
 }
 if(!valid(n))throw Error("Plan incompatible. Le carnet actuel est conservé.");
 return n;
}
function localCatalog(fm,base){
 const paths=[0,1].map(n=>fm.joinPath(base,"interactions-carnets-"+n+".json"));
 const gate626=writeGate626(fm,base,"ecritures-carnets-626");
 function read(p){try{return fm.fileExists(p)?JSON.parse(fm.readString(p)):null;}catch(e){return null;}}
 const ver=x=>x&&count(x.rev,0,1e9)&&Array.isArray(x.books)&&x.books.length>=1&&x.books.length<=24&&x.books[0]?.id==="principal"&&x.books.every(b=>b&&safeId(b.id)&&validLabel(b.name))&&uniq(x.books.map(b=>b.id))&&x.books.some(b=>b.id===x.active)&&validDisplay(x.display);
 const newest=()=>paths.map((p,i)=>({x:read(p),i})).filter(o=>ver(o.x)).sort((a,b)=>b.x.rev-a.x.rev)[0];
 const saved=newest(),broken=!saved&&paths.some(p=>fm.fileExists(p));
 const recovered630=!!saved&&paths.some(p=>fm.fileExists(p)&&!ver(read(p)));
 const nameKey630=t=>t.trim().normalize("NFC").toLocaleLowerCase("fr").replace(/\s+/g," ");
 function checkName630(name,except=null){
  if(!validLabel(name))throw Error("Nom de carnet de 1 à 30 caractères.");
  if(cat.books.some(b=>b.id!==except&&nameKey630(b.name)===nameKey630(name)))throw Error("Ce nom de carnet est déjà utilisé. Choisis un nom distinct.");
  if(!except&&cat.books.length>=24)throw Error("Maximum de 24 carnets.");
 }
 let cat=saved?.x||{rev:0,active:"principal",books:[{id:"principal",name:"Ma classe"}],display:displayDefault()},slot=saved?.i??-1;
 function checkCurrent637(){
  const found=newest();
  if((!found&&slot>=0)||(found&&JSON.stringify(found.x)!==JSON.stringify(cat)))throw Error("La liste des carnets a changé dans une autre fenêtre. Reviens à la fenêtre active.");
 }
 function save(fn){
  if(broken)throw Error("Le répertoire des carnets est illisible. Le carnet principal reste disponible.");
  const check=checkCurrent637;
  check();const n=copy(cat);fn(n);n.rev++;
  if(!ver(n))throw Error("Répertoire des carnets invalide.");
  const i=slot===0?1:0,raw=JSON.stringify(n);
  gate626.commit(slot<0?"initial":"revision-"+cat.rev,n,check,()=>{
   if(fm.fileExists(paths[i])&&!ver(read(paths[i]))){
    const original=fm.readString(paths[i]);let dest;
    if(typeof original!=="string")throw Error("Le répertoire endommagé ne peut pas être copié.");
    do{dest=fm.joinPath(base,"repertoire-illisible-"+id4()+".txt");}while(fm.fileExists(dest));
    fm.writeString(dest,original);
    if(fm.readString(dest)!==original)throw Error("La copie du répertoire n’a pas pu être vérifiée.");
    check();
   }
   fm.writeString(paths[i],raw);
   if(fm.readString(paths[i])!==raw)throw Error("Le répertoire n’a pas pu être vérifié.");
  });
  cat=n;slot=i;
 }
 function folder(id){return "interactions-classe-"+id;}
 return {
  get state(){return copy(cat);},get broken(){return broken;},get recovered630(){return recovered630;},checkName630,checkCurrent637,
  get pending626(){return gate626.list(()=>paths.map(read).filter(ver));},
  get held626(){return gate626.held();},
  exportPending626(name){return {raw:gate626.raw(name),format:"trace"};},
  shelvePending626(name){if(!this.pending626.some(x=>x.name===name))throw Error("Écriture de réglages introuvable.");gate626.shelve(name);},

  store(id=cat.active){
   if(!cat.books.some(b=>b.id===id))throw Error("Carnet inconnu.");
   const target=makeStore(fm,base,folder(id),null,id!=="principal"||slot>=0||broken);
   if(id==="principal"&&!target.initialized&&!target.blocked&&!target.pending626.length){
    const previous=makeStore(fm,base);
    if(previous.blocked)throw Error("Le journal V4 précédent est illisible. Il est conservé ; rouvre la version précédente pour restaurer sa sauvegarde.");
    if(previous.initialized){
     const state=previous.state;if(previous.recoveredState625)state.metadataRecovery625=true;
     const verified=parse4(backup4(state,previous.all(),previous.legacy));
     target.restore(verified);
    }else target.initialize();
   }
   return target;
  },
  select(id){if(id!==cat.active)save(n=>n.active=id);},
  display(d){if(!validDisplay(d))throw Error("Réglage d’affichage invalide.");save(n=>{n.display=d;});},
  rename(name){
   name=String(name).trim();checkName630(name,cat.active);
   save(n=>n.books.find(b=>b.id===n.active).name=name);
  },
  create(name,count,initial637=null){
   name=String(name).trim();checkName630(name);
   const id=id4(),seed=initial637||fresh(count);stamp79(seed,null,true);
   if(!valid(seed)||fm.fileExists(fm.joinPath(base,folder(id)))||cat.books.some(q=>q.id===id))throw Error("Création interrompue. Réessaie.");
   try{
   const s=makeStore(fm,base,folder(id),seed);s.initialize();
   s.checkCurrent634();
   if(!s.initialized||s.blocked||s.pending626.length||JSON.stringify(s.state)!==JSON.stringify(seed)||s.index.length||s.legacy.length)throw Error("Le nouveau carnet n’a pas pu être vérifié.");
   save(n=>{n.books.push({id,name});n.active=id;});return s;
   }catch(fault){
    // Retirer uniquement les fichiers du tout premier état, non référencé.
    // Ne jamais supprimer un dossier, ni une révision incertaine.
    try{
     if(initial637&&typeof fm.remove==="function"&&typeof fm.listContents==="function"&&
      paths.every(p=>!fm.fileExists(p)||!fm.readString(p).includes(id))&&!this.pending626.length){
      const root=fm.joinPath(base,folder(id)),q=fm.joinPath(root,"ecritures-626");
      const files=fm.fileExists(q)?fm.listContents(q).filter(k=>/^pending626-initial-[a-z0-9-]+[.]json$/.test(k)).map(k=>fm.joinPath(q,k)):[];
      const first=fm.joinPath(root,"etat-0.json");
      if(fm.fileExists(first))files.push(first);
      for(const path of files){
       const o=JSON.parse(fm.readString(path)),meta=path===first?o:o.next;
       if(meta?.state?.run===seed.run&&meta.state.rev===0&&JSON.stringify(meta.state)===JSON.stringify(seed))fm.remove(path);
      }
     }
    }catch(_){}
    throw fault;
   }
  }
 };
}

function makeTrialStore(fm,base){
 const seed=fresh(12);seed.codes.forEach((c,i)=>{c.name="X"+pad(i+1);c.level=i<6?"CE1":"CE2";});
 const result=makeStore(fm,base,"interactions-essai-isole",seed);result.initialize();return result;
}

function trialPeriods69(ref=Date.now()){
 const mon=new Date(ref);mon.setHours(12,0,0,0);mon.setDate(mon.getDate()-(mon.getDay()+6)%7);
 const shift=n=>{const d=new Date(mon);d.setDate(d.getDate()+n);return day(+d);};
 return [{id:'p1',label:'Période 1',from:shift(-70),to:shift(-38)},{id:'p2',label:'Période 2',from:shift(-35),to:shift(-3)}];
}
function trialData69(withHistory=true,ref=Date.now()){
 const s=fresh(24);s.desks=init().desks.slice();s.desks[32]=24;
 for(const [i,c] of s.codes.entries()){c.name='X'+pad(i+1);c.level=i<12?'CE1':'CE2';c.group=i%4<2?'F':'G';}
 reviseGroup(s,null,'Atelier fictif A',[1,2,3,7,8,13],ref,'Français');
 reviseGroup(s,null,'Atelier fictif B',[4,5,6,9,10,14],ref,'Français');
 const sessions=[];if(!withHistory)return {s,sessions};
 const at=(d,h=0)=>+new Date(d+'T09:00:00')+h*60000;
 const periods=trialPeriods69(ref);s.trialPeriods69=periods;
 const segs=[['parole','Français','Lecture',0,8],['parole','Mathématiques','Calcul',21,8],['aide','Français','Écriture',54,7],['parole','EPS','Relais',260,12],['rappel','EMC','Retour au calme',281,5]];
 for(const [pi,period] of periods.entries())for(let di=0;di<33;di++){
  if(![0,1,3].includes(di%7))continue;
  const d=new Date(Date.parse(period.from+'T12:00:00Z')+di*86400000).toISOString().slice(0,10);
  for(const [si,[scene,discipline,activity,offset,duration]] of segs.entries()){
   const start=at(d,offset),absent=di%3===0?[2+(di+si)%22]:[];
   change(s,{scene,discipline,activity,absent,cohort:si===2&&di%2===0?'CE1':'tous',place:'classe',phase:si%2?1:2},start);openWindow(s,start);
   const allowed=current(s).present,k=scene==='parole'?5+(di+si+pi)%6:3+(di+si)%4;
   for(let j=0;j<k;j++){
    let p=allowed[(di*5+si*3+j*(pi+2))%allowed.length];
    if(scene==='parole'&&j<2&&allowed.includes(si===3?19:1))p=si===3?19:1;
    if(scene==='aide'&&j===0&&allowed.includes(4))p=4;
    if(scene==='rappel'&&j===0&&allowed.includes(20))p=20;
    capture(s,p,start+(5+20*j)*1000);
   }
   if(si===1&&di%3===0)undo(s);if(si===0&&di===0)flag(s,1,'X01 reformule une idée proposée par un autre élève.',start+230000);
   split(s,at(d,offset+duration),si===4&&di%3===0);
  }
  if(di%3===0){const t=at(d,370);saveRecall(s,{scene:'aide',activity:'Écriture',from:at(d,54),to:at(d,61),values:[[1,0],[4,2+pi]]},t,false);}
  sessions.push(finish(s,at(d,375)));
 }
 Object.assign(s,{absent:[],cohort:'tous',scene:'parole',discipline:'',activity:'',place:'classe',phase:0});
 return {s,sessions};
}
function makeTrial69(fm,base,kind='example'){
 if(kind==='example610')return makeEnhancedTrial610(fm,base);
 if(kind==='legacy')return makeTrialStore(fm,base);
 if(!['example','empty'].includes(kind))throw Error('Carnet d’essai inconnu.');
 const {s}=trialData69(false),store=makeStore(fm,base,kind==='example'?'interactions-essai-24-donnees69':'interactions-essai-24-vide69',s);
 if(store.initialized||store.blocked)return store;
 if(kind==='empty'){store.initialize();return store;}
 const seeded=trialData69(true);store.restore(parse4(backup4(seeded.s,seeded.sessions)));return store;
}

function readableExport69(d){
 if(!d||!isDay(d.from)||!isDay(d.to)||d.from>d.to||!Array.isArray(d.rows)||d.rows.length!==3||!count(d.voices,0,10000)||!count(d.present,0,10000)||d.voices>d.present)throw Error("La synthèse à exporter a changé.");
 const rows=d.rows.map(r=>{
  if(!r||(r.n!==null&&!count(r.n,0,100000000))||!count(r.ms,0,366*86400000)||(r.n===null&&r.ms!==0))throw Error("Une ligne de synthèse est invalide.");
  return r;
 });
 const dateFmt=x=>x.split("-").reverse().join("/");
 const title=d.from===d.to?dateFmt(d.from):dateFmt(d.from)+" au "+dateFmt(d.to);
 const observation=d.present?d.voices+" voix entendues parmi "+d.present+" élèves présents sur les plages de parole.":"Aucun effectif de parole observé dans cette sélection.";
 return '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Interactions · Bilan</title><style>body{margin:0;color:#142532;background:#f1f5f8;font:17px/1.5 system-ui,sans-serif}main{max-width:680px;margin:12px auto;padding:clamp(16px,5vw,36px);background:white;box-sizing:border-box}table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:10px 6px;border-bottom:1px solid #c8d3db}h1{line-height:1.15}aside{border-left:4px solid #295779;padding-left:12px}small{color:#3d5260}@media print{body{background:white}}</style><main><small>INTERACTIONS · SYNTHÈSE DU DIRECT</small><h1>Bilan des observations</h1><p>'+title+(d.subset630==="latest"?" · Dernière activité uniquement":d.subset630==="session"?" · Une seule séance":"")+'</p><aside>'+observation+'</aside><h2>Relevés et durées</h2><table><thead><tr><th>Type</th><th>Relevés</th><th>Temps en plage</th></tr></thead><tbody>'+rows.map((r,i)=>'<tr><th>'+["Parole","Aide","Rappel"][i]+'</th><td>'+(r.n===null?"—":r.n)+'</td><td>'+(r.n===null?"—":r.ms>0&&r.ms<60000?"&lt; 1 min":(Math.round(r.ms/6000)/10).toLocaleString("fr-FR")+" min")+'</td></tr>').join("")+'</tbody></table><p>— : non observé. 0 : aucun relevé saisi dans les plages observées.</p>'+(d.partial?'<p>La sélection contient des plages partielles ou en cours.</p>':'')+(d.declaredPartial711===true?'<p>Au moins une séance a été déclarée très partielle ou avec interruptions.</p>':'')+(d.filtered?'<p>Le bilan utilise la sélection filtrée affichée au moment de l’export.</p>':'')+'<p>Les saisies différées sont conservées à part. Ce fichier ne contient ni codes élèves, ni notes, ni plan, ni noms de séance. Les effectifs restent des données de classe : relis avant de partager.</p></main></html>';
}

// Année témoin entièrement fictive. Les semaines sont indicatives, sans zonage académique.
function annual48(ref=Date.now()){
 const {s,sessions}=trialData69(false,ref),clock=new Date(ref);
 // Premier lundi de septembre et quatre interruptions de deux semaines.
 const shift=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12);
 const monday=y=>{const sep=new Date(y,8,1,12);return shift(sep,(8-sep.getDay())%7)};
 let sep=monday(clock.getFullYear()-1);
 if(day(+shift(sep,43*7+4))>=day(+clock))sep=monday(clock.getFullYear()-2);
 const date=n=>day(+shift(sep,n)),at=(d,m=0)=>+new Date(d+'T09:00:00')+m*60000;
 const periods=[[0,7],[9,7],[18,6],[26,6],[34,10]];
 s.trialPeriods69=periods.map(([w,n],i)=>({id:"p"+(i+1),label:"Période "+(i+1),from:date(7*w),to:date(7*(w+n-1)+4)}));
 s.annual48=true;s.enhancedExample610=true;s.notes634=[];
 // Chaque trajectoire se lit dans les plages observées. Les intitulés décrivent des relevés.
 const fr="Français",ma="Mathématiques",sc="Questionner le monde",ar="Arts plastiques",mu="Musique",ep="EPS",em="EMC";
 const profiles=[
  ["Lecture à voix haute","Comparer la parole en français et en mathématiques sur les cinq périodes.",fr,[83,81,84,78,82]],
  ["Calcul mental","Comparer la participation en mathématiques entre septembre et juin.",ma,[4,18,40,65,84]],
  ["Mise en commun","Repérer la baisse des prises de parole en français à partir de la troisième période.",fr,[78,72,48,25,11]],
  ["Aides en écriture","Regarder les demandes d’aide en français puis les appuis associés aux réussites.",fr,[15,17,26,34,41]],
  ["Démarches de calcul","Comparer les prises de parole très fréquentes en mathématiques à celles des autres matières.",ma,[90,81,80,89,85]],
  ["Pratiques artistiques","Comparer les prises de parole en arts plastiques et en lecture.",ar,[68,80,72,85,79]],
  ["Nouvel atelier","En période 3, X07 passe de l’atelier A à l’atelier B. Comparer les relevés de lecture avant et après.",fr,[5,9,47,63,78]],
  ["Transitions","Examiner les rappels après la lecture en début et en fin d’année.",fr,[32,26,23,29,30]],
  ["Changement de groupe","Suivre le passage de l’atelier B vers l’atelier A en période 3, puis les prises de parole en français.",fr,[10,18,32,49,55]],
  ["Conseil de classe","Comparer les prises de parole en EMC et en mathématiques.",em,[75,69,82,73,81]],
  ["Pas de parole en lecture","Vérifier les zéros en français des deux premières périodes et les autres contextes observés.",fr,[0,0,9,22,36]],
  ["Absence prolongée","Comparer les jours de présence en période 3 aux autres périodes avant de lire les volumes.",ma,[36,39,38,40,37]],
  ["Sciences","Suivre les interventions en sciences et les demandes d’aide en mathématiques.",sc,[72,82,76,80,89]],
  ["Problèmes","Chercher le creux des prises de parole en mathématiques au milieu de l’année.",ma,[72,53,8,44,74]],
  ["Lecture et indices","Comparer les réussites en lecture et les évolutions de la prise de parole.",fr,[12,25,45,56,63]],
  ["Aide en mathématiques","Comparer les aides en mathématiques et les prises de parole dans cette matière.",ma,[15,23,38,44,50]],
  ["Sciences en progression","Comparer les prises de parole de la première et de la dernière période en sciences.",sc,[3,13,28,58,87]],
  ["Peu de relevés oraux","Rechercher les réussites et notes individuelles en complément des rares prises de parole.",ma,[1,2,3,2,2]],
  ["Jeux collectifs","Regarder la parole en EPS puis la comparer aux activités en classe.",ep,[84,86,80,86,88]],
  ["Organisation en EPS","Comparer les rappels pendant les jeux collectifs au début et à la fin de l’année.",ep,[34,42,38,44,40]],
  ["Écoute musicale","Comparer les prises de parole en musique et en lecture.",mu,[74,81,86,76,80]],
  ["Décrire une production","Comparer les relevés en arts plastiques selon la période.",ar,[5,16,43,60,85]],
  ["Participation régulière","Comparer la fréquence des prises de parole en mathématiques et en français.",ma,[44,47,45,45,46]],
  ["Conseil de classe","Observer l’évolution des prises de parole en EMC, puis les autres matières.",em,[2,14,39,62,83]]
 ];
 s.scenarios48=profiles.map(([title,hint],i)=>({id:i+1,title,hint}));
 const reading="Justifie avec un indice du texte",maths="Décompose un calcul";
 s.fav638=[reading,maths,"Change de stratégie","Se démarque","Reprend l’idée d’un camarade"];
 const [a,b]=s.groups.map(g=>g.id);
 const groups=(swap,t)=>{
  reviseGroup(s,a,"Atelier fictif A",[1,2,3,swap?9:7,8,13],t,fr,{criterion48:reading});
  reviseGroup(s,b,"Atelier fictif B",[4,5,6,swap?7:9,10,14],t,fr,{criterion48:"Se corrige en lisant"});
 };
 groups(false,at(date(0)));
 let seed=846198,serial=0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const sample=xs=>xs[Math.floor(rand()*xs.length)];
 const note=(id,t,text,extra={})=>{
  const links=id?[{key:"eleve:"+id,label:s.codes[id-1].name}]:[];
  s.notes634.push({id:id4(),at:t,edited:t,text,links,...extra});
 };
 const addWin=(w,id,criterion,d,t,pi,late=false,pin=false,atelier=null)=>{
  const event=!atelier&&!late&&w.scene==="parole"&&rand()<.52&&s.live.events.find(e=>e.w===w.id&&e.p===id&&e.kind==="observation"&&!e.cancel);
  const tries=!atelier&&serial%4===0?3:0,qual=!atelier&&!tries&&serial%13===0;
  const n=tries?Math.max(0,Math.min(tries,Math.floor(pi/2)+Math.floor(rand()*3))):1;
  const help=atelier?(pi<2?"Avec un camarade":"Seul"):rand()<(.18+.16*pi)?"Seul":sample(["Avec un outil","Avec un camarade","Avec l’enseignant"]);
  const r={late,event:event?.id||"",date:d,criterion,help,n,tries,qual,pin,intent:"",group:late?"":w.cohortId,place:late?"":w.place,plan:!late&&w.place==="classe"?"Plan de classe":"",activity:late?"":w.activity};
  if(!late){r.window47=w.id;r.session47=s.live.id}
  if(atelier)r.group48={id:atelier.id,name:atelier.name,planned48:atelier.members.slice(),present:w.present.slice()};
  const when=event?.at||t;
  note(id,when,criterion,{context635:[d,late?"Différé":"Direct",r.event?"Parole liée":"",r.activity,r.plan||r.place].filter(Boolean).join(" · "),win638:r});
  if(!atelier)serial++;
 };
 const side=[
  [sc,"Sciences","Compare deux observations"],[ep,"Jeux collectifs","Se démarque"],
  [ar,"Peinture","Décrit une production"],[em,"Conseil de classe","Reprend l’idée d’un camarade"],
  [sc,"Sciences","Compare deux observations"],[ep,"Jeux collectifs","Se démarque"],
  [mu,"Écoute musicale","Repère un instrument"],[em,"Conseil de classe","Reprend l’idée d’un camarade"]
 ];
 let week=0;
 for(const [pi,[base,weeks]] of periods.entries())for(let wi=0;wi<weeks;wi++,week++){
  for(const [di,delta] of [0,1,3,4].entries()){
   const d=date(7*(base+wi)+delta),index=week*4+di;
   const absent=s.codes.filter(c=>c.id===12&&pi===2&&wi>=1&&wi<=4||c.id!==12&&rand()<.027).map(c=>c.id);
   if(pi===2&&!wi&&!di){
    groups(true,at(d,-8));
    note(7,at(d,-5),"Ateliers de lecture modifiés. X07 rejoint l’atelier B et X09 rejoint l’atelier A.",{links:[7,9].map(p=>({key:"eleve:"+p,label:s.codes[p-1].name}))});
   }
   const [disc,activity,criterion]=side[index%8];
   const plan=[
    ["parole",fr,"Lecture",0,10,"tous",reading],
    ["parole",ma,di%2?"Résolution de problèmes":"Calcul mental",32,12,"tous",di%2?"Change de stratégie":maths],
    ["aide",di%2?ma:fr,di%2?"Résolution de problèmes":"Écriture",72,12,index%5?"tous":di%2?"CE2":"CE1"],
    ["parole",disc,activity,266,10,"tous",criterion],
    ["rappel",di===1?ep:di===3?em:fr,di===1?"Organisation du groupe":di===3?"Retour au calme":"Transition après la lecture",304,5,"tous"]
   ];
   if(di===0||di===2)plan.splice(3,0,["parole",fr,"Atelier de lecture",110,8,di===0?a:b]);
   // Deux fiches par jour, dont une en lien avec une activité qui varie.
   const chosen=new Set([index%2,di===0||di===1?3:1-index%2]);
   const primaryIndex=(week+Math.floor(index/4)*4+di*7)%24+1;
   let oralCount=0;
   for(const [j,[scene,discipline,task,m,length,cohort,goal]] of plan.entries()){
    const start=at(d,m),end=at(d,m+length),place=discipline===ep?"cour":"classe";
    change(s,{scene,discipline,activity:task,cohort,absent,place,phase:scene==="rappel"?4:scene==="aide"?2:cohort==="tous"?1:3},start);
    openWindow(s,start);
    const w=current(s),present=w.present,partial=(index*7+j*3)%29===9;
    const quiet=!partial&&(index*11+j*5)%41===13;
    let hits=[];
    for(const id of present){
     const [, ,fav,trend]=profiles[id-1];
     let chance=scene==="parole"?(fav===discipline?trend[pi]:id===18?1:id===23&&discipline===fr?40:10+(id*3)%13)
      :scene==="aide"?(discipline===fr&&id===4?[88,69,47,24,10][pi]:discipline===ma&&id===16?[80,60,47,39,18][pi]:discipline===ma&&id===13?56:8)
      :discipline===ep&&id===20?[96,82,59,32,10][pi]:discipline===fr&&id===8?[68,56,41,20,8][pi]:4;
     if(!quiet&&rand()*100<chance*(partial?.55:1)){
      hits.push(id);if(rand()<(chance>60?.40:.14))hits.push(id);
     }
    }
    for(let i=hits.length-1;i>0;i--){const k=Math.floor(rand()*(i+1));[hits[k],hits[i]]=[hits[i],hits[k]]}
    hits.forEach((id,k)=>capture(s,id,start+Math.floor((end-start)*(k+1)/(hits.length+1))));
    if(goal&&present.length){
     const idx=oralCount++===0?0:discipline===ma?1:3;
     if(chosen.has(idx)){
      const late=index%10===4&&idx===0;
      const pin=week===35&&(idx===0||idx===1);
      const focus=pin?(idx===0?(di?7:15):(di===1?16:2)):idx===0&&index%7===0?15:idx===1&&index%7===1?16:((primaryIndex-1+idx*5)%24+1);
      addWin(w,present.includes(focus)?focus:sample(present),goal,d,late?at(d,356):end-2000,pi,late,pin);
     }
    }
    if((cohort===a&&week%2===0||cohort===b&&week%2===1)&&present.length){
     const g=s.groups.find(g=>g.id===cohort),target=present.find(id=>id===7||id===9);
     const id=week%4<2&&target?target:present[Math.floor(week/2)%present.length];
     addWin(w,id,g.criterion48||(g.id===a?reading:"Se corrige en lisant"),d,end-1000,pi,false,false,g);
    }
    if(!j&&di===0&&present.length){
     const p=present.includes(week%24+1)?week%24+1:present[0];
     note(p,end-1000,["Revoir la lecture à deux et laisser le temps de préparer la réponse.","Essayer la reformulation après un échange en binôme.","Proposer un court extrait et faire repérer les indices.","Prévoir une seconde lecture avec un support visuel."][week%4],{review47:week>=33});
    }
    if(di===2&&j===0&&wi===0&&present.length)flag(s,present[0],"Observer la justification par un indice lors de la prochaine lecture.",end-500);
    split(s,end,partial);
   }
   if(di===3){
    const who=s.codes.map(c=>c.id).filter(p=>!absent.includes(p));
    saveRecall(s,{scene:"aide",activity:"Écriture",from:at(d,321),to:at(d,331),values:[[who[0],0],[who[3],1+week%3]]},at(d,360),false);
   }
   const x=finish(s,at(d,370));x.absent48=absent.slice();sessions.push(x);
  }
 }
 s.notes634.sort((u,v)=>u.at-v.at);
 Object.assign(s,{absent:[],cohort:"tous",scene:"parole",discipline:"",activity:"",place:"classe",phase:0});
 return {s,sessions};
}

function enhancedTrialData610(ref=Date.now()){
 const {s}=trialData69(false,ref),sessions=[],at=(d,m=0)=>+new Date(d+'T09:00:00')+m*60000;
 s.trialPeriods69=trialPeriods69(ref);s.enhancedExample610=true;
 const plan=[
  ['parole','Français','Lecture',0,8,'tous',[1,5,7]],
  ['parole','Mathématiques','Calcul',21,10,'tous',[5,8,2]],
  ['aide','Français','Écriture',54,7,'CE1',[4,7,3]],
  ['parole','Questionner le monde','Observer et décrire',70,12,'tous',[1,13,16]],
  ['aide','Mathématiques','Raisonnement',86,6,'CE2',[13,16]],
  ['parole','Arts plastiques','Comparer les productions',101,7,'tous',[6,22]],
  ['aide','Questionner le monde','Comparer des indices',115,6,'tous',[4,13]],
  ['parole','EPS','Relais',263,14,'tous',[19,20,13]],
  ['parole','Musique','Écouter et décrire',283,6,'CE1',[6,7]],
  ['aide','Arts plastiques','Construction',294,6,'tous',[4,22]],
  ['rappel','EMC','Retour au calme',304,5,'tous',[20]],
  ['rappel','EPS','Organisation du groupe',315,6,'tous',[19,20]],
  ['rappel','Français','Transition après la lecture',325,4,'tous',[20,8]]
 ];
 for(const [pi,period] of s.trialPeriods69.entries())for(let di=0;di<33;di++){
  if(![0,1,3].includes(di%7))continue;
  const d=new Date(Date.parse(period.from+'T12:00:00Z')+di*86400000).toISOString().slice(0,10);
  for(const [i,[scene,discipline,activity,offset,duration,cohort,fixed]] of plan.entries()){
   const start=at(d,offset),absent=di%4===0?[2+(di+i)%22]:[];
   change(s,{scene,discipline,activity,absent,cohort,place:'classe',phase:i%2?1:2},start);openWindow(s,start);
   const present=current(s).present,others=present.filter(p=>![1,4,5,6,7,12,13,16,19,20,22].includes(p));
   const hits=(!pi&&discipline==="Musique"&&di%3===0?[]:[...fixed,i===0?1:i===3?13:discipline==="EPS"?19:22].slice(0,3+(di+i)%2));
   if(pi&&i===0)hits.push(7,7);
   if(pi&&i===5&&di%3!==0)hits.push(22,22);
   if((di+i)%3!==0&&others.length)hits.push(others[(di*5+i*3)%others.length]);
   hits.filter(p=>present.includes(p)).forEach((p,j)=>capture(s,p,start+(5+20*j)*1000));
   if(i===1&&di%3===0)undo(s);
   if(i===0&&di===0)flag(s,1,'Exemple fictif : reformule l’idée d’un camarade.',start+230000);
   split(s,at(d,offset+duration),scene==="rappel"&&discipline==="EMC"&&di%3===0);
  }
  if(di%3===0)saveRecall(s,{scene:'aide',activity:'Écriture',from:at(d,54),to:at(d,61),values:[[1,0],[4,2+pi]]},at(d,370),false);
  sessions.push(finish(s,at(d,375)));
 }
 Object.assign(s,{absent:[],cohort:'tous',scene:'parole',discipline:'',activity:'',place:'classe',phase:0});
 return {s,sessions};
}
function makeEnhancedTrial610(fm,base){
 const {s}=trialData69(false),store=makeStore(fm,base,'interactions-essai-24-donnees610',s);
 if(store.initialized||store.blocked)return store;
 const data=enhancedTrialData610();store.restore(parse4(backup4(data.s,data.sessions)));return store;
}

/* Cooperative write protection for two copies of this version on a coherent local volume.
   This isn't a filesystem lock. A verified intent precedes each attempted change. */
function writeGate626(fm,base,folder){
 const root=fm.joinPath(base,folder), supported=typeof fm.listContents==="function"&&typeof fm.remove==="function";
 const isName=n=>typeof n==="string"&&/^pending626-[a-z0-9-]{8,190}\.json$/.test(n);
 const isHeld=n=>typeof n==="string"&&/^mise-de-cote-[a-z0-9-]{4,90}\.txt$/.test(n);
 const pathFor=n=>{if(!isName(n)&&!isHeld(n))throw Error("Écriture en attente introuvable.");return fm.joinPath(root,n);};
 const ensure=()=>{if(!fm.fileExists(root))try{fm.createDirectory(root,true);}catch(e){if(!fm.fileExists(root))throw e;}};
 const files=()=>supported&&fm.fileExists(root)?fm.listContents(root).filter(isName):[];
 function raw(n){const p=pathFor(n);if(!fm.fileExists(p))throw Error("Écriture en attente introuvable.");const v=fm.readString(p);if(typeof v!=="string")throw Error("Copie en attente illisible.");return v;}
 function decode(n){try{return JSON.parse(raw(n));}catch(_){return null;}}
 function write(p,value){fm.writeString(p,value);if(fm.readString(p)!==value)throw Error("La copie de l’écriture n’a pas pu être vérifiée.");}
 function list(committed){
  const pending=files();if(!pending.length)return [];
  const confirmed=committed().map(v=>JSON.stringify(v));
  return pending.flatMap(name=>{
   const v=decode(name);if(v?.next&&confirmed.includes(JSON.stringify(v.next)))return [];
   return [{name,at:Number.isSafeInteger(v?.at)&&v.at>0?v.at:null}];
  });
 }
 function commit(parent,next,check,apply){
  if(!supported){check();apply();return;} // older test doubles supply only basic FileManager methods.
  check();ensure();
  const prefix="pending626-"+parent+"-";let name;
  do{name=prefix+id4()+".json";}while(fm.fileExists(pathFor(name)));
  const p=pathFor(name),trace630=JSON.stringify({at:Date.now(),next});let attempt=false;
  try{
   write(p,trace630);
   if(files().some(n=>n!==name&&n.startsWith(prefix)))throw Error("Une autre écriture est en cours ou en attente. Rien n’a été remplacé.");
   check();
   attempt=true;
   apply();
  }finally{
   if(!attempt)try{if(fm.fileExists(p))fm.remove(p);}catch(_){}
  }
  try{fm.remove(p);}catch(_){
   // La vérification a réussi. Une trace modifiée depuis reste intacte.
   try{if(fm.fileExists(p)&&fm.readString(p)===trace630)fm.remove(p);}catch(_){}
  }
 }
 function shelve(n,at=Date.now()){
  if(!isName(n))throw Error("Écriture en attente introuvable.");
  const contents=raw(n),value=decode(n),started=value?.at;
  if(Number.isSafeInteger(started)&&at-started<30000)throw Error("Écriture récente : ferme l’autre fenêtre et réessaie dans un instant.");
  let target;do{target=fm.joinPath(root,"mise-de-cote-"+id4()+".txt");}while(fm.fileExists(target));
  write(target,contents);fm.remove(pathFor(n));
 }
 const held=()=>supported&&fm.fileExists(root)?fm.listContents(root).filter(isHeld).map(name=>({name,at:decode(name)?.at||null})):[]; 
 return {commit,list,held,raw,decode,shelve};
}

async function openTrial628(fm,base,kind,yieldUI,stillOpen){
 if(!["example","example610","annual48"].includes(kind))return makeTrial69(fm,base,kind);
 const folder=kind==="annual48"?"interactions-essai-24-donnees-annee48":kind==="example610"?"interactions-essai-24-donnees610":"interactions-essai-24-donnees69";
 const store=makeStore(fm,base,folder);
 if(store.initialized||store.blocked||store.pending626.length)return store;
 await yieldUI();
 const data=kind==="annual48"?annual48():kind==="example610"?enhancedTrialData610():trialData69(true);
 await store.seedFiction628({state:data.s,sessions:data.sessions},yieldUI,stillOpen);
 return store;
}

const recoverMsg625="Un état lisible a été repris. Un fichier local était illisible : les derniers changements peuvent manquer.";
function route634(fm,base){
 const folders={annual48:"interactions-essai-24-donnees-annee48",legacy:"interactions-essai-isole",empty:"interactions-essai-24-vide69",example:"interactions-essai-24-donnees69",example610:"interactions-essai-24-donnees610"};
 const path=fm.joinPath(base,"reprise-634.json");
 const read=()=>{try{
  if(!fm.fileExists(path))return null;
  const raw=fm.readString(path);
  return typeof raw==="string"?raw:false;
 }catch(_){return false;}};
 let raw=read(),kind=raw===null?"classe":"";
 const accepts=k=>typeof k==="string"&&Object.prototype.hasOwnProperty.call(folders,k);
 try{
  const a=JSON.parse(raw);
  if(a&&safeId(a.id)&&(a.kind==="classe"||accepts(a.kind)))kind=a.kind;
 }catch(_){}
 function check(){if(read()!==raw)throw Error("Le carnet actif a changé dans une autre fenêtre. Termine les autres essais avant de reprendre.");}
 function set(next){
  if(next!=="classe"&&!accepts(next))throw Error("Cet essai est inconnu.");
  check();
  const out=JSON.stringify({kind:next,id:id4()});
  fm.writeString(path,out);
  if(read()!==out&&read()!==out)throw Error("La reprise du carnet sélectionné n’a pas pu être vérifiée.");
  raw=out;kind=next;
 }
 function resume(){
  if(!accepts(kind))return null;
  const dir=fm.joinPath(base,folders[kind]);
  if(!fm.fileExists(dir))return null;
  const store=makeStore(fm,base,folders[kind],null,true);
  return store.initialized&&!store.blocked?store:null;
 }
 return {get kind(){return kind;},check,set,resume,accepts};
}


function uid79(){return globalThis.crypto?.randomUUID?.()||id4()}
function pref79(key,val){try{if(val!==undefined)localStorage.setItem("ix79:"+key,val);return localStorage.getItem("ix79:"+key)}catch{return null}}
function stamp79(n,old,force=false){
 const prev=n.ix79;
 if(!force&&prev?.rev===n.rev)return;
 const book=prev?.book||uid79(),ids={...prev?.ids},gone=[...prev?.gone||[]],revision=uid79();
 if(!window.install79){const k=pref79("install");window.install79=safeId(k)?k:pref79("install",uid79())||uid79()}
 for(const c of n.codes)ids[c.id]??=uid79();
 if(old?.ix79?.book===book){
  for(const [type,items,after] of [["pupil",old.codes,n.codes],["group",old.groups,n.groups],["note",old.notes634,n.notes634],["plan",plansAvailable624(old),plansAvailable624(n)]]){
   const keep=new Set((after||[]).map(x=>x.id));
   for(const x of items||[])if(!keep.has(x.id))gone.push([type,type==="pupil"?ids[x.id]:x.id,revision]);
  }
 }
 n.ix79={book,ids,device:window.install79,revision,parent:prev?.revision||null,rev:n.rev,gone:gone.slice(-512)};
}
function good79(a){
 return a&&safeId(a.book)&&safeId(a.device)&&safeId(a.revision)&&(a.parent===null||safeId(a.parent))&&count(a.rev,0,1e9)&&a.ids&&Object.entries(a.ids).every(([i,v])=>/^[1-9]\d{0,8}$/.test(i)&&safeId(v))&&uniq(Object.values(a.ids))&&Array.isArray(a.gone)&&a.gone.length<=512&&a.gone.every(t=>Array.isArray(t)&&t.length===3&&t.every(safeId))
}
function snapshot79(n){
 const x=n.live;if(n.place!=="classe")return;
 const p=planGeom624(n),plans=x.plans79??=[];
 let i=plans.findIndex(a=>JSON.stringify(a)===JSON.stringify(p));
 if(i<0)i=plans.push(p)-1;
 x.windows[x.windows.length-1].planIndex79=i
}
function reviewOK79(r){return r&&["","Suivie","Avec interruptions","Très partielle"].includes(r.quality)&&Array.isArray(r.notes)&&r.notes.length===3&&r.notes.every(t=>typeof t==="string"&&t.length<=300)}
function paperOK79(p){return p&&typeof p.ref==="string"&&/^[A-Z0-9-]{5,32}$/.test(p.ref)&&typeof p.peer==="boolean"&&typeof p.group==="string"&&p.group.length<=100&&Array.isArray(p.absent)&&p.absent.every(i=>count(i,1,1e8))&&["papier","memoire","invite"].includes(p.source)}
function validExtra79(x){
 return (x.review79===undefined||reviewOK79(x.review79))&&
 (x.plans79===undefined||Array.isArray(x.plans79)&&x.plans79.length<=350&&x.plans79.every(p=>p&&typeof p.name==="string"&&Array.isArray(p.desks)&&p.desks.length<=1000&&p.desks.every(Number.isInteger)&&validFree750(p)))&&
 x.windows.every(w=>w&&(w.planIndex79===undefined||count(w.planIndex79,0,(x.plans79?.length||0)-1)))&&
 (x.deferred===undefined||Array.isArray(x.deferred)&&x.deferred.every(d=>d&&(d.paper79===undefined||paperOK79(d.paper79))))
}
function checkPaper79(pack,records){
 const p=pack.paper79;if(!paperOK79(p))throw Error("Référence invalide.");
 if(pack.items.some(i=>i.values.some(([id])=>p.absent.includes(id))))throw Error("Un absent ne peut pas avoir de compteur.");
 for(const x of records){
  if([...(x.deferred||[]),...(x.recallVoids626||[]).map(v=>v.entry)].some(e=>e.paper79?.ref===p.ref))throw Error("Référence déjà saisie, même si le relevé a été retiré.");
  if(x.day!==pack.d)continue;
  for(const i of pack.items)for(const e of [...x.windows,...x.deferred||[]]){
   if(e.scene===i.scene&&(e.start??e.from)<pack.to&&(e.end??e.to??Infinity)>pack.from&&i.values.some(([id])=>e.present?.includes(id)||e.values?.some(([k])=>k===id)))throw Error("Chevauchement pour le même élève et le même indicateur. Vérifie le créneau ou laisse les cases déjà observées vides.")
  }
 }
}
