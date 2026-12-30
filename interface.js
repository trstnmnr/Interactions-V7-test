const BOOT=window.ixData633;delete window.ixData633;
const app=document.querySelector("#app");
let recoveryWarning625=BOOT.recoveryWarning625||"";
let writeAlerts626=BOOT.writeAlerts626||[];
const pendingWrites626=()=>writeAlerts626.some(x=>x.source==="carnet"&&!x.held);
const canShare625=()=>!recoveryWarning625&&!s.archiveGaps621?.length;
let s=BOOT.s,past=BOOT.past||[],days=BOOT.days||[],legacy=BOOT.legacy||[],selectedDay=day(),tab=BOOT.startTab||"observer",scope="seance",notice=BOOT.trial&&BOOT.startupWarning?.startsWith("Essai fictif repris.")?"":BOOT.startupWarning||"",error="",modal=null,pending=null,njob=0,acked=s.rev,edit=false,chosen=-1,attendance=false,blocked=!!BOOT.blocked,filter="",preview=null,lastTouch=null;
let shownDay711="",shownCanCapture=null,trial=!!BOOT.trial,searchIndex=BOOT.searchIndex||[],globalQuery="",activityFilter="";
let archiveSession=false,reportSession="",reportPickers=null,paintedModal=null,dialogOpener=null;
let exploreKind612="parole",level715="";
let weekScale614="level";
let range69=null, rangePast69=[], replayDay610=null, profilePane69="table", export69=null, firstBilan69=true, latestFocus69=false;
let profilePupil=null,profileScene="parole",profileWeek=false,profilePast=[],profilePastDay="",profileReturn=null,radarEvidenceCache=null;
let fullPlanInFocus=false,allPlanOverride=false,reportView="synthese",chartMode="curves",journalLimit=20,dayTimer=null,dayError="",rosterRev=null,writeError="";
let editingRoster=null,bulkEditing=false;
// La liste et sa barre d’outils défilent indépendamment sur petit écran.
// Conserver des positions seulement, jamais une ligne ni une référence DOM.
let priorRoster750=null;
function rosterPosition750(){
 const list=app.querySelector(".roster-results617");
 if(!list)return null;
 return {key:list.dataset.rail47,top:list.scrollTop,left:list.scrollLeft,anchor:list.getBoundingClientRect().top,
  tools:app.querySelector(".roster-side617")?.scrollTop||0,y:window.scrollY};
}
function restoreRoster750(pos){
 if(!pos||tab!=="codes")return;
 const list=app.querySelector(".roster-results617"),tools=app.querySelector(".roster-side617");
 if(!list||list.dataset.rail47!==pos.key)return;
 // Après le premier enregistrement, le message de sauvegarde déplace la liste.
 const delta=list.scrollHeight>list.clientHeight?list.getBoundingClientRect().top-pos.anchor:0;
 list.scrollTop=pos.top+delta;list.scrollLeft=pos.left;
 if(tools)tools.scrollTop=pos.tools;
 if(window.scrollY!==pos.y)window.scrollTo(0,pos.y);
}
function finishRoster750(){
 const before=priorRoster750;priorRoster750=null;
 draw();restoreRoster750(before);
}
let codeDraft={},metaDraft={},codeErrors={},selected=new Set(),selecting=false,rosterFilter="tous",search="",filterGroup="",groupEditing=null;
let catalog=BOOT.catalog||{active:"principal",books:[{id:"principal",name:"Ma classe"}],display:displayDefault()};
const bookName=()=>demoReport631?"Essai fictif de démonstration":trial?"Carnet d’essai":catalog.books.find(x=>x.id===catalog.active)?.name||"Ma classe";
const prefs=()=>catalog.display||displayDefault();
const bilanNames610={synthese:"Synthèse",graph:"Graphiques",tableau:"Tableau",profil:"Par élève",compare60:"Comparer",replay:"Replay",deferred:"Différé",journal:"Journal",week68:"Semaine · fréquence",explore612:"À explorer"};
const orderBilan610=()=>prefs().bilanOrder610||bilanDefault610;
const orderMarkup610=(d)=>'<p class="muted">La première vue s’ouvre par défaut. Le balayage suit cet ordre.</p><ol class="bilan-sort610">'+
 d.map((k,i)=>'<li data-bilan-index="'+i+'"><span class="grip610" data-grip610 aria-hidden="true">⠿</span><span>'+esc(bilanNames610[k])+'</span>'+b("↑","bilanShift610:"+i+"_up",'aria-label="Monter '+esc(bilanNames610[k])+'" '+(i===0?"disabled":""))+
 b("↓","bilanShift610:"+i+"_down",'aria-label="Descendre '+esc(bilanNames610[k])+'" '+(i===d.length-1?"disabled":""))+'</li>').join("")+'</ol><div class="row">'+
 b("Ordre d’origine","bilanReset610",'class="chip"')+b("Enregistrer cet ordre","bilanSave610",'class="primary"')+'</div>';
function stepBilan610(move){
 const order=orderBilan610(),index=order.indexOf(reportView);
 if(index<0){if(move>0)dispatch("report:"+order[0]);return;}
 const next=order[index+move];
 if(next)dispatch("report:"+next);
}
const labelsOrder={places:"Places",codes:"Codes A–Z",groupes:"Par groupe"};
const collate=new Intl.Collator("fr",{numeric:true,sensitivity:"base"});
const badgesData={CE1:{text:"CE1",short:"1",form:"○",cls:"l1"},CE2:{text:"CE2",short:"2",form:"◆",cls:"l2"},F:{text:"Fille",short:"F",form:"△",cls:"g1"},G:{text:"Garçon",short:"G",form:"□",cls:"g2"}};
function badge(value,mode,legend=false){
 const v=badgesData[value];if(!v||mode==="masque")return "";
 const css=mode==="couleur"?"tint "+v.cls:mode==="forme"?"form":"";
 return '<span class="badge '+css+'" aria-hidden="true"'+(value.startsWith("CE")?' data-level615':"")+'>'+(mode==="forme"?v.form:legend||mode==="texte"&&value.startsWith("CE")?v.text:v.short)+'</span>';
}
function levelLook(d){
 return d.level==="masque"?"masque":d.seatLevel===false||d.level==="forme"?"texte":"couleur";
}
function profileLook(d){
 return d.group==="masque"?"masque":d.group==="forme"||(d.group==="couleur"&&d.seatShape!==false)?"forme":"texte";
}
function seatLook(c,d){
 const level=(levelLook(d)==="couleur"&&["CE1","CE2"].includes(c.level))?"tone-"+c.level.toLowerCase():"";
 const shape=profileLook(d)==="forme"?({F:"shape-f",G:"shape-g"}[c.group]||""):"";
 return [level,shape].filter(Boolean).join(" ");
}
function seatTags(c,d){
 return badge(c.level,levelLook(d)==="masque"?"masque":"texte")+badge(c.group,profileLook(d)==="texte"?"texte":"masque");
}
function legend(){
 const d=prefs();if(!d.legend)return "";
 return '<div class="chart-legend">'+["CE1","CE2","F","G"].filter(v=>d[v.startsWith("CE")?"level":"group"]!=="masque"&&s.codes.some(c=>c.level===v||c.group===v)).map(v=>{
   const lv=v.startsWith("CE"),look=seatLook(lv?{level:v}:{group:v},d);
   return '<span>'+(look?'<span aria-hidden="true" class="repere-sample '+look+'"></span>':lv?"":badge(v,"texte"))+' '+esc(badgesData[v].text)+'</span>';
  }).join("")+'</div>';
}

const palette={parole:["#254d75","#e7eef6","#aecdeb","#283d51"],aide:["#296054","#e5f1ed","#a2d4c3","#223e36"],rappel:["#805019","#f5ecde","#f0c687","#48382c"]};
const darkPref=typeof matchMedia==="function"?matchMedia("(prefers-color-scheme: dark)"):null;
const palettes721=[["original","Original"],["graphite","Graphite"],["bleu","Bleu"],["iris","Iris"],["contraste","Contraste"]];
const paletteKey721="ix-palette:"+new URL(".",location.href).pathname;
let palette721="original";
try{const stored=localStorage.getItem(paletteKey721);if(palettes721.some(([key])=>key===stored))palette721=stored}catch{}
const activeTheme=()=>modal?.type==="display"?(modal.draft.theme||"auto"):(prefs().theme||"auto");
const isDark=()=>activeTheme()==="sombre"||(activeTheme()==="auto"&&!!darkPref?.matches);
const color=(k,fill=false)=>palette[k][(isDark()?2:0)+(fill?1:0)];
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const iconPaths={pause770:'<path stroke-width="3" d="M8 5v14m8-14v14"/>',dots770:'<path stroke-width="3.5" d="M5 12h.01M12 12h.01M19 12h.01"/>',observer:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.6"/>',
 bilan:'<path d="M4 20V4m0 16h16M8 16v-3m4 3V8m4 8v-5m4 5V6"/>',
 codes:'<circle cx="9" cy="8" r="3"/><path d="M3 19v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2m1-14a3 3 0 0 1 0 6m5 8v-2a4 4 0 0 0-3-4"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M10 3h4l.6 2.5 1.7 1 2.5-.7 2 3.4-1.9 1.8v2l1.9 1.8-2 3.4-2.5-.7-1.7 1L14 21h-4l-.6-2.5-1.7-1-2.5.7-2-3.4L5.1 13v-2L3.2 9.2l2-3.4 2.5.7 1.7-1z"/>',
 search:'<circle cx="10.5" cy="10.5" r="5.6"/><path d="m15 15 5 5"/>',
 grid:'<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
 flip:'<path d="M5 5h14m-7 3v12m-4-4 4 4 4-4"/>',
 clock:'<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
 file:'<path d="M5 8h14v12H5zM4 4h16v4H4zM10 12h4"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 board:'<path d="M3 5h18v14H3zM6 9h4v3H6zm8 0h4v3h-4zM6 15h4m4 0h4"/>',
 layers:'<path d="m3 8 9-5 9 5-9 5zm0 4 9 5 9-5m-18 4 9 5 9-5"/>',
 roster:'<path d="M4 5h16v14H4zM13 9h4m-4 4h4m-4 3h4"/><circle cx="8.5" cy="10" r="1.5"/><path d="M6 16v-1a2.5 2.5 0 0 1 5 0v1"/>',
 badge:'<path d="M5 5h14v11H5zM9 19h6M8 9h8m-8 3h5"/>',
 lock:'<path d="M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3m-4 4v2"/>',
 unlock:'<path d="M6 11h12v10H6zM8 11V8a4 4 0 0 1 7-2m-3 9v2"/>',
 shieldSave:'<path d="M12 3 4 6v6c0 4 4 7 8 9 4-2 8-5 8-9V6zm-3 9 2 2 4-4"/>',
 download:'<path d="M12 4v11m-4-4 4 4 4-4M5 16v4h14v-4"/>',
 calculator:'<path d="M5 3h14v18H5zM8 7h8m-8 5h1m3 0h1m3 0h1m-9 4h1m3 0h1m3 0h1"/>',
 sports:'<circle cx="17" cy="5" r="2"/><path d="m6 11 4-3 4 1 4 4 3-1m-7-3-3 6 4 3-1 3m-3-6-4 4H3"/>',
 music:'<path d="M9 17V6l10-2v11M9 17a3 2 0 1 1-3-2h3m10 0a3 2 0 1 1-3-2h3"/>',
 palette:'<path d="M12 3a9 9 0 0 0 0 18h1a2 2 0 0 0 1-4c-1-1 0-3 2-3h2a3 3 0 0 0 3-3c0-4-4-8-9-8zM7 10h.01M10 7h.01m4 0h.01m4 3h.01"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-3 3-3 15 0 18 3-3 3-15 0-18"/>',
 radar:'<path d="M12 3 21 9l-3 10H6L3 9zm0 0v9m-9-3 9 3 9-3m-15 10 6-7 6 7"/>',
 chevronDown:'<path d="m6 9 6 6 6-6"/>',
 overview:'<path d="M3 5h18v14H3zM7 10h3m-3 4h3m4-4h3m-3 4h3"/>',
 speech:'<path d="M5 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-4l-3 4-3-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 8h8m-7 4h6"/>',
 support:'<circle cx="12" cy="12" r="8"/><path d="M9.5 9.5a2.5 2.5 0 1 1 4 2c-1.5 1-1.5 1.5-1.5 2.5m0 3h.01"/>',
 bell:'<path d="M5 17h14l-2-3V9A5 5 0 0 0 7 9v5zM10 20h4"/>',
 book:'<path d="M12 5c-2-2-6-2-9-1v15c3-1 7-1 9 1 2-2 6-2 9-1V4c-3-1-7-1-9 1v15"/>',
 pencil:'<path d="M4 20l5-1L20 8l-4-4L5 15zM13 7l4 4"/>',
 school:'<path d="M3 9l9-5 9 5M5 10v9h14v-9M10 19v-5h4v5"/>',
 hall:'<path d="M6 4h12v16H6zM14 12h1m-12 8h18"/>',
 yard:'<circle cx="17" cy="7" r="3"/><path d="M3 20l6-9 6 9m-3 0 4-5 5 5"/>',
 play:'<path d="m8 5 11 7-11 7z"/>',
 flask:'<path d="M9 4h6M10 4v6l-5 8a1 1 0 0 0 1 2h12a1 1 0 0 0 1-2l-5-8V4M8 16h8"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3m-17-7 2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/>',
 journal:'<path d="M12 8v5l3 2M4 10a8 8 0 1 1 0 5M4 4v6h6"/>',
 undo:'<path d="M9 5 4 10l5 5m-5-5h10a5 5 0 0 1 0 10h-3"/>',
 redo:'<path d="m15 5 5 5-5 5m5-5H10a5 5 0 0 0 0 10h3"/>',
 calendar51:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18M7 14h4m3 0h3m-10 3.5h2m3 0h5"/>',
 session:'<path d="M5 4v16m7-16v16m7-16v16M3 9h4m3 6h4m3-8h4"/>'};
const icons721={feedback770:'<path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-6 4v-4a2 2 0 0 1-1-2V6a2 2 0 0 1 2-2Z"/><path d="M7 9h10M7 13h6"/>',project760:'<rect x="2" y="3" width="20" height="13" rx="2"/><path d="M12 16v5m-5 0 5-4 5 4M5 6h14"/>',short760:'<path d="M12 2.8 15 9l6.7 1-4.9 4.7L18 21l-6-3.1L6 21l1.2-6.3L2.3 10 9 9Z"/>',share750:'<path d="M12 15V3m-4 4 4-4 4 4M7 10H4v11h16V10h-3"/>',schedule721:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M8 3v3M16 3v3M7 14h10M7 17h6"/>',import721:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',subject721:'<path d="M3 4l9 3 9-3v14l-9 3-9-3zM12 7v14"/>',compass721:'<circle cx="12" cy="12" r="9"/><path d="M16 8l-2.5 5.5L8 16l2.5-5.5z"/>',timer721:'<circle cx="12" cy="14" r="8"/><path d="M10 2h4M12 2v4M18 8l2-2M12 14l3-4"/>'};
const ic=k=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons721[k]||iconPaths[k]||"")+'</svg>';
const navMark=(k,t)=>ic(k)+'<span class="nav-label">'+t+'</span>';
const disclosure=(html)=>'<span class="disclosure-label">'+html+'</span><span class="disclosure-icon" aria-hidden="true">'+ic("chevronDown")+'</span>';
const schoolGuard=()=>!!BOOT.clockGuard&&!trial;
const canCapture=()=>!schoolGuard()||teachingTime();
function ensureCapture(){if(!canCapture())throw Error("Le direct en classe est ouvert de 8 h à 17 h. Pour compléter ta journée, utilise Ajouter en différé.");}
const b=(name,a,attrs="")=>'<button type="button" data-a="'+a+'" '+attrs+'>'+name+'</button>';
const timeTxtFmt632=new Intl.DateTimeFormat("fr-FR",{hour:"2-digit",minute:"2-digit"});
const timeTxt=t=>timeTxtFmt632.format(new Date(t));
const minute=ms=>{
 const seconds=Math.max(0,Math.floor(ms/1000)),m=Math.floor(seconds/60),r=seconds%60;
 if(m>=60)return Math.floor(m/60)+" h"+(m%60?" "+String(m%60).padStart(2,"0")+" min":"")+(r?" "+r+" s":"");
 return !seconds?(ms>0?"< 1 s":"0 min"):(m?m+" min":"")+(r?(m?" ":"")+r+" s":"");
};
const byId=id=>s.codes.find(c=>c.id===id);
const wMap=x=>new Map(x?.windows.map(w=>[w.id,w])||[]);
function msg(t="",e=""){notice=t;error=e;}
// Le brouillon accueille les gestes successifs. Les compteurs et les bilans
// attendent la fin de la transaction IndexedDB correspondante. Ces deux références
// sont immuables pour les écritures (mutate travaille sur une copie).
let saved711=s,sent711=null,traceRev711=0,next711=null,pulse711=null;
const pendingTrace711=()=>BOOT.native&&traceRev711>acked&&!demoReport631;
function isTrace711(prev,next){
 const a=prev.live?.events||[],b=next.live?.events||[];
 if(a.length!==b.length||a.some((e,i)=>e.cancel!==b[i].cancel))return true;
 const u=prev.notes634||[],v=next.notes634||[];
 if(u.length!==v.length){
  const [long,short]=u.length>v.length?[u,v]:[v,u];
  return long.some((x,i)=>(x.win638||x.side642)&&x.id!==short[i]?.id)
 }
 return v.some((x,i)=>x.win638&&(x.id!==u[i].id||x.edited!==u[i].edited||
  x.win638.cancelled!==u[i].win638?.cancelled||x.win638.n!==u[i].win638?.n))
}
function observerTally711(){
 return observerCounts(pendingTrace711()?{...s,live:saved711.live}:s)
}
window.ixPending711=()=>{
 if(!pendingTrace711()||saved711.run!==s.run)return "";
 const old=new Map((saved711.live?.events||[]).map(e=>[e.id,!e.cancel]));
 const names=new Map(s.codes.map(x=>[x.id,x.name])),kinds=new Map((s.live?.windows||[]).map(w=>[w.id,w.scene]));
 const changes=[];
 for(const e of s.live?.events||[]){
  if(e.kind!=="observation"||!!old.get(e.id)===!e.cancel)continue;
  const who=e.p===null?"Collectif":names.get(e.p)||"Code à vérifier";
  changes.push(who+" · "+obsName(kinds.get(e.w))+(e.cancel?" −1":" +1"))
 }
 const a=new Map((saved711.notes634||[]).map(x=>[x.id,x])),b=new Map((s.notes634||[]).map(x=>[x.id,x]));
 for(const id of new Set([...a.keys(),...b.keys()])){
  const x=b.get(id)||a.get(id);
  if(!x.win638&&!x.side642||JSON.stringify(a.get(id))===JSON.stringify(b.get(id)))continue;
  const code=x.links?.find(l=>l.key.startsWith("eleve:"))?.label||"Code à vérifier";
  changes.push(code+" · "+(x.win638?"Réussite":"Note "+obsName(x.side642))+" à vérifier")
 }
 return changes.join(", ")||"Modification de la séance à vérifier."
};
function releaseTrace711(){
 // Ne remplacer aucune touche sous le doigt pendant une rafale.
 const n=next711,q=pulse711;next711=pulse711=null;traceRev711=0;
 if(n&&!document.hidden&&n.run===s.run&&n.book===catalog.active&&n.tab===tab&&n.modal===modal){
  dispatch(n.action);return
 }
 if(tab==="observer"&&!modal&&!edit&&!attendance&&!navigate63&&!homeVisible47()){
  if(active38()||!updateSeat632(lastTouch,false,notice,true))draw();
  if(q&&q.run===s.run&&q.scene===s.scene&&!document.hidden){
   if(q.id)pop642(q.id,q.win);
   else ripple47(null,s.scene,app.querySelector('[data-a="collect"]'))
  }
 }else if(!modal)draw();
}
let lastVisiblePoll60=Date.now();
const expiredClose60=(n,at=Date.now())=>at-lastVisiblePoll60>30000||document.hidden?closeInterruptedWindow60(n):closeSchoolWindow(n,at);
function reconcileRoster630(){
 if(nav64&&!validAgendaCohort624(s,nav64.cohort)){nav64.cohort="tous";nav64.full=false;}
 if(rosterFilter.startsWith("g-")&&!groupList(s).some(g=>"g-"+g.id===rosterFilter))rosterFilter="tous";
 if(groupEditing&&!groupList(s).some(g=>g.id===groupEditing)){groupEditing=null;selecting=false;selected.clear();}
 if(selected.size)for(const id of selected)if(!byId(id))selected.delete(id);
 if(editingRoster!==null&&!byId(editingRoster))editingRoster=null;
}
// Surveillance locale, même si Scriptable ne parvient plus à rappeler la vue.
let writeTimer632=null,jobTimer632=null,early638=0;
function receipt638(){
 let a=document.getElementById("receipt638");
 if(!BOOT.native||acked>=s.rev||demoReport631){a?.remove();clearTimeout(early638);early638=0;return;}
 if(!a&&!writeError)return;
 if(!a){a=document.createElement("div");a.id="receipt638";a.setAttribute("role","status")}
 const parent=document.querySelector("dialog[open]")||document.body;
 if(a.parentElement!==parent)parent.appendChild(a);
 a.textContent=writeError?caution634():"Enregistrement en cours · garder ouvert";
}
function earlyReceipt638(){
 if(early638||document.getElementById("receipt638"))return;
 early638=setTimeout(()=>{
 early638=0;if(!BOOT.native||acked>=s.rev||demoReport631)return;
 if(!document.getElementById("receipt638")){const a=document.createElement("div");a.id="receipt638";a.setAttribute("role","status");document.body.appendChild(a)}
 receipt638()
 },800)
}
function ixNotify634(){try{window.ixWake634?.();}catch(_){}}
function suspended634(){return BOOT.native&&!!writeError&&acked<s.rev;}
function caution634(){
 if(/autre fenêtre|obsolète|carnet a changé|concurrent|autre instance/i.test(writeError))return "Conflit de versions. Saisie suspendue. Garde cette fenêtre ouverte.";
 if(pendingWrites626())return "Écriture à vérifier dans Réglages. Saisie suspendue.";
 return "Sauvegarde non confirmée. Saisie suspendue. Garde le carnet ouvert.";
}
function watchWrite632(reset=false){
 if(reset){clearTimeout(writeTimer632);writeTimer632=null;}
 if(writeTimer632!==null||!BOOT.native||acked>=s.rev||writeError)return;
 const owner=s.run;earlyReceipt638();
 writeTimer632=setTimeout(()=>{
  writeTimer632=null;
  if(s.run===owner&&acked<s.rev&&!writeError)window.L4.bridgeDelay();
 },3200);
}
function watchJob632(j){
 if(j.type==="returnClass"||j.type==="trial"){
  clearTimeout(jobTimer632);
  const title=j.type==="returnClass"?"Retour à ma classe":"Ouverture de l’essai";
  const update=()=>{
   if(pending?.id!==j.id)return;
   let box=document.getElementById("jobWait632");
   if(!box){
    box=document.createElement("div");box.id="jobWait632";box.setAttribute("role","status");
    document.body.appendChild(box);
   }
   box.textContent=j.kind==="annual48"?"Préparation des cinq périodes…":title+"…";
   ixNotify634();
   jobTimer632=setTimeout(update,2500);
  };
  jobTimer632=setTimeout(update,1800);
  return;
 }
 clearTimeout(jobTimer632);
 jobTimer632=setTimeout(()=>{
  if(!pending||pending.id!==j.id)return;
  // Seules des lectures peuvent être abandonnées. Un résultat tardif sera ignoré.
  if(["recallDay65","launchDetails628","preview","speechPreview58"].includes(j.type)){
   window.L4.result({id:j.id,error:"Lecture interrompue. Réessaie dans un instant."});return;
  }
  const status=document.createElement("div");
  status.id="jobWait632";status.setAttribute("role","status");
  status.textContent=j.type==="pick637"?"Choisis la sauvegarde Interactions dans Fichiers, ou annule.":j.type==="create637"?"Vérification du nouveau carnet en cours…":"Action en attente de confirmation. Laisse le carnet ouvert.";
  document.body.appendChild(status);
 },4200);
}

// Les tickets vivent uniquement ici et désignent une seule révision confirmée.
// Le retour écrit une révision neuve via mutate, jamais un ancien carnet complet.
const undoNotes48=new WeakMap();
let undoTicket48=null,undoDone48=null;
function announceUndo48(){
 const d=undoDone48;if(!d)return;
 if(!writeError&&d.rev>acked)return;
 undoDone48=null;
 if(writeError||blocked||pendingWrites626()||s.run!==d.run||d.rev!==s.rev||d.trial!==trial||d.book!==catalog.active||document.hidden||pending&&pending.type!=="day"||document.querySelector("dialog[open]:not(#notes634)")||modal||note634&&note634.page!=="list")return;
 const t=document.createElement("div");t.id="annulled48";t.className="n-toast634";t.setAttribute("role","status");
 t.textContent=d.text;
 (note634?.el||document.body).append(t);
 if(note634)t.style.bottom="max(76px, env(safe-area-inset-bottom))";
 setTimeout(()=>t.remove(),1400);
}
function clearUndo48(){
 const q=undoTicket48;undoTicket48=null;
 if(q){clearTimeout(q.timer);q.node?.remove()}
}
function prepareUndo48(prev,n,rosterBefore){
 clearUndo48();undoDone48=null;document.getElementById("annulled48")?.remove();
 if(blocked||writeError||pendingWrites626()||demoReport631||pending&&pending.type!=="day")return;
 let q;
 const id=undoNotes48.get(n),u=n.rosterUndo616;
 if(id){
  const pos=(prev.notes634||[]).findIndex(x=>x.id===id);
  const old=prev.notes634?.[pos]||null,after=n.notes634?.find(x=>x.id===id)||null;
  if((!old&&!after)||JSON.stringify(old)===JSON.stringify(after))return;
  const item=after||old;
  if(item.side642)return;
  const verb=!old?"ajoutée":after?"modifiée":"supprimée";
  q={id,pos,old:old?copy(old):null,after:JSON.stringify(after),
   label:(item.win638?"Réussite ":item.late635?"Note en attente ":"Note ")+verb};
 }else if(u&&u!==rosterBefore){
  // Pas d'inversion partielle d'un changement de plage, d'équipe active ou de planning.
  if(prev.cohort!==n.cohort||current(prev)?.id!==current(n)?.id||
     JSON.stringify(prev.agenda63)!==JSON.stringify(n.agenda63))return;
  const rows=u.rows,verb=rows.length===1?(!rows[0].before?" créé":!rows[0].after?" retiré":" modifié"):"";
  q={roster:JSON.stringify(u),label:u.kind==="groups"?
    (rows.length===1?"Groupe"+verb:rows.length+" groupes modifiés"):
    (rows.length===1?"Fiche modifiée":rows.length+" fiches modifiées")};
 }
 if(!q)return;
 Object.assign(q,{run:n.run,rev:n.rev,book:catalog.active,trial,date:day(),page:tab,home:homeVisible47(),until:Date.now()+15000});
 undoTicket48=q;
 q.timer=setTimeout(clearUndo48,15000);
 // Dans l'essai Web, le reçu est immédiat. Sur iPhone il arrive par L4.ack.
 if(!BOOT.native)queueMicrotask(()=>showUndo48(q));
}
function safeUndo48(q){
 return q&&q===undoTicket48&&s.run===q.run&&trial===q.trial&&catalog.active===q.book&&
   s.rev===q.rev&&day()===q.date&&Date.now()<q.until&&!document.hidden&&
   !writeError&&!blocked&&!pendingWrites626()&&!demoReport631&&(!pending||pending.type==="day")&&
   q.page===tab&&q.home===homeVisible47();
}
function allowedUndo48(q){
 if(!safeUndo48(q)||acked!==q.rev||note634&&note634.page!=="list")return false;
 if(document.querySelector("dialog[open]:not(#notes634)")||modal&&!note634)return false;
 if(q.roster&&(Object.keys(codeDraft).length||Object.keys(metaDraft).length||editingRoster!==null||bulkEditing||selecting))return false;
 return !hasDraft630(modal)&&!hasDraft630(profileReturn?.modal);
}
function positionUndo48(){
 const q=undoTicket48,t=q?.node;if(!t)return;
 const vh=window.visualViewport?.height||innerHeight;
 if(vh<Math.min(220,innerHeight*.8)){t.hidden=true;return}
 t.hidden=false;
 const list=note634?.el?.querySelector(".n-list footer");
 const top=tab==="observer"&&!list;
 const homeTitle=q.home&&app.querySelector(".today47")?.getBoundingClientRect();
 const y=window.visualViewport?.offsetTop||0;
 t.style.top=top?(y+Math.max(8,parseInt(getComputedStyle(app).paddingTop)||0,homeTitle&&homeTitle.bottom<vh-58?Math.round(homeTitle.top+(homeTitle.height-54)/2)-y:0))+"px":"auto";
 t.style.bottom=top?"auto":"max(env(safe-area-inset-bottom), "+Math.max(10,innerHeight-y-vh+8,list?innerHeight-list.getBoundingClientRect().top+14:0)+"px)";
}
function showUndo48(q=undoTicket48){
 if(!q||q!==undoTicket48)return;
 if(!safeUndo48(q))return clearUndo48();
 if(acked!==q.rev||q.node)return;
 if(!allowedUndo48(q))return clearUndo48();
 const t=q.node=document.createElement("aside");
 t.classList.toggle("afterHome48",q.home&&!note634);
 t.id="return48";t.setAttribute("aria-label","Dernière action");
 t.innerHTML='<span role="status">'+esc(q.label)+'</span><button type="button" aria-label="Annuler · '+esc(q.label)+'">'+ic("undo")+' Annuler</button><button type="button" aria-label="Garder et fermer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" width="17" height="17" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
 t.addEventListener("click",ev=>{
   ev.stopPropagation();
   if(q!==undoTicket48)return;
   if(ev.target.closest("button")===t.querySelector("button"))return revertUndo48(q);
   clearUndo48();
 });
 clearTimeout(q.timer);
 q.until=Date.now()+8000;q.timer=setTimeout(clearUndo48,8000);
 (note634?.el||document.body).append(t);
 const receipt=note634?.el?.querySelector(".n-receipt634");
 if(receipt&&!receipt.querySelector("button")&&["Note enregistrée","Note supprimée"].includes(receipt.textContent))receipt.remove();
 positionUndo48();
}
function revertUndo48(q){
 if(!allowedUndo48(q))return clearUndo48();
 clearUndo48();
 try{
  mutate(n=>{
   const conflict=()=>{throw Error("Dernière action modifiée. Annulation impossible.")};
   if(q.roster){
    if(q.roster!==JSON.stringify(n.rosterUndo616))conflict();
    undoRoster616(n);
    return;
   }
   const rows=n.notes634||[],j=rows.findIndex(x=>x.id===q.id);
   if(JSON.stringify(rows[j]||null)!==q.after)conflict();
   if(q.old&&j<0)rows.splice(q.pos,0,q.old);
   else if(q.old)rows[j]=q.old;
   else if(j>=0)rows.splice(j,1);
   else conflict();
  },false,!q.roster);
  if(q.roster)rosterRev=s.rev;
  undoDone48={rev:s.rev,run:s.run,book:catalog.active,trial,text:q.roster?"Modification annulée":!q.old?"Ajout annulé":q.after==="null"?"Suppression annulée":"Modification annulée"};
  if(!BOOT.native)queueMicrotask(announceUndo48);
  msg("");
  if(note634?.page==="list")noteList634();
  draw();
 }catch(e){msg("",String(e.message||"Annulation impossible."));draw()}
}
// Une autre commande, une nouvelle saisie, une sortie du carnet ou le passage
// en arrière-plan retirent la proposition. Sa disparition ne déclenche rien.
document.addEventListener("click",e=>{if(undoTicket48&&!e.target.closest?.("#return48"))clearUndo48()},true);
document.addEventListener("focusin",e=>{if(undoTicket48&&e.target.matches?.("input,textarea,select"))clearUndo48()},true);
document.addEventListener("visibilitychange",()=>{if(document.hidden)clearUndo48()});
window.addEventListener("pagehide",clearUndo48);
window.addEventListener("resize",positionUndo48);
window.visualViewport?.addEventListener("resize",positionUndo48);
window.visualViewport?.addEventListener("scroll",positionUndo48);

function mutate(fn,redraw=true,skipSchool=false){
 if(demoReport631)throw Error("La démonstration est en lecture seule.");
 if(suspended634())throw Error(caution634());
 if(blocked)throw Error("Restaure une sauvegarde dans Fichiers avant de saisir.");
 if(pendingWrites626())throw Error("Consulte l’écriture en attente dans Réglages avant de saisir.");
 if(pending&&pending.type!=="day")throw Error("Attends la fin de l’action en cours.");
 const n=copy(s),rosterBefore48=n.rosterUndo616;if(!skipSchool&&schoolGuard()&&schoolWindowExpired(n))expiredClose60(n);fn(n);dateChange711(n,s);if(n.activity&&["activity","cohort","place","phase","mode","scene","discipline"].some(k=>n[k]!==s[k]))rememberActivity(n);n.rev=s.rev+1;stamp79(n,s);if(!valid(n))throw Error("Cette modification est incohérente.");prepareUndo48(s,n,rosterBefore48);
 if(BOOT.native&&isTrace711(s,n)){traceRev711=n.rev;pulse711=null}
 s=n;
 if(nav64||rosterFilter.startsWith("g-")||selecting||editingRoster!==null)reconcileRoster630();
 if(!BOOT.native)acked=s.rev;else{watchWrite632();ixNotify634();}
 if(redraw)draw();
}
// Le changement de vue n’annule pas une lecture compatible déjà demandée.
// Conserver la période seulement dans le Bilan courant, jamais après une écriture.
let interruptedDay632=null,loadedRange632=null,rangeRevision632=-1;
const readsRange632=v=>v==="replay"||rangeViews69.includes(v);
function resumeDay632(d){
 const previous=interruptedDay632;interruptedDay632=null;
 if(!previous||tab!=="bilan"||d.resetBook)return false;
 request("day",previous);return true;
}
function paintDay632(){
 // Ne pas remplacer un champ iOS en cours de saisie par un autre nœud.
 // Fermer la feuille ou appliquer le choix redessine ensuite le Bilan.
 if(modal){
  const hint=document.getElementById("periodWaiting634");
  if(hint)hint.textContent=dayError?"Lecture impossible. Ferme pour réessayer.":"Lecture terminée. Ferme pour voir le bilan.";
  return;
 }
 draw();
}
function cancelDay(){
 if(pending?.type==="day"){pending=null;clearTimeout(dayTimer);dayTimer=null;}
}
function request(type,extra={}){
 if(suspended634()&&!["day","launchDetails628","exportPending626","shelvePending626","private","preview","speechPreview58","recallDay65"].includes(type))throw Error(caution634());
 if(demoReport631){
  if(type!=="day")return;
  alternateReportDay631(extra.d);
  draw();return;
 }
 if(pending&&pending.type!=="day")return;
 if(type!=="day"&&tab==="bilan"&&pending?.type==="day"){
  interruptedDay632={d:pending.d,latest69:pending.latest69,checkKind60:pending.checkKind60};
 }
 loadedRange632=null;
 cancelDay();
 // Par défaut, la dernière activité peut avoir changé depuis la première ouverture du Bilan.
 if(type==="day"&&latestFocus69&&scope==="seance"&&archiveSession&&!range69&&reportView!=="compare60"&&reportView!=="deferred")
  extra={...extra,d:day(),latest69:true};
 if(type!=="day")clearUndo48();pending={id:++njob,type,...extra};
 if(type==="day"&&range69&&readsRange632(reportView))pending.range69={from:range69.from,to:range69.to};
 if(type==="day"&&reportView==="profil"&&profileWeek)pending.profileWeek=true;
 if(type==="day"&&(reportView==="compare60"||reportView==="week68"))pending.compare60=true;
 if(type==="day"){
  if(selectedDay!==extra.d)past=[];
  selectedDay=extra.d;dayError="";
 }
 if(!BOOT.native){demoJob(pending);return;}
 ixNotify634();if(type!=="day")watchJob632(pending);
 if(type==="day"){
  const id=pending.id;
  dayTimer=setTimeout(()=>{if(pending?.id!==id)return;cancelDay();dayError="La journée n’a pas pu être chargée. La séance reste accessible.";paintDay632();},pending.range69&&Date.parse(pending.range69.to)-Date.parse(pending.range69.from)>28*86400000?16000:4200);
 }
 draw();
}
let demoSessions=(BOOT.sessions||[]).slice();
const shownRecall626=new Map();let recentRecallEdit626="";
function demoJob(j){
 let r={id:j.id,msg:"",days:[...new Set(demoSessions.map(x=>x.day))],legacy};
 if(j.type==="display"){r.catalog={...catalog,display:j.display};r.msg="Affichage enregistré dans cet aperçu.";}
 else if(j.type==="finish"){const n=copy(s),a=finish(n);if(a){demoSessions.push(a);n.rev++;r.s=n;r.past=demoSessions.filter(x=>x.day===a.day);r.selectedDay=a.day;r.days=[...new Set(demoSessions.map(x=>x.day))];r.msg="Séance archivée pour l’aperçu."}}
 else if(j.type==="day"){r.past=demoSessions.filter(x=>x.day===j.d);r.selectedDay=j.d;if(j.range69)r.rangePast69=demoSessions.filter(x=>x.day>=j.range69.from&&x.day<=j.range69.to);if(j.profileWeek||j.compare60){const ds=weekDates54(j.d);r.profilePast=demoSessions.filter(x=>ds.includes(x.day));}}
 else if(j.type==="recallDay65"){r.recallDay65={date:j.d,windows:demoSessions.filter(x=>x.day===j.d).flatMap(x=>x.windows)};}
 else if(j.type==="rollRecall68"){
  try{const x=rollTodayRecall68(s,j.pack,Date.now(),schoolGuard());checkRecallArchives617(demoSessions,j.pack);demoSessions.push(x.archive);x.state.rev++;
   r.s=x.state;r.recallSaved65=j.pack.d;r.rolled68=true;r.days=[...new Set(demoSessions.map(z=>z.day))];
   r.msg="Séance précédente rangée dans le Bilan et nouvelle saisie différée enregistrée.";
  }catch(e){r.error=String(e.message||e);}
 }
 else if(j.type==="amendRecall626"){
  try{
   if(j.pack.run!==s.run||j.pack.rev!==s.rev)throw Error("Le carnet a changé. Rouvre le relevé.");
   const n=copy(s), records=[...demoSessions.filter(x=>x.day===j.pack.day),...(n.live?.day===j.pack.day?[n.live]:[])];
   const orig=records.find(x=>x.id===j.pack.session);if(!orig)throw Error("Séance introuvable.");
   const updated=changeRecall626(orig,j.pack,records,Date.now());
   if(orig===n.live)n.live=updated;else{demoSessions=demoSessions.map(x=>x.id===updated.id?updated:x);r.recallPatch626=updated;}
   n.rev++;r.s=n;r.recallChanged626=true;r.msg=j.pack.restore?"Relevé différé rétabli.":"Relevé différé retiré.";
  }catch(e){r.error=String(e.message||e);}
 }
 else if(j.type==="savePastRecall65"){
  try{const entry=pastRecall65(s,demoSessions,j.pack,Date.now(),schoolGuard());const updated=copy(s);attach635(updated,j.pack);updated.rev++;r.s=updated;demoSessions.push(entry);
   r.recallSaved65=j.pack.d;r.days=[...new Set(demoSessions.map(x=>x.day))];r.msg="Ajout en différé au "+prettyDay(j.pack.d)+".";
  }catch(e){r.error=String(e.message||e);}
 }
 else if(j.type==="preview"){r.preview=shareCSV(demoSessions).rows;}
 else if(j.type==="trial"||j.type==="returnClass"){r.msg="L’essai isolé est disponible dans Scriptable. Cette page utilise déjà des données fictives.";}
 else {r.msg="Le sélecteur Fichiers s’ouvre uniquement dans Scriptable.";}
 window.L4.result(r);
}
let winMode=null,winKey="",winCriteria="",winHelp="",intentDirect45="";
const help38=["Non précisé","Seul","Avec un outil","Avec un camarade","Avec l’enseignant"];
const examples38=["Justifie avec un indice du texte","Reprend l’idée d’un camarade","Se corrige en lisant","Commence à écrire","Décompose un calcul","Change de stratégie","Explique sans donner la réponse","Se démarque","Atteint la cible","Réutilise une procédure"];
function reset38(){
 const key=[s.run,trial,day(),catalog?.active].join("/");
 if(key!==winKey){winKey=key;winMode=null;winCriteria=winHelp=intentDirect45=""}
}
function active38(){reset38();return !!winMode&&!navigate63&&!edit&&!attendance&&tab==="observer"&&!s.locked&&!current(s)&&canCapture()}
const wins38=()=>notesOf634().filter(x=>x.win638&&typeof x.win638.criterion==="string"&&typeof x.win638.date==="string");
function counts38(view=false){
 const counts=new Map();let total=0,last=null;
 const list=view&&pendingTrace711()?(saved711.notes634||[]).filter(x=>x.win638):wins38();
 for(const x of list){const r=x.win638;if(r.cancelled||r.qual||r.date!==day()||r.late||r.criterion!==winCriteria||r.group!==s.cohort||r.place!==s.place)continue;
 const p=Number(x.links.find(l=>l.key.startsWith("eleve:"))?.key.slice(6));if(!p)continue;
 const k=Number(r.n);counts.set(p,(counts.get(p)||0)+k);total+=k;last=x}
 return {counts,total,last,observed:true}
}
function put38(p,criterion,help,n=1,tries=0,text="",date=day(),late=false,event=null,qual=false,pin=false,old=null,intent=late||event?"":intentDirect45,sessionChoice47=null){
 if(!late&&!event&&!old&&((s.live&&s.live.day!==day())||needsDay711()))throw Error("Vérifie le groupe et les présences du jour.");
 const code=byId(p);
 if(!code||(!late&&!event&&!old&&(!selectedCodes(s).includes(p)||s.absent.includes(p))))throw Error("Vérifie le code et la présence.");
 if(!agendaDate63(date)||date>day())throw Error("Vérifie la date.");
 if(!Number.isInteger(n)||n<0||n>999||!Number.isInteger(tries)||tries<0||tries>999||(tries&&n>tries)||(!tries&&!n))throw Error("Vérifie les réussites et le nombre d’essais.");
 const w=event?s.live.windows.find(w=>w.id===event.w):null;
 if(event&&(event.cancel||w?.scene!=="parole"||event.p!==p||wins38().some(x=>x.win638.event===event.id)))throw Error("Parole déjà liée ou indisponible.");
 const when=event?.at||Date.now();
 const r={...(old?.win638||{late,event:event?.id||"",group:w?.cohortId||(late?"":s.cohort),place:w?.place||(late?"":s.place),plan:w?(w.plan624?.name||(w.place==="classe"?"Plan de classe":"")):(late||s.place!=="classe"?"":planSet624(s).name),activity:w?w.activity||"":late?"":s.activity||""}),date:event?day(when):date,criterion,help,n,tries,qual,pin,intent};
 // Garder le lien d’origine lors des corrections, même après archivage.
 dateGuard714(s,p,r.date);
 const active=s.live?.day===r.date?s.live:null;
 if(!old&&!late&&!event&&find48(s.cohort)){
  const g=find48(s.cohort);r.group48={id:g.id,name:g.name,planned48:[...g.members],present:present48(g)}
 }
 if(!old&&!late&&active){
  r.session47=active.id;
  const source=w||current(s)||(winMode?.resume&&!winMode.fromGroup48?active.windows.at(-1):null);
  if(source&&source.present.includes(p)&&source.place===r.place&&reportCohortKey625(source)===r.group&&(source.activity||"")===r.activity)r.window47=source.id;
 }
 if(late){
  if(sessionChoice47){
   if(active?.id!==sessionChoice47||!active.windows.some(a=>a.present.includes(p)))throw Error("Vérifie la date et la présence de l’élève avant de rattacher cette réussite.");
   r.session47=active.id;
  }else if(sessionChoice47===""||old&&old.win638.date!==r.date){
   delete r.session47;delete r.window47;
  }
 }
 const x=old?copy(old):{id:id4(),at:when,links:[{key:"eleve:"+p,label:code.name}]};
 x.win638=r;x.edited=old?Date.now():x.at;
 x.context635=[r.date,r.late?"Différé":"Direct",r.event?"Parole liée":r.late&&r.session47?"Séance liée":"",r.activity,r.plan||r.place].filter(Boolean).join(" · ").slice(0,150);
 x.text=text||criterion||"Réussite observée";
 mutate(o=>{if(old||late||event)undoNotes48.set(o,x.id);const list=o.notes634||(o.notes634=[]);if(old){const i=list.findIndex(a=>a.id===old.id&&a.edited===old.edited);if(i<0)throw Error("Rouvre la note.");list[i]=x}else list.push(x)},false,true);
}
function pick38(){
 if(s.locked||!canCapture())return;
 const resume=!!current(s);
 if(resume)mutate(o=>split(o,Date.now()),false);
 winMode={resume};lastTouch=null;draw()
}
const areas643=[
 ["Lecture","book","#2765a7",["Lit une phrase sans couper les groupes de mots","Marque une pause au point","Relit le mot après une erreur","Retrouve une information explicite","Justifie sa réponse avec un indice du texte","Identifie le personnage désigné par un pronom"]],
 ["Écriture","pencil","#8446ae",["Écrit le premier mot sans relance","Sépare les mots par des espaces","Commence par une majuscule et termine par un point","Écrit une phrase qui décrit l’image","Relie deux phrases avec un connecteur","Relit son texte et corrige un accord"]],
 ["Calcul","calculator","#06776f",["Trouve le complément à 10","Décompose un nombre en dizaines et unités","Utilise un double pour calculer","Ajoute 9 en passant par 10","Décompose un produit en deux produits connus","Vérifie son résultat par un autre calcul"]],
 ["Problèmes","flask","#ad5512",["Reformule la question","Représente les quantités par un dessin","Donne une réponse avec son unité","Choisit une opération et explique son choix","Distingue les deux étapes du problème","Vérifie que la réponse est plausible"]],
 ["Oral","speech","#a33960",["Attend son tour de parole","Reformule la consigne","Explique une étape à un camarade","Donne un exemple pour justifier son idée","Reprend l’idée d’un camarade pour la compléter","Exprime un désaccord et le justifie"]],
 ["Autonomie","check","#366398",["Prépare le matériel demandé","Commence la tâche sans relance","Demande une aide précise","Utilise un outil de la classe avant de demander de l’aide","Vérifie sa production avec la consigne","Reprend la tâche après une interruption"]]
];
const base643=areas643.flatMap(([label,ico,color,items])=>items.map((t,i)=>[i<2?"CE1":i>=4?"CE2":"Tous",label,t]));
function table643(raw){
 const lines=raw.replace(/^\uFEFF/,"").split(/\r\n?|\n/).map(x=>x.trim()).filter(Boolean);
 if(!lines.length||lines.length>251)throw Error("Choisis de 1 à 250 lignes.");
 const sep=["\t",";",","].find(c=>lines[0].includes(c));
 const rows=[];
 for(const [i,line] of lines.entries()){
  let parts=[],v="",q=false;
  for(let n=0;n<line.length;n++){
   const ch=line[n];
   if(ch==='"'){if(q&&line[n+1]==='"'){v+='"';n++}else q=!q}
   else if(ch===sep&&!q){parts.push(v.trim());v=""}else v+=ch;
  }
  parts.push(v.trim());
  if(!i&&/^niveau$/i.test(parts[0]))continue;
  const [lv,area,t]=parts,level=/^tous$/i.test(lv)?"Tous":lv.toUpperCase();
  if(q||parts.length!==3||!["CE1","CE2","Tous"].includes(level)||!area||!t||area.length>32||t.length>85||/[\u0000-\u001f\ufffd]/.test(parts.join("")))throw Error("Ligne "+(i+1)+" à vérifier. Niveau, domaine (32 caractères) et critère (85 caractères) requis.");
  rows.push([level,area,t])
 }
 if(!rows.length)throw Error("Le tableau est vide.");
 return rows
}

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
function criteria643(parent,choose){
 const box=document.createElement("dialog");box.id="bank643";box.setAttribute("aria-label","Choisir un critère");
 document.body.append(box);
 const run=s.run,own=()=>Array.isArray(s.criteria643)?s.criteria643.filter(x=>Array.isArray(x)&&x.length===3&&x.every(y=>typeof y==="string")):[];
 let level="Tous",area="",list=[],search="",pending=[],view="home";
 const find=s=>box.querySelector(s),button=(key,txt)=>'<button type="button" data-k="'+key+'">'+txt+'</button>';
 function end(){box.close();box.remove()}
 function check(){if(run!==s.run||!parent.open)throw Error("Le carnet a changé. Rouvre les critères.")}
 function header(title){return '<header>'+button("back","Retour")+'<strong>'+esc(title)+'</strong></header>'}
 function render(){
  const personal=own(),groups=areas643.concat([["Mes critères","folder","#585cac",[]],["Favoris","badge","#995713",[]]]);
  box.innerHTML=header("Critères de réussite")+'<div class="levels643">'+["Tous","CE1","CE2"].map(x=>'<button data-k="'+x+'" aria-pressed="'+(x===level)+'">'+x+'</button>').join("")+'</div><input aria-label="Rechercher un critère" type="search" placeholder="Rechercher un critère…" value="'+esc(search)+'"><div class="groups643">'+groups.map(([name,ico,tone],i)=>'<button data-k="g'+i+'" aria-pressed="'+(area===name)+'" style="--tone:'+tone+'">'+ic(i===6?"book":ico)+'<span>'+name+'</span></button>').join("")+'</div>'+button("import",ic("download")+" Importer mes critères")+'<section></section>';
  find("input").oninput=e=>{search=e.target.value;show()};
  show();box.scrollTop=0
 }
 const norm=t=>t.toLocaleLowerCase("fr").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 function show(){
  const personal=own(),fav=(s.fav638||[]).map(t=>["Tous","Favoris",t]);
  list=(area==="Mes critères"?personal:area==="Favoris"?fav:[...personal,...base643]).filter(([lv,a,t])=>(level==="Tous"||lv==="Tous"||lv===level)&&(!area||area==="Mes critères"||a===area)&&norm(a+" "+t).includes(norm(search.trim())));
  find("section").innerHTML=(area==="Mes critères"&&personal.length?button("manage","Gérer ma liste"):"")+'<small>'+esc(area||"Tous les domaines")+' · '+list.length+'</small>'+list.map(([lv,a,t],i)=>'<button data-k="c'+i+'"><small>'+esc(a)+' · '+esc(lv)+'</small>'+esc(t)+'</button>').join("")+(list.length?"":"<p>Aucun critère ici. Essaie Tous ou importe une liste.</p>")
 }
 function importer(){
  view="import";pending=[];
  box.innerHTML=header("Importer")+'<p>Fichier CSV UTF-8 ou trois colonnes copiées depuis un tableur. Une ligne par critère, sans données élèves.</p><label>Fichier CSV ou texte<input type="file" accept=".csv,.txt,.tsv,text/plain,text/csv"></label><label>Ou colle le tableau<textarea rows="4" placeholder="Niveau;Domaine;Critère&#10;CE1;Lecture;Marque une pause au point"></textarea></label><small>Niveau CE1, CE2 ou Tous. Séparateur point-virgule, tabulation ou virgule. 250 critères personnels maximum.</small>'+button("preview","Vérifier la liste")+'<section role="status"></section>';
  box.scrollTop=0;
  find("textarea").oninput=()=>{pending=[];find("section").textContent=""};
  find("input").onchange=async e=>{const f=e.target.files[0];if(!f)return;const field=find("textarea"),status=find("section");pending=[];status.textContent="";try{if(f.size>150000)throw Error();field.value=await f.text();if(field.isConnected)preview()}catch{status.textContent="Lecture impossible ou fichier trop volumineux. Colle les trois colonnes."}}
 }
 function preview(){
  const out=find("section");pending=[];
  try{
   const existing=own(),seen=new Set([...existing,...base643].map(r=>JSON.stringify(r).toLocaleLowerCase("fr")));
   const rows=table643(find("textarea").value);
   for(const r of rows){const key=JSON.stringify(r).toLocaleLowerCase("fr");if(!seen.has(key)){pending.push(r);seen.add(key)}}
   if(existing.length+pending.length>250)throw Error("Limite de 250 critères dépassée. Réduis la liste.");
   out.innerHTML='<p>À ajouter · '+pending.length+'　 Doublons ignorés · '+(rows.length-pending.length)+'</p>'+pending.map(r=>'<p>'+r.map(esc).join(" · ")+'</p>').join("")+(pending.length?button("commit","Ajouter au carnet"):"")
  }catch(err){pending=[];out.textContent=err.message}
  out.scrollIntoView({block:"start"})
 }
 box.onclick=e=>{
  const k=e.target.closest("[data-k]")?.dataset.k;if(!k)return;
  try{
   check();
   if(k==="back"){if(view!=="home"){view="home";render()}else end();return}
   if(/^modify[0-9]+$/.test(k)){
 const idx=+k.slice(6),[lv,area,t]=own()[idx];view="modify";
 box.innerHTML=header("Modifier le critère")+'<p>Les anciennes observations conservent leur libellé.</p><label>Niveau<select>'+["Tous","CE1","CE2"].map(x=>'<option '+(x===lv?"selected":"")+'>'+x+'</option>').join("")+'</select></label><label>Domaine<input id="area45" maxlength="32" value="'+esc(area)+'"></label><label>Critère<textarea maxlength="85">'+esc(t)+'</textarea></label>'+button("keep"+idx,"Enregistrer")+'<section role="status"></section>';box.scrollTop=0;return
 }
 if(/^keep[0-9]+$/.test(k)){
 const idx=+k.slice(4),rows=own(),row=[find("select").value,find("#area45").value.trim(),find("textarea").value.trim()];
 if(!row[1]||!row[2]||/[\x00-\x1f]/.test(row.join("")))throw Error("Renseigne le domaine et le critère sur une ligne.");
 if(rows.some((r,i)=>i!==idx&&norm(r.join(" "))===norm(row.join(" "))))throw Error("Ce critère existe déjà.");
 rows[idx]=row;mutate(o=>{o.criteria643=rows},false,true);view="home";level="Tous";search="";render();return
 }

 if(k==="manage"){
 view="manage";box.innerHTML=header("Mes critères")+'<p>Retirer un critère de cette liste conserve les observations déjà saisies.</p><section>'+own().map((row,i)=>button("modify"+i,esc(row.join(" · "))+"<small>Modifier</small>")+button("remove"+i,"<small>Retirer de la liste</small>")).join("")+'</section>';box.scrollTop=0;return
 }
 if(/^remove[0-9]+$/.test(k)){
 const b=e.target.closest("[data-k]");
 if(b.dataset.confirm!=="1"){b.dataset.confirm="1";b.querySelector("small").textContent="Confirmer le retrait";return}
 const items=own().filter((r,i)=>i!==Number(k.slice(6)));
 mutate(o=>{o.criteria643=items},false,true);view="home";render();return
 }
 if(k==="import")return importer();
   if(k==="preview")return preview();
   if(k==="commit"&&pending.length){const items=[...own(),...pending];mutate(o=>{o.criteria643=items},false,true);pending=[];level="Tous";area="Mes critères";view="home";search="";render();return}
   if(/^c\d+$/.test(k)){const text=list[+k.slice(1)][2];end();choose(text);return}
   if(/^g\d+$/.test(k)){const label=[...areas643.map(r=>r[0]),"Mes critères","Favoris"][+k.slice(1)];area=area===label?"":label;search=""}
   if(["CE1","CE2","Tous"].includes(k))level=k;
   render();
  }catch(err){find("section").textContent=err.message}
 };
 function modified750(){
  if(view==="import")return !!(find("textarea")?.value||find("input[type=file]")?.files.length);
  if(view!=="modify")return false;
  return [...box.querySelectorAll("input,textarea")].some(x=>x.value!==x.defaultValue)||
   [...box.querySelectorAll("option")].some(x=>x.selected!==x.defaultSelected)
 }
 box.oninput=()=>{find('[data-k="back"]').textContent="Retour"};
 box.oncancel=e=>{
  e.preventDefault();
  if(modified750())find('[data-k="back"]').textContent="Abandonner ?";
  else end()
 };
 outside750(box);render();box.showModal();
 swipe721(box,()=>{
  if(modified750())box.dispatchEvent(new Event("cancel",{cancelable:true}));
  else find('[data-k="back"]')?.click()
 });
}

document.addEventListener("selectstart",e=>{if(e.target.closest?.("button,summary,.sheet-head,.scenes,#wins38 header,.tabs")&&!e.target.closest("input,textarea,[contenteditable=true]"))e.preventDefault()},true);
document.addEventListener("contextmenu",e=>{if(e.target.closest?.("button,summary")&&!e.target.closest("input,textarea"))e.preventDefault()},true);
function panel38(page="menu",entry=null,event=null){
 reset38();
 const origin={x636:window.scrollX,y636:window.scrollY};const key=winKey,dlg=document.createElement("dialog");dlg.id="wins38";dlg.setAttribute("aria-label","Réussites");document.body.appendChild(dlg);
 const query=q=>dlg.querySelector(q),btn=(k,v)=>'<button data-w="'+k+'">'+esc(v)+'</button>',opt=(v,t,sel)=>'<option value="'+esc(String(v))+'" '+(sel?'selected':'')+'>'+esc(t)+'</option>';
 const rows=wins38().reverse(),old=entry?.win638,person=entry?Number(entry.links.find(l=>l.key.startsWith("eleve:"))?.key.slice(6)):event?.p;
 const shortlist=[...new Set([...(s.fav638||[]),...rows.map(x=>x.win638.criterion).filter(Boolean).slice(0,10),...examples38])];
 const last=[...(s.live?.events||[])].reverse().find(e=>e.kind==="observation"&&!e.cancel&&e.p&&s.live.windows.some(w=>w.id===e.w&&w.scene==="parole"));
 const late=old?old.late:!event;
 const crit=old?.criterion??winCriteria;
 const field='<button type="button" class="lib643" data-w="lib643">'+ic("book")+' Choisir un critère</button><label>Critère facultatif<input id="crit38" maxlength="85" placeholder="Réussite libre" value="'+esc(crit)+'"></label><select aria-label="Suggestions" id="suggest38">'+opt("","Favoris, récents et exemples…",true)+shortlist.map(x=>opt(x,(s.fav638||[]).includes(x)?"★ "+x:x)).join("")+'</select>';
 const support='<label>Appui<select id="help38">'+help38.map((x,i)=>opt(i?x:"",x,x===(old?.help??winHelp))).join("")+'</select></label>';
 const header='<header><strong>'+({menu:"Réussites",journal:"Journal des réussites",config:"Préparer le Direct",bar:"Ma barre de saisie",form:old?"Modifier":event?"Qualifier une parole":"En différé"}[page])+'</strong>'+btn("close","Fermer")+'</header>';
 let h="";
 if(page==="menu"){
 h=(tab==="observer"&&!navigate63&&canCapture()?btn("config","Critère du Direct · "+(winCriteria||"Libre")):"")+btn("form","Ajouter en différé")+btn("journal","Parcours et suites · "+rows.length);
 if(last&&!rows.some(x=>x.win638.event===last.id))h+=btn("link","Qualifier la dernière parole · "+(byId(last.p)?.name||"")+" · "+timeTxt(last.at));
 if(rows.length)h+=btn("e0","Dernière saisie · "+rows[0].links[0].label+" · "+rows[0].text.slice(0,55));
 h+='<p>En Direct, touche un code pour noter une réussite. Retouche Réussite pour préciser la dernière. Le chronomètre des autres relevés est suspendu.</p>';
 h+=btn("bar","Personnaliser les boutons");
 }else if(page==="bar"){
 h='<p>Choisis les boutons visibles. L’ordre va de gauche à droite. Le type en cours et Réussite restent accessibles.</p><div id="order38"></div>'+btn("barSave","Appliquer")+btn("default","Ordre initial");
 }else if(page==="config"){
 h='<label>Réussite en direct<select id="aim45">'+["","Spontanée","Recherchée"].map(x=>opt(x,x||"Non précisé",x===intentDirect45)).join("")+'</select></label>'+field+btn("fav","★ Ajouter ou retirer des favoris")+support+btn("apply","Observer avec ce critère")+btn("free","Revenir aux réussites libres");
 }else if(page==="journal"){
 h='<p>Toutes les dates du carnet · hors compteurs Parole, Aide et Rappel.</p><select aria-label="Filtrer par élève" id="who38">'+opt("","Tous les élèves")+orderCodes715(s).map(c=>opt("eleve:"+c.id,c.name)).join("")+'</select><label><input type="checkbox" id="pin38"> À reprendre seulement</label><div id="rows38"></div>';
 }else{
 h='<label>Élève<select id="person38" '+(person?'disabled':'')+'>'+opt("","Choisir un code")+orderCodes715(s).map(c=>opt(c.id,c.name,c.id===person)).join("")+'</select></label>'+
 (late?'<label>Jour observé<input id="date38" type="date" max="'+day()+'" value="'+esc(old?.date||day())+'"></label>':'<p>'+esc(entry?.context635||(event?"Parole · "+timeTxt(event.at):"Direct · "+prettyDay(old.date)+" · "+timeTxt(entry.at)))+'</p>')+
 field+'<label>Réussite<select id="intent45">'+["","Spontanée","Recherchée"].map(x=>opt(x,x||"Non précisé",old?.intent===x)).join("")+'</select></label><label>Note facultative<textarea maxlength="4000" rows="3">'+esc(entry?.text===crit||entry?.text==="Réussite observée"?"":entry?.text||"")+'</textarea></label>'+support+
 '<label><input type="checkbox" id="qual38" '+(old?.qual?'checked':'')+'> Repère qualitatif, sans compteur</label><div id="quant38"><label>Réussites<input id="n38" inputmode="numeric" value="'+Number(old?.n??1)+'"></label><label>Essais vus (facultatif)<input id="tries38" inputmode="numeric" placeholder="Inconnu" value="'+(Number(old?.tries)||"")+'"></label></div><label><input id="pin38" type="checkbox" '+(old?.pin?'checked':'')+'> À reprendre</label>'+btn("save","Enregistrer")+(old?btn("del","Supprimer cette réussite"):"");
 }
 dlg.innerHTML=header+h+'<div role="status"></div>';if(page==="form"){
 const field=query('textarea'),label=field.parentElement,qty=query('#quant38'),qual=query('#qual38').parentElement,help=query('#help38').parentElement;
 const title=query('header strong'),person640=query('#person38'),date640=query('#date38');
 if(late&&date640&&s.live?.day===day()&&s.live.windows.length&&(!old?.session47||old.session47===s.live.id)){
  const session=s.live,tag=document.createElement("label"),ch=document.createElement("input");
  ch.type="checkbox";ch.value=session.id;ch.id="linkSession47";ch.checked=!!old?.session47;
  tag.className="sessionLink47";tag.append(ch,document.createTextNode(" Rattacher à la séance de "+timeTxt(session.start)));
  date640.parentNode.after(tag);
  const sync=()=>{
   tag.hidden=date640.value!==session.day||!session.windows.some(w=>w.present.includes(Number(person640.value)));
   if(tag.hidden)ch.checked=false;
  };
  sync();date640.addEventListener("input",sync);person640.addEventListener("change",sync)
 }else if(late&&old?.session47){
  const hint=document.createElement("small");hint.textContent="Changer le jour enlèvera le lien avec la séance.";date640.parentNode.after(hint);
 }
 
 const context=()=>[late?'Réussite · Différé':'Réussite',person640.value?person640.selectedOptions[0].textContent:'',date640?.value?.split('-').reverse().slice(0,2).join('/')].filter(Boolean).join(' · ');
 if(late&&!old){title.textContent=context();dlg.addEventListener('change',()=>title.textContent=context())}
 const place=query('#crit38').parentElement;
 place.before(qty,qual,help,query(".lib643"));
 const bar=document.createElement('div');bar.className='write640';bar.innerHTML='<label for="memo640">Note facultative</label><button class="zoom640" type="button" aria-label="Agrandir la note">'+expandIcon636(false)+'</button>';
 field.id='memo640';field.placeholder='Écris ou dicte…';
 const pad=document.createElement('div'),measure=document.createElement('span');
 pad.className='pad636 memoPad51';measure.className='measure636';measure.setAttribute("aria-hidden","true");
 label.before(bar,pad);pad.append(field,measure);label.remove();
 const save=query('[data-w=save]'),dock=document.createElement('div');dock.className='commit640';save.before(dock);dock.append(save);
 const z=bar.querySelector('button');let y=0;
 z.setAttribute('aria-expanded','false');z.setAttribute('aria-controls',field.id);pad.appendChild(z);
 save.addEventListener("click",()=>{if(dlg.classList.contains("big640"))z.click()});
 z.onmousedown=e=>e.preventDefault();
 z.onclick=()=>{
 const from50=writeFrame50(field),full=!dlg.classList.contains('big640'),a=field.selectionStart,b=field.selectionEnd,t=field.scrollTop,d=field.selectionDirection;
 z.setAttribute("aria-expanded",String(full));
 if(full)y=dlg.scrollTop;
 dlg.classList.toggle('big640',full);
 // Garder le même champ et le même bouton pendant le changement de taille.
 (full?bar:pad).appendChild(z);
 if(!full)grow636(field);
 bar.firstChild.textContent=full?context()+' · Note':'Note facultative';
 z.innerHTML=full?"Retour":expandIcon636(false);z.setAttribute('aria-label',full?'Retour à la fiche de réussite':'Agrandir la note');
 dlg.scrollTop=full?0:y;if(full)field.focus({preventScroll:true});field.setSelectionRange(a,b,d);field.scrollTop=t;
 resize640();if(!full){field.blur();z.focus({preventScroll:true});pad.scrollIntoView({block:'center',behavior:'instant'})}
 animateWrite50(field,from50);
 };
 field.addEventListener("focus",()=>{if(!dlg.classList.contains("big640"))z.click()});
 dlg.addEventListener('cancel',e=>{if(dlg.classList.contains('big640')){e.preventDefault();e.stopImmediatePropagation();z.click()}},true);
 }
 const vp640=window.visualViewport;
 function resize640(){
 const h=vp640?.height||innerHeight;
 if(page==="form"&&!dlg.classList.contains('big640'))grow636(query("#memo640"));
 const top48=12;
 dlg.style.setProperty('--high640',Math.max(60,h-top48-8)+'px');
 dlg.style.setProperty('--top640',((vp640?.offsetTop||0)+Math.max(top48,(h-dlg.offsetHeight)/2))+'px');
 }
 if(page==="config"){
 const apply=query('[data-w="apply"]');apply.innerHTML=ic("check")+" Observer avec ce critère";apply.className="apply643";
 query('[data-w="free"]').textContent="Sans critère";
 query('#suggest38').hidden=true;
 const tips=document.createElement("div");tips.className="quick643";
 const recent=[...new Set([...(s.fav638||[]),...rows.map(x=>x.win638.criterion).filter(Boolean),...base643.map(r=>r[2])])].slice(0,2);
 recent.forEach(t=>{const el=document.createElement("button");el.textContent=t;el.onclick=()=>{query("#crit38").value=t;dirty=true;query("#crit38").dispatchEvent(new Event("input",{bubbles:true}))};tips.append(el)});
 query(".lib643").after(tips);query("#crit38").parentElement.after(apply);
 }
 if(page==="config"){
 const cr=query("#crit38"),field=cr.parentElement,apply=query(".apply643");
 const preview=document.createElement("div");preview.className="chosen643";preview.setAttribute("role","note");
 field.before(preview);
 const reflect=()=>{preview.textContent=cr.value.trim();preview.hidden=!preview.textContent;apply.disabled=!preview.textContent};
 cr.oninput=reflect;reflect();
 field.firstChild.textContent="Mon critère";
 const adjust=document.createElement("details");adjust.className="adjust643";adjust.innerHTML="<summary>Écrire ou ajuster un critère</summary>";field.before(adjust);adjust.appendChild(field);
 const closeEdit=()=>{adjust.open=false};
 query(".lib643").addEventListener("click",closeEdit);query(".quick643").addEventListener("click",closeEdit);
 
 }
 dlg.showModal();resize640();dlg.scrollTop=0;
 vp640?.addEventListener('resize',resize640);vp640?.addEventListener('scroll',resize640);
 dlg.addEventListener('close',()=>{vp640?.removeEventListener('resize',resize640);vp640?.removeEventListener('scroll',resize640)},{once:true});
 const say=t=>query('[role=status]').textContent=t;
 const close=()=>{document.activeElement?.blur();dlg.close();dlg.remove();restore636(origin)};
 const go=(v,x,e)=>{close();panel38(v,x,e)};
 let dirty=false;
 const exit750=query('[data-w="close"]');
 dlg.oninput=()=>{dirty=true;exit750.textContent="Fermer";delete exit750.dataset.confirm750};
 dlg.oncancel=e=>{
  e.preventDefault();
  if(!dirty)close();
  else{exit750.textContent="Abandonner ?";exit750.dataset.confirm750="1"}
 };
 outside750(dlg);
 // Le même chemin que Échap conserve la confirmation des brouillons.
 if(page!=="bar")swipe721(dlg,()=>dlg.dispatchEvent(new Event("cancel",{cancelable:true})));
 if(query("#suggest38"))query("#suggest38").onchange=e=>{query("#crit38").value=e.target.value;dirty=true};
 let limit=30,order=[...(s.bar638?.order||[...K,"win"])],hide=[...(s.bar638?.hide||[])];
 const paintBar=()=>query("#order38").innerHTML=order.map((k,i)=>'<div style="display:flex;align-items:center;justify-content:space-between"><label><input type="checkbox" value="'+k+'" '+(hide.includes(k)?'':'checked')+' '+(k==="win"?"disabled":"")+'> '+(LABEL[k]||'Réussite')+'</label>'+(i?'<div>'+btn("up"+i,"Monter")+'</div>':"")+'</div>').join("");
 if(page==="bar"){paintBar();dlg.onchange=()=>{hide=[...dlg.querySelectorAll("input:not(:checked)")].map(x=>x.value)}}
 
 function listing(){
 const list=rows.map((x,i)=>({x,i})).filter(({x})=>(!query("#pin38").checked||x.win638.pin)&&(!query("#who38").value||x.links.some(l=>l.key===query("#who38").value))).sort((a,b)=>b.x.win638.date.localeCompare(a.x.win638.date)||b.x.at-a.x.at);
 query("#rows38").innerHTML=path45(list,query("#who38").value)+ (list.slice(0,limit).map(({x,i})=>{const r=x.win638;return btn("e"+i,[r.pin?"À reprendre":"",noteCaption634(x.links[0]),x.context635,r.criterion||"Libre",r.qual?"Repère":r.tries?r.n+" sur "+r.tries:r.n+(r.n===1?" réussite":" réussites"),r.help,r.intent,r.cancelled?"Parole annulée":"",x.text===r.criterion?"":x.text].filter(Boolean).join(" · "))}).join("")+(list.length>limit?btn("more","Voir la suite"):"")||"<p>Aucune réussite pour cette sélection.</p>");
 }
 if(page==="journal"){listing();dlg.onchange=listing;dlg.oninput=null}
 if(page==="form"){const q=query("#qual38");q.onchange=()=>query("#quant38").hidden=q.checked;q.onchange()}
 dlg.onclick=e=>{
 const b=e.target.closest("[data-w]");if(!b)return;
 const a=b.dataset.w;
 try{
 if(a==="close"){
  if(dirty&&!b.dataset.confirm750)dlg.dispatchEvent(new Event("cancel",{cancelable:true}));
  else close();
  return
 }
 reset38();if(key!==winKey)throw Error("Le carnet ou le jour a changé. Rouvre les réussites.");
 if(a==="lib643")return criteria643(dlg,txt=>{query("#crit38").value=txt;dirty=true;query(".lib643").scrollIntoView({block:"nearest"});query(".lib643").textContent="Modifier le critère";query("#crit38").dispatchEvent(new Event("input",{bubbles:true}))});
 if(a==="bar"){close();layoutEditor730("bar");return}
 if(a.startsWith("up")){const i=+a.slice(2);order.splice(i-1,0,order.splice(i,1)[0]);dirty=true;paintBar();return}
 if(a==="default"){hide=[];order=[...K,"win"];dirty=true;paintBar();return}
 if(a==="barSave"){mutate(o=>o.bar638={order,hide},false,true);close();draw();return}
 if(a==="more"){limit+=30;listing();return}
 if(/^e\d+$/.test(a))return go("form",rows[+a.slice(1)]);
 if(a==="link")return go("form",null,last);
 if(["config","form","journal"].includes(a))return go(a);
 const cr=query("#crit38").value.trim(),help=query("#help38").value;
 if(a==="fav"){if(!cr)return say("Écris un critère.");if((s.fav638||[]).length>=16&&!s.fav638.includes(cr))return say("Retire un favori avant d’en ajouter un autre.");const has=(s.fav638||[]).includes(cr);mutate(o=>o.fav638=has?o.fav638.filter(v=>v!==cr):[cr,...o.fav638||[]].slice(0,16),false,true);b.textContent=has?"Retiré des favoris":"★ Dans les favoris";return}
 if(a==="apply"||a==="free"){intentDirect45=query("#aim45").value;winCriteria=a==="free"?"":cr;winHelp=a==="free"?"":help;if(!active38())pick38()}
 if(a==="del"){b.dataset.w="erase";b.textContent="Confirmer la suppression";return}
 if(a==="erase")mutate(o=>{undoNotes48.set(o,entry.id);o.notes634=o.notes634.filter(x=>x.id!==entry.id)},false,true);
 if(a==="save"){
 const q=query("#qual38").checked,nn=query("#n38").value.trim(),tt=query("#tries38").value.trim();
 if(!q&&(!/^\d{1,3}$/.test(nn)||tt&&(!/^\d{1,3}$/.test(tt)||!+tt)))throw Error("Indique des nombres entiers valides.");
 put38(+query("#person38").value,cr,help,q?1:+nn,q?0:+tt,query("textarea").value.trim(),late?query("#date38").value:old?.date||day(),late,event,q,query("#pin38").checked,entry,query("#intent45").value,query("#linkSession47")?(query("#linkSession47").checked?query("#linkSession47").value:""):null);
 }
 const added47=a==="save"&&!entry?Number(query("#person38").value):null;
 close();draw();
 if(added47!=null)requestAnimationFrame(()=>ripple47(added47,"win",app.querySelector(".next47,.top47 .observe-mode64,.chrome625 [aria-current=page]")))
  }catch(err){
  const pupil=a==="save"&&query("#person38");
  if(pupil&&!pupil.disabled&&!pupil.value){
   if(!query("#choosePupil51")){
    const hint=document.createElement("div");hint.id="choosePupil51";hint.setAttribute("role","alert");
    pupil.parentElement.after(hint);
    pupil.setAttribute("aria-invalid","true");pupil.setAttribute("aria-describedby",hint.id);
    hint.textContent="Choisis un élève pour enregistrer la réussite.";
    pupil.addEventListener("change",function clear51(){
     if(!pupil.value)return;
     hint.remove();pupil.removeAttribute("aria-invalid");pupil.removeAttribute("aria-describedby");
     pupil.removeEventListener("change",clear51)
    })
   }
   say("");document.activeElement?.blur();dlg.scrollTop=0;resize640();
  }else say(err.message)
 }
 }
}

function scenes(){
 const active=active38(),kinds=essential79()&&!active?[...K]:(s.bar638?.order||[...K,"win"]).filter(k=>k===s.scene||!s.bar638?.hide.includes(k));
 return '<div class="scenes'+(ready642()?' arrows642':'')+'" style="--nk:'+kinds.length+'" role="group" aria-label="Type de relevé">'+kinds.map(k=>b((ready642()?'<span class="arr642">'+({win:"↑",parole:"↓",aide:"←",rappel:"→"})[k]+'</span>':"")+ic(({win:"win47",parole:"speech",aide:"palm47",rappel:"bell"})[k])+(k==="win"?"Réussite":LABEL[k]),k==="win"?"win38":"scene:"+k,'aria-pressed="'+(k==="win"?active:!active&&s.scene===k)+'" '+(s.locked&&s.scene!==k?"disabled":""))).join("")+'</div>';
}
function arrange(s,ids,order,subject=""){
 const pos=new Map(s.desks.map((v,i)=>[v,i])), names=new Map(s.codes.map(c=>[c.id,c.name]));
 const sortPlace=(a,b)=>(pos.get(a)??999)-(pos.get(b)??999);
 if(order==="places")return [{ids:[...ids].sort(sortPlace)}];
 const byCode=(a,b)=>collate.compare(names.get(a),names.get(b))||sortPlace(a,b);
 if(order==="codes")return [{ids:[...ids].sort(byCode)}];
 const seen=new Set(), allowed=new Set(ids), groups=groupList(s).filter(g=>!subject||g.subject===subject)
  .sort((a,b)=>collate.compare(a.subject||"",b.subject||"")||collate.compare(a.name,b.name));
 const sections=[];
 for(const g of groups){
  const selection=g.members.filter(i=>allowed.has(i)&&!seen.has(i)).sort(byCode);
  if(!selection.length)continue;
  selection.forEach(i=>seen.add(i));sections.push({label:(g.subject?g.subject+" · ":"")+g.name,ids:selection});
 }
 const rest=ids.filter(i=>!seen.has(i)).sort(byCode);if(rest.length)sections.push({label:"Sans groupe dans cette vue",ids:rest});
 return sections;
}
const subjectVisual551={
 "Français":["book","Français"],"Mathématiques":["calculator","Maths"],"EPS":["sports","EPS"],"Musique":["music","Musique"],
 "Arts plastiques":["palette","Arts plast."],"Questionner le monde":["globe","QLM"],"EMC":["codes","EMC"],"Langues":["speech","Langues"],"Autre":["badge","Autre"]
};
const subjectKey614={"Français":"fr","Mathématiques":"ma",EPS:"eps",Musique:"mu","Arts plastiques":"arts","Questionner le monde":"qlm",EMC:"emc",Langues:"lang"};
const subjectAttrs614=name=>subjectKey614[name]?' data-subject614="'+subjectKey614[name]+'"':'';
const activityAttrs614=(name,discipline)=>subjectAttrs614(discipline??knownSubject55(name));
function observerContext551(s){
 const [icon,short]=subjectVisual551[s.discipline]||[];
 const text=s.activity||s.moment||short||"Séance", suggested=agendaNow63();
 const label=(s.activity?"Séance : "+s.activity:s.moment?"Moment : "+s.moment:"Contexte d’observation")+(s.discipline?" ; matière : "+s.discipline:"")+" ; lieu : "+s.place+(suggested?" ; suggestion de l’emploi du temps disponible":"");
 return b((icon?'<span class="subject-mark" aria-hidden="true">'+ic(icon)+'</span>':"")+disclosure(esc(text))+(suggested?'<span class="agenda-dot63" aria-hidden="true"></span>':""),"sessionQuick63",
  'aria-label="'+esc(label)+'" title="'+esc(label)+' · Appui long : détails" class="activity-pick'+(icon?' has-subject':'')+'" aria-haspopup="dialog"'+subjectAttrs614(s.discipline));
}
const ix63Norm=x=>String(x).trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[\s_/-]+/g," ");
const ix63AgendaAliases={date:["date","jour","jour date","date jour"],from:["debut","heure de debut","de","from"],to:["fin","heure de fin","a","to"],activity:["activite","seance","intitule","titre"],discipline:["discipline","matiere","domaine"],place:["lieu","espace"],group:["groupe","public","classe groupe"]};
const ix63GroupsAliases={name:["groupe","nom","nom du groupe"],codes:["code","codes","code eleve","codes eleves","eleves","membres"],subject:["matiere","discipline","domaine"],criterion48:["critere","critere de reussite"],due48:["echeance","a revoir le"]};
function ix63Read(text,aliases,needed){
 if(typeof text!=="string"||text.length>64000)throw Error("Le texte à importer dépasse 64 000 caractères.");
 text=text.replace(/^\uFEFF/,"").replace(/\r\n?/g,"\n");
 if(!text.trim())throw Error("Colle d’abord un tableau avec ses en-têtes.");
 const records=(separator,headOnly=false)=>{
  const rows=[];let row=[],s="",quoted=false,closed=false,line=1,start=1;
  function field(){row.push(s.trim());if(row.length>12)throw Error("Trop de colonnes à la ligne "+start+".");s="";closed=false;}
  function end(){field();if(row.some(Boolean))rows.push({row,line:start});if(rows.length>501)throw Error("Limite : 500 lignes de données.");row=[];}
  for(let i=0;i<text.length;i++){
   const c=text[i];
   if(quoted){
    if(c==='"'&&text[i+1]==='"'){s+='"';i++;}
    else if(c==='"'){quoted=false;closed=true;}
    else{s+=c;if(c==="\n")line++;}
   }else if(c===separator)field();
   else if(c==="\n"){end();if(headOnly&&rows.length)return rows;line++;start=line;}
   else if(closed){if(c!==" "&&c!=="\t")throw Error("Caractère après les guillemets à la ligne "+line+".");}
   else if(c==='"'){if(s.trim())throw Error("Guillemet inattendu à la ligne "+line+".");s="";quoted=true;}
   else s+=c;
  }
  if(quoted)throw Error("Guillemet non fermé, ligne "+start+".");
  end();return rows;
 };
 const getMap=row=>{
  const result={};for(let i=0;i<row.length;i++){
   const key=Object.keys(aliases).find(k=>aliases[k].includes(ix63Norm(row[i])));
   if(!key)throw Error("En-tête inconnu : "+(row[i]||"(vide)")+".");
   if(Object.prototype.hasOwnProperty.call(result,key))throw Error("En-tête en double : "+row[i]+".");
   result[key]=i;
  }
  if(needed.some(k=>!Object.prototype.hasOwnProperty.call(result,k)))throw Error("Colonnes obligatoires : "+needed.map(k=>aliases[k][0]).join(", ")+".");
  return result;
 };
 let separator,map,error;
 for(const d of ["\t",";",","]){
  try{const h=records(d,true)[0];if(h?.row.length<2)continue;map=getMap(h.row);separator=d;break;}catch(e){if(!error)error=e;}
 }
 if(!separator)throw error||Error("Sépare les colonnes par tabulation, point-virgule ou virgule et conserve les en-têtes.");
 const rows=records(separator),head=rows.shift();
 if(!rows.length)throw Error("Le tableau ne contient aucune donnée.");
 return rows.map(({row,line})=>{
  if(row.length!==head.row.length)throw Error("Ligne "+line+" : "+head.row.length+" colonnes attendues, "+row.length+" trouvées.");
  return [Object.fromEntries(Object.entries(map).map(([k,i])=>[k,row[i]])),line];
 });
}
function ix63Val(value,max,what,optional=false){
 if(!value&&optional)return "";
 if(!value||value.length>max||/[\u0000-\u001f\u007f]/.test(value))throw Error(what+" : texte de 1 à "+max+" caractères attendu.");
 return value;
}
function ix63Time(t){
 const m=/^([01]?\d|2[0-3])(?::|[hH])([0-5]\d)$/.exec(t);
 if(!m)throw Error("Heure invalide « "+t+" » ; utilise HH:MM.");
 return m[1].padStart(2,"0")+":"+m[2];
}
function ix63Date(input){
 const n=["lundi","mardi","mercredi","jeudi","vendredi","samedi","dimanche"].indexOf(ix63Norm(input));if(n>=0)return {weekday:n+1};
 if(/^[1-7]$/.test(input))return {weekday:Number(input)};
 let m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(input),y,d,M;
 if(m){[,y,M,d]=m;}else{m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(input);if(m)[,d,M,y]=m;}
 if(!m||Number(y)<2000||Number(y)>2099)throw Error("Date invalide « "+input+" » ; utilise AAAA-MM-JJ, JJ/MM/AAAA ou un jour de semaine.");
 const date=new Date(Date.UTC(+y,+M-1,+d));
 if(date.getUTCFullYear()!==+y||date.getUTCMonth()!==+M-1||date.getUTCDate()!==+d)throw Error("Date impossible « "+input+" ».");
 return {date:y+"-"+M.padStart(2,"0")+"-"+d.padStart(2,"0")};
}
function parseAgenda63(text){
 const seen=new Set(),places=new Map(Object.entries({classe:"classe",salle:"classe","salle de classe":"classe",couloir:"couloir",cour:"cour","cour de recreation":"cour",recreation:"cour",autre:"autre",sortie:"autre","sortie scolaire":"autre"}));
 return ix63Read(text,ix63AgendaAliases,["date","from","to","activity"]).map(([r,line])=>{
  try{
   const from=ix63Time(r.from),to=ix63Time(r.to);
   if(from>=to)throw Error("La fin doit être après le début (même journée).");
   const date=ix63Date(r.date),p=r.place?ix63Norm(r.place):"classe", place=places.get(p);
   if(!place)throw Error("Lieu inconnu « "+r.place+" ». Choisis classe, couloir, cour, sortie ou autre.");
   const raw=ix63Val(r.discipline,30,"Matière",true);
   const discipline=raw?(subjects54.find(k=>ix63Norm(k)===ix63Norm(raw))||knownSubject55(raw)):"";
   if(raw&&!discipline)throw Error("Matière non reconnue « "+raw+" ». Laisse vide ou utilise une matière de l’application.");
   let activity=ix63Val(r.activity,42,"Séance");
   if(p.startsWith("sortie")&&!/^sortie\b/i.test(activity)){
    activity="Sortie : "+activity;if(activity.length>42)throw Error("Raccourcis l’intitulé de sortie (33 caractères maximum).");
   }
   const a={...date,from,to,activity,discipline,place,group:ix63Val(r.group,30,"Groupe",true)};
   const key=JSON.stringify([a.date,a.weekday,a.from,a.to,ix63Norm(a.activity),a.discipline,a.place,ix63Norm(a.group)]);
   if(seen.has(key))throw Error("Créneau en double.");
   seen.add(key);return a;
  }catch(e){throw Error("Ligne "+line+" : "+e.message);}
 });
}
function parseGroups63(text,codes){
 if(!Array.isArray(codes))throw Error("Le carnet actif est indisponible.");
 const by=new Map(codes.map(({name,id})=>[String(name).trim().toUpperCase(),id])), groups=new Map();
 for(const [r,line] of ix63Read(text,ix63GroupsAliases,["name","codes"])){
  try{
   const name=ix63Val(r.name,30,"Nom du groupe"),subject=ix63Val(r.subject,30,"Matière",true),tokens=r.codes.split(/[\s,;|]+/).filter(Boolean);
   if(!tokens.length)throw Error("Indique au moins un code pour « "+name+" ».");
   const k=ix63Norm(name),g=groups.get(k)??{name,ids:[],subject};
   if(g.name!==name||g.subject&&subject&&g.subject!==subject)throw Error("Utilise le même nom et la même matière pour « "+g.name+" ».");
   if(!g.subject)g.subject=subject;
   for(const f of ["criterion48","due48"]){
    const val=ix63Val(r[f],f==="due48"?10:85,f==="due48"?"Échéance":"Critère",true);
    if(!val)continue;
    if(f==="due48"&&!agendaDate63(val))throw Error("Échéance attendue au format AAAA-MM-JJ.");
    if(g[f]&&g[f]!==val)throw Error("Critères ou échéances incompatibles pour le même groupe.");
    g[f]=val
   }
   for(const token of tokens){
    const c=token.trim().toUpperCase(),id=by.get(c);
    if(!by.has(c))throw Error("Code inconnu « "+c+" ».");
    if(g.ids.includes(id))throw Error("Code en double « "+c+" » dans « "+name+" ».");
    g.ids.push(id);
   }
   groups.set(k,g);
  }catch(e){throw Error("Ligne "+line+" : "+e.message);}
 }
 return [...groups.values()];
}

const places63={classe:"Classe",couloir:"Couloir",cour:"Cour",autre:"Hors de la classe"};
let navigate63=false, skippedPlan63="";
const gesturePlan63=()=>tab==="observer"&&!modal&&!edit&&!attendance;
const agendaSignature63=(r,d=day())=>JSON.stringify([d,r.from,r.to,r.activity,r.place,r.group]);
function agendaNow63(){
 const d=day(),now=Date.now(), list=agendaFor63(s,d).filter(r=>agendaAt63(d,r.from)<=now&&now<agendaAt63(d,r.to));
 if(list.length!==1)return null;
 const r=list[0], cohort=agendaCohort63(s,r.group);
 return skippedPlan63!==agendaSignature63(r,d)&&(r.activity!==s.activity||r.place!==s.place||cohort&&cohort!==s.cohort)?r:null;
}
function observingTools63(){
 return '<div class="observe-tools63"><div class="observe-mode63" role="group" aria-label="Mode du plan">'+
 b("Saisie","observeMode63:saisie",'aria-pressed="'+(!navigate63)+'"')+b("Navigation","observeMode63:navigation",'aria-pressed="'+navigate63+'"')+'</div>'+
 b(navMark("clock","Différé"),"recallMenu",'class="open-differe63" aria-label="Ajouter en différé"')+'</div>';
}
function placeBar63(o=s,head=false){
 const places=[["classe","school","Classe"],["couloir","hall","Couloir"],["cour","yard","Cour"],["sortie","globe","Sortie"]];
 return '<div class="place-bar63" role="group" aria-label="Lieu observé">'+places.map(([k,g,n])=>b(navMark(g,n),k==="sortie"?"outing63":"place:"+k,
 'aria-label="'+n+'" title="'+n+'" data-lieu66="'+(k==="sortie"?"autre":k)+'" aria-pressed="'+(k==="sortie"?o.place==="autre"&&(head||/^sortie(?: scolaire)?(?:\b|\s|$)/i.test(o.activity)):o.place===k)+'"')).join("")+'</div>';
}
function agendaRows63(rows,action,{limit=250}={}){
 return '<div class="agenda-rows63">'+rows.slice(0,limit).map(({r,i})=>{
  const g=r.group, missing=g&&!agendaCohort63(s,g)&&action!=="review";
  const name='<strong>'+ic(subjectVisual551[r.discipline||knownSubject55(r.activity)]?.[0]||"journal")+esc(r.activity)+'</strong><small>'+esc([places63[r.place],g,r.discipline].filter(Boolean).join(" · "))+(missing?" · groupe introuvable":"")+'</small>';
  return action==="review"?'<div class="agenda-review-row63"><span class="agenda-hour63">'+esc((r.date?prettyDay(r.date):agendaDays63[r.weekday])+" · "+r.from+"–"+r.to)+'</span>'+name+'</div>':
    b('<span class="agenda-hour63">'+r.from+'–'+r.to+'</span><span class="agenda-title63">'+name+'</span>',action+":"+i,'class="agenda-choice63"'+activityAttrs614(r.activity,r.discipline||undefined));
 }).join("")+'</div>';
}
function agendaSuggestion63(){
 const r=agendaNow63();if(!r||edit||attendance)return "";
 return '<div class="agenda-suggest63"><span><small>Prévu maintenant</small><strong>'+esc(r.activity)+'</strong></span>'+
 b("Utiliser","useNow63",'aria-label="Utiliser le contexte prévu maintenant"')+b("×","skipNow63",'aria-label="Garder le contexte actuel"')+'</div>';
}
function sessionQuick63(){
 const rows=agendaFor63(s).map((r,i)=>({r,i})),now=agendaNow63(),nearby=quickUpcoming68(rows);
 const t=Date.now(),date=day(t);
 const active=nearby.filter(({r})=>agendaAt63(date,r.from)<=t&&t<agendaAt63(date,r.to));
 const first=now?rows.filter(x=>x.r===now):active.length?active:nearby.slice(0,2),rest=rows.filter(x=>!first.includes(x));
 const d=s.discipline||"",title=s.activity||s.moment||(d||"Séance sans intitulé"),n=recentHere55().length;
 const quick=s.place==="classe"||d||n;
 return '<section class="session-current63"'+subjectAttrs614(d)+'><small>Contexte actuel</small><b>'+navMark(subjectVisual551[d]?.[0]||"journal",esc(title))+'</b>'+
 '<span>'+esc([d&&d!==title?d:"",cohortTitle(s)].filter(Boolean).join(" · "))+'</span><span class="session-places614" data-lieu66="'+esc(s.place)+'">'+esc(s.place==="autre"?"Sortie":places63[s.place])+'</span></section>'+
 (first.length?'<h3 class="context-subhead">'+(first.length>1?(active.length?"Créneaux en cours · choisir":"Prochains créneaux"):now||active.length?"Prévu maintenant":"Prochain créneau")+'</h3>'+agendaRows63(first,"useAgenda63"):"")+
 (quick?'<h3 class="context-subhead">Séances rapides</h3><div class="session-rapid622">'+(n?activityButtons(3):"")+starterButtons(n?3:6)+'</div>':"")+
 '<div class="session-choices614">'+b(navMark("subject721","Matière"),"contextSubjectDirect63")+(s.place==="autre"?b(navMark("pencil","Nommer la sortie…"),"outingName617"):b(navMark("pencil","Autre séance…"),"activityMenu"))+'</div>'+
 '<details class="report-details session-tools614"><summary>Horaires et réglages</summary>'+
 (rest.length?'<h3 class="context-subhead">Autres créneaux aujourd’hui</h3>'+agendaRows63(rest,"useAgenda63"):!rows.length?'<p class="muted">Aucun créneau aujourd’hui.<span class=hint50> Tu peux observer sans importer.</span></p>':"")+
 '<div class="stack sheet-nav">'+b(navMark("session","Lieu, phase et groupe"),"context")+((s.agenda63||[]).length?b(navMark("pencil","Ajuster un jour…"),"planDate68"):"")+b(navMark("import721","Importer l’emploi du temps…"),"importTable63:agenda")+'</div></details>';
}

function recallAgenda63(m){
 const d=m.day62||day(), guard=schoolGuard(),now=Date.now();
 return agendaFor63(s,d).map((r,i)=>({r,i})).filter(({r})=>{
   const a=agendaAt63(d,r.from),b=agendaAt63(d,r.to);
   return b<=now&&(!guard||teachingTime(a)&&b<=teachingEnd(a));
 });
}
function recallAgendaMarkup63(m){
 const rows=recallAgenda63(m),show=rows.length&&m.planSlot63!==undefined;
 if(!rows.length)return "";
 return '<details class="recall-agenda63"'+(show?' open':'')+'><summary>Reprendre de l’emploi du temps · '+rows.length+'</summary>'+
 '<p class="muted recall-help62">L’emploi du temps propose les heures et l’intitulé. Il ne change pas les élèves affichés ni les compteurs.</p>'+
 '<div class="recall-slots62">'+rows.map(({r,i})=>b('<strong>'+esc(r.activity)+(r.group?'<small>'+esc(r.group)+'</small>':'')+'</strong><span>'+r.from+'–'+r.to+'</span>',"recallAgenda63:"+i,
 'class="recall-slot62" aria-pressed="'+(m.planSlot63===i&&m.from===r.from&&m.to===r.to&&m.activity===r.activity)+'"')).join("")+'</div></details>';
}
function importTable63(m){
 const groups=m.kind==="groups", example=groups?"Groupe;Codes;Matière\nLecture A;L01 L03;Français":"Jour;Début;Fin;Séance;Matière;Lieu;Groupe\nLundi;09:10;09:25;Dictée;Français;Classe;CE1\n2026-12-17;10:30;11:00;Visite;Questionner le monde;Sortie;Tous";
 if(m.review){
  return '<p>'+m.review.length+(groups?" groupe(s)":" moment(s)")+' à importer dans <b>'+esc(bookName())+'</b>.</p>'+
    (groups?'<ul class="list">'+m.review.map(x=>'<li><b>'+esc(x.name)+'</b><span>'+esc(codeNames48(x.ids))+'</span>'+goal48(x)+(x.due48?prettyDay(x.due48):"")+'</li>').join("")+'</ul>':agendaRows63(m.review.map((r,i)=>({r,i})),"review"))+
    '<p class="muted">'+(groups?"Les groupes existants ne sont jamais écrasés.":"L’import remplace l’emploi du temps des jours concernés, pas les relevés. Un jour daté prime sur la semaine type.")+'</p>'+
    '<div class="row">'+b("Modifier","importBack63")+b("Confirmer l’import","importApply63",'class="primary"')+'</div>';
 }
 return '<p class="muted">'+(groups?"Colonnes Groupe, Codes et, au choix, Matière, Critère, Échéance (AAAA-MM-JJ). Vérifie les codes du carnet actif.":"Importe un tableau de semaine type ou de dates précises. Aucun lancement ni changement de séance automatique.")+'</p>'+
  '<label>Fichier CSV ou TSV <input type="file" accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain" data-change="importFile63"></label>'+
  '<label for="import-table63">Ou coller le tableau</label><textarea id="import-table63" rows="5" spellcheck="false" placeholder="'+esc(example)+'">'+esc(m.raw||"")+'</textarea>'+
  '<div class="row">'+b("Exemple fictif","importExample63")+b("Vérifier l’import","importPreview63",'class="primary"')+'</div>'+
  (!groups&&(s.agenda63||[]).length?'<details><summary>Gérer l’emploi du temps actuel</summary><p class="muted">'+s.agenda63.length+' moments enregistrés. Cette action ne touche pas aux observations.</p>'+b("Ajuster un jour…","planDate68")+b("Retirer l’emploi du temps…","agendaRemoveAsk63")+'</details>':"");
}

let lateView623=null, nav64=null, lastRecall64=null, reportModes64={direct:"synthese",late:"deferred"}, lastBilanMode64="direct";
function navScreen64(){return navigate63&&!edit&&!attendance;}
function startNav64(){
 if(!navigate63){
  if(current(s))mutate(n=>split(n,Date.now()),false);
  const pref=lateView623?.run===s.run?lateView623:null;
  nav64={place:s.place,cohort:s.cohort,mode:pref?.mode||s.mode,full:pref?pref.full:fullPlanInFocus,order:pref?.order||"",plan624:pref?.plan624,boardBelow:pref?.boardBelow??!!s.boardBelow,outing:s.place==="autre"&&/^sortie\b/i.test(s.activity||"")};
  navigate63=true;lastTouch=null;
 }
}
function navState64(){
 const v=nav64;if(!navScreen64()||!v)return s;
 const p=v.plan624?plansAvailable624(s).find(x=>x.id===v.plan624):null;
 return {...s,...(p?{desks:p.desks,free750:p.free750,gaps637:p.gaps637,aisleRow69:p.aisleRow69,aisleAfter61:p.aisleAfter61,planName624:p.name}:{}),place:v.place,cohort:v.cohort,mode:v.mode,boardBelow:v.boardBelow,activity:v.outing?"Sortie scolaire":""};
}
function modes64(){
 return '<div class="observe-mode64" role="group" aria-label="Mode d’observation">'+
 b(navMark("play","Direct"),"observeMode63:saisie",'aria-pressed="'+(!navigate63)+'" aria-label="Direct : saisie en classe"')+
 b(navMark("clock","Différé"),"observeMode63:navigation",'aria-pressed="'+navigate63+'" aria-label="Différé : naviguer et saisir après la séance"')+'</div>';
}
function placeTag64(o){
 const key=o.place,label=key==="autre"&&/^sortie\b/i.test(o.activity||"")?"Sortie":places63[key]||key;
 const icon=({classe:"school",couloir:"hall",cour:"yard",autre:"globe"})[key];
 return '<span class="place-tag64" role="status" aria-label="Lieu affiché : '+esc(label)+'">'+ic(icon)+'<span>'+esc(label)+'</span></span>';
}
function navOptions64(){
 const o=navState64(),groups=groupList(s),entries=[["tous","Toute la classe"],...["CE1","CE2"].filter(k=>s.codes.some(c=>c.level===k)).map(k=>[k,k]),...groups.map(g=>[g.id,g.name])];
 return '<p class="muted">Ces choix changent ton affichage en différé. Ta séance en direct reste en pause, sans changer de lieu ni de groupe.</p>'+
 '<fieldset><legend>Élèves à afficher</legend><div class="row">'+entries.map(([key,label])=>b(esc(label),"cohort:"+key,'aria-pressed="'+(o.cohort===key)+'"')).join("")+'</div></fieldset>'+
 '<div class="row">'+b(navMark("bilan","Lire le bilan"),"tab:bilan")+b(navMark("clock","Noter pour le groupe"),"recallMenu")+'</div>';
}
function rememberLateView623(){
 if(nav64)lateView623={run:s.run,mode:nav64.mode,full:nav64.full,order:nav64.order,boardBelow:nav64.boardBelow,plan624:nav64.plan624};
}
function lateOptions623(){
 const o=navState64(),inClass=o.place==="classe",isPlan=inClass&&(nav64.full||(o.cohort==="tous"&&nav64.mode==="plan"&&(!nav64.order||nav64.order==="places")));
 const order=nav64.order||(inClass?"places":"codes"), pressed=x=>'aria-pressed="'+x+'"';
 return '<p class="muted">Cette vue garde les relevés et le plan du Direct. Tu peux aussi créer un autre plan pour le Différé.</p>'+
 (inClass?b("Plans du carnet","plans624",'class="plan-access624" aria-haspopup="dialog"')+'<fieldset class="late-views623"><legend>Vue de la classe</legend><div class="row">'+
 b("Plan","lateMode623:plan",pressed(isPlan))+b("Grille","lateMode623:grille",pressed(!isPlan))+'</div></fieldset>':'<p class="muted">Le plan et le sens du tableau sont disponibles dans le lieu « Classe ».</p>')+
 '<fieldset class="late-views623"><legend>Ordre de la grille</legend><div class="row">'+Object.entries(labelsOrder).map(([k,label])=>b(esc(label),"lateOrder623:"+k,pressed(!isPlan&&order===k))).join("")+'</div></fieldset>'+
 (inClass?'<fieldset class="late-views623"><legend>Sens du plan</legend><div class="row">'+b("Tableau en haut","lateFacing623:haut",pressed(!o.boardBelow))+b("Tableau en bas","lateFacing623:bas",pressed(!!o.boardBelow))+'</div></fieldset>':"");
}
const empty635="Compteurs à préciser";
const hasN635=m=>K.some(k=>String(m.values[k]??"").trim()!=="");
function label635(x){
 const r=x.late635;
 return r?prettyDay(r.d)+" · "+x.links.find(l=>l.key==="eleve:"+r.id)?.label+" · "+K.filter(k=>r.values[k]!==undefined).map(k=>LABEL[k]+" "+r.values[k]).join(" · "):x.context635||"";
}
function keep635(m){
 const text=(m.noteDraft||"").trim(),c=recallCode716(s,m.id),values={};
 if(!c)throw Error("Vérifie le code.");
 for(const k of K){
  const v=String(m.values[k]??"").trim();if(!v)continue;
  if(!/^\d{1,2}$/.test(v))throw Error("Vérifie le nombre de "+LABEL[k].toLowerCase()+".");
  values[k]=Number(v);
 }
 const late=hasN635(m);
 if(late)dateGuard714(s,m.id,m.day62||day());
 if(!text&&!late)throw Error("Écris une note ou touche +.");
 mutate(n=>{
  const list=n.notes634??=[],prev=list.find(x=>x.id===m.ref635);
  if(m.ref635&&(!prev||prev.edited!==m.edit635||prev.late635?.id!==m.id))throw Error("Le brouillon a changé. Vérifie Mes notes.");
  const x=prev||{id:id4(),at:Date.now(),links:[{key:"eleve:"+c.id,label:c.name}]};
  x.text=text||empty635;x.edited=Date.now();
  if(!late&&m.day62&&m.day62!==day())x.context635=m.day62; if(late)x.late635={d:m.day62||day(),id:m.id,values,from:m.from||"",to:m.to||"",activity:m.activity||""};
  else delete x.late635;
  if(!prev)list.push(x);undoNotes48.set(n,x.id);
 },false,true);
 modal=null;requestAnimationFrame(()=>ripple47(m.id,"note"));msg(late?"Mes notes · à préciser, hors bilan.":"Ajout à Mes notes · "+c.name);
}
function suggest635(m){
 const r=recallAgain64(m),w=recallSlots62(m)[0],p=recallAgenda63(m).sort((a,b)=>b.r.to.localeCompare(a.r.to))[0];
 const a=r?[r,"reuseRecall64","Dernier choix"]:w?[{from:timeTxt(w.start),to:timeTxt(w.end),activity:w.activity||w.discipline},"quickSlot:"+w.id,"Observation"]:p?[p.r,"recallAgenda63:"+p.i,"Emploi du temps"] :null;
 if(m.from&&m.to)return "";
 if(!a)return "";
 if(r)return b('<strong>Dernier choix</strong><span>'+esc(r.from+"–"+r.to)+'</span>'+(r.activity?'<small>'+esc(r.activity)+'</small>':""),a[1],'class="suggest635 reuse770"');
 return b(esc(a[2]+" · "+a[0].from+"–"+a[0].to+" · "+(a[0].activity||"Utiliser ce créneau")),a[1],'class="suggest635"');
}
function syncPasUX(){
 for(const k of K){
  const field=app.querySelector("#quick-count-"+k);
  if(!field)continue;
  const row=field.closest(".recall-step-row"), down=row.querySelector('button'), up=row.querySelector('button:last-child');
  const raw=field.value.trim(),ok=/^\d{1,2}$/.test(raw),clear=ok&&Number(raw)===0;
  down.disabled=!ok; up.disabled=!!raw&&(!ok||Number(raw)>=99);
  down.textContent=clear?"Vider":"−";down.classList.toggle("clearUX",clear);
  down.setAttribute("aria-label",(clear?"Effacer le zéro, laisser non renseigné · ":"Une unité de moins · ")+obsName(k));
  field.setAttribute("aria-describedby","hintZeroUX");
 }
}
function sync635(){
 const m=modal,btn=document.getElementById("save635");if(!btn||m?.type!=="quickRecall")return;
 syncPasUX();
 const qty=hasN635(m),dated=qty&&agendaHour63(normalizeTime68(m.from))&&agendaHour63(normalizeTime68(m.to))&&normalizeTime68(m.to)>normalizeTime68(m.from);
 const value635=dated?"Ajouter au bilan":qty?"Garder pour plus tard":"Enregistrer la note";
 if(btn.textContent!==value635)btn.textContent=value635;
 btn.disabled=!qty&&!m.noteDraft?.trim();
 document.querySelector('[data-a="keep635"]').hidden=!dated;
 btn.closest(".foot635").querySelector(".part770").hidden=!!dated;
 document.getElementById("hint635").textContent=dated?"Différé · "+m.from+"–"+m.to+" · "+prettyDay(m.day62):qty?"Mes notes · hors bilan jusqu’au choix des heures":"Mes notes · sans horaire obligatoire";
}

function pupilRecall64(id){
 if(!byId(id))return;
 startNav64();
 modal={type:"quickRecall",day62:day(),id,noteDraft:"",values:{},initialValues:{},initialActivity:"",activity:"",from:"",to:"",fromBoard64:true};
}

function rememberRecall64(m){
 lastRecall64={run:s.run,date:m.day62||day(),activity:m.activity||"",from:m.from,to:m.to};
}
function recallAgain64(m){
 const r=lastRecall64;
 return r&&r.run===s.run&&r.date===(m.day62||day())?r:null;
}

/* Coquille commune, indépendante des calculs et de l'écriture du carnet. */
let brandAnimated625=false;
// Interface indépendante du plan et du rafraîchissement du Bilan (clavier et dictée iOS).
let note634=null;
const notesOf634=()=>s.notes634||[];
function shortcut634(key){
 const count=notesOf634().filter(n=>n.links.some(t=>t.key===key)).length;
 return count?b(navMark("book","Mes notes · "+count),"notes634:"+key.replace(":","_"),'class="chip"'):"";
}
function destinations634(){
 const out=[],item=(key,label)=>({key,label}),group=(name,items)=>{if(items.length)out.push([name,items]);};
 const session=z=>item("seance:"+z.id,prettyDay(z.day).slice(0,5)+" · "+timeTxt(z.start)+(z.id===s.live?.id?" · actuelle":""));
 const currentList=[...(s.live?[s.live]:[]),...(tab==="bilan"?past:[])];
 const recent=Array.from(new Map(currentList.map(z=>[z.id,z])).values());
 group("Repères",[item("org:perso","Organisation"),item("classe:tous","Toute la classe"),...recent.slice(0,1).map(session)]);
 group("Élèves",orderCodes715(s).map(c=>item("eleve:"+c.id,c.name)));
 group("Groupes",[...new Set(s.codes.map(c=>c.level).filter(Boolean))].map(l=>item("niveau:"+l,l)).concat(groupList(s).map(g=>item("groupe:"+g.id,g.name))));
 group("Disciplines",subjects54.map((u,i)=>item("matiere:"+i,u)).sort((a,b)=>Number(b.label===s.discipline)-Number(a.label===s.discipline)));
 group("Lieux",L.map(p=>item("lieu:"+p,places63[p])));
 group("Séances du bilan",recent.slice(1).map(session));
 return out;
}
function noteCaption634(t){
 if(t.key.startsWith("eleve:")){
  const x=byId(Number(t.key.slice(6)));
  return x?x.name:t.label+" · ancien code";
 }
 if(t.key.startsWith("groupe:"))return groupList(s).find(g=>g.id===t.key.slice(7))?.name||t.label+" · ancien groupe";
 return t.label;
}
function nbtn634(label,action,attrs=""){
 return '<button type="button" data-q634="'+esc(action)+'" '+attrs+'>'+label+'</button>';
}
function expandIcon636(big){
 return '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(big?'M13 4v7h7M4 13h7v7':'M13 4h7v7M4 13v7h7')+'"/></svg>';
}
// Le contour seul évolue. Le champ conserve sa géométrie finale et reste saisissable.
function writeFrame50(f){
 if(!f?.animate||matchMedia("(prefers-reduced-motion: reduce)").matches||document.hidden||document.documentElement.hasAttribute("data-minikey47"))return null;
 const r=f.getBoundingClientRect();
 return r.width>0&&r.height>0?r:null
}
function animateWrite50(f,from){
 if(!from||!f.isConnected)return;
 try{
  const layer=f.closest('dialog,.veil');if(!layer)return;
  layer.querySelector('.writeFrame50')?.remove();
  const to=writeFrame50(f);if(!to||Math.abs(to.height-from.height)+Math.abs(to.width-from.width)<6)return;
  const border=document.createElement("span");
  border.className="writeFrame50";border.setAttribute("aria-hidden","true");border.inert=true;
  const ink=f.matches("#quick-memo,#memo640")?"var(--late-ink)":"var(--accent)";
  border.style.cssText="position:fixed;left:"+to.left+"px;top:"+to.top+"px;width:"+to.width+"px;height:"+to.height+"px;color:"+ink;
  layer.appendChild(border);
  const x=from.left-to.left,y=from.top-to.top,dx=from.width/to.width,dy=from.height/to.height;
  const a=border.animate([{opacity:.55,transform:"translate("+x+"px,"+y+"px) scale("+dx+","+dy+")"},{opacity:.82,transform:"none",offset:.78},{opacity:0,transform:"none"}],
   {duration:255,easing:"cubic-bezier(.22,.67,.23,1)"});
  const hidden={outlineColor:"transparent",borderColor:"transparent"};
  const paint=f.animate([{...hidden,opacity:.76,backgroundColor:"transparent"},{...hidden,offset:.60,opacity:1},{}],{duration:245,easing:"ease-out"});
  const clear=()=>{border.remove();paint.cancel();window.visualViewport?.removeEventListener("resize",clear);window.visualViewport?.removeEventListener("scroll",clear)};
  a.onfinish=a.oncancel=clear;
  window.visualViewport?.addEventListener("resize",clear);
  window.visualViewport?.addEventListener("scroll",clear);

 }catch(_){f.closest('dialog,.veil')?.querySelector('.writeFrame50')?.remove()}
}
function profileKey50(f){
 const pane=f.closest(".sheet-body629"),sheet=f.closest(".sheet");if(!pane||!sheet)return;
 const back=document.createElement("button");back.className="profileBack50";back.type="button";back.textContent="Retour";
 back.setAttribute("aria-label","Masquer le clavier et revenir à la fiche");
 f.closest(".note-form").prepend(back);
 back.onmousedown=e=>e.preventDefault();
 back.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();f.blur();back.blur()});
 f.addEventListener("focus",()=>{sheet.classList.add("profileKey50");settleProfile48(f)});
 sheet.addEventListener("focusin",e=>{if(e.target!==f&&e.target.matches('input,textarea,select'))sheet.classList.remove("profileKey50")})
}

function grow636(f){
 if(f?.id==="n-text634"||f?.closest("#wins38.big640"))return;
 if(!f?.isConnected||!f.offsetWidth)return;
 const wrap=f.closest(".pad636");if(!wrap||wrap.classList.contains("wide636"))return;
 const y=f.scrollTop,atEnd=f.selectionEnd===f.value.length;
 const measure=wrap.querySelector(".measure636");
 measure.textContent=f.value+"\u200b";
 const h=Math.max(68,measure.scrollHeight+3);
 wrap.style.setProperty("--rows636",Math.min(h,Math.max(92,Math.floor((window.visualViewport?.height||innerHeight)*.43)))+"px");
 if(atEnd&&y>0)f.scrollTop=f.scrollHeight;
}
function settleProfile48(f){
 requestAnimationFrame(()=>{
  if(!f?.isConnected||f!==document.activeElement)return;
  const pane=f.closest(".sheet-body629")||f.closest(".sheet"),unit=f.closest(".note-form");
  if(!pane||!unit)return;
  const rect=pane.getBoundingClientRect(),pad=f.getBoundingClientRect(),area=unit.getBoundingClientRect();
  const top=rect.top+(pane.matches(".sheet")?(pane.querySelector(".sheet-head")?.offsetHeight||0):0)+4;
  if(area.bottom>rect.bottom||pad.top<top)pane.scrollTop+=pad.top-top;
 })
}
function pads636(root){
 for(const f of root.querySelectorAll("textarea:is(#n-text634,#quick-memo,#note)")){
  if(f.closest(".pad636"))continue;
  const wrap=document.createElement("span");wrap.className="pad636";
  const label=f.closest("label");
  if(label){label.htmlFor=f.id;label.after(wrap);}else f.before(wrap);
  wrap.appendChild(f);
  if(f.id==="note")profileKey50(f);
  const measure=document.createElement("span");measure.className="measure636";measure.setAttribute("aria-hidden","true");wrap.appendChild(measure);
  const btn=document.createElement("button");btn.type="button";btn.className="expand636";btn.setAttribute("aria-controls",f.id);wrap.appendChild(btn);
  const link=big=>{
   btn.setAttribute("aria-label",big?"Réduire la zone de texte":"Agrandir la zone de texte");
   btn.setAttribute("aria-expanded",String(big));btn.innerHTML=expandIcon636(big);
  };
  link(false);
  if(f.id==="quick-memo"){
   const sheet=f.closest(".sheet"),body=f.closest(".recall-body62"),head=sheet.querySelector(".sheet-head");
   const back=document.createElement("button");back.type="button";back.className="back641";back.textContent="Retour";back.hidden=true;head.prepend(back);
   let scroll=0;
   function edit641(open){
    if(open===sheet.classList.contains("edit641"))return;
    const from50=writeFrame50(f),a=f.selectionStart,b=f.selectionEnd,d=f.selectionDirection,y=f.scrollTop;
    if(open)scroll=body.scrollTop;
    sheet.classList.toggle("edit641",open);back.hidden=!open;btn.hidden=open;
    if(open){body.scrollTop=0;position636();f.focus({preventScroll:true})}
    else{f.blur();grow636(f);body.scrollTop=scroll;btn.focus({preventScroll:true})}
    if(f.selectionStart!==a||f.selectionEnd!==b)f.setSelectionRange(a,b,d);
    f.scrollTop=b===f.value.length?f.scrollHeight:y;
    animateWrite50(f,from50);
   }
   for(const el of [btn,back]){
    el.addEventListener("mousedown",e=>e.preventDefault());
    el.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();edit641(el===btn)})
   }
   f.addEventListener("focus",()=>edit641(true));
   f.addEventListener("input",()=>{if(!sheet.classList.contains("edit641"))grow636(f)});
   grow636(f);continue
  }
  btn.addEventListener("mousedown",e=>e.preventDefault());
  btn.addEventListener("click",e=>{
   e.preventDefault();e.stopPropagation();
   const from50=writeFrame50(f),a=f.selectionStart,z=f.selectionEnd,d=f.selectionDirection,y=f.scrollTop,end=z===f.value.length;
   const big=wrap.classList.toggle("wide636");link(big);
   if(f.id==="note")settleProfile48(f);
   position636();
   if(!big)grow636(f);
   f.focus({preventScroll:true});f.setSelectionRange(a,z,d);
   f.scrollTop=end?f.scrollHeight:y;
   if(f.id==="note")requestAnimationFrame(()=>animateWrite50(f,from50));
   else animateWrite50(f,from50);
  });
  f.addEventListener("input",()=>grow636(f));
  grow636(f);
 }
}
function compactPhone47(){
 const v=window.visualViewport,w=v?.width||innerWidth,h=v?.height||innerHeight;
 return !!BOOT.native&&w>510&&w>h&&h<525&&innerWidth>innerHeight
}
function layout441(){
 if(!BOOT.native)return;
 const v=window.visualViewport,root=document.documentElement;
 const height=Math.floor(v?.height||innerHeight),width=Math.floor(v?.width||innerWidth);
 root.style.setProperty("--vy441",Math.max(0,Math.round(v?.offsetTop||0))+"px");
 root.style.setProperty("--vh441",height+"px");
 // La barre fixe et le plan lisent le même bord visible sans contrarier le zoom.
 const zoom=Math.abs((v?.scale||1)-1)>.02;
 root.style.setProperty("--bottom761",zoom?"100%":Math.floor((v?.height||innerHeight)+Math.max(0,v?.offsetTop||0))+"px");
 root.toggleAttribute("data-short52",width>=440&&height<264&&height<innerHeight-60);root.toggleAttribute("data-side441",height<230&&width>510);
 root.toggleAttribute("data-minikey47",height<230&&compactPhone47());
}
layout441();
window.addEventListener("resize",layout441);
window.visualViewport?.addEventListener("scroll",layout441);
window.visualViewport?.addEventListener("resize",layout441);
function position636(){
 const vp=window.visualViewport;
 const sheet641=document.querySelector(".sheet.edit641");
 if(sheet641){
  const veil=sheet641.closest(".veil"),h=vp?.height||innerHeight;
  veil.style.setProperty("--top641",(vp?.offsetTop||0)+"px");veil.style.setProperty("--height641",h+"px");
  const side=!!BOOT.native&&h<220&&(vp?.width||innerWidth)>510;
  veil.classList.toggle("side644",side);
  veil.style.setProperty("--reserve644",side?"4px":"8px");
  sheet641.classList.toggle("short641",h-(side?0:64)<225)
 }
 for(const el of document.querySelectorAll(".pad636.wide636")){
  el.style.setProperty("--y636",(vp?.offsetTop||0)+"px");el.style.setProperty("--h636",(vp?.height||innerHeight)+"px");
 }
}
window.visualViewport?.addEventListener("scroll",position636);
function fitNotes636(){
 position636();
 if(document.activeElement?.id==="note")settleProfile48(document.activeElement);
 document.querySelectorAll(".pad636 textarea").forEach(grow636);
}
window.visualViewport?.addEventListener("resize",fitNotes636);
window.addEventListener("resize",fitNotes636);
let settleNote48;
function alignNote48(){
 clearTimeout(settleNote48);
 settleNote48=setTimeout(()=>{
  if(!document.querySelector("#notes634[open], #wins38[open], .sheet.edit641, .note-form"))return;
  layout441();noteResize634();fitNotes636();
 },300)
}
for(const type of ["focusin","focusout"])document.addEventListener(type,e=>{
 if(e.target.matches?.("#n-text634,#n-search634,#quick-memo,#memo640,#note,#crit38"))alignNote48()
});
window.addEventListener("orientationchange",alignNote48);

function noteResize634(){
 if(!note634)return;
 const v=window.visualViewport,w=note634.el;
 w.classList.toggle("safe644",!!BOOT.native);
 w.classList.toggle("side644",!!BOOT.native&&(v?.height||innerHeight)<220&&(v?.width||innerWidth)>510);
 w.style.setProperty("--note-y",Math.round(v?.offsetTop||0)+"px");
 w.style.setProperty("--note-h",Math.floor(v?.height||innerHeight)+"px");
}
function openNotes634(list=false,filterKey=""){
 if(note634||demoReport631||pending&&pending.type!=="day")return;
 pauseReplay();
 const el=document.createElement("dialog");
 el.id="notes634";el.setAttribute("aria-labelledby","n-title634");
 outside750(el,()=>el.querySelector(".n-box:not([hidden])"));
 document.body.appendChild(el);
 const ctx=note634={el,y636:window.scrollY,x636:window.scrollX,run:s.run,trial,returnTo:document.activeElement,key:filterKey,query:"",limit:30,waiting:0,back:list,discard:false};
 el.addEventListener("cancel",e=>{e.preventDefault();const btn=el.querySelector(".n-write:not([hidden]) .wide636 button");if(btn)btn.click();else noteCancel634();});
 el.addEventListener("click",e=>{const btn=e.target.closest("[data-q634]");if(btn&&!btn.disabled)noteAct634(btn.dataset.q634);});
 el.addEventListener("input",e=>{
  if(e.target.id==="n-text634"){ctx.draft.text=e.target.value;ctx.discard=false;noteButton634();}
  if(e.target.id==="n-search634"){ctx.query=e.target.value;ctx.limit=30;noteListRows634();}
 });
 el.addEventListener("change",e=>{if(e.target.id==="n-filter634"){ctx.key=e.target.value;ctx.limit=30;noteListRows634();}});
 el.addEventListener("keydown",e=>{
  if(e.key!=="Enter"||!(e.metaKey||e.ctrlKey)||ctx.page!=="write"||e.isComposing)return;
  e.preventDefault();
  if(e.repeat||ctx.waiting||ctx.discard||blocked||pendingWrites626()||suspended634())return;
  noteAct634("save");
 });
 window.visualViewport?.addEventListener("resize",noteResize634);
 window.visualViewport?.addEventListener("scroll",noteResize634);
 window.addEventListener("resize",noteResize634);
 noteResize634();
 if(list)noteList634();else noteEdit634();
 el.showModal();fitNotes636();
 if(!list&&!compactPhone47())el.querySelector("textarea")?.focus({preventScroll:true});
}
let restoring636=false;
function restore636(n){
 const vp=window.visualViewport;
 const done=()=>{if(restoring636===done)restoring636=false;vp?.removeEventListener("resize",align);for(const k of ["pointerdown","touchstart","wheel","keydown"])window.removeEventListener(k,done,true);};
 const align=()=>{if(restoring636!==done||note634)return;
  if((vp?.scale||1)===1){window.scrollTo(n.x636,n.y636);refit723();}
 };
 if(restoring636)restoring636();restoring636=done;
 for(const k of ["pointerdown","touchstart","wheel","keydown"])window.addEventListener(k,done,true);
 vp?.addEventListener("resize",align);
 align();requestAnimationFrame(align);for(const ms of [120,350,650])setTimeout(align,ms);setTimeout(done,850);
}
function finishNotes634(saved=false){
 const n=note634;if(!n)return;
 window.visualViewport?.removeEventListener("resize",noteResize634);window.visualViewport?.removeEventListener("scroll",noteResize634);window.removeEventListener("resize",noteResize634);
 if(n.el.contains(document.activeElement))document.activeElement.blur();
 if(saved&&!n.removing){
  const from=n.el.querySelector(".n-end")?.getBoundingClientRect(),to=app.querySelector('.brand-mark623,.top47 [data-a="noteQuick634"],[data-a="noteQuick634"],[data-a="home47"] svg')?.getBoundingClientRect();
  if(from&&to&&from.width&&to.width&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
   for(let i=0;i<3;i++){
    const dot=document.createElement("i");dot.className="fly642";dot.style.top=from.y+"px";dot.style.left=from.x+i*6+"px";document.body.append(dot);
    motion642(dot,[{opacity:1,transform:"none"},{opacity:.2,transform:"translate("+(to.x+7-from.x)+"px,"+(to.y+10-from.y)+"px) scale(.5)"}],420,i*55);setTimeout(()=>dot.remove(),540+i*55)
   }
  }
 }
 note634=null;n.el.close();n.el.remove();
 restore636(n);
 if(n.returnTo?.isConnected)n.returnTo.focus?.({preventScroll:true});
 if(saved){
  const m=app.querySelector('.brand-mark623,.top47 [data-a="noteQuick634"],[data-a="noteQuick634"],[data-a="home47"] svg');
  if(m)m.animate?.([{transform:"scale(.75)"},{transform:"scale(1.13)"},{transform:"scale(1)"}],{duration:window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches?0:340});
  if(!undoTicket48){const t=document.createElement("div");t.className="n-toast634";t.setAttribute("role","status");t.textContent=n.removing?"Note supprimée":"Note enregistrée · Mes notes";document.body.appendChild(t);setTimeout(()=>t.remove(),1900);}
 }
}
function noteTop634(title,action="close",label="Fermer"){
 return '<header class="n-head"><div><div class="n-kicker">'+esc(trial?"ESSAI FICTIF":bookName())+'</div><h2 id="n-title634">'+title+'</h2></div>'+(action?nbtn634(label,action,'class="n-quiet"'):"")+'</header>';
}
function noteList634(){
 const n=note634;n.page="list";n.back=true;n.draft=null;n.discard=false;n.removing=false;n.waiting=0;
 const choices=new Map();for(const x of notesOf634())for(const t of x.links)choices.set(t.key,noteCaption634(t));
 if(n.key==="review47"||notesOf634().some(x=>x.review47===true&&!x.win638))choices.set("review47","À examiner");if(n.key==="pending635"||notesOf634().some(x=>x.late635))choices.set("pending635","À préciser · hors bilan");if(!choices.has(n.key)&&n.key!=="free")n.key="";
 const opts=[["","Toutes les notes"],["free","Sans lien"],...choices].map(([key,title])=>'<option value="'+esc(key)+'" '+(key===n.key?'selected':'')+'>'+esc(title)+'</option>').join("");
 n.el.innerHTML='<section class="n-box n-list">'+noteTop634("Mes notes")+
 '<div class="n-tools"><input id="n-search634" type="search" autocomplete="off" placeholder="Rechercher dans mes notes" aria-label="Rechercher dans mes notes" value="'+esc(n.query)+'"><select aria-label="Filtrer par lien" id="n-filter634">'+opts+'</select></div><div id="n-rows634"></div><footer>'+nbtn634("Nouvelle note","new",'class="primary"')+'</footer></section>';
 noteListRows634();
}
function noteListRows634(){
 note634.el.querySelector(".n-receipt634")?.remove();
 const n=note634,query=searchNorm(n.query);
 const xs=notesOf634().filter(x=>(!n.key||(n.key==="review47"?x.review47===true&&!x.win638:n.key==="pending635"?!!x.late635:n.key==="free"?!x.links.length:x.links.some(t=>t.key===n.key)))&&(!query||searchNorm(label635(x)+" "+x.text+" "+x.links.map(noteCaption634).join(" ")).includes(query))).sort((a,b)=>b.at-a.at);
 const searchField=n.el.querySelector("#n-search634");
 if(searchField&&!n.el.querySelector(".foldKey47")){
  const see=document.createElement("button");see.type="button";see.className="foldKey47";see.textContent="Résultats";searchField.after(see);
  see.onclick=()=>{searchField.blur();see.blur()};
  searchField.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();searchField.blur()}}
 }
 n.el.querySelector("#n-rows634").innerHTML=xs.length?xs.slice(0,n.limit).map(x=>(x.late635?nbtn634("Reprendre · "+esc(label635(x)),"resume635:"+x.id,'class="resume635"'):"")+nbtn634('<small>'+(x.review47===true?"À examiner · ":"")+prettyDay(day(x.at))+' · '+timeTxt(x.at)+esc(x.context635?' · '+x.context635:'')+'</small><span>'+esc(x.text)+'</span>'+(x.links.length?'<em>'+esc(x.links.map(noteCaption634).join(" · "))+'</em>':""),"edit:"+x.id,'class="n-row"')).join("")+(xs.length>n.limit?nbtn634("Voir plus","more"):""):'<p class="muted">'+(notesOf634().length?"Aucune note pour ce choix.":"Tu peux écrire ou dicter une note depuis le logo, même sans séance ouverte.")+'</p>';
}
function noteEdit634(x){
 const n=note634;n.page="write";n.discard=false;n.removing=false;
 n.draft=x?copy(x):{id:id4(),at:Date.now(),text:"",links:[]};n.initial=JSON.stringify(n.draft);n.editing=!!x;
 n.el.innerHTML='<section class="n-box n-write">'+noteTop634('Entre deux interactions<span class="n-end" aria-hidden="true"><i></i><i></i><i></i></span>',"close",n.back?"Retour":"Fermer")+
 '<textarea id="n-text634" aria-label="Texte de la note" rows="5" maxlength="4000" autofocus spellcheck="true" autocapitalize="sentences" placeholder="Écris ou dicte avec le micro du clavier…"></textarea>'+
 '<div class="n-tags" id="n-links634"></div><div class="n-info" role="status" id="n-state634"></div>'+
 '<footer>'+nbtn634(ic("layers")+' Rattacher',"link")+nbtn634("Enregistrer","save",'class="primary"')+'</footer>'+
 '<div class="n-extra">'+(x?'<small>'+prettyDay(day(x.at))+' · '+timeTxt(x.at)+'</small>'+nbtn634("Supprimer","delete",'class="danger n-quiet"'):nbtn634(ic("book")+' Mes notes',"list",'class="n-quiet"'))+'</div></section>';
 const field=n.el.querySelector("#n-text634");field.value=n.draft.text;
 const head48=n.el.querySelector(".n-kicker"),book48=document.createElement("span");
 book48.textContent=head48.textContent;head48.replaceChildren(book48);
 const source48=n.el.querySelector(".n-extra small");
 if(source48){const stamp=document.createElement("span");stamp.className="stamp48";stamp.textContent=source48.textContent;head48.appendChild(stamp)}
 
 if(compactPhone47())field.removeAttribute("autofocus");
 const mini47=document.createElement("button");mini47.type="button";mini47.className="foldKey47";mini47.textContent="Retour";
 mini47.setAttribute("aria-label","Masquer le clavier et revenir à la note");
 field.before(mini47);mini47.onclick=()=>{field.blur();mini47.blur()};
 pads636(n.el);
 noteChips634();noteButton634();
 if(n.el.open&&!compactPhone47()){field.focus({preventScroll:true});field.setSelectionRange(field.value.length,field.value.length);}
}
function noteChips634(){
 const n=note634;n.el.querySelector("#n-links634").innerHTML=(n.draft.late635?"":nbtn634(ic("pin47")+"<span>À examiner</span>","mark47",'aria-label="À examiner" aria-pressed="'+(n.draft.review47===true)+'"'))+n.draft.links.map((t,i)=>nbtn634(esc(noteCaption634(t))+" ×","remove:"+i,'aria-label="Retirer '+esc(noteCaption634(t))+'"')).join("");
 const btn=n.el.querySelector('[data-q634="link"]');btn.setAttribute("aria-expanded",String(!!n.el.querySelector(".n-attach")));
}
function noteButton634(){
 const n=note634;if(!n||n.page!=="write")return;
 const field=n.el.querySelector("#n-text634"),save=n.el.querySelector('[data-q634="save"]');
 if(!field)return;
 const locked=!!n.waiting;
 field.readOnly=locked;
 for(const btn of n.el.querySelectorAll("button"))btn.disabled=locked;
 save.disabled=locked||!field.value.trim()||suspended634()||blocked||pendingWrites626();
 const linkSave=n.el.querySelector('.n-attach [data-q634="save"]');if(linkSave)linkSave.disabled=save.disabled;
 const del=n.el.querySelector('[data-q634="delete"]');if(del)del.disabled=locked||suspended634()||blocked||pendingWrites626();
 save.textContent=locked?"En cours…":"Enregistrer";
 const status=n.el.querySelector("#n-state634");
 if(locked||suspended634()||blocked||pendingWrites626()){
  status.innerHTML='<span>'+esc(suspended634()?caution634():blocked||pendingWrites626()?"Écriture indisponible. Garde une copie du texte.":"Confirmation en attente…")+'</span>';
  if(suspended634()&&locked){status.innerHTML+=nbtn634("Sélectionner le texte","select")+nbtn634("Revérifier","retry");}
 }else if(!n.discard)status.textContent=field.value.length>=3800?field.value.length+" / 4 000":"";
}
function noteCancel634(toList=false){
 const n=note634;if(!n||n.waiting)return;
 if(n.el.querySelector(".n-attach")){hideLinks634();return;}
 if(n.page==="write")n.draft.text=n.el.querySelector("#n-text634")?.value??n.draft.text;
 if(n.page==="write"&&JSON.stringify(n.draft)!==n.initial){
  n.discard=true;n.goList=toList||n.back;
  n.el.querySelector("#n-state634").innerHTML="<span>Abandonner les modifications ?</span>"+nbtn634("Continuer","stay")+nbtn634("Abandonner","discard",'class="danger"');return;
 }
 if(n.page==="write"&&(n.back||toList))noteList634();else finishNotes634();
}
function hideLinks634(){
 const n=note634;n.el.querySelector(".n-attach")?.remove();n.el.querySelector(".n-write").hidden=false;fitNotes636();
 n.el.setAttribute("aria-labelledby","n-title634");
 noteChips634();noteButton634();n.el.querySelector('[data-q634="link"]').focus({preventScroll:true});
}
function showLinks634(){
 const n=note634;n.el.querySelector("textarea").blur();
 n.draft.text=n.el.querySelector("#n-text634").value;
 n.el.querySelector(".n-write").hidden=true;
 const titles=destinations634(),isOn=t=>n.draft.links.some(l=>l.key===t.key);
 n.links=titles.flatMap(a=>a[1]);
 const show=t=>nbtn634(esc(t.label),"add:"+n.links.indexOf(t),'aria-pressed="'+isOn(t)+'"');
 const html=titles.map(([label,opts],i)=>i===0?'<div class="n-tags">'+opts.map(show).join("")+'</div>':'<details '+(i===1||opts.some(isOn)?'open':'')+'><summary>'+label+'</summary><div class="n-tags">'+opts.map(show).join("")+'</div></details>').join("");
 n.el.insertAdjacentHTML("beforeend",'<section class="n-box n-attach">'+noteTop634("Rattacher",null).replace("n-title634","n-title-links634")+'<div class="n-choices">'+html+'</div><footer>'+nbtn634("Retour à la note","done")+nbtn634("Enregistrer la note","save",'class="primary"')+'</footer></section>');
 n.el.setAttribute("aria-labelledby","n-title-links634");
 n.el.querySelector('.n-attach [data-q634="save"]').disabled=!n.draft.text.trim()||suspended634()||blocked||pendingWrites626();
 n.el.querySelector('[data-q634="done"]').focus({preventScroll:true});
}
function noteCommit634(removing){
 const n=note634;
 if(!n||n.waiting||n.run!==s.run||n.trial!==trial||n.page!=="write")return;
 if(blocked||pendingWrites626()||suspended634()){noteButton634();return;}
 if(n.el.querySelector(".n-attach"))hideLinks634();
 n.discard=false;
 try{
  const x=copy(n.draft);x.text=n.el.querySelector("#n-text634").value.trim();x.edited=Date.now();if(!n.editing)x.at=x.edited;
  if(!x.text&&!removing)return;
  mutate(o=>{
   const notes=o.notes634||(o.notes634=[]),idx=notes.findIndex(t=>t.id===x.id);
   undoNotes48.set(o,x.id);if(n.editing!==(idx>=0))throw Error("Note modifiée entre-temps. Vérifie le carnet.");
   if(removing)notes.splice(idx,1);
   else if(idx>=0)notes[idx]=x;
   else{if(notes.length>=5000)throw Error("Ce carnet contient déjà 5 000 notes.");notes.push(x);}
  },false,true);
  n.waiting=s.rev;n.removing=removing;noteButton634();writeStatus630();noteReceipt634();
 }catch(e){n.el.querySelector("#n-state634").textContent=String(e.message||"Impossible d’enregistrer.");}
}
function noteReceipt634(){
 const n=note634;if(!n||n.page!=="write")return;
 if(!n.waiting||n.run!==s.run||n.trial!==trial||acked<n.waiting){noteButton634();return;}
 const back=n.back;
 if(back){
  const wasDeleted=n.removing,id=n.draft.id;
  noteList634();
  const shown=n.el.querySelector('[data-q634="edit:'+id+'"]');
  const msg634=wasDeleted?"Note supprimée":shown?"Note enregistrée":
   (n.key||n.query)?"Note enregistrée hors du filtre actuel.":"Note enregistrée dans Mes notes.";
  const receipt=document.createElement("div");
  receipt.className="n-info n-receipt634";receipt.setAttribute("role","status");
  receipt.textContent=msg634;
  if(!shown&&!wasDeleted)receipt.insertAdjacentHTML("beforeend",nbtn634("Relire","edit:"+id));
  n.el.querySelector(".n-tools").after(receipt);
 }else{finishNotes634(true);if(!n.removing)requestAnimationFrame(()=>ripple47(null,"note",app.querySelector('[data-a="noteQuick634"]')))}
 if(modal?.type==="profile"||modal?.type==="mainMenu"||homeVisible47()||modal?.type==="suite45")draw();
}
function noteAct634(action){
 const n=note634;if(!n)return;
 const [a,k]=action.split(":");
 if(a==="retry"){ixNotify634();return;}
 if(a==="select"){const field=n.el.querySelector("textarea");field.focus();field.select();return;}
 if(n.waiting)return;
 if(a==="mark47"&&n.page==="write"){n.draft.review47=!n.draft.review47;n.discard=false;noteChips634();noteButton634();return}
 if(a==="close")return noteCancel634();
 if(a==="list")return noteCancel634(true);
 if(a==="stay"){n.discard=false;noteButton634();return;}
 if(a==="discard"){if(n.goList)noteList634();else finishNotes634();return;}
 if(a==="edit"){const x=notesOf634().find(o=>o.id===k);if(x?.win638){finishNotes634();panel38("form",x);return}}
 if(a==="new"){noteEdit634();return;}
 if(a==="resume635"){
   const x=notesOf634().find(o=>o.id===k),r=x?.late635;
   if(!r||!recallCode716(s,r.id)||pending||hasDraft630(modal)){n.el.querySelector("#n-rows634").prepend("Ferme la fiche en cours ou vérifie le code, puis reprends depuis Réglages → Mes notes.");return;}
   finishNotes634();modal={type:"quickRecall",day62:r.d,id:r.id,noteDraft:x.text===empty635?"":x.text,values:Object.fromEntries(Object.entries(r.values).map(([k,v])=>[k,String(v)])),ref635:x.id,edit635:x.edited,initialValues:{},initialActivity:"",activity:r.activity||"",from:r.from||"",to:r.to||"",fromBoard64:true};draw();return;
  }
 if(a==="edit"){const x=notesOf634().find(o=>o.id===k);if(x)noteEdit634(x);return;}
 if(a==="more"){n.limit+=30;noteListRows634();return;}
 if(a==="save"){noteCommit634(false);return;}
 if(a==="delete"){
  n.discard=true;n.el.querySelector("#n-state634").innerHTML="<span>Supprimer cette note ?</span>"+nbtn634("Garder","stay")+nbtn634("Supprimer","erase",'class="danger"');return;
 }
 if(a==="erase"){noteCommit634(true);return;}
 if(a==="link"){showLinks634();return;}
 if(a==="done"){hideLinks634();return;}
 if(a==="remove"&&n.draft.late635&&n.draft.links[Number(k)]?.key==="eleve:"+n.draft.late635.id){n.el.querySelector("#n-state634").textContent="Cet élève porte les compteurs en attente.";return;}
 if(a==="remove"){n.draft.links.splice(Number(k),1);n.discard=false;noteChips634();noteButton634();}
 if(a==="add"){
  const t=n.links[Number(k)],i=n.draft.links.findIndex(u=>u.key===t.key);
  if(i>=0)n.draft.links.splice(i,1);else n.draft.links.push(t);
  n.el.querySelector('[data-q634="'+action+'"]').setAttribute("aria-pressed",String(i<0));n.discard=false;
 }
}

function chrome625(active, menuOpen){
 const tabs=[["observer","Observer","Observer"],["bilan","Bilan","Bilan"],["codes","Classe","Classe, élèves et groupes"]];

 return '<header class="navigation brand-nav623 chrome625"><button type="button" class="ix-brand625" data-a="home47" aria-label="Accueil">'+ic("home47")+'<span class="ix-word625" aria-hidden="true">Interactions</span></button>'+
  '<nav class="tabs ix-segment625" aria-label="Rubriques">'+tabs.map(([k,t,label])=>b(navMark(k,t),"tab:"+k,'aria-label="'+label+'" '+(active===k?'aria-current="page"':""))).join("")+'</nav>'+
  b(navMark("settings","Réglages"),"menu",'class="tab-menu" aria-label="Réglages" aria-haspopup="dialog" aria-expanded="'+menuOpen+'"')+'</header>';
}
function observerToolbar625(context, scopes, options){
 return '<div class="ix-toolbar625"><div class="ix-context625">'+context+'</div><div class="ix-cohort625" role="group" aria-label="Élèves à afficher">'+scopes+'</div><div class="ix-options625">'+options+'</div></div>';
}
function animateBrand625(){
 if(document.getElementById("start630"))return;
 if(brandAnimated625||demoReport631||blocked||document.hidden||typeof window.requestAnimationFrame!=="function")return;
 // Wait for a paintable navigation, never for input. A redraw can replace the glyph, not replay the animation.
 const mark=app.querySelector(".home47 .brand-mark623");
 if(!mark)return;brandAnimated625=true;
 if(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)return;
 window.requestAnimationFrame(()=>window.requestAnimationFrame(()=>{
  if(document.hidden)return;
  app.querySelector(".home47 .brand-mark623")?.setAttribute("data-arrive625","");nav642();
 }));
}

function initialWorkspace65(){
 if(!BOOT.native||trial||BOOT.startTab==="bilan"||openingMode65(s)!=="late")return;
 // View only: no write, no new observation window.
 navigate63=true;nav64={place:s.place,cohort:s.cohort,mode:s.mode,full:fullPlanInFocus,boardBelow:!!s.boardBelow,outing:s.place==="autre"&&/^sortie\b/i.test(s.activity||"")};
}
const weekOrder65=[1,2,3,4,5,6,0];
function openingGrid65(m){
 const fields=m.fields65;
 return '<p class="muted">Ce réglage choisit uniquement l’écran à l’ouverture. Il ne lance pas une observation et ne change jamais le mode pendant que tu utilises l’app.</p>'+
 '<label class="opening-toggle65"><input id="opening-auto65" type="checkbox" '+(m.auto?"checked":"")+'> <span>Choisir le mode selon mes horaires</span></label>'+
 '<div class="opening-body65"'+(m.auto?"":" hidden")+'><p class="muted">Dans une plage : Direct. Hors plage : Différé. Laisse les deux heures vides si tu n’as pas cours.</p>'+
 weekOrder65.map(i=>'<details class="opening-row65" data-opening-day65="'+i+'"'+(m.expanded65.includes(i)?' open':'')+'><summary><strong>'+days65[i]+'</strong><span>'+
 esc(fields[i].filter(a=>a[0]&&a[1]).map(a=>a.join("–")).join(" · ")||"Pas de cours")+'</span></summary>'+
 [0,1].map(j=>'<div class="opening-time65"><span>Plage '+(j+1)+'</span>'+[0,1].map(k=>'<label class="sr-only" for="opening65-'+i+'-'+j+'-'+k+'">'+days65[i]+" · plage "+(j+1)+" · "+(k?"fin":"début")+'</label><input id="opening65-'+i+'-'+j+'-'+k+'" type="time" value="'+esc(fields[i][j][k])+'">').join("")+'</div>').join("")+'</details>').join("")+
 '</div><div class="row">'+b("Remettre mes horaires de départ","openingReset65")+b("Enregistrer","openingSave65",'class="primary"')+'</div>'+
 '<p class="muted">L’accueil propose en priorité le Direct pendant ces plages, le Différé le reste du temps. Le Direct reste limité à 8 h – 17 h. Tu peux toujours consulter le plan.</p>';
}
function openingDraft65(v=s.opening65||openingDefaults65()){
 return {type:"opening65",auto:v.auto,fields65:v.slots.map(row=>[0,1].map(j=>row[j]?.slice()||["",""])),expanded65:[new Date().getDay()]};
}
function readOpening65(m){
 const cb=document.querySelector("#opening-auto65");if(cb)m.auto=cb.checked;
 for(const i of weekOrder65)for(const j of [0,1])for(const k of [0,1]){
  const el=document.querySelector("#opening65-"+i+"-"+j+"-"+k);if(el)m.fields65[i][j][k]=el.value;
 }
 const list=app.querySelectorAll("[data-opening-day65][open]");
 if(list.length)m.expanded65=[...list].map(el=>Number(el.dataset.openingDay65));
}
function normalizeOpening65(m){
 const slots=m.fields65.map((row,i)=>{
  for(const [a,b] of row)if(!!a!==!!b||a&&(!agendaHour63(a)||!agendaHour63(b)||a>=b)){
   if(!m.expanded65.includes(i))m.expanded65.push(i);
   throw Error(days65[i]+" : indique deux heures, avec une fin après le début, ou laisse les deux vides.");
  }
  const spans=row.filter(([a])=>!!a).sort((a,b)=>a[0].localeCompare(b[0]));
  if(spans.length===2&&spans[0][1]>spans[1][0]){
   if(!m.expanded65.includes(i))m.expanded65.push(i);
   throw Error(days65[i]+" : les deux plages se chevauchent.");
  }
  return spans;
 });
 return {auto:m.auto,slots};
}

let recentPastSaved65=null;
function previousDay65(n=1,d=day()){
 return new Date(Date.parse(d+"T12:00:00Z")-n*86400000).toISOString().slice(0,10);
}
function options636(m){
 const now=m.day62||day(),out=[],seen=new Set();
 const add=(name,from,to,source,a)=>{
  const key=JSON.stringify([from,to,name,source]);if(seen.has(key))return;seen.add(key);
  out.push({name:name||"Sans intitulé",from,to,source,a});
 };
 const r=recallAgain64(m);if(r)add(r.activity,r.from,r.to,"Dernier choix","reuseRecall64");
 for(const w of recallSlots62(m))add(w.activity||w.discipline,timeTxt(w.start),timeTxt(w.end),"Observé","quickSlot:"+w.id);
 for(const {r,i} of recallAgenda63(m))add(r.activity,r.from,r.to,r.group?"Prévu · "+r.group:"Prévu","recallAgenda63:"+i);
 return out;
}
function recallFinder65(term){
 const m=modal,key=activityKey(term),d=m.day62||day(),today=day();
 const rows=options636(m).filter(x=>activityKey(x.name).includes(key));
 const prior=[],seen=new Set();
 const add=(date,title,origin)=>{
  if(date===d||!title||date>today||!agendaDate63(date)||!activityKey(title).includes(key))return;
  const k=date+"|"+activityKey(title);if(seen.has(k))return;seen.add(k);prior.push({date,title,origin});
 };
 if(key){
  for(const z of searchIndex)for(const title of z.activities||[])add(z.day,title,"Journal");
  for(const z of [...(s.live?[s.live]:[]),...(!BOOT.native?demoSessions:[])])for(const w of z.windows)add(z.day,w.activity||w.discipline,"Journal");
  for(const date of weekDates54(today).concat(weekDates54(previousDay65(7))))for(const r of agendaFor63(s,date))add(date,r.activity,"Prévu");
 }
 prior.sort((a,b)=>b.date.localeCompare(a.date));m.hit636=prior.slice(0,12);
 const line=(name,info,time,a)=>b('<span>'+esc(name)+'<small>'+esc(info)+'</small></span><strong>'+esc(time)+'</strong>',a,'class="pick636"');
 return (rows.length?rows.map(x=>line(x.name,x.source,x.from+"–"+x.to,x.a)).join(""):'<p>Aucun créneau terminé trouvé pour ce jour. Tu peux saisir les heures.</p>')+
 (prior.length?'<strong>Autres jours</strong>'+m.hit636.map((x,i)=>line(x.title,x.origin,prettyDay(x.date),"hit636:"+i)).join(""):"");
}
function resolve636(m){
 const x=m.target636;if(!x)return;delete m.target636;
 const rows=options636(m).filter(o=>activityKey(o.name)===activityKey(x.title));
 if(rows.length&&rows.every(o=>o.from===rows[0].from&&o.to===rows[0].to)){
  Object.assign(m,{activity:x.title,from:rows[0].from,to:rows[0].to,view636:"time",find65:"",dayNotice65:""});
 }else if(!rows.length)Object.assign(m,{activity:x.title,view636:"time",dayNotice65:"Intitulé repris. Précise les heures."});
 else Object.assign(m,{view636:"find",find65:x.title,dayNotice65:"Plusieurs horaires possibles. Choisis la séance."});
 m.scroll636=true;
}
function recallDateTools65(m){
 const d=m.day62||day(),y=previousDay65(),today=day();
 const opt=(title,a,on)=>b(title,a,'aria-pressed="'+on+'"');
 return '<div class="date636">'+opt("Aujourd’hui","recallDate65:"+today,d===today)+opt("Hier","recallDate65:"+y,d===y)+
 '<label class="cal636" data-picked="'+(d<y)+'"><span>'+(d<y?esc(prettyDay(d).slice(0,5)):"Autre date")+'</span><input id="recall-calendar65" aria-label="Autre date" type="date" max="'+today+'" value="'+d+'"></label></div>'+
 (pending?.type==="recallDay65"?'<p role="status">Lecture du journal…</p>':days.includes(d)&&!m.history65?b("Lire le journal du jour","recallArchives630"):"")+
 (m.dayNotice65?'<p role="status">'+esc(m.dayNotice65)+'</p>':"");
}
function recallRows716(m,d=m.day62||day()){
 const previous=d<day();
 const rows=previous?pastCodes716(s,d):s.codes;
 if(m.all716)return rows;
 const members=new Set(m.members64);
 return rows.filter(c=>members.has(c.id))
}
// Un changement de date ne doit ni masquer ni effacer une valeur, même
// un zéro dans un autre onglet. Garder la date et les heures en cas de refus.
function checkDraftDate716(m,d){
 const single=m.type==="quickRecall";
 const ids=single?null:new Set(recallRows716(m,d).map(c=>c.id));
 const all=single?null:{...m.valuesByType62,[m.scene]:m.values};
 for(const k of K){
  const values=single?{[m.id]:m.values[k]}:all[k]||{};
  for(const [key,v] of Object.entries(values)){
   if(!String(v??"").trim())continue;
   const id=Number(key);
   if(single?(d<day()?eligible714(s,id,d):!!byId(id)):ids.has(id))continue;
   delete m.target636;
   throw Error("Date inchangée. "+(recallCode716(s,id)?.name||"Code")+" · "+obsName(k)+" ne peut pas être enregistré le "+prettyDay(d)+". Vide ce compteur ou garde la date précédente.")
  }
 }
}
function setRecallDate65(d){
 if(!["quickRecall","retrospective"].includes(modal?.type))return;
 if(!agendaDate63(d)||d>day())throw Error("Choisis une date passée ou aujourd’hui.");
 if(modal.day62===d){
  if(days.includes(d)&&!modal.history65){
   if(modal.type==="quickRecall")readQuickDraft(modal);else readGroupRecall(modal);
   request("recallDay65",{d});
  }
  return;
 }
 if(modal.type==="quickRecall")readQuickDraft(modal);else readGroupRecall(modal);
 checkDraftDate716(modal,d);
 modal.recallQuery63="";
 Object.assign(modal,{day62:d,from:"",to:"",activity:"",slot62:undefined,planSlot63:undefined,custom62:false,history65:undefined,dayNotice65:"",find65:"",scroll636:true,view636:""});
 if(!days.includes(d)&&!searchIndex.some(x=>x.day===d)){modal.history65=[];resolve636(modal);draw();return;}
 request("recallDay65",{d});
}
function recallTime65(d,hm){
 if(!agendaDate63(d)||d>day())throw Error("Choisis une date passée ou aujourd’hui.");
 const norm=normalizeTime68(hm);
 if(!agendaHour63(norm))throw Error("Indique le début et la fin du créneau, par exemple 1000 et 1030.");
 return agendaAt63(d,norm);
}
function commitRecall65(m,items){
 for(const {scene,values} of items)for(const [id,n] of values)if(!Number.isInteger(n)||n<0||n>99){
  const one=m.type==="quickRecall";
  if(!one){
   m.recallQuery63="";
   if(m.scene!==scene){
    m.valuesByType62??={};m.valuesByType62[m.scene]=m.values;
    m.scene=scene;m.values=m.valuesByType62[scene]||{};
   }
  }
  window.requestAnimationFrame?.(()=>{
   if(modal!==m)return;
   const field=app.querySelector(one?"#quick-count-"+scene:'[data-recall="'+id+'"]');
   field?.setAttribute("aria-invalid","true");
   field?.scrollIntoView?.({block:"center"});
  });
  throw Error((recallCode716(s,id)?.name||"Code")+" · "+obsName(scene)+" — entre un nombre entier de 0 à 99 ou laisse la case vide.");
 }
 const d=m.day62||day(), from=recallTime65(d,m.from),to=recallTime65(d,m.to),at=Date.now();
 if(from>=to||to>at)throw Error("Choisis un créneau terminé, avec une fin après le début.");
 const pack={d,activity:m.activity,from,to,items};if(m.type==="quickRecall"&&(m.ref635||m.noteDraft?.trim()))pack.memo635={id:m.id,text:m.noteDraft||"",ref:m.ref635,edit:m.edit635};
 m.from=timeTxt(from);m.to=timeTxt(to);
 if(d<day(at)){
  // Validate a detached draft first. Native reloads the relevant archives and checks duplicates again.
  pastRecall65(s,[],pack,at,schoolGuard());
  request("savePastRecall65",{pack,run:s.run});return false;
 }
 if(s.live?.day<d){
  rollTodayRecall68(s,pack,at,schoolGuard());
  request("rollRecall68",{pack,run:s.run,rev:s.rev});return false;
 }
 if(BOOT.native){
  todayRecall617(s,[],pack,at,schoolGuard());
  request("saveTodayRecall617",{pack,run:s.run,rev:s.rev});return false;
 }
 checkRecallArchives617(demoSessions,pack);
 mutate(n=>{attach635(n,pack);for(const {scene,values} of items)saveRecall(n,{scene,activity:m.activity,from,to,values},at,schoolGuard());},false);
 rememberRecall64(m);return true;
}

function overlapIndex67(records){
 const index=new Map(), seen=new Set(), coverage=new Map(), now=Date.now();
 for(const x of records.filter(Boolean)){
  if(seen.has(x.id))continue;seen.add(x.id);
  const ws=new Map(x.windows.map(w=>[w.id,w]));
  // Une plage sans pointage individuel couvre tout de même les présents.
  // Une plage sans durée ne suffit pas. Les traces datées restent lisibles.
  for(const w of x.windows)if((w.end??now)>w.start)for(const p of w.present){
   const key=w.scene+":"+p, intervals=coverage.get(key)||[];
   intervals.push([w.start,w.end??now]);coverage.set(key,intervals);
  }
  for(const e of x.events){
   const w=ws.get(e.w);if(!w||e.p===null||e.cancel||e.kind!=="observation")continue;
   const key=w.scene+":"+e.p, a=index.get(key)||[];
   a.push(e.at);index.set(key,a);
  }
 }
 for(const a of index.values())a.sort((x,y)=>x-y);
 return {events:index,coverage};
}
function overlapRows67(d,index){
 function lowerBound(a,t){
  let l=0,h=a.length;
  while(l<h){const mid=(l+h)>>>1;if(a[mid]<t)l=mid+1;else h=mid;}
  return l;
 }
 return d.values.flatMap(([p,late])=>{
  const key=d.scene+":"+p,a=index.events.get(key)||[],direct=lowerBound(a,d.to)-lowerBound(a,d.from);
  const covered=index.coverage.get(key)?.some(([start,end])=>start<d.to&&end>d.from);
  return direct>0||covered?[{p,direct,late}]:[];
 });
}
function overlapMarkup67(rows,codes){
 if(!rows.length)return "";
 const list=rows.map(({p,direct,late})=>'<li><b>'+esc(codes.get(p)||"Code historique")+'</b><span>'+(direct?direct+' en direct':'Plage commune sans pointage direct')+' · '+late+' en différé</span></li>').join("");
 const note="Même élève et même type pendant tout ou partie du créneau. Les durées peuvent différer. Les compteurs restent séparés.";
 return '<div class="overlap-box67"><p>'+note+'</p><ul class="list">'+list+'</ul></div>';
}

function voicesSummary68(sessions,eligible,voices,plages,ms,x){
 if(!eligible.size)return '<div class="noVoice716"><strong>Prises de parole</strong><p>'+(plages.length?"Aucun élève présent sur ces plages.":"Aucune plage de parole suivie pour cette sélection.")+'</p></div>';
 const names=new Map();
 for(const x of sessions.slice().sort((a,b)=>a.start-b.start))for(const p of x.codes)names.set(p.id,p.name);
 const all=[...voices].map(id=>names.get(id)||byId(id)?.name||"Code historique").sort(collate.compare);
 const chips=arr=>'<div class="voice-chips68 chips642">'+arr.map(n=>'<span>'+esc(n)+'</span>').join("")+'</div>';
 const rest=[...eligible].filter(id=>!voices.has(id)).map(id=>names.get(id)||byId(id)?.name||"Code historique").sort(collate.compare);
 const hit=voices.size,tot=eligible.size,pct=100*hit/tot;
 const levels=x.eligible.level;
 const rows=["CE1","CE2","?"].filter(k=>levels[k]).map(k=>{
  const {p,h}=levels[k];
  const missing=[...p].filter(id=>!h.has(id));
  const names=new Map();
  for(const z of sessions)for(const c of z.codes)names.set(c.id,c.name);
  return '<details><summary><b>'+(k==="?"?"Niveau inconnu":k)+'</b> '+h.size+' / '+p.size+'</summary><div>'+
   (missing.length?'Sans parole relevée · '+missing.map(id=>esc(names.get(id)||"Ancien")).join(" · "):'Au moins un relevé pour chaque présent.')+'</div></details>'
 }).join("");
 const detail='<details class="people715"><summary>Élèves et niveaux</summary>'+
  (rows?'<div class="levels714">'+rows+'</div><small>'+(filterGroup?'Groupe observé uniquement':'Tous groupes, classe entière comprise')+'</small>':"")+
  (rest.length?'<p>Sans parole relevée · '+rest.length+'</p>'+chips(rest):"")+
  (hit?'<p>Avec parole relevée · '+hit+'</p>'+chips(all):"")+'</details>';
 return '<section class="voice47"><div class="dial47"><svg viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="36"/><circle cx="42" cy="42" r="36" stroke-dasharray="'+(2.2619467*pct)+' 227" transform="rotate(-90 42 42)"/></svg><strong>'+hit+'<small> / '+tot+'</small></strong></div>'+
 '<div><strong>Élèves entendus</strong><small>'+(rest.length?rest.length+" sans parole relevée":"Au moins un relevé de parole")+'</small>'+detail+'</div></section>';
}
// La consultation utilise les mêmes occurrences que le menu Séance. Une activité déplacée
// garde son index d'origine pour la modification et l'annulation à cette date.
const minute51=h=>Number(h.slice(0,2))*60+Number(h.slice(3,5));
const dayText51=d=>new Date(d+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
const sub51=r=>r.discipline||knownSubject55(r.activity)||"Autre";
const sample51=()=>[
 ["08:30","08:45","Accueil","EMC",""],["08:45","09:15","Fluence","Français","CE1"],
 ["08:45","09:15","Lecture autonome","Français","CE2"],["09:15","09:40","Calcul mental","Mathématiques",""],
 ["10:00","10:45","Jeux de relais","EPS",""],["13:30","14:15","Paysages","Arts plastiques",""]
].map(([from,to,activity,discipline,group],i)=>({current:{from,to,activity,discipline,group,place:i===4?"cour":"classe"},i}));
function spread51(rows){
 const tracks=[];
 for(const x of rows){
  const r=x.current;
  x.start=minute51(r.from);x.stop=minute51(r.to);
  let k=tracks.findIndex(end=>end<=x.start);if(k<0)k=tracks.length;
  x.lane=k;tracks[k]=x.stop
 }
 return tracks.length
}
const metrics52='<details class="measure52"><summary>Mesures d’affichage</summary><output></output></details>';
function read52(){
 const node=document.querySelector('.measure52[open] output');if(!node)return;
 const box=document.querySelector('.planner51 .slot51'),panel=node.closest('.sheet-body629'),v=window.visualViewport;
 const r=e=>Math.round(e.getBoundingClientRect().height);
 node.textContent=['7.1 · pixels CSS','Fenêtre '+innerWidth+' × '+innerHeight,v?'Zone visible '+Math.round(v.width)+' × '+Math.round(v.height)+' · zoom '+v.scale.toFixed(2):'',panel?'Panneau '+panel.clientHeight+' px':'',box?'Première carte '+r(box)+' px · texte '+getComputedStyle(box.querySelector("strong")).fontSize:'Aucun créneau'].filter(Boolean).join('\n')
}
document.addEventListener("toggle",e=>{if(e.target?.matches?.(".measure52[open]"))read52()},true);
window.addEventListener("resize",()=>requestAnimationFrame(read52));
window.visualViewport?.addEventListener("resize",()=>requestAnimationFrame(read52));
function line51(list,d,demo){
 if(!list.length)return "";
 spread51(list);
 return demo?"":'<span class="clock51" hidden></span>'
}
function cards51(list,d,demo){
 let until=-1;const now=minute51(timeTxt(Date.now()));
 const card=({current:r,i,start,stop,patch})=>{
  const live=!demo&&d===day()&&start<=now&&now<stop;
  const icon=ic(subjectVisual551[sub51(r)]?.[0]||"journal");
  const extra=[r.group||'Classe entière',r.place!=="classe"&&places63[r.place],patch&&"Modifié",r.group&&!demo&&!agendaCohort63(s,r.group)&&"Groupe à vérifier"].filter(Boolean);
  const title='<span class="time51">'+r.from+'<small>'+r.to+'</small></span><span class="block51"><i>'+icon+'</i><span><strong>'+esc(r.activity)+'</strong><small>'+esc(extra.join(" · "))+'</small></span><span class="mins51">'+(live?'<b>En cours</b>':'')+(stop-start)+' min</span></span>';
  const attr='class="slot51" '+subjectAttrs614(sub51(r))+' data-idx51="'+i+'"'+(live?' aria-current="time"':'');
  return demo?'<div '+attr+'>'+title+'</div>':b(title,"exceptionEdit68:"+i,attr+' aria-label="'+esc([r.from+' à '+r.to,r.activity,sub51(r),...extra,'Ajuster pour cette date'].filter(Boolean).join(', '))+'"')
 };
 const level=x=>String(x.current.group||"").trim().toUpperCase().replace(/\s/g,"");
 const used=new Set();let html="";
 for(const x of list){
  if(used.has(x))continue;
  const l=level(x),other=l==="CE1"?"CE2":l==="CE2"?"CE1":"";
  const y=other&&list.find(z=>!used.has(z)&&level(z)===other&&z.start>=x.start&&z.start<x.stop);
  if(until>=0&&x.start-until>=10)html+='<div class="gap51">'+(x.start-until)+' min sans créneau</div>';
  used.add(x);until=Math.max(until,x.stop);
  if(!y){html+=card(x);continue}
  used.add(y);until=Math.max(until,y.stop);
  html+='<div class="pair52">'+(l==="CE1"?card(x)+card(y):card(y)+card(x))+'</div>'
 }
 return html
}
function planDateMenu68(m){
 const d=m.day,today=day(),start=weekBounds68(d).start;
 const all=agendaEntries68(s,d).map((x,i)=>({...x,i})),inactive=all.filter(x=>!x.current);
 const demo=!s.agenda63?.length&&!inactive.length&&!s.exceptions68?.length;
 const list=demo?sample51():all.filter(x=>x.current).sort((a,b)=>a.current.from.localeCompare(b.current.from)||a.current.to.localeCompare(b.current.to));
 const leap=(amount,txt)=>b(ic('next47'),"exceptionDay68:"+previousDay65(-amount,d),'aria-label="'+txt+'" class="weekMove51"');
 const weeks=Array.from({length:7},(_,i)=>{
  const when=previousDay65(-i,start),slots=agendaFor63(s,when);
  const color=slots.slice(0,4).map(r=>'<i'+subjectAttrs614(sub51(r))+'></i>').join('');
  return b('<small>'+['L','M','M','J','V','S','D'][i]+'</small><strong>'+Number(when.slice(-2))+'</strong><span>'+color+'</span>',"exceptionDay68:"+when,'aria-label="'+esc(dayText51(when)+', '+slots.length+' créneaux')+'" aria-pressed="'+(d===when)+'"'+(when===today?' aria-current="date"':''))
 }).join("");
 const daynav='<div class="date51">'+leap(-7,'Semaine précédente')+'<label><strong>'+esc(dayText51(d))+'</strong>'+ic("next47")+'<input id="exception-day68" type="date" aria-label="Choisir le jour" value="'+esc(d)+'"></label>'+leap(7,'Semaine suivante')+'</div>';
 const nav='<div class="week51" role="group" aria-label="Jours de la semaine">'+weeks+'</div>';
 const tool='<div class="tools51">'+b(ic("clock")+" Aujourd’hui","exceptionDay68:"+today)+b(ic("file")+" Importer","importTable63:agenda",'aria-label="Importer ou gérer l’emploi du temps"')+'</div>';
 const rail=line51(list,d,demo),cue=cues51(list,d,demo);
 let empty='';
 if(!demo&&!list.length){
  const poss=new Set((s.agenda63||[]).map(r=>r.date).filter(Boolean));
  if((s.agenda63||[]).some(r=>r.weekday))for(let j=1;j<=14;j++)poss.add(previousDay65(-j,d));
  const nearest=[...poss].filter(v=>v!==d&&agendaFor63(s,v).length).sort(),hit=nearest.find(v=>v>d)||nearest.at(-1);
  empty='<div class="emptyDay51">'+ic("clock")+'<strong>Aucun créneau ce jour</strong>'+(hit?b(esc(dayText51(hit))+ic("next47"),"exceptionDay68:"+hit):'')+'</div>'
 }
 const dropped=inactive.length?'<div class="off51"><strong>Créneaux écartés</strong>'+inactive.map(({source:r,detached,i})=>b('<span>'+r.from+' · '+esc(r.activity)+'<small>'+(detached?'Créneau d’origine modifié':'Annulé ce jour')+'</small></span>'+ic("next47"),"exceptionEdit68:"+i)).join("")+'</div>':'';
 const name=demo?'<div class="sample51"><strong>Exemple de journée</strong><small>Aucun emploi du temps importé. Cet exemple reste hors du carnet.</small></div>':"";
 const head=demo?name+b(ic("file")+" Importer mon emploi du temps","importTable63:agenda",'class="add51 primary"'):daynav+nav+tool;
 return '<section class="planner51" data-day="'+esc(d)+'"><div class="datePanel51">'+head+rail+cue+'</div><div class="course51">'+empty+cards51(list,d,demo)+dropped+(!demo&&list.length?'<p class="muted hintPlan51">Touche un créneau pour ajuster cette journée.</p>':'')+metrics52+'</div></section>'
}
function cues51(list,d,demo){
 if(demo||d!==day())return "";
 const now=minute51(timeTxt(Date.now())),active=list.filter(x=>x.start<=now&&now<x.stop),next=list.find(x=>x.start>now);
 const jump=(x,title,all)=>b(title+' · '+(all?.length>1?all.length:x.current.from),'jump51:'+x.i,'aria-label="'+title+' · '+esc(all?.length>1?all.length+" créneaux simultanés":x.current.activity)+'"');
 return (active.length||next)?'<div class="cue51">'+(active.length?jump(active[0],"En cours",active):'')+(next?jump(next,"À suivre"):'')+'</div>':''
}
// Garder la position de lecture pendant que le repère horaire avance.
let minuteTimer51=0;
function watchClock51(open){
 clearTimeout(minuteTimer51);
 if(!open)return;
 const root=app.querySelector('.planner51'),d=root?.dataset.day;
 if(!root||root.querySelector(".sample51")||!root.querySelector('.clock51'))return;
 const update=()=>{
  if(!root.isConnected||modal?.type!=="planDate68")return;
  const list=agendaEntries68(s,d).map((x,i)=>({...x,i})).filter(x=>x.current).sort((a,b)=>a.current.from.localeCompare(b.current.from)||a.current.to.localeCompare(b.current.to));
  if(!list.length)return;
  const clock=root.querySelector('.clock51');
  if(!clock)return;
  clock.outerHTML=line51(list,d,false);
  const old=root.querySelector('.cue51'),cue=cues51(list,d,false);
  if(!old?.contains(document.activeElement)){
   if(old)old.outerHTML=cue;else if(cue)root.querySelector('.datePanel51').insertAdjacentHTML('beforeend',cue)
  }
  const now=minute51(timeTxt(Date.now()));
  for(const x of list){
   const el=root.querySelector('[data-idx51="'+x.i+'"]');if(!el)continue;
   const active=d===day()&&x.start<=now&&now<x.stop;
   if(active===el.hasAttribute("aria-current"))continue;
   if(active){el.setAttribute('aria-current','time');el.querySelector('.mins51').insertAdjacentHTML('afterbegin','<b>En cours</b>')}
   else{el.removeAttribute('aria-current');el.querySelector('.mins51 b')?.remove()}
  }
  minuteTimer51=setTimeout(update,60100-Date.now()%60000)
 };
 minuteTimer51=setTimeout(update,60100-Date.now()%60000)
}

function exceptionEdit68(m){
 const {source,date,patch,detached}=m;
 const dateText=prettyDay(date),r=m.draft;
 const recap='<p><b>'+esc(source.activity)+'</b> · '+source.from+'–'+source.to+' · '+esc(dateText)+'</p>';
 if(detached)return recap+'<p>Le créneau d’origine a changé ou n’existe plus dans cet emploi du temps. Cette exception n’est pas appliquée.</p>'+b("Retirer cette ancienne exception","exceptionRestore68");
 return recap+'<p class="muted">Les autres jours ne changent pas. Une modification de l’emploi du temps n’ajoute aucun relevé.</p>'+
  '<label>Intitulé pour ce jour <input id="exception-name68" maxlength="42" value="'+esc(r.activity)+'"></label>'+
  '<div class="field-grid"><label>De <input id="exception-from68" type="time" value="'+esc(r.from)+'"></label><label>À <input id="exception-to68" type="time" value="'+esc(r.to)+'"></label></div>'+
  '<label>Matière <select id="exception-subject68">'+disciplineOptions54(r.discipline||"")+'</select></label>'+
  '<label>Lieu <select id="exception-place68">'+L.map(k=>'<option value="'+k+'" '+(r.place===k?"selected":"")+'>'+esc(places63[k]||k)+'</option>').join("")+'</select></label>'+
  '<div class="row">'+b("Enregistrer ce remplacement","exceptionSave68",'class="primary"')+
  (patch&&patch.replacement===null?"":b("Annuler ce créneau ce jour","exceptionCancelAsk68"))+
  (patch?b("Rétablir l’emploi du temps d’origine","exceptionRestore68"):"")+'</div>';
}
function editDraft68(m){
 const fields={activity:"exception-name68",from:"exception-from68",to:"exception-to68",discipline:"exception-subject68",place:"exception-place68"};
 for(const [k,id] of Object.entries(fields)){
  const e=document.querySelector("#"+id);if(e)m.draft[k]=e.value;
 }
}

function weekBounds68(d=day()){
 if(!agendaDate63(d))throw Error("Semaine invalide.");
 const ref=new Date(d+"T12:00:00Z"),back=(ref.getUTCDay()+6)%7;
 const add=n=>new Date(ref.getTime()+(n-back)*86400000).toISOString().slice(0,10);
 return {start:add(0),end:add(6)};
}
function scope714(){
 const phrase=[filterGroup?(filterGroup==="tous"?"Classe entière":groupList(s).find(g=>g.id===filterGroup)?.name||filterGroup):"",filter?places63[filter]||filter:"",activityFilter].filter(Boolean).join(" · ");
 return phrase?'<div class="scope714">Filtres · '+esc(phrase)+b("Effacer les filtres","clearReportFilters",'class="chip"')+'</div>':'<small class="scope714">Tous les groupes · tous les lieux</small>'
}
function match714(w){
 return (!filterGroup||reportCohortKey625(w)===filterGroup)&&(!filter||w.place===filter)&&(!activityFilter||w.activity===activityFilter)
}
function moments714(st){
 if(!st.present.size)return "";
 const freq=new Map();
 for(const id of st.present){
  const pl=st.moments.filter(m=>m.present.has(id)),k=pl.filter(m=>m.heard.has(id)).length;
  if(!freq.has(k))freq.set(k,[]);
  freq.get(k).push([st.byCode.get(id)||"Ancien",pl.length])
 }
 const counts=[...freq].sort(([a],[b])=>a-b);
 const max=st.present.size;
 return '<div class="freq714"><b>Fréquence en mise en commun</b><small>Moments avec une parole relevée · '+max+(max===1?' présent':' présents')+'</small>'+
 counts.map(([k,rows])=>'<details><summary><span>'+k+' moment'+(k>1?'s':'')+'</span><i aria-hidden="true" style="--pct715:'+100*rows.length/max+'%"></i><b>'+rows.length+' élève'+(rows.length>1?'s':'')+'</b></summary>'+
 rows.sort(([a],[b])=>collate.compare(a,b)).map(([name,total])=>'<div>'+esc(name)+' · '+k+' sur '+total+' avec présence</div>').join("")+'</details>').join("")+
 '<small>Ouvre une ligne pour vérifier les présences de chaque élève.</small></div>' 
}

function weekVoices68(records,start,end){
 const moments=[],byCode=new Map(),present=new Set(),heard=new Set(),uniqSessions=new Set();
 let watched=0,unmarked=0;
 for(const z of records.filter(Boolean).slice().sort((a,b)=>a.start-b.start)){
  if(z.day<start||z.day>end||uniqSessions.has(z.id))continue;
  uniqSessions.add(z.id);
  for(const p of z.codes)byCode.set(p.id,p.name);
  const hits=new Map();
  for(const e of z.events){
   if(e.cancel||e.p===null||e.kind!=="observation")continue;
   if(!hits.has(e.w))hits.set(e.w,new Set());
   hits.get(e.w).add(e.p);
  }
  let prev=null;
  for(const w of z.windows){
   if(!match714(w)){prev=null;continue}
   if(w.scene!=="parole"||w.phase!==1){if(w.scene==="parole"&&!w.phase)unmarked++;prev=null;continue;}
   const key=JSON.stringify([w.activity||"",w.discipline||"",w.place,w.groupName||"",w.cohortId||""]);
   if(!prev||prev.to!==w.start||key!==prev.key){
    prev={key,from:w.start,to:null,partial:false,current:false,titles:[w.activity||w.discipline||"Mise en commun"],
     group:w.groupName||"",present:new Set(),heard:new Set()};
    moments.push(prev);
   }
   prev.to=w.end;prev.current ||=w.end===null;prev.partial ||=w.partial===true||!!w.interrupted60;
   for(const id of w.present){present.add(id);prev.present.add(id);}
   for(const id of hits.get(w.id)||[]){heard.add(id);prev.heard.add(id);}
   if(w.end!==null)watched+=Math.max(0,w.end-w.start);
  }
 }
 return {moments,byCode,present,heard,watched,unmarked};
}
let weekAnchor630=null;
function openWeek68(d){
 weekAnchor630=d>day()?day():d;
 const {end}=weekBounds68(d);
 pauseReplay(true);cancelDay();scope="jour";archiveSession=false;reportSession="";
 latestFocus69=false;reportView="week68";modal=null;
 if(!demoReport631)reportModes64[navigate63?"late":"direct"]="week68";
 request("day",{d:end});
}
function weekSummary68(warning630=""){
 const {start,end}=weekBounds68(selectedDay),curr=weekBounds68().end;
 const loaded=profilePastDay===end?profilePast:[];
 const st=weekVoices68(reportRecords630([...loaded,s.live].filter(Boolean)),start,end),n=st.moments.length;
 const format=d=>prettyDay(d).slice(0,5);

 const controls='<div class="navWeek47">'+
 b(ic("next47"),"weekPage68:-1",'aria-label="Semaine précédente"')+'<b>'+format(start)+' – '+format(end)+'</b>'+
 b(ic("next47"),"weekPage68:1",'aria-label="Semaine suivante" '+(end>=curr?"disabled":""))+'</div>';
 const names=ids=>[...ids].map(id=>st.byCode.get(id)||"Code historique").sort(collate.compare);
 const items=st.moments.map(m=>{
  const label=esc(weekLabelDay68(m.from)+" · "+timeTxt(m.from)+(m.to===null?"–…":"–"+timeTxt(m.to)));
  const roster=names(m.heard);
  return '<details class="momentWeek47"><summary><span>'+esc(m.titles[0])+'</span><b>'+m.heard.size+' / '+m.present.size+'</b>'+
   '<small>'+label+(m.group?' · '+esc(m.group):"")+(m.current?" · En cours":m.partial?" · Partiel":"")+'</small>'+abBar47(m.heard.size,m.present.size)+'</summary>'+
   '<p>'+esc(roster.join(" · ")||"Aucune parole relevée")+'</p></details>';
 }).join("");
 const heard=st.heard.size,total=st.present.size,unheard=names([...st.present].filter(id=>!st.heard.has(id)));
 const ratio=total?Math.min(heard/total,1):0;
 const ring='<svg class="ringWeek47" aria-hidden="true" viewBox="0 0 90 90"><circle cx="45" cy="45" r="37" fill="none" stroke="var(--line)" stroke-width="8"/>'+
  (ratio?'<circle cx="45" cy="45" r="37" fill="none" stroke="var(--sea47)" stroke-width="8" stroke-linecap="round" stroke-dasharray="'+(ratio*232.478)+' 233" transform="rotate(-90 45 45)"/>':'')+
  '<text x="45" y="51" fill="currentColor" text-anchor="middle" font-size="17" font-weight="700">'+(total?Math.round(ratio*100)+' %':'—')+'</text></svg>';
 const flags=st.moments.filter(o=>o.current||o.partial).length;
 return '<section class="panel report-body">'+warning630+'<div class="week47"><h2>Voix de la semaine</h2>'+controls+scope714()+
  (n?'<section class="tallyWeek47">'+ring+'<div><strong>'+heard+' / '+total+'</strong><b>'+((heard===1)?'élève entendu':'élèves entendus')+'</b><small>'+n+' mise'+(n>1?'s':'')+' en commun · '+esc(minute(st.watched))+'</small></div></section>'+
   '<p class="captionAB47">Direct · présents en mise en commun · hors différé</p>'+
   (flags?'<p class="report-caution">'+flags+' moment'+(flags>1?'s partiels':' partiel')+' ou en cours.</p>':'')+
   moments714(st)+(unheard.length?'<details class="infoAB47"><summary>Sans parole relevée · '+unheard.length+'</summary><p>'+esc(unheard.join(' · '))+'</p></details>':'')+
   (heard?'<details class="infoAB47"><summary>Élèves entendus · '+heard+'</summary><p>'+esc(names(st.heard).join(' · '))+'</p></details>':'')+
   '<h3>Par mise en commun</h3><span class="captionAB47">Élèves entendus / présents</span>'+items:
   '<p>Aucune mise en commun en Parole cette semaine dans la sélection. Ce n’est pas un zéro.</p>')+
  (st.unmarked?'<p class="captionAB47">'+st.unmarked+(st.unmarked===1?" plage Parole sans phase renseignée, non comptée.":" plages Parole sans phase renseignée, non comptées.")+'</p>':"")+
  '<details class="infoAB47"><summary>Comment lire ces voix</summary><p>Chaque élève compte une seule fois dans le total de la semaine. Les plages contiguës du même moment sont réunies. La durée ne comprend que les plages terminées.</p></details></div></section>';
}
const weekLabelDay68Fmt632=new Intl.DateTimeFormat("fr-FR",{weekday:"short",day:"2-digit",month:"2-digit"});
const weekLabelDay68=t=>weekLabelDay68Fmt632.format(new Date(t));

function normalizeTime68(input){
 const raw=String(input??"").trim().toLowerCase();
 if(agendaHour63(raw))return raw;
 const m=/^([01]?\d|2[0-3])(?:\s*[:h]\s*)?([0-5]\d)$/.exec(raw);
 return m?m[1].padStart(2,"0")+":"+m[2]:raw;
}
function fastTimeFields68(m,prefix){
 const time=(suffix,label)=>'<label>'+label+' <input id="'+prefix+'-'+suffix+'" inputmode="numeric" type="text" autocomplete="off" maxlength="5" value="'+esc(m[suffix]||"")+'" placeholder="'+(suffix==="from"?"1000":"1030")+'" aria-label="'+(suffix==="from"?"Début de l’observation":"Fin de l’observation")+'"></label>';
 return '<div class="field-grid">'+time("from","Début")+time("to","Fin")+'</div>'+
 '<div class="fast-time68 row" role="group" aria-label="Ajouter à la fin">'+[5,15,30].map(n=>b("+"+n+" min","recallDuration68:"+n)).join("")+'</div>'+
 '<p id="duration636" aria-live="polite">Chaque appui prolonge la fin.</p>';
}
function quickUpcoming68(rows){
 const h=String(new Date().getHours()).padStart(2,"0")+":"+String(new Date().getMinutes()).padStart(2,"0");
 const active=rows.filter(({r})=>r.from<=h&&h<r.to), later=rows.filter(({r})=>h<r.from);
 // If sessions overlap, offer explicit choices, not a silent ranking.
 return (active.length?active:later).slice(0,2);
}

/* In-memory fictitious report fixture; never sent to the native bridge. */
function makeBilan631(){
 const s=init(), ref=new Date();ref.setDate(ref.getDate()-1);
 const base=offset=>{const d=new Date(ref);d.setDate(d.getDate()+offset);return d.setHours(9,0,0,0);};
 const at=(d,m)=>base(d)+Math.round(m*60000);
 const sessions=[], tags={};
 s.codes.forEach((c,i)=>{c.level=i<12?"CE1":"CE2";c.group=i%4<2?"F":"G";});
 reviseGroup(s,null,"Atelier A",[1,2,3,7,8,13],base(-3),"Lecture");
 reviseGroup(s,null,"Atelier B",[4,5,6,9,10,14],base(-3),"Lecture");
 function segment(tag,d,start,len,options,hits=[],{note="",undoLast=false,partial=false}={}){
  const t=at(d,start);
  change(s,{cohort:"CE1",scene:"parole",place:"classe",absent:[],phase:1,discipline:"",activity:"",...options},t);
  openWindow(s,t);const w=current(s);
  hits.forEach((p,j)=>capture(s,p,t+10000+j*22000));
  if(undoLast)undo(s);
  if(note)flag(s,1,note,t+Math.min(len-0.1,3)*60000);
  if(len!==null)split(s,at(d,start+len),partial);
  tags[tag]=s.live.id+"."+w.id;
 }
 segment("comparisonA",-3,0,8,{discipline:"Français",activity:"Lecture en binômes"},[1,1,2,3,4],{note:"Exemple fictif : une minute en binôme avant la mise en commun."});
 segment("artsMissing",-3,30,5,{discipline:"Arts plastiques",activity:"Analyse d’images",absent:[1]},[2,3,4]);
 sessions.push(finish(s,at(-3,36)));
 segment("comparisonB",-2,0,8,{discipline:"Français",activity:"Lecture en binômes"},[1,2,2,5,6],{note:"Exemple fictif : même consigne, autre passage du texte."});
 segment("sport",-2,35,6,{discipline:"EPS",activity:"Retour sur le relais"},[1,5,6]);
 sessions.push(finish(s,at(-2,42)));
 segment("deferredOnly",-1,0,5,{discipline:"EMC",activity:"Règles de discussion"},[]);
 saveRecall(s,{scene:"aide",activity:"Atelier d’écriture",from:at(-1,15),to:at(-1,24),values:[[1,0],[4,2]]},at(-1,70));
 sessions.push(finish(s,at(-1,71)));
 segment("math",0,0,7,{discipline:"Mathématiques",activity:"Calcul mental"},[1,1,2,7,8,1],{undoLast:true,note:"Exemple fictif : justification proposée après une minute de recherche."});
 segment("aid",0,9,6,{scene:"aide",discipline:"Français",phase:2,activity:"Atelier d’écriture"},[1,3,6,8]);
 segment("unlabelled",0,36,5,{activity:"Retour collectif"},[1,2]);
 segment("fr",0,265,8,{discipline:"Français",activity:"Lecture en binômes"},[1,2,3,8,9]);
 segment("epsToday",0,282,5,{discipline:"EPS",activity:"Retour sur le relais"},[6,7]);
 segment("partial",0,300,5,{scene:"rappel",cohort:"CE2",discipline:"EMC",activity:"Transition"},[16,null],{partial:true});
 segment("partialRadar",0,318,4,{discipline:"Français",activity:"Lecture interrompue"},[1],{partial:true});
 saveRecall(s,{scene:"aide",activity:"Atelier d’écriture",from:at(0,9),to:at(0,15),values:[[1,2]]},at(0,329));
 saveRecall(s,{scene:"aide",activity:"Atelier d’écriture",from:at(0,49),to:at(0,60),values:[[1,0],[4,2],[6,1]]},at(0,330));
 saveRecall(s,{scene:"rappel",activity:"Retour au calme",from:at(0,340),to:at(0,347),values:[[2,1]]},at(0,355));
 if(!valid(s)||sessions.some(z=>!validSession(z)))throw Error("Le scénario fictif du bilan est incohérent.");
 const days=[...new Set(sessions.map(z=>z.day))];
 return {s,native:false,startTab:"bilan",sessions,days,legacy:[],past:[],old:false,guided631:{tags,pupil:1,date:s.live.day,archive:days[0],blank:day(base(-7))}};
}

let demoReport631=null;
const stages631=[
 ["synthese","Synthèse","Les voix entendues, les durées et les réussites du jour. Compare la séance avec la journée via Période et filtres."],
 ["graph","Graphiques","Essaie Courbes, Nuage et Cadran. Le cadran est une vue d’ensemble du direct ; ce n’est pas le radar d’un élève."],
 ["tableau","Tableau","Déplie Relevés par code : il y a de vrais zéros de saisie et des tirets pour les plages non observées."],
 ["journal","Journal","Déplie la note fictive et les plages observées. Repère aussi une action annulée."],
 ["replay","Replay","Touche Lecture ou avance la frise. Cherche les pauses et la plage partielle : le différé n’apparaît pas ici."],
 ["profil","Par élève","L01 est sélectionné sur sept jours. Touche un axe du radar ou une matière du tableau pour relire les relevés et leurs durées."],
 ["compare60","Comparer","Deux moments de lecture sont présélectionnés. Compare les voix parmi les présents aux deux moments, puis ouvre leurs notes."],
 ["deferred","Différé","Ouvre l’entrée « Recouvrement possible » : une aide en direct et deux en différé pour L01, sans total. Repère aussi le zéro explicite et l’heure de saisie."],
 ["week68","Voix de la semaine","Une seule carte rassemble les voix distinctes. Ouvre le détail des mises en commun pour voir ce qui change selon les moments."],
 ["archive631","Séance archivée","Ici tu lis un jour précédent. Via Période et filtres, essaie aussi les lieux, les groupes et les intitulés."],
 ["empty631","Journée vide","Ce jour n’a aucune plage d’observation. Ce n’est pas la même chose qu’une plage avec zéro relevé."]
];
function guideShell631(){
 const label=stages631.find(x=>x[0]===demoReport631.stage);
 return '<section class="guide631"><div class="row spread"><strong>Essai fictif de démonstration</strong>'+b("Quitter","exitReportDemo631",'aria-label="Quitter la démonstration"')+'</div>'+
 '<details class="guide-menu631"'+(demoReport631.stage==="synthese"?' open':'')+'><summary>Explorer les exemples</summary>'+
 '<div class="guide-picks631">'+stages631.map(([k,n])=>b(n,"guideStep631:"+k,'aria-pressed="'+(demoReport631.stage===k)+'"')).join("")+'</div></details>'+
 '<p class="muted">'+esc(label?.[2]||"Tu peux aussi utiliser librement les commandes normales du bilan.")+'</p></section>';
}
function enterReportDemo631(){
 if(demoReport631)return;
 if(current(s))throw Error("Mets d’abord ta saisie en pause : la démonstration ne doit pas compter du temps dans ta séance.");
 if(BOOT.native&&s.rev>acked)throw Error("Attends la confirmation d’enregistrement avant d’ouvrir l’essai fictif.");
 const data=makeBilan631();
 const prior={s,past,days,legacy,selectedDay,tab,scope,notice,error,modal,acked,blocked,filter,activityFilter,filterGroup,
  archiveSession,reportSession,profilePupil,profileScene,profileWeek,profilePast,profilePastDay,profileReturn,pair60,reportView,chartMode,journalLimit,dayError,
  y:window.scrollY};
 pauseReplay(true);cancelDay();
 demoReport631={data,prior,stage:"synthese"};
 s=data.s;
 s.notes634=[0,1,2,3].map((i)=>({id:"exemple"+i,at:s.live.start,links:[{key:"eleve:"+(i===0?data.guided631.pupil:s.codes[i].id)}],win638:{criterion:"Expliquer sa démarche",date:s.live.day,late:i===2,qual:i===3,session47:s.live.id,n:[3,2,1,1][i]}}));
 acked=s.rev;past=[];days=[data.guided631.date,...data.days,data.guided631.blank];legacy=[];
 tab="bilan";notice="";error="";modal=null;blocked=false;profileReturn=null;
 guideStep631("synthese");
}
function alternateReportDay631(d){
 const {data}=demoReport631;
 selectedDay=d;past=data.sessions.filter(z=>z.day===d);
 const ds=weekDates54(d);profilePast=data.sessions.filter(z=>ds.includes(z.day));profilePastDay=d;
 dayError="";
}
function guideStep631(k){
 const d=demoReport631;if(!d||!stages631.some(x=>x[0]===k))return;
 pauseReplay(true);d.stage=k;modal=null;filter=activityFilter=filterGroup="";archiveSession=false;reportSession="";
 reportView=["archive631","empty631"].includes(k)?"synthese":k;
 scope=["empty631","week68"].includes(k)?"jour":"seance";archiveSession=k==="archive631";
 profilePupil=k==="profil"?d.data.guided631.pupil:null;profileScene="parole";profileWeek=k==="profil";
 pair60=k==="compare60"?[d.data.guided631.tags.comparisonA,d.data.guided631.tags.comparisonB]:[null,null];
 chartMode="curves";journalLimit=20;
 alternateReportDay631(k==="week68"?weekBounds68(d.data.guided631.date).end:k==="archive631"?d.data.guided631.archive:k==="empty631"?d.data.guided631.blank:d.data.guided631.date);
 const vp=typeof window.scrollTo==="function";if(vp)window.scrollTo(0,0);
}
function exitReportDemo631(){
 if(!demoReport631)return;
 const r=demoReport631.prior;pauseReplay(true);cancelDay();demoReport631=null;
 ({s,past,days,legacy,selectedDay,tab,scope,notice,error,modal,acked,blocked,filter,activityFilter,filterGroup,archiveSession,reportSession,profilePupil,profileScene,profileWeek,profilePast,profilePastDay,profileReturn,pair60,reportView,chartMode,journalLimit,dayError}=r);
 draw();window.scrollTo?.(0,r.y);
}

let swap60=null;
let dragPlan69=null, jiggle692=false;
function gaps637(p,visual=false,rows=p.desks.length/7){
 const g=p.gaps637||{v:[p.aisleAfter61??3],h:p.aisleRow69?[p.aisleRow69]:[]};
 const flip=(a,max)=>a.filter(x=>x>0&&x<max).map(x=>visual&&p.boardBelow?max-x:x).sort((a,b)=>a-b);
 return {v:flip(g.v,7),h:flip(g.h,rows)};
}
function cols637(g,size){
 return Array.from({length:7},(_,i)=>(g.v.includes(i)?size+" ":"")+"minmax(0,1fr)").join(" ");
}
function shifted637(n,removed=[],insert=-1){
 if(!n.gaps637)return;
 const adjust=x=>x-removed.filter(i=>i<x).length+(insert>=0&&insert<x?1:0);
 n.gaps637.h=[...new Set(n.gaps637.h.map(adjust).filter(x=>x>0&&x<n.desks.length/7))];
}
const planGeometry693=n=>({desks:n.desks.slice(),gaps637:n.gaps637?copy(n.gaps637):null,aisleRow69:n.aisleRow69??null,aisleAfter61:n.aisleAfter61??null});
const samePlan693=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
let undoPlan693=[],redoPlan693=[];
function resetPlanEdit624(){undoPlan693=[];redoPlan693=[];swap60=null;chosen=-1;lastTouch=null;}
function editPlan693(fn,label){
 if(!edit||current(s))throw Error("Ouvre la réorganisation et mets l’observation en pause.");
 const before=planGeometry693(s);
 mutate(fn,false);
 const after=planGeometry693(s);
 if(!samePlan693(before,after)){undoPlan693.push({before,after,label});if(undoPlan693.length>40)undoPlan693.shift();redoPlan693=[];}
}
function replayPlan693(backwards){
 const stack=backwards?undoPlan693:redoPlan693,other=backwards?redoPlan693:undoPlan693,step=stack.at(-1);
 if(!edit||current(s)||!step)return;
 if(!samePlan693(planGeometry693(s),backwards?step.after:step.before))throw Error("Le plan a changé depuis cette action.");
 const next=backwards?step.before:step.after;
 mutate(n=>{n.desks=next.desks.slice();for(const k of ["aisleRow69","aisleAfter61","gaps637"]){if(next[k]===null)delete n[k];else n[k]=copy(next[k]);}},false);
 stack.pop();other.push(step);chosen=-1;msg(backwards?"Annulé : "+step.label+".":"Rétabli : "+step.label+".");
}
function movePlan693(from,to){
 if(!edit||current(s)||!count(from,0,s.desks.length-1)||!count(to,0,s.desks.length-1)||from===to||s.desks[from]<0)return false;
 const src=s.desks[from],dst=s.desks[to];
 if(src===0&&dst===0)return false;
 if(src===0&&dst>0){msg("","Pars de la table occupée pour déplacer l’élève vers la table libre.");return false;}
 const label=dst<0?"table déplacée":dst===0?"élève déplacé":"places échangées";
 editPlan693(n=>{
  if(dst===0){n.desks[from]=0;n.desks[to]=src;}
  else{n.desks[from]=dst;n.desks[to]=src;}
 },label);
 chosen=-1;msg(label[0].toUpperCase()+label.slice(1)+".");return true;
}
function editRow692(row,operation){
 const rows=s.desks.length/7;
 if(!edit||current(s)||!count(row,0,rows-1))throw Error("La rangée n’est plus disponible.");
 if(operation==="remove"&&(rows<=1||s.desks.slice(7*row,7*row+7).some(x=>x>0)))throw Error("Déplace d’abord les élèves de cette rangée. Les tables libres peuvent être retirées avec elle.");
 const idx=row+(operation==="after"?1:0);
 editPlan693(n=>{
  if(operation==="remove"){n.desks.splice(7*idx,7);shifted637(n,[idx]);if(n.aisleRow69>idx)n.aisleRow69--;if(n.aisleRow69<1||n.aisleRow69>=n.desks.length/7)delete n.aisleRow69;}
  else{if(n.desks.length>=84)throw Error("Douze rangées au maximum.");n.desks.splice(7*idx,0,...Array(7).fill(-1));shifted637(n,[],idx);if(n.aisleRow69>idx)n.aisleRow69++;}
 },operation==="remove"?"rangée retirée":"rangée ajoutée");chosen=-1;swap60=null;modal=null;
}
function batchRows611(op,raw,rev){
 if(!edit||current(s)||s.rev!==rev)throw Error("Le plan a changé. Rouvre Rangées.");
 const size=s.desks.length/7,add=op==="add",list=add?[]:[...new Set(raw)].sort((a,b)=>a-b);
 if(add?!count(raw,1,12-size):(!list.length||list.length>=size||list.some(k=>!count(k,0,size-1)||s.desks.slice(7*k,7*k+7).some(x=>x>0))))throw Error("Sélection impossible : aucune rangée occupée ne peut être retirée.");
 editPlan693(n=>{
  if(add)n.desks.push(...Array(raw*7).fill(-1));
  else{
   const old=n.aisleRow69;n.desks=n.desks.filter((_,k)=>!list.includes(Math.floor(k/7)));shifted637(n,list);
   if(old!==undefined){const gap=old-list.filter(k=>k<old).length;if(gap>0&&gap<n.desks.length/7)n.aisleRow69=gap;else delete n.aisleRow69;}
  }
 },add?"ajout groupé de rangées":"retrait groupé de rangées");
 chosen=-1;swap60=null;modal=null;msg(add?raw+" rangée(s) ajoutée(s).":list.length+" rangée(s) retirée(s).");
}
function startArrangement692(){
 if(s.free750){modal=null;attendance=edit=false;draw();openFree750();return}
 edit=true;attendance=false;chosen=-1;swap60=null;modal=null;jiggle692=true;msg();window.scrollTo?.(0,0);
 setTimeout(()=>{jiggle692=false;app.querySelector(".arrange-enter692")?.classList?.remove("arrange-enter692");},650);
}

// Les mêmes libellés pour l'affichage complet et la mise à jour en Direct.
function seatLabel632(c,pref,spoken){
 return c.name+(pref.level!=="masque"&&c.level?", "+c.level:"")+(pref.group!=="masque"&&c.group?", "+badgesData[c.group].text:"")+", "+spoken;
}
const spoken632=num=>num+" relevé"+(num===1?"":"s")+" · "+(active38()?"Réussite":obsName(s.scene));
const metric632=num=>num>999?"999+":num?String(num):"";
const total632=(present,total,observed)=>present+(present===1?" présent · ":" présents · ")+(pendingTrace711()?"En attente…":observed?total+(total===1?" relevé":" relevés"):"Non observé");
// Après validation, ne pas détruire les boutons du plan sous un autre doigt.
// Tout changement de contexte ou de mise en page conserve le rendu complet.
// Une confirmation ne modifie jamais la géométrie du plan, même en mode dense.
function confirm750(text){
 const area=app.querySelector(".observer-tools611 .context-status:has(.signal)");
 const meta=app.querySelector(".board[data-fit616] .board-meta611:has(.expand640)");
 const target=area?.offsetHeight?area.querySelector(".signal"):meta?.clientWidth>=195?meta:null;
 if(!target)return false;
 app.querySelector(".notice750")?.remove();
 const live=document.createElement("span");live.className="notice750 over750";
 live.setAttribute("role","status");live.textContent=text==="En pause. Touche « Reprendre » pour noter."?"En pause · Touche Reprendre":text;
 target.prepend(live);
 setTimeout(()=>live.remove(),3000);
 return true
}
// Une annulation et une saisie collective mettent à jour les compteurs
// en place, sans recréer les boutons sous le doigt.
// V7.16.1. Rendre visible la cible du moteur, y compris si la légende occupe le bas du plan.
// Les identités et les ordres d’annulation restent entièrement gérés par editTrail.
function cibleUX(e){
 const w=s.live?.windows.find(x=>x.id===e?.w);
 const code=e?.p===null?"Collectif":byId(e?.p)?.name||"Code";
 const kind=obsName(w?.scene||s.scene);
 const from=w&&w.place!==s.place?places63[w.place]||w.place:"";
 return {code,kind,from,short:e?.p===null?"Coll.":code,text:code+" · "+kind+(from?" · "+from:"")};
}
function syncCiblesUX(){
 const zone=app.querySelector("[data-direct770]");
 if(!zone)return;
 const t=editTrail(s);
 for(const dir of ["undo","redo"]){
  const btn=zone.querySelector('[data-a="'+dir+'"]');
  if(!btn)continue;
  const e=t[dir][0],batch=dir==="redo"&&e?t.redo.filter(x=>x.undoOrder===e.undoOrder).length:1;
  const target=e?cibleUX(e):null,verb=dir==="undo"?"Annuler":"Rétablir";
  const label=verb+(batch>1?" les "+batch+" relevés de la séance":target?" · "+target.text+" · "+cohortTitle(s):" le dernier relevé");
  btn.setAttribute("aria-label",label);btn.title=label+" (appui long pour l’historique)";
  let mark=btn.querySelector(".scopeUX");
  if(!mark){mark=document.createElement("span");mark.className="scopeUX";mark.setAttribute("aria-hidden","true");btn.append(mark)}
  const tag=batch>1?"×"+batch:target?.short||"";
  if(mark.textContent!==tag)mark.textContent=tag;
  btn.toggleAttribute("data-code-ux",!!tag);
  btn.toggleAttribute("data-long-ux",tag.length>=4);
 }
 const w=t.undo[0]&&cibleUX(t.undo[0]);
 const signal=app.querySelector(".signal");
 if(signal){
  const note=signal.querySelector(".originUX");
  const origin=w?.from&&!pendingTrace711()&&!writeError&&current(s)?"↶ "+w.code+" · "+w.from:"";
  if(!origin)note?.remove();
  else if(note)note.textContent=origin;
  else {const x=document.createElement("small");x.className="originUX";x.textContent=origin;signal.append(x)}
 }
}
function redoLabel770(){
 const {redo}=editTrail(s);
 if(!redo.length)return "";
 const n=redo.filter(e=>e.undoOrder===redo[0].undoOrder).length;
 return n>1?"Rétablir les "+n+" relevés de la séance":"Rétablir le dernier relevé"
}
function redoButton770(){
 const label=redoLabel770();
 return b(ic("redo"),"redo",'class="trace-tool" aria-label="'+(label||"Rétablir le dernier relevé")+'" title="Rétablir (appui long pour l’historique)" '+(label?"":"disabled"))
}
function pauseLabel770(label){
 return ic(label==="Pause"?"pause770":"play")+'<span>'+label+'</span>'
}
function updateSeat632(id,first,receipt="",refreshAll=false){
 if(tab!=="observer"||modal||edit||attendance||navigate63||writeError||!shownCanCapture||
    demoReport631||!app.querySelector(".observer-footer .feedback[hidden]")||
    app.querySelector("#warning630")||shownAgenda63!==JSON.stringify(agendaNow63()))return false;
 const active=current(s),node=app.querySelector('[data-a="tap:'+id+'"]:not(:disabled)');
 const total=app.querySelector("[data-observer-total]"),undoBtn=app.querySelector('[data-a="undo"]'),
       save=app.querySelector("#save"),pause=app.querySelector('[data-a="pause"]'),sig=app.querySelector(".signal");
 if((!node&&!receipt&&!refreshAll)||!active||!total||!undoBtn||!save||!sig||!pause||(!first&&!sig.classList.contains("watching")))return false;
 const tally=observerTally711(), pref=prefs();
 app.querySelector(".notice750")?.remove();
 const refresh=refreshAll||first||receipt?app.querySelectorAll('.seat-card[data-p]:not(:disabled)'):[node];
 for(const el of refresh){
  const n=Number(el.dataset.p), c=byId(n), value=tally.counts.get(n)||0, m=el.querySelector(".seat-metric");
  if(!m||!c)return false;
  const txt=metric632(value);
  if(m.textContent!==txt)m.textContent=txt;
  el.setAttribute("aria-label",seatLabel632(c,pref,pendingTrace711()&&lastTouch===n?"enregistrement en attente":spoken632(value)));
  el.classList.toggle("hot",value>0);
 }
 for(const prev of app.querySelectorAll(".seat-card.last"))if(prev!==node)prev.classList.remove("last");
 if(node)node.classList.add("last");

 if(first){
  const t=(active.partial?"Observation partielle":"En observation")+" · "+timeTxt(active.start);
  sig.classList.add("watching");
  sig.innerHTML=t+(trial?' · <span class="trace-current">Essai</span>':"");
  pause.innerHTML=pauseLabel770("Pause");pause.setAttribute("aria-label","Pause");
 }
 total.textContent=total632(active.present.length,tally.total,tally.observed);
 const trace712d=app.querySelector(".dernier712d");
 if(trace712d)trace712d.textContent=dernier712d(tally.last);
 if(receipt&&!pendingTrace711())confirm750(receipt);
 undoBtn.disabled=!(pendingTrace711()?editTrail(s).undo.length:tally.last);
 {
  const btn=app.querySelector('[data-direct770] [data-a="redo"]');
  if(btn){const label=receipt||refreshAll?redoLabel770():"";btn.disabled=!label;btn.setAttribute("aria-label",label||"Rétablir le dernier relevé")}
 }
 syncCiblesUX();
 save.textContent=acked<s.rev?"Enregistrement…":BOOT.native?"Enregistré sur cet appareil":"Données de démonstration";
 return true;
}

app.addEventListener("click",e=>{
 const btn=e.target.closest(".expand640");if(!btn||modal)return;
 e.preventDefault();e.stopImmediatePropagation();
 const beforeBoard50=boardFrom50("expand");const big=app.toggleAttribute("data-full640");btn.innerHTML=expandIcon636(big);btn.setAttribute("aria-expanded",String(big));btn.setAttribute("aria-label",big?"Réduire le plan":"Agrandir le plan");
 window.scrollTo(0,0);refit723();boardTo50(beforeBoard50);
},true);
let circuit46=null,last46=0,held46=new Set(),timer46=null;
const clock46=ms=>{const sec=Math.ceil(ms/1000);return Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0")};
function terrain46(){
 const id=outdoor45.get(key45());
 return id&&plansAvailable624(s).find(q=>q.id===id)
}
function members46(){
 const allowed=new Set(selectedCodes(s).filter(id=>!s.absent.includes(id)));
 const src=terrain46()||s;
 return (src.boardBelow?[...src.desks].reverse():src.desks).filter(id=>allowed.has(id))
}
function fingerprint46(){return JSON.stringify([key45(),s.cohort,terrain46()?.id,members46(),day()])}
function setup46(n,keep){
 const ids=members46(),src=terrain46();
 if(keep&&src){
 if(src.free750)return null;
 const gaps=gaps637(src,true).v,arr=Array.from({length:gaps.length+1},()=>[]);
 const d=src.boardBelow?[...src.desks].reverse():src.desks;
 d.forEach((v,i)=>{if(ids.includes(v))arr[gaps.filter(x=>x<=i%7).length].push(v)});
 if(arr.length>=2&&arr.length<=6&&arr.every(x=>x.length))return arr;
 return null
 }
 if(!Number.isInteger(n)||n<2||n>6||ids.length<n)return null;
 return Array.from({length:n},(_,i)=>ids.filter((x,j)=>j%n===i))
}
function zone46(c,i){return (i-c.turn+c.teams.length)%c.teams.length}
function circuitPanel46(){
 const c=circuit46;
 if(c){
 const done=c.done;
 return '<div class="eps46"><h3>'+(done?'Circuit terminé':'Tour '+(c.turn+1)+' sur '+c.teams.length+' · '+(c.auto?clock46(c.left):"Manuel"))+'</h3>'+map46(c)+
 '<div class="tools637">'+(c.turn||done?b("‹ Précédent","rot46:back"):"")+(!done?b(c.turn===c.teams.length-1?"Finir le tour":"Suivant ›","rot46:next"):"")+'</div>'+
 (!done&&c.auto?b(c.paused?"Reprendre le chrono":"Pause du chrono","rot46:pause"):"")+
 b(done?"Refaire le circuit":"Revenir au terrain","rot46:return")+
 b("Quitter le circuit","rot46:end")+'<small>Les relevés restent enregistrés. Le plan de départ est conservé.</small></div>'
 }
 const n=members46().length,existing=terrain46()&&setup46(0,true);
 if(n<2)return '<p>Il faut au moins deux élèves présents dans la sélection.</p>';
 return '<div class="eps46"><p>'+n+' présents · un passage par atelier</p><label>Équipes<select id="team46">'+(existing?'<option value="0">Garder les '+existing.length+' zones du plan</option>':"")+[2,3,4,5,6].filter(i=>i<=n).map(i=>'<option value="'+i+'" '+(!existing&&i===Math.min(n,4)?"selected":"")+'>'+i+' équipes équilibrées en nombre</option>').join("")+'</select></label><label>Durée par atelier<select id="duration46">'+[0,30,60,90,120,180,240,300,360,480,600,720,900,1200].map(t=>'<option value="'+t+'" '+(t===300?'selected':'')+'>'+(t?clock46(t*1000):"Manuel")+'</option>').join("")+'</select></label><div id="preview46"></div>'+
 b("Démarrer les rotations","rot46:start",'class="primary"')+'<small>Le chrono avance quand le terrain est visible. Il se suspend dans les menus et en arrière-plan. Les rotations sont temporaires et indépendantes du comptage.</small></div>'
}
function map46(c){
 return c.teams.map((_,i)=>{const j=zone46(c,i);return '<div class="zone46"><b>'+ (i+1)+' · Équipe '+String.fromCharCode(65+j)+'</b><span>'+c.teams[j].map(id=>esc(byId(id).name)).join(" · ")+'</span></div>'}).join("")
}
function preview46(){
 const e=app.querySelector("#team46");if(!e)return;
 const teams=setup46(+e.value,e.value==="0");app.querySelector("#preview46").innerHTML=teams?map46({teams,turn:0}):"";
}
function rotate46(c,step){
 if(step>0&&c.turn===c.teams.length-1){c.done=true;c.left=0;return}
 if(!c.done)c.turn=Math.max(0,c.turn+step);
 c.done=false;c.left=c.auto
}
function run46(v){
 if(v==="open"){modal={type:"eps46"};draw();return}
 if(v==="start"){
 const field=app.querySelector("#team46"),delay=+app.querySelector("#duration46").value*1000;
 const teams=setup46(+field.value,field.value==="0");if(!teams)return;
 circuit46={teams,turn:0,left:delay,auto:delay,paused:false,done:false,key:fingerprint46()};
 }else if(circuit46){
 const c=circuit46;
 if(v==="end")circuit46=null;
 if(v==="pause")c.paused=!c.paused;
 if(v==="next"&&!c.done)rotate46(c,1);
 if(v==="back")rotate46(c,-1);
 if(v==="return"&&c.done){c.turn=0;c.done=false;c.left=c.auto;c.paused=false}
 }
 modal=null;draw()
}
function bar46(c,expand){
 return '<div class="bar46">'+b('<span id="time46">'+time46(c)+'</span>',"rot46:open",'aria-label="Gérer les rotations"')+(c.auto&&!c.done?b(c.paused?"▶":"Ⅱ","rot46:pause",'aria-label="Pause ou reprise du chrono"'):"")+(!c.done?b(c.turn===c.teams.length-1?"Fin":"Suivant ›","rot46:next"):"")+expand+'</div>'
}
const time46=c=>c.done?"Circuit terminé ✓":'Tour '+(c.turn+1)+'/'+c.teams.length+(c.auto?' · '+clock46(c.left):"");
function board46(c,seat){
 return '<div class="epsGrid46" style="--zones:'+(c.teams.length===4?2:c.teams.length)+'">'+c.teams.map((_,i)=>{
 const j=zone46(c,i),ids=c.teams[j],cols=[2,4].includes(c.teams.length)?3:c.teams.length===3?2:1;
 return '<div><strong aria-label="Atelier '+(i+1)+' équipe '+String.fromCharCode(65+j)+'">'+(i+1)+' · '+String.fromCharCode(65+j)+'</strong><div class="grille" style="grid-template-columns:repeat('+cols+',minmax(0,1fr))!important">'+ids.map((x,k)=>seat(x,k)).join("")+'</div></div>'
 }).join("")+'</div>'
}
function pulse46(){
 const c=circuit46,el=app.querySelector("#time46"),now=performance.now(),dt=now-last46;last46=now;
 if(!c||!c.auto||c.done||c.paused||!el||modal||note634||document.hidden||document.querySelector("dialog[open]")||dt>1500)return;
 c.left=Math.max(0,c.left-dt);el.textContent=time46(c);
 if(c.left===0&&!held46.size&&now>safe46){rotate46(c,1);draw()}
}
let safe46=0;
function watch46(){
 if(circuit46&&!navScreen64()&&(circuit46.key!==fingerprint46()||s.place==="classe"))circuit46=null;
 if(timer46!==null){clearInterval(timer46);timer46=null}
 if(circuit46&&!circuit46.done&&!circuit46.paused&&circuit46.auto&&!navScreen64()&&tab==="observer"&&!modal){
 last46=performance.now();timer46=setInterval(pulse46,200)
 }
}
document.addEventListener("visibilitychange",()=>{last46=performance.now();held46.clear()});
document.addEventListener("pointerdown",e=>held46.add(e.pointerId),true);
for(const ev of ["pointercancel","pointerup"])document.addEventListener(ev,e=>{held46.delete(e.pointerId);safe46=performance.now()+450},true);
document.addEventListener("change",e=>{if(e.target.id==="team46")preview46()});

let onHome47=false,starLens47=false;
const homeVisible47=()=>onHome47&&tab==="observer"&&!attendance&&!edit&&!demoReport631;
const inSession47=()=>tab==="observer"&&!edit&&!attendance&&!homeVisible47();
Object.assign(iconPaths,{
 palm47:'<path d="M12 2v8M8 6h8M3 15h4l3 2h5q1-3-3-3h-2l-3-2-4 1m0 6 8 3 10-7q1-3-2-2l-4 3"/>',
 home47:'<path d="M3 11 12 3l9 8v9H15v-6H9v6H3Z"/>',
 arrow47:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 pin47:'<path d="M6 4h12v17l-6-4-6 4z"/>',
 win47:'<path d="m12 2 2.8 6.4 6.8.8-5.1 4.7 1.4 7-5.9-3.6L6.1 21l1.4-7-5.1-4.7 6.8-.8Z"/>',
 next47:'<path d="m9 6 6 6-6 6"/>',
 add47:'<path d="M12 5v14M5 12h14"/>'
});
function logo48(){return '<span class="brand-mark623 ix720" aria-hidden="true"><i></i><i></i><i></i></span>'}
// Le carnet garde la composition. Les vues de préparation ne posent aucun relevé.
const panes48=new Map();
let draft48=null,loadedAim48=null;
const keyGroup48=()=>JSON.stringify([s.run,catalog?.active,trial]);
const find48=id=>groupList(s).find(g=>g.id===id);
const present48=g=>g.members.filter(id=>!s.absent.includes(id));
const currentDraft48=()=>draft48?.book===keyGroup48()?draft48:{};
const codeNames48=ids=>ids.map(id=>byId(id)?.name||"ancien").join(" · ");
const goal48=g=>g?.criterion48?'<div class="goal48">'+ic("win47")+'<span>'+esc(g.criterion48)+'</span></div>':"";
const countHidden48=()=>{
 const ids=visibleRoster().map(x=>x.id),hidden=[...selected].filter(id=>!ids.includes(id)).length;
 return hidden?hidden+" hors filtre":""
};
function links48(g){
 if(!g)return 0;
 return [...(s.agenda63||[]),...(s.exceptions68||[]).map(x=>x.replacement)].filter(r=>r?.group&&activityKey(r.group)===activityKey(g.name)).length
}
function paneBar48(teams){
 return '<div class="switch48" role="group" aria-label="Élèves et groupes">'+[["p","Élèves",s.codes.length],["g","Groupes",groupList(s).length]].map(([k,t,n])=>b(t+' <small>'+n+'</small>',"pane48:"+k,'aria-pressed="'+(teams===(k==="g"))+'"')).join("")+'</div>'
}
function membersList48(g){
 return '<div class="list48">'+g.members.map(id=>'<span'+(s.absent.includes(id)?' class="out48"':'')+'>'+esc(byId(id)?.name)+(s.absent.includes(id)?' · abs.':'')+'</span>').join("")+'</div>';
}
function info48(g){
 return '<div class="context48"><span>'+esc([g.brief48?"Ponctuel":g.subject||"Groupe",g.id===s.cohort?"Direct":""].filter(Boolean).join(" · "))+'</span><span>'+present48(g).length+' / '+g.members.length+' présents</span></div><h3>'+esc(g.name)+'</h3>'+goal48(g)+(g.due48?'<div class="due48">'+(g.due48<day()?'À revoir depuis le ':g.due48===day()?'À revoir aujourd’hui':'À revoir le ')+(g.due48===day()?"":prettyDay(g.due48))+'</div>':"")+membersList48(g)
}
function groupCard48(g){
 const id=g.id;
 return '<article class="card48'+(id===s.cohort?' active48':'')+'">'+info48(g)+
 '<div class="pair48">'+b(ic("board")+' Voir le plan',"map48:"+id)+b(ic("observer")+' Observer',"go48:"+id,'class="primary"')+'</div>'+
 '<div class="pair48 link48">'+b(ic("bilan")+' Bilan',"readG48:"+id)+b(ic("pencil")+(g.brief48?' Garder':' Gérer'),"manage48:"+id)+'</div></article>'
}
const rollNames714={in:"Ajouter un élève",out:"Signaler un départ",back:"Réintégrer un élève"};
function rollButton714(){
 return b("Arrivées et départs","roll714:menu",'class="rollButton714" aria-haspopup="dialog"')
}
function rollForm714(m){
 const rows=s.roll714||[],former=rows.filter(r=>r.former);
 if(m.kind==="menu"){
  const history=rows.map(r=>{
   const c=r.former||byId(r.id);
   return '<div><b>'+esc(c.name)+(r.former?" · ancien":"")+'</b>'+r.spans.map(t=>'<div>'+(t.from?prettyDay(t.from):"Arrivée inconnue")+" → "+(t.to?prettyDay(t.to):"en classe")+'</div>').join("")+'</div>'
  }).join("");
  return '<div class="stack roll714">'+(s.live?'<p>Termine la séance pour modifier l’effectif. Une pause ne suffit pas.</p>':"")+
   Object.entries(rollNames714).map(([k,label])=>b(label,"roll714:"+k,s.live?'disabled':'')).join("")+
   '<small>'+s.codes.length+' en classe · '+former.length+' en dehors de la classe</small>'+
   (history?'<details><summary>Historique des inscriptions</summary>'+history+'</details>':"")+'</div>'
 }
 const out=m.kind==="out",add=m.kind==="in",people=out?orderCodes715(s):orderCodes715(s,s.order715,true).filter(c=>former.some(r=>r.id===c.id));
 if(!add&&!people.length)return '<p>Aucun départ enregistré dans ce carnet.</p>'+b("Retour","roll714:menu");
 const field=add?'<label>Code sans prénom<input id="rollCode" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="Ex. E25" value="'+esc(m.name)+'"></label><label>Niveau<select id="rollLevel">'+["","CE1","CE2"].map(v=>'<option value="'+v+'" '+(v===m.level?'selected':'')+'>'+(v||"Non renseigné")+'</option>').join("")+'</select></label>':
  '<label>Élève<select id="rollId"><option value="">Choisir un code</option>'+people.map(c=>'<option value="'+c.id+'" '+(m.id===c.id?'selected':'')+'>'+esc([c.name,c.level,!out?"départ le "+prettyDay(rows.find(r=>r.id===c.id).spans.at(-1).to):""].filter(Boolean).join(" · "))+'</option>').join("")+'</select></label>';
 return '<div class="stack roll714">'+field+'<label>'+(out?"Dernier jour dans la classe":add?"Date d’arrivée":"Date de retour")+'<input type="date" id="rollDate" min="1900-01-01" max="'+day()+'" value="'+esc(m.date)+'"></label>'+
 '<small>'+(out?"Retrait immédiat des plans et groupes. Le code reste réservé et les observations sont conservées.":(add?"Une place est attribuée sur chaque plan.":"Même code et même historique. Vérifie la place et les groupes au retour."))+'</small>'+
 (m.err?'<p role="alert">'+esc(m.err)+'</p>':"")+b(out?"Confirmer le départ":add?"Ajouter à la classe":"Confirmer le retour","apply714",'class="primary"')+b("Annuler","close")+'</div>'
}
function readRoll714(m){
 const value=k=>document.getElementById("roll"+k)?.value;
 m.id=Number(value("Id")??m.id);m.name=value("Code")??m.name;m.date=value("Date")??m.date;m.level=value("Level")??m.level
}
function startRoll714(kind,id=0,seat=null){
 modal={type:"roll714",kind,id,seat,date:day(),name:"",level:""};draw()
}
function submitRoll714(m){
 readRoll714(m);
 const data={...m,name:m.name.trim().toUpperCase()};
 let id;
 try{
  if(s.live)throw Error("Termine la séance avant de modifier l’effectif.");
  if(data.kind==="out"&&!data.id)throw Error("Choisis un code.");
  const past=data.kind==="out"&&data.date<day()?window.read79(s.run,s.rev):[];
  if(data.kind==="out"&&s.archiveGaps621?.some(g=>g.day>data.date))throw Error("Une archive manque après cette date. Vérifie le carnet avant de dater le départ.");
  mutate(n=>{id=changeRoll714(n,data,past)},false)
 }catch(e){m.err=e.message;draw();return}
 resetPlanEdit624();modal=null;rosterRev=s.rev;search="";rosterFilter="tous";selected.clear();
 const code=byId(id)||s.roll714.find(r=>r.id===id).former;
 msg(code.name+" · "+({out:"départ enregistré",in:"ajouté à la classe",back:"de retour dans la classe"})[data.kind]);
 draw()
}

function preparation48(){
 const gs=groupList(s).slice().sort((a,b)=>(b.id===s.cohort)-(a.id===s.cohort)||Number(!!b.brief48)-Number(!!a.brief48)||(a.due48||"9999").localeCompare(b.due48||"9999"));
 const n=nextItems47().clusters.length;
 return '<section class="panel roster-panel groups48"><div class="roster-side617"><div class="roster-head"><div><h2 class="bf">Élèves et groupes</h2><p class="book-info">'+esc(bookName())+'</p></div>'+b(ic("roster")+' Gérer',"rosterManage",'class="roster-manage"')+'</div>'+
 paneBar48(true)+rollButton714()+'<div class="tools48">'+b(ic("codes")+' Créer',"groupStart")+b(ic("check")+' Ponctuel',"pick48")+b(ic("sports")+' EPS',"prepE48:tous")+'</div>'+
 (n?b(ic("pin47")+' À réobserver · '+n+(n>1?" critères":" critère"),"suggest48",'class="suggest48"'):"")+
 '</div><div class="roster-results617"><div class="cards48">'+(gs.map(groupCard48).join("")||'<p class="muted">Crée un groupe à retrouver, sélectionne des élèves pour cette séance ou prépare une rotation en EPS.</p>')+
 b(navMark("import721","Importer des groupes"),"importTable63:groups")+'</div></div></section>'
}
function suggest48(){
 return '<div class="stack"><p class="muted">Fiches marquées « À reprendre ». Vérifie les appuis et les dates avant de réunir les élèves.</p>'+nextItems47().clusters.map(([name,ids],i)=>b('<span>'+esc(name)+'<br><small>'+esc(codeNames48([...ids]))+'</small></span>'+ic("next47"),"cluster47:"+i)).join("")+'</div>'
}
function why48(m){
 const name=m.criterion;
 return '<div class="stack"><p class="muted">'+(m.route50.draft.trim()===name?'Dernière fiche marquée par élève.':'Fiches de départ · '+esc(name)+'.')+' Décoche les élèves à écarter. Les fiches restent intactes.</p>'+m.ids.map(id=>{
 const marked=nextItems47().wins.filter(x=>x.links[0].key==="eleve:"+id&&x.win638.criterion.trim()===name).sort((a,b)=>b.win638.date.localeCompare(a.win638.date)||b.at-a.at)[0];
 if(!marked)return '<label class="check48"><input type="checkbox" data-choice48="'+id+'" '+(m.keep.includes(id)?'checked':'')+'><span><b>'+esc(byId(id)?.name)+'</b><br>Ajout sur le plan</span></label>';
 const r=marked.win638,latest=wins38().filter(x=>!x.win638.cancelled&&x.links[0].key==="eleve:"+id&&x.win638.criterion.trim()===name).sort((a,b)=>b.win638.date.localeCompare(a.win638.date)||b.at-a.at)[0];
 const fact=r=>[prettyDay(r.date),r.late?"Différé":"Direct",r.help||"Appui non précisé"].join(" · ");
 return '<label class="check48"><input type="checkbox" data-choice48="'+id+'" '+(m.keep.includes(id)?"checked":"")+'><span><b>'+esc(byId(id).name)+'</b><br>'+esc(fact(r))+(latest&&latest.id!==marked.id?'<br>Depuis · '+esc(fact(latest.win638)):"")+'</span></label>'
 }).join("")+b("Vérifier sur le plan","suggestPlan48",'class="primary" '+(m.keep.length?"":"disabled"))+'</div>'
}
function prepareMap48(ids,criterion="",subject="",name=""){
 ensureNoDraft();
 modal={type:"mapPick48",ids:ids.slice(),criterion,subject,name};
}
function previewMap48(m){
 const g=find48(m.gid),choose=m.type==="mapPick48",ids=choose?m.ids:g.members;
 const seats=s.boardBelow?[...s.desks].reverse():s.desks;
 const spot=id=>{if(id<=0)return '<span class="'+(id===0?'empty48':'')+'"></span>';
 const yes=ids.includes(id),out=s.absent.includes(id),name=byId(id).name;
 return b(esc(name)+(out?'<small>abs.</small>':""),"seat48:"+id,'aria-pressed="'+yes+'" aria-label="'+esc(name+(out?", absent":""))+'" '+(choose?"":"disabled"))};
 const free=s.codes.filter(c=>!seats.includes(c.id));
 return '<div class="stack">'+(choose?'<p class="muted">'+(m.route50?'Touche une place pour ajuster le groupe.':'Touche les codes à réunir. Aucun comptage.')+'</p>':goal48(g))+
 '<div class="muted">'+(s.boardBelow?"↓ ":"↑ ")+esc(planSet624(s).name)+' · '+ids.filter(id=>!s.absent.includes(id)).length+' présents sur '+ids.length+'</div>'+
 '<div class="plan48">'+seats.map(spot).join("")+'</div>'+(free.length?'<div>Hors plan</div><div class="plan48">'+free.map(c=>spot(c.id)).join("")+'</div>':"")+
 (choose?(m.route50?'':'<label>Critère facultatif<input maxlength="85" id="aimPick48" value="'+esc(m.criterion)+'" placeholder="Ce que je veux vérifier"></label>')+
 b("Pour cette séance","short48",'class="primary" '+(!ids.length?"disabled":""))+b("Garder comme groupe","named48",!ids.length?"disabled":""):
 '<div>'+membersList48(g)+'</div><div class="pair48">'+b("Observer","go48:"+g.id,'class="primary"')+b("Bilan","readG48:"+g.id)+'</div>')+'</div>'
}
function draftName48(){
 let i=1,n="Atelier du "+prettyDay(day()).slice(0,5),name=n;
 while(groupList(s).some(g=>activityKey(g.name)===activityKey(name)))name=n+" · "+(++i);
 return name
}
function showActivate48(m){
 const g=m.temp||find48(m.gid);
 if(!g)return '<p>Groupe indisponible.</p>';
 const stale=s.live&&s.live.day!==day(),absent=!present48(g).length;
 return '<div class="stack pre48"><div>'+info48(m.route50?{...g,criterion48:""}:g)+'</div>'+
 (m.temp?'<p>La sélection sera retirée à l’archivage. Tu peux la garder depuis Classe.</p>':"")+
 (stale?b('Archiver le '+prettyDay(s.live.day),"confirmFinish",'class="primary"'):absent?'<p>Aucun membre présent. Vérifie les présences.</p>':s.locked?'<p>Déverrouille le Direct avant de changer de groupe.</p>':
 circuit46&&m.gid!==s.cohort?'<p>Termine d’abord les rotations EPS.</p>':
 '<div class="muted">'+(current(s)&&m.gid!==s.cohort?'Nouvelle plage dans la séance en cours. ':!canCapture()?'Direct fermé · préparation seule. ':'')+'Aucun relevé ajouté.</div>'+
 b('Afficher en direct',"activate48",'class="primary"')+
 (g.criterion48&&canCapture()?b(ic("win47")+' Observer ce critère',"useAim48",'class="suggest48"'):""))+'</div>'
}
function manage48(g){
 return '<div class="stack pre48"><div>'+info48(g)+'</div>'+
 b(navMark("pencil",g.brief48?"Nommer et garder ce groupe":"Modifier le groupe"),"groupEdit:"+g.id)+b(navMark("layers","Dupliquer et ajuster"),"copyG48:"+g.id)+
 b(navMark("sports","Préparer une rotation EPS"),"prepE48:"+g.id)+
 (links48(g)?'<p class="muted">Ce nom apparaît dans l’emploi du temps. Un retrait ou un changement de nom demandera de revoir les créneaux concernés.</p>':"")+
 b(g.brief48?"Terminer la sélection":"Retirer ce groupe…","discard48:"+g.id,'class="danger"')+'</div>'
}
function epsStart48(gid){
 const g=find48(gid),n=(g?.members||activeCodes(s)).filter(id=>!s.absent.includes(id)).length;
 return '<div class="stack">'+(circuit46?b("Retrouver les rotations","returnE48",'class="primary"'):
 '<div>'+esc(g?.name||"Toute la classe")+' · '+n+' présents</div><p class="muted">Passe dans la cour pour choisir les équipes et la durée. '+(current(s)?"La plage actuelle sera mise en pause. ":"")+'Le chrono démarre sur confirmation. Les passages ne créent aucun relevé.</p>'+
 (s.live&&s.live.day!==day()?b("Archiver la séance précédente","confirmFinish"):n<2?"Prévois au moins deux élèves présents.":b("Configurer dans la cour","openE48:"+gid,'class="primary"')))+'</div>'
}
function paneSet48(key){
 panes48.set(keyGroup48(),key);
 for(const p of app.querySelectorAll(".roster-results617,.roster-side617"))p.scrollTop=0;
 if(frozenY57!==null)frozenY57=0;
 window.scrollTo(0,0)
}
function closedDraft48(){
 selecting=false;selected.clear();draft48=null;groupEditing=null;rosterFilter="tous";search="";paneSet48("g")
}
function showClasses48(){
 ensureNoDraft();pauseReplay(true);cancelDay();onHome47=false;edit=attendance=false;editingRoster=null;bulkEditing=false;winMode=null;modal=null;tab="codes";
}
function focusGroup48(){
 let k=[keyGroup48(),day(),s.cohort,find48(s.cohort)?.criterion48||""].join("|");
 if(k===loadedAim48)return;
 reset38();
 if(loadedAim48!==null||find48(s.cohort)) {
   winCriteria=find48(s.cohort)?.criterion48||"";winHelp=intentDirect45="";winMode=null
 }
 loadedAim48=k
}
function enter48(m,criterion){
 ensureNoDraft();
 const g=m.temp||find48(m.gid);
 if(!g||!present48(g).length||s.locked||s.live&&s.live.day!==day()||circuit46&&s.cohort!==m.gid||criterion&&!canCapture())throw Error("Vérifie le groupe, les présences et la séance.");
 const was=!!current(s);
 if(m.temp||s.cohort!==g.id||criterion&&was)mutate(o=>{
  let id=g.id;const t=Date.now();
  if(m.temp){
   reviseGroup(o,null,g.name,g.members,t,g.subject,g);id=o.groups.at(-1).id
  }
  if(criterion)split(o,t);
  if(o.cohort!==id)change(o,{cohort:id},t)
 },false);
 cancelDay();pauseReplay(true);lastTouch=null;fullPlanInFocus=allPlanOverride=false;
 if(m.fromPicker)closedDraft48();
 loadedAim48="";focusGroup48();
 winMode=criterion?{resume:was,fromGroup48:true}:null;
 command("direct47")
}
function choose48(a,v,i){
 const m=modal;
 if(a==="backPrep48"&&m?.route50){backPrep50(m);return true}
 if(a==="pane48"){ensureNoDraft();paneSet48(v);modal=null;draw();return true}
 if(a==="readG48"){readGroup48(v);return true}
 if(a==="suggest48")modal={type:"suggest48"};
 else if(a==="cluster47"&&["suite45","suggest48"].includes(m?.type)){
  ensureNoDraft();if(selecting&&selected.size)throw Error("Termine la sélection en cours dans Classe.");
  const pair=nextItems47().clusters[i];if(!pair)return true;
  modal=beginPrep50(m,i,pair)
 }else if(a==="suggestPlan48"&&m?.type==="reason48"){
  if(!m.keep.length)throw Error("Sélectionne un élève.");prepareMap48(m.keep,m.route50.draft);modal.route50=m.route50
 }else if(a==="map48"&&find48(v))modal={type:"map48",gid:v};
 else if(a==="pick48"||a==="fromList48"){
  if(a==="pick48"&&selecting&&selected.size)throw Error("Termine la sélection en cours dans Classe.");
  prepareMap48(a==="fromList48"?[...selected]:[],currentDraft48().criterion||"");
  modal.fromPicker=a==="fromList48"
 }else if(a==="seat48"&&m?.type==="mapPick48"&&byId(i))m.ids=m.ids.includes(i)?m.ids.filter(x=>x!==i):[...m.ids,i];
 else if(a==="named48"&&m?.type==="mapPick48"&&m.ids.length){
  showClasses48();paneSet48("p");selecting=true;selected=new Set(m.ids);groupEditing=null;rosterFilter="tous";search="";
  draft48={book:keyGroup48(),criterion:m.criterion.trim(),subject:m.subject};
  modal={type:"saveGroup"}
 }else if(a==="short48"&&m?.type==="mapPick48"&&m.ids.length){
  const criterion=m.criterion.trim();
  if(criterion&&!goalText48(criterion))throw Error("Critère limité à 85 caractères.");
  modal={type:"go48",route50:m.route50,fromPicker:m.fromPicker,temp:{name:draftName48(),members:[...m.ids],subject:m.subject,criterion48:criterion,brief48:true}}
 }else if(a==="manage48"&&find48(v))modal={type:a,gid:v};
 else if(a==="discard48"&&find48(v)){modal={type:"ungroup",gid48:v}}
 else if(a==="copyG48"&&find48(v)){
  const g=find48(v);showClasses48();paneSet48("p");selecting=true;selected=new Set(g.members);groupEditing=null;rosterFilter="tous";search="";
  draft48={book:keyGroup48(),criterion:g.criterion48||"",subject:g.subject||""}
 }else if(a==="go48"&&find48(v))modal={type:a,gid:v};
 else if(["activate48","useAim48"].includes(a)&&m?.type==="go48"){enter48(m,a==="useAim48");return true}
 else if(a==="prepE48")modal={type:a,gid:v};
 else if(a==="returnE48"&&circuit46){command("direct47");run46("open");return true}
 else if(a==="openE48"&&m?.type==="prepE48"&&!circuit46){
  ensureNoDraft();if(s.locked||v!=="tous"&&!find48(v)||s.live&&s.live.day!==day())throw Error("Vérifie la séance et le verrouillage.");
  mutate(o=>{split(o,Date.now());switchPlace55(o,"cour");Object.assign(o,{cohort:v,activity:"EPS",moment:"",discipline:knownSubject55("EPS")||"",phase:0})},false);
  winMode=null;lastTouch=null;command("direct47");run46("open");return true
 }else return false;
 if(modal?.route50&&modal!==m){stepPrep50(m,modal,false);return true}
 draw();return true
}
document.addEventListener("change",e=>{
 const id=Number(e.target.dataset.choice48);
 if(modal?.type==="reason48"&&id&&modal.ids.includes(id)){modal.keep=modal.ids.filter(x=>x===id?e.target.checked:modal.keep.includes(x));countPrep50(modal.keep.length,e.target)}
});
document.addEventListener("input",e=>{
 const t=e.target,m=modal;
 if(m?.type==="mapPick48"&&t.id==="aimPick48"){
  m.criterion=t.value;
  if(m.route50){m.route50.draft=t.value;t.parentElement.querySelector("span").textContent=t.value.trim()||"Ajouter un critère"}
 }
 if(m?.type==="saveGroup"&&t.id==="aim48")m.aim48=t.value;
 if(m?.type==="saveGroup"&&t.id==="due48")m.due48=t.value
});
function fields48(old,m){
 const d=currentDraft48(),links=links48(old),aim=m.aim48??old?.criterion48??d.criterion??"",due=m.due48??old?.due48??"";
 return '<label>Critère de réussite <small>facultatif</small><input type="text" maxlength="85" id="aim48" value="'+esc(aim)+'" placeholder="Ce que je veux vérifier"></label>'+
 '<label>À revoir le <small>facultatif</small><input type="date" id="due48" value="'+esc(due)+'"></label>'+
 (links?'<p class="muted">Ce nom est utilisé dans l’emploi du temps. Si tu le modifies, les créneaux seront à corriger.</p>':"")+
 (old&&old.id===s.cohort&&current(s)?'<p>La modification du groupe actif ouvrira une nouvelle plage.</p>':"")
}
function moreFocus48(o){
 const g=find48(o.cohort);
 if(o.cohort==="tous")return "";
 return '<div class="scope48">'+b('<span>'+esc(cohortTitle(o))+'</span>'+ic("chevronDown"),g?"manage48:"+g.id:"scope47")+
 (g?b(ic("bilan"),"readG48:"+g.id,'aria-label="Bilan du groupe"'):"")+b("Tous","cohort:tous",'aria-label="Revenir à toute la classe"')+'</div>'
}

function nextItems47(){
 const all=notesOf634().slice().sort((a,b)=>(b.edited||b.at)-(a.edited||a.at));
 const wins=all.filter(x=>x.win638?.pin&&!x.win638.cancelled),notes=all.filter(x=>!x.win638&&x.review47===true&&!x.late635),pending=all.filter(x=>!!x.late635);
 const markers=(s.live?.events||[]).filter(x=>x.kind==="note"&&!x.cancel&&x.flag&&byId(x.p));
 const sets=new Map();
 for(const x of wins){
 const name=x.win638.criterion.trim(),id=Number(x.links[0].key.slice(6));
 if(!name||!byId(id))continue;
 if(!sets.has(name))sets.set(name,new Set());
 sets.get(name).add(id);
 }
 const clusters=[...sets].filter(([,ids])=>ids.size>1);
 const due=groupList(s).filter(g=>g.due48&&g.due48<=day()).sort((a,b)=>a.due48.localeCompare(b.due48));
 return {wins,notes,pending,markers,clusters,due,total:due.length+wins.length+notes.length+pending.length+markers.length}
}
function recent722(){
 const events=(s.live?.events||[]).filter(e=>e.kind==="observation"&&!e.cancel);
 const windows=new Map((s.live?.windows||[]).map(w=>[w.id,w]));
 const latest=events.slice(-3).reverse().map(e=>{
 const w=windows.get(e.w),student=e.p==null?null:byId(e.p);
 return '<div><time>'+esc(timeTxt(e.at))+'</time><strong>'+esc(student?.name||"Collectif")+'</strong><span>'+esc(({parole:"Parole",aide:"Aide",rappel:"Rappel"})[w?.scene]||"Observation")+'</span></div>'
 }).join("");
 return '<section class="recent722"><nav><strong>Derniers relevés</strong>'+b("Voir le bilan","tab:bilan")+'</nav>'+(latest?'<p>'+esc(prettyDay(s.live.day))+' · '+events.length+' relevé'+(events.length===1?"":"s")+'</p>'+latest:'<p>Aucun relevé en direct pour cette séance.</p>')+'</section>'
}
function dashboard721(){
 const list=wins38().filter(x=>!x.win638.cancelled).sort((a,b)=>b.win638.date.localeCompare(a.win638.date)||(b.at-a.at));
 const keys=new Set(list.map(x=>x.links?.[0]?.key).filter(k=>k?.startsWith("eleve:")));
 return '<section class="dash721"><nav><strong>Journal des réussites</strong>'+b("Tout voir","journal38")+'</nav>'+(list.length?'<p>'+list.length+(list.length===1?' fiche':' fiches')+' · '+keys.size+(keys.size===1?' élève':' élèves')+' · toutes les dates</p>':'')+
 (list.slice(0,3).map(x=>'<div><time>'+esc(prettyDay(x.win638.date))+'</time><strong>'+esc(x.links?.[0]?noteCaption634(x.links[0]):"Classe")+'</strong><span>'+esc(x.win638.criterion||"Repère qualitatif")+'</span></div>').join("")||'<p>La première réussite notée apparaîtra ici.</p>')+'</section>'
}
// Les préférences contiennent des identifiants de destination et des lettres.
// Seules les actions de navigation de cette liste peuvent être appelées.
const targets760=[
 ["projection","Projection","project760","project760"],
 ["plans","Catalogue des plans","layers","catalog731"],
 ["note","Ajouter une note","pencil","noteQuick634"],
 ["notes","Mes notes","book","notes634"],
 ["suivi","Suivi à faire","pin47","suite45"],
 ["agenda","Emploi du temps","calendar51","planDate68"],
 ["chercher","Rechercher","search","searchMenu"],
 ["observer","Observer","observer","tab:observer"],
 ["bilan","Bilan","bilan","tab:bilan"],
 ["groupes","Classe","codes","tab:codes"],
 ["partager","Partager l’appli","share750","share750"],
 ["reglages","Réglages","settings","menu"],
 ["accueil","Accueil","home47","home47"]
];
const shortStore760="ix-shortcuts-1:"+new URL(".",location.href).pathname;
// Touches communes aux dispositions AZERTY et QWERTY. Alt+F, Alt+D et Alt+chiffre sont réservés.
const letters760="BCGHIJKLNOPRSTUVXY";
const modifier760=/Mac|iPad|iPhone/.test(navigator.platform||"")?"⌥":"Alt";
const target760=id=>targets760.find(row=>row[0]===id);
function cleanShort760(value){
 const favorites=[],keys={};
 for(const id of Array.isArray(value?.favorites)?value.favorites:[]){
  if(favorites.length>=4)break;
  if(id!=="accueil"&&target760(id)&&!favorites.includes(id))favorites.push(id)
 }
 for(const [id] of targets760){
  const k=value?.keys?.[id];
  if(typeof k==="string"&&k.length===1&&letters760.includes(k)&&!Object.values(keys).includes(k))keys[id]=k
 }
 return {favorites,keys}
}
function loadShort760(){
 try{return cleanShort760(JSON.parse(localStorage.getItem(shortStore760)))}catch{return cleanShort760()}
}
let short760=loadShort760();
function skipKeys760(e){
 return e.defaultPrevented||e.isComposing||e.repeat||document.hidden||document.documentElement.hasAttribute("data-project760")||
  edit||attendance||editingRoster!==null||bulkEditing||selecting||groupEditing!==null||
  !!Object.keys(codeDraft).length||!!Object.keys(metaDraft).length||hasDraft630(profileReturn?.modal)||
  !!e.target.closest?.('input,textarea,select,[contenteditable],[role="textbox"],[role="combobox"],[role="slider"]')
}
function useShort760(id){
 const row=target760(id);
 if(!row||document.documentElement.hasAttribute("data-project760")||demoReport631||note634||edit||attendance||
  modal&&modal.type!=="more47"||pending&&pending.type!=="day"||document.querySelector("dialog[open]"))return;
 if(modal){modal=null;draw()}
 dispatch(row[3])
}
document.addEventListener("keydown",event=>{
 if(!event.altKey||event.metaKey||event.ctrlKey||event.shiftKey||!event.code?.startsWith("Key")||
    modal||pending||skipKeys760(event)||!app.querySelector(".band49,.desk724")||demoReport631||note634||document.querySelector("dialog[open]"))return;
 const id=Object.keys(short760.keys).find(id=>"Key"+short760.keys[id]===event.code);
 if(id){event.preventDefault();useShort760(id)}
});
function quickBar760(inOptions=false){
 const favorites=inOptions?short760.favorites.filter(id=>id!=="chercher"):short760.favorites;
 if(!favorites.length||document.documentElement.hasAttribute("data-project760"))return "";
 return '<div class="quick760" role="group" aria-label="Raccourcis">'+favorites.map(id=>{
  const [,name,icon]=target760(id),key=short760.keys[id];
  return b(ic(icon)+'<span>'+name+'</span>'+(key?'<kbd aria-hidden="true">'+modifier760+' '+key+'</kbd>':""),
   'go760:'+id,key?'title="'+name+' · '+modifier760+' '+key+'" aria-keyshortcuts="Alt+'+key+'"':"")
 }).join("")+'</div>'
}
function editShort760(){
 if(document.documentElement.hasAttribute("data-project760")||note634||document.querySelector("dialog[open]"))return;
 const dlg=document.createElement("dialog");
 dlg.id="short760";dlg.setAttribute("aria-labelledby","shortTitle760");
 dlg.innerHTML='<header><h2 id="shortTitle760">Raccourcis</h2><button data-cancel760 aria-label="Annuler et fermer">×</button></header>'+
 '<nav aria-label="Personnalisation"><button data-tab760="fav">Favoris</button><button data-tab760="keys">Clavier</button></nav>'+
 '<main></main><p role="status"></p><footer><button data-reset760>Réinitialiser</button><button data-apply760 class="primary">Appliquer</button></footer>';
 document.body.append(dlg);
 let mode="fav",draft=cleanShort760(short760);
 const main=dlg.querySelector("main"),status=dlg.querySelector("[role=status]");
 const title=id=>target760(id)[1],option=(v,t,attr="")=>'<option value="'+v+'" '+attr+'>'+t+'</option>';
 function redraw(hint="",focus=""){
  const fav=mode==="fav",list=draft.favorites;
  for(const tab of dlg.querySelectorAll("[data-tab760]"))tab.setAttribute("aria-pressed",tab.dataset.tab760===mode);
  const items=fav?[...list,...targets760.map(t=>t[0]).filter(id=>id!=="accueil"&&!list.includes(id))]:targets760.map(t=>t[0]);
  const intro=fav?"Choisis jusqu’à quatre accès pour l’accueil et le menu d’Observer. Change leur ordre avec les flèches.":
   "Utilise Alt (⌥ Option sur Mac) et une lettre. Les lettres grisées sont déjà prises. Pendant la saisie, ces raccourcis sont désactivés.";
  main.innerHTML='<p>'+intro+'</p>'+items.map(id=>{
   const [,name,icon]=target760(id),i=list.indexOf(id);
   if(!fav){
    const opts=[...letters760].map(key=>{
     const owner=Object.keys(draft.keys).find(row=>draft.keys[row]===key),busy=owner&&owner!==id;
     return option(key,modifier760+" + "+key+(busy?" · "+title(owner):""),busy?"disabled":owner?"selected":"");
    }).join("");
    return '<label class="line760">'+ic(icon)+'<span>'+name+'</span><select data-key760="'+id+'" aria-label="Touche pour '+name+'">'+option("","Aucune")+opts+'</select></label>'
   }
   function move(delta,label,symbol){
    return '<button data-move760="'+id+'" data-by="'+delta+'" aria-label="'+label+' '+name+'" '+(i+delta<0||i+delta>=list.length?'disabled':'')+'>'+symbol+'</button>'
   }
   return '<div class="line760"><button data-fav760="'+id+'" aria-pressed="'+(i>=0)+'">'+ic("short760")+'<span>'+name+'</span></button>'+
    (i>=0?move(-1,"Monter","↑")+move(1,"Descendre","↓"):"")+'</div>'
  }).join("")+(!fav?'<p>La recherche reste accessible avec '+shortcut750+' ou /. Sur ordinateur, Alt + 1 à 4 et Alt + F restent réservés.</p>':"");
  status.textContent=hint||(fav?list.length+" / 4 · Sur cet appareil":"Sur cet appareil uniquement");
  if(focus){
   const el=main.querySelector(focus);
   if(el&&!el.disabled)el.focus({preventScroll:true});
   el?.scrollIntoView({block:"nearest"})
  }
 }
 function close(){
  dlg.close();dlg.remove();
  app.querySelector('[data-a="more47"],.desk724 [data-a="menu"],.gear49')?.focus({preventScroll:true})
 }
 dlg.oncancel=e=>{
  e.preventDefault();
  if(JSON.stringify(cleanShort760(draft))!==JSON.stringify(short760))status.textContent="Applique tes choix ou ferme avec × pour les annuler.";
  else close()
 };
 outside750(dlg);
 dlg.onclick=e=>{
  const btn=e.target.closest("button");if(!btn||btn.disabled)return;
  const d=btn.dataset,list=draft.favorites;
  if(d.tab760){mode=d.tab760;redraw();main.scrollTop=0;return}
  if(d.fav760){
   const id=d.fav760,i=list.indexOf(id);
   if(i>=0)list.splice(i,1);
   else if(list.length<4)list.push(id);
   else{status.textContent="Retire d’abord un favori pour en ajouter un autre.";return}
   redraw("",'[data-fav760="'+id+'"]');return
  }
  if(d.move760){
   const i=list.indexOf(d.move760),j=i+Number(d.by);
   if(i<0||j<0||j>=list.length)return;
   [list[i],list[j]]=[list[j],list[i]];
   redraw(title(d.move760)+" · position "+(j+1)+" sur "+list.length,'[data-fav760="'+d.move760+'"]');return
  }
  if("cancel760" in d){close();return}
  if("reset760" in d){draft=cleanShort760();redraw("Appliquer effacera les favoris et les touches.");main.scrollTop=0;return}
  if("apply760" in d){
   const next=cleanShort760(draft);
   try{
    if(!next.favorites.length&&!Object.keys(next.keys).length)localStorage.removeItem(shortStore760);
    else localStorage.setItem(shortStore760,JSON.stringify(next))
   }catch{status.textContent="Enregistrement impossible sur cet appareil.";return}
   short760=next;close();draw()
  }
 };
 dlg.onchange=e=>{
  const id=e.target.dataset.key760,key=e.target.value;
  if(!target760(id))return;
  const used=Object.keys(draft.keys).find(row=>row!==id&&draft.keys[row]===key);
  if(used){redraw("Lettre déjà utilisée pour "+title(used)+".");return}
  if(key)draft.keys[id]=key;else delete draft.keys[id];
  redraw("",'[data-key760="'+id+'"]')
 };
 redraw();dlg.showModal()
}

// Cette date appartient au carnet. Elle n'est ni un réglage de l'appareil ni une présence inférée des archives.
function risk711(n=s){
 return n.cohort!=="tous"||n.absent.length||n.scene!=="parole"||n.place!=="classe"||n.activity||n.discipline||n.phase||n.moment;
}
function needsDay711(n=s){
 if(n.contextDay711===day()||!risk711(n))return false;
 // Migration d'une séance du jour déjà observée, sans toucher à ses plages.
 return !(n.live?.day===day()&&n.live.windows.length);
}
function dateChange711(n,prev){
 if(needsDay711(prev)){
  if(!current(prev)&&current(n))throw Error("Vérifie le groupe et les présences du jour avant de démarrer.");
  return;
 }
 if((!current(prev)&&current(n))||n.cohort!==prev.cohort||n.absent.join()!==prev.absent.join()||
    ["place","scene","activity","discipline","phase","moment"].some(k=>n[k]!==prev[k]))n.contextDay711=day();
}
function directInfo711(n=s){
 const ids=selectedCodes(n),p=ids.filter(i=>!n.absent.includes(i)).length;
 const ctx=[n.activity||n.discipline,places63[n.place],n.phase&&PH[n.phase],obsName(n.scene)].filter(Boolean);
 return {p,group:cohortTitle(n),size:ids.length,where:ctx.join(" · "),count:p+"/"+ids.length+" présent"+(p>1?"s":"")};
}
function dayCard711(stale,active){
 const x=directInfo711(),review=needsDay711(),which=stale?"Séance du "+prettyDay(s.live.day):review?"Contexte à vérifier":"";
 const title=esc(x.group)+" · "+x.count;
 const h='<strong>'+esc(x.group)+'</strong><small>'+esc(x.where)+'</small><span class="count12">'+esc(x.count)+'</span>'+(which?'<em>'+esc(which)+'</em>':"");
 if(active||stale)return '<div class="ixDay711">'+h+'</div>';
 return b(h+'<b>Faire l’appel ›</b>',"check711",'class="ixDay711" aria-haspopup="dialog"');
}
function beginCheck711(go){
 if(current(s)||s.live&&s.live.day!==day())return;
 modal={type:"check711",run:s.run,day:day(),go,all:s.cohort==="tous",abs:s.absent.slice(),base:s.rev};
 draw();
}
function previewDay711(m){
 return {...s,absent:m.abs,cohort:m.all?"tous":s.cohort};
}
function checkMarkup711(m){
 const n=previewDay711(m),x=directInfo711(n),group=selectedCodes(n);
 const carried=s.contextDay711&&isDay(s.contextDay711)&&s.contextDay711<day()?" · repris du "+prettyDay(s.contextDay711):"";
 return '<div class="check711"><p>'+esc(bookName())+' · '+esc(prettyDay(day()))+'</p>'+
 '<p><strong>'+esc(x.where)+'</strong>'+esc(carried)+'</p>'+
 (s.cohort==="tous"?"":'<div class="choose711">'+b(esc(cohortTitle(s)),"scope711:group",'aria-pressed="'+!m.all+'"')+b("Toute la classe","scope711:all",'aria-pressed="'+m.all+'"')+'</div>')+
 '<p class="count711" role="status">'+esc(x.group)+' · '+x.count+'</p>'+
 '<p>Présences de la classe entière. Touche un code pour le corriger.'+(s.cohort!=="tous"?" Changer de groupe conserve les absences.":"")+'</p>'+
 (m.abs.length?b('Tous présents ('+s.codes.length+')',"present711"):"")+
 '<div class="listPresent770">'+orderCodes715(s).map(c=>{
  const id=c.id,a=m.abs.includes(id),inside=group.includes(id);
  const state=a?"Absent":inside?"Présent":"Hors groupe";
  return b('<strong>'+esc(c.name)+'</strong><span>'+state+'</span>',"abs711:"+id,'aria-pressed="'+a+'" aria-label="'+esc(c.name)+', '+state+(a?', indiquer le retour':', signaler une absence')+'"');
 }).join("")+'</div></div>';
}
function checkAction711(a,v){
 const m=modal;
 if(m?.type!=="check711"||!["scope711","abs711","present711","validate711"].includes(a))return false;
 if(m.run!==s.run||m.day!==day()||m.base!==s.rev||current(s)){
  modal=null;msg("","Le contexte a changé. Vérifie les présences à nouveau.");draw();return true;
 }
 if(a==="validate711"){
  const next=previewDay711(m);
  if(!directInfo711(next).p)return true;
  mutate(n=>{n.absent=next.absent.slice();n.cohort=next.cohort;n.contextDay711=day()},false);
  modal=null;lastTouch=null;fullPlanInFocus=false;msg("Présences vérifiées. Aucune saisie ajoutée.");
  if(m.go)command("direct47");else draw();
  return true;
 }
 if(a==="scope711")m.all=v==="all";
 if(a==="present711")m.abs=[];
 if(a==="abs711"&&byId(+v))m.abs=m.abs.includes(+v)?m.abs.filter(i=>i!==+v):m.abs.concat(+v);
 const pane=app.querySelector('.sheet-body629'),y=pane?.scrollTop||0;
 draw();
 const next=app.querySelector('.sheet-body629');if(next)next.scrollTop=y;
 app.querySelector('.sheet [data-a="'+a+(v?":"+v:"")+'"]')?.focus({preventScroll:true});
 return true;
}
function dayControls711(stale,active,paused){
 if(stale)return b("Archiver le "+prettyDay(s.live.day),"confirmFinish");
 if(active)return '<span>En cours · '+timeTxt(active.start)+'</span>'+b("Pause","pause");
 if(paused)return '<span>En pause</span>'+(canCapture()?b("Reprendre","resume711"):"")+b("Terminer","confirmFinish");
 if(!canCapture())return '<span>Direct fermé · 8 h–17 h</span>';
 return needsDay711()||!directInfo711().p?'<span>Vérifie les présences avant le direct</span>':"";
}
function trialLinks711(){
 return '<div class="trialLinks711">'+b("Voir mes essais","own711")+b("Explorer les cinq périodes","lab48",'aria-haspopup="dialog"')+'</div>';
}
function showOwn711(){
 const cutoff=periods69().at(-1)?.to,own=[...days,...winDays47(),s.live?.day].filter(d=>d&&d>cutoff&&d<=day()).sort(),latest=own.at(-1);
 if(!latest){modal={type:"empty711"};draw();return}
 ensureNoDraft();cancelDay();pauseReplay(true);modal=null;onHome47=false;tab="bilan";firstBilan69=false;
 attendance=edit=false;profileWeek=starLens47=false;profileReturn=null;resetSpan630();dayError="";past=[];
 const mode=navigate63?"late":"direct";lastBilanMode64=mode;
 const late=s.live?.day===latest&&s.live?.deferred?.length&&!s.live.events?.some(e=>!e.cancel);
 reportView=reportModes64[mode]=late?"deferred":"synthese";
 window.scrollTo(0,0);
 if(own[0]<latest&&Date.parse(latest)-Date.parse(own[0])<=366*86400000)setRange69(own[0],latest,"Mes essais");
 else openProfileDate59(latest);
}
// Aperçu sans quitter la sélection du bilan ni inclure une saisie hors périmètre dans ses chiffres.
function outside711(entries){
 if(demoReport631||starLens47||reportView!=="synthese"||!s.live||s.rev!==acked||pending||writeError)return "";
 const live=s.live,e=live.events.slice().reverse().find(e=>e.kind==="observation"&&!e.cancel);
 if(!e||entries.some(row=>row.e.id===e.id))return "";
 const w=live.windows.find(w=>w.id===e.w);
 if(!w)return "";
 const who=e.p===null?"Collectif":live.codes.find(c=>c.id===e.p)?.name;
 if(!who)return "";
 const label=[prettyDay(live.day),timeTxt(e.at),who,obsName(w.scene),w.groupName,w.activity].filter(Boolean).join(" · ");
 return '<details class="reading711 outside711"><summary><b>Voir ma saisie</b> · dernier relevé hors sélection</summary><p>'+esc(label)+'</p><p>Le bilan ci-dessous conserve sa sélection.</p></details>';
}
function elapsed711(w){
 const sec=Math.max(0,Math.floor((Date.now()-w.start)/1000));
 return Math.floor(sec/60)+" min "+String(sec%60).padStart(2,"0")+" s";
}
function reportStrip711(){
 if(demoReport631||tab!=="bilan")return "";
 const w=current(s);
 return (w?'<div class="ixLive711"><span>Direct en cours depuis '+timeTxt(w.start)+'<small>Plage en cours · <time data-elapsed711>'+elapsed711(w)+'</time></small></span>'+b("Pause","pause711")+"</div>":"");
}

function save12(){
 const fictif=trial||!BOOT.native;
 return b(ic(fictif?'flask':'shieldSave')+'<span><b>'+(fictif?'Essai fictif':'Sauvegarder')+'</b><small data-state12></small></span>',
 fictif?'select710':'safe12','class="save12" aria-haspopup="dialog" title="'+(fictif?'Changer de carnet':'Sauvegarder mon carnet')+'"');
}
function home47(){
 const {total,wins,notes,pending,markers,due}=nextItems47(),active=current(s),stale=s.live&&s.live.day<day();
 const paused=!stale&&!active&&s.live?.windows.length,allowed=canCapture();
 const name=trial?(s.annual48?"Année fictive":"Essai fictif"):bookName(),count=s.codes.length;
 const date=new Date().toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"});
 const direct=!allowed?"Voir le plan":active?"Revenir au direct":paused?"Retrouver ma séance":"Observer en direct";
 const item=(k,t,action,tail="")=>b('<i>'+ic(k)+'</i><span>'+esc(t)+'</span>'+(tail?'<small>'+esc(tail)+'</small>':"")+ic("next47"),action,'class="item47"');
 const badges=[[due.length,due.length>1?"groupes à revoir":"groupe à revoir"],[wins.length,wins.length===1?"réussite à revoir":"réussites à revoir"],[notes.length,notes.length===1?"note à lire":"notes à lire"],[pending.length+markers.length,"à compléter"]].filter(x=>x[0]).map(([n,t])=>n+" "+t).join(" · ");
 return '<section class="home47"><header>'+logo48()+'<strong>Interactions</strong>'+b(ic("project760"),"project760",'aria-label="Projection" title="Projection"')+b(ic("search")+'<span>Rechercher</span>',"searchMenu",'class="findHome716" aria-label="Rechercher dans le carnet"')+'</header>'+
 (short760.favorites.length?'<div class="quickHead760">':"")+'<div class="today47"><span>'+esc(date)+'</span>'+save12()+'<h1>'+b(esc(name)+'<span aria-hidden="true">⌄</span>',"select710" ,'class="select710" aria-haspopup="dialog"')+(trial?b(BOOT.hasClass?"Retour à ma classe":"Quitter l’essai","returnClass",'class="back710"'):"")+'</h1>'+
 b(ic('calendar51'),"planDate68",'class="calendar51" title="Emploi du temps" aria-label="Ouvrir l’emploi du temps de la classe" aria-haspopup="dialog"')+dayCard711(stale,active)+'</div>'+
 (short760.favorites.length?quickBar760()+'</div>':"")+
 '<div class="primary47">'+item("observer",direct,"direct47",!allowed?"Direct fermé":"")+
 item("clock","Noter en différé","after47",active?"Met en pause":"")+
 '<div class="ctrl711">'+dayControls711(stale,active,paused)+'</div></div>'+
 '<div class="go47">'+b(ic("pin47")+'<span><strong>Suivi à faire</strong><small>'+esc(badges||"Rien à reprendre")+'</small></span>'+(total?'<b>'+total+'</b>':"")+ic('next47'),"suite45",'class="next47"')+
 (trial&&BOOT.native&&!s.annual48?item("bilan","Année fictive","trialRequest","5 périodes"):"")+(availableLab48()?trialLinks711():"")+'</div>'+
 '<div class="pen47">'+b(ic("book")+" Mes notes","notes634")+b(ic("pencil")+" Ajouter une note","noteQuick634")+'</div>'+recent722()+dashboard721()+'<details class="fic719" open><summary>Fiches élèves</summary><div>'+orderCodes715(s).map(c=>b(esc(c.name),"profile:"+c.id)).join("")+'</div></details></section>' 
}
// Le premier emplacement ne se dédouble que dans Observer. Les deux autres restent cliquables.

// Les positions des volets restent sur ce navigateur, indépendamment du carnet.
const initPane726=(()=>{
 const key="ix.panes.1:"+new URL(".",location.href).pathname;
 const config={nav:{name:"la navigation",min:196,max:320},list:{name:"la liste des élèves",min:196,max:400}};
 let drag=null;
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  for(const [id,p] of Object.entries(config)){
   const [w,closed]=Array.isArray(saved?.[id])?saved[id]:[];
   if(Number.isInteger(w)&&w>=p.min&&w<=p.max)p.width=w;
   p.closed=closed===true;
  }
 }catch{}
 function persist(){
  try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(Object.entries(config).map(([id,p])=>[id,[p.width||null,!!p.closed]]))))}catch{}
 }
 function size(id){
  const p=config[id],nav=id==="nav";
  const max=Math.min(p.max,nav?innerWidth-740:innerWidth-(config.nav.closed?68:size("nav").width)-460);
  const limit=Math.max(max,p.min);
  const width=Math.max(p.min,Math.min(p.width||Math.round(Math.min(innerWidth*(nav?.17:.21),nav?248:290)),limit));
  return {width,limit}
 }
 function paint(){
  if(!wide724.matches)return;
  for(const [id,p] of Object.entries(config)){
   const {width,limit}=size(id),handle=app.querySelector('[data-grip726="'+id+'"]'),btn=app.querySelector('[data-toggle726="'+id+'"]');
   app.style.setProperty("--"+id+"726",width+"px");
   app.toggleAttribute("data-fold-"+id+"726",!!p.closed);
   if(!btn||!handle)continue;
   const name=(p.closed?"Déplier ":"Replier ")+p.name;
   btn.title=name;btn.setAttribute("aria-label",name);btn.setAttribute("aria-expanded",String(!p.closed));
   handle.setAttribute("aria-valuemax",limit);
   handle.setAttribute("aria-valuenow",width);
   handle.setAttribute("aria-valuetext",width+" pixels");
  }
 }
 function toggle(id,closed){
  config[id].closed=closed;paint();persist();queueFit611();
 }
 function attach(id,target,control,position){
  const p=config[id],panel="pane-"+id+"726";
  target.id=panel;
  control.insertAdjacentHTML(position,'<button type="button" data-toggle726="'+id+'" aria-controls="'+panel+'"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="19" height="16" rx="3"/><path d="M9 4v16m7-11-3 3 3 3"/></svg></button>');
  target.insertAdjacentHTML(id==="nav"?"afterend":"beforeend",'<div role="separator" aria-orientation="vertical" aria-label="Largeur de '+p.name+'" title="Faire glisser pour ajuster · Double-clic pour réinitialiser" aria-controls="'+panel+'" aria-valuemin="'+p.min+'" tabindex="0" data-grip726="'+id+'"></div>');
 }
 function setup(){
  const nav=app.querySelector(".desk724"),list=app.querySelector(".dir724 aside");
  if(!nav)return;
  if(!nav.id){
   for(const link of nav.querySelectorAll("button[data-a]")){
    if(!link.hasAttribute("aria-label"))link.setAttribute("aria-label",link.textContent.trim());if(!link.title)link.title=link.textContent.trim()
   }
   attach("nav",nav,nav.querySelector("strong"),"afterend")
  }
  if(list&&!list.id)attach("list",list,app.querySelector(".dir724>header"),"afterbegin");
  paint()
 }
 app.addEventListener("click",e=>{
  const btn=e.target.closest("[data-toggle726]");if(!btn)return;
  e.stopPropagation();
  const id=btn.dataset.toggle726;
  toggle(id,!config[id].closed);
  if(id==="list"&&!config.list.closed)app.querySelector("#find724")?.focus({preventScroll:true})
 },true);
 app.addEventListener("focusin",e=>{
  if(e.target.id==="find724"&&wide724.matches&&config.list.closed)toggle("list",false)
 });
 document.addEventListener("keydown",e=>{
  if(!skipKeys760(e)&&wide724.matches&&e.altKey&&e.code==="KeyF"&&!e.ctrlKey&&!e.metaKey&&!modal&&!pending&&!note634&&!document.querySelector("dialog[open]")&&!e.target.closest("input,textarea,select,[contenteditable]")&&app.querySelector(".desk724")?.offsetWidth&&config.list.closed)toggle("list",false)
 },true);
 app.addEventListener("keydown",e=>{
  if(drag&&e.key==="Escape"){e.preventDefault();e.stopPropagation();end(true);return}
  const id=e.target.dataset.grip726;if(!id||drag)return;
  const {width,limit}=size(id),p=config[id],step=e.shiftKey?32:8;
  const options={ArrowLeft:width-step,ArrowRight:width+step,Home:p.min,End:limit,Enter:0};
  if(!Object.hasOwn(options,e.key))return;
  e.preventDefault();e.stopPropagation();
  p.width=options[e.key]?Math.max(p.min,Math.min(options[e.key],limit)):undefined;
  paint();persist();queueFit611()
 },true);
 app.addEventListener("dblclick",e=>{
  const id=e.target.dataset.grip726;if(!id)return;
  config[id].width=undefined;paint();persist();queueFit611()
 });
 function end(cancel){
  if(!drag)return;
  const {id,grip,pointer,old}=drag;
  drag=null;
  if(cancel)config[id].width=old;
  app.removeAttribute("data-drag726");
  if(grip.hasPointerCapture(pointer))grip.releasePointerCapture(pointer);
  paint();if(!cancel)persist();queueFit611()
 }
 app.addEventListener("pointerdown",e=>{
  const grip=e.target,id=grip.dataset.grip726;
  if(!id||drag||!e.isPrimary||e.button!==0)return;
  e.preventDefault();e.stopImmediatePropagation();
  grip.focus({preventScroll:true});grip.setPointerCapture(e.pointerId);
  drag={id,grip,pointer:e.pointerId,x:e.clientX,start:size(id).width,old:config[id].width};
  app.setAttribute("data-drag726",id)
 },true);
 app.addEventListener("pointermove",e=>{
  if(!drag||e.pointerId!==drag.pointer)return;
  e.stopImmediatePropagation();
  const {id,start,x}=drag,p=config[id];
  p.width=Math.min(size(id).limit,Math.max(p.min,Math.round(start+e.clientX-x)));
  paint()
 },true);
 for(const type of ["pointerup","pointercancel","lostpointercapture"])app.addEventListener(type,e=>{
  if(drag&&drag.pointer===e.pointerId){e.stopImmediatePropagation();end(type!=="pointerup")}
 },true);
 window.addEventListener("blur",()=>end(true));
 window.addEventListener("resize",()=>{end(true);if(wide724.matches)paint()});
 return ()=>{end(true);setup()}
})();

// Poignée séparée du titre pour conserver le geste de fermeture sur le reste de la feuille.
function initMobile726(sheet){
 const type=modal?.type;
 if(!BOOT.native||!["mainMenu","more47","settings","reportViews","suite45"].includes(type)||!sheet?.matches(".sheet-scroll629")||sheet.querySelector(".grip726,.topPrep50,.edit641,.finder47"))return;
 const head=sheet.querySelector(".sheet-head"),pane=sheet.querySelector(".sheet-body629");
 if(!head||!pane)return;
 const button=document.createElement("button"),label=document.createElement("span");
 button.type="button";button.className="grip726";button.append(label);
 button.title="Glisser pour ajuster la hauteur ou toucher pour changer de taille";
 head.prepend(button);sheet.classList.add("sizable726");
 const thumb770=type==="reportViews"&&modal.thumb770;
 const key="ix7.sheet726."+new URL(".",location.href).pathname+"."+type+(thumb770?".thumb":"");
 let drag=null,size=1,skip=false;
 if(thumb770){
  const veil=sheet.parentElement,css=getComputedStyle(veil);
  const height=veil.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom);
  // Les six premières vues restent accessibles au-dessus du bouton Fermer.
  size=Math.min(.74,307/Math.max(1,height))
 }
 try{const saved=Number(localStorage.getItem(key));if(saved>=.43&&saved<=1)size=saved}catch{}
 function setSize(value,keep=false){
  size=Math.max(.43,Math.min(1,value));
  sheet.style.setProperty("--height726",(size*100).toFixed(2)+"%");
  const action=size>.76?"Réduire":"Agrandir";
  if(label.textContent!==action)label.textContent=action;
  button.setAttribute("aria-label",action+" le panneau. Hauteur "+Math.round(size*100)+" %. Utiliser les flèches pour ajuster.");
  if(keep)try{localStorage.setItem(key,String(size))}catch{}
  pane.refresh48?.()
 }
 setSize(size);
 button.addEventListener("pointerdown",e=>{
  if(!e.isPrimary||e.button!==0||drag)return;
  e.stopPropagation();skip=false;
  const veil=sheet.parentElement,css=getComputedStyle(veil);
  drag={id:e.pointerId,y:e.clientY,start:size,h:Math.max(1,veil.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom))};
  try{button.setPointerCapture(e.pointerId)}catch{}
 });
 button.addEventListener("pointermove",e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dy=drag.y-e.clientY;
  if(!skip&&Math.abs(dy)<5)return;
  skip=true;setSize(drag.start+dy/drag.h)
 });
 function stop(e){
  if(!drag||drag.id!==e.pointerId)return;
  if(skip)setSize(e.type==="pointerup"?size:drag.start,e.type==="pointerup");
  drag=null
 }
 for(const name of ["pointerup","pointercancel","lostpointercapture"])button.addEventListener(name,stop);
 button.addEventListener("click",e=>{
  e.preventDefault();e.stopPropagation();
  if(!skip||!e.detail)setSize(size > .76 ? .55 : 1,true);
  skip=false
 });
 button.addEventListener("keydown",e=>{
  const n={ArrowUp:size+.08,ArrowDown:size-.08,Home:.43,End:1}[e.key];
  if(typeof n!=="number")return;
  e.preventDefault();e.stopPropagation();setSize(n,true)
 });
}

// La disposition reste sur l’appareil. Les types visibles suivent le carnet comme auparavant.
// Les préférences du poste restent locales. Les essais ont leur propre espace.
const screenKey712=name=>name+":"+new URL(".",location.href).pathname+(trial?":essai":"");
const layoutKey730=()=>screenKey712("ix-layout-1");
const mobileStack730=matchMedia("(max-width:739px) and (orientation:portrait), (orientation:landscape) and (min-width:560px) and (max-height:520px)");
const defaults730={observe:["plan","types","status","actions"],home:["capture","follow","recent","journal","notes"],bar:[...K,"win"]};
const labels730={plan:["Plan de classe","board"],types:["Bandeau de saisie","grid"],status:["État de la séance","clock"],actions:["Commandes et note","session"],capture:["Observer et noter","observer"],follow:["Suivi à faire","pin47"],recent:["Derniers relevés","journal"],journal:["Journal des réussites","win47"],notes:["Mes notes","book"],parole:["Parole","speech"],aide:["Aide","palm47"],rappel:["Rappel","bell"],win:["Réussite","win47"]};
const validOrder730=(order,keys)=>Array.isArray(order)&&order.length===keys.length&&keys.every(k=>order.includes(k));
function readLayout730(){
 let value;
 try{value=JSON.parse(localStorage.getItem(layoutKey730()))}catch{}
 return {observe:validOrder730(value?.observe,defaults730.observe)?value.observe:null,home:validOrder730(value?.home,defaults730.home)?value.home:null,left:value?.left===true,spacing780:["tight","normal","wide"].includes(value?.spacing780)?value.spacing780:"auto",hand:["left","right"].includes(value?.hand)?value.hand:"auto"};
}
let layout730=readLayout730();
function syncHand770(){
 for(const side of ["left","right"])document.documentElement.toggleAttribute("data-"+side+"770",layout730.hand===side)
}
syncHand770();
function order730(){
 return mobileStack730.matches?defaults730.observe:["types","status","plan","actions"];
}
function homeOrder730(){
 return wide724.matches?defaults730.home:["capture","follow","notes","recent","journal"]
}
function arrange730(surface){
 const home=surface.querySelector(".home47"),wrap=surface.querySelector(".observer-layout611");
 if(home&&layout730.home){
  const blocks={capture:".primary47",follow:".go47",recent:".recent722",journal:".dash721",notes:".pen47"};
  home.dataset.sort730="";
  for(const key of layout730.home){const el=home.querySelector(blocks[key]);if(el){el.dataset.home730=key;home.append(el)}}
 }
 if(!wrap)return;
 wrap.closest(".app-surface").toggleAttribute("data-left730",layout730.left);
 if(!layout730.observe)return;
 // L’ordre du DOM et l’ordre visuel restent identiques pour le clavier.
 const tools=wrap.querySelector(".observer-tools611");
 const status=document.createElement("div");status.className="observer-tools611";
 for(const n of [...tools.children])if(!n.matches(".observe-task-slot628"))status.append(n);
 const parts={types:tools,status,plan:wrap.querySelector(".observer-canvas611"),actions:wrap.querySelector(".observer-actions611")};
 wrap.dataset.sort730="";
 const context=document.createElement("div");context.className="observer-tools611";context.dataset.context730="";wrap.prepend(context);
 let row=4;
 for(const key of layout730.observe){
  const el=parts[key];el.dataset.module730=key;
  if(key!=="plan")el.style.setProperty("--row730",row++);
  wrap.append(el)
 }
}
function dragList730(dlg,list,scroller,order,move,gripOnly=false){
 let drag=null;
 function stop(ev,apply=false){
  if(!drag||(ev?.pointerId!=null&&drag.pid!==ev.pointerId))return;
  const d=drag;
  if(apply&&d.moved){d.y=ev.clientY;track(true)}
  drag=null;cancelAnimationFrame(d.frame);d.ghost.remove();
  for(const el of list.children){el.style.transform="";el.classList.remove("source730")}
  if(apply&&d.moved)move(d.id,d.to,false)
 }
 function track(final=false){
  const d=drag;if(!d||!d.moved)return;
  const r=scroller.getBoundingClientRect();
  if(!final){
   if(d.y<r.top+28)scroller.scrollTop-=7;
   else if(d.y>r.bottom-28)scroller.scrollTop+=7;
  }
  const top=list.getBoundingClientRect().top;
  const cy=d.y-d.offset+d.height/2;
  d.ghost.style.top=Math.min(r.bottom-d.height,Math.max(r.top,d.y-d.offset))+"px";
  const delta=cy-top;
  let to=0;
  while(to+1<d.centers.length&&delta>(d.centers[to]+d.centers[to+1])/2)to++;
  d.to=to;
  if(final)return;
  [...list.children].forEach((el,i)=>{
   const shift=i>=to&&i<d.from?1:i>d.from&&i<=to?-1:0;
   el.style.transform="translateY("+(shift*d.step)+"px)"
  });
  d.frame=requestAnimationFrame(()=>track())
 }
 list.addEventListener("pointerdown",e=>{
  const row=e.target.closest("[data-id]");
  if(!row||!e.isPrimary||e.button!==0||drag||e.target.closest("button,label,input"))return;
  if((gripOnly||e.pointerType==="touch"&&matchMedia("(max-height:620px)").matches)&&!e.target.closest("[data-grip]"))return;
  e.preventDefault();list.setPointerCapture(e.pointerId);
  const r=row.getBoundingClientRect(),t=list.getBoundingClientRect().top,ghost=row.cloneNode(true),i=order().indexOf(row.dataset.id);
  ghost.className="ghost730";ghost.setAttribute("aria-hidden","true");ghost.inert=true;
  ghost.style.cssText="width:"+r.width+"px;left:"+r.left+"px;top:"+r.top+"px";dlg.append(ghost);
  row.classList.add("source730");
  drag={id:row.dataset.id,pid:e.pointerId,from:i,to:i,y:e.clientY,start:e.clientY,offset:e.clientY-r.top,height:r.height,step:r.height+parseFloat(getComputedStyle(list).rowGap),ghost,
    centers:[...list.children].map(el=>{const b=el.getBoundingClientRect();return b.top+b.height/2-t})};
 });
 list.addEventListener("pointermove",e=>{
  if(!drag||e.pointerId!==drag.pid)return;
  drag.y=e.clientY;
  if(!drag.moved&&Math.abs(drag.start-drag.y)>3){drag.moved=true;track()}
 });
 list.addEventListener("pointerup",e=>stop(e,true));
 for(const type of ["pointercancel","lostpointercapture"])list.addEventListener(type,e=>stop(e));
 return {stop,dragging:()=>!!drag}
}
function orderBtn715(){
 return b("Ordre","order715",'class="sort715" aria-label="Ordre des élèves" aria-haspopup="dialog"')
}
function openOrder715(){
 if(document.getElementById("order715")||document.getElementById("layout730"))return;
 const source=s,run=s.run,book=catalog.active,isTrial=trial,before=JSON.stringify([s.codes,s.roll714,s.order715]);
 const dlg=document.createElement("dialog");dlg.id="order715";dlg.setAttribute("aria-labelledby","title715");
 const modes={initial:"Initial",code:"Par code",manual:"Manuel"};
 let mode=Array.isArray(s.order715)?"manual":s.order715||"initial";
 let manual=s.order715??"initial";
 const rows=new Map(s.codes.map(c=>[c.id,c]));
 const indices=()=>orderCodes715(source,mode==="manual"?manual:mode).map(c=>c.id);
 let ids=indices();
 dlg.innerHTML='<header><h2 id="title715">Ordre des élèves</h2><button data-cancel aria-label="Annuler et fermer">×</button></header>'+
 '<nav aria-label="Trier la liste">'+Object.entries(modes).map(([k,t])=>'<button data-mode715="'+k+'">'+t+'</button>').join("")+'</nav>'+
 '<main><p>Glisse une poignée ou utilise les flèches. Le plan reste en place.</p><div data-list730></div></main>'+
 '<div role="status" aria-live="polite"></div><footer><button data-cancel>Annuler</button><button data-apply>Appliquer</button></footer>';
 document.body.append(dlg);
 const q=sel=>dlg.querySelector(sel),list=q("[data-list730]"),scroller=q("main"),feedback=q("[role=status]");
 const order=()=>ids.map(String);
 const grip='<svg width="16" height="24" viewBox="0 0 16 24" fill="currentColor" aria-hidden="true">'+[5,12,19].map(y=>'<circle cx="4" cy="'+y+'" r="1.7"/><circle cx="12" cy="'+y+'" r="1.7"/>').join("")+'</svg>';
 const arrow=up=>'<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(up?'M4 13l6-6 6 6':'M4 7l6 6 6-6')+'"/></svg>';
 function render(){
  for(const t of dlg.querySelectorAll("[data-mode715]"))t.setAttribute("aria-pressed",String(t.dataset.mode715===mode));
  list.innerHTML=ids.map((id,i)=>{
   const c=rows.get(id),name=esc(c.name);
   return '<div data-id="'+id+'"><span data-grip aria-hidden="true">'+grip+'</span><span class="rank715">'+(i+1)+'</span><span class="name730">'+name+'<small>'+esc(c.level||"")+'</small></span>'+
    [-1,1].map(n=>'<button data-move="'+n+'" aria-label="'+(n<0?'Monter ':'Descendre ')+name+'" '+(ids[i+n]?'':'disabled')+'>'+arrow(n<0)+'</button>').join("")+'</div>'
  }).join("")
 }
 function move(raw,to,keyboard){
  const id=Number(raw),from=ids.indexOf(id);
  if(from<0||to<0||to>=ids.length||to===from)return;
  ids.splice(to,0,ids.splice(from,1)[0]);
  manual=manualOrder715(source,mode==="manual"?manual:mode,ids);mode="manual";
  render();
  const row=list.querySelector('[data-id="'+id+'"]');
  row.classList.add("placed730");
  if(keyboard){
   const b=row.querySelector('[data-move="'+Math.sign(to-from)+'"]:not(:disabled)')||row.querySelector('button:not(:disabled)');
   b.focus({preventScroll:true});row.scrollIntoView({block:"nearest"})
  }
  feedback.textContent=rows.get(id).name+" · position "+(to+1)+" sur "+ids.length
 }
 const {stop}=dragList730(dlg,list,scroller,order,move,true);
 function close(){
  stop();window.removeEventListener("resize",stop);dlg.close();dlg.remove();
  app.querySelector('[data-a="order715"]')?.focus({preventScroll:true})
 }
 window.addEventListener("resize",stop);
 dlg.oncancel=e=>{e.preventDefault();close()};
 dlg.onclick=e=>{
  const t=e.target.closest("button");if(!t||t.disabled)return;
  stop();
  if(t.hasAttribute("data-cancel")){close();return}
  if(s.run!==run||trial!==isTrial||catalog.active!==book||before!==JSON.stringify([s.codes,s.roll714,s.order715])){
   feedback.textContent="Le carnet a changé. Ferme cette fenêtre et rouvre la liste.";return
  }
  if(t.dataset.mode715){
   if(t.dataset.mode715==="manual"&&!Array.isArray(manual))manual=manualOrder715(source,mode,ids);
   mode=t.dataset.mode715;ids=indices();feedback.textContent="";render();scroller.scrollTop=0;return
  }
  if(t.dataset.move){
   const id=t.closest("[data-id]").dataset.id;
   move(id,ids.indexOf(Number(id))+Number(t.dataset.move),true);return
  }
  if(!t.hasAttribute("data-apply"))return;
  const next=mode==="manual"?manual:mode==="code"?"code":undefined;
  if(JSON.stringify(next)===JSON.stringify(s.order715)){close();return}
  try{
   mutate(n=>{if(next===undefined)delete n.order715;else n.order715=next},false,true)
  }catch(err){feedback.textContent=err.message;return}
  rosterRev=s.rev;draw();close()
 };
 render();dlg.showModal()
}

function layoutEditor730(page="observe"){
 if(document.getElementById("layout730")||note634||pending&&pending.type!=="day")return;
 const before=JSON.stringify(layout730),run=s.run,book=catalog.active,isTrial=trial;
 const draft=copy(layout730);
 const bar0={order:[...(s.bar638?.order||defaults730.bar)],hide:[...(s.bar638?.hide||[])]};
 draft.bar=[...bar0.order];draft.hide=[...bar0.hide];
 const dlg=document.createElement("dialog");dlg.id="layout730";dlg.setAttribute("aria-labelledby","layoutTitle730");
 const names={observe:"Observer",bar:"Bandeau",home:"Accueil"};
 dlg.innerHTML='<header><h2 id="layoutTitle730">Organiser l’écran</h2><button data-cancel aria-label="Annuler et fermer">×</button></header>'+
 '<nav aria-label="Espace à modifier">'+Object.entries(names).map(([k,t])=>'<button data-page="'+k+'">'+t+'</button>').join("")+'</nav>'+
 '<main><p class="how730">Glisse les poignées ou utilise les flèches.</p><div data-list730></div><div class="extra730"></div><p class="hint730"></p></main>'+
 '<div role="status" aria-live="polite"></div><footer><button data-reset>Réinitialiser</button><button data-cancel>Annuler</button><button data-apply>Appliquer</button></footer>';
 document.body.append(dlg);
 const q=sel=>dlg.querySelector(sel),list=q("[data-list730]"),extra=q(".extra730"),scroller=q("main"),feedback=q("[role=status]");
 const order=()=>draft[page]|| (page==="observe"?order730():homeOrder730());
 const title=k=>labels730[k][0];
 const grip='<svg width="16" height="24" viewBox="0 0 16 24" fill="currentColor" aria-hidden="true">'+[5,12,19].map(y=>'<circle cx="4" cy="'+y+'" r="1.7"/><circle cx="12" cy="'+y+'" r="1.7"/>').join("")+'</svg>';
 const arrow=up=>'<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(up?'M4 13l6-6 6 6':'M4 7l6 6 6-6')+'"/></svg>';
 function preview(){
  const visible=draft.bar.filter(k=>k===s.scene||!draft.hide.includes(k));
  return '<div class="preview730" aria-label="Aperçu du bandeau">'+visible.map(k=>'<span style="--type730:'+color(k==="win"?"parole":k)+'">'+ic(labels730[k][1])+title(k)+'</span>').join("")+'</div>'
 }
 function render(){
  const ids=order(),bar=page==="bar";
  for(const t of dlg.querySelectorAll("[data-page]"))t.setAttribute("aria-pressed",String(t.dataset.page===page));
  list.innerHTML=ids.map((k,i)=>{
   const label=title(k);
   const desc=k==="types"?"Ordre dans Bandeau":k==="plan"?"Avec les menus de séance":k==="actions"?"Démarrer, annuler, actions":k==="status"?"Présents et relevés":(k==="journal"||k==="recent")&&!matchMedia("(min-width:740px) and (min-height:540px)").matches?"Sur grand écran":"";
   return '<div data-id="'+k+'"><span data-grip aria-hidden="true">'+grip+'</span><span class="icon730">'+ic(labels730[k][1])+'</span><span class="name730">'+label+(desc?'<small>'+desc+'</small>':"")+'</span>'+
    (bar?(k==="win"?'<span class="always730">Visible</span>':'<label><input type="checkbox" data-show730="'+k+'" aria-label="Afficher '+label+'" '+(draft.hide.includes(k)?"":"checked")+'></label>'):"")+
    [-1,1].map(n=>'<button data-move="'+n+'" aria-label="'+(n<0?'Monter ':'Descendre ')+label+'" '+(ids[i+n]?'':'disabled')+'>'+arrow(n<0)+'</button>').join("")+'</div>'
  }).join("");
  extra.innerHTML=bar?preview():page==="observe"?'<div class="side730"><span>Plan en paysage <small>Sur téléphone</small></span><div>'+["Gauche","Droite"].map((t,i)=>'<button data-side="'+i+'" aria-pressed="'+(draft.left===(i===0))+'">'+t+'</button>').join("")+'</div></div>':"";
  if(page==="observe")extra.insertAdjacentHTML("beforeend",'<div class="side730 hand770"><span>Main préférée <small>Sur téléphone, en vertical</small></span><div role="group" aria-label="Main préférée">'+[["auto","Standard"],["left","Gauche"],["right","Droite"]].map(([k,t])=>'<button data-hand770="'+k+'" aria-pressed="'+(draft.hand===k)+'">'+t+'</button>').join("")+'</div></div>');
  if(page==="observe")extra.insertAdjacentHTML("beforeend",'<div class="side730 hand770 spacing780"><span>Rangées du plan <small>Hors placement libre</small></span><div role="group" aria-label="Rangées du plan">'+[["auto","Auto"],["tight","Serré"],["normal","Moyen"],["wide","Aéré"]].map(([k,t])=>'<button data-spacing780="'+k+'" aria-pressed="'+(draft.spacing780===k)+'">'+t+'</button>').join("")+'</div></div>');
  q(".hint730").textContent=bar?"Coche les types visibles. Le balayage du plan suit cet ordre. Réussite et le type en cours restent visibles. Les gestes sur un élève gardent leur direction.":page==="observe"?"Sur cet appareil, en direct et en différé. En paysage sur téléphone, les commandes restent à côté du plan.":"Sur cet appareil, les blocs se lisent de haut en bas, puis par rangées sur grand écran.";
  q("[data-reset]").setAttribute("aria-label","Réinitialiser seulement l’onglet "+names[page]);
 }
 function move(id,to,keyboard){
  const arr=[...order()],from=arr.indexOf(id);
  if(from<0||to<0||to>=arr.length||to===from)return;
  arr.splice(to,0,arr.splice(from,1)[0]);draft[page]=arr;
  render();
  const row=list.querySelector('[data-id="'+id+'"]');
  row.classList.add("placed730");
  if(keyboard){
   const b=row.querySelector('[data-move="'+Math.sign(to-from)+'"]:not(:disabled)')||row.querySelector('button:not(:disabled)');
   b.focus({preventScroll:true});row.scrollIntoView({block:"nearest"})
  }
  feedback.textContent=title(id)+" · position "+(to+1)+" sur "+arr.length;
 }
 const {stop,dragging}=dragList730(dlg,list,scroller,order,move);
 const resize=()=>{stop();render()};
 function close(){
  stop();window.removeEventListener("resize",resize);dlg.close();dlg.remove();
  app.querySelector('[data-a="more47"],.desk724 [data-a="menu"],.gear49')?.focus({preventScroll:true})
 }
 window.addEventListener("resize",resize);
 const initial750=JSON.stringify(draft);
 dlg.oncancel=e=>{
  e.preventDefault();
  if(dragging())stop();
  else if(JSON.stringify(draft)!==initial750)feedback.textContent="Modifications en attente. Choisis Annuler ou Appliquer.";
  else close()
 };
 outside750(dlg);
 dlg.onchange=e=>{
  const k=e.target.dataset.show730;
  if(!K.includes(k))return;
  draft.hide=K.filter(x=>x===k?!e.target.checked:draft.hide.includes(x));
  extra.innerHTML=preview()
 };
 dlg.onclick=e=>{
  const t=e.target.closest("button");if(!t||dragging())return;
  const a=t.dataset,id=t.closest("[data-id]")?.dataset.id;
  feedback.textContent="";
  if("cancel" in a)return close();
  if(a.page){page=a.page;render();scroller.scrollTop=0;return}
  if(a.move)return move(id,order().indexOf(id)+Number(a.move),true);
  if(a.spacing780){draft.spacing780=a.spacing780;render();q('[data-spacing780="'+a.spacing780+'"]').focus({preventScroll:true});return}
  if(a.hand770){draft.hand=a.hand770;render();q('[data-hand770="'+a.hand770+'"]').focus({preventScroll:true});return}
  if(a.side){draft.left=a.side==="0";render();q('[data-side="'+a.side+'"]').focus({preventScroll:true});return}
  if("reset" in a){
   if(page==="bar"){draft.bar=[...defaults730.bar];draft.hide=[]}
   else{draft[page]=null;if(page==="observe"){draft.left=false;draft.hand="auto";draft.spacing780="auto"}}
   render();feedback.textContent=names[page]+" · ordre initial";return
  }
  if(!("apply" in a))return;
  try{
   if(s.run!==run||trial!==isTrial||book!==catalog.active)throw Error("Le carnet a changé. Rouvre les réglages.");
   const pref={observe:draft.observe,home:draft.home,left:draft.left,spacing780:draft.spacing780,hand:draft.hand},bar={order:draft.bar,hide:draft.hide};
   const barChanged=JSON.stringify(bar)!==JSON.stringify(bar0),layoutChanged=JSON.stringify(pref)!==before;
   if(barChanged&&(blocked||suspended634()||pendingWrites626()||pending&&pending.type!=="day"))throw Error("Le carnet est indisponible. Réessaie après l’enregistrement.");
   if(layoutChanged){
    try{localStorage.setItem(layoutKey730(),JSON.stringify(pref))}catch{throw Error("Préférences indisponibles. Vérifie le stockage de ce navigateur.")}
   }
   try{if(barChanged)mutate(o=>o.bar638=bar,false,true)}
   catch(error){if(layoutChanged)localStorage.setItem(layoutKey730(),before);throw error}
   layout730=pref;syncHand770();
   close();window.scrollTo(0,0);draw();
   if(inSession47())fitObserver611();
  }catch(err){feedback.textContent=err.message}
 };
 render();dlg.showModal();
}

let students724=false, selected724=null, query724="";
const wide724=matchMedia("(min-width:960px) and (min-height:540px)");
const shortcut750=/Mac|iPad|iPhone/.test(navigator.platform||"")?"⌘ K":"Ctrl K";
function findEntry761(){
 return b(ic("search")+'<span>'+(modal?.type==="mainMenu"?"Rechercher un réglage ou une fonction":"Rechercher dans le carnet")+'</span><kbd aria-hidden="true">'+shortcut750+'</kbd>',"searchMenu",
  'class="find761" aria-haspopup="dialog" aria-keyshortcuts="Meta+k Control+k /"')
}
function searchButton750(){
 return b(navMark("search","Rechercher")+'<kbd aria-hidden="true">'+shortcut750+'</kbd>',"searchMenu",
  'class="find750" aria-label="Rechercher dans le carnet" title="Rechercher · '+shortcut750+' ou /" aria-haspopup="dialog" aria-keyshortcuts="Meta+k Control+k /"')
}
document.addEventListener("keydown",ev=>{
 if(skipKeys760(ev)||ev.isComposing||ev.repeat||ev.defaultPrevented||ev.altKey||(ev.shiftKey&&ev.key!=="/")||document.hidden)return;
 const combo=ev.key.toLowerCase()==="k"&&(ev.ctrlKey!==ev.metaKey);
 if(!combo&&(ev.key!=="/"||ev.ctrlKey||ev.metaKey))return;
 if(ev.target.closest?.('input,textarea,select,[contenteditable],[role="textbox"],[role="combobox"]'))return;
 if(modal||pending||note634||edit||attendance||demoReport631||document.querySelector("dialog[open]")||!app.querySelector('.band49,.desk724'))return;
 ev.preventDefault();dispatch("searchMenu");app.querySelector("#global-search")?.focus({preventScroll:true});
});
function deskNav724(){
 const home=homeVisible47(),here=home?(students724?"students724":"home47"):"tab:"+tab;
 const link=(k,t,a)=>b(navMark(k,t),a,here===a?'aria-current="page"':'');
 return '<nav class="desk724" aria-label="Navigation principale"><strong>'+logo48()+'Interactions</strong>'+searchButton750()+'<small>MON CARNET</small>'+
 link("home47","Accueil","home47")+link("observer","Observer","tab:observer")+link("codes","Fiches élèves","students724")+link("bilan","Bilan","tab:bilan")+link("board","Classe et groupes","tab:codes")+
 '<small>ORGANISATION</small>'+link("book","Mes notes","notes634")+link("pin47","Suivi à faire","suite45")+link("calendar51","Emploi du temps","planDate68")+link("project760","Projection","project760")+
 '<hr>'+link("settings","Réglages","menu")+'</nav>'
}
function directory724(){
 const codes=orderCodes715(s);
 const chosen=codes.find(c=>c.id===selected724)||codes[0];
 return '<section class="dir724"><header><h1>Fiches élèves</h1><span>'+esc(trial?"Carnet fictif":bookName())+' · '+codes.length+' élèves</span>'+orderBtn715()+'</header><aside><label>Rechercher un élève<input type="search" autocomplete="off" placeholder="Code ou niveau" id="find724" value="'+esc(query724)+'"></label><div class="roster724">'+codes.map(c=>b('<strong>'+esc(c.name)+'</strong><span>'+esc(c.level||"")+'</span>',"select724:"+c.id,'aria-pressed="'+(c===chosen)+'"')).join("")+'<p hidden>Aucun résultat</p></div></aside><article aria-live="polite">'+(chosen?summary724(chosen):"Aucun élève")+'</article></section>'
}
function summary724(c){
 const map=wMap(s.live),key="eleve:"+c.id;
 const past724=window.ixRecent724?.(s.run,c.id);
 const recent=[...(past724||[]),...(s.live?.events||[]).filter(e=>e.p===c.id&&!e.cancel&&e.kind==="observation").map(e=>({at:e.at,label:obsName(map.get(e.w)?.scene)}))].sort((a,b)=>b.at-a.at).slice(0,5);
 const notes=notesOf634().filter(n=>n.links?.some(l=>l.key===key)&&!n.win638?.cancelled).sort((a,b)=>(b.edited||b.at)-(a.edited||a.at));
 const todo=notes.filter(n=>n.win638?n.win638.pin:n.review47||n.late635);
 const marker=openMarker632(s.live,c.id);
 const row=(left,right)=>'<div class="line724"><time>'+esc(left)+'</time><span>'+esc(right)+'</span></div>';
 return '<header><h2>'+esc(c.name)+'</h2><span>'+esc(c.level||"")+'</span>'+b("Ouvrir la fiche","profile:"+c.id,'class="primary"')+'</header>'+
 '<h3>Dernières observations</h3>'+'<p>'+(past724?'Direct · séance actuelle et dix derniers jours archivés':'Direct · archives indisponibles')+'</p>'+(recent.map(e=>row(new Date(e.at).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"})+" · "+timeTxt(e.at),e.label)).join("")||'<p>Aucun relevé sur cette période.</p>')+
 b(navMark("radar","Consulter le bilan"),"profileReport:"+c.id)+
 '<h3>À suivre</h3>'+(marker?row(timeTxt(marker.at),"Repère à compléter dans la fiche"):"")+(todo.slice(0,4).map(n=>row(n.win638?"Réussite":n.late635?"À compléter":"À relire",n.win638?.criterion||n.text||"Note")).join("")||(!marker?"<p>Rien en attente pour cet élève.</p>":""))+
 '<h3>Notes liées · '+notes.length+'</h3>'+notes.filter(n=>!todo.includes(n)).slice(0,2).map(n=>row(new Date(n.at).toLocaleDateString("fr-FR"),n.text||n.win638?.criterion||"Réussite")).join("")+shortcut634(key)
}
function filter724(){
 const input=app.querySelector("#find724");if(!input)return;
 query724=input.value;
 const buttons=[...app.querySelectorAll(".roster724 button")];
 for(const item of buttons)item.hidden=!item.textContent.toLowerCase().includes(query724.trim().toLowerCase());
 const visible=buttons.filter(x=>!x.hidden);
 app.querySelector(".roster724 p").hidden=!!visible.length;
 if(!visible.some(x=>x.getAttribute("aria-pressed")==="true"))pick724(visible[0]?.dataset.a.split(":")[1]);
}
function pick724(id){
 const c=byId(Number(id));selected724=c?.id;
 for(const x of app.querySelectorAll(".roster724 button"))x.setAttribute("aria-pressed",String(x.dataset.a==="select724:"+selected724));
 app.querySelector(".dir724 article").innerHTML=c?summary724(c):'<p>Modifie la recherche pour retrouver un élève.</p>'
}
app.addEventListener("input",e=>{if(e.target.id==="find724")filter724()});
app.addEventListener("keydown",e=>{
 if(e.target.id==="find724"&&["Enter","ArrowDown"].includes(e.key)){e.preventDefault();app.querySelector(".roster724 button:not([hidden])")?.focus()}
});
wide724.addEventListener("change",()=>{if(!wide724.matches){students724=false;selected724=null;query724=""}if(homeVisible47()&&!modal&&!note634)draw()});

let rail720=true, width720=218;
function panel720(){
 const link=(a,label)=>b(label,a);
 return deskNav724()+'<aside class="panel720" aria-label="Fiches élèves"><button type="button" class="fold720" aria-label="Afficher ou masquer le panneau" aria-expanded="'+rail720+'">☰</button><div class="inside720"><strong>Élèves</strong>'+
 b("Accueil","home47",app.hasAttribute("data-home47")?'aria-current="page"':"")+link("tab:observer","Observer")+link("tab:bilan","Bilan")+link("tab:codes","Classe")+link("noteQuick634","Ajouter une note")+
 '<label>Rechercher un élève<input type="search" class="filter720" placeholder="Filtrer par code" autocomplete="off"></label><div class="codes720">'+orderCodes715(s).map(c=>link("profile:"+c.id,esc(c.name))).join("")+'</div><label class="size720">Largeur<input aria-label="Largeur du panneau" type="range" min="184" max="300" value="'+width720+'"></label></div></aside>'
}
function railState720(){
 app.classList.toggle("folded720",!rail720);
 app.style.setProperty("--rail720",width720+"px");initPane726();
}
app.addEventListener("click",e=>{
 const btn=e.target.closest(".fold720");if(!btn)return;
 rail720=!rail720;railState720();btn.setAttribute("aria-expanded",String(rail720));queueFit611();
},true);
app.addEventListener("input",e=>{
 if(e.target.matches(".filter720")){
 const q=e.target.value.toLocaleLowerCase().trim();
 app.querySelectorAll(".codes720 button").forEach(x=>x.hidden=!x.textContent.toLocaleLowerCase().includes(q))
 }
 if(e.target.matches(".size720 input")){width720=+e.target.value;railState720();queueFit611()}
},true);
document.addEventListener("keydown",e=>{
 if(skipKeys760(e)||!e.altKey||e.ctrlKey||e.metaKey||e.repeat||modal||pending||document.querySelector("dialog[open]")||e.target.closest("input,textarea,select,[contenteditable]"))return;
 const side=app.querySelector(".panel720");if(!side?.offsetWidth&&!app.querySelector(".desk724")?.offsetWidth)return;
 const target={Digit1:"home47",Digit2:"tab:observer",Digit3:"tab:bilan",Digit4:"tab:codes"}[e.code];
 if(target){e.preventDefault();dispatch(target)}
 if(e.code==="KeyF"&&wide724.matches){e.preventDefault();dispatch("students724");app.querySelector("#find724")?.focus();return}
 if(e.code==="KeyF"){e.preventDefault();if(!rail720)side.querySelector(".fold720").click();side.querySelector("input").focus()}
});
function otherPane770(){
 if(selecting||editingRoster!==null||bulkEditing||groupEditing!==null||
    Object.keys(codeDraft).length||Object.keys(metaDraft).length||hasDraft630(profileReturn?.modal))return "";
 return panes48.get(keyGroup48())==="g"?"p":"g"
}
function repeatTab770(button){
 if(modal||demoReport631||!button.matches('.band49 .part49[aria-current="page"]'))return false;
 if(tab==="bilan"&&button.dataset.a==="tab:bilan"&&reportPickers&&app.querySelector(".railViews47")){
  dispatch("reportViews:thumb770");return true
 }
 if(tab==="codes"&&button.dataset.a==="tab:codes"){
  const next=otherPane770();
  if(next&&app.querySelector('.switch48 [data-a="pane48:'+next+'"][aria-pressed=false]'))dispatch("pane48:"+next);
  return true
 }
 return false
}
function navigation49(){
 const home=homeVisible47(),open=!attendance&&!home&&tab==="observer",late=navScreen64(),mode=home?"home":open?(late?"late":"direct"):tab;
 const armed=!!current(s);
 const dest=(k,t,aria)=>b('<span class="face49">'+navMark(k,t)+(k==="observer"&&late&&!armed?'<span class="returnLate49" aria-hidden="true">'+ic("clock")+'</span>':"")+'</span>'+(!home&&tab===k?'<span class="thumb49" aria-hidden="true"></span>':""),"tab:"+k,
  'class="part49" aria-label="'+aria+'"'+(!home&&tab===k?' aria-current="page"':'')+(k==="observer"&&armed?' data-live49=""':''));
 const eye=dest("observer",home?"Observer":late?"Différé":"Direct",late?"Retour au différé":armed?"Retour au direct · observation en cours":"Retour au direct");
 const choice=(value,icon,title,selected)=>b('<span class="face49">'+navMark(icon,title)+'</span>'+(selected?'<span class="thumb49" aria-hidden="true"></span>':""),"observeMode63:"+value,'aria-pressed="'+selected+'" aria-label="Observer en '+(value==="saisie"?"direct":"différé")+'"');
 const first=open?'<div class="observe-mode64" role="group" aria-current="page" aria-label="Observer">'+
   choice("saisie","play","Direct",!late)+choice("navigation","clock","Différé",late)+'<span aria-hidden="true" class="under49"></span></div>':eye;
 return '<header data-nav49="'+mode+'" class="navigation chrome625 band49'+(open?' top47':'')+(late?' late47':'')+'">'+
 b('<span class="brand49">'+(trial?'<span class="trial710">'+ic("home47")+'<small>Essai</small></span>':ic("home47"))+'</span>',"home47",'class="homeKey49" aria-label="'+(trial?"Accueil de l’essai fictif":"Accueil")+'"'+(home?' aria-current="page"':'')+' ')+
 '<nav aria-label="Rubriques" class="rail49">'+first+dest("bilan","Bilan",tab==="bilan"?"Bilan, ouvrir les vues":"Bilan")+dest("codes","Classe","Classe, élèves et groupes"+(tab==="codes"&&otherPane770()?(otherPane770()==="g"?", afficher les groupes":", afficher les élèves"):""))+'</nav>'+
 b(ic("settings"),open?"more47":"menu",'class="gear49" aria-label="'+(open?"Options d’observation et réglages":"Réglages et carnets")+'" aria-haspopup="dialog" aria-expanded="'+(modal?.type===(open?"more47":"mainMenu"))+'"')+'</header>'
}
let lastNav49=null;
function syncNavigation49(front,prior,next){
 const header=app.querySelector(front?".home47 header":".band49"),key=front?"home":header?.dataset.nav49,prev=lastNav49;
 if(!header||demoReport631||edit||attendance||app.hasAttribute("data-full640")||document.hidden){lastNav49=null;return}
 const now=performance.now();
 lastNav49={key,w:innerWidth,h:innerHeight};
 if(!prev||next||prior||note634||prev.w!==innerWidth||prev.h!==innerHeight||!header.animate||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 // Le chargement du journal peut reconstruire la barre. On reprend au même instant.
 const move=prev.key!==key?{from:prev.key,to:key,at:now}:prev.move;
 if(!move||now-move.at>=485)return;
 lastNav49.move=move;
 const {from,to}=move,t=now-move.at;
 const mode=k=>k==="late"||k==="direct";
 const get=q=>header.querySelector(q);
 const soft="cubic-bezier(.2,.72,.24,1)";
 const ease="cubic-bezier(.45,0,.25,1)";
 const run=(el,frames,duration,delay=0,easing=soft,remove=false)=>{
  if(!el)return;
  if(t>=duration+delay){if(remove)el.remove();return}
  const a=el.animate(frames,{duration,delay:delay-t,easing,fill:remove?"both":"backwards"});
  if(remove)a.onfinish=a.oncancel=()=>el.remove()
 };
 const temp=(parent,cl,html)=>{
  const el=document.createElement("span");el.className="ghost49 "+cl;
  el.setAttribute("aria-hidden","true");el.inert=true;el.innerHTML=html;parent.appendChild(el);return el
 };
 const roll=(x,ang)=>"perspective(360px) translateX("+x+"px) rotateY("+ang+"deg)";
 const flip=(ang,s)=>"perspective(360px) rotateX("+ang+"deg) scaleX("+s+")";
 if(front||from==="home"){
  const logo=get(front?".brand-mark623":".brand49");
  const dir=front?-1:1;
  const old=temp(logo.parentNode,"oldBrand49",front?ic("home47"):logo48());
  if(front)old.classList.add("oldHouse49");
  run(old,[{transform:roll(-dir*2,0)},{transform:roll(0,dir*90)}],145,0,"cubic-bezier(.42,0,.85,.58)",true);
  run(logo,[{transform:roll(0,-dir*90)},{transform:roll(0,0)}],200,141,"cubic-bezier(.12,.59,.22,1)");
  if(front){
   run(get("strong"),[{opacity:0,transform:"translateX(-10px)"},{opacity:1,transform:"none"}],210,90);
   run(get('[data-a="searchMenu"]'),[{opacity:0,transform:"scale(.74)"},{opacity:1,transform:"none"}],200,95);
   return
  }
  run(get(".rail49"),[{opacity:.04},{opacity:1}],160);
  for(const [idx,el] of [...header.querySelectorAll(".part49")].entries()){
   if(!mode(to))run(el.firstElementChild,[{transform:"translateY(4px)",opacity:0},{transform:"none",opacity:1}],190,35+25*idx)
  }
 }
 const rail=get(".rail49"),paired=get(".observe-mode64");
 if(mode(from)&&mode(to)){
   const active=get('[aria-pressed=true]'),rest=get('[aria-pressed=false]');
   const thumb=active?.querySelector(".thumb49");
   if(active&&rest&&thumb){
    const shift=rest.offsetLeft-active.offsetLeft;
    run(thumb,[{transform:"translateX("+shift+"px)",backgroundColor:getComputedStyle(header).getPropertyValue(from==="late"?"--late-paper":"--wash47").trim()},{transform:"none"}],238,0,ease);
    run(active.querySelector("svg"),[{transform:"scale(.76) rotate(-12deg)"},{transform:"none"}],192,60)
   }
   return
 }
 const fold=mode(from)!==mode(to);
 if(fold){
  const entering=!!paired,first=rail.firstElementChild,delay=from==="home"?146:0;
  const html=entering?'<span class="face49">'+navMark("observer","Observer")+'</span>':
    '<span class="formerMode49 '+(from==="late"?"wasLate49":"")+'"><span>'+navMark("play","Direct")+'</span><span>'+navMark("clock","Différé")+'</span></span>';
  const before=temp(rail,"lastFace49",html);
  
  const delta=rail.offsetWidth*(entering ? .097 : -.097);
  
  const width=entering ? .367 : .515;before.style.width=(rail.clientWidth-4)*width+"px";
  run(before,[{transform:flip(0,1)},{transform:flip(-88,1)}],116,delay,"cubic-bezier(.42,0,.92,.6)",true);
  // L'animation porte sur les faces, jamais sur les zones qu’on touche.
  for(const face of first.querySelectorAll(".face49,.under49,.thumb49")){
    const side=face.classList.contains("face49")&&paired?(face.parentNode===paired.firstElementChild?1:-1):0;
    run(face,[{transform:flip(89,.96)+" translateX("+(side*7)+"px)",opacity:0},{offset:.24,opacity:1},{transform:flip(0,1),opacity:1}],192,delay+114,"cubic-bezier(.12,.56,.24,1)")
  }
  for(const [k,d] of [["bilan",1],["codes",.38]]){
   const el=get('[data-a="tab:'+k+'"]');
   run(el.firstElementChild,[{transform:"translateX("+(-delta*d)+"px)"},{transform:"none"}],290,delay,ease)
  }
 }
 if(!mode(to)){
  const btn=get('[aria-current="page"]');
  if(btn&&from!=="home"){
   const old=get('[data-a="tab:'+from+'"]');
   const bg=btn.querySelector(".thumb49");
   if(old&&bg)run(bg,[{transform:"translateX("+(old.offsetLeft-btn.offsetLeft)+"px)"},{transform:"none"}],240,0,ease);
   else run(bg,[{opacity:.2,transform:"scale(.88)"},{opacity:1,transform:"none"}],226);
   run(btn.querySelector("svg"),[{transform:"scale(.82)"},{transform:"none"}],195,70)
  }
 }
}

function session47bar(o,plan,eps){
 const late=navScreen64(),short=({classe:"Classe",cour:"Cour",couloir:"Couloir",autre:"Sortie"})[o.place];
 const group=o.cohort==="tous"?"Tous":cohortTitle(o);
 const scene=late?b(ic("codes")+'<span>'+esc(group)+'</span>'+ic("chevronDown"),"navOptions64",'class="pick47" aria-label="Groupe à afficher"'):observerContext551(s);
 const planName=o.planName624||o.plans624?.name||"Plan de classe",title=planName==="Plan de classe"?"Plan":planName;
 const last=o.place==="classe"?b((plan?(o.boardBelow?"↓ ":"↑ "):ic("grid"))+'<span>'+esc(plan?title:"Grille")+'</span>'+ic("chevronDown"),'views47','class="pick47" aria-label="'+esc((plan?planName+(o.boardBelow?", tableau en bas":", tableau en haut"):"Grille")+", changer de disposition")+'"'):b(ic("sports")+" EPS","terrain45",'class="pick47 terrain46"');
 return '<div class="barContext47">'+scene+b('<span>'+esc(short)+(late?"":'<span class="lieu712d"><span aria-hidden="true"> · </span>'+esc(group)+'</span>')+'</span>'+ic("chevronDown"),"scope47",'class="pick47" aria-label="'+esc(short+", "+group+", changer de lieu ou de groupe")+'"')+last+'</div>'
}
function context47(){
 const o=navState64(),late=navScreen64();
 const choices=[["tous","Tous"],["CE1","CE1"],["CE2","CE2"],...groupList(s).map(g=>[g.id,g.name])].filter(([k])=>!["CE1","CE2"].includes(k)||s.codes.some(c=>c.level===k));
 return '<div class="menu47"><h3>Lieu</h3>'+placeBar63(o,true)+'<p class="muted">'+(late?"Glisse sur le plan pour changer de lieu, hors plan agrandi.":s.locked?"Déverrouille le plan pour balayer.":canCapture()?"Glisse sur les catégories pour changer de type. Pour changer de lieu, utilise les boutons ci-dessus.":"Direct fermé. Passe en Différé pour changer de lieu en glissant sur le plan.")+'</p><h3>Élèves</h3><div class="chips47">'+choices.map(([k,label])=>b(esc(label),"cohort:"+k,'aria-pressed="'+(k===o.cohort)+'"')).join("")+'</div>'+
 (!late?b(navMark("check","Sélection ponctuelle"),"pick48")+b(navMark("check","Présences et places"),"attendance"):"")+
 (current(s)?'<p class="muted">Changer de lieu ou de groupe ouvre une nouvelle plage dans la même séance.</p>':"")+'</div>'
}
function views47(){
 const late=navScreen64(),id=late&&nav64?.plan624||planSet624(s).id;
 return '<div class="menu47"><div class="chips47">'+b(navMark("board","Plan"),"chooseView:plan")+b(navMark("grid","Grille"),"chooseView:grille")+'</div><h3>Plans du carnet</h3><span class="muted">'+esc((navState64().planName624||planSet624(s).name)+(navState64().boardBelow?" · Tableau en bas":" · Tableau en haut"))+'</span><div class="qList638">'+sorted45().map(q=>b(thumbnail638(q)+'<span>'+esc((s.star45===q.id?"★ ":"")+q.name)+'</span>',"change47:"+q.id,'aria-pressed="'+(q.id===id)+'"')).join("")+'</div>'+(!late&&s.place==="classe"?b(navMark("board","Placement libre"),"free750",current(s)?'disabled title="Mets la séance en pause"':"")+(current(s)?'<span class="muted">Mets la séance en pause pour déplacer les tables.</span>':""):"")+b(navMark("layers","Catalogue des plans"),"catalog731")+b(navMark("board","Gérer mes plans"),"plans624")+b(navMark("session","Options d’affichage"),late?"lateOptions623":"settings")+'</div>'
}
function more47(){
 const late=navScreen64();
 return '<div class="menu47 options740">'+quickBar760(true)+b(navMark("session",late?"Options du différé":"Options d’observation"),late?"lateOptions623":"settings")+
 (s.live?.windows.length&&!late?b(navMark("file","Gérer la séance"),"session")+b(navMark("journal","Actions de saisie"),"traceActions60",'aria-haspopup="dialog"'):"")+
 b(navMark("layers","Organiser l’écran"),"layout730")+b(navMark("settings","Réglages"),"menu")+
 b(navMark("project760","Projection"),"project760")+
 '<h3>Suivi</h3>'+b(navMark("book","Mes notes"),"notes634")+b(navMark("win47","Réussites et critères"),"menu38")+b(navMark("pin47","Suivi à faire"),"suite45")+'</div>'
}

function placementCanvas48(o,grid,history,aisles){
 const rows=o.desks.length/7,name=planSet624(s).name||"Plan de classe";
 const rowTracks=Array.from({length:rows},(_,i)=>(aisles.h.includes(i)?"var(--walk48) ":"")+"minmax(0,1fr)").join(" ");
 const selected=chosen>=0&&o.desks[chosen]>=0,who=selected?(o.desks[chosen]===0?"Table vide":byId(o.desks[chosen])?.name):"";
 const hint=error|| (selected?(who+" · Touche la destination ou retouche la table."):(notice||"Touche deux places ou maintiens une table pour la glisser."));
 return '<div class="plane48"><div class="planeHead48"><div class="planeTitle48"><small>Placement</small><strong>'+esc(name)+'</strong></div>'+
 history+b("Terminer","done",'class="primary planeDone48"')+'</div>'+
 '<section class="board planeRoom48'+(o.boardBelow?" reversed48":"")+(rows>7?" dense48":"")+'" style="--tracks48:'+rowTracks+';--count48:'+rows+'" aria-label="Placement · '+esc(name)+'">'+
 '<div class="planeDesk48">'+(o.boardBelow?"↓":"↑")+' Tableau</div>'+grid+'</section>'+
 '<div class="planeHint48'+(error?" err":"")+'" role="'+(error?"alert":"status")+'">'+esc(hint)+'</div>'+
 '<div class="planeTools48" role="group" aria-label="Aménager la salle">'+
 b(navMark("grid","Rangées"),"batchRows611",'aria-label="Ajouter ou retirer des rangées" aria-haspopup="dialog"')+
 b(navMark("session","Allées"),"gaps637",'aria-label="Allées et espaces" aria-haspopup="dialog"')+
 b(navMark("layers","Plans"),"plans624",'aria-label="Plans du carnet" aria-haspopup="dialog"')+'</div></div>';
}

// Les positions restent dans le repère du tableau, quel que soit le sens de lecture.
function ratio750(f,[x,y],flip){
 const a=x/6000,b=y/((f.rows-1)*1000);
 return flip?[1-a,1-b]:[a,b];
}
function xy750(f,point,flip){
 const [x,y]=ratio750(f,point,flip);
 return '--x750:'+x+';--y750:'+y+';';
}
function room750(o,seat){
 const f=o.free750,H=(f.rows-1)*1000,D=f.size;
 const defaults='--h750:'+Math.max(246,f.rows*50)+'px;--w750:'+94*D/(6000+D)+'%;--d750:'+94*D/(H+D)+'%';
 return '<div class="plan free750" role="group" aria-label="Placement libre" data-size750="'+D+'" data-rows750="'+f.rows+'" style="'+defaults+'">'+
 f.xy.map((p,i)=>!p?'':seat(o.desks[i],i).replace('class="cell ', 'style="'+xy750(f,p,o.boardBelow)+'" class="cell ')).join("")+'</div>';
}
function tiny750(p){
 const f=p.free750,w=6000+f.size,h=(f.rows-1)*1000+f.size,d=f.size-110;
 return '<svg aria-hidden="true" focusable="false" viewBox="0 0 '+w+' '+h+'">'+f.xy.map((pt,i)=>{
  if(!pt)return "";
  const [a,b]=ratio750(f,pt,p.boardBelow);
  return '<rect x="'+(55+a*6000)+'" y="'+(55+b*(h-f.size))+'" width="'+d+'" height="'+d+'" rx="145" stroke-width="85" '+(!p.desks[i]?'fill="none" stroke="currentColor" opacity=".55"':'fill="currentColor"')+'/>';
 }).join("")+'</svg>';
}
function dimensions750(W,H,D,Y,gap){
 // Le même seuil de collision est utilisé dans l’éditeur et sur tous les écrans.
 const w=Math.max(1,Math.floor((W*D-gap*6000)/(6000+D)));
 const h=Math.max(1,Math.floor((H*D-gap*Y)/(Y+D)));
 return [Math.min(w,Math.round(h*1.52),166),Math.min(h,Math.round(w*1.2),120)];
}
function fitRoom750(plan,view,board,width,budget){
 const D=+plan.dataset.size750,Y=(+plan.dataset.rows750-1)*1000;
 const H=Math.max(budget-2,Math.ceil(Y*35/D+33));
 const [w,fit761]=dimensions750(width-2,H,D,Y,2);
 const available=Math.floor((H*D-2*Y)/(Y+D));
 const portrait=app.hasAttribute("data-full640")&&innerWidth<=560&&innerWidth<innerHeight;
 const h=Math.min(available,Math.max(34,fit761,portrait?Math.round(w*1.25):0));
 for(const [k,v] of Object.entries({fw:w,fh:h,room:H}))view.style.setProperty("--"+k+"750",v+"px");
 board.style.setProperty("--seat615",h+"px");
 board.classList.toggle("single-line615",h<45&&w>=54);
 board.classList.toggle("compact630",w<58||h<44);
 board.classList.toggle("wide48",w>=80&&h>=52);
}
function seed750(s){
 const rows=Math.max(5,s.desks.length/7),g=gaps637(s);
 // Conserver les allées comme espace supplémentaire au départ. Le glisser reste libre.
 const pos=(k,n,aisles)=>{
  const total=n-1,extra=Math.min(500,Math.floor(total*98/Math.max(1,aisles.length)));
  return Math.round(k*(1000-extra*aisles.length/total)+extra*aisles.filter(i=>i<=k).length)
 };
 return {rows,size:900,xy:s.desks.map((v,i)=>v<0?null:[pos(i%7,7,g.v),pos(Math.floor(i/7),rows,g.h)])};
}
function openFree750(){
 if(navScreen64()||s.place!=="classe"||current(s)||demoReport631||document.querySelector("dialog[open]")){
  msg("","En Direct, choisis Classe et mets la séance en pause.");draw();return
 }
 const run=s.run,rev=s.rev,book=catalog.active,isTrial=trial,flip=!!s.boardBelow;
 const base=planSet624(s),canCopy=base.others.length<7;
 let draft=copy({desks:s.desks,free750:s.free750||seed750(s)});
 const initial=JSON.stringify(draft),undo=[],redo=[];
 let picked=-1,touch=null,opener=document.activeElement;
 const names=plansAvailable624(s).map(q=>planKey624(q.name));
 let suggested="Placement libre",suffix=2;
 while(names.includes(planKey624(suggested)))suggested="Placement libre "+suffix++;
 const dlg=document.createElement("dialog");dlg.id="free750";
 dlg.setAttribute("aria-labelledby","title750");
 dlg.innerHTML='<header><div><h2 id="title750">Placement libre</h2><span>'+esc(base.name)+'</span></div>'+
 '<div class="ops750"><button type="button" data-island760 aria-pressed="false" aria-label="Îlot · sélection multiple" title="Sélectionner et déplacer plusieurs tables">Îlot<b data-count760 aria-hidden="true" hidden></b></button><button data-undo750 aria-label="Annuler le déplacement" title="Annuler">'+ic("undo")+'</button><button data-redo750 aria-label="Rétablir" title="Rétablir">'+ic("redo")+'</button></div></header>'+
 '<div class="workspace750"><section class="canvas750"><div class="wall750" style="order:'+(flip?2:0)+'">Tableau</div>'+
 '<div class="floor750" role="group" aria-label="Tables à déplacer"></div></section>'+
 '<aside><p class="how750">Glisse une table ou touche-la puis sa destination. Touche deux tables pour les échanger. Îlot les regroupe.</p>'+
 '<div class="density750"><strong>Taille des tables</strong><div role="group" aria-label="Taille des tables">'+
 [[620,"Petite"],[760,"Moyenne"],[900,"Grande"]].map(([n,l])=>'<button data-size750="'+n+'">'+l+'</button>').join("")+'</div></div>'+
 '<div class="more750"><button data-add750>＋ Table vide</button><button data-del750 hidden>Retirer la table</button>'+
 (s.free750?'<button data-rows750>Revenir aux rangées</button>':'')+'</div>'+
 '<label class="keep750"><input type="checkbox" id="copy750" '+(canCopy?(s.free750?'':'checked'):'disabled')+'>Créer une copie</label>'+
 '<input type="text" id="name750" aria-label="Nom de la copie" maxlength="36" autocomplete="off" value="'+esc(suggested)+'">'+
 '<span class="warning750"></span></aside></div>'+
 '<footer><p role="status" aria-live="polite"></p><div><button data-cancel750>Annuler</button><button class="primary" data-save750>Enregistrer</button></div></footer>';
 document.body.appendChild(dlg);
 const find=q=>dlg.querySelector(q),floor=find(".floor750"),keep=find("#copy750"),name=find("#name750"),status=find("[role=status]");
 // Sélection éphémère, indépendante de la sauvegarde et de l’historique.
 const islandButton=find("[data-island760]"),islandCount=find("[data-count760]");
 const help=find(".how750"),singleHelp=help.textContent;
 const guide=document.createElement("span"),issue=document.createElement("span");
 guide.textContent=singleHelp;issue.className="issue760";issue.setAttribute("aria-live","polite");help.replaceChildren(guide,issue);
 let island=null;
 function toggleIsland(){
  if(touch)return;
  island=island?null:new Set();picked=-1;
  guide.textContent=island?"Touche les tables de l’îlot, puis glisse l’une d’elles. Retouche une table pour la retirer. Appuie sur Îlot pour terminer.":singleHelp;
  warn();render();
 }
 islandButton.onclick=toggleIsland;
 const currentDesk=i=>floor.querySelector('[data-desk750="'+i+'"]');
 const warn=(t="",hint=false,placement=false)=>{
  // Une collision n’ajoute pas de ligne sous le plan et ne déplace pas sa surface.
  const inside=!!island&&placement&&!!t;
  issue.textContent=inside?t:"";guide.style.visibility=inside?"hidden":"";
  status.classList.toggle("hint750",hint);status.textContent=inside?"":t;
 };
 const refreshName=()=>{
  name.hidden=!keep.checked;
  find(".warning750").textContent=keep.checked?"":(canCopy?"":"Huit plans déjà créés. ")+"Tu modifies le plan actuel.";
 };
 keep.onchange=refreshName;refreshName();
 function render(focus=false){
  const f=draft.free750;
  if(island){
   for(const i of island)if(!f.xy[i])island.delete(i);
   if(!island.has(picked))picked=Array.from(island).at(-1)??-1;
  }
  islandButton.setAttribute("aria-pressed",!!island);
  islandCount.hidden=!island;
  islandCount.textContent=String(island?.size||0);
  islandButton.setAttribute("aria-label",island?"Îlot · "+island.size+(island.size===1?" table sélectionnée":" tables sélectionnées"):"Îlot · sélection multiple");
  floor.innerHTML=f.xy.map((p,i)=>{
   if(!p)return "";
   const code=draft.desks[i]?byId(draft.desks[i]).name:"Vide";
   return '<button data-desk750="'+i+'" style="'+xy750(f,p,flip)+'" aria-label="'+esc(code)+(island?' · sélectionner':' · déplacer')+'" aria-pressed="'+(island?island.has(i):i===picked)+'"'+(!draft.desks[i]?' class="empty750"':'')+'>'+esc(code)+'</button>';
  }).join("");
  for(const el of dlg.querySelectorAll("[data-size750]"))el.setAttribute("aria-pressed",+el.dataset.size750===f.size);
  find("[data-undo750]").disabled=!undo.length;find("[data-redo750]").disabled=!redo.length;
  find("[data-del750]").hidden=!!island||draft.desks[picked]!==0;
  measure();if(focus)currentDesk(picked)?.focus({preventScroll:true});
 }
 function measure(){
  const f=draft.free750;
  const [w,h]=dimensions750(floor.clientWidth,floor.clientHeight,f.size,(f.rows-1)*1000,3);
  floor.style.setProperty("--fw750",w+"px");floor.style.setProperty("--fh750",h+"px");
  floor.style.fontSize=Math.max(8,Math.min(17,Math.floor(w*.34),Math.floor(h*.55)))+"px";
 }
 function change(fn,selected=-1,focus=false){
  if(touch)return;
  const n=copy(draft);
  try{
   fn(n);
   if(!validFree750(n))throw Error("Tables trop proches. Écarte-les ou réduis leur taille.");
   if(JSON.stringify(n)!==JSON.stringify(draft)){undo.push(draft);if(undo.length>75)undo.shift();redo.length=0;draft=n}
   warn();picked=selected;render(focus);
  }catch(err){warn(err.message,false,true);render(focus)}
 }
 function back(from,to){
  if(touch||!from.length)return;
  to.push(draft);draft=from.pop();picked=-1;warn();render();
 }
 function tap(i,focus=false){
  if(island){
   if(island.has(i))island.delete(i);else island.add(i);
   picked=i;warn();render();
   if(focus)currentDesk(i)?.focus({preventScroll:true});
   return;
  }
  if(picked<0||picked===i){picked=picked===i?-1:i;render(focus);warn(picked<0?"":"Touche un espace libre ou une autre table.",true);return}
  const j=picked;
  change(n=>{const a=n.free750.xy;[a[i],a[j]]=[a[j],a[i]]});
 }
 function clamp(x,y){
  return [Math.round(Math.max(0,Math.min(6000,x))),Math.round(Math.max(0,Math.min((draft.free750.rows-1)*1000,y)))];
 }
 function at(e,gesture){
  const f=draft.free750,r=floor.getBoundingClientRect(),el=currentDesk(gesture.i);
  const x=(e.clientX-r.left-gesture.dx)/Math.max(1,r.width-el.offsetWidth);
  const y=(e.clientY-r.top-gesture.dy)/Math.max(1,r.height-el.offsetHeight);
  return clamp(6000*(flip?1-x:x),(f.rows-1)*1000*(flip?1-y:y));
 }
 // Un seul vecteur borné par les extrêmes du groupe : aucune table ne se déforme au bord.
 function shift760(i,pt){
  const f=draft.free750,ids=island?[...island]:[i],origin=f.xy[i];
  const xs=ids.map(j=>f.xy[j][0]),ys=ids.map(j=>f.xy[j][1]);
  const dx=Math.max(-Math.min(...xs),Math.min(6000-Math.max(...xs),pt[0]-origin[0]));
  const dy=Math.max(-Math.min(...ys),Math.min((f.rows-1)*1000-Math.max(...ys),pt[1]-origin[1]));
  return new Map(ids.map((j,m)=>[j,[xs[m]+dx,ys[m]+dy]]));
 }
 function move(i,pt,focus=false){
  if(island&&!island.has(i)){warn("Sélectionne la table avant de la déplacer.",true,true);return}
  const moved=shift760(i,pt);
  // change valide la disposition entière et n’ajoute qu’une entrée à Annuler.
  change(n=>{for(const [j,p] of moved)n.free750.xy[j]=p},focus||island?i:-1,focus);
 }
 floor.onpointerdown=e=>{
  if(touch||!e.isPrimary||e.button!==0)return;
  const el=e.target.closest("[data-desk750]"),i=el?+el.dataset.desk750:picked;
  if(i<0)return;
  const rect=currentDesk(i).getBoundingClientRect();
  touch={id:e.pointerId,x:e.clientX,y:e.clientY,i,el,dx:el?e.clientX-rect.left:rect.width/2,dy:el?e.clientY-rect.top:rect.height/2};
  floor.setPointerCapture(e.pointerId);e.preventDefault();
 };
 const far=e=>Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>5;
 floor.onpointermove=e=>{
  if(touch?.id!==e.pointerId||!touch.el||!touch.moved&&!far(e))return;
  touch.moved=true;
  if(island&&!island.has(touch.i))return;
  const f=draft.free750,moved=shift760(touch.i,at(e,touch));
  const other=f.xy.filter((p,i)=>p&&!moved.has(i));
  const invalid=[...moved.values()].some(pt=>other.some(p=>Math.abs(pt[0]-p[0])<f.size&&Math.abs(pt[1]-p[1])<f.size));
  for(const [j,p] of moved){
   const el=currentDesk(j);
   el.style.cssText=xy750(f,p,flip);
   el.classList.add("moving750");
   el.classList.toggle("invalid750",invalid);
  }
 };
 floor.onpointerup=e=>{
  if(touch?.id!==e.pointerId)return;
  const g=touch,drag=g.moved||far(e);touch=null;
  if(g.el&&!drag)tap(g.i);
  else if(g.el||!drag)move(g.i,at(e,g));
 };
 function interrupt(){if(touch){touch=null;render();warn("Geste interrompu. Aucun déplacement.",false,true)}}
 floor.onpointercancel=floor.onlostpointercapture=e=>{if(touch?.id===e.pointerId)interrupt()};
 floor.onclick=e=>{const t=e.target.closest("[data-desk750]");if(t&&e.detail===0&&!e.pointerType&&!e.sourceCapabilities?.firesTouchEvents)tap(+t.dataset.desk750,true)};
 floor.onkeydown=e=>{
  const t=e.target.closest("[data-desk750]"),d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];if(!t||!d)return;
  e.preventDefault();const i=+t.dataset.desk750,[x,y]=draft.free750.xy[i],k=(flip?-1:1)*(e.shiftKey?250:50);
  move(i,clamp(x+d[0]*k,y+d[1]*k),true);
 };
 for(const el of dlg.querySelectorAll("[data-size750]"))el.onclick=()=>change(n=>n.free750.size=+el.dataset.size750);
 find("[data-undo750]").onclick=()=>back(undo,redo);find("[data-redo750]").onclick=()=>back(redo,undo);
 find("[data-add750]").onclick=()=>change(n=>addFreeDesk750(n));
 find("[data-del750]").onclick=()=>{if(draft.desks[picked]===0)change(n=>{n.desks[picked]=-1;n.free750.xy[picked]=null})};
 const resize=new ResizeObserver(()=>{interrupt();measure()});
 function close(){
  resize.disconnect();dlg.close();dlg.remove();if(opener?.isConnected)opener.focus({preventScroll:true});
 }
 function dismiss(){
  if(touch)return;
  if((JSON.stringify(draft)!==initial||name.value!==suggested)&&!window.confirm("Quitter sans enregistrer les changements du plan ?"))return;
  close();
 }
 const outside=e=>{const r=dlg.getBoundingClientRect();return e.target===dlg&&(e.clientX<r.left||e.clientY<r.top||e.clientX>=r.right||e.clientY>=r.bottom)};
 let origin;
 dlg.addEventListener("pointerdown",e=>{origin=outside(e)&&e.button===0?[e.clientX,e.clientY]:null},true);
 dlg.addEventListener("pointermove",e=>{if(origin&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>9)origin=null},true);
 dlg.addEventListener("pointercancel",()=>origin=null);
 dlg.addEventListener("click",e=>{if(origin&&outside(e))dismiss();origin=null});
 dlg.oncancel=e=>{e.preventDefault();if(touch)interrupt();else if(island)toggleIsland();else dismiss()};
 find("[data-cancel750]").onclick=close;
 function save(rows){
  if(touch)return;
  if(rows&&!window.confirm("Revenir aux rangées d’origine avec les tables actuelles ?"))return;
  try{
   if(run!==s.run||rev!==s.rev||trial!==isTrial||book!==catalog.active||current(s)||navScreen64()||writeError)throw Error("Le carnet a changé ou une écriture est en attente. Rouvre le plan.");
   mutate(n=>{
    if(keep.checked)duplicatePlan624(n,name.value);
    n.desks=draft.desks.slice();
    if(rows)delete n.free750;else n.free750=copy(draft.free750);
    n.mode="plan";
   },false,true);
  }catch(err){warn(err.message);return}
  close();resetPlanEdit624();modal=null;attendance=edit=false;fullPlanInFocus=allPlanOverride=true;
  msg(rows?"Rangées rétablies.":"Placement enregistré.");window.scrollTo(0,0);draw();refit723();
 }
 if(find("[data-rows750]"))find("[data-rows750]").onclick=()=>save(true);
 find("[data-save750]").onclick=()=>save(false);
 dlg.showModal();render();resize.observe(floor);
}

// Résumé du dernier relevé encore actif, dans le périmètre exact de l’annulation.
function dernier712d(e){
 if(writeError)return "Enregistrement à vérifier";
 if(pendingTrace711())return "Enregistrement…";
 if(!e)return "";
 const who=e.p===null?"Collectif":byId(e.p)?.name;
 return who?"Dernier relevé · "+who+" · "+obsName(s.scene):"";
}
function observer(){
 const eps=!navScreen64()&&!edit&&!attendance&&circuit46;
 const n64=navScreen64(),base45=navState64(),out45=!edit&&!attendance&&base45.place!=="classe"&&outdoor45.get(key45())&&plansAvailable624(s).find(q=>q.id===outdoor45.get(key45())),o=out45?{...base45,...out45,free750:out45.free750,planName624:out45.name}:base45;
 const suc=active38(),{counts:n,total,last:visibleLast,observed}=suc?counts38(true):observerTally711();
 const last=pendingTrace711()?(suc?counts38().last:editTrail(s).undo[0]):visibleLast;
 const w=current(s),group=selectedCodes(o),present=group.filter(i=>!o.absent.includes(i)).length;
 const status=suc?(pendingTrace711()?"Enregistrement…":"✓ "+esc(winCriteria||"Libre")+" · "+total+" auj."):!canCapture()?"Direct fermé · 8 h–17 h":w?(w.partial?"Observation partielle":"En observation")+" · "+timeTxt(w.start):s.live?.windows.length?"En pause":needsDay711()?"Vérifie les présences":"Touche un code pour compter";
 const full=o.place==="classe"&&(n64?!!nav64?.full:fullPlanInFocus),focus=o.cohort!=="tous"&&!edit&&!attendance, isFocusGrid=focus&&!full, order=(n64?nav64?.order:prefs().order)||(o.place==="classe"?"places":"codes");
 const plan=!!out45||edit||(o.place==="classe"&&(attendance?o.mode==="plan":full||(!focus&&order==="places"&&o.mode==="plan")));
 const freePlan750=plan&&!edit&&!eps&&o.free750;
 function seat(v,i){
  let aisle="";
  if(!eps&&plan&&gapList637.v.includes(o.boardBelow?6-i%7:i%7)){
   // Indices d’affichage, après inversion et retrait des rangées inutilisées.
   const rows=visibleDesks.length/7,row=o.boardBelow?rows-1-Math.floor(i/7):Math.floor(i/7);
   const from=!edit&&row>0&&!gapList637.h.includes(row);
   const to=!edit&&row+1<rows&&!gapList637.h.includes(row+1);
   aisle='<span class="aisle'+(from?' from715':'')+(to?' to715':'')+'" aria-hidden="true"></span>'
  }
  if(v<0)return aisle+(edit?b("＋","desk:"+i,'class="cell empty" data-desk69="'+i+'" aria-label="Ajouter une table"'):'<span class="gap"></span>');
  if(v===0)return aisle+(edit?b("Vide","desk:"+i,'class="cell empty '+(chosen===i?'selected':'')+'" data-desk69="'+i+'"'):'<span class="cell empty vacant" role="img" aria-label="Table vide"><span class="vacant-mark" aria-hidden="true"></span></span>');
  const absent=o.absent.includes(v),outside=!group.includes(v),c=byId(v),num=n.get(v)||0,verb=edit?"desk:"+i:attendance?"absence:"+v:n64?"pupilRecall64:"+v:"tap:"+v;
  const pref=prefs(),active=!attendance&&!edit&&!absent&&!outside;
  const look=edit&&pref.level!=="masque"?(c.level==="CE1"?"tone-ce1":c.level==="CE2"?"tone-ce2":""):!attendance&&!edit?seatLook(c,pref):"";
  const tags=!attendance&&!edit?seatTags(c,pref):"";
  const mark=edit||n64?"":absent?"Abs.":attendance?"✓":outside?"Hors":metric632(num);
  const state=attendance||edit||absent||outside;
  const spoken=edit?"modifier la place":n64?(outside?"hors groupe":(absent?"absent actuellement, ":"")+"noter en différé"):absent?"absent":attendance?"présent":outside?"hors groupe":pendingTrace711()&&lastTouch===v?"enregistrement en attente":!observed?"aucun relevé, groupe non observé":spoken632(num);
  return aisle+b('<span class="seat-identity59"><span class="seat-code'+(c.name.length===4?' code-four':'')+'">'+esc(c.name)+'</span><span class="seat-tags">'+tags+'</span></span><span class="seat-metric'+(state?' seat-state':'')+'" aria-hidden="true">'+mark+'</span>',
   verb,'class="cell seat-card '+(look?look+' ':"")+((!edit&&(absent||outside))?'abs ':'')+(!n64&&active&&num?'hot ':'')+(!n64&&active&&lastTouch===v?'last ':'')+(edit&&chosen===i?'selected':'')+'" '+(edit?'data-desk69="'+i+'" ':"")+(!attendance&&!edit?'data-p="'+v+'"'+((outside||(!n64&&absent))?' disabled':''):'')+
   ' aria-label="'+esc(seatLabel632(c,pref,spoken))+'"');
 }
 // The far end is canonical, independent of how the room is rotated on screen.
 // A seat with an assigned pupil is not empty, even when absent or filtered.
 let visibleEnd=o.desks.length;
 if(plan&&!freePlan750&&!edit&&!attendance){
  while(visibleEnd>7&&o.desks.slice(visibleEnd-7,visibleEnd).every(v=>v<=0))visibleEnd-=7;
 }
 const visibleDesks=visibleEnd===o.desks.length?o.desks:o.desks.slice(0,visibleEnd);
 const entries=plan?[{ids:o.boardBelow?visibleDesks.slice().reverse():visibleDesks}]:attendance?[{ids:orderCodes715(s).map(c=>c.id)}]:arrange(o,focus?group:s.codes.map(c=>c.id),order,prefs().subject||"");
 const gridClass=plan?("plan"+(o.boardBelow?" board-rotated60":"")+(edit?" manage-plan69"+(jiggle692?" arrange-enter692":""):"")):isFocusGrid?"grille focus-grid":"grille";
 const gapList637=freePlan750?{v:[],h:[]}:plan?gaps637(o,true,visibleDesks.length/7):null;
 const gridStyle61=plan?' style="grid-template-columns:'+(edit?'var(--rowPlane48,44px) ':'')+cols637(gapList637,edit?"var(--walk48)":"var(--walk713,2px)")+'"':"";
 const gridLabel=plan?"Plan de classe":isFocusGrid?"Grille ciblée : "+cohortTitle(o):"Grille des élèves";
 const rowButtons692=i=>i%7===0?b('<span>'+(i/7+1)+'</span>'+ic('next47'),"rowMenu692:"+(o.boardBelow?o.desks.length/7-1-i/7:i/7),'class="row-menu692" aria-label="Options de la rangée '+(i/7+1)+'" aria-haspopup="dialog"'):"";
 const content=eps?board46(eps,seat):freePlan750?room750(o,seat):entries.map(e=>(e.label?'<h3 class="seat-section">'+esc(e.label)+'</h3>':"")+'<div class="'+gridClass+'" role="group" aria-label="'+esc(gridLabel)+'"'+gridStyle61+'>'+e.ids.map((v,i)=>((plan&&i%7===0&&gapList637.h.includes(i/7))?'<span class="row-aisle69" aria-hidden="true"></span>':"")+(edit?rowButtons692(i):"")+seat(v,plan&&o.boardBelow?visibleDesks.length-1-i:i)).join("")+'</div>').join("");
 const levels=[["tous","Tous"],["CE1","CE1"],["CE2","CE2"]];
 const quick=(k,label)=>b(label,"cohort:"+k,'class="quick-scope '+(k==="tous"?"":"level-"+k.toLowerCase())+'" aria-pressed="'+(o.cohort===k)+'" '+(k==="tous"?'title="Appui long : vues du plan" ':'')+(edit||attendance?'disabled':''));
 const groupLabel=cohortTitle(o);

 const boardLabel='<div class="tableau '+(o.boardBelow&&plan?'tableau-below ':'')+(focus?'scope-badge':'')+'" title="'+esc(groupLabel)+'">'+(focus?(isFocusGrid?'Ciblé':(o.boardBelow?'↓':'↑')+' Plan')+' · '+esc(groupLabel)+(isFocusGrid?" · "+labelsOrder[order]:""):plan?(o.boardBelow?'↓':'↑')+' Tableau · vue enseignant':'Grille · '+labelsOrder[order])+'</div>';
 const editable=edit||attendance;
 const orderText=labelsOrder[order], groupText=isFocusGrid?'Ciblé · '+groupLabel:"";
 const arrow638='<i class="chev638" aria-hidden="true"></i>';
 const directName638=o.planName624||planSet624(s).name;
 const viewSwitch=!editable&&o.place==="classe"?'<div class="board-view692" role="group" aria-label="Vue des élèves">'+
  (plan?b("Plan"+arrow638,out45?"terrain45":"quickPlans638",'aria-label="Plan · changer de plan" aria-haspopup="dialog" aria-pressed="true"'):b("Plan","chooseView:plan",'aria-label="Plan de classe" aria-pressed="false"'))+
  b("Grille","chooseView:grille",'aria-label="Grille des élèves'+(!plan?' · '+esc(groupText?groupText+' · '+orderText:orderText):"")+'" aria-pressed="'+(!plan)+'"')+'</div>':
  '';
 const historyTools693='<div class="history-tools693" role="group" aria-label="Historique du plan">'+
  b(ic("undo"),"planUndo693",'aria-label="Annuler la dernière modification du plan" '+(!undoPlan693.length?"disabled":""))+
  b(ic("redo"),"planRedo693",'aria-label="Rétablir la modification du plan" '+(!redoPlan693.length?"disabled":""))+'</div>';
 if(edit)return placementCanvas48(o,content,historyTools693,gapList637);
 const editTop692=editable?'<div class="plan-edit-top692"><strong>'+(edit?(s.plans624?'Réorganiser · '+esc(planSet624(s).name):"Réorganiser"):"Présences")+'</strong><div class="row">'+(edit?historyTools693:b("Réorganiser","organize692",'class="chip"'))+b("Terminer","done",'class="primary"')+'</div>'+(edit?'<div class="plan-edit-row-add693">'+b("Rangées…","batchRows611",'class="chip"')+b("Allées…","gaps637",'class="chip"')+b("Plans…","plans624",'class="chip" aria-haspopup="dialog"')+'</div>':"" )+'</div>':"";
 const boardTop=editable?editTop692+(plan&&o.boardBelow?"":boardLabel):session47bar(o,plan,eps);
 const startLabel=w?"Pause":s.live?.windows.length?"Reprendre":"Démarrer";
 const scopes625=levels.map(([k,label])=>quick(k,label)).join("");
 const toolbar625=observerToolbar625(n64?b(navMark("codes","Groupe"),"navOptions64",'aria-label="Groupe à afficher" aria-haspopup="dialog"'):observerContext551(s),scopes625,
  n64?b(navMark("session","Options"),"lateOptions623",'aria-label="Options du différé" aria-haspopup="dialog"'):b(navMark("session","Options"),"settings",'aria-label="Options d’observation" aria-haspopup="dialog"'));
 const task628=n64?'<p class="mode-hint64">'+b(ic("win47")+" Réussite","late38",'class="mini635"')+' '+(notesOf634().some(x=>x.late635)?b("À compléter","pending47",'class="mini635"'):"")+' '+b(ic("book")+" Mes notes","notes634",'class="mini635"')+'</p>':
  (canCapture()||editable?scenes():'<div class="observer-closed618">En Différé, glisse pour changer de lieu.</div>');
 const stale461=s.live&&s.live.day<day()&&!editable&&!n64&&canCapture()&&!suc;
 const pausedUX=!suc&&!n64&&!editable&&canCapture()&&!w&&s.live?.windows.length&&!stale461;
 const status628=stale461?'<div class="context-status"><span>À archiver · '+prettyDay(s.live.day)+'</span>'+(trial?'<span>Essai</span>':'')+'</div>':s.live&&s.live.day<day()&&!editable?'<div class="context-status">'+b("Archiver la séance du "+prettyDay(s.live.day),"confirmFinish",'class="stale45"')+'</div>':n64?'<div class="context-status618 differ712d"><span>'+esc(groupLabel)+'</span><span class="geste712d">Différé · touche un code</span>'+(trial?'<span class="trace-current">Essai</span>':"")+'</div>':
  '<div class="context-status"><span class="signal '+(w?'watching':pausedUX?'pausedUX':'')+'" aria-live="polite">'+(pausedUX?'En pause · Plan bloqué':status)+(trial?' · <span class="trace-current">Essai</span>':'')+'</span>'+(suc||editable?'<span class="presence" data-observer-total>'+(suc?"Réussites":total632(present,total,observed))+'</span>':b('<span data-observer-total>'+total632(present,total,observed)+'</span><span aria-hidden="true">⌄</span><span class="sr-only"> · Modifier les présences</span>',"present770",'class="presence open-presence770" aria-haspopup="dialog" title="Modifier les présences"'))+'</div>';
 const directActions=editable||n64?"":suc?'<div class="actions trace-actions dock69">'+b(ic("undo"),"cancel38",'class="trace-tool" aria-label="Annuler la dernière réussite" '+(!last?'disabled':''))+b(ic("book")+" Critères","config38",'class="primary"')+b("Réussites","menu38")+'</div>': 
 '<div class="actions trace-actions dock69" data-direct770 role="group" aria-label="Commandes de séance">'+
 b(ic("undo"),"undo",'class="trace-tool" aria-label="Annuler le dernier relevé" title="Annuler (appui long : historique)" '+(!last?'disabled':''))+
 redoButton770()+
 (stale461?b("Archiver","confirmFinish",'class="primary"'):canCapture()?b(pauseLabel770(startLabel),"pause",'class="primary" aria-label="'+startLabel+'"'):b("Différé","observeMode63:navigation",'class="primary closed712" aria-label="Passer en différé"'))+
 (!w&&!stale461&&s.live?.windows.length?b('<span>Terminer</span><span class="finUX">Fin</span>',"confirmFinish",'aria-label="Terminer" class="group770 end711" aria-haspopup="dialog"'):s.scene!=="parole"&&canCapture()?b(ic("codes")+"<span>Collectif</span>","collect",'class="group770" aria-label="'+(s.scene==="aide"?"Aide collective":"Rappel collectif")+'"'):'<span class="group770" aria-hidden="true"></span>')+
 b(ic("dots770")+"<span>Actions</span>","traceActions60",'aria-label="Actions" title="Actions de saisie" aria-haspopup="dialog"')+'</div>';
 const key611=[o.run,o.place,o.cohort,out45?.id||"",plan?"plan":order,plan&&o.boardBelow?"bottom":"top",n64?"late":"direct",n64&&nav64.plan624||planSet624(s).id,visibleDesks.length].join("|")+(freePlan750?"|F"+JSON.stringify(freePlan750):"");
 const named624=o.place==="classe"&&s.plans624?(o.planName624||s.plans624.name):"";
 const direction622=out45?"Terrain":o.boardBelow?"Tableau en bas":"Tableau en haut";
 const band614=plan?'<strong class="board-direction622" aria-hidden="true">'+(o.boardBelow?"↓ ":"↑ ")+direction622+'</strong><span title="'+esc(named624||'Vue enseignant')+'">'+esc(named624?'· '+named624:'· vue enseignant')+(focus?' · '+esc(groupLabel):'')+'</span>':'<span>'+esc(isFocusGrid?"Grille ciblée · "+groupLabel+" · "+orderText:"Ordre : "+orderText)+'</span>';
 const big640=app.hasAttribute("data-full640");
 const expand640='<button type="button" class="expand640" aria-expanded="'+big640+'" aria-label="'+(big640?'Réduire le plan':'Agrandir le plan')+'">'+expandIcon636(big640)+'</button>';
 const block611=(editable&&plan&&o.boardBelow?boardLabel:"")+(editable?'<p class="muted small">'+(edit?(chosen>=0?'Table choisie. Touche sa destination ou retouche la table.':'Glisse une table, ou touche-la puis touche sa destination. Annuler et Rétablir sont en haut.'):'Touche un code pour changer la présence')+'</p>':legend());
 const board611='<section class="panel board"'+(editable?'':' data-place-swipe63 data-lieu66="'+esc(o.place)+'"')+(n64?' data-late-board64':'')+(!editable?' data-fit616':'')+'>'+boardTop+(eps?bar46(eps,expand640):'')+
  (editable?content+block611:(plan?b('<strong aria-hidden="true">'+(o.boardBelow?"↓ ":"↑ ")+direction622+'</strong><span>'+esc(directName638+(focus?" · "+groupLabel:""))+'</span>'+arrow638,out45?"terrain45":"quickPlans638",'class="board-band614 quick638" aria-label="'+esc(directName638+(focus?", "+groupLabel:"")+", "+direction622+", changer de plan")+'" aria-haspopup="dialog"'):o.place!=="classe"?b("Terrain · choisir un plan "+arrow638,"terrain45",'class="board-band614 quick638"'):'<div class="board-band614">'+band614+'</div>')+'<div class="board-slot614"><div class="board-scroll611" data-board-scroll611="'+esc(key611)+'" role="region" aria-label="'+esc(gridLabel+(plan?" · "+direction622+" · vue enseignant"+(named624?" · "+named624:""):""))+'" tabindex="0">'+content+'</div></div><div class="board-meta611">'+(eps?'':(focus?moreFocus48(o):block611)+(!focus&&!suc&&!n64&&canCapture()&&!ready642()?'<span class="dernier712d">'+esc(dernier712d(visibleLast))+'</span>':"")+expand640+(ready642()?'<div class="gestureSlot47"></div>':''))+'</div>')+'</section>';
 const actions611=editable?(edit?'<div class="actions">'+b("Allées et espaces","gaps637")+b("Plans du carnet","plans624")+'</div>':""):
  (n64?'<div class="actions after-actions64">'+b(navMark("clock","Noter le groupe"),"recallMenu",'class="primary" aria-label="Noter pour le groupe"')+b("Voir le différé","openDeferredBilan64")+'</div>':directActions)+(n64?"":agendaSuggestion63());
 // Pendant l’appel, le plan seul est interactif. Les commandes de relevé restent dans leur écran.
 return attendance?'<div class="appel712">'+editTop692+'<p class="aide712"><strong role="status">'+present+'/'+group.length+' · '+esc(groupLabel)+'</strong> Touche un code pour changer sa présence.</p><section class="panel board">'+(plan&&o.boardBelow?"":boardLabel)+content+(plan&&o.boardBelow?boardLabel:"")+'</section></div>': '<div class="observer-layout611"><div class="observer-tools611"><div class="observe-task-slot628">'+task628+'</div>'+status628+(ready642()?'<div class="gestureSlot47"></div>':'')+'</div><div class="observer-canvas611">'+board611+'</div><div class="observer-actions611">'+b(ic("pencil")+'<span>Note</span>',"noteQuick634",'class="note643" aria-label="Ajouter une note"')+actions611+'</div></div>';
}
const prettyDay=d=>d.split("-").reverse().join("/");

function replayData(windows,entries,now){
 const bands=windows.map(w=>({...w,stop:Math.max(w.start,w.end??now)})).sort((a,b)=>a.start-b.start);
 const events=entries.filter(({e})=>e.kind==="observation"&&!e.cancel).sort((a,b)=>a.e.at-b.e.at);
 const start=Math.min(...bands.map(w=>w.start));
 const end=Math.max(start+1000,...bands.map(w=>w.stop),...events.map(({e})=>e.at));
 const cumulative=[{parole:0,aide:0,rappel:0}];
 for(const {w} of events){const prev=cumulative.at(-1);cumulative.push({...prev,[w.scene]:prev[w.scene]+1});}
 return {bands,events,start,end,cumulative};
}
function replayFrame(data,t){
 const {bands,events,start,end,cumulative}=data;t=Math.max(start,Math.min(end,t));
 let i=0,j=events.length;
 while(i<j){const m=(i+j)>>>1;if(events[m].e.at<=t)i=m+1;else j=m;}
 const live=bands.filter(w=>w.start<=t&&(t<w.stop||(w.end===null&&t===w.stop)));
 return {t,index:i,counts:cumulative[i],seen:new Set(bands.filter(w=>w.start<=t).map(w=>w.scene)),recent:events.slice(Math.max(0,i-3),i).reverse(),live};
}
let replay=null, replayTimer=null, replaySpeed=300;
const clockTextFmt632=new Intl.DateTimeFormat("fr-FR",{hour:"2-digit",minute:"2-digit",second:"2-digit"});
const clockText=t=>clockTextFmt632.format(new Date(t));
function pauseReplay(reset=false){
 if(replayTimer!==null){clearInterval(replayTimer);replayTimer=null;}
 if(reset)replay=null;
}
function replayStatus(frame,data){
 const {t,live}=frame;
 if(!live.length)return t===data.end?"Fin du replay":"Non observé dans cette sélection";
 if(live.length>1)return live.some(w=>w.partial)?"Plages superposées · au moins une est partielle":"Plusieurs plages observées à cette heure";
 const w=live[0];
 return (w.partial?"Partielle":w.end===null?"En cours à l’ouverture du replay":"Observé")+" · "+obsName(w.scene)+" · "+(w.activity?w.activity+" · ":w.moment?w.moment+" · ":w.discipline?w.discipline+" · ":"")+(w.groupName||"Tous")+" · "+w.place;
}
function replayEvents(frame){
 return frame.recent.length?frame.recent.map(({e,w,code})=>'<li><span><b>'+clockText(e.at)+'</b> · '+esc(obsName(w.scene))+'</span><span>'+esc(code)+'</span></li>').join(""):'<li><span>Aucun relevé jusqu’ici.</span></li>';
}
function updateReplay(){
 if(!replay)return;
 const data=replay.data,frame=replayFrame(data,replay.t);
 const get=id=>document.querySelector("#"+id),set=(id,txt)=>{const a=get(id);if(a&&a.textContent!==txt)a.textContent=txt;};
 set("replay-time",clockText(frame.t));set("replay-status",replayStatus(frame,data));
 for(const k of K)set("replay-count-"+k,frame.seen.has(k)?String(frame.counts[k]):"—");
 const list=get("replay-events");if(list&&replay.lastEvent!==frame.index){list.innerHTML=replayEvents(frame);replay.lastEvent=frame.index;}
 const slider=get("replay-slider");if(slider){
  slider.value=String(Math.round((frame.t-data.start)/(data.end-data.start)*10000));
  slider.setAttribute("aria-valuetext",clockText(frame.t));
 }
 const btn=get("replay-toggle");if(btn)btn.textContent=replayTimer!==null?"Pause":frame.t>=data.end?"Rejouer":"Lire";
}
function replayStep(delta){
 if(!replay)return;
 pauseReplay();
 const {events,start,end}=replay.data,t=replay.t;
 if(delta<0){let i=events.length-1;while(i>=0&&events[i].e.at>=t)i--;replay.t=i>=0?events[i].e.at:start;}
 else{const next=events.find(({e})=>e.at>t);replay.t=next?next.e.at:end;}
 updateReplay();
}
function toggleReplay(){
 if(!replay)return;
 if(replayTimer!==null){pauseReplay();updateReplay();return;}
 if(replay.t>=replay.data.end)replay.t=replay.data.start;
 let last=Date.now();
 replayTimer=setInterval(()=>{
  if(!replay||tab!=="bilan"||reportView!=="replay"||document.hidden){pauseReplay();updateReplay();return;}
  const at=Date.now();replay.t=Math.min(replay.data.end,replay.t+(at-last)*replaySpeed);last=at;
  if(replay.t>=replay.data.end)pauseReplay();
  updateReplay();
 },100);
 updateReplay();
}

const radarShort56={"Français":"Français","Mathématiques":"Maths","EPS":"EPS","Musique":"Mus.","Arts plastiques":"Arts","Questionner le monde":"QLM","EMC":"EMC","Langues":"Langues","Autre":"Autre"};

const radarPartState56=p=>p.open?"En cours":p.interrupted?"Fin inconnue":p.partial?"Partielle":p.usable?"Terminée":"Sans durée";
function radarEvidence56(row,code,scene,comparison=false){
 const list=row.parts.slice().sort((a,b)=>b.start-a.start).map(p=>'<li class="evidence-row"><div><strong>'+esc(p.activity||row.name)+'</strong><span>'+
  esc(prettyDay(day(p.start))+' · '+timeTxt(p.start)+'–'+(p.open?"en cours":timeTxt(p.stop))+(p.place?" · "+p.place:""))+
  '</span><small class="'+(p.usable?"":"evidence-extra")+'">'+radarPartState56(p)+(p.usable?"":comparison?" · à part":" · hors radar")+'</small></div><div><strong>'+p.count+'</strong><span>'+esc(minute(p.stop-p.start))+'</span></div></li>').join("");
 return '<p class="muted">'+esc(code)+' · '+esc(obsName(scene))+' · relevés directs</p>'+
  '<div class="radar-evidence-total"><strong>'+(row.closedMs?row.closedCount:"—")+'</strong><span>'+(row.closedMs?(comparison?'relevés en plage terminée · ':'relevés retenus dans le radar · ')+esc(minute(row.closedMs)):'aucune plage terminée non partielle')+'</span></div>'+
  (list?'<ul class="evidence-list">'+list+'</ul>':'<p>Aucune plage de cette matière avec cet élève présent dans la sélection.</p>')+
  '<p class="muted">0 = aucun relevé saisi dans cette plage. Le différé ne figure pas ici.</p>';
}

const radarTypes610={parole:{dash:"",mark:"circle"},aide:{dash:"6 3",mark:"diamond"},rappel:{dash:"2 3",mark:"square"}};
const radarMin610=120000;

const radarRate610=o=>o&&o.closedMs>=radarMin610?o.closedCount*600000/o.closedMs:null;
function radarEvidenceAll610(row,code){
 return K.map(k=>'<details class="report-details" '+(row.scenes[k]?.parts.length?'open':'')+'><summary>'+esc(obsName(k))+'</summary>'+
 (row.scenes[k]?.parts.length?radarEvidence56(row.scenes[k],code,k,true):'<p>Aucune plage de ce type avec cet élève présent.</p>')+'</details>').join("");
}

// Ne produit ni score, ni type d'élève. Les seuils bornent les suggestions de relecture.
const exploreRules612={ms:5*60000,days:2,positive:2,ratio:2};

const benchmarkMinTime613=5*60000,benchmarkMinPeers613=5;

// Repère temporel de la sélection, distinct du comparatif entre élèves.

let suggestions644=[];
function proposals644(ready){
 const pool=ready.filter(o=>!o.w.interrupted60&&o.w.present.length).slice(0,120).map(o=>({...o,set:new Set(o.w.present),ms:o.w.end-o.w.start}));
 const norm=s=>(s||"").trim().toLocaleLowerCase("fr");
 const pairs=[];
 for(let i=0;i<pool.length;i++)for(let j=i+1;j<pool.length;j++){
  const a=pool[j],b=pool[i],x=a.w,y=b.w;
  if(a.k===b.k||x.end>y.start||x.place!==y.place||x.phase!==y.phase)continue;
  const title=norm(x.activity)&&norm(x.activity)===norm(y.activity),subject=norm(x.discipline)&&norm(x.discipline)===norm(y.discipline);
  if(!title&&!subject||x.discipline&&y.discipline&&!subject)continue;
  const ratio=Math.min(a.ms,b.ms)/Math.max(a.ms,b.ms);
  if(ratio<.8)continue;
  let common=0;for(const id of a.set)if(b.set.has(id))common++;
  const share=common/Math.max(a.set.size,b.set.size);
  if(!common||share<.75)continue;
  const label=title?x.activity:x.discipline;
  const score=(title?6:0)+(subject?2:0)+(a.z.day!==b.z.day?2:0)+ratio+share;
  pairs.push({a,b,label,score,common})
 }
 pairs.sort((x,y)=>y.score-x.score||y.b.w.start-x.b.w.start||y.a.w.start-x.a.w.start);
 const chosen=[],labels=new Set();
 for(const p of pairs){if(labels.has(p.label))continue;chosen.push(p);labels.add(p.label);if(chosen.length===3)break}
 for(const p of pairs){if(chosen.length===3)break;if(!chosen.includes(p))chosen.push(p)}
 return chosen
}

function abBar47(value,total){
 return '<span class="meterAB47" aria-hidden="true"><i style="width:'+(total?Math.min(value/total,1)*100:0)+'%"></i></span>';
}
function abRow47(letter,label,value,total){
 return '<span class="rowAB47 '+(letter==="B"?"rightAB47":"")+'"><b>'+letter+'</b><span>'+esc(label)+'</span>'+abBar47(value,total)+'<strong>'+value+'</strong></span>'
}
function insight644(c){
 if(!c?.same)return "";
 const diff=c.bOnly-c.aOnly;
 return !diff?(!c.aOnly&&!c.bOnly?(c.both?"Les mêmes élèves entendus":"Aucune voix relevée"):"Autant de voix, des élèves différents"):
 Math.abs(diff)+(Math.abs(diff)>1?" élèves entendus":" élève entendu")+(diff>0?" de plus en B":" de moins en B");
}
function cards644(ready,c){
 suggestions644=proposals644(ready);
 if(ready.length<2)return "";
 const stamp=o=>prettyDay(o.z.day).slice(0,5)+" · "+timeTxt(o.w.start);
 const cards=suggestions644.map(({a,b:second,label,common},i)=>{
  const facts=compareVoice60(a,second),aa=facts.both+facts.aOnly,bb=facts.both+facts.bOnly;
  const selected=pair60[0]===a.k&&pair60[1]===second.k;
  return b('<strong>'+esc(label)+'</strong><span class="captionAB47">Élèves entendus sur '+common+' '+(common===1?'présent':'présents')+' en commun</span>'+
   abRow47("A",stamp(a),aa,common)+abRow47("B",stamp(second),bb,common)+
   '<span class="goAB47">'+(selected?'Paire affichée':'Comparer')+ic(selected?"check":"arrow47")+'</span>',"suggest644:"+i,'class="pick644" aria-pressed="'+selected+'"')
 }).join("");
 const intro='<details class="infoAB47"><summary>Comment les paires sont choisies</summary><p>Même activité ou matière, même lieu et même phase ou phase absente des deux côtés. Les plages ne se chevauchent pas. La plus longue dure au plus 1,25 fois la plus courte. Au moins 75 % du plus grand groupe est présent aux deux moments.</p>'+
 (ready.length>120?'<p>Recherche limitée aux 120 dernières plages admissibles.</p>':'')+'</details>';
 return '<details class="suggest644" '+(c?'':'open')+'><summary>Suggestions · '+suggestions644.length+'</summary>'+
 (cards||'<p>Aucune paire assez proche. Choisis A et B ou change les dates.</p>')+intro+'</details>';
}

let pair60=[null,null];
function compareCandidates60(sessions){
 return sessions.flatMap(z=>z.windows.filter(w=>w.scene==="parole").map(w=>({z,w,k:z.id+"."+w.id,ready:!(w.partial||w.interrupted60||w.end===null||w.end<=w.start)}))).sort((a,b)=>b.w.start-a.w.start);
}
function compareVoice60(a,b){
 if(!a?.ready||!b?.ready||a.k===b.k)return null;
 const aa=new Set(a.w.present),bb=new Set(b.w.present),same=[...aa].filter(i=>bb.has(i)),filter=new Set(same),counts=[0,0];
 const seen=[a,b].map(({z,w},v)=>new Set(z.events.filter(e=>{
  const yes=e.w===w.id&&e.kind==="observation"&&!e.cancel&&filter.has(e.p);
  if(yes)counts[v]++;return yes;
 }).map(e=>e.p)));
 const [x,y]=seen;
 return {same:same.length,aOnlyPresent:aa.size-same.length,bOnlyPresent:bb.size-same.length,counts,
  both:same.filter(i=>x.has(i)&&y.has(i)).length,aOnly:same.filter(i=>x.has(i)&&!y.has(i)).length,
  bOnly:same.filter(i=>y.has(i)&&!x.has(i)).length,neither:same.filter(i=>!x.has(i)&&!y.has(i)).length};
}
function comparisonData60(){
 const days=weekDates54(selectedDay);
 return compareCandidates60([...(profilePastDay===selectedDay?profilePast:[]),...(s.live&&days.includes(s.live.day)?[s.live]:[])]).filter(o=>match714(o.w));
}
function compareLabel60(o){
 const w=o.w;
 return prettyDay(o.z.day).slice(0,5)+" · "+timeTxt(w.start)+"–"+(w.end===null?"en cours":timeTxt(w.end))+" · "+(w.activity||w.discipline||"Parole");
}

const disciplineOptions54=(value="")=>[["","Non renseignée"],...subjects54.map(n=>[n,n])].map(([v,n])=>'<option value="'+esc(v)+'" '+(value===v?"selected":"")+'>'+esc(n)+'</option>').join("");
const pastDay59=()=>{const t=new Date();t.setDate(t.getDate()-1);return day(+t);};
const winDays47=()=>[...new Set(wins38().map(x=>x.win638.date).filter(isDay))];
const days59=()=>[...new Set([day(),pastDay59(),s.live?.day,...days,...winDays47(),selectedDay].filter(Boolean))].sort().reverse();
const latestDay59=()=>[s.live?.day,...days,...winDays47()].filter(d=>d&&d<=day()).sort().at(-1)||day();
const profileDateText59=d=>d===day()?"Aujourd’hui · "+prettyDay(d):d===pastDay59()?"Hier · "+prettyDay(d):prettyDay(d);
// Les raccourcis explicites ne doivent pas hériter de la période précédente.
function resetSpan630(){
 range69=null;rangePast69=[];latestFocus69=false;replayDay610=null;profileWeek=false;journalLimit=20;
}
function openProfileDate59(d){
 if(!isDay(d))return;
 range69=null;rangePast69=[];replayDay610=null;
 latestFocus69=false;scope="jour";archiveSession=false;reportSession="";if(reportView!=="compare60")filterGroup=filter=activityFilter="";modal=null;
 request("day",{d});
}

const rangeViews69=["synthese","graph","tableau","journal","profil","deferred","explore612"];
const periods69=()=>Array.isArray(s.trialPeriods69)?s.trialPeriods69.filter(p=>isDay(p.from)&&isDay(p.to)&&typeof p.label==="string"):[];
function setRange69(from,to,label){
 if(!isDay(from)||!isDay(to)||from>to||to>day()||Date.parse(to)-Date.parse(from)>366*86400000)throw Error("Choisis des dates valides, sur un an maximum.");
 latestFocus69=false;range69={from,to,label};rangePast69=[];replayDay610=null;scope="jour";archiveSession=false;reportSession="";filterGroup=filter=activityFilter="";modal=null;
 pauseReplay(true);request("day",{d:to});
}
function rangePicker69(){
 if(!rangeViews69.includes(reportView))return "";
 const opts=(trial&&s.annual48?b("Année","allPeriods48",'class="chip"'):"")+periods69().map((p,i)=>b(esc(p.label),"rangeExample69:"+i,'class="chip" aria-pressed="'+(range69?.from===p.from&&range69?.to===p.to)+'"')).join("");
 return '<section class="panel report-head"><h3 class="bf">Plusieurs jours</h3><div class="range-presets69">'+b("Cette semaine","rangeWeek69",'class="chip"')+b("4 semaines","rangeMonth69",'class="chip"')+opts+'</div><details class="report-details"><summary>Choisir les dates</summary><div class="range-dates69"><label>Du<input id="range-start69" type="date" value="'+esc(range69?.from||selectedDay)+'"></label><label>Au<input id="range-end69" type="date" value="'+esc(range69?.to||selectedDay)+'"></label></div>'+b("Afficher cette période","rangeCustom69",'class="primary"')+'</details></section>';
}
function evolution69(w,e,pupil,scene,byWeek){
 const rows=new Map(), windowRows=new Map();
 for(const x of w){
  if(x.scene!==scene||(pupil!==null&&!x.present.includes(pupil)))continue;
  const d=day(x.start), k=byWeek?weekBounds68(d).start:d;
  if(!rows.has(k))rows.set(k,{count:0,ms:0,partial:false});
  const row=rows.get(k);row.ms+=Math.max(0,(x.end??Date.now())-x.start);row.partial||=x.partial||x.end===null;windowRows.set(x.id,row);
 }
 for(const {e:n,w:x} of e)if(n.kind==="observation"&&!n.cancel&&(pupil===null||pupil===n.p)&&windowRows.has(x.id))windowRows.get(x.id).count++;
 if(!rows.size)return '<p>Aucune plage de '+esc(obsName(scene).toLowerCase())+' observée dans cette sélection.</p>';
 const max=Math.max(1,...Array.from(rows.values(),x=>x.count));
 return '<ol class="evolution69">'+[...rows].sort(([a],[b])=>a.localeCompare(b)).map(([d,x])=>'<li><span>'+esc((byWeek?"Semaine du ":"")+prettyDay(d).slice(0,5))+'</span><strong>'+x.count+'</strong><span class="meter69" aria-hidden="true"><i style="width:'+(100*x.count/max)+'%"></i></span><small>'+esc(minute(x.ms))+' en plage'+(x.partial?" · partiel ou en cours":"")+'</small></li>').join("")+'</ol><p class="muted">Les dates sans plage observée ne sont pas représentées. Les durées et conditions peuvent varier : une hausse du nombre ne prouve pas une hausse de participation.</p>';
}
function homeBilan69(t=Date.now()){
 const d=new Date(t),j=d.getDay(),h=pad(d.getHours())+":"+pad(d.getMinutes());
 const v=s.opening65||openingDefaults65();
 if(j===0||j===6)return "week";
 return v.slots[j].some(([from,to])=>from<=h&&h<to)?"latest":"day";
}

/* One selection feeds the summaries, charts, evidence, and local notes. */
const reportCohortKey625=w=>windowCohort(w)??"ancien:"+w.groupName;

function reportRecords630(records){
 const active=new Map(s.codes.map(p=>[p.id,p.name])),retired=new Map(),occurrences=new Map();
 for(const z of records.slice().sort((a,b)=>a.start-b.start))
  for(const p of z.codes)if(!active.has(p.id))retired.set(p.id,p.name);
 for(const [id,name] of retired){
  const n=(occurrences.get(name)||0)+1;occurrences.set(name,n);
  active.set(id,name+" (ancien"+(n===1?"":" "+n)+")");
 }
 // Projection de lecture uniquement. Chaque archive conserve le libellé et les métadonnées d’origine.
 return records.map(z=>z.codes.some(p=>active.get(p.id)!==p.name)
  ?{...z,codes:z.codes.map(p=>({...p,name:active.get(p.id)}))}:z);
}

function rosterWriteStatus(){
 return rosterRev===null?"":writeError?"Sauvegarde non confirmée. Ne ferme pas le script.":acked>=rosterRev?"Enregistré sur cet appareil.":"Enregistrement en cours…";
}
function codeChangeCount(p){
 const ids=new Set(p.checked.filter(x=>x.old!==x.name).map(x=>x.id));
 for(const id of Object.keys(metaDraft))ids.add(Number(id));
 return ids.size;
}
function visibleRoster(){
 const needle=search.trim().toUpperCase();
 return orderCodes715(s).filter(c=>{
  if(c.id===editingRoster||codeDraft[c.id]!==undefined||metaDraft[c.id]!==undefined)return true;
  const code=(codeDraft[c.id]??c.name).trim().toUpperCase(),d=metaDraft[c.id]||{};
  const level=d.level??c.level,group=d.group??c.group;
  if(needle&&!c.name.includes(needle)&&!code.includes(needle))return false;
  return rosterFilter==="tous"||(rosterFilter==="incomplets"&&(!level||!group))||rosterFilter===level||rosterFilter===group||(rosterFilter.startsWith("g-")&&groupList(s).some(g=>"g-"+g.id===rosterFilter&&g.members.includes(c.id)));
 });
}

function setMeta(id,field,value){
 const entry=byId(id);if(!entry)return;
 if(value===entry[field]){if(metaDraft[id]){delete metaDraft[id][field];if(!Object.keys(metaDraft[id]).length)delete metaDraft[id];}}
 else (metaDraft[id]??={})[field]=value;
}
function liveSearch(e){
 const input=e.target;if(input.id!=="roster-search")return;
 search=input.value;
 const IDs=new Set(visibleRoster().map(c=>c.id));
 for(const row of app.querySelectorAll("[data-roster-id]")){const id=Number(row.dataset.rosterId);row.hidden=!IDs.has(id)&&editingRoster!==id;}
 const hd=app.querySelector(".hidden48");if(hd)hd.textContent=countHidden48();const empty=document.querySelector("#roster-none");if(empty)empty.hidden=IDs.size!==0||editingRoster!==null;
}
function codeInput(e){
 const input=e.target,field=input.dataset.meta,id=Number(input.dataset.code||input.dataset.id),entry=byId(id);
 if(!id||!entry)return;
 if(field==="level"||field==="group"){setMeta(id,field,input.value);}
 else if(input.dataset.code){
  if(input.value===entry.name)delete codeDraft[id];else codeDraft[id]=input.value;
  if(input.getAttribute("aria-invalid")==="true"){
   input.removeAttribute("aria-invalid");input.removeAttribute("aria-describedby");
   document.getElementById("code-err-"+id)?.remove();delete codeErrors[id];
  }
 }else return;
 const changed=codeChangeCount(codePlan(s,codeDraft));
 for(const l of app.querySelectorAll("[data-code-count]"))l.textContent=changed?changed+" ligne(s) à enregistrer":"Aucun changement en attente";
 for(const x of app.querySelectorAll("[data-codes-save]"))x.disabled=!changed;
 for(const x of app.querySelectorAll('[data-a="rosterCancel614"]'))x.textContent=changed?"Annuler":"Fermer";
 for(const x of app.querySelectorAll("[data-codes-reset]"))x.disabled=!(Object.keys(codeDraft).length+Object.keys(metaDraft).length);
}

const starterActivities=[["Fluence","book"],["Dictée","pencil"],["Géométrie","grid"],["Lectorino","book"],["Lectorinette","book"],["Calcul mental","bilan"],["Atelier","codes"],["Grammaire","book"]];
const activityIcon=name=>starterActivities.find(([n])=>activityKey(n)===activityKey(name))?.[1]||"journal";
const recentHere55=()=> (s.activityRecent||[]).map((name,i)=>({name,i,p:activityPresets(s).find(p=>activityKey(p.name)===activityKey(name)&&p.place===s.place)}))
 .filter(({name,p})=>(s.place==="classe"||p)&&(!s.discipline||(p?.discipline??knownSubject55(name))===s.discipline));
const activityButtons=(max=4)=>'<div class="row activity-chips">'+recentHere55().slice(0,max).map(({name,i,p})=>b(navMark(activityIcon(name),esc(name)),"activityRecent:"+i,activityAttrs614(name,p?.discipline))).join("")+'</div>';
const starterButtons=(max=4)=>{
 const list=s.discipline&&subjectTitles55[s.discipline]?subjectTitles55[s.discipline].filter(n=>!["Lectorino","Lectorinette","Mathador"].includes(n)).map(n=>[n,activityIcon(n)]):
  s.place==="classe"||s.discipline?starterActivities.filter(([n])=>!n.startsWith("Lector")):[];
 return '<div class="row activity-chips">'+list.filter(([n])=>activityKey(n)!==activityKey(s.discipline)&&!recentHere55().some(({name})=>activityKey(name)===activityKey(n))).slice(0,max)
  .map(([n,ico])=>b(navMark(ico,esc(n)),"activitySuggestion:"+encodeURIComponent(n),activityAttrs614(n))).join("")+'</div>';
};
let resetBackup57=!!BOOT.resetBackup57,speechBackup58=!!BOOT.speechBackup58;
// Les champs restent dans le DOM tant que l’abandon n’est pas confirmé.
const edited750=new WeakSet();
function mark750(e){
 if(!modal||!e.target.closest?.(".veil>.sheet")||e.target.matches("input[type=search]"))return;
 if(["activity","saveGroup","newBook","renameBook","planName624","opening65","outing63",
     "exceptionEdit68","importTable63","rosterImport","class637","model637","batch","eps46",
     "mapPick48","reason48","speech58"].includes(modal.type))edited750.add(modal);
}
for(const name of ["input","change"])app.addEventListener(name,mark750,true);
function dirty750(m){
 if(!m)return false;
 switch(m.type){
  // La commande close sait déjà restaurer ou protéger ces brouillons.
  case "profile":case "quickRecall":case "retrospective":case "discardRecall":case "exceptionCancel68":return false;
  case "display":return m.base750!==JSON.stringify([m.palette721,m.draft]);
  case "bilanOrder610":return m.order.join()!==orderBilan610().join();
  case "templates637":return m.draft731?.includes(0);
  case "model637":return m.kind==="custom"||edited750.has(m);
  case "importTable63":case "rosterImport":return !!m.raw||edited750.has(m);
  case "go48":return !!m.temp;
  case "speech58":case "speechReview58":return !!m.selection?.length;
  default:return edited750.has(m);
 }
}
function outsideSheet750(e){
 e.preventDefault();e.stopPropagation();
 const d=backdropArmed;
 backdropArmed=false;
 if(!d||d.veil!==e.target||!d.veil.isConnected||d.owner!==modal||
    Math.hypot(e.clientX-d.x,e.clientY-d.y)>10||
    !d.veil.querySelector('.sheet-head [data-a="close"]:not(:disabled)'))return;
 if(dirty750(modal)&&!window.confirm("Fermer cette fenêtre et abandonner les modifications en cours ?"))return;
 if(d.owner===modal&&d.veil.isConnected)dispatch("close");
}
const recallGlyph=k=>({parole:"speech",aide:"support",rappel:"bell"})[k];
const recallBadge62=()=>'<span class="recall-badge62">'+ic("clock")+' Différé</span>';
function recallSlots62(m){
 const now=Date.now(),date=m.day62||day(now), seen=new Set(), chosen=new Set(m.type==="quickRecall"?[m.id]:recallRows716(m,date).map(c=>c.id));
 return [...(m.history65||[]),...(s.live?.day===date?s.live.windows:[])].sort((a,b)=>b.start-a.start).filter(w=>{
  if(w.end===null||w.end>now||day(w.start)!==date||day(w.end)!==date||timeTxt(w.start)===timeTxt(w.end)||!w.present.some(id=>chosen.has(id)))return false;
  if(schoolGuard()&&(!teachingTime(w.start)||w.end>teachingEnd(w.start)))return false;
  const key=JSON.stringify([timeTxt(w.start),timeTxt(w.end),w.activity||"",w.discipline||"",w.place]);
  if(seen.has(key))return false;
  seen.add(key);return true;
 });
}
function titles636(){
 const out=[],seen=new Set();
 const put=(name,src)=>{const k=activityKey(name);if(!k||seen.has(k)||!validActivity(name))return;seen.add(k);out.push({name,src});};
 for(const o of options636(modal))if(o.name!=="Sans intitulé")put(o.name,o.source);
 for(const name of s.activityRecent||[])put(name,"Récent");
 return out.slice(0,5);
}
function recallWhen62(m,prefix){
 const d=m.day62||day(),opts=options636(m),find=m.view636?m.view636==="find":!!opts.length&&!m.from&&!m.to&&!m.activity;
 const tab=(label,x,active)=>b(label,"view636:"+x,'aria-pressed="'+active+'"');
 m.titles636=titles636();
 return '<section class="when636" aria-label="Séance"><div class="day636">Séance <strong>'+esc(prettyDay(d))+'</strong></div>'+recallDateTools65(m)+
 '<div class="tabs636">'+tab("Retrouver","find",find)+tab("Horaires","time",!find)+'</div>'+
 '<div '+(find?'':'hidden')+'><input id="recall-find-date65" type="search" aria-label="Retrouver une séance" placeholder="Chercher aussi sur d’autres jours" value="'+esc(m.find65||"")+'"><div id="recall-find-results65">'+recallFinder65(m.find65||"")+'</div></div>'+
 '<div '+(find?'hidden':'')+'>'+fastTimeFields68(m,prefix)+
 '<label>Intitulé facultatif<input id="'+prefix+'-activity" maxlength="42" value="'+esc(m.activity||"")+'" placeholder="Nom de la séance"></label>'+
 (m.titles636.length?'<div class="titles636">'+m.titles636.map((t,i)=>b(esc(t.name)+'<small>'+esc(t.src)+'</small>',"title636:"+i,'aria-pressed="'+(t.name===m.activity)+'"')).join("")+'</div>':"")+'</div></section>';
}
const recallHint62='<p class="recall-help62 muted">Vide = inconnu · 0 = aucun relevé confirmé.</p>';
function profileRecall(m){
 const buttons=K.map(k=>{
  const n=m.recallValues?.[k]??"—";
  return b(ic(recallGlyph(k))+'<span>'+obsName(k)+'</span><strong id="profile-value-'+k+'">'+esc(n)+'</strong>',"profileRecallPlus:"+k,
   'class="profile-recall-plus" style="--recall-ink:'+color(k)+';--recall-paper:'+color(k,true)+'" aria-label="'+obsName(k)+', ajouter un au brouillon différé"');
 }).join("");
 return '<section class="profile-recall" aria-label="Compteurs en différé"><div class="row spread">'+recallBadge62()+'<small class="muted" role="status" id="profile-recall-status">Brouillon</small></div>'+
  '<div class="profile-recall-buttons">'+buttons+'</div><div class="profile-recall-actions">'+
  b(ic("undo"),"profileRecallUndo",'id="profile-recall-undo" aria-label="Défaire le dernier ajout au brouillon" '+(!m.recallSteps?.length?"disabled":""))+
  b("Note et compteurs","quickRecall",'class="primary"')+'</div></section>';
}
function openMarker632(live,id){
 return live?.events.slice().reverse().find(e=>e.p===id&&e.kind==="note"&&e.flag&&!e.cancel);
}
function islands731(kind,n){
 if(!Number.isInteger(n)||n<1||n>48)throw Error("Choisis un effectif entre 1 et 48.");
 const desks=[],v=[],h=[];
 const span=(width,left=Math.floor((7-width)/2))=>Array.from({length:width},(_,i)=>left+i);
 function row(columns){
  const cells=Array(7).fill(-1);
  for(const col of columns)cells[col]=0;
  desks.push(...cells);
 }
 function aisle(){if(desks.length)h.push(desks.length/7)}
 // Chaque atelier reçoit sa part des tables, à une table près.
 if(kind==="stations"){
  const width=n<=8?1:n<=24?2:3;
  const sizes=[0,1,2,3].map(i=>Math.max(1,Math.floor(n/4)+(i<n%4?1:0)));
  v.push(3);
  for(let i=0;i<4;i+=2){
   aisle();
   for(let j=0;j<Math.ceil(sizes[i]/width);j++){
    const a=Math.min(width,sizes[i]-j*width),b=Math.max(0,Math.min(width,sizes[i+1]-j*width));
    row([...span(a,3-a),...span(b,4)]);
   }
  }
 }else if(kind==="comb"){
  // Relier les rangs par une colonne continue, du côté gauche du tableau.
  const teeth=Math.min(6,Math.ceil((n+1)/8)),links=teeth-1;
  let left=Math.max(teeth*2,Math.min(n-links,teeth*7));
  const start=Math.floor((7-Math.ceil(left/teeth))/2);
  for(let j=0;j<teeth;j++){
   if(j)row([start]);
   const width=Math.ceil(left/(teeth-j));left-=width;
   row(span(width,start));
  }
  if(n>7*teeth+links)row([start]);
 }else{
  let sizes=[],width=2;
  if(kind==="mixed"){
   // Alterner les tailles même lorsque l'effectif est un multiple de quatre.
   const count=Math.max(1,Math.round(n/4));
   const total=Math.max(n,count*3);
   sizes=Array.from({length:count},(_,i)=>Math.floor(total/count)+(i<total%count?1:0));
   const first=sizes.indexOf(4);
   if(first>=0&&sizes[first+1]===4){sizes[first]=3;sizes[first+1]=5}
  }else if(kind==="hybrid"){
   const front=n<11?Math.max(1,Math.floor(n/2)):7*Math.round(n/21);
   for(let j=0;j<front;j+=7)row(span(Math.min(7,front-j)));
   sizes=Array(Math.ceil((n-front)/4)).fill(4);
  }else{
   const block=kind==="trios"?3:kind==="five"?5:kind==="six"?6:0;
   if(!block)throw Error("Modèle de plan inconnu.");
   width=block===3?2:3;
   sizes=Array(Math.ceil(n/block)).fill(block);
  }
  const across=Math.min(width===3||sizes.length===4?2:3,sizes.length);
  const start=Math.floor((7-width*across)/2);
  for(let i=1;i<across;i++)v.push(start+i*width);
  for(let i=0;i<sizes.length;i+=across){
   aisle();
   const band=sizes.slice(i,i+across);
   for(let j=0;j<Math.ceil(Math.max(...band)/width);j++){
    const cells=[];
    band.forEach((size,index)=>{
     const slot=band.length===1?Math.floor(across/2):Math.round(index*(across-1)/(band.length-1));
     const count=Math.min(width,Math.max(0,size-width*j));
     const mirrored=slot>=across/2;
     cells.push(...span(count,start+width*slot+(mirrored?width-count:0)));
    });
    row(cells);
   }
  }
 }
 return {desks,gaps637:{v,h}};
}
// Les chiffres indiquent les colonnes occupées de chaque rangée, depuis le tableau.
// La trame reste celle des plans enregistrés, avec des allées indépendantes des places.
const patterns731={
 single:["23456/23456/23456/23456/345",[2,3,4,5]],
 stagger:["12345/34567/12345/34567/234"],
 three:["12467/12467/12467/12467/146",[2,5]],
 chevron:["17/1267/23456/17/1267/23456/4",[3]],
 checkers:["1357/246/1357/246/1357/246/1357"],
 fan:["345/345/23456/23456/1234567",[2,5]],
 doubleU:["1357/1357/13457/17/17/1234567",[1,6],[3]],
 horseshoe:["1267/1267/17/17/17/17/17/26/345"],
 openU:["17/17/17/17/17/17/17/17/1234567"],
 letterL:["12/12/12/12/12/12/1234567/1234567"],
 letterT:["1234567/1234567/345/345/345"],
 letterE:["1234567/1/1/123456/1/1/1234567"],
 letterV:["17/1267/1267/2356/2356/35/345"],
 half:["17/17/1267/1267/2356/23456/345"],
 ring:["345/1267/17/17/17/17/17/1267/345"],
 rings:["345/17/13457/1357/13457/17/345"],
 facing:["123567/123567/123567/123567"],
 spine:["124/1457/124/1457/124/1457/124",[2,5]],
 studio:["123456/23/123456/45/123456/4",[],[2,4]],
 work:["123567/123567/123567/123567",[3],[2]],
 middle:["17/123567/123567/17/1234567",[1,3,6],[1,3]],
 split:["12467/12467/12467/12467/147",[2,3,4,5]],
 edge:["1234567/17/13457/13457/17/17",[1,6],[1]],
 walls:["1234567/17/17/17/17/17/17/17/17"],
 center:["1234567/17/17/17/17/17/1234567",[],[1,6]],
 meet:["345/23456/123567/123567/345",[3],[2]],
 flex:["1267/1267/4/123567/12/234567",[2,5],[2,3,5]],
 floor:["23456/23456/23456/23456/345"],
 stage:["23456/1234567/23456/1234567",[],[1,2,3]],
 exam:["1357/1357/1357/1357/1357/1357",[],[1,2,3,4,5]],
 court:["123456/123456/123456/12345",[],[2]],
 circuit:["123567/13/17/17/17/57/1234567",[3],[2,5]]
};
function motif731(kind,n){
 const [str,v=[],h=[]]=patterns731[kind];
 const rows=str.split("/").map(line=>Array.from(line,c=>Number(c)-1));
 const count=()=>rows.reduce((t,line)=>t+line.length,0);
 const gaps=h.slice();
 // Ajuster en priorité les rangées répétées pour conserver la silhouette.
 function repeat(expand){
  let j=-1,score=Infinity;
  for(let i=1;i<rows.length;i++){
   if(gaps.includes(i)||rows[i].join()!==rows[i-1].join())continue;
   const d=Math.abs(i-rows.length/2);
   if(d<score&&(expand?count()+rows[i].length<=n+1:count()-rows[i].length>=n)){score=d;j=i}
  }
  if(j<0)return false;
  if(expand)rows.splice(j,0,rows[j].slice());else rows.splice(j,1);
  for(let k=0;k<gaps.length;k++)if(gaps[k]>j)gaps[k]+=expand?1:-1;
  return true;
 }
 while(rows.length>2&&count()>n+1&&repeat(false)){}
 while(rows.length<12&&count()<n&&repeat(true)){}
 // Pour les grands effectifs, élargir les mêmes branches avant de créer des rangées.
 while(count()<n){
  const before=count();
  for(let i=0;i<rows.length&&count()<n;i++){
   const line=rows[i],side=i%2;
   let free=Array.from({length:7},(_,j)=>j).filter(c=>!line.includes(c));
   if(!free.length)continue;
   const dist=c=>Math.min(...line.map(x=>Math.abs(x-c)));
   free.sort((a,b)=>dist(a)-dist(b)||(side?a-b:b-a));
   line.push(free[0]);
  }
  if(count()===before)rows.push([3])
 }
 // Alléger sans éliminer systématiquement les places du fond.
 if(n+2<count()){
  const places=rows.flatMap((line,i)=>line.slice().sort((a,b)=>a-b).map(c=>i*7+c)),total=places.length;
  const keep=new Set(Array.from({length:n},(_,i)=>places[Math.floor((i+.5)*total/n)]));
  for(let j=rows.length-1;j>=0;j--){
   rows[j]=rows[j].filter(c=>keep.has(j*7+c));
   if(!rows[j].length){
    rows.splice(j,1);
    for(let k=0;k<gaps.length;k++)if(gaps[k]>j)gaps[k]--;
   }
  }
 }
 const desks=rows.flatMap(cols=>Array.from({length:7},(_,c)=>cols.includes(c)?0:-1));
 const valid=[...new Set(gaps)].filter(g=>g>0&&g<rows.length);
 return {desks,gaps637:{v:v.slice(),h:valid}};
}
function layout637(kind,n){
 if(["trios","five","six","mixed","comb","stations","hybrid"].includes(kind))return islands731(kind,n);
 if(Object.hasOwn(patterns731,kind)){
  if(!Number.isInteger(n)||n<1||n>48)throw Error("Effectif invalide.");
  return motif731(kind,n);
 }
 if(!Number.isInteger(n)||n<1||n>48)throw Error("Choisis un effectif entre 1 et 48.");
 const desks=[],v=[],h=[];
 // Coordonnées du plan avant rotation. Une case libre ne contient aucun identifiant.
 function row(columns){
  const cells=Array(7).fill(-1);
  for(const col of columns)cells[col]=0;
  desks.push(...cells);
 }
 const span=(width,left=Math.floor((7-width)/2))=>Array.from({length:width},(_,i)=>left+i);
 if(zones45[kind]){
  const count=Math.min(n,zones45[kind]),wide=count===1?Math.min(n,6):count===2?3:count===3?2:1;
  const left=Math.floor((7-wide*count)/2);
  for(let i=1;i<count;i++)v.push(left+i*wide);
  for(let j=0;j<Math.ceil(n/(wide*count));j++){
   let c=[];
   for(let i=0;i<count;i++){
    const total=Math.floor(n/count)+(i<n%count?1:0);
    c.push(...span(Math.max(0,Math.min(wide,total-j*wide)),left+i*wide))
   }
   row(c)
  }
 }else if(kind==="choir"||kind==="arc"){
  let rows=Math.ceil(n/6),left=n;
  for(let j=0;j<rows;j++){
   const k=Math.ceil(left/(rows-j));left-=k;
   row(kind==="arc"&&k>1?Array.from({length:k},(_,i)=>Math.round(i*6/(k-1))):span(k));
   if(j&&kind==="arc")h.push(j)
  }
 }else if(kind==="u"){
  // L’ouverture fait face au tableau. Doubler les branches pour limiter la hauteur.
  const width=n<=5?3:n<=13?5:7,left=(7-width)/2,right=6-left;
  const pairs=Math.max(1,Math.ceil((n-width)/2));
  if(n<18){
   for(let i=0;i<pairs;i++)row([left,right]);
  }else{
   if(pairs%2)row([left,right]);
   for(let i=0;i<Math.floor(pairs/2);i++)row([0,1,5,6]);
  }
  row(span(width));
 }else if(kind==="council"){
  const width=n<=8?3:n<=14?5:7,left=(7-width)/2,right=6-left;
  const pairs=Math.max(1,Math.ceil((n-2*width)/2));
  row(span(width));
  if(n<=22){
   for(let i=0;i<pairs;i++)row([left,right]);
  }else{
   const sides=Math.ceil(pairs/2);
   for(let i=0;i<sides;i++)row(pairs%2&&i===Math.floor(sides/2)?[0,6]:[0,1,5,6]);
  }
  row(span(width));
 }else if(kind==="blocks"){
  v.push(3);
  for(let i=0;i<n;i+=6){
   const perSide=Math.min(3,Math.ceil((n-i)/2));
   row([...span(perSide,3-perSide),...span(perSide,3)]);
  }
 }else if(kind==="rows"){
  const width=n<=4?n:n<=9?3:n<=16?4:n<=20?5:n<=30?6:7;
  const left=Math.floor((7-width)/2);
  for(let i=0;i<n;i+=width)row(span(Math.min(width,n-i+1),left));
 }else if(kind==="bus"||kind==="islands"){
  const islands=kind==="islands",blocks=Math.ceil(n/(islands?4:2));
  const across=islands?(blocks===4?2:Math.min(3,blocks)):blocks<=2?1:blocks<=6?2:3;
  const left=Math.floor((7-2*across)/2);
  for(let c=1;c<across;c++)v.push(left+2*c);
  for(let i=0;i<blocks;i+=across){
   if(i&&islands)h.push(desks.length/7);
   const count=Math.min(across,blocks-i);
   const columns=[];
   for(let c=0;c<count;c++){
    const slot=count===1?Math.floor(across/2):Math.round(c*(across-1)/(count-1));
    columns.push(left+2*slot,left+2*slot+1);
   }
   row(columns);
   if(islands)row(columns);
  }
 }else throw Error("Modèle de plan inconnu.");
 return {desks,gaps637:{v,h}};
}

const outdoor45=new Map(),key45=()=>[s.run,navScreen64(),navState64().place].join("/");
const sorted45=()=>plansAvailable624(s).sort((a,b)=>Number(b.id===s.star45)-Number(a.id===s.star45));
const zones45={duel:2,relay:4,roles:3,track:6,studio:3,work:4};
const categories45=[
 ["Rangées","board",{rows:"Rangées alignées",single:"Tables individuelles",stagger:"Rangées décalées",bus:"Autobus · 2 par 2",blocks:"Deux blocs · 3 + 3",three:"Trois blocs",checkers:"Quinconce",fan:"Éventail",chevron:"Chevrons"}],
 ["Échanges","speech",{u:"En U",openU:"U simple et profond",doubleU:"Double U",horseshoe:"Fer à cheval",half:"Demi-cercle",ring:"Cercle",rings:"Double cercle",council:"Conseil",facing:"Face-à-face"}],
 ["Formes","grid",{letterL:"En L",letterT:"En T",letterE:"En E",letterV:"En V",spine:"En épi",comb:"En peigne"}],
 ["Îlots et ateliers","layers",{trios:"Îlots de 3",islands:"Îlots de 4",five:"Îlots de 5",six:"Îlots de 6",mixed:"Îlots de 3 à 5",studio:"Trois ateliers",stations:"Quatre ateliers",work:"Quatre pôles"}],
 ["Mixtes","session",{hybrid:"Rangées et îlots",middle:"U et îlots",split:"Binômes et solos",edge:"Périphérie et centre",walls:"Le long des murs",center:"Espace central",meet:"Regroupement et travail",flex:"Classe flexible"}],
 ["Oral et musique","book",{choir:"Chorale",arc:"Rangs espacés",stage:"Théâtre",floor:"Au sol"}],
 ["EPS et extérieur","sports",{duel:"Deux équipes",relay:"Quatre relais",roles:"Trois rôles",track:"Six couloirs",court:"Deux terrains",circuit:"Circuit périphérique"}],
 ["Évaluation","check",{exam:"Évaluation individuelle"}]
];
const styles637=Object.assign({},...categories45.map(x=>x[2]));
function modelCards637(){
 const m=modal;
 if(m.draft731)return paper731(m.draft731);
 const tab=m.tab731||"all",page=m.family731||"all";
 const tabs=[["all","Modèles"],["saved","Mes plans"],["fav","Favoris"]];
 const tabsHtml=tabs.map(([key,title])=>b(title,"tab731:"+key,'aria-pressed="'+(key===tab)+'"')).join("");
 const groups=[["all","Toutes les catégories"],...categories45.map(([name],i)=>[String(i),name])];
 const filters=groups.map(([id,label])=>'<option value="'+id+'" '+(page===id?'selected':'')+'>'+(id==="all"?"Catégories":label)+'</option>').join("");
 const nav=groups.map(([id,label])=>b(label,"family731:"+id,'aria-pressed="'+(id===page)+'"')).join("");
 const saved=tab==="saved",blocked=blocked731();
 return '<div class="library731">'+
 '<nav aria-label="Plans" class="tabs731">'+tabsHtml+'</nav>'+
 '<div class="filter731"><label>'+ic("search")+'<input type="search" id="search731" spellcheck="false" autocomplete="off" placeholder="Rechercher" aria-label="Rechercher dans les plans" value="'+esc(m.text731||"")+'"></label>'+
 (saved?b("Gérer mes plans","plans624"):'<select id="group731" aria-label="Catégorie">'+filters+'</select>')+'</div>'+
 '<div class="results731'+(saved?' saved731':'')+'">'+
 (!saved?'<nav class="families731" aria-label="Catégories">'+nav+'</nav>':"")+
 '<section class="grid731"><div class="lead731"><span role="status" id="summary731"></span>'+
 (!saved&&!blocked?b(ic("pencil")+" Dessiner sur grille","paper731"):"")+'</div>'+
 (saved?'<p class="help731">Choisis un plan pour l’afficher. Les relevés du carnet sont conservés.</p>':blocked?'<p class="help731">'+blocked+'</p>':"")+
 '<div id="list731"></div></section></div></div>';
}
const favKey731="ix-catalog-fav:"+new URL(".",location.href).pathname;
function fav731(){
 try{const a=JSON.parse(localStorage.getItem(favKey731));if(Array.isArray(a))return a.filter(k=>typeof k==="string"&&Object.hasOwn(styles637,k))}catch{}
 return [];
}
function blocked731(){
 if(navState64().place!=="classe")return "Retourne au lieu Classe pour préparer les plans, y compris ceux du terrain.";
 if(current(s))return "Consultation en cours de séance. Mets le Direct en pause pour créer un plan.";
 if(planSet624(s).others.length>=7)return "Huit plans enregistrés sur huit. Gère les plans du carnet pour libérer une place.";
 return "";
}
const alias731={blocks:"autobus 3 par 3",single:"individuelles évaluation seul",three:"frontales",council:"rectangle débat",studio:"travail groupe",middle:"central",floor:"regroupement tapis",stage:"scène spectacle oral",circuit:"sport parcours extérieur",duel:"terrain jeu",roles:"jouer observer arbitrer",track:"piste course",u:"discussion",facing:"débat dialogue",mixed:"variable inégaux",bus:"binômes par deux",exam:"devoir contrôle",stations:"ateliers tournants"};
function drawCatalog731(){
 const root=app.querySelector(".library731");
 if(!root||modal?.type!=="templates637")return;
 const out=root.querySelector("#list731"),m=modal,tab=m.tab731||"all",family=m.family731||"all";
 const fav=fav731(),blocked=blocked731();
 const clean=t=>searchNorm(t).replace(/[^a-z0-9]+/g," ").trim();
 const query=clean(m.text731||"").split(" ");
 const matches=t=>query.every(w=>clean(t).split(" ").some(k=>k.startsWith(w)));
 const n=s.codes.length;
 let total=0,html="";
 if(tab==="saved"){
  const id=navScreen64()&&nav64?.plan624||planSet624(s).id;
  html='<div class="tiles731">'+sorted45().filter(q=>matches(q.name)).map(p=>{
   total++;
   const active=p.id===id;
   const content=thumbnail638(active&&navScreen64()?{...p,boardBelow:nav64.boardBelow}:p)+'<strong>'+esc(p.name)+'</strong><small>'+(active?"Affiché":"Afficher")+'</small>';
   return '<div class="tile731">'+b(content,"pick731:"+p.id,'aria-pressed="'+active+'"')+'</div>';
  }).join("")+'</div>';
 }else{
  const star='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 2.8 2.87 5.84 6.46.94-4.68 4.55 1.11 6.42L12 17.52l-5.76 3.03 1.11-6.42-4.68-4.55 6.46-.94Z"/></svg>';
  for(const [index,[name,icon,items]] of categories45.entries()){
   if(family!=="all"&&family!==String(index))continue;
   const cards=Object.entries(items).filter(([id,label])=>(tab!=="fav"||fav.includes(id))&&matches((name==="Îlots et ateliers"?"":name)+" "+label+" "+(alias731[id]||"")));
   if(!cards.length)continue;
   total+=cards.length;
   html+='<section class="cat731 tint'+index+'"><h3>'+esc(name)+'</h3><div class="tiles731">'+cards.map(([id,label])=>{
    const p=layout637(id,n),isFav=fav.includes(id);p.boardBelow=!!navState64().boardBelow;
    const positions=p.desks.filter(v=>v>=0).length;
    p.desks=p.desks.map(x=>x===0?1:x);
    return '<div class="tile731">'+b(thumbnail638(p)+'<strong>'+esc(label)+'</strong><small>'+positions+' places</small>',"model637:"+id,'aria-label="'+esc(label)+', '+positions+' places" '+(blocked?"disabled":""))+
     b(star,"fav731:"+id,'class="star731" aria-label="'+(isFav?"Retirer des favoris":"Ajouter aux favoris")+' · '+esc(label)+'" aria-pressed="'+isFav+'"')+'</div>';
   }).join("")+'</div></section>';
  }
 }
 const empty=tab==="fav"&&!fav.length;
 out.innerHTML=total?html:'<div class="empty731"><strong>'+(empty?'Tes modèles préférés':'Aucun résultat')+'</strong><p>'+(empty?'Dans Modèles, touche l’étoile d’une disposition pour la retrouver ici.':'Essaie une autre recherche ou affiche toutes les catégories.')+'</p>'+b(empty?"Voir les modèles":"Tout afficher","clear731")+'</div>';
 root.querySelector("#summary731").textContent=total+(tab==="saved"?" plan":" modèle")+(total===1?"":"s")+" · "+n+(n===1?" élève":" élèves");
}
function initCatalogue731(){
 const root=app.querySelector(".library731");if(!root)return;
 drawCatalog731();
 const query=root.querySelector("#search731");
 query.addEventListener("input",()=>{
  modal.text731=query.value;drawCatalog731();
  root.querySelector(".grid731").scrollTop=0
 });
 root.querySelector("#group731")?.addEventListener("change",e=>{modal.family731=e.target.value;drawCatalog731();root.querySelector(".grid731").scrollTop=0});
 const sc=root.querySelector(".grid731");
 sc.scrollTop=modal.y731||0;
 const side=root.querySelector(".families731");
 if(side)side.scrollTop=modal.side731||0;
}
function paper731(p){
 const n=s.codes.length,total=p.filter(x=>x===0).length,can=total>=n;
 const keys=p.map((_,j)=>{
  const i=navState64().boardBelow?p.length-j-1:j;
  return b(p[i]===0?"✓":"+","cell731:"+i,'aria-label="Ligne '+(Math.floor(j/7)+1)+', colonne '+(j%7+1)+'" aria-pressed="'+(p[i]===0)+'"');
 }).join("");
 const board='<div class="board637">Tableau</div>';
 return '<div class="free731"><section><p>Touche les cases pour ajouter ou retirer des tables. Les espaces vides formeront les allées.</p><div class="lines731">'+b("−","less731",'aria-label="Retirer la dernière rangée vide" '+(p.length<=7||p.slice(-7).includes(0)?"disabled":""))+'<strong>'+p.length/7+' rangée'+(p.length>7?'s':'')+'</strong>'+b("+","more731",'aria-label="Ajouter une rangée" '+(p.length>=84?"disabled":""))+'</div>'+
 '<p role="status">'+total+(total===1?' table':' tables')+' · '+(can?"Placement possible":(n-total)+" à ajouter")+'</p></section>'+
 '<div class="paper731">'+(navState64().boardBelow?"":board)+'<div>'+keys+'</div>'+(navState64().boardBelow?board:"")+'</div>'+
 '<footer>'+b("Catalogue","unpaper731")+b("Placer les élèves","fill731",'class="primary" '+(can?"":"disabled"))+'</footer></div>';
}
function enter731(){
 if(tab==="observer"&&!onHome47)return;
 pauseReplay(true);cancelDay();tab="observer";onHome47=false;students724=false;window.scrollTo(0,0);
}
function command731(a,v){
 const m=modal;
 if(m?.type!=="templates637")return false;
 const root=app.querySelector(".library731");
 const reset=()=>{m.y731=0;m.text731="";m.side731=0;m.family731="all"};
 if(a==="tab731"||a==="clear731"){
  m.tab731=a==="clear731"?"all":v;reset();
 }else if(a==="family731"){
  m.side731=root.querySelector(".families731").scrollTop;m.y731=0;m.family731=v;
 }else if(a==="pick731"){
  if(m.tab731==="saved"){pickPlan638(v);enter731()}
 }else if(a==="fav731"&&Object.hasOwn(styles637,v)){
  const a=fav731();
  try{localStorage.setItem(favKey731,JSON.stringify(a.includes(v)?a.filter(x=>x!==v):[...a,v]))}
  catch{root.querySelector("#summary731").textContent="Favoris indisponibles dans ce navigateur.";return true}
  drawCatalog731();
  const next=root.querySelector('[data-a="fav731:'+v+'"]')||root.querySelector('[data-a="tab731:fav"]');
  next?.focus({preventScroll:true});return true
 }else if(a==="model637"||a==="paper731"){
  if(blocked731())throw Error(blocked731());
  m.y731=root.querySelector(".grid731").scrollTop;m.side731=root.querySelector(".families731").scrollTop;
  if(a==="paper731")m.draft731=Array(7*Math.max(5,Math.ceil(s.codes.length/6))).fill(-1);
  else if(Object.hasOwn(styles637,v))modal={...makeModel637(v),back731:m};
 }else if(m.draft731){
  const p=m.draft731,i=Number(v);
  if(a==="cell731"&&Number.isInteger(i)&&i>=0&&i<p.length)p[i]=p[i]===0?-1:0;
  else if(a==="more731"&&p.length<84)p.push(...Array(7).fill(-1));
  else if(a==="less731"&&p.length>7&&!p.slice(-7).includes(0))p.splice(-7);
  else if(a==="unpaper731")delete m.draft731;
  else if(a==="fill731"&&p.filter(x=>x===0).length>=s.codes.length&&!blocked731()){
   const desks=p.slice(),base="Plan libre";let name=base,j=2;
   while(plansAvailable624(s).some(q=>planKey624(q.name)===planKey624(name)))name=base+" "+j++;
   modal={type:"model637",kind:"custom",name,desks,gaps637:{v:[],h:[]},boardBelow:!!navState64().boardBelow,rev:s.rev,back731:m};fill637(modal,"auto");
  }else return false;
 }else return false;
 draw();return true;
}
function zoneHelp45(m){
 const title=({roles:"Jouer · Observer · Arbitrer",duel:"Équipe A · Équipe B",relay:"Relais A à D",track:"Couloirs 1 à 6",studio:"Ateliers 1 à 3",work:"Pôles 1 à 4"})[m.kind];
 return title?'<p class="help45">'+title+'<br><small>Les allées séparent les zones. Le placement ne modifie aucun groupe du carnet.</small></p>':""
}
function path45(list,who){
 if(!who||!list.length)return "";
 const per=new Map();
 for(const {x,i} of list){const r=x.win638;if(!r.criterion)continue;
 if(!per.has(r.criterion))per.set(r.criterion,[]);
 per.get(r.criterion).push({r,i})}
 return [...per].filter(([,v])=>v.length>1).map(([name,v])=>'<details class="path45" open><summary>'+esc(name)+' · '+v.length+' observations</summary>'+v.slice(0,6).reverse().map(({r,i})=>'<button data-w="e'+i+'"><span>'+prettyDay(r.date).slice(0,5)+'</span><b>'+(r.qual?"Repère":r.tries?r.n+"/"+r.tries:r.n)+'</b><span>'+esc(r.help||"Appui non précisé")+'<small>'+esc(r.intent||"")+'</small></span></button>').join("")+(v.length>6?"<small>Six dernières observations</small>":"")+'</details>').join("")
}
function suite45(){
 const {wins,notes,pending,markers,clusters,total,due}=nextItems47();
 const live=s.live,windows=(live?.windows||[]).filter(w=>w.scene==="parole"&&!w.partial&&!w.interrupted60&&w.end!==null&&w.end>w.start);
 const heard=new Set((live?.events||[]).filter(e=>e.kind==="observation"&&!e.cancel&&windows.some(w=>w.id===e.w)).map(e=>e.p));
 const missing=s.codes.filter(c=>windows.some(w=>w.present.includes(c.id))&&!heard.has(c.id));
 const block=(label,icon,count,html,open=false)=>'<details class="fold47" '+(open?'open':'')+'><summary>'+ic(icon)+esc(label)+'<b>'+count+'</b></summary>'+html+'</details>';
 const people=s.codes.filter(c=>wins.some(x=>x.links[0].key==="eleve:"+c.id));
 const groups=groupList(s).filter(g=>g.members.some(id=>people.some(c=>c.id===id)));
 const noteRow=x=>b('<small>'+prettyDay(day(x.at))+' · '+esc(x.links.map(noteCaption634).join(" · ")||"Note libre")+'</small>'+esc(x.text.slice(0,104)),"memo45:"+x.id);
 const scope='<p class="muted">Ce suivi inclut toutes les dates du carnet.</p>';
 const trace=!!total?'':'<p class="empty47">Aucune reprise en attente. Marque une réussite « À reprendre » ou une note « À examiner » pour la retrouver ici.</p>';
 const items=(xs,render)=>xs.slice(0,10).map(render).join("");
 const n=markers.length+pending.length;
 return '<div class="follow47">'+scope+trace+
 (due.length?block("Groupes à revoir","codes",due.length,due.map(g=>b('<small>'+prettyDay(g.due48)+' · '+esc(g.name)+'</small>'+esc(g.criterion48||codeNames48(g.members))+'<em>Voir le bilan ›</em>',"readG48:"+g.id)).join(""),true):"")+
 (n?block("À compléter","pencil",n,markers.map(x=>b(esc(byId(x.p)?.name)+" · Repère de "+timeTxt(x.at),"profile:"+x.p)).join("")+
 (pending.length?b("Saisies en attente · "+pending.length,"pending47"):""),true):"")+
 (wins.length?block("Réussites à revoir","win47",wins.length,items(wins,x=>{
 const r=x.win638;
 return b('<small>'+esc(prettyDay(r.date)+" · "+(r.late?"Différé":"Direct")+" · "+(r.help||"Appui non précisé"))+'</small><b>'+esc(noteCaption634(x.links[0]))+'</b> · '+esc(r.criterion||x.text.slice(0,86)),"review45:"+x.id)
 })+(wins.length>10?b("Toutes les reprises","pins47"):""),true):"")+
 (notes.length?block("Notes à examiner","book",notes.length,items(notes,noteRow)+(notes.length>10?b("Toutes les notes marquées","noteReview47"):""),!wins.length):"")+
 (clusters.length?block("Groupes possibles","codes",clusters.length,'<p>Même critère à reprendre. Vérifie les besoins avant de former un groupe.</p>'+clusters.map(([name,ids],i)=>b('<small>'+esc([...ids].map(id=>byId(id).name).join(" · "))+'</small>'+esc(name)+'<em>Préparer le groupe ›</em>',"cluster47:"+i)).join("")):"")+
 (groups.length?block("Groupes concernés","codes",groups.length,groups.map(g=>b('<b>'+esc(g.name)+'</b> · '+esc(people.filter(c=>g.members.includes(c.id)).map(c=>c.name).join(", "))+'<em>Voir le bilan ›</em>',"readG48:"+g.id)).join("")):"")+
 (people.length?block("Historique des élèves concernés","radar",people.length,'<div class="chips47">'+people.map(c=>b(esc(c.name),"path45:"+c.id)).join("")+'</div>'):"")+
 (windows.length?block("Parole · séance ouverte","speech",missing.length,'<p>Présents sans prise de parole relevée sur les plages complètes du '+prettyDay(live.day)+'</p><div class="chips47">'+missing.map(c=>b(esc(c.name),"profile:"+c.id)).join("")+'</div>'):"")+
 '<details class="fold47"><summary>'+ic("journal")+'Retrouver une saisie</summary>'+b("Journal des réussites","journal38")+b("Mes notes","notes634")+'</details></div>'
}
function placeOrder637(mode){
 const order=navState64().desks.filter(id=>id>0);
 if(mode==="group")return arrange(s,order,"groups").flatMap(g=>g.ids);
 if(mode==="shuffle"){for(let j=order.length-1;j>0;j--){const i=Math.floor(Math.random()*(j+1));[order[i],order[j]]=[order[j],order[i]]}return order}
 if(mode!=="mix")return order;
 const levels=["CE1","CE2",""].map(v=>order.filter(id=>byId(id).level===v));
 if(levels[1].length>levels[0].length)[levels[0],levels[1]]=[levels[1],levels[0]];
 const ids=[];
 while(levels[0].length||levels[1].length)for(const a of levels.slice(0,2))if(a.length)ids.push(a.shift());
 return ids.concat(levels[2]);
}
function fill637(m,mode,keep=false){
 const order=placeOrder637(mode).filter(id=>!keep||!m.desks.includes(id));
 const spots=m.desks.map((v,i)=>i).filter(i=>m.desks[i]>=0&&(!keep||!m.desks[i]));
 if(zones45[m.kind]){
 const zone=i=>m.gaps637.v.filter(k=>i%7>=k).length;
 spots.sort((a,b)=>zone(a)-zone(b)||a-b)
 }
 for(const i of spots)m.desks[i]=mode==="manual"?0:order.shift()||0;
 m.mode=mode;m.chosen=-1;m.next=0;
}
function makeModel637(kind){
 const base=styles637[kind],names=plansAvailable624(s).map(p=>planKey624(p.name));
 let name=base,i=2;
 while(names.includes(planKey624(name)))name=base+" "+(i++);
 const m={type:"model637",kind,name,...layout637(kind,s.codes.length),boardBelow:!!navState64().boardBelow,rev:s.rev};
 fill637(m,"auto");return m;
}
function openGaps637(from){
 const p=from||s;
 return {type:"gaps637",from,desks:p.desks.slice(),gaps637:gaps637(p),boardBelow:!!p.boardBelow,rev:s.rev};
}
function modelGrid637(m,interactive){
 const g=gaps637(m,true),board='<div class="board637">Tableau</div>',last=m.desks.length-1;
 const cells=m.desks.map((_,j)=>{
  const idx=m.boardBelow?last-j:j,id=m.desks[idx],person=id>0?byId(id):null;
  const before=(! (j%7)&&g.h.includes(j/7)?'<i style="grid-column:1/-1;height:5px"></i>':"")+(g.v.includes(j%7)?"<i></i>":"");
  const code=person?esc(person.name):"+";
  return before+(id<0?"<i></i>":interactive?
    b(code,"seat637:"+idx,'aria-label="'+(person?code+(person.level?", "+person.level:""):"Table libre")+', rangée '+(Math.floor(j/7)+1)+', colonne '+(j%7+1)+'" aria-pressed="'+(m.chosen===idx)+'" class="'+(person?"":"vac637")+'"'):
    '<span class="desk637">'+(person?code:"·")+'</span>');
 }).join("");
 return '<div class="room637">'+(m.boardBelow?"":board)+'<div class="grid637" style="grid-template-columns:'+cols637(g,g.v.length>2?"2px":"5px")+'">'+cells+'</div>'+(m.boardBelow?board:"")+'</div>';
}
function workModel637(m){
 const free=s.codes.filter(c=>!m.desks.includes(c.id)),mix=["CE1","CE2"].every(k=>s.codes.some(c=>c.level===k));
 const modes=[["auto","Ordre actuel"],...(mix?[["mix","Alterner CE1 et CE2"]]:[]),...(groupList(s).length?[["group","Par groupes du carnet"]]:[]),["shuffle","Tirage au sort"],["manual","À la main"]];
 const manual=m.mode==="manual",src=m.chosen>=0?byId(m.desks[m.chosen]):null;
 const hint=src?esc(src.name)+" · touche sa destination"+(manual?" ou retouche son code pour le retirer.":"."):
  free.length?"Choisis une table libre (+).":m.mode==="mix"?"Alternance par niveau tant que possible. Touche deux codes pour les échanger.":"Touche un code puis sa destination pour ajuster les places.";
 return '<div class="studio637"><div class="setup637"><label>Nom du plan<input id="nameModel637" maxlength="36" value="'+esc(m.name)+'"></label>'+
 '<label>Placement<select id="order637">'+modes.map(([k,t])=>'<option value="'+k+'" '+(m.mode===k?'selected':'')+'>'+t+'</option>').join("")+'</select></label></div>'+
 (free.length?'<div class="pick637"><label>Encore '+free.length+' à placer<select id="pupil637">'+free.map(c=>'<option value="'+c.id+'" '+(m.next===c.id?'selected':'')+'>'+esc(c.name)+(c.level?' · '+c.level:'')+'</option>').join("")+'</select></label>'+b("Compléter","fill637")+'</div>':"")+
 '<p class="muted" role="status">'+hint+'</p>'+zoneHelp45(m)+modelGrid637(m,true)+b("Proposer un autre placement","shuffle45",'class="back637"')+
 '<div class="tools637">'+b("Allées et espaces","gaps637")+b(m.kind==="custom"?"Modifier le dessin":"Changer de modèle","templates637")+'</div>'+
 '<p class="muted">'+(navScreen64()?"Créé en Différé. Le plan du Direct reste inchangé.":"Le nouveau plan sera affiché. Tu pourras revenir au précédent.")+'</p></div>';
}
function workGaps637(m){
 const g=gaps637(m,true);
 const picks=(key,number,label)=>number<2?"":'<fieldset><legend>'+label+'</legend><div class="picks637">'+Array.from({length:number-1},(_,i)=>b((i+1)+" | "+(i+2),"gap637:"+key+(i+1),'aria-pressed="'+g[key].includes(i+1)+'" aria-label="'+label+' entre '+(i+1)+' et '+(i+2)+'"')).join("")+'</div></fieldset>';
 return '<div class="studio637"><p class="muted">Touche un intervalle pour ajouter ou retirer une allée. Les numéros suivent l’écran, de gauche à droite et de haut en bas.</p>'+modelGrid637(m,false)+picks("v",7,"Colonnes")+picks("h",m.desks.length/7,"Rangées")+'<div class="tools637">'+b("Sans allée","noGap637")+b("Annuler","backGap637")+'</div></div>';
}

function previewClass637({codes,plans}){
 const lookup=new Map(codes.map(c=>[c.id,c]));
 return plans.map((p,index)=>{
  const gaps=gaps637(p,true);
  const board='<div class="board637">Tableau</div>';
  const grid=(p.boardBelow?p.desks.slice().reverse():p.desks).map((id,i)=>{
   const c=lookup.get(id);
   return (i%7===0&&gaps.h.includes(i/7)?'<div style="grid-column:1/-1;height:3px"></div>':'')+(gaps.v.includes(i%7)?'<span></span>':'')+
    (c?'<span class="desk637">'+esc(c.name)+'</span>':id===0?'<span class="desk637 empty637" aria-label="Table vide">·</span>':'<span></span>');
  }).join("");
  return '<section class="mini637"><strong>'+esc(p.name)+'</strong>'+(!index&&plans.length>1?' · principal':'')+
    (p.boardBelow?"":board)+'<div class="grid637" style="grid-template-columns:'+cols637(gaps,"5px")+'">'+grid+'</div>'+(p.boardBelow?board:"")+'</section>';
 }).join("");
}
function thumbnail638(p){
 if(p.free750)return tiny750(p);
 const gaps=gaps637(p,true),rows=p.desks.length/7;
 const w=70+gaps.v.length*5,h=rows*9+gaps.h.length*5;
 const cells=(p.boardBelow?p.desks.slice().reverse():p.desks).map((id,i)=>{
  if(id<0)return "";
  const c=i%7,r=Math.floor(i/7),x=c*10+gaps.v.filter(n=>c>=n).length*5+1,y=r*9+gaps.h.filter(n=>r>=n).length*5+1;
  return '<rect x="'+x+'" y="'+y+'" width="8" height="7" rx="1.5" '+(id===0?'fill="none" stroke="currentColor" opacity=".55"':'fill="currentColor"')+'/>';
 }).join("");
 return '<svg aria-hidden="true" focusable="false" viewBox="0 0 '+w+' '+h+'">'+cells+'</svg>';
}
function quickList638(){
 const late=navScreen64(),id=late&&nav64.plan624||planSet624(s).id;
 const list=sorted45(),hint=list.length===1?"Tu as un seul plan. Tu peux en créer un dans Plans du carnet.":late?"Seul le plan du Différé change.":current(s)?"Le Direct continue dans la même séance.":s.live?"La séance reste en pause.":"Les élèves gardent leurs relevés.";
 const cards=list.map(q=>{
  const active=q.id===id;
  return b(thumbnail638(active&&late?{...q,boardBelow:nav64.boardBelow}:q)+'<span>'+(q.id===s.star45?'★ ':'')+esc(q.name)+'</span>'+(active?'<i aria-hidden="true">✓</i>':""),"quickPlan638:"+q.id,'aria-pressed="'+active+'" aria-label="'+esc(q.name+(active?", affiché":""))+'"');
 }).join("");
 return '<div class="qList638">'+cards+'</div><p class="muted hint638">'+hint+'</p>'+(!late&&!current(s)?b("Placement libre","free750",'class="back637"'):"")+b("Plans du carnet","plans624",'class="back637"');
}
function pickPlan638(id){
 if(navState64().place!=="classe"){msg("","Reviens au lieu Classe pour changer de plan.");return;}
 const p=planSet624(s),q=plansAvailable624(s).find(x=>x.id===id);
 if(!q)throw Error("Plan introuvable.");
 if(navScreen64()){
  if(id!==(nav64.plan624||p.id))nav64.boardBelow=!!q.boardBelow;
  nav64.plan624=id;nav64.mode="plan";nav64.order="";nav64.full=true;rememberLateView623();
 }else{
  if(id!==p.id||s.mode!=="plan"&&!current(s)){
   mutate(n=>{
    const t=tick(n);
    const ongoing=split(n,t);
    choosePlan624(n,id);n.mode="plan";
    if(ongoing)openWindow(n,t);
   },false);
   resetPlanEdit624();
  }
  if(s.free750)edit=false;
  if(s.place==="classe"){fullPlanInFocus=true;allPlanOverride=true;}
  else msg("« "+q.name+" » sera affiché dans le lieu Classe.");
 }
 modal=null;
}

function actorRead48(x){return Number(x.links?.find(l=>l.key.startsWith("eleve:"))?.key.slice(6))}
function indexRead48(sessions,notes){
 const events=new Map(),windows=new Map(),bySession=new Map(),need=new Set(notes.map(x=>x.win638?.event).filter(Boolean));
 const add=(map,key,item)=>map.set(key,map.has(key)?null:item);
 for(const z of sessions){
  add(bySession,z.day+"|"+z.id,z);
  const local=new Map();
  for(const w of z.windows){
   local.set(w.id,w);add(windows,z.day+"|"+z.id+"|"+w.id,{w,z});
  }
  if(need.size)for(const e of z.events){
   if(!need.has(e.id)||e.kind!=="observation"||!local.has(e.w))continue;
   add(events,z.day+"|"+e.id+"|"+e.p,{e,z,w:local.get(e.w)});
  }
 }
 return {events,windows,bySession}
}
function boundRead48(x,id,index){
 const r=x.win638,date=r?r.date:day(x.at),sid=r?r.session47:x.session47,wid=r?r.window47:x.window47,group=r?r.group:x.group47;
 if(r?.cancelled||!Number.isSafeInteger(id)||id<1)return null;
 const link=r?.event?index.events.get(date+"|"+r.event+"|"+id):sid&&wid&&index.windows.get(date+"|"+sid+"|"+wid);
 if(!link||link.e?.cancel||link.e&&link.w.scene!=="parole"||!link.w.present.includes(id)||sid&&sid!==link.z.id||wid&&wid!==link.w.id)return null;
 if(group&&link.w.cohortId&&group!==link.w.cohortId)return null;
 return link
}
function explicitRead48(r,id){
 const snap=r?.group48;
 return !!snap&&!r.late&&!r.cancelled&&!r.event&&!r.window47&&(!r.group||r.group===snap.id)&&
  Array.isArray(snap.present)&&snap.present.includes(id)&&Array.isArray(snap.planned48)&&snap.planned48.includes(id)?snap:null
}
function readGroup48(id){
 if(!groupList(s).some(g=>g.id===id)||pending&&pending.type!=="day"||demoReport631)return;
 cancelDay();
 modal={type:"scopeRead48",id,run:s.run,members:false,history:[],limit:20};
 const outside=s.live&&notesOf634().some(x=>x.win638&&!x.win638.session47&&x.win638.date===day()&&explicitRead48(x.win638,actorRead48(x))?.id===id);
 actionRead48(s.live&&!outside?"live":availableLab48()&&!outside&&!days.some(d=>Date.parse(d)>=Date.parse(day())-6*86400000)?"year":"7")
}
function actionRead48(v){
 const m=modal;if(!m||m.type!=="scopeRead48"||m.run!==s.run)return;
 if(v==="members"||v==="group"){m.members=v==="members";m.limit=20;draw();return}
 if(v==="more"){m.limit+=30;draw();return}
 if(v==="refresh")v=m.span;
 if(!["live","7","30","custom","year"].includes(v))return;
 let from,to;
 if(v==="year"){if(!availableLab48())return;const p=periods69();from=p[0].from;to=p[4].to}
 else if(v==="custom"){
  from=app.querySelector("#fromRead48")?.value;to=app.querySelector("#toRead48")?.value;
  if(!agendaDate63(from)||!agendaDate63(to)||from>to||to>day()||Date.parse(to)-Date.parse(from)>366*86400000){
   const el=app.querySelector("#warnRead48");if(el)el.textContent="Choisis des dates valides sur un an maximum, jusqu’à aujourd’hui.";return
  }
 }else if(v==="live"){if(!s.live)return;from=to=s.live.day}
 else{to=day();from=new Date(Date.parse(to)-(Number(v)-1)*86400000).toISOString().slice(0,10)}
 if(pending?.scopeRead48)cancelDay();
 Object.assign(m,{span:v,from,to,history:[],loading:false,err:false,limit:20});
 if(v==="live"){draw();return}
 if(!BOOT.native){m.history=demoSessions.filter(z=>from<=z.day&&z.day<=to);draw();return}
 if(!days.some(d=>from<=d&&d<=to)){draw();return}
 m.loading=true;
 const id=++njob;
 pending={id,type:"day",d:to,range69:{from,to},scopeRead48:true};
 dayTimer=setTimeout(()=>{if(pending?.id===id)finishRead48({error:true})},16000);
 ixNotify634();draw()
}
function finishRead48(d){
 cancelDay();
 if(modal?.type!=="scopeRead48"||modal.run!==s.run)return;
 modal.loading=false;
 modal.err=!!d.error||!Array.isArray(d.rangePast69);
 modal.history=modal.err?[]:d.rangePast69.filter(z=>z.day>=modal.from&&z.day<=modal.to);
 draw()
}
function analyzeRead48(m,g){
 const all=m.members,member=new Set(g.members);
 const live=s.live&&s.live.day>=m.from&&s.live.day<=m.to?s.live:null;
 const rec=reportRecords630([...m.history.filter(z=>!live||z.id!==live.id||z.day!==live.day),...(live?[live]:[])]);
 const names=new Map(),actors=new Map(),windows=[],tot=[0,0,0],late=[0,0,0],touched=[0,0,0],wins=[0,0],point=[0,0,0],collect=[0,0,0],nownames=new Map(s.codes.map(c=>[c.id,c.name]));
 const get=id=>{
  if(!actors.has(id))actors.set(id,{id,d:[0,0,0],p:[0,0,0],l:[0,0,0],q:[0,0,0],wins:[0,0],side:[0,0,0],planned:0,count:0,files:[]});
  return actors.get(id)
 };
 if(all)for(const id of member)get(id);
 let free=0,uncertain=0,ongoing=0,changed=false;
 for(const z of rec){
  for(const c of z.codes)names.set(c.id,c.name);
  const kept=new Map();
  for(const w of z.windows){
   if(!all&&w.cohortId!==g.id)continue;
   const roster=all?w.present.filter(id=>member.has(id)):w.present;
   if(all&&!roster.length)continue;
   const k=K.indexOf(w.scene);if(k<0)continue;
   if(!all&&Array.isArray(w.planned48)){
    for(const id of w.planned48)get(id).planned++;
    if(w.planned48.length!==member.size||w.planned48.some(id=>!member.has(id)))changed=true
   }
   for(const id of roster){
    const row=get(id);row.p[k]++;row.count++;
    if(!member.has(id))changed=true
   }
   if(w.partial||w.interrupted60)uncertain++;
   if(w.end===null)ongoing++;
   const item={w,k,z,roster,n:0};
   windows.push(item);kept.set(w.id,item)
  }
  for(const e of z.events){
   if(e.kind!=="observation"||e.cancel)continue;
   const item=kept.get(e.w);if(!item)continue;
   if(e.p===null){if(!all)collect[item.k]++;continue}
   if(!item.roster.includes(e.p))continue;
   get(e.p).d[item.k]++;tot[item.k]++;item.n++
  }
  if(all)for(const d of z.deferred||[]){
   const k=K.indexOf(d.scene);if(k<0)continue;
   for(const [id,n] of d.values)if(member.has(id)){
    const a=get(id);a.l[k]+=n;a.q[k]++;late[k]+=n;touched[k]++
   }
  }
 }
 const notes=notesOf634().filter(x=>{if(!x.win638&&!K.includes(x.side642))return false;
  const d=x.win638?.date||day(x.at);return d>=m.from&&d<=m.to});
 const index=indexRead48(rec,notes);
 for(const x of notes){
  const r=x.win638,id=actorRead48(x);
  if(!id||r?.cancelled||all&&!member.has(id))continue;
  const target=boundRead48(x,id,index),snap=explicitRead48(r,id);
  if(!all&&target?.w?.cohortId!==g.id&&snap?.id!==g.id)continue;
  if(!target&&(r?.event||r?.window47||x.window47))continue;
  if(m.span==="live"&&(!live||(target?.z.id||r?.session47||x.session47)!==live.id))continue;
  if(r){
   if(snap){
    free++;
    if(!all&&(snap.planned48.length!==member.size||snap.planned48.some(i=>!member.has(i))))changed=true
   }
   const a=get(id),i=r.late?1:0;
   wins[i]++;a.wins[i]++;a.files.push(x)
  }else{
   const i=K.indexOf(x.side642);point[i]++;get(id).side[i]++
  }
 }
 const normalize=t=>String(t||"").normalize("NFC").trim().replace(/\s+/g," ").toLocaleLowerCase("fr");
 const rows=[...actors.values()];
 for(const a of rows){
  a.name=nownames.get(a.id)||names.get(a.id)||"Code ancien";
  a.left=!member.has(a.id);
  a.focus=a.files.filter(x=>!g.criterion48||normalize(x.win638.criterion)===normalize(g.criterion48)).sort((x,y)=>y.win638.date.localeCompare(x.win638.date)||y.at-x.at)
 }
 rows.sort((a,b)=>a.left-b.left||collate.compare(a.name,b.name));
 windows.sort((a,b)=>b.w.start-a.w.start);
 return {rows,free,tot,point,collect,late,touched,wins,windows,changed,uncertain,ongoing,names,nownames}
}

function panelRead48(m){
 const g=groupList(s).find(t=>t.id===m.id);
 if(!g||m.run!==s.run)return "<p>Groupe indisponible. Rouvre la liste.</p>";
 const all=m.members;
 const toggle=(v,t,yes)=>b(t,"read48:"+v,'aria-pressed="'+!!yes+'"');
 const pretty=(d)=>prettyDay(d).slice(0,5);
 const date=m.from===m.to?prettyDay(m.from):prettyDay(m.from)+" – "+prettyDay(m.to);
 const top='<section class="paneRead48"><div class="scopeTools50"><div class="topRead48"><strong>'+esc(g.name)+'</strong><span>'+g.members.length+' él. · '+date+'</span></div>'+
  '<div class="switchRead48">'+toggle("group","Plages de ce groupe",!all)+toggle("members","Membres actuels, toutes observations",all)+'</div>'+
  '<div class="periodRead48">'+(s.live?toggle("live","Séance",m.span==="live"):"")+toggle("7","7 jours",m.span==="7")+toggle("30","30 jours",m.span==="30")+(availableLab48()?toggle("year","Année",m.span==="year"):"")+'</div>'+
  '<details class="filterRead48"><summary>'+(m.span==="custom"?"Changer les dates":"Autres dates")+'</summary><div class="pairRead48"><label>Du<input id="fromRead48" type="date" max="'+day()+'" value="'+m.from+'"></label><label>Au<input id="toRead48" type="date" max="'+day()+'" value="'+m.to+'"></label></div>'+b("Voir la période","read48:custom")+'<p id="warnRead48" role="alert"></p></details>';
 const frame50=top+'</div>';
 if(m.loading)return frame50+'<p role="status">Lecture des archives…</p></section>';
 if(m.err)return frame50+'<p role="alert">Archives indisponibles. Les totaux sont masqués.</p>'+b("Réessayer","read48:refresh")+'</section>';
 const result=analyzeRead48(m,g),{rows,tot,point,collect,late,touched,wins,windows,changed,uncertain,ongoing}=result;
 const observed=rows.filter(a=>a.count),interactions=observed.filter(a=>a.d.some(Boolean)),n=observed.length;
 const listIds=ids=>ids.map(id=>esc(result.nownames.get(id)||result.names.get(id)||"Ancien code")).join(" · ");
 const note=all?"Tous les contextes des élèves qui composent le groupe aujourd’hui. Les anciens membres sont exclus.":"Plages du groupe avec les présences de l’époque. Les fiches hors plage sont signalées à part.";
 const gap=m.span!=="live"&&(s.archiveGaps621||[]).some(a=>a.day>=m.from&&a.day<=m.to);
 const info='<p class="hintRead48">'+note+'</p>'+(gap?'<p class="report-caution">Des archives manquent. Résultats partiels.</p>':"")+
  (changed?'<p class="noteRead48">La composition a changé. Les anciens membres figurent avec leurs relevés de l’époque.</p>':"");
 const summary='<section class="numbersRead48"><h3>Direct · '+windows.length+' plage'+(windows.length===1?"":"s")+'</h3>'+
  (n?'<p><b>'+interactions.length+' sur '+n+'</b> présents avec au moins un relevé individuel</p>':'<p>Aucune présence relevée dans ce périmètre.</p>')+
  K.map((k,i)=>{
   const eligible=rows.filter(a=>a.p[i]).length,seen=rows.filter(a=>a.d[i]).length;
   return '<div class="meterRead48"><span>'+esc(obsName(k))+'</span><i aria-hidden="true"><em style="width:'+(eligible?100*seen/eligible:0)+'%;background:'+color(k)+'"></em></i><b aria-label="'+seen+' sur '+eligible+' présents">'+(eligible?seen+' / '+eligible:'—')+'</b></div>'
  }).join("")+
  ((uncertain||ongoing)?'<p class="hintRead48">Inclus · '+[ongoing?ongoing+' en cours':"",uncertain?uncertain+' partielles ou interrompues':""].filter(Boolean).join(" · ")+'</p>':"")+'</section>';
 const numLine=(label,counts,has)=>'<div class="rowRead48"><span>'+label+'</span>'+K.map((_,i)=>'<b>'+(has[i]?counts[i]:"—")+'</b>').join("")+'</div>';
 const headers='<div class="rowRead48 headRead48"><b>Relevés</b><span>Parole</span><span>Aide</span><span>Rappel</span></div>';
 const directSeen=K.map((_,i)=>rows.some(a=>a.p[i]));
 const totals='<section class="tableRead48">'+headers+numLine("Direct",tot,directSeen)+
  (all?numLine("Différé",late,touched):"")+(point.some(Boolean)?numLine("Ponctuel",point,point):"")+(collect.some(Boolean)?numLine("Collectif",collect,collect):"")+'</section>'+
  '<p class="hintRead48">'+(all?"Relevés individuels uniquement. Les lignes restent séparées.":"Les compteurs différés sans plage identifiée figurent dans « Membres actuels ».")+'</p>';
 const focus=!!g.criterion48;
 const hasFocus=rows.filter(a=>a.focus.length).length;
 const noFile=focus?g.members.filter(id=>!rows.some(a=>a.id===id&&a.focus.length)):[];
 const winTitle='<section class="focusRead48"><h3>Fiches réussite · tous critères</h3><div class="pairRead48"><span>Direct <b>'+wins[0]+'</b></span><span>Différé <b>'+wins[1]+'</b></span></div>'+
  (result.free?'<p class="hintRead48">Dont '+result.free+' fiche'+(result.free===1?' de groupe saisie':'s de groupe saisies')+' hors plage.</p>':"")+
  (focus?'<p>Critère actuel · <b>'+esc(g.criterion48)+'</b></p><p>'+hasFocus+' élève'+(hasFocus===1?"":"s")+' avec une fiche pour ce libellé.</p>':"")+
  (noFile.length?'<details><summary>Sans fiche pour ce critère · '+noFile.length+'</summary><p>Membres actuels sans fiche dans cette sélection, y compris les absents.</p><b>'+listIds(noFile)+'</b></details>':"")+
  (g.due48&&agendaDate63(g.due48)?'<p>À revoir le '+prettyDay(g.due48)+'</p>':"")+'</section>';
 const lineWin=x=>{
  const r=x.win638;
  return '<p>'+prettyDay(r.date)+' · '+(r.late?"Différé":r.group48&&!r.event&&!r.window47?"Direct hors plage":"Direct")+' · '+esc(r.criterion||"Libre")+'<br><b>'+(r.qual?"Repère qualitatif":r.tries?r.n+" sur "+r.tries:r.n+(r.n===1?" réussite":" réussites"))+'</b> · '+esc(r.help||"Appui non précisé")+(r.pin?" · À reprendre":"")+'</p>'
 };
 const actors=rows.map(a=>{
  const file=a.focus[0]?.win638;
  const note=a.count===0?(a.planned?"Prévu, jamais présent":"Sans plage en direct"):a.d.some(Boolean)?a.count+" plage"+(a.count===1?"":"s"):"Présent sans relevé";
  const evidence=file?(pretty(file.date)+" · "+(file.help||"Appui non précisé")):focus?"Aucune fiche pour ce critère":"Aucune fiche réussite";
  return '<details class="actorRead48"><summary><b>'+esc(a.name)+(a.left?' · ancien membre':'')+'</b> · '+note+'<span>'+esc(evidence)+'</span></summary>'+
    '<div class="tableRead48">'+headers+numLine("Direct",a.d,a.p)+(all?numLine("Différé",a.l,a.q):"")+(a.side.some(Boolean)?numLine("Ponctuel",a.side,a.side):"")+'</div>'+
    '<p>Fiches · '+a.wins[0]+' direct, '+a.wins[1]+' différé</p>'+a.focus.slice(0,4).map(lineWin).join("")+(a.focus.length>4?'<small>Quatre dernières fiches affichées.</small>':"")+'</details>'
 }).join("");
 const history=windows.length?'<details class="historyRead48"'+(m.limit>20?' open':'')+'><summary>Détail des plages · '+windows.length+'</summary>'+
  windows.slice(0,m.limit).map(({w,z,roster,n})=>'<p><b>'+esc([pretty(z.day),timeTxt(w.start),obsName(w.scene),w.activity||w.discipline].filter(Boolean).join(" · "))+'</b><br>'+esc(w.groupName||"Classe entière")+' · '+n+' relevé'+(n===1?"":"s")+'<br>Présents · '+(listIds(roster)||"Aucun")+
   (!all&&Array.isArray(w.planned48)&&w.planned48.some(id=>!roster.includes(id))?'<br>Prévus non présents · '+listIds(w.planned48.filter(id=>!roster.includes(id))):"")+'</p>').join("")+
   (windows.length>m.limit?b("Afficher davantage","read48:more"):"")+'</details>':"";
 return frame50+'<div class="scopeResults50">'+info+summary+totals+winTitle+
   (rows.length?'<h3>Par élève</h3><p class="hintRead48">Appui de la dernière fiche'+(focus?" pour le critère":"")+'. Ouvre un code pour lire les relevés. Un tiret indique une valeur non observée.</p>'+actors:"")+
   history+'<details><summary>Règles de lecture</summary><p>Les barres comptent des élèves distincts avec un relevé individuel parmi les présents de chaque type. Les compteurs, les relevés ponctuels et les fiches restent distincts. Aucune maîtrise n’est déduite.</p><p>'+
   (all?"Toutes les fiches des membres actuels sur les dates choisies. En mode Séance, seules les fiches liées à cette séance sont retenues.":"Les fiches sont liées à une plage par un événement ou par les références de la séance et de la plage. Hors plage, seules les fiches directes portant le groupe et ses présences sont retenues. Sans référence de séance, elles figurent uniquement dans une période datée.")+'</p></details>'+
   b("Réobserver ce groupe","go48:"+g.id,'class="primary againRead48"')+'</div></section>'
}


function availableLab48(){return !!(trial&&s.annual48&&!demoReport631&&periods69().length>=5)}
function openLab48(){
 if(!availableLab48()||note634||pending&&!pending.labRead48)return;
 pauseReplay();cancelDay();
 const p=periods69().slice(0,5),from=p[0].from,to=p[4].to;
 const m=modal={type:"labRead48",run:s.run,p,from,to,student:0,subject:"",kind:"parole",slot:-1,loading:true};
 if(!BOOT.native){finishLab48({rangePast69:demoSessions});return}
 const id=++njob;
 pending={id,type:"day",d:to,range69:{from,to},labRead48:true};
 dayTimer=setTimeout(()=>{if(pending?.id===id)finishLab48({error:true})},16000);
 ixNotify634();draw()
}
function finishLab48(d){
 cancelDay();
 const m=modal;
 if(!availableLab48()||m?.type!=="labRead48"||m.run!==s.run)return;
 m.loading=false;
 const rows=d.rangePast69;
 if(d.error||!Array.isArray(rows)||!rows.length){m.error=true;draw();return}
 const slot=day=>m.p.findIndex(p=>day>=p.from&&day<=p.to);
 const seen=new Set(),periods=m.p.map(()=>({lessons:0,windows:[],sheets:[],late:[],attendance:[]}));
 const disciplines=new Set();const subjects=new Set();
 const course=name=>{if(name)disciplines.add(name);return name||""};
 const subject=name=>{if(name)subjects.add(name);return name||""};
 for(const z of rows){
  const at=slot(z.day);if(at<0||seen.has(z.day+"|"+z.id))continue;
  const group=periods[at],idx=new Map();
  group.lessons++;seen.add(z.day+"|"+z.id);
  if(Array.isArray(z.absent48))group.attendance.push({absent:z.absent48,roster:z.codes.map(c=>c.id)});
  for(const w of z.windows){
   if(!K.includes(w.scene))continue;
   const obj={kind:w.scene,subject:subject(w.activity),course:course(w.discipline),present:w.present,events:[],small:!!w.cohortId&&w.cohortId!=="tous",partial:w.partial||w.interrupted60||!(w.end>w.start)};
   group.windows.push(obj);idx.set(w.id,obj)
  }
  for(const e of z.events){
   const w=idx.get(e.w);
   if(w&&e.kind==="observation"&&!e.cancel&&e.p!=null&&w.present.includes(e.p))w.events.push(e.p)
  }
  for(const d of z.deferred||[]){
   if(K.includes(d.scene))group.late.push({kind:d.scene,subject:subject(d.activity),course:course(d.discipline),values:d.values})
  }
 }
 const notes=notesOf634().filter(x=>x.win638&&!x.win638.cancelled&&slot(x.win638.date)>=0),index=indexRead48(rows,notes);
 for(const x of notes){
  const r=x.win638,pid=actorRead48(x),w=boundRead48(x,pid,index)?.w;
  if(!pid||!w&&(r.event||r.window47))continue;
  periods[slot(r.date)].sheets.push({pid,subject:subject(w?.activity||r.activity),course:course(w?.discipline),r})
 }
 m.disciplines=[...disciplines].sort((a,b)=>a.localeCompare(b,"fr"));m.subjects=[...subjects].sort((a,b)=>a.localeCompare(b,"fr"));
 m.periods=periods;m.lessons=seen.size;m.check48=auditLab48(periods);
 m.gap=periods.some(p=>!p.lessons)||(s.archiveGaps621||[]).some(a=>slot(a.day)>=0);
 draw()
}
function filterLab48(el){
 const m=modal;
 if(!m.periods)return;
 if(el.dataset.lab48==="student"){
  const n=Number(el.value);
  if(n&&!byId(n))return;
  m.student=n
 }else if(el.dataset.lab48==="subject")m.subject=el.value.startsWith("d")?"d:"+m.disciplines[Number(el.value.slice(1))]:m.subjects[Number(el.value)]||"";
 else return;
 draw()
}
function actionLab48(key){
 const m=modal;
 if(key==="retry"){openLab48();return}
 if(!m.periods||!availableLab48()||m.run!==s.run)return;
 if(key==="report"){
  const period=m.p[m.slot]||{from:m.from,to:m.to,label:"Année fictive"};
  if(period.to>day())return;
  cancelDay();modal=null;onHome47=false;tab="bilan";firstBilan69=false;
  pauseReplay(true);attendance=edit=false;profileWeek=false;starLens47=false;
  if(!hasDraft630(profileReturn?.modal))profileReturn=null;
  reportView=m.student?"profil":"synthese";
  if(m.student){profilePupil=m.student;profileScene=m.kind==="win"?"all":m.kind;profilePane69="table"}
  const mode=navigate63?"late":"direct";lastBilanMode64=mode;reportModes64[mode]=reportView;
  unavailable633=false;window.scrollTo?.(0,0);setRange69(period.from,period.to,period.label);
  return
 }
 if(key.startsWith("x")&&[1,7,11,12,15].includes(+key.slice(1))){
  const id=+key.slice(1);if(!byId(id))return;
  m.student=id;m.slot=id===12||id===7?2:-1;m.kind=id===15?"win":"parole";
  m.subject=id===7?"Atelier de lecture":[1,11].includes(id)?"d:Français":"";
  m.guided=true
 }
 else if([...K,"win"].includes(key))m.kind=key;
 else if(/^[0-4]$/.test(key))m.slot=m.slot===Number(key)?-1:Number(key);
 else if(key==="all")m.slot=-1;
 else if(key==="clear"){m.guided=true;m.slot=-1;m.student=0;m.subject="";m.kind="parole"}
 else return;
 draw()
}

// Les totaux de référence viennent d’un comptage indépendant du jeu initial.
// Recalcul sur les archives locales, sur les cinq périodes, indépendamment des filtres.
function auditLab48(periods){
 const refs=[[28,19,489,0,81,13,55,0,60,3,54,3,0,4],[28,20,463,0,73,14,53,0,60,3,52,3,0,4],[24,28,383,0,62,12,36,0,52,3,55,2,0,4],[24,11,500,0,53,12,29,0,52,3,60,2,0,2],[40,27,876,0,82,21,38,0,86,5,107,4,0,12]];
 const names=["Séances","Absences cumulées","Parole · direct","Parole · différé","Aide · direct","Aide · différé","Rappel · direct","Rappel · différé","Fiches · direct","Repères qualitatifs · direct","Réussites chiffrées · direct","Fiches · différé","Repères qualitatifs · différé","Réussites chiffrées · différé"];
 const differences=[];
 const data=periods.map((q,i)=>{
  const stat=kind=>statsLab48({student:0,subject:"",kind},q);
  const x=stat("parole"),values=[q.lessons,x.absent,x.counts.parole,x.late,x.counts.aide,stat("aide").late,x.counts.rappel,stat("rappel").late];
  for(const late of [false,true]){
   const rows=q.sheets.filter(t=>!!t.r.late===late);
   values.push(rows.length,rows.filter(t=>t.r.qual).length,rows.reduce((n,t)=>n+(!t.r.qual&&Number.isInteger(t.r.n)?t.r.n:0),0))
  }
  values.forEach((v,j)=>{if(v!==refs[i][j])differences.push("P"+(i+1)+" · "+names[j]+" · "+v+" au lieu de "+refs[i][j])});
  return values
 });
 const n=differences.length;
 return '<details class="labrules48 auditLab48"><summary>Contrôle de l’année · '+(n?n+' écart'+(n>1?'s':''):'70 / 70')+'</summary>'+
 '<p>Les 14 totaux de chaque période sont comparés à ceux du scénario initial, pour toute la classe. Les filtres ne changent pas ce contrôle. Un ajout ou une correction dans l’essai peut expliquer un écart.</p>'+
 (n?'<ul>'+differences.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul>':'<p>Les 70 totaux concordent.</p>')+
 '<div class="auditTable48">'+names.map((label,j)=>'<div><b>'+label+'</b><strong>'+data.reduce((s,p)=>s+p[j],0)+'</strong></div><div>'+data.map((v,i)=>'<span '+(v[j]===refs[i][j]?'':'class="diff48"')+'><small>P'+(i+1)+'</small>'+v[j]+'</span>').join("")+'</div>').join("")+'</div></details>'
}

function statsLab48(m,period){
 const id=m.student,ok=x=>!m.subject||x.subject===m.subject||m.subject==="d:"+x.course;
 const counts={parole:0,aide:0,rappel:0,win:0},slots={parole:0,aide:0,rappel:0},actors=new Set(),seen=new Set();
 let partial=0,excluded=0,pairs=0,touched=0,late=0,small=0,smallCount=0;
 const attendance=period.attendance.filter(a=>!id||a.roster.includes(id));
 const absent=attendance.reduce((k,a)=>k+(id?Number(a.absent.includes(id)):a.absent.length),0);
 const planned=attendance.reduce((k,a)=>k+(id?1:a.roster.length),0);
 for(const x of period.windows){
  if(!ok(x)||id&&!x.present.includes(id))continue;
  if(x.partial){if(x.kind===m.kind){partial++;excluded+=id?x.events.filter(n=>n===id).length:x.events.length}continue}
  slots[x.kind]++;
  if(x.kind!==m.kind){counts[x.kind]+=id?x.events.filter(n=>n===id).length:x.events.length;continue}
  if(x.small)small++;
  for(const n of x.present)if(!id||n===id){actors.add(n);pairs++}
  for(const n of x.events)if(!id||n===id){seen.add(n);counts[x.kind]++;if(x.small)smallCount++}
 }
 for(const x of period.late){
  if(!ok(x)||x.kind!==m.kind)continue;
  for(const [n,k] of x.values)if(!id||n===id){touched++;late+=k}
 }
 const sheets=period.sheets.filter(x=>ok(x)&&(!id||x.pid===id));
 counts.win=sheets.length;
 return {counts,slots,sheets,actors,seen,pairs,partial,excluded,late,touched,absent,planned,small,smallCount,
  value:m.kind==="win"?sheets.length:slots[m.kind]?counts[m.kind]:null}
}
function panelLab48(m){
 if(!availableLab48())return "";
 if(m.loading)return '<p role="status">Lecture des cinq périodes…</p>';
 if(m.error)return '<p role="alert">Impossible de lire l’année. Aucun résultat affiché.</p>'+b("Réessayer","lab48:retry");
 const code=byId(m.student)?.name,story=(s.scenarios48||[]).find(x=>x.id===m.student);
 const win=m.kind==="win",stats=m.periods.map(p=>statsLab48(m,p)),active=stats[m.slot];
 const whole=statsLab48(m,{attendance:m.periods.flatMap(p=>p.attendance),windows:m.periods.flatMap(p=>p.windows),sheets:m.periods.flatMap(p=>p.sheets),late:m.periods.flatMap(p=>p.late)});
 const x=active||whole,box=m.p[m.slot],label=active?"P"+(m.slot+1):"Année";
 const date=box?prettyDay(box.from).slice(0,5)+" – "+prettyDay(box.to).slice(0,5):prettyDay(m.from)+" – "+prettyDay(m.to);
 const types=[["parole","Parole"],["aide","Aide"],["rappel","Rappel"],["win","Réussites"]];
 const opt=(v,t,picked)=>'<option value="'+v+'"'+(picked?" selected":"")+'>'+esc(t)+'</option>';
 const mark=(v,h,selected,extra="")=>b(h,"lab48:"+v,'aria-pressed="'+selected+'" '+extra);
 const tag=code?esc(code):"Classe";
 const head='<section class="lab48" data-type="'+m.kind+'"><div class="labintro48"><strong>'+ic("flask")+' Essai fictif</strong><small>'+m.lessons+' séances · 5 périodes</small></div>'+
 (m.gap?'<p role="alert" class="report-caution">Archives incomplètes. Les résultats sont partiels.</p>':"")+
 '<div class="labfilters48"><label>Élève<select id="labStudent48" data-lab48="student">'+opt(0,"Classe",!m.student)+s.codes.map(c=>opt(c.id,c.name,c.id===m.student)).join("")+'</select></label>'+
 '<label>Activité<select id="labSubject48" data-lab48="subject">'+opt(-1,"Toutes",!m.subject)+'<optgroup label="Matières">'+m.disciplines.map((t,i)=>opt("d"+i,t,"d:"+t===m.subject)).join("")+'</optgroup><optgroup label="Activités">'+m.subjects.map((t,i)=>opt(i,t,t===m.subject)).join("")+'</optgroup></select></label></div>'+
 (story?'<details class="labstory48"><summary>'+esc(story.title)+'</summary><p>'+esc(story.hint)+'</p><small>Situation fictive écrite à l’avance.</small></details>':'<details class="labstory48"><summary>5 pistes à explorer</summary><div class="guided48">'+[[1,"Français et maths"],[7,"Changement d’atelier"],[11,"Zéros en français"],[12,"Absence en période 3"],[15,"Réussites en lecture"]].filter(([i])=>byId(i)).map(([i,label])=>b(esc(byId(i).name)+" · "+label,"lab48:x"+i)).join("")+'</div></details>');
 const typebar='<div class="labkinds48">'+types.map(([k,t])=>mark(k,'<strong>'+((k==="win"||whole.slots[k])?whole.counts[k]:"—")+'</strong><span>'+t+'</span>',k===m.kind,'data-kind="'+k+'" aria-label="'+t+' sur l’année"')).join("")+'</div>';
 const title=win?"Fiches réussite":obsName(m.kind)+" · plages complètes";
 const max=Math.max(1,...stats.map(v=>v.value||0));
 const question721={parole:"Combien de prises de parole par période ?",aide:"Combien d’aides par période ?",rappel:"Combien de rappels par période ?",win:"Combien de fiches de réussite par période ?"}[m.kind];
 const plot='<div class="labplot48"><h3>'+question721+'</h3><small>'+esc(title)+' · '+tag+'</small><div class="labbar48">'+stats.map((q,i)=>{
  const t=q.value==null?"—":q.value;
  return mark(i,'<span class="labnum48">'+t+'</span><i aria-hidden="true"><em style="height:'+(q.value?Math.max(3,100*q.value/max):0)+'%"></em></i><b>P'+(i+1)+'</b>',m.slot===i,'aria-label="Période '+(i+1)+' · '+(q.value==null?"Sans plage":q.value)+'"')
 }).join("")+'</div><p class="labhint48">'+(active?"Retouche P"+(m.slot+1)+" pour revoir l’année.":"Touche une période pour la détailler.")+'</p></div>';
 const detail='<section class="labcard48"><div class="labintro48"><strong>'+label+' · '+tag+'</strong><small>'+date+'</small></div>';
 const fact=(n,t)=>'<div><strong>'+n+'</strong><span>'+t+'</span></div>';
 const chips=[];
 if(win){
  chips.push(fact(x.sheets.filter(y=>!y.r.late).length,"direct"),fact(x.sheets.filter(y=>y.r.late).length,"différé"),fact(x.sheets.filter(y=>y.r.pin).length,"à reprendre"));
 }else{
  chips.push(fact(x.value??"—","relevés"),fact(x.slots[m.kind],"plages"));
  if(!m.student)chips.push(fact(x.actors.size?x.seen.size+"/"+x.actors.size:"—","élèves avec relevé"));
 }
 const indicators='<div class="labnumbers48">'+chips.join("")+'</div>';
 const bars=(arr,total)=>arr.map(([k,n])=>'<div class="labrow48"><span>'+esc(k)+'</span><i><em style="width:'+(100*n/total)+'%"></em></i><b>'+n+'</b></div>').join("");
 let more="";
 if(win&&x.sheets.length){
  const supports=new Map(),criteria=new Map();
  for(const {r} of x.sheets){
   for(const [map,k] of [[supports,r.help||"Non précisé"],[criteria,r.criterion||"Libre"]])map.set(k,(map.get(k)||0)+1)
  }
  const sorted=a=>[...a].sort((a,bx)=>bx[1]-a[1]);
  more='<h4>Appui indiqué</h4>'+bars(sorted(supports),x.sheets.length)+'<details><summary>Critères · '+criteria.size+'</summary>'+bars(sorted(criteria),x.sheets.length)+'</details>'
 }else if(win)more='<p class="labhint48">Aucune fiche pour cette sélection.</p>';
 else{
  const rate=x.pairs?(x.value*10/x.pairs).toLocaleString("fr-FR",{maximumFractionDigits:1}):null;
  more=(rate?'<p><b>'+rate+'</b> relevés pour 10 '+(m.student?"plages de présence":"présences en plage")+'.</p>':'<p>Aucune plage de ce type.</p>')+
   (x.touched?'<p>Différé en plus · <b>'+x.late+'</b> relevés</p>':"")+
   (x.partial?'<p>À part · '+x.excluded+' relevé'+(x.excluded===1?'':'s')+' sur '+x.partial+(x.partial===1?' plage incomplète.':' plages incomplètes.')+'</p>':"")
 }
 if(win&&x.sheets.length){
  // Afficher les essais explicites par critère, sans mélanger les deux origines.
  const scored=x.sheets.filter(({r})=>r.tries>0&&!r.qual&&Number.isInteger(r.n));
  const trials=[...new Set(scored.map(({r})=>r.criterion))].map(criterion=>{
   const ratios=[false,true].map(late=>{
    const one=q=>{const cells=q.sheets.filter(({r})=>r.criterion===criterion&&r.tries>0&&!r.qual&&Number.isInteger(r.n)&&!!r.late===late);return cells.length?cells.reduce((v,t)=>v+t.r.n,0)+"/"+cells.reduce((v,t)=>v+t.r.tries,0):"—"};
    if(one(x)==="—")return "";
    return '<p>'+(late?'Différé':'Direct')+' · '+esc(one(x))+'</p><div class="trialRow48">'+stats.map((q,i)=>'<div><small>P'+(i+1)+'</small><b>'+esc(one(q))+'</b></div>').join("")+'</div>'
   }).join("");
   return '<div><strong>'+esc(criterion||"Libre")+'</strong>'+ratios+'</div>'
  }).join("");
  if(trials)more+='<details class="trials48" '+(m.student===15?'open':'')+'><summary>Essais réussis par critère</summary>'+trials+'<small>Fiches avec nombre d’essais uniquement. Un tiret indique qu’aucun essai chiffré n’a été relevé.</small></details>'
 }
 const contextual='<details '+(m.student===12?'open':'')+' class="contextLab48"><summary>Présences et contextes</summary>'+
  '<p>Absences · <b>'+x.absent+' sur '+x.planned+'</b> '+(m.student?"séances":"présences prévues")+', toutes activités confondues.</p>'+
  (win?'<p>La date de la fiche détermine sa période, y compris en différé.</p>':'<p>En groupe ou par niveau · <b>'+x.smallCount+'</b> relevés sur '+x.small+' plages. En classe entière · <b>'+((x.value||0)-x.smallCount)+'</b> sur '+(x.slots[m.kind]-x.small)+' plages.</p>')+
  '<p>Les absences concernent la journée entière. Un élève hors du groupe n’est pas compté absent.</p>'+
  '<div class="labdetail48"><b></b><span>Absences</span><span>'+(win?"Fiches":"Plages")+'</span><span>'+(win?"Dont seul":"Relevés")+'</span>'+
  stats.map((q,i)=>'<b>P'+(i+1)+'</b><span>'+q.absent+'</span><span>'+(win?q.sheets.length:q.slots[m.kind])+'</span><span>'+(win?q.sheets.filter(z=>z.r.help==="Seul").length:(q.value??"—"))+'</span>').join("")+'</div></details>';
 const nav=b(ic(m.student?"radar":"bilan")+" "+(m.student?"Bilan de "+tag:"Bilan de classe")+" · "+label,"lab48:report",'class="primary labopen48"');
 return head+typebar+plot+'<details class="facts721" '+(active?'open':'')+'><summary>Chiffres détaillés · '+label+'</summary>'+detail+indicators+more+contextual+'</section></details>'+nav+(m.subject||win?'<small>Le Bilan s’ouvre sur toutes les activités et tous les types de la période.</small>':"")+
  m.check48+'<details class="labrules48"><summary>Comment lire les chiffres ?</summary><p>Les quatre boutons couvrent les cinq périodes. Un tiret indique qu’aucune plage ne permettait d’observer ce type. Zéro signifie qu’il n’y a pas de relevé individuel enregistré.</p>'+
  '<p>Les trois premiers compteurs utilisent les relevés individuels en direct sur les plages complètes, comme dans le Labo du Bureau. Les plages incomplètes restent dans la synthèse du Bilan. Chaque présence dans une plage compte une fois, quelle que soit sa durée. Les totaux varient aussi avec le nombre de plages. Les compteurs différés restent à part.</p>'+
  '<p>Une fiche réussite peut décrire plusieurs essais ou un repère qualitatif. Une aide relevée et un appui indiqué sur une fiche sont deux informations distinctes. Les fiches sans activité sont visibles sous « Toutes ».</p><p>Ces données fictives ne mesurent ni un niveau scolaire ni le temps consacré à un élève.</p></details>'+
  (m.student||m.subject||active?b("Réinitialiser les filtres","lab48:clear"):"")+'</section>'
}


// Le lien de démonstration est fixe. Ne jamais transmettre l'URL de navigation,
// un export, un paramètre ou une référence au carnet ouvert.
const publicApp750="https://trstnmnr.github.io/Interactions-V7-test/";
function sharePanel750(){
 const native=typeof navigator.share==="function";
 return '<div class="share750">'+
  '<img width="225" height="225" src="./lien-750.svg" alt="QR code du lien public d’Interactions" draggable="false">'+
  '<div class="about750"><strong>Interactions · V7.16.1</strong>'+
  '<p>Ce lien ouvre Interactions sans partager ton carnet.</p>'+
  '<p>À la première ouverture, choisis <b>Explorer l’année fictive</b>.</p></div>'+
  '<div class="address750" dir="ltr">'+publicApp750+'</div>'+
  '<div class="buttons750">'+b("Copier le lien","copyApp750",native?"":'class="primary"')+
  (native?b("Partager…","sendApp750",'class="primary"'):"")+'</div>'+
  '<div class="hint750" role="status">Le lien ne transmet aucune donnée du carnet.</div></div>'
}
async function sendApp750(native){
 const status=app.querySelector(".share750 .hint750");
 if(!status)return;
 try{
  if(native){
   await navigator.share({title:"Interactions",url:publicApp750});
  }else{
   await navigator.clipboard.writeText(publicApp750);
   status.textContent="Lien copié. Tu peux le coller dans un message.";
  }
 }catch(err){
  if(!status.isConnected)return;
  if(native){
   if(err?.name!=="AbortError")status.textContent="Partage indisponible. Utilise « Copier le lien ».";
   return;
  }
  status.textContent="Copie automatique indisponible. Copie l’adresse ci-dessus.";
  const address=app.querySelector(".share750 .address750");
  if(address)window.getSelection()?.selectAllChildren(address);
 }
}
function sheets(){
 if(!modal)return "";
 let h="",title="",recallFooter62="";
 const after62=["quickRecall","retrospective"].includes(modal.type);
 if(modal.type==="labRead48"){title="Labo de l’année";h=panelLab48(modal)}else if(modal.type==="scopeRead48"){title="Bilan du groupe";h=panelRead48(modal)}else if(modal.type==="launchDetails628"){
  title="Temps d’ouverture";
  const x=modal.data;
  const rows=[["Préparation de la fenêtre",x.fenetre],["Passage à la fenêtre",x.passage],["Carnet local",x.local],["Chargement de l’interface",x.interface],["Premier échange de saisie",x.boucle630],["Total au démarrage",x.total]];
  h='<p class="muted">Mesures locales au démarrage de l’application web.</p><dl class="launch-times628">'+rows.map(([name,ms])=>'<dt>'+name+'</dt><dd>'+Math.max(0,ms||0)+' ms</dd>').join("")+'</dl>';
 }else if(modal.type==="check711"){
  title="Groupe et présences";h=checkMarkup711(modal);
 }else if(modal.type==="empty711"){
  title="Mes essais";
  h='<p>Aucun relevé personnel dans cette année fictive. En direct, touche une place pour compter. Tu pourras ensuite retrouver ta saisie ici.</p>'+b("Observer en direct","direct47",'class="primary"');
 }else if(modal.type==="present770"){
  title="Présences";
  const eligible=new Set(selectedCodes(s)),ids=orderCodes715(s).map(c=>c.id).filter(id=>eligible.has(id)),n=ids.filter(id=>!s.absent.includes(id)).length;
  h='<p class="hintPresent770">Touche un code pour signaler une absence ou un retour.</p><div class="listPresent770">'+ids.map(id=>{
   const absent=s.absent.includes(id),code=byId(id).name;
   return b('<strong>'+esc(code)+'</strong><span>'+(absent?'Absent':'✓')+'</span>',"absence:"+id,
    'aria-pressed="'+absent+'" aria-label="'+esc(code)+(absent?', absent, indiquer le retour':', présent, signaler une absence')+'"')
  }).join("")+'</div>';
  h+='<div class="sumPresent770" role="status">'+n+' sur '+ids.length+' en classe</div>'
 }else if(modal.type==="writes626"){
  title="Écritures à vérifier";
  const list=writeAlerts626.map((x,i)=>'<div class="write-card626"><strong>'+(x.source==="reglages"?"Réglages":"Carnet")+' · '+(x.held?"mise de côté":"en attente")+'</strong><p class="muted">'+(x.at?esc(prettyDay(day(x.at))+" · "+timeTxt(x.at)):"Datation indisponible")+'</p><div class="row">'+
   b("Exporter une copie privée","writeExport626:"+i,'class="chip"')+(!x.held?b("Mettre de côté…","askShelve626:"+i,'class="chip"'):"")+'</div></div>').join("");
  h='<p class="muted">L’app n’applique ni ne fusionne une écriture dont l’enregistrement n’est pas confirmé. Ferme les autres fenêtres. Si tu veux vérifier une copie, exporte-la puis ouvre un carnet neuf pour une sauvegarde JSON. Une trace texte n’est pas restaurable directement.</p>'+(list||'<p>Aucune écriture à vérifier.</p>');
 }else if(modal.type==="shelveWrite626"){
  title="Mettre l’écriture de côté ?";
  h='<p>Ferme d’abord les autres fenêtres Interactions. La copie reste exportable. Elle ne sera pas appliquée au carnet, et l’écran rechargera ce qui a été enregistré.</p><div class="row">'+b("Mettre de côté sans appliquer","doShelve626",'class="primary"')+b("Retour","writes626")+'</div>';
 }else if(modal.type==="recallEdit626"){
  const {pack,title:code,scene,from,to}=modal.target;
  title=pack.restore?"Rétablir ce relevé différé ?":"Retirer ce relevé différé ?";
  h='<p><b>'+esc(code)+' · '+esc(scene)+' · '+pack.value+'</b><br>'+esc(prettyDay(pack.day)+' · '+from+'–'+to)+'</p><p class="muted">'+(pack.restore?"Si un nouveau compteur existe déjà pour ce créneau, il ne sera pas remplacé.":"Seul ce compteur sera retiré. Tu pourras le rétablir. Le Direct et les autres élèves ne changent pas.")+'</p><div class="row">'+
   b(pack.restore?"Rétablir le relevé":"Retirer le relevé","commitRecallEdit626",pack.restore?'class="primary"':'class="danger"')+b("Retour","close")+'</div>';
 }else if(modal.type==="export69"&&export69){
  title="Exporter ce bilan ?";
  h='<p>Le fichier HTML reprend les totaux du direct et les durées. Il signale les suivis incomplets, sans codes élèves ni notes. Il s’ouvre sur le Mac dans un navigateur. Rien n’est envoyé automatiquement.</p><div class="stack">'+b("Enregistrer dans Fichiers","export69File",'class="primary"')+'</div>';
 }else if(modal.type==="reportPeriod"&&modal.filters715&&reportPickers){
  title="Filtres";h='<div class="filterSheet715">'+reportPickers.fields+b("Afficher le bilan","close",'class="apply715"')+(reportPickers.activeFilters?b("Effacer les filtres","clearReportFilters",'class="chip"'):"")+'</div>';
 }else if(modal.type==="reportPeriod"&&reportPickers){
  title="Période et filtres";h=reportPickers.period+
   (reportView==="profil"?'<div class="row profile-period610">'+b("Aujourd’hui","profileQuickDay610:"+day(),'class="chip"')+b("Hier","profileQuickDay610:"+pastDay59(),'class="chip"')+b("7 jours jusqu’à cette date","profileHorizon:week",'class="chip" aria-pressed="'+(profileWeek&&!range69)+'"')+b("Journée seule","profileHorizon:selection",'class="chip" aria-pressed="'+(!profileWeek&&!range69)+'"')+'</div>':"")+
   rangePicker69()+reportPickers.more;
 }else if(modal.type==="bilanOrder610"){
  title="Ordre des vues du bilan";h=orderMarkup610(modal.order);
 }else if(modal.type==="reportViews"&&reportPickers){
  title="Vues du bilan";h=reportPickers.views+(demoReport631?"":'<div class="extra721">'+b(navMark("pin47","Suivi à faire"),"suite45")+b(navMark("journal","Journal des réussites"),"journal38")+(availableLab48()?b(navMark("flask","Labo de l’année"),"lab48"):"")+'</div>');
 }else if(modal.type==="agendaGroup631"){
  title="Choisir le groupe";
  const options=[["tous","Toute la classe"],...["CE1","CE2"].filter(k=>s.codes.some(c=>c.level===k)).map(k=>[k,"Niveau "+k]),...groupList(s).map(g=>[g.id,"Groupe « "+g.name+" » · "+g.members.length+" él."+(g.subject?" · "+g.subject:"")])];
  h='<p>L’emploi du temps indique <b>'+esc(modal.row.group)+'</b> '+(agendaCohortCandidates624(s,modal.row.group).length>1?'mais plusieurs groupes correspondent.':'mais aucun groupe ne correspond dans ce carnet.')+' Rien n’a changé.</p>'+
    '<p class="muted">Pour « '+esc(modal.row.activity)+' », choisis qui tu observes vraiment.</p><div class="stack">'+
    options.map(([key,label])=>b(esc(label),"pickAgendaGroup631:"+key)).join("")+
    b("Retour sans changer la séance","agendaGroupBack631")+'</div>';
 }else if(modal.type==="planDate68"){
  title="Emploi du temps";h=planDateMenu68(modal);
 }else if(modal.type==="exceptionEdit68"){
  title="Exception du "+prettyDay(modal.date);h=b("‹ Emploi du temps","exceptionBack51",'class="return51" aria-label="Retour à l’emploi du temps sans appliquer"')+exceptionEdit68(modal);
 }else if(modal.type==="exceptionCancel68"){
  title="Annuler seulement ce jour ?";
  h='<p><b>'+esc(modal.previous.source.activity)+'</b> ne sera plus proposé le '+esc(prettyDay(modal.previous.date))+'. L’emploi du temps habituel et les relevés restent intacts.</p>'+
   '<div class="row">'+b("Retour","exceptionCancelBack68")+b("Confirmer cette annulation","exceptionCancel68",'class="danger"')+'</div>';
 }else if(modal.type==="opening65"){
  title="Horaires d’ouverture";h=openingGrid65(modal);
 }else if(modal.type==="eps46"){title="Rotations EPS";h=circuitPanel46()
 }else if(modal.type==="views47"){title="Disposition";h=views47()
 }else if(modal.type==="suggest48"){title="À réobserver";h=suggest48()
 }else if(modal.type==="reason48"){title="Élèves à réunir";h=why48(modal)
 }else if(modal.type==="mapPick48"||modal.type==="map48"){title=modal.gid?find48(modal.gid).name:modal.route50?"Sur le plan":"Sélection ponctuelle";h=previewMap48(modal)
 }else if(modal.type==="manage48"){title="Gérer le groupe";h=manage48(find48(modal.gid))
 }else if(modal.type==="go48"){title="Observer le groupe";h=showActivate48(modal)
 }else if(modal.type==="prepE48"){title="Rotations EPS";h=epsStart48(modal.gid)
 }else if(modal.type==="scope47"){title="Lieu et groupe";h=context47()
 }else if(modal.type==="more47"){title="Options";h=more47()
 }else if(modal.type==="terrain45"){
 title="Plan du terrain";h=(!navScreen64()?b(circuit46?"Gérer les rotations":"Rotations EPS","rot46:open",'class="primary back637"'):"")+(circuit46&&!navScreen64()?"<p>Quitte le circuit pour changer de plan.</p>":'<p class="muted">Affichage pour ce lieu pendant cette ouverture. Le lieu du relevé reste inchangé. Prépare les plans depuis Classe.</p>'+b("Grille habituelle","out45:off")+'<div class="qList638">'+sorted45().map(q=>b(thumbnail638(q)+"<span>"+esc(q.name)+"</span>","out45:"+q.id)).join("")+"</div>");
 }else if(modal.type==="suite45"){title="Suivi à faire";h=suite45()
 }else if(modal.type==="templates637"){
  title=modal.draft731?"Dessiner un plan":"Catalogue des plans";h=modelCards637();
 }else if(modal.type==="model637"){
  title="Nouveau plan";h=workModel637(modal);
 }else if(modal.type==="gaps637"){
  title="Allées et espaces";h=workGaps637(modal);
 }else if(modal.type==="quickPlans638"){
  title="Changer de plan";h=quickList638();
 }else if(modal.type==="plans624"&&navState64().place!=="classe"){title="Plans du carnet";h="<p>Reviens au lieu Classe pour changer de plan.</p>";}else if(modal.type==="plans624"){
  title="Plans du carnet";const isLate=navScreen64(),actual=planSet624(s),shown=isLate?(nav64.plan624||actual.id):actual.id;
  const opts=plansAvailable624(s).map(q=>b(esc(q.name)+(q.id===shown?" · affiché":""),"planPick624:"+q.id,'aria-pressed="'+(q.id===shown)+'"')).join("");
  const remove=actual.others.filter(q=>q.id!==CLASS_PLAN624).map(q=>b("Retirer « "+esc(q.name)+" »…","planRemove624:"+q.id,'class="chip"')).join("");
  h='<p class="muted">'+(isLate?"Choisis ou crée un plan pour le Différé. Le Direct garde son plan.":current(s)?"Le Direct continue si tu changes de plan. Mets-le en pause pour modifier les places.":"Les mêmes élèves, présences et relevés sont conservés dans le carnet.")+'</p>'+
    (!current(s)&&navState64().place==="classe"?(actual.others.length<7?b("Catalogue des plans","templates637",'class="primary back637"'):(isLate?'<p class="muted">Huit plans maximum. Retire un plan inutilisé en Direct.</p>':"")):"")+
    '<div class="plans-list624">'+opts+'</div>'+b(s.star45===actual.id?"★ Retirer le favori du Direct":"☆ Mettre le plan du Direct en premier","star45",'class="back637"')+
    (!isLate&&!current(s)?'<div class="plan-tools624">'+(s.free750?"":b("Allées et espaces","gaps637"))+(s.place==="classe"?b("Placement libre","free750"):"")+b("Dupliquer le plan","planNew624",actual.others.length>=7?"disabled":"")+(actual.id!==CLASS_PLAN624?b("Renommer","planRename624"):"")+(!edit&&!s.free750?b("Réorganiser ce plan","organize692"):"")+'</div>'+
       (remove?'<details><summary>Retirer un plan inutilisé</summary><div class="stack">'+remove+'</div></details>':"")+
       (actual.others.length>=7?'<p class="muted">Huit plans par carnet au maximum.</p>':""):"");
 }else if(modal.type==="planName624"){
  title=modal.rename?"Renommer le plan":"Dupliquer le plan";
  h='<p class="muted">'+(modal.rename?"Les relevés existants gardent le nom utilisé au moment de la saisie.":"Crée une copie des places, de l’orientation et des allées. Réorganise-la ensuite sans modifier le plan de départ.")+'</p>'+
    '<label>Nom du plan<input id="plan-name624" maxlength="36" placeholder="Ex. Chorale" value="'+esc(modal.raw||"")+'"></label><div class="plan-tools624">'+
    b(modal.rename?"Enregistrer le nom":"Créer et réorganiser","planSave624",'class="primary"')+b("Retour","plans624")+'</div>';
 }else if(modal.type==="planRemove624"){
  title="Retirer ce plan ?";
  h='<p>Seule la disposition « '+esc(modal.name)+' » sera retirée. Les élèves, leurs présences et les relevés restent dans le carnet.</p><div class="plan-tools624">'+
   b("Retirer ce plan","planRemoveApply624",'class="danger"')+b("Annuler","plans624")+'</div>';
 }else if(modal.type==="lateOptions623"){
  title="Options du différé";h=lateOptions623();
 }else if(modal.type==="navOptions64"){
  title="Navigation en différé";h=navOptions64();
 }else if(modal.type==="sessionQuick63"){
  title="Séance";h=sessionQuick63();
 }else if(modal.type==="importTable63"){
  title=modal.kind==="groups"?"Importer des groupes":"Importer l’emploi du temps";h=importTable63(modal);
 }else if(modal.type==="agendaRemove63"){
  title="Retirer cet emploi du temps ?";
  h='<p>L’emploi du temps de ce carnet et ses exceptions seront retirés. Les groupes et tous les relevés restent en place.</p>'+b("Retirer seulement l’emploi du temps","agendaRemove63",'class="danger"');
 }else if(modal.type==="outing63"){
  title="Sortie scolaire";
  h='<p class="muted">Tu peux laisser la sortie sans intitulé. Le changement s’applique à partir de maintenant.</p>'+
    '<label>Intitulé <input id="outing-name63" value="'+esc(modal.raw||"")+'" maxlength="33" placeholder="Ex. Musée, jardin…"></label>'+
    b("Enregistrer l’intitulé","outingApply63",'class="primary"');
 }else if(modal.type==="backupMenu"&&!trial){
  title="Sauvegarder mon carnet";
  const prior=window.ixBeforeDate?.(catalog.active);
  h='<div class="stack"><strong>'+esc(bookName())+'</strong>'+
   '<p>La copie interne est vérifiée avant la mise à jour. Elle disparaît si le stockage de l’appli est effacé.</p>'+
   '<p>Garde une copie indépendante et privée. Sur iPhone, choisis si possible « Sur mon iPhone » dans Fichiers.</p>'+
   b("Exporter mon carnet en JSON","private",'class="primary"')+
   '<p class="exportUX" role="status">'+esc(modal.receipt||"Vérifie ensuite que le fichier .json est présent. Aucun envoi automatique.")+'</p>'+
   (prior?'<details><summary>Copie interne du '+esc(new Date(prior).toLocaleString("fr-FR"))+'</summary><p>Pour revenir à cet état, exporte cette copie et conserve aussi le carnet actuel. Dans Mes données, choisis « Importer une sauvegarde complète… ». La restauration remplace le carnet choisi après confirmation.</p>'+b("Exporter la copie interne","beforeJSON")+'</details>':"")+
   (modal.fromUpdate?b("Retour aux mises à jour","update722"):"")+'</div>'
 }else if(modal.type==="update722"){
 title="Mises à jour";
 h='<div class="stack"><strong>Version installée · 7.16.1</strong><p role="status" id="status722"></p>'+b("Rechercher une mise à jour","check722")+
 (trial?'<p>Les essais restent séparés. Quitte l’essai pour sauvegarder tes carnets de classe.</p>':'<p>Une copie interne des carnets sera vérifiée avant installation. Tu peux aussi garder un fichier indépendant.</p>'+b("Sauvegarder mon carnet","backupMenu"))+
 b("Mettre à jour maintenant","install722",'class="primary" hidden')+b("Revoir les nouveautés","news770")+'</div>'
 }else if(modal.type==="share750"){
  title="Partager l’appli";h=sharePanel750();
 }else if(modal.type==="mainMenu"){
  title="Réglages";
  const entry731=(icon,text,action)=>b(navMark(icon,text),action);
  const section731=(title,rows,hint)=>{
   const list='<div class="rows731">'+rows+'</div>';
   if(!hint)return '<section><h3>'+title+'</h3>'+list+'</section>';
   return '<details class="section715"><summary><span>'+title+'<small>'+hint+'</small></span></summary>'+list+'</details>';
  };
  const fold731=(title,rows)=>'<details><summary>'+title+'</summary>'+rows+'</details>';
  h='<div class="settings731">'+
    (writeAlerts626.length?entry731("file","Écritures à vérifier","writes626"):"")+
    '<div class="status731"><span id="copy721" role="status"></span><span data-ready7 role="status">Hors ligne non confirmé</span><span class="offline731">Cache de l’application prêt</span></div><p class="local12">'+(trial?"Tes essais restent séparés de ta classe.":"Sans synchronisation. Garde une sauvegarde JSON pour retrouver ton carnet.")+'</p>'+
    '<div class="main731">'+
    section731(trial?"Essai fictif":esc(bookName()),
     (trial?entry731("school",BOOT.hasClass?"Retour à ma classe":"Quitter l’essai","returnClass"):entry731("shieldSave","Sauvegarder mon carnet","backupMenu")+entry731("file","Mes données","tab:fichiers"))+
     entry731("flask","Année fictive et carnets","select710")+entry731("download","Mises à jour","update722"))+
    section731("Mon espace",entry731("sun","Apparence","displayMenu")+entry731("layers","Organiser l’écran","layout730")+entry731("board","Catalogue des plans","catalog731")+entry731("short760","Raccourcis","short760"),"Apparence, écran, plans, raccourcis")+
    section731("En classe",entry731("book","Mes notes","notes634")+entry731("file","Fiches, journal et contrôles","work79")+entry731("project760","Projection","project760")+entry731("school","Observateur invité","guest710")+(trial?entry731("flask","Carnets fictifs","trialRequest"):entry731("school","Changer de classe","booksMenu")),"Notes, fiches, projection, invité, carnets")+
    section731("Découvrir et partager",entry731("book","En savoir plus","about710")+entry731("compass721","Visite guidée","guide7")+entry731("feedback770","Faire un retour","feedback770")+entry731("share750","Partager l’appli","share750"),"Visite guidée, projet et retours")+'</div>'+
    '<div class="extra731">'+
    fold731("Horaires et emploi du temps",entry731("schedule721","Horaires du direct","opening65")+entry731("calendar51","Emploi du temps","planDate68"))+
    (BOOT.native?fold731("Diagnostic",entry731("timer721","Temps de démarrage","launchDetails628")):"")+
    '</div></div>';
 }else if(modal.type==="globalSearch"){
  title="Rechercher";
  h='<div class="finder47"><div class="field47">'+ic("search")+'<input id="global-search" type="search" enterkeyhint="search" maxlength="96" aria-label="Rechercher dans ce carnet" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Code, question, action…" value="'+esc(globalQuery)+'"></div><div id="global-results">'+globalSearch(globalQuery)+'</div></div>';
 }else if(modal.type==="guardFind47"){
  title="Passer en différé ?";h='<p>Le groupe sera accessible en différé. Cette action mettra le Direct en pause.</p>'+b("Mettre en pause et continuer","recallMenu",'class="primary"');
 }else if(modal.type==="discardRecall"){
  title="Quitter le brouillon ?";
  h='<p>Ce que tu viens de saisir n’est pas encore enregistré.</p><div class="row">'+b("Continuer","keepRecall",'class="primary"')+b("Abandonner le brouillon","discardRecall",'class="danger"')+'</div>';
 }else if(modal.type==="quickRecall"){
  const c=recallCode716(s,modal.id);title="Après la séance · "+(c?.name||"Code");
  const rows=K.map(k=>{
   const name=obsName(k),glyph=({parole:"speech",aide:"support",rappel:"bell"})[k];
   return '<div class="recall-step-row"><label for="quick-count-'+k+'">'+navMark(glyph,esc(name))+'</label>'+
     b("−","quickStep:"+k+"_minus",'class="recall-step" aria-label="Une unité de moins : '+esc(name)+'"')+
     '<input id="quick-count-'+k+'" inputmode="numeric" pattern="[0-9]{1,2}" maxlength="2" value="'+esc(modal.values[k]??"")+'" placeholder="—">'+
     b("+","quickStep:"+k+"_plus",'class="recall-step" aria-label="Une unité de plus : '+esc(name)+'"')+'</div>';
  }).join("");
  h='<label class="memo635">Note facultative<textarea id="quick-memo" maxlength="4000" rows="2" placeholder="Écris ou dicte…">'+esc(modal.noteDraft||"")+'</textarea></label><div class="recall-step-list">'+rows+'</div><p id="hintZeroUX" class="recall-help62 muted">— Non renseigné · 0 Observé sans occurrence</p><span class="sr-only" id="pasUX" role="status"></span>'+suggest635(modal)+recallWhen62(modal,"quick");
  recallFooter62='<div class="foot635"><small id="hint635" role="status"></small><div>'+b(modal.time640?"Note et relevés":"Séance",modal.time640?"part770:note":"part770:time",'class="part770"')+b("Garder en note","keep635")+b("Enregistrer","quickRecallSave",'class="primary" id="save635"')+'</div></div>';
 }else if(modal.type==="retrospective"){
  title="Après la séance · Groupe";
  const members=recallRows716(modal),previous=modal.day62<day();
  const scope716=modal.all716?"Toute la classe":modal.group64;
  const detail716=previous?(modal.all716?"Inscriptions au ":"Groupe actuel · inscriptions au ")+prettyDay(modal.day62):"Effectif actuel";
  const expand716=previous&&!modal.all716?b("Afficher toute la classe à cette date","recallAll716"):"";
  const values=members.map(c=>'<label class="recall-person" data-recall-code63="'+esc(c.name)+'"'+((modal.recallQuery63||"")&&!c.name.includes(modal.recallQuery63)?' hidden':'')+'><b>'+esc(c.name)+'</b><input inputmode="numeric" pattern="[0-9]{1,2}" maxlength="2" data-recall="'+c.id+'" aria-label="Nombre rappelé pour '+esc(c.name)+'" value="'+esc(modal.values?.[c.id]||"")+'" placeholder="—"></label>').join("");
  const types=K.map(k=>b(navMark(recallGlyph(k),obsName(k))+'<small id="recall-kind-count-'+k+'">'+(Object.values((k===modal.scene?modal.values:modal.valuesByType62?.[k])||{}).filter(v=>v.trim()!=="").length||"")+"</small>","recallType62:"+k,'aria-pressed="'+(modal.scene===k)+'"')).join("");
  h='<div class="recall-kinds62" role="group" aria-label="Type d’observation">'+types+'</div>'+
    '<p class="recall-help62 muted">'+esc(scope716)+" · "+esc(detail716)+'</p>'+expand716+
    '<label class="recall-find63"><span class="sr-only">Rechercher un code dans le groupe</span><input id="recall-find63" type="search" autocapitalize="characters" autocomplete="off" placeholder="Rechercher un code" value="'+esc(modal.recallQuery63||"")+'"></label><div class="recall-grid">'+values+'</div><p id="recall-no-code63" class="muted recall-help62"'+(members.some(c=>c.name.includes(modal.recallQuery63||""))?' hidden':'')+'>Aucun code correspondant dans le groupe.</p>'+recallHint62+recallWhen62(modal,"recall");
  recallFooter62=b("Élèves","jump770:pupils",'aria-label="Aller aux élèves"')+b("Séance","jump770:time",'aria-label="Aller à la séance"')+b("Enregistrer","recallSave",'class="primary" aria-label="Enregistrer en différé"');
 }else if(modal.type==="traceHistory"){
  const t=editTrail(s),kind=modal.direction, redo=kind==="redo", ws=new Map((s.live?.windows||[]).map(w=>[w.id,w]));
  const what=e=>timeTxt(e.at)+" · "+obsName(ws.get(e.w)?.scene||s.scene)+" · "+(e.p===null?"Collectif":(byId(e.p)?.name||"Code"))+(ws.get(e.w)?.activity?" · "+ws.get(e.w).activity:"");
  const entries=redo?[...new Map(t.redo.slice().reverse().map(e=>[e.undoOrder,e])).values()].reverse():t.undo;
  title="Relevés · "+cohortTitle(s);
  h='<div class="row">'+b("À annuler","traceDirection:undo",!redo?'class="primary"':'')+b("À rétablir","traceDirection:redo",redo?'class="primary"':'')+'</div>'+
    '<p class="muted">'+(redo?"Touche une ligne pour rétablir jusqu’à cette action.":"Touche une ligne pour annuler cette action et les plus récentes de cette vue.")+' · '+obsName(s.scene)+'</p><div class="trace-list">'+
    entries.slice(0,60).map((e,i)=>{const n=redo?t.redo.filter(x=>x.undoOrder===e.undoOrder).length:1;return b(esc(n>1?n+" relevés annulés ensemble":what(e))+'<small>'+(redo?"Rétablir":"Annuler")+' jusqu’ici</small>',"traceApply:"+(i+1));}).join("")+
    (entries.length?"":'<p class="muted">Aucune action ici.</p>')+'</div>'+
    (t.all.some(e=>!e.cancel)?b("Remettre à zéro les relevés directs de cette séance…","resetTrace",'class="danger"'):"");
 }else if(modal.type==="speech58"){
  title="Nettoyer les essais de parole";
  const list=modal.preview.days,selection=modal.selection||[];
  h='<p><b>'+esc(bookName())+'</b> · Coche seulement les jours où <b>toutes</b> les prises de parole en direct étaient des essais. Si un jour mélange essais et vrais relevés, laisse-le décoché.</p>'+
    (list.length?'<div class="stack">'+list.map(x=>'<label class="speech-day58"><input type="checkbox" data-speech-day="'+esc(x.day)+'" '+(selection.includes(x.day)?"checked":"")+'><span><b>'+prettyDay(x.day)+'</b><br><span class="muted">'+x.total+' prises de parole · '+x.cancelled+' déjà annulées</span></span></label>').join("")+'</div>'+b("Vérifier la sélection","speechReview58",'class="primary speech-next58"'):'<p class="muted">Aucune prise de parole directe à retirer.</p>');
 }else if(modal.type==="speechReview58"){
  title="Retirer ces prises de parole ?";
  const rows=modal.preview.days.filter(x=>modal.selection.includes(x.day));
  h='<p><b>'+esc(bookName())+'</b> · '+rows.reduce((n,x)=>n+x.total,0)+' prises de parole en direct, dont '+rows.reduce((n,x)=>n+x.cancelled,0)+' déjà annulées.</p><ul>'+rows.map(x=>'<li>'+prettyDay(x.day)+'</li>').join("")+'</ul>'+
   '<p>Aides, rappels, saisies différées, notes, codes, groupes et plan restent en place. Une copie privée sera vérifiée avant le retrait.</p><div class="row">'+b("Modifier les jours","speechBack58")+b("Retirer ces prises de parole","speechApply58",'class="danger"')+'</div>';
 }else if(modal.type==="resetBook57"){
  title="Vider les relevés ?";
  h='<p><b>'+esc(bookName())+'</b> : les relevés en direct et en différé, les notes d’observation et les bilans archivés seront retirés du journal actif. Tes élèves, leurs codes, les groupes et le plan restent en place.</p><p class="muted">Une copie privée sera vérifiée et conservée sur cet appareil avant la remise à zéro. L’essai fictif et les autres carnets ne changent pas.</p>'+b("Vider le journal "+esc(bookName()),"resetBookApply57",'class="danger"');
 }else if(modal.type==="resetTrace"){
  title="Remettre les compteurs à zéro ?";
  h='<p>Seuls les relevés directs de la séance en cours sont annulés, dans tous les groupes et modes. Les notes, le différé, le plan et les séances archivées restent intacts.</p>'+b("Annuler les relevés de cette séance","resetTraceApply",'class="danger"');
 }else if(modal.type==="traceActions60"){
  title="Actions de saisie";
  const redo630=editTrail(s).redo;
  const n630=redo630.filter(e=>e.undoOrder===redo630[0]?.undoOrder).length;
  h='<div class="stack">'+b(navMark("redo",n630>1?"Rétablir les "+n630+" relevés de la séance":"Rétablir le dernier relevé"),"restoreTrace60",n630?"":"disabled")+
    b(navMark("journal","Historique des annulations"),"history")+'</div>';
 }else if(modal.type==="compareDate60"){
  title="Dates à comparer";
  h='<p class="muted">Le jour choisi termine la période de 7 jours dans laquelle tu choisis les deux plages.</p><div class="stack profile-date-list59">'+
   days59().map(d=>b(esc(profileDateText59(d)),"compareDay60:"+d,'aria-pressed="'+(d===selectedDay)+'"')).join("")+'</div>';
 }else if(modal.type==="comparePick60"){
  title=modal.side===0?"Choisir le moment A":"Choisir le moment B";
  h='<p class="muted">Les plages ouvertes, partielles ou sans durée ne sont pas proposées.</p><div class="stack profile-date-list59">'+
   comparisonData60().filter(o=>o.ready&&o.k!==pair60[1-modal.side]).map(o=>b(esc(compareLabel60(o)),"compareWindow60:"+o.k,'aria-pressed="'+(o.k===pair60[modal.side])+'"')).join("")+'</div>';
 }else if(modal.type==="profileDate59"){
  title="Date du radar";
  h='<p class="muted">'+(profileWeek?"La période de 7 jours se termine à la date choisie.":"Choisis le jour à consulter, sans choisir de séance.")+'</p><div class="stack profile-date-list59">'+
   days59().map(d=>b(esc(profileDateText59(d)),"profilePickDate59:"+d,'aria-pressed="'+(d===selectedDay)+'"')).join("")+'</div>';
 }else if(modal.type==="radarEvidence"){
  const row=radarEvidenceCache?.stats.rows.find(o=>o.name===modal.subject);
  title=modal.subject;
  h=row?(radarEvidenceCache.scene==="all"?radarEvidenceAll610(row,radarEvidenceCache.code):radarEvidence56(row,radarEvidenceCache.code,radarEvidenceCache.scene)):'<p>La sélection a changé. Reviens au profil pour choisir une matière.</p>';
 }else if(modal.type==="directClosed"){
  title="Direct fermé";
  h='<p>Le direct en classe est ouvert de 8 h à 17 h. Tu peux encore renseigner un créneau terminé aujourd’hui, sans créer de relevé en direct.</p><div class="stack">'+
   b("Ajouter en différé",modal.id?"recallOne:"+modal.id:"recallMenu",'class="primary"')+b("Tester avec une classe fictive","trialRequest")+'</div>';
 }else if(modal.type==="schoolTrial"){
  title="Ouvrir l’essai fictif ?";
  h='<div class="stack"><p class="muted">'+(trial?"Chaque essai conserve ses propres saisies.":"Ta classe sera mise en pause. Les essais sont enregistrés séparément.")+'</p>'+
   (trial&&s.annual48?b(navMark("flask","Laboratoire annuel"),"lab48",'class="primary"'):b("Ouvrir l’année fictive","trial:annual48",'class="primary"'))+
   '<p class="muted">24 élèves · 5 périodes. Des parcours inventés pour explorer la parole, les aides, les rappels et les réussites. La première ouverture prépare les archives sur cet appareil.</p>'+
   b("Retrouver l’essai sur deux périodes","trial:example610")+
   '<details class="report-details"><summary>Autres carnets d’essai</summary>'+b("Ouvrir un carnet vide","trial:empty")+b("Retrouver l’essai de la V6.9","trial:example")+b("Retrouver mon ancien essai","trial:legacy")+'</details></div>';
 }else if(modal.type==="activity"){
  title="Séance observée";
  h='<label>Matière <select id="activity-discipline"><option value="auto" selected>Automatique si la séance est reconnue</option>'+disciplineOptions54("__auto__")+'</select></label><label>Intitulé <input id="activity-name" maxlength="42" value="'+esc(s.activity||"")+'" placeholder="Ex. Fluence, dictée, atelier"></label>'+
    (recentHere55().length?'<p class="context-subhead">Récentes · reprennent leurs derniers réglages</p>'+activityButtons(8):"")+
    '<p class="context-subhead">Exemples · toucher pour remplir le champ</p>'+starterButtons(8)+
    '<div class="row">'+b("Utiliser cet intitulé","activitySave",'class="primary"')+b("Sans intitulé","activityClear")+'</div>';
 }else if(modal.type==="context"){
  title="Où et pendant quoi ?";
  h='<fieldset><legend>Observer quoi ?</legend><p class="muted context-explain">'+(s.moment?"Pour l’instant : "+esc(s.moment)+". Choisis une matière si tu enseignes ici.":"Choisis une matière ou une séance. Un seul choix suffit.")+'</p>'+
    '<div class="row activity-chips">'+b(disclosure(esc(s.discipline||"Choisir la matière")),"contextSubjects",'class="context-matter" aria-haspopup="dialog"'+subjectAttrs614(s.discipline))+
    b(navMark(activityIcon(s.activity),s.activity?esc(s.activity):s.moment?"Séance exceptionnelle…":"Nommer la séance"),"activityMenu",'class="chip"')+'</div>'+
    (recentHere55().length?'<p class="context-subhead">Récentes</p>'+activityButtons(3):"")+
    (s.place==="classe"||s.discipline?'<p class="context-subhead">Exemples de séances</p>'+starterButtons(4):"")+'</fieldset>'+
    '<fieldset><legend>Lieu</legend><div class="row activity-chips">'+L.map(k=>b(navMark(({classe:"school",couloir:"hall",cour:"yard"})[k]||"globe",places63[k]||k),"place:"+k,'data-lieu66="'+k+'" aria-pressed="'+(s.place===k)+'"')).join("")+'</div></fieldset>'+
    '<fieldset><legend>Phase</legend><div class="row">'+PH.map((k,i)=>b(k,"phase:"+i,s.phase===i?'class="primary"':"")).join("")+'</div></fieldset><fieldset><legend>Groupe observé</legend><div class="row">'+[["tous","Toute la classe"],["CE1","CE1"],["CE2","CE2"],...groupList(s).map(g=>[g.id,(g.subject?g.subject+" · ":"")+g.name])].map(([k,n])=>b(esc(n),"cohort:"+k,'aria-pressed="'+(s.cohort===k)+'" '+(["CE1","CE2"].includes(k)?'class="quick-scope level-'+k.toLowerCase()+'"':s.cohort===k?'class="primary"':""))).join("")+'</div></fieldset><p class="muted">Un changement ouvre une nouvelle plage si tu observes déjà.</p>';
 }else if(modal.type==="contextSubjects"){
  title="Choisir la matière";
  h='<div class="subject-choices">'+subjects54.map((name,i)=>b(navMark(subjectVisual551[name]?.[0]||"badge",esc(name)),"pickContextSubject:"+i,'aria-pressed="'+(s.discipline===name)+'"'+subjectAttrs614(name))).join("")+'</div>'+
    '<div class="row">'+b("Sans matière","pickContextSubject:"+subjects54.length,'class="chip"')+b("Retour","context",'class="chip"')+'</div>';
 }else if(modal.type==="settings"){
  title="Options d’observation";
  const o=prefs().order||(s.place==="classe"?"places":"codes"), subjects=[...new Set(groupList(s).map(g=>g.subject).filter(Boolean))].sort(collate.compare);
  const option=(k,n)=>'<option value="'+esc(k)+'" '+((prefs().subject||"")===k?"selected":"")+'>'+esc(n)+'</option>';
  const block=(label,items)=>'<fieldset><legend>'+label+'</legend><div class="option-grid">'+items.map(([ico,n,k])=>b(ic(ico)+'<span>'+n+'</span>',k)).join("")+'</div></fieldset>';
  h=(s.live&&s.live.day<day()?'<div class="prior441">'+b("Archiver la séance du "+esc(prettyDay(s.live.day)),"confirmFinish",'class="primary"')+'</div>':"")+'<fieldset class="view-prefs"><legend>Ordre des élèves</legend><div class="row">'+viewOrders.map(k=>b(labelsOrder[k],"order:"+k,k===o?'class="primary"':"")).join("")+'</div>'+
    (subjects.length?'<label>Regrouper par matière <select data-change="viewSubject">'+option("","Toutes")+subjects.map(k=>option(k,k)).join("")+'</select></label>':"")+'</fieldset>'+
    block("Plan", [["layers","Plans du carnet","plans624"],["board","Plan ou grille","viewPicker"],["flip",s.boardBelow?"Tableau en haut":"Tableau en bas","flipBoard"],["check","Présences et places","attendance"],["badge","Repères des élèves","displayMenu"]])+
    block("Observation",[["clock","Ajouter en différé","recallMenu"],["pencil","Intitulé de séance","activityMenu"],["file","Archiver ou interrompre","session"],[s.locked?"unlock":"lock",s.locked?"Déverrouiller la scène":"Verrouiller la scène","lock"]])+'<div class="gesture642">'+b((mode642?"Désactiver":"Activer")+" les gestes sur les élèves","gestes642",'aria-pressed="'+mode642+'"')+
   '<details class="report-details"><summary>Comment utiliser les gestes ?</summary><p>En Direct, pendant les horaires autorisés et hors verrouillage, glisse sur les catégories ou dans une allée pour changer de type. Pour changer de lieu, touche le lieu affiché. Pendant l’appel, le balayage est désactivé. Un appui bref sur une pastille ajoute un relevé et un appui long ouvre la fiche.</p><p>Si les gestes sur les élèves sont activés, pars d’une pastille pendant une observation et vérifie la flèche avant de relâcher. Reviens au départ pour annuler.</p><div>↑ Réussite　 ↓ Parole<br>← Aide　　　 → Rappel</div><p>Seul le type suivi alimente le compteur. Les autres gestes alimentent les notes ou le journal des réussites. Les gestes sur les élèves sont désactivés à la fermeture de l’application.</p><p>En Différé, un appui ouvre la saisie et le balayage du plan change de lieu, sauf en vue agrandie. Aux extrémités, glisse dans l’autre sens.</p></details></div>';
 }else if(modal.type==="viewPicker"){
  title="Affichage du groupe";
  h='<div class="stack">'+(navState64().place==="classe"?b(navMark("board","Plan complet"),"chooseView:plan"):"")+b(navMark("grid","Grille des élèves"),"chooseView:grille")+
   (s.cohort!=="tous"&&s.place==="classe"?b("Options du plan","settings"):"")+'</div><p class="muted">L’affichage ne modifie aucun relevé.</p>';
 }else if(modal.type==="display"){
  title="Apparence et repères";
  const d=modal.draft;
  const pick=(legend,action,val,options)=>'<fieldset class="repere-picker"><legend>'+legend+'</legend><div>'+
    options.map(([k,n])=>b(n,action+":"+k,'aria-pressed="'+(val===k)+'"')).join("")+'</div></fieldset>';
  const cases=[{name:"X01",level:"CE1",group:"F"},{name:"X02",level:"CE2",group:"G"}];
  const preview=cases.map(c=>'<div class="cell seat-card '+seatLook(c,d)+'"><span class="seat-identity59"><span class="seat-code">'+c.name+'</span><span class="seat-tags">'+seatTags(c,d)+'</span></span><span class="seat-metric" aria-hidden="true"></span></div>').join("");
  h=pick("Niveau CE1 / CE2","repereLevel",d.level,[["couleur","Fond + texte"],["texte","Texte seul"],["masque","Masqué"]])+
    pick("Fille / Garçon","repereGroup",d.group,[["forme","Forme du bouton"],["texte","Lettre F/G"],["masque","Masqué"]])+
    pick("Texte","repereSize630",String(d.text630||100),[["100","100 %"],["115","115 %"],["130","130 %"]])+
    pick("Palette de cet appareil","palette721",modal.palette721||palette721,palettes721)+
    pick("Thème","repereTheme",d.theme||"auto",[["auto","Auto"],["clair","Clair"],["sombre","Sombre"]])+
    '<div class="repere-preview"><span class="marker">Aperçu fictif</span><div class="repere-preview-cases">'+preview+'</div></div>'+
    '<button type="button" class="repere-legend-button" data-a="repereLegend" aria-pressed="'+d.legend+'">Légende du plan · '+(d.legend?"activée":"masquée")+'</button>'+
    (d.legend?'<p class="small muted">Sur un écran compact, agrandis le plan pour voir la légende des repères renseignés.</p>':"")+
    b("Appliquer","applyDisplay",'class="primary repere-apply"');
 }else if(modal.type==="class637"){
  title="Import sélectif";
  const {codes,plans,partial}=modal.source637,counts=["CE1","CE2",""].map(k=>codes.filter(c=>c.level===k).length);
  const rows=plans[0].desks.length/7;
  h='<div class="ix637"><div class="total637"><strong>'+codes.length+' codes élèves</strong><span>'+counts[0]+' CE1 · '+counts[1]+' CE2'+(counts[2]?' · '+counts[2]+' sans niveau':'')+'</span></div>'+
   (partial?'<p class="notice">Copie partielle · codes et places vérifiés.</p>':'')+
   '<label>Nouveau carnet<input id="name637" autocomplete="off" maxlength="30" value="'+esc(modal.name)+'"></label>'+
   '<label class="levels637"><input type="checkbox" id="levels637" '+(modal.levels?'checked':'')+'>Conserver les niveaux</label>'+
   '<label>Places à reprendre<select id="plan637">'+
   [["base","Plan de classe · "+rows+" rangée"+(rows>1?"s":"")],...(plans.length>1?[["all","Tous les plans ("+plans.length+")"]]:[]),["none","Aucun · places automatiques"]].map(([k,t])=>'<option value="'+k+'" '+(modal.which===k?"selected":"")+'>'+t+'</option>').join("")+'</select></label>'+
   '<details><summary>Voir les données du fichier</summary>'+previewClass637(modal.source637)+'<div class="codes637">'+codes.map(c=>'<span><strong>'+esc(c.name)+'</strong> '+esc(c.level||"—")+'</span>').join("")+'</div></details>'+
   '<p class="muted">Le journal sera vide. Les notes, groupes, absences et autres réglages ne sont pas importés.</p>'+
   '<p>« '+esc(bookName())+' » sera conservé.'+(current(s)?' Le direct en cours sera mis en pause.':'')+'</p>'+'</div>';
 }else if(modal.type==="select710"){
  title="Choisir un carnet";
  h='<div class="stack"><h3>Mes classes</h3>'+(trial?b(BOOT.hasClass?"Retour à ma classe":"Quitter l’essai","returnClass"):catalog.books.map(x=>b((catalog.active===x.id?"✓ ":"")+esc(x.name),"openBook:"+x.id,catalog.active===x.id?"disabled":"")).join("")+b("Nouveau carnet…","newBookMenu")+b("Gérer mes classes","booksMenu"))+
  '<h3>Essais séparés</h3>'+b("Année fictive · 5 périodes","annual710",'class="primary"')+'<p class="muted">24 élèves inventés. Le direct en cours sera mis en pause.</p>'+b("Carnet d’essai vide","trial:empty")+b("Autres essais","trialRequest")+'</div>';
 }else if(modal.type==="books"){
  title="Choisir une classe";
  h='<p class="settings-note">Un carnet par classe ou année ; les groupes se créent dans le carnet actif. Changer de carnet met sa séance en pause.</p>'+
    (BOOT.catalogBroken?'<p class="notice err">Répertoire illisible. Le carnet principal reste disponible.</p>':'<div class="stack">'+catalog.books.map(x=>b((catalog.active===x.id?"✓ ":"")+esc(x.name),"openBook:"+x.id,' '+(catalog.active===x.id?"disabled":""))).join("")+
     b("Nouveau carnet…","newBookMenu",'class="primary"')+b("Reprendre la classe sans les observations…","pick637")+b("Renommer ce carnet…","renameBookMenu")+'</div>');
 }else if(modal.type==="newBook"||modal.type==="renameBook"){
  const create=modal.type==="newBook";
  title=create?"Créer un carnet":"Renommer le carnet actif";
  h='<div class="stack"><label>Nom du carnet <input id="book-title" maxlength="30" value="'+esc(modal.name632??(create?"":bookName()))+'" placeholder="Ex. Classe 2027–2028"></label>'+
   (create?'<label>Effectif de départ <input type="number" id="book-size" min="1" max="48" value="'+esc(modal.size632??"23")+'"></label><p class="muted">Le nouveau carnet part de codes génériques et d’un plan vierge de données. Le carnet actuel reste inchangé.</p>':'')+
   b(create?"Créer et ouvrir":"Enregistrer le nom",create?"newBook":"renameBook",'class="primary"')+'</div>';
  }else if(modal.type==="discardRoster614"){
  title="Quitter sans enregistrer ?";
  h='<p>Le brouillon de cette fiche sera abandonné. La fiche enregistrée reste inchangée.</p><div class="row">'+
   b("Continuer à modifier","close",'class="primary"')+b("Quitter sans enregistrer","rosterDiscard614",'class="danger"')+'</div>';
 }else if(modal.type==="rosterUndo616"){
  title="Annuler la dernière modification ?";
  const u=s.rosterUndo616,what=u?.kind==="groups"?"groupes de travail":"fiches élèves";
  h='<p>Seule la dernière modification de '+what+' sera annulée. Les places et les relevés restent inchangés.</p><div class="row">'+b("Garder la modification","close",'class="chip"')+b("Annuler la modification","applyRosterUndo616",'class="primary"')+'</div>';
 }else if(modal.type==="roll714"){
  title=rollNames714[modal.kind]||"Arrivées et départs";h=rollForm714(modal);
 }else if(modal.type==="rosterManage"){
  title="Gérer la classe";
  const stats=[["Élèves",s.codes.length],["CE1",s.codes.filter(c=>c.level==="CE1").length],["CE2",s.codes.filter(c=>c.level==="CE2").length],["Sans niveau",s.codes.filter(c=>!c.level).length]];
  h='<p class="muted">'+esc(bookName())+'</p><div class="stack sheet-nav">'+(s.rosterUndo616&&!selecting&&!bulkEditing&&editingRoster===null?b(navMark("undo","Annuler la dernière modification"),"askRosterUndo616"):"")+b(navMark("pencil","Modifier plusieurs fiches"),"bulkEdit")+
    b(navMark("import721","Importer des codes"),"rosterImport")+b(navMark("import721","Importer des groupes"),"importTable63:groups")+b(navMark("school","Changer de classe"),"booksMenu")+b(navMark("badge","Repères des élèves"),"displayMenu")+'</div>'+
    '<details class="report-details"><summary>Effectifs</summary><div class="roster-stats">'+stats.map(([k,n])=>'<div><strong>'+n+'</strong>'+k+'</div>').join("")+'</div></details>';
 }else if(modal.type==="rosterImport"){
  title="Importer des codes";
  const {raw,mode,review}=modal;
  const show=p=>[p.name,p.level,p.group].filter(Boolean).map(esc).join(" · ");
  if(review){
   const list=review.changed.map(r=>'<li><span>Ligne '+r.line+' · '+show(r.old)+'</span><b>'+show(r.next)+'</b></li>').join("");
   h='<p>'+review.changed.length+' fiche(s) à modifier. Les places, groupes et relevés restent liés aux mêmes fiches.</p>'+
    '<ol class="list roster-import-preview">'+list+'</ol>'+
    '<div class="row">'+b("Revenir à la liste","importBack")+b("Appliquer ces changements","importApply",'class="primary"')+'</div>';
  }else{
   const errors=modal.errors||[];
   h='<p>Colle la colonne des codes depuis ton tableur, un code par ligne. N’utilise pas de prénoms. Les niveaux et les genres sont facultatifs.</p>'+
    '<label>Liste de codes <textarea id="import-roster-text" maxlength="16000" rows="5" spellcheck="false">'+esc(raw)+'</textarea></label>'+
    '<label>Ou ouvrir une liste (.csv, .tsv ou .txt) <input type="file" data-change="importFile" accept=".csv,.tsv,.txt,text/csv,text/plain"></label>'+
    '<label>Méthode <select id="import-roster-mode"><option value="match" '+(mode==="match"?"selected":"")+'>Retrouver les codes existants</option><option value="ordered" '+(mode==="ordered"?"selected":"")+'>Nouveaux codes · liste complète ordonnée</option></select></label>'+
    '<p class="muted">Pour remplacer les codes, mets exactement '+s.codes.length+' lignes, dans l’ordre des fiches ci-dessous. Une cellule niveau ou genre vide conserve la valeur actuelle.</p>'+
    '<details><summary>Ordre actuel des fiches</summary><ol class="roster-import-preview">'+orderCodes715(s).map(c=>'<li>'+esc(c.name)+'</li>').join("")+'</ol></details>'+
    (errors.length?'<ul class="notice err" role="alert">'+errors.map(e=>'<li>'+esc(e)+'</li>').join("")+'</ul>':"")+
    b("Prévisualiser","importPreview",'class="primary"');
  }
 }else if(modal.type==="groups"){
  title="Groupes de ce carnet";
  const list=groupList(s);
  h='<div class="stack">'+b("Composer un groupe","groupStart",'class="primary"')+
   (list.length?list.map(g=>b(esc(g.name)+(g.subject?" · "+esc(g.subject):"")+" · "+g.members.length+" él.","groupEdit:"+g.id)).join(""):'<p class="muted">Aucun groupe de travail dans ce carnet.</p>')+
   '</div><details class="report-details"><summary>Comment utiliser les groupes</summary><p class="muted">Un élève peut appartenir à plusieurs groupes. Choisis ensuite quel groupe observer dans le menu Séance.</p></details>';
 }else if(modal.type==="saveGroup"){
  const old=groupList(s).find(g=>g.id===groupEditing);
  title=old?"Modifier le groupe":"Créer un groupe";
  h='<div class="stack"><label>Nom du groupe <input id="group-title" maxlength="30" value="'+esc(modal.name632??old?.name??"")+'" placeholder="Ex. Dédoublement A"></label><label>Matière (facultatif) <input id="group-subject" maxlength="30" value="'+esc(modal.subject632??old?.subject??currentDraft48().subject??"")+'" placeholder="Ex. Lecture"></label><p class="muted">'+selected.size+' élève(s) sélectionné(s).</p>'+
   fields48(old,modal)+b("Enregistrer le groupe","commitGroup",'class="primary"')+(old?b("Retirer ce groupe…","confirmUngroup",'class="danger"'):"")+'</div>';
 }else if(modal.type==="ungroup"){
  title="Retirer ce groupe ?";
  const gid=modal.gid48||groupEditing;
  h='<p>Le groupe ne sera plus proposé. Les élèves et les plages déjà observées restent dans le carnet.</p>'+
    (s.cohort===gid||nav64?.cohort===gid?'<p>La vue qui utilisait ce groupe reviendra sur « Tous ».</p>':"")+(links48(find48(gid))?"<p>L’emploi du temps conservera l’ancien nom. Les créneaux seront à corriger.</p>":"")+b("Retirer le groupe","ungroup",'class="danger"');
 }else if(modal.type==="batch"){
  title="Modifier "+selected.size+" ligne(s)";
  const pick=(key,caption,rows)=>'<label>'+caption+'<select id="batch-'+key+'"><option value="inchangé">Ne pas modifier</option>'+rows.map(([k,n])=>'<option value="'+k+'">'+n+'</option>').join("")+'</select></label>';
  h='<div class="field-grid">'+pick("level","Niveau",[["","Non renseigné"],["CE1","CE1"],["CE2","CE2"]])+pick("group","Groupe",[["","Non renseigné"],["F","Fille"],["G","Garçon"]])+'</div><p class="muted">La modification reste en brouillon jusqu’à Enregistrer dans le tableau.</p>'+b("Appliquer aux lignes sélectionnées","applyBatch",'class="primary"');
 }else if(modal.type==="session"){
  title="Gérer la séance";const w=current(s);
  h='<div class="stack">'+(w?b("Marquer la plage comme partielle","partial"):"")+b("Archiver et repartir","confirmFinish",'class="primary" '+(!s.live?"disabled":""))+(s.live?'<p class="muted">Les absences sont conservées. Vérifie-les avant le premier relevé du jour.</p>':'<p class="muted">Aucune séance en cours.</p>')+'</div>';
 }else if(modal.type==="finish"){
  title=s.live&&s.live.day<day()?"Archiver le "+prettyDay(s.live.day)+" ?":"Clore cette séance ?";
  h='<p>La séance restera dans le bilan du ' +prettyDay(s.live?.day||day())+'. Les présences seront à vérifier au changement de jour.</p>'+reviewForm79()+b("Archiver la séance","finish",'class="primary"');
 }else if(modal.type==="import3"){
  title="Reprendre la V3 ?";
  h='<p>Le plan, les codes et jusqu’à trois bilans agrégés seront repris. Les anciens horaires ne sont pas inventés et la V3 reste intacte.</p>'+b("Reprendre les données V3","doImport3",'class="primary"');
 }else if(modal.type==="profile"){
  const c=byId(modal.id);if(!c)return "";
  title="Fiche locale · "+c.name;const map=wMap(s.live),shown630=modal.edit630||c;
  const marker632=openMarker632(s.live,c.id);
  const recent=(s.live?.events||[]).filter(e=>e.p===c.id&&!e.cancel).slice(-5).reverse();
  h=(modal.kept630?'<p class="muted" role="status">'+esc(modal.kept630)+'</p>':"")+(modal.recallSaved?'<p class="muted" role="status">Entrée ajoutée au Différé. Vérifie l’état de sauvegarde en bas.</p>':"")+
    shortcut634("eleve:"+c.id)+
    (edit?"":b(navMark("radar","Bilan de cet élève"),"profileReport:"+c.id,'class="profile-report-link"')+
     '<details class="profile-late64"'+(navigate63||Object.values(modal.recallValues||{}).some(v=>v!=="")?' open':'')+'><summary>Noter après la séance</summary>'+profileRecall(modal)+'</details>')+
    '<p class="muted">Dernières observations de la séance, sur cet appareil.</p>'+
    (recent.length?'<ul class="list">'+recent.map(e=>'<li><small>'+timeTxt(e.at)+'</small><span>'+esc(e.kind==="note"?(e.note||"À compléter"):(obsName(map.get(e.w)?.scene)))+'</span></li>').join("")+'</ul>':'<p class="muted">Rien de noté pour cette séance.</p>')+
     '<div class="stack note-form"><label>'+(marker632?"Compléter le repère":"Note · sans séance possible")+' <textarea maxlength="'+(marker632?220:4000)+'" rows="2" id="note" placeholder="Sans prénom ni information sensible">'+esc(modal.noteDraft||"")+'</textarea></label>'+b(marker632?"Compléter le repère du "+prettyDay(s.live.day)+" à "+timeTxt(marker632.at):"Ajouter à Mes notes","note",'class="primary"')+'</div><details class="note-other"><summary>Poser un repère sans écrire</summary><p class="muted">Tu pourras le compléter plus tard sur cet appareil.</p>'+b("Poser le repère","flag")+'</details>'+
    (edit?'<hr><label>Code <input id="code" maxlength="4" value="'+esc(shown630.name)+'"></label><div class="row"><label>Niveau <select id="lev"><option value="">?</option>'+["CE1","CE2"].map(n=>'<option '+(shown630.level===n?"selected":"")+'>'+n+'</option>').join("")+'</select></label><label>Groupe <select id="grp"><option value="">?</option><option value="F" '+(shown630.group==="F"?"selected":"")+'>Filles</option><option value="G" '+(shown630.group==="G"?"selected":"")+'>Garçons</option></select></label></div>'+b("Enregistrer le profil","profileSave"):"");
 }else if(modal.type==="desk"){
  const i=modal.d,id=s.desks[i];title=id>0?"Table de "+byId(id)?.name:"Table libre";
  if(id>0&&(codeDraft[id]!==undefined||metaDraft[id]!==undefined)){
   h='<p>Une modification de cette fiche est en cours dans Classe. Enregistre-la ou annule-la avant de modifier ce code ou de signaler un départ ici.</p>'+b("Retrouver ma fiche","tab:codes",'class="primary"');
  }else h='<div class="stack">'+(id>0?b("Modifier le code et les groupes","profile:"+id)+b("Signaler le départ…","removePReview693:"+i,'class="danger" '+(s.live?"disabled":"")):b("Ajouter un élève","addP:"+i,' '+(s.live?"disabled":""))+b("Enlever la table vide","removeD:"+i))+'</div><p class="muted">L’effectif ne change pas pendant une séance active.</p>';
 
 }else if(modal.type==="pauseProjection760"){
  title="Mettre le Direct en pause ?";
  h='<p>La saisie sera suspendue pendant la projection. Attends que le carnet soit masqué pour partager ton écran.</p>'+b("Mettre en pause et projeter","pauseProject760",'class="primary"');
 }else if(modal.type==="pauseOrganize692"){
  title="Mettre l’observation en pause ?";
  h='<p>La saisie doit être en pause pour déplacer les tables. Les relevés et les présences déjà saisis restent en place.</p>'+b("Mettre en pause et réorganiser","pauseOrganizeApply692",'class="primary"');
 }else if(modal.type==="rowMenu692"){
  const row=modal.row,rows=s.desks.length/7, visual=s.boardBelow?rows-row:row+1;
  const occupied=s.desks.slice(7*row,7*row+7).some(x=>x>0);
  title="Rangée "+visual;
  h='<div class="stack">'+b("＋ Insérer juste au-dessus","insertVisual692:above",rows>=12?"disabled":"")+
   b("＋ Insérer juste en dessous","insertVisual692:below",rows>=12?"disabled":"")+
   b("− Retirer cette rangée vide","removeSelectedRow692",'class="danger" '+(occupied||rows<=1?"disabled":""))+'</div>'+
   (occupied?'<p class="muted">Déplace les élèves encore placés dans cette rangée avant de la retirer.</p>':'<p class="muted">Retirer enlève aussi les tables libres de cette rangée. Tu peux annuler en haut du plan.</p>');
 }else if(modal.type==="rowAisle69"){
  title="Allée horizontale";
  const rows=s.desks.length/7;
  h='<p>Ajoute un espace visuel entre deux rangées sans changer les places.</p><div class="aisle-picks61">'+b("Aucune","rowAisleSet69:0")+Array.from({length:rows-1},(_,i)=>b((i+1)+" | "+(i+2),"rowAisleSet69:"+(i+1))).join("")+"</div>";
 }else if(modal.type==="aisle61"){
  title="Position de l’allée";
  const n=modal.pos,board='<div class="aisle-orientation61">'+(s.boardBelow?"↓ Tableau en bas":"↑ Tableau en haut")+'</div>';
  const preview=Array.from({length:7},(_,i)=>(i===n?'<span class="preview-gap61"></span>':'')+'<span class="preview-desk61">'+(i+1)+'</span>').join("");
  h='<p class="muted">Choisis un espace entre deux colonnes, en comptant de gauche à droite sur ton écran. Aucune place d’élève ne change.</p>'+
   (s.boardBelow?"":board)+'<div class="aisle-preview61" aria-hidden="true" style="--aisle-left:'+n+';--aisle-right:'+(7-n)+'">'+preview+'</div>'+(s.boardBelow?board:"")+
   '<div class="aisle-picks61">'+Array.from({length:6},(_,i)=>b((i+1)+" | "+(i+2),"aislePick61:"+(i+1),'aria-label="Entre les colonnes '+(i+1)+' et '+(i+2)+'" aria-pressed="'+(n===i+1)+'"')).join("")+'</div>'+
   '<p class="muted" role="status">Aperçu : entre les colonnes '+n+' et '+(n+1)+'.</p>'+b("Appliquer au plan","aisleApply61",'class="primary"');
 }else if(modal.type==="batchRows611"){
  title="Rangées du plan";
  const size=s.desks.length/7,m=modal,add=m.mode==="add",n=add?m.amount:m.picks.length,can=add?count(n,1,12-size):n>0&&n<size;
  const visual=Array.from({length:size},(_,i)=>s.boardBelow?size-1-i:i);
  h='<div class="row batch-row-controls611">'+b("Ajouter au fond","batchMode611:add",'aria-pressed="'+add+'"')+b("Retirer des rangées","batchMode611:remove",'aria-pressed="'+(!add)+'"')+'</div>'+
   (add?'<p>Combien de rangées ajouter ?</p><div class="row batch-row-controls611">'+Array.from({length:12-size},(_,i)=>b(String(i+1),"batchAmount611:"+(i+1),'aria-label="Ajouter '+(i+1)+' rangée(s)" aria-pressed="'+(m.amount===i+1)+'"')).join("")+'</div>':
    '<p>Coche les rangées à retirer. Les tables libres partiront avec elles ; les rangées où un élève a une place restent protégées.</p><div class="stack batch-row-controls611">'+visual.map((r,j)=>{
     const a=s.desks.slice(7*r,7*r+7),taken=a.some(v=>v>0);
     return b("Rangée "+(j+1)+(taken?" · occupée":" · vide"+(a.includes(0)?" (tables libres)":"")),"batchPick611:"+r,'aria-pressed="'+m.picks.includes(r)+'" '+(taken?"disabled":""));
    }).join("")+'</div>')+
   '<p role="status">'+(can?size+" → "+(size+(add?n:-n))+" rangées. Aucun élève déplacé.":add?"Douze rangées au maximum.":"Choisis une ou plusieurs rangées vides.")+'</p>'+
   b("Appliquer en une fois","batchApply611",'class="primary" '+(can?"":"disabled"));
 }else if(modal.type==="rows"){
  title="Rangées du plan";h='<div class="stack">'+b("Ajouter une rangée vide","addRow")+b("Enlever la dernière rangée vide","rmRow")+'</div><p class="muted">Appuie sur un emplacement vide en mode Plan pour ajouter une table. Pour déplacer un élève, touche deux tables successivement.</p>';
 }else if(modal.type==="privateCSV"){
  title="Relevé privé du direct";const dd=[...new Set([day(),...days,...(s.live?[s.live.day]:[])])].sort().reverse();
  h='<p>Ce CSV contient les codes, dates, plages et places. Il est destiné à ton usage local, pas au partage. Les notes et le différé restent dans la sauvegarde privée du journal (JSON), pas dans ce CSV.</p><div class="stack"><select id="privateDay" aria-label="Jour du relevé privé">'+dd.map(d=>'<option value="'+d+'">'+prettyDay(d)+'</option>').join("")+'</select>'+b("Enregistrer ce CSV privé","privateCSV");
 }else if(modal.type==="preview"){
  title="Aperçu de la synthèse";
  h=(preview?.length>1?'<ul class="list">'+preview.slice(1).map(r=>'<li><b>'+esc(r[0])+'</b><span>'+esc(r[1])+' séances · '+esc(r[2])+' min · '+esc(r[3])+' relevés</span></li>').join("")+'</ul><p class="muted">C’est le contenu du CSV. Vérifie que le contexte ne rend personne reconnaissable.</p>'+b("Enregistrer le CSV","share",'class="primary"'):'<p>Aucune ligne exportable pour l’instant.</p>')+
   '<p class="muted">Règle de prudence de ce script : au moins 3 jours, 8 élèves concernés et 10 interactions dans les plages complètes de la catégorie. Ce n’est pas une garantie d’anonymat.</p>';
 }
 const alert=error?'<p class="notice err" role="alert">'+esc(error)+'</p>':modal.type==="writes626"&&notice?'<p class="notice" role="status">'+esc(notice)+'</p>':"";
 if(after62)h=(modal.type==="quickRecall"?'<div class="switch640">'+b("Note et relevés","part640:note",'aria-pressed="'+(!modal.time640)+'"')+b("Séance · "+esc(prettyDay(modal.day62||day()).slice(0,5)),"part640:time",'aria-pressed="'+!!modal.time640+'"')+'</div>':"")+'<div class="recall-body62">'+h+'</div>'+alert+'<div class="recall-footer62">'+recallFooter62+'</div>';
 else if(modal.type==="mainMenu")h=alert+h;
 else if(modal.type!=="share750")h+=alert;
 if(modal.route50)h=bandPrep50(modal)+'<div class="trackPrep50">'+h+'</div>';
 const import637=["class637","model637","gaps637"].includes(modal.type);
 const scroll629=modal.type==="labRead48"||modal.type==="scopeRead48"||BOOT.native&&!after62||modal.type.endsWith("48")||modal.type==="globalSearch"||["scope47","views47","more47","terrain45","suite45","eps46"].includes(modal.type)||modal.type==="display"||import637||modal.type==="quickPlans638"||modal.type==="templates637"||modal.type==="mainMenu"||modal.type==="reportViews";
 if(modal.type==="display"){
 const apply639=b("Appliquer","applyDisplay",'class="primary repere-apply"');
 h='<div class="sheet-body629">'+h.slice(0,-apply639.length)+'</div><div class="save639">'+apply639+'</div>';
}else if(scroll629)h=((modal.type==="mainMenu"||modal.type==="more47")?findEntry761():"")+'<div class="sheet-body629">'+h+'</div>';
 if(modal.type==="check711"){
  const x=directInfo711(previewDay711(modal));
  h+='<div class="endPresent770">'+b(x.p?"Valider · "+x.count:"Aucun présent dans ce groupe","validate711",'class="primary" '+(!x.p?'disabled':''))+'</div>';
 }
 if(modal.type==="present770")h+='<div class="endPresent770">'+b("Terminer","close",'class="primary"')+'</div>';
 if(import637)h+='<div class="submit637">'+(modal.type==="model637"?b("Créer le plan","saveModel637",'class="primary" '+(validDesks(modal.desks,activeCodes(s))?"":"disabled")):modal.type==="gaps637"?b(modal.from?"Revenir au placement":"Appliquer au plan","applyGap637",'class="primary"'):b("Créer et ouvrir le carnet","create637",'class="primary"'))+'</div>';
 return '<div class="veil" data-dismiss-backdrop><section class="sheet'+(after62?' recall-sheet62':"")+(modal.type==="schoolTrial"?" sheet-trial625":"")+(scroll629?" sheet-scroll629":"")+(import637?" sheet637":"")+'" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><div class="row spread sheet-head"><div class="sheet-heading62">'+(after62?recallBadge62():"")+'<h2 tabindex="-1" class="bf '+(modal.type==="profile"||modal.type==="quickRecall"?"profile-gesture-title":"")+'">'+esc(title)+'</h2>'+(after62?'<small class="recall-book631">Carnet : '+esc(trial?'Essai fictif':bookName())+'</small>':"")+'</div>' +b("Fermer","close")+'</div>'+h+(["profile","reportViews","suite45","labRead48"].includes(modal.type)?b(modal.type==="profile"?"Fermer la fiche":"Fermer","close",'class="close720"'):"")+'</section></div>';
}
const searchActions=[
 ["update722","Mises à jour",{action:"update722"},"mise à jour maj màj version vérifier nouveautés hors ligne"],
 ["visit715","Visite guidée",{action:"guide7"},"aide découvrir guide tutoriel mode emploi démarrer prise en main"],
 ["feedback715","Faire un retour",{action:"feedback770"},"signaler problème bug commentaire idée avis suggestion"],
 ["backup715","Sauvegarder mon carnet",{action:"backupMenu"},"sauvegarde copie fichier sécurité backup json exporter"],
 ["project760","Projection",{action:"project760"},"afficher tableau écran vidéoprojecteur classe minuteur masquer carnet confidentiel"],
 ["short760","Raccourcis",{action:"short760"},"accès rapide favoris raccourcis clavier commandes touches préférées alt option"],
 ["share750","Partager l’appli",{action:"share750"},"collègues QR code scanner inviter copier lien public Interactions"],
 ["layout730","Organiser l’écran",{action:"layout730"},"personnaliser déplacer plan ordre modules accueil bandeau boutons"],
 ["catalog731","Catalogue des plans",{action:"catalog731"},"modèles favori dessiner plan libre vierge"],
 ["plans","Plans du carnet",{action:"plans624"},"EPS terrain relais équipes ateliers chorale plan de classe tables places disposition rangées allées modèles îlots autobus binômes conseil en U"],
 ["settings","Réglages",{action:"menu"},"paramètres préférences options configuration"],
 ["display","Apparence et repères",{action:"displayMenu"},"clair sombre auto thème couleur forme plan légende contraste affichage niveau genre"],
 ["books","Changer de classe",{action:"booksMenu"},"carnets carnet classe effectif cahier renommer"],
 ["trial","Année fictive et carnets",{action:"select710"},"tester essai démo fictif test personnel année fictive carnets quitter retour classe"],
 ["guest710","Observateur invité",{action:"guest710"},"collègue invitation comparer groupe"],
 ["about710","En savoir plus",{action:"about710"},"historique avenir données projet"],
 ["work79","Fiches, journal et contrôles",{action:"work79"},"papier fiche collègue journal historique observation mode essentiel sauvegarde vérifier"],
 ["files","Mes données",{action:"tab:fichiers"},"fichier fichiers importer restaurer sauvegarde backup exporter export csv json partager"],
 ["observer","Observer",{action:"tab:observer"},"saisie plan grille parole aide rappel"],
 ["codes","Classe · Élèves et groupes",{action:"tab:codes"},"code profil niveau effectif élève filles garçons liste groupe"],
 ["groups","Groupes de travail",{action:"groupsMenu"},"matière groupe groupes classe ce1 ce2 niveau"],
 ["recall","Ajouter en différé",{action:"recallMenu"},"après la séance souvenir retrospectif récréation rappel aide mémoire pause"],
 ["activity","Nommer la séance",{action:"activityMenu"},"intitulé dictée grammaire atelier activité cours"],
 ["bilan","Bilan · Synthèse",{report:"synthese"},"statistiques résumé journée séance bilan"],
 ["graph","Bilan · Graphiques",{report:"graph"},"stats graphiques graphique courbe points nuage radar diagramme"],
 ["table","Bilan · Tableau",{report:"tableau"},"stats données tableau statistiques"],
 ["journal","Bilan · Journal",{report:"journal"},"liste historique données brutes"],
 ["compare","Bilan · Comparer deux moments",{report:"compare60"},"comparaison comparer mise en commun parole pédagogique deux périodes"],
 ["replay","Bilan · Replay",{report:"replay"},"rejouer lecture accélérée frise chronologie"]
];
const searchNorm=x=>String(x??"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().replace(/\s+/g," ");

const facets47={
 all:["Tout","search"],action:["Fonctions","settings"],work:["À reprendre","badge"],code:["Élèves","codes"],group:["Groupes","layers"],note:["Notes","pencil"],win:["Réussites","badge"],crit:["Critères","book"],session:["Séances","clock"],agenda:["Emploi du temps","clock"],day:["Journées","bilan"],plan:["Plans","grid"]
};
const week47=["","lundi","mardi","mercredi","jeudi","vendredi","samedi","dimanche"];
function words47(x){return searchNorm(x).replace(/œ/g,"oe").replace(/æ/g,"ae").replace(/[^a-z0-9]+/g," ").trim()}
function dateWords47(d){
 if(!isDay(d))return "";
 const [year,m,n]=d.split("-"),wk=new Date(d+"T12:00:00Z").getUTCDay()||7;
 return [d,prettyDay(d),+n,week47[wk],["","janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"][+m],d===day()?"aujourd'hui aujourdhui ce jour":d===pastDay59()?"hier":""].join(" ")
}
// Interprétation locale limitée à des destinations connues. Aucune saisie ni modification automatique.
function intent716(query){
 if(!query)return "";
 const codes=new Set(s.codes.map(c=>words47(c.name)));
 if(codes.has(query))return "";
 const str=query.split(" ").filter(t=>!codes.has(t)).join(" ");
 const has=r=>r.test(str),pupil=has(/\b(eleves?|enfants?|codes?|effectifs?|inscriptions?|liste)\b/)||str!==query;
 if(has(/\b(maj|mises? a jour|mettre a jour|actualiser l appli(?:cation)?|actualiser interactions|nouveautes|version|hors ligne|cache)\b/)&&!pupil)return "update722";
 if(has(/\b(changer de classe|changer de carnet|nouvelle classe|nouveau carnet)\b/)&&!pupil)return "books";
 if(has(/\b(inscriptions?|arrivees? et departs?)\b/))return "roll716";
 if(has(/\b(reintegr\w*|reinscri\w*)\b/)||pupil&&has(/\b(retour|revient|revenir|reprendre)\b/)&&!has(/\b(absen\w*|appel|present\w*)\b/))return "back716";
 if(has(/\b(arrivee?s?|ajouter|inscri\w*|nouvel|nouveau|nouvelle)\b/)&&has(/\b(departs?|retirer|enlever)\b/))return "roll716";
 if(has(/\b(absen\w*|presentes?|presents?|presences?|appel|manquants?)\b/)&&!has(/\b(bilan|semaine|parole|historique|releves?)\b/))return "presence716";
 if(has(/\b(ordre|tri|trier|classer|ranger|ordonner|reordonner|alphabetique|reorganiser|deplacer|haut de la liste|bas de la liste|en (?:premier|dernier)|(?:premiere|derniere) position|remonter|redescendre)\b/)&&!has(/\b(plan|place|tables?|ecran|accueil|vues?|bilan|groupes?|boutons?|onglets?|modules?|notes?)\b/)&&(pupil||/^(ordre|tri|trier|alphabetique)$/.test(str)))return "order716";
 if(has(/\b(notes?|memo)\b/)&&has(/\b(ajouter|creer|saisir|ecrire|prendre|rediger|dicter)\b/))return "noteadd";
 if(has(/\b(fiches?|profils?)\b/)&&pupil&&!has(/\b(bilan|reussite|journal)\b/))return "codes";
 if(has(/\b(tables?|places?|plan de classe)\b/)&&has(/\b(changer|deplacer|organiser|modifier|ajouter|bouger|reorganiser)\b/))return "plans";
 if(has(/\b(changer de groupe|choisir (?:un|le) groupe|groupe a observer|observer un groupe|changer de lieu)\b/))return "scope716";
 if(has(/\b(groupes?)\b/)&&has(/\b(ajouter|retirer|enlever|creer|modifier|quitter|composer|repartir)\b/))return "groups";
 if(has(/\b(departs?|desinscri\w*)\b/)||pupil&&has(/\b(retirer|enlever|supprimer|quitte|quitter|part|parti|partie|partir|sortir|radier)\b/)&&!has(/\b(groupe|essai|ficti\w*|seance|notes?|plan|sauvegarde)\b/))return "out716";
 if(has(/\b(arrivee?s?|inscri\w*)\b/)||pupil&&has(/\b(ajout\w*|nouve\w*|accueillir|arrive|arriver)\b/)&&!has(/\b(groupes?|annee|carnet|seance|notes?|plan|reussite|critere|tables?|places?|activite)\b/))return "in716";
 if(has(/\b(filtr\w*|limiter le bilan|choisir un lieu dans le bilan)\b/))return "filter716";
 if(has(/\b(explor\w*|pistes?|contrastes?|repetitions?)\b/)&&!has(/\b(annee|ficti\w*|essai)\b/))return "explore716";
 if(has(/\b(frequences?|regularite|voix)\b/) || has(/\b(paroles?|parl\w*|particip\w*|entendu\w*)\b/)&&has(/\b(semaine|fois|souvent|mises? en commun|regulierement)\b/))return "days47";
 if(has(/\b(restaur\w*|import\w*)\b/)&&has(/\b(carnet|fichier|donnees|json|sauvegarde)\b/))return "files";
 if(has(/\b(sauvegard\w*|backup|copie|enregistrer mon carnet|exporter mon carnet|proteger mes donnees)\b/)&&!has(/\b(notes?|plans?|seances?|groupes?)\b/))return "backup715";
 if(has(/\b(guide|tutoriel|visite guidee|apprendre a utiliser|mode d emploi)\b/))return "visit715";
 if(has(/\b(emploi du temps|edt|planning|agenda)\b/))return has(/\b(import\w*|csv)\b/)?"calendar":"prep";
 if(has(/\b(inviter|invites?|observateur|collegue)\b/)&&!has(/\b(partag\w*|lien|envoy\w*)\b/))return "guest710";
 if(has(/\b(annee d essai|annee fictive|demo|essai|tester l appli)\b/))return "trial";
 if(has(/\b(bilan|synthese|resume)\b/)&&has(/\b(jour|aujourd hui|aujourdhui)\b/))return "jour";
 if(has(/\b(bilan|synthese|resume)\b/)&&!has(/\b(jour|hier|aujourd|eleves?|reussites?|journal|graphique|tableau|differe|comparer|replay)\b/))return "bilan";
 if(has(/\b(qui a parle|qui a pris la parole|qui a participe|qui n a pas parle|qui n a pas pris la parole)\b/))return "bilan";
 return "";
}
function reader716(hit){
 const mode=navigate63?"late":"direct",wasReading=tab==="bilan";
 const example=trial?periods69().at(-1):null;
 const recent=example&&[s.live?.day,...days].some(d=>d&&d>example.to&&d<=day());
 if(hit.week){
  const d=wasReading?(scope==="jour"||archiveSession?selectedDay:s.live?.day):
    example&&!recent?example.to:day();
  if(!wasReading){resetSpan630();filter=filterGroup=activityFilter=""}
  lastBilanMode64=mode;firstBilan69=false;tab="bilan";attendance=edit=false;
  openWeek68(d||day());return;
 }
 if(hit.report==="explore612"&&!wasReading){
  level715="";exploreKind612="parole";
 }
 // Partir du même bilan que celui ouvert par la navigation normale.
 if(!wasReading)dispatch("tab:bilan");
 if(tab!=="bilan"||modal)return;
 const target=hit.filters716?(reportView==="deferred"&&!reportPickers?.more?"synthese":reportView):hit.report;
 if(reportView!==target)dispatch("report:"+target);else if(wasReading&&!pending)draw();
 if(hit.filters716&&tab==="bilan"&&!modal){
  if(pending?.type==="day")pending.filters716=true;
  else if(reportPickers?.more)dispatch("reportPeriod:filters715");
 }
}

function searchItems(raw){
 const q=words47(raw).slice(0,96),words=q.split(" ").filter(Boolean);
 const facet=modal.facet||"all",all=facet==="all",hot=!q&&all,items=[],dates=new Map();
 const fmt=d=>{if(!dates.has(d))dates.set(d,dateWords47(d));return dates.get(d)};
 function add(cat,label,info,extras,hit,pin=false,rank=0){
  if(!(all||cat===facet||pin&&facet==="work"))return;
  let score=rank;
  if(q){
   const t=words47(label),hay=t+" "+words47(info+" "+extras);
   if(!words.every(w=>hay.includes(w)))return;
   score+=(t===q?0:t.startsWith(q)?1:words.every(w=>t.includes(w))?2:words.every(w=>(" "+hay).includes(" "+w))?3:6)
  }
  items.push({cat,label,info,hit,pin,score})
 }
 const actions=[
 ["suite","Suivi à faire",{action:"suite45"},"à reprendre à revoir à examiner à compléter à réobserver préparer prochaine séance suivi"],
 ["jour","Bilan du jour",{day:day()},fmt(day())],
 ["archive",s.live&&s.live.day<day()?"Archiver le "+prettyDay(s.live.day):"Gérer la séance",{action:s.live&&s.live.day<day()?"confirmFinish":"session"},"archive archiver terminer fermer pause séance précédente journée bloquée"],
 ["note","Mes notes",{action:"notes634"},"mémo commentaires journal brouillons"],
 ["noteadd","Écrire une note",{action:"noteQuick634"},"ajouter dicter mémo"],
 ["win","Journal des réussites",{action:"journal38"},"parcours réussite critère critères spontané recherchée"],
 ["newwin","Noter une réussite",{action:"late38"},"réussite différée après séance critère"],
 ["timing","Horaires du direct",{action:"opening65"},"temps ouverture semaine"],
 ["prep","Emploi du temps",{action:"planDate68"},"planning edt agenda exceptions emploi du temps cahier journal"],
 ["calendar","Importer l’emploi du temps",{action:"importTable63:agenda"},"csv planning edt calendrier emploi temps agenda semaine"],
 ["settings47","Options d’observation",{action:"settings"},"gestes directions swipe balayage affichage ordre"],
 ["pupil47","Bilan par élève",{report:"profil"},"évolution graphique radar tableau matière"],
 ["delay47","Bilan · Différé",{report:"deferred"},"rétrospectif différé bilan"],
 ["days47","Fréquence des prises de parole",{week:true},"voix semaine mises en commun fréquence parole"],
 ["explore716","À explorer",{report:"explore612"},"pistes contrastes répétitions aides rappels parole bilan à explorer"],
 ["filter716","Filtres du bilan",{filters716:true},"filtrer par groupe lieu séance activité filtres du bilan"],
 ["scope716","Lieu et groupe à observer",{action:"scope47"},"changer de groupe observation"],
 ["order716","Ordre des élèves",{action:"order715"},"liste trier réordonner classer déplacer tri alphabétique manuel par code"],
 ["roll716","Arrivées et départs",{action:"roll714:menu"},"effectif inscriptions historique des élèves"],
 ["in716","Ajouter un élève",{action:"roll714:in"},"arrivée inscrire nouvel élève nouvelle élève"],
 ["out716","Signaler un départ",{action:"roll714:out"},"élève retirer enlever quitter école désinscrire"],
 ["back716","Réintégrer un élève",{action:"roll714:back"},"retour ancien élève réinscrire"],
 ["presence716","Faire l’appel",{presence716:true},"présences absences absent présents vérifier appel"],
 ["starLens47","Bilan des réussites",{starLens47:true},"réussite progrès répartition appui par critère graphique observations qualitatives à reprendre"],
 ["att47","Répartition des relevés individuels",{report:"synthese",attention:true},"attention distribution présence rappel sans parole"],
 ...searchActions];
 if(hot){
 const stale=s.live&&s.live.day<day(),toReview=notesOf634().filter(x=>x.review47||x.late635||x.win638?.pin&&!x.win638?.cancelled).length;
 for(const id of [stale?"archive":"jour","suite","note","prep"]){
 const [,t,h]=actions.find(x=>x[0]===id);add("action",t,id==="suite"&&toReview?toReview+" fiches à revoir":id==="prep"?(n=>n+(n===1?" créneau":" créneaux"))(agendaFor63(s).length):"", "",h)}
 return items
 }
 let intent=(all||facet==="action")?intent716(q):"";
 if(all&&(intent==="codes"||intent==="noteadd")){
  const targets=s.codes.filter(c=>words.includes(words47(c.name)));
  if(targets.length===1){
   const c=targets[0];
   items.push({cat:"code",label:c.name,info:intent==="noteadd"?"Ouvrir la fiche pour ajouter une note":"Ouvrir la fiche",hit:{pupil:c.id},score:-1});
   intent="";
  }
 }
 for(const [id,t,h,w] of actions){
  if(trial&&["files","books","backup715"].includes(id))continue;
  const matches=id===intent;
  if(matches){
   const info=id==="days47"?"Bilan · Mises en commun de la semaine":
    id==="explore716"?"Bilan · Parole, aide et rappel":
    id==="filter716"?"Bilan · Groupe, lieu ou activité":
    id==="order716"?"Ordre initial, tri par code ou déplacement manuel":
    id==="presence716"?"Vérifier les présences du jour":
    id==="out716"?"Code et observations conservés":
    id==="back716"?"Retrouver le code et son historique":"";
   items.push({cat:"action",label:t,info,hit:h,score:-1});
  }else add("action",t,"",w,h,false,q?1:0)
 }
 if(all||facet==="code")for(const c of s.codes){
 const groups=groupList(s).filter(g=>g.members.includes(c.id)).map(g=>g.name);
 add("code",c.name,[c.level,s.absent.includes(c.id)?"Absent":"",...groups].filter(Boolean).join(" · "),"élève élèves fiche code codes profil niveau",{pupil:c.id});
 }
 if(all||facet==="group")for(const g of groupList(s))add("group",g.name,[g.subject,g.members.length+" élèves"].filter(Boolean).join(" · "),"groupe groupes "+g.members.map(id=>byId(id)?.name||"").join(" "),{group:g.id});
 if(all||facet==="win"||facet==="work"||facet==="note"){
 const notes=notesOf634().slice().reverse();
 for(const x of notes){
  const r=x.win638,pin=!!(x.review47||x.late635||r?.pin&&!r.cancelled),type=r?"win":"note";
  if(!all&&facet!==type&&!(facet==="work"&&pin))continue;
  const d=r?.date||x.late635?.d||day(x.at),who=x.links.map(noteCaption634).join(" · "),kind=r?(r.late?"Différé":"Direct"):x.late635?"À compléter":x.side642?obsName(x.side642):"Note";
  const label=r?r.criterion||"Réussite libre":who||kind;
  const base=[r&&who,prettyDay(d),r&&kind,r?.help,r?.intent,r?.cancelled?"Parole annulée":"",pin?x.late635?"À compléter":r?"À reprendre":"À examiner":""].filter(Boolean).join(" · ");
  const metadata=[fmt(d),kind,who,x.context635,r?.plan,r?.activity,r?.place,r?"réussite réussites":"notes",pin?"à reprendre à examiner à revoir suivre":""].join(" ");
  let text="",suffix="";
  if(q.length>=2){
   text=String(x.text||"");
   if(text&&text!==label){
    const normalized=searchNorm(text),loc=words.map(w=>normalized.indexOf(w)).find(i=>i>=0)??0,start=Math.max(0,loc-22);
    suffix=" · "+(start?"…":"")+text.slice(start,start+86).replace(/\s+/g," ")+(text.length>start+86?"…":"");
   }
  }
  add(type,label,base+suffix,metadata+" "+text,{note:x.id},pin);
 }
 }
 if(all||facet==="crit"){
 const seen=new Set(),fav=s.fav638||[];
 for(const row of [...(Array.isArray(s.criteria643)?s.criteria643:[]),...base643,...fav.map(t=>["Tous","Favori",t])]){
 if(!Array.isArray(row)||typeof row[2]!=="string")continue;
 const [lv,area,t]=row,k=words47(t);if(seen.has(k))continue;seen.add(k);
 const star=fav.includes(t);add("crit",t,[lv,area,star?"Favori":""].filter(Boolean).join(" · "),"critère critères réussite réussites bibliothèque",{criteria:t},false,star?0:1)
 }
 }
 if(all||facet==="plan"){
 for(const p of sorted45())add("plan",p.name,p.id===s.star45?"Plan favori":"Plan enregistré","plan plans classe disposition tables",{plan:p.id});
 for(const [title,,group] of categories45)for(const [id,t] of Object.entries(group))add("plan",t,"Modèle · "+title,"plan plans organisation classe disposition terrain",{model:id},false,1)
 }
 if(all||facet==="agenda"){
 const upcoming=[],visited=new Set();
 const readDate=(d,source=false)=>{
 if(visited.has(d))return;visited.add(d);
 for(const {source:r,current,patch,detached} of agendaEntries68(s,d)){
 if(detached||source&&!r.date&&!patch)continue;
 const row=current||r;upcoming.push([d,row,current?patch?"Adapté":"":"Annulé"])
 }};
 for(let i=0;i<7;i++)readDate(previousDay65(-i));
 for(const r of s.agenda63||[])if(r.date)readDate(r.date,true);
 for(const r of s.exceptions68||[])readDate(r.day,true);
 for(const [d,row,flag] of upcoming)add("agenda",row.activity,[prettyDay(d),row.from+"–"+row.to,row.group,flag].filter(Boolean).join(" · "),[fmt(d),row.discipline,"planning prévu créneau agenda"].join(" "),{agenda:d,time:row.from})
 }
 if(all||facet==="day"||facet==="session"){
 const ds=[...new Set([day(),...days,selectedDay,s.live?.day,...winDays47()])].filter(isDay).sort().reverse();
 for(const d of ds)add("day",prettyDay(d),"Bilan de la journée",fmt(d)+" jour archive",{day:d});
 const buckets=new Map(),meta=searchIndex.slice().reverse();
 for(const x of [s.live,...past,...(BOOT.native?[]:(BOOT.sessions||[]))])if(x?.day)meta.unshift({day:x.day,directTitles60:x.windows.map(w=>w.activity),recallTitles60:(x.deferred||[]).map(d=>d.activity)});
 for(const x of meta){
  if(!isDay(x.day))continue;
  const move=(titles,kind)=>{for(const title of titles||[]){
   if(!title||!validActivity(title))continue;const key=x.day+"|"+title;
   if(!buckets.has(key))buckets.set(key,{day:x.day,title});
   buckets.get(key)[kind]=true;
  }};
  if(Array.isArray(x.directTitles60)&&Array.isArray(x.recallTitles60)){move(x.directTitles60,"direct");move(x.recallTitles60,"deferred")}else move(x.activities,"legacy");
 }
 for(const x of buckets.values()){
  for(const rec of x.direct&&x.deferred?[false,true]:[!!x.deferred])add("session",x.title,prettyDay(x.day)+(rec?" · Différé":x.direct?" · Direct":""),fmt(x.day)+" séance séances archive archives",{day:x.day,title:x.title,recallOnly:rec,checkKind:!x.direct&&!x.deferred})
 }
 }
 return items.sort((a,b)=>a.score-b.score)
}
let globalSearchRoutes=new Map();
function globalSearch(raw){
 const items=searchItems(raw),next=new Map(),facet=modal.facet||"all",hot=!words47(raw)&&facet==="all";
 const nav=Object.entries(facets47).map(([k,[name]])=>b(name,"facet47:"+k,'aria-pressed="'+(k===facet)+'"')).join("");
 const out=items.slice(0,modal.max||10).map((x,i)=>{
 const action="searchHit:"+i;next.set(action,x.hit);
 const [name,baseIcon]=facets47[x.cat],icon=x.cat!=="action"?baseIcon:
  x.hit.report||x.hit.filters716||x.hit.week||x.hit.day?"bilan":
  x.hit.action?.startsWith("roll714:")||x.hit.action==="order715"||x.hit.presence716?"codes":
  x.hit.action==="notes634"?"pencil":x.hit.action==="suite45"?"pin47":x.hit.action==="planDate68"?"clock":baseIcon;
 return b('<i>'+ic(icon)+'</i><span>'+(x.cat===facet||hot||x.score===-1?"":'<small>'+name+'</small>')+'<strong>'+esc(x.label)+'</strong>'+(x.info?'<span>'+esc(x.info)+'</span>':"")+'</span><b>›</b>',action,'class="found47 kind-'+x.cat+'"');
 }).join("");
 globalSearchRoutes=next;
 return '<div class="facets47" role="group" aria-label="Catégories">'+nav+'</div><p class="meta47" role="status">'+(hot?"Accès rapides · dans ce carnet":items.length+' résultat'+(items.length>1?'s':'')+' · '+facets47[facet][0])+'</p>'+
 (out||'<div class="nothing47">'+(facet!=="all"?'<p>Aucun résultat ici.</p>'+b("Chercher dans tout le carnet","facet47:all"):trial&&["backup715","files"].includes(intent716(words47(raw)))?'<p>La sauvegarde et la restauration sont réservées aux carnets de classe. Quitte l’essai pour les retrouver.</p>':'<p>Aucun résultat. Essaie un code ou une expression comme « faire l’appel » ou « ajouter un élève ».</p>')+'</div>')+
 (items.length>(modal.max||10)?b("Afficher plus","growFind47",'class="load47"'):"")+
 (facet==="agenda"?'<p class="meta47">Créneaux habituels des sept prochains jours.</p>':facet==="all"||facet==="note"?'<p class="meta47">'+(hot?"Sur cet appareil · Essaie « Comment faire l’appel ? »":"Recherche locale · Notes incluses dès deux caractères.")+'</p>':"")
}
function refreshFinder47(keep){
 const box=app.querySelector("#global-results");if(!box)return;
 const pane=box.closest(".sheet-body629")||box.closest(".sheet"),at=pane.scrollTop;
 box.innerHTML=globalSearch(globalQuery);
 const bar=box.querySelector(".facets47"),chosen=bar.querySelector('[aria-pressed="true"]');
 if(chosen)bar.scrollLeft=Math.max(0,chosen.offsetLeft-bar.offsetLeft-bar.clientWidth/3);
 pane.scrollTop=keep?at:0
}
function releaseGlobalSearch627(){
 const field=document.querySelector("#global-search");
 if(field&&document.activeElement===field)field.blur();
}
function openSearchHit(raw){
 const hit=globalSearchRoutes.get(raw);if(!hit)return;
 if(hit.week||hit.report||hit.presence716||hit.filters716||hit.action==="scope47"||hit.action==="order715"||hit.action?.startsWith("roll714:")){
  if(edit||attendance||editingRoster!==null||bulkEditing||selecting||groupEditing!==null||
    Object.keys(codeDraft).length||Object.keys(metaDraft).length||hasDraft630(profileReturn?.modal)){
   const tip=app.querySelector("#global-results .meta47");
   if(tip)tip.textContent="Termine la modification en cours avant de changer de vue.";
   return
  }
 }
 if(hit.pupil){openFindProfile50(hit.pupil,raw);return}
 releaseGlobalSearch627();
 
 modal=null;globalQuery="";globalSearchRoutes.clear();
 const observer47=()=>{
  if(typeof onHome47!=="undefined")onHome47=false;
  if(tab!=="observer")dispatch("tab:observer");
 };
 const point47=key=>requestAnimationFrame(()=>{
  const el=Array.from(app.querySelectorAll(".sheet button[data-a]")).find(e=>e.dataset.a===key);
  if(el){el.classList.add("target47");el.scrollIntoView({block:"center"})}
 });

 if(hit.note){
  const n=notesOf634().find(x=>x.id===hit.note);draw();if(!n)return;
  if(n.win638)panel38("form",n);else{openNotes634(true);if(note634)noteAct634("edit:"+n.id)}
  return
 }
 if(hit.criteria){
  const direct=tab==="observer"&&!navigate63&&canCapture()&&!s.locked;
  draw();panel38(direct?"config":"form");
  const field=document.querySelector("#wins38 #crit38");
  if(field){field.value=hit.criteria;field.oninput?.();const choose=document.querySelector("#wins38 .lib643");if(choose)choose.textContent="Modifier le critère"}
  return
 }
 if(hit.agenda){
  modal={type:"planDate68",day:hit.agenda};draw();
  const index=agendaEntries68(s,hit.agenda).findIndex(({source,current})=>(current||source).from===hit.time);
  if(index>=0)point47("exceptionEdit68:"+index);return
 }
 if(hit.plan||hit.model||hit.action==="plans624"||hit.action==="catalog731"){
  observer47();
  if(navState64().place!=="classe"){modal={type:"terrain45"};draw();if(hit.plan)point47("out45:"+hit.plan);return}
  modal={type:"plans624"};
  if(hit.model||hit.action==="catalog731"){modal={type:"templates637"};draw();if(hit.model)point47("model637:"+hit.model)}
  else{draw();if(hit.plan)point47("planPick624:"+hit.plan)}
  return
 }
 if(hit.week||hit.report==="explore612"||hit.report==="synthese"&&!hit.attention||hit.filters716){
  reader716(hit);return;
 }
 if(hit.presence716){
  if(s.live&&s.live.day!==day()){modal={type:"finish"};draw();return}
  if(!current(s)){beginCheck711(false);return}
  if(s.locked){msg("","Déverrouille le Direct avant de modifier les présences.");draw();return}
  if(!inSession47())dispatch("tab:observer");
  dispatch("present770");return
 }
 if(hit.action==="order715"){draw();dispatch("order715");return}
 if(hit.action?.startsWith("roll714:")&&s.live){dispatch("roll714:menu");return}
 if(hit.action==="recallMenu"&&current(s)){modal={type:"guardFind47"};draw();return}
 if(["settings","activityMenu","tab:observer","recallMenu","session","confirmFinish"].includes(hit.action))observer47();
 if(["notes634","noteQuick634","journal38","late38"].includes(hit.action))draw();
 if(hit.starLens47){
  pauseReplay(true);cancelDay();resetSpan630();firstBilan69=false;tab="bilan";attendance=edit=false;
  lastBilanMode64=navigate63?"late":"direct";reportView=reportModes64[lastBilanMode64]="synthese";starLens47=true;
  window.scrollTo(0,0);openProfileDate59(winDays47().slice().sort().at(-1)||latestDay59());return
 }
 if(hit.attention){
  pauseReplay(true);cancelDay();resetSpan630();firstBilan69=false;tab="bilan";attendance=edit=false;
  lastBilanMode64=navigate63?"late":"direct";reportView=reportModes64[lastBilanMode64]="synthese";
  const run=s.run;
  openProfileDate59(latestDay59());
  let n=0;
  const show=()=>{if(tab!=="bilan"||run!==s.run||reportView!=="synthese"||modal)return;
   const panel=app.querySelector(".attention46");
   if(panel){panel.open=true;panel.scrollIntoView({block:"start"})}
   else if(++n<20)setTimeout(show,100)
  };requestAnimationFrame(show);return
 }

 if(hit.action){if(["feedback770","about710"].includes(hit.action))draw();dispatch(hit.action);return;}
 if(hit.code!==undefined){search=hit.code;rosterFilter="tous";dispatch("tab:codes");return;}
 if(hit.group&&find48(hit.group)){modal={type:"manage48",gid:hit.group};draw();return;}
 if(hit.report){
  pauseReplay(true);if(tab!=="bilan")cancelDay();
  const mode=navigate63?"late":"direct";
  if(tab!=="bilan"){
   resetSpan630();firstBilan69=false;lastBilanMode64=mode;attendance=edit=false;
   tab="bilan";reportView=reportModes64[mode]=hit.report;
   window.scrollTo?.(0,0);openProfileDate59(latestDay59());return;
  }
  dispatch("report:"+hit.report);return;
 }
 if(hit.day){pauseReplay(true);resetSpan630();scope="jour";tab="bilan";
  firstBilan69=false;archiveSession=false;reportSession="";attendance=edit=false;
  lastBilanMode64=navigate63?"late":"direct";reportModes64[lastBilanMode64]=hit.recallOnly?"deferred":"synthese";
  window.scrollTo?.(0,0);activityFilter=hit.title||"";filterGroup="";filter="";reportView=hit.recallOnly?"deferred":"synthese";request("day",{d:hit.day,checkKind60:hit.checkKind?hit.title:""});}
}

let frozenY57=null, shownAgenda63="";
let fitFrame611=0, fitLandscape611=null;
function fitObserver611(){
 fitFrame611=0;
 app.toggleAttribute("data-big630",parseFloat(getComputedStyle(document.documentElement).fontSize)>=19);
 if(modal||tab!=="observer"||typeof window.innerHeight!=="number")return;
 const view=app.querySelector?.("[data-board-scroll611]");
 if(!view?.getBoundingClientRect)return;
 const board=view.closest(".board"), slot=board.querySelector(".board-slot614"), meta=board.querySelector(".board-meta611");
 const screen=window.visualViewport;
 // Work in layout pixels even when the WebView's visual viewport is zoomed.
 const visual=screen?.height&&screen.height*(screen.scale||1);
 const plain761=screen&&Math.abs((screen.scale||1)-1)<=.02;
 const bottom761=plain761?Math.floor(screen.height+Math.max(0,screen.offsetTop)):visual;
 const height=bottom761>0&&(plain761||bottom761>window.innerHeight*.78)?Math.min(bottom761,window.innerHeight):window.innerHeight;
 const landscape=window.matchMedia?.("(orientation:landscape) and (min-width:560px) and (max-height:520px)")?.matches??false;
 const changed=fitLandscape611!==null&&fitLandscape611!==landscape;fitLandscape611=landscape;
 if(changed){sideTools50();window.scrollTo?.(0,0)}
 placePanel712(board,landscape);
 const stable=true;
 board.classList.toggle("compact-seats611",stable);
 board.classList.toggle("stable-board614",stable);
 view.style.top="";const scroll45=Number(view.dataset.y45)||view.scrollTop;delete view.dataset.y45;view.removeAttribute("data-overflow611");view.style.removeProperty("--board-fit611");view.style.removeProperty("--row-gap617");view.style.removeProperty("--board-air617");slot.style.removeProperty("--board-slot614");
 if(board.hasAttribute("data-fit616")){
  const actions=app.querySelector(".observer-actions611");
  const controls=Array.from(actions?.children||[]).filter(el=>!el.matches(".agenda-suggest63"));
  const last=controls[controls.length-1];

  const footer639=app.querySelector(".observer-footer");
  const tail639=landscape?Math.max(7,(parseFloat(getComputedStyle(app).paddingBottom)||0)+2):Math.ceil((footer639&&last?Math.max(0,footer639.getBoundingClientRect().bottom-last.getBoundingClientRect().bottom):0)+(parseFloat(getComputedStyle(app).paddingBottom)||0)+6);
  board.classList.remove("trim461","mini461");
 // Mesurer le plan à son emplacement définitif, même pendant son entrée.
 const transform50=getComputedStyle(board).transform;
 const lift50=transform50!=="none"&&window.DOMMatrixReadOnly?new DOMMatrixReadOnly(transform50).m42:0;
 const room461=()=>{
   if(!landscape&&footer639&&board.closest("[data-sort730],[data-blocks712]")){
    // Mesurer toute la pile, quel que soit le bloc placé après le plan.
    const inset=(parseFloat(getComputedStyle(app.querySelector(".app-surface")).paddingBottom)||0)+(parseFloat(getComputedStyle(app).paddingBottom)||0)+6;
    return Math.floor(height-inset-(footer639.getBoundingClientRect().bottom+window.scrollY-slot.getBoundingClientRect().height))
   }
   return Math.floor(height-(parseFloat(getComputedStyle(app.querySelector(".app-surface")).paddingBottom)||0)-slot.getBoundingClientRect().top+lift50-window.scrollY
   -(board.getBoundingClientRect().bottom-slot.getBoundingClientRect().bottom)
   -(landscape||!last?0:last.getBoundingClientRect().bottom-board.getBoundingClientRect().bottom)-tail639)};

  board.classList.remove("dense48","single-line615","compact630","wide48");
  board.style.removeProperty("--seat615");
  const grids=[...view.querySelectorAll(".grille")],eps=view.querySelector(".epsGrid46"),plan=view.querySelector(".plan");
  const width=view.clientWidth,grid=!plan&&!eps&&grids.length===1?grids[0]:null;
  const size=grid?.childElementCount||0;
  let budget=Math.max(44,room461());
  if(plan?.classList.contains("free750")){fitRoom750(plan,view,board,width,budget)}else{
  // Un vrai plan conserve les rangées et les allées. Seule la grille libre change de colonnes.
  if(grid&&size){
   grid.style.removeProperty("--cap48");
   let best=-Infinity,cols=1;
   const maximum=Math.max(1,Math.min(size,10,Math.floor((width+4)/42)));
   for(let c=1;c<=maximum;c++){
    const n=Math.ceil(size/c),w=(width-(c-1)*5)/c,h=(budget-(n-1)*5)/n;
    const h0=Math.min(h,w*.94,size<=8?88:70),w0=Math.min(w,Math.max(45,1.58*h0),144);
    const score=Math.sqrt(h0*w0)-Math.max(0,39-h)*2.1-Math.max(0,40-w)*1.6-6*(n*c-size)/c-(size>=20&&c!==6?1:0);
    if(score>best){best=score;cols=c}
   }
   const gx=size<10&&width/cols>80?10:4;
   grid.style.setProperty("--count48",cols);
   grid.style.setProperty("--gx48",gx+"px");
   grid.classList.add("tiles48");
  }
  if(eps){
   const zones=grids.length;
   if(zones===4){
     eps.style.setProperty("--zones",2);
     for(const g of grids)g.style.setProperty("grid-template-columns","repeat(3,minmax(0,1fr))","important")
   }
   if(zones===4&&width>=274&&budget<200){
    eps.style.setProperty("--zones",4);
    for(const g of grids)g.style.setProperty("grid-template-columns","repeat(2,minmax(0,1fr))","important")
   }
   if(zones===2)for(const g of grids)g.style.setProperty("grid-template-columns","repeat("+(width>365&&budget<220?4:3)+",minmax(0,1fr))","important");
  }
  // Dans un plan, les passages et les rangées de places libres occupent aussi des pistes.
  const rows=plan?Math.max(1,Math.ceil(plan.querySelectorAll(":scope > .cell,:scope > .gap").length/7)):
   Math.max(1,new Set([...view.querySelectorAll(".grille .cell")].map(el=>Math.round(el.getBoundingClientRect().top))).size);
  const gapLines=eps?Math.max(...grids.map(g=>new Set([...g.children].map(c=>c.offsetTop)).size-1),0)*Math.ceil(grids.length/Number(eps.style.getPropertyValue("--zones"))):Math.max(0,rows-1)+(plan?plan.querySelectorAll(":scope > .row-aisle69").length:0);
  // Une même épaisseur pour les deux axes. Mesurer les pistes et les intervalles
  // avant la résolution des places, y compris les allées multiples et le plan inversé.
  const walks713=()=>{
   if(!plan)return;
   const h=plan.querySelectorAll(":scope > .row-aisle69").length;
   const v=plan.querySelectorAll(":scope > .aisle").length/rows;
   const gx=parseFloat(getComputedStyle(plan).columnGap)||0;
   const spaceX=plan.clientWidth-(6+v)*gx-7*44;
   const spaceY=budget-gapLines*4-rows*44-1;
   const desired=Math.round(Math.min(plan.clientWidth/7,budget/rows)*.54-22);
   const fit=Math.min(14,desired,v?spaceX/v:Infinity,h?spaceY/h:Infinity);
   plan.style.setProperty("--walk713",Math.max(1,Math.floor(fit))+"px")
  };
  walks713();
  view.style.setProperty("--row-gap617","3px");
  const height44=Math.ceil(view.getBoundingClientRect().height);
  let fixed=Math.max(0,height44-44*rows-3*gapLines);
  if(!app.hasAttribute("data-full640")&&!landscape&&budget<(height<550&&innerWidth>=300&&innerWidth<=430?rows*44+fixed+gapLines*5:rows*35+fixed+gapLines*2)&&!eps){
   board.classList.add("trim461");
   if(!board.querySelector(".scope48")&&!board.querySelector(".gestureSlot47:not(:empty)"))board.classList.add("dense48");
   budget=Math.max(44,room461());
   walks713();
   fixed=Math.max(0,Math.ceil(view.getBoundingClientRect().height)-44*rows-3*gapLines);
  }
  // Résoudre d’abord la largeur réelle de chaque place, puis répartir les pixels libres.
  const seatWidth=view.querySelector(".seat-card")?.offsetWidth||44;
  const largePlan731=plan&&Math.min(innerWidth,innerHeight)>480;
  const vertical761=plan&&app.hasAttribute("data-full640")&&innerWidth<=560&&innerWidth<innerHeight;
  const maxSeat=plan?Math.max(44,Math.min(largePlan731?168:98,Math.round(seatWidth*(vertical761?1.23:largePlan731?1.19:landscape?1.09:1.06)))):Math.min(size>0&&size<=8?86:68,Math.max(40,Math.floor(seatWidth*.99)));
  let gap=budget<fixed+rows*41+gapLines*4?2:Math.min(10,Math.max(4,Math.round(budget/rows*.10)));
  // Protéger les cibles de 44 px si une réduction de l’espacement suffit.
  if(plan&&gapLines)gap=Math.max(2,Math.min(gap,Math.floor((budget-fixed-rows*44-1)/gapLines)));
  const minSeat=34;
  let target=Math.max(minSeat,Math.min(maxSeat,Math.floor((budget-fixed-gapLines*gap-1)/rows)));
  const spare=budget-fixed-target*rows;
  if(spare>0&&gapLines)gap=Math.max(2,Math.min(plan?(vertical761?Math.min(42,Math.round(budget/rows*.27)):largePlan731?32:20):16,Math.floor(spare/(gapLines+1.35))));
  if(plan&&gapLines>0){
   const want=({tight:4,normal:9,wide:16})[layout730.spacing780]??Math.max(gap,landscape?9:10);
   // Les allées explicites font partie du coût fixe. Préserver les cibles quand il reste peu de place.
   const feasible=Math.floor((budget-fixed-1-rows*44)/gapLines);
   if(feasible>=2){
    gap=Math.min(feasible,want);
    target=Math.max(44,Math.min(maxSeat,Math.floor((budget-fixed-1-gapLines*gap)/rows)));
   }
   board.toggleAttribute("data-dense780",gap<5);
  }else board.removeAttribute("data-dense780");
  const resolve=()=>{
   board.style.setProperty("--seat615",target+"px");
   view.style.setProperty("--row-gap617",gap+"px");
   const simple=target<(landscape?44:42)&&prefs().legend&&levelLook(prefs())==="couleur"&&!board.classList.contains("dense48");
   board.classList.toggle("single-line615",simple);
   board.classList.toggle("compact630",target<44);
   board.classList.toggle("wide48",target>=57&&seatWidth>=70);
   if(grid)grid.style.setProperty("--cap48",Math.max(58,Math.round(target*1.62))+"px")
  };
  resolve();
  const extra=Math.ceil(view.getBoundingClientRect().height)-budget;
  if(extra>0&&(target>minSeat||gap>2)){
    const take=Math.min(gap-2,Math.ceil(extra/Math.max(1,gapLines)));gap-=take;
    target=Math.max(minSeat,target-Math.ceil(Math.max(0,extra-take*gapLines)/rows));
    resolve()
  }
  }
  slot.style.setProperty("--board-slot614",budget+"px");
  slot.style.setProperty("--reserve761",Math.max(0,height-budget)+"px");
  watchRoom48(board);
  const names630=[...view.querySelectorAll(".seat-code")];
  for(const name of names630)if(name.style.transform)name.removeAttribute("style");
  const tight630=names630.filter(x=>x.scrollWidth>x.clientWidth).map(x=>[x,Math.max(0.55,(x.clientWidth-1)/x.scrollWidth)]);
  for(const [x,scale] of tight630){x.style.transform="scaleX("+scale+")";x.style.overflow="visible";x.style.width="max-content";x.style.maxWidth="none";}
  if(view.scrollHeight>budget+1){
   view.setAttribute("data-overflow611","");align722(slot,view);view.style.setProperty("--board-fit611",budget+"px");slot.style.setProperty("--board-slot614",budget+"px");view.scrollTop=scroll45;view.tabIndex=0;view.setAttribute("aria-description","Faire défiler pour voir les autres élèves.");return;
  }
  view.removeAttribute("data-overflow611");
  view.removeAttribute("aria-description");view.tabIndex=-1;align722(slot,view);
  return;
 }

}
// Lorsqu’un plan remplace une autre vue, fixer sa taille avant la première image.
// ResizeObserver garde la main sur les ajustements ultérieurs.
function fitNow750(){
 if(fitFrame611)window.cancelAnimationFrame?.(fitFrame611);
 fitFrame611=0;
 if(!note634)fitObserver611();
}
function queueFit611(){if(note634)return;
 if(typeof window.requestAnimationFrame!=="function")return;
 if(fitFrame611)window.cancelAnimationFrame?.(fitFrame611);
 fitFrame611=window.requestAnimationFrame(()=>{
  const y=window.scrollY, wasLandscape=fitLandscape611;
  fitObserver611();
  if(y&&!app.hasAttribute("data-full640")&&!modal&&!restoring636&&!note634&&tab==="observer"&&wasLandscape===fitLandscape611&&Math.abs(window.scrollY-y)>0.5)window.scrollTo(0,y);
 });
}
window.addEventListener?.("resize",()=>{
 refit723();
 const body=app.querySelector(".sheet-body629");if(body)window.requestAnimationFrame(()=>{
  body.dispatchEvent(new Event("scroll"));
  if(body.contains(document.activeElement))document.activeElement.scrollIntoView({block:"nearest"});
 });
});
// Après rotation, Safari peut stabiliser la hauteur visible après le dernier resize.
let lateFit723=[],lastAxis780=innerWidth>innerHeight,stable780=0;
function settle780(){
 if(stable780)cancelAnimationFrame(stable780);
 let prev="",same=0,steps=0;
 function step(){
  stable780=0;
  if(document.hidden||modal||note634||tab!=="observer"||!app.hasAttribute("data-full640"))return;
  const vp=window.visualViewport;
  const key=[innerWidth,innerHeight,vp?.width,vp?.height,vp?.offsetTop].join("/");
  same=key===prev?same+1:0;prev=key;
  if(same<2&&++steps<18){stable780=requestAnimationFrame(step);return}
  if(Math.abs((vp?.scale||1)-1)>.02)return;
  layout441();sideTools50();fitNow750();
 }
 stable780=requestAnimationFrame(step)
}
function refit723(event){
 const axis=innerWidth>innerHeight,turned=axis!==lastAxis780||event?.type==="orientationchange";
 lastAxis780=axis;
 if(tab==="observer"&&!modal&&!edit&&!attendance&&!note634){
  if(turned){
   boardStop50();stop722();cancelPress632();
   if(app.hasAttribute("data-full640")){
    const view=app.querySelector("[data-board-scroll611]");
    if(view){view.style.top="";view.style.removeProperty("--board-fit611");view.removeAttribute("data-overflow611")}
    if(Math.abs((window.visualViewport?.scale||1)-1)<.02)window.scrollTo(0,0);
   }
  }
  if(app.hasAttribute("data-full640"))settle780()
 }
 layout441();
 // Ne jamais attendre la fin d’une série de resize pour replacer les commandes du plein écran.
 if(!note634&&!modal&&tab==="observer"&&!edit&&!attendance&&app.hasAttribute("data-task47"))fitNow750();
 queueFit611();
 lateFit723.forEach(id=>clearTimeout(id));
 lateFit723=[];
 if(tab!=="observer"||document.hidden)return;
 lateFit723=[120,420,850].map(ms=>setTimeout(()=>{
  if(tab==="observer"&&!document.hidden){layout441();queueFit611()}
 },ms));
}
window.visualViewport?.addEventListener?.("resize",refit723);
window.visualViewport?.addEventListener?.("scroll",()=>{
 if(Math.abs((window.visualViewport.scale||1)-1)<=.02&&!modal&&!note634&&tab==="observer")queueFit611()
});
window.addEventListener?.("orientationchange",refit723);
window.visualViewport?.addEventListener?.("resize",boardStop50);
window.visualViewport?.addEventListener?.("scroll",boardStop50);
window.addEventListener?.("pageshow",refit723);
document.addEventListener("visibilitychange",refit723);
// La hauteur de la barre d’état et le chargement de la police peuvent changer après le premier rendu.
let resizeWatch48=null;
function watchRoom48(board){
 if(typeof ResizeObserver==="undefined")return;
 if(resizeWatch48?.board===board)return;
 resizeWatch48?.watch.disconnect();
 const watch=new ResizeObserver(entries=>{
   let dirty=false;
   for(const e of entries){
    const value=Math.round(e.contentRect[e.target===board?"width":"height"]*2);
    if(e.target._size48!==value){e.target._size48=value;dirty=true}
   }
   if(dirty&&board.isConnected&&!modal&&!edit&&!attendance&&!note634)queueFit611()
 });
 resizeWatch48={watch,board};
 for(const n of [board,...app.querySelectorAll(".observer-tools611,.observer-actions611,.observer-footer")]){
  if(n.offsetWidth===0)continue;
  const r=getComputedStyle(n),key=n===board?"width":"height";
  const pad=key==="height"?parseFloat(r.paddingTop)+parseFloat(r.paddingBottom):parseFloat(r.paddingLeft)+parseFloat(r.paddingRight);
  n._size48=Math.round(((key==="height"?n.clientHeight:n.clientWidth)-pad)*2);watch.observe(n)
 }
}
// Réutiliser les dimensions de la même vue avant que WebKit calcule le
// défilement. Sinon, même un écran masqué par un panneau saute d'une rangée.
function boardFrame630(){
 const view=app.querySelector("[data-board-scroll611]");
 if(!view||tab!=="observer"||edit||attendance)return;
 const board=view.closest(".board"), slot=view.closest(".board-slot614");
 const key=view.dataset.boardScroll611,scroll45=view.scrollTop;
 // Si une confirmation disparaît en bas de page, réserver sa hauteur
 // jusqu’au retour en haut évite que le navigateur remonte le défilement.
 const footer630=(frozenY57??window.scrollY)>0?app.querySelector(".observer-footer")?.getBoundingClientRect().height:0;
 return ()=>{
  const now=app.querySelector("[data-board-scroll611]");
  if(!now||now.dataset.boardScroll611!==key)return;
  const panel=now.closest(".board");
  const footer=footer630&&app.querySelector(".observer-footer");
  if(footer)footer.style.minHeight=footer630+"px";
  panel.className=board.className;
  panel.style.cssText=board.style.cssText;
  const previous48=view.querySelector(".tiles48"), replacement48=now.querySelector(".grille");
  if(previous48&&replacement48&&!now.querySelector(".epsGrid46")&&previous48.childElementCount===replacement48.childElementCount){
   replacement48.classList.add("tiles48");replacement48.style.cssText=previous48.style.cssText
  }
  now.style.cssText=view.style.cssText;
  if(scroll45){now.setAttribute("data-overflow611","");now.scrollTop=scroll45;now.dataset.y45=String(scroll45)}
  now.closest(".board-slot614").style.cssText=slot.style.cssText;
 };
}
// En paysage, le contenu de la feuille est la zone à faire défiler.
window.ixBlock722=()=>current(s)?"Mets la séance en pause avant de mettre à jour.":(pending||writeError||acked!==s.rev||blocked||pendingWrites626()||note634||edit||attendance||suspended634())?"Attends la confirmation de sauvegarde.":"";
function sync721(){
 const t=app.querySelector('#save');if(!t)return;
 t.classList.toggle('pending750',t.textContent==='Enregistrement…');
 t.classList.toggle('saved721',t.textContent==="Enregistré sur cet appareil");
 const state=app.querySelector('[data-state12]');
 if(state){
  const msg=t.textContent,good=msg==="Enregistré sur cet appareil", busy=msg==="Enregistrement…"||msg==="Action en cours…";
  const label=good?'Carnet local':busy?'En cours…':msg==="Données de démonstration"?'Démonstration':'À vérifier';
  if(state.textContent!==label){state.textContent=label;state.closest('button').dataset.local12=good?'ok':busy?'busy':'check'}
 }
 const copy=app.querySelector('#copy721');if(copy&&copy.textContent!==t.textContent)copy.textContent=t.textContent;
}
new MutationObserver(ms=>{if(ms.some(m=>m.target.id==="save"||m.target.parentElement?.id==="save"))sync721()}).observe(app,{subtree:true,childList:true,characterData:true});
function writeStatus630(){
 sync721();
 if(undoTicket48&&(writeError||!safeUndo48(undoTicket48)))clearUndo48();
 receipt638();
  if(note634&&writeError)noteButton634();
  let warn=document.getElementById("warning630");
  if(!writeError||acked>=s.rev||demoReport631){warn?.remove();return;}
  if(warn)warn.textContent=caution634();
  if(!warn){
   warn=document.createElement("div");warn.id="warning630";warn.setAttribute("role","alert");const sheet=app.querySelector(".sheet"),place=app.querySelector(".observer-tools611 :is(.context-status,.context-status618)");
   if(sheet)sheet.querySelector(".sheet-head").after(warn);
   else if(place)place.appendChild(warn);
   else app.prepend(warn);
   warn.textContent=caution634();
  }
}

// Après l’ouverture d’un détail, montrer la suite tout en conservant le titre dans le panneau.
function unfold48(summary,pane){
 if(!pane?.isConnected||!summary.isConnected)return;
 pane.refresh48?.();
 const item=summary.parentElement;
 if(!item?.open||pane.clientHeight>=pane.scrollHeight)return;
 const b=pane.getBoundingClientRect(),r=item.getBoundingClientRect(),s=summary.getBoundingClientRect();
 const delta=Math.min(r.bottom-b.bottom+9,s.top-b.top-6);
 if(delta>1){
  const y=pane.scrollTop+delta,end=pane.scrollHeight-pane.clientHeight;
  pane.scrollTop=end-y<20?end:y;
  pane.refresh48?.();
 }
}
if(BOOT.native){
 document.addEventListener("click",ev=>{
  const summary=ev.target?.closest?.("summary");
  const pane=summary?.closest("#app.native .sheet-scroll629>.sheet-body629,#app.native.bilan-layout613 .report-body");
  if(pane&&!pane.closest(".sheet.edit641,.recall-sheet62"))pane.intent48=summary.parentElement;
 },true);
 document.addEventListener("toggle",ev=>{
  if(ev.target?.tagName!=="DETAILS")return;
  const item=ev.target,pane=item.closest("#app.native .sheet-scroll629>.sheet-body629,#app.native.bilan-layout613 .report-body");
  if(!pane)return;
  pane.refresh48?.();
  if(pane.intent48!==item)return;
  pane.intent48=null;
  const summary=item.querySelector(":scope>summary");
  if(item.open&&summary)requestAnimationFrame(()=>unfold48(summary,pane));
 },true);
 const recheck48=()=>requestAnimationFrame(()=>document.querySelector("#app.native .sheet-scroll629>.sheet-body629")?.refresh48?.());
 window.addEventListener("resize",recheck48,{passive:true});
 window.visualViewport?.addEventListener("resize",recheck48,{passive:true});
}


function swipeSearch761(sheet){
 const surface=sheet.closest(".veil"),pane=sheet.querySelector(".sheet-body629"),head=sheet.querySelector(".sheet-head");
 if(!surface||!head||!pane||!sheet.querySelector("#global-search")||sheet.hasAttribute("data-swipe721"))return;
 sheet.dataset.swipe721="";sheet.dataset.searchSwipe761="";
 const sides=()=>sheet.toggleAttribute("data-sides750",pane.scrollTop>1);
 pane.addEventListener("scroll",sides,{passive:true});sides();
 let drag;
 const reset=()=>{sheet.style.removeProperty("translate");drag=null};
 function start(e,t,mouse=false){
  reset();
  if(!t||modal?.type!=="globalSearch"||e.target.closest("textarea,select,[contenteditable],input:not(#global-search)"))return;
  const r=sheet.getBoundingClientRect(),v=window.visualViewport;
  const bottom=(v?.offsetTop||0)+(v?.height||innerHeight);
  // Une liste déjà défilée garde le geste jusqu’au relâchement, même arrivée en haut.
  // Le titre ou les marges latérales permettent toujours de quitter la recherche.
  const inside=pane.contains(e.target);
  const edge=Math.min(t.clientX-r.left,r.right-t.clientX)<=28;
  if(mouse&&inside&&t.clientX>=pane.getBoundingClientRect().left+pane.clientWidth)return;
  drag={id:t.identifier??t.pointerId,x:t.clientX,y:t.clientY,mouse,owner:modal,
   limit:Math.max(17,Math.min(48,(bottom-t.clientY)*.45)),inside,at:pane.scrollTop,
   close:!inside||edge||pane.scrollTop<=1,field:e.target.id==="global-search"}
 }
 function move(e,t,mouse=false){
  const d=drag;if(!d||d.mouse!==mouse)return;
  if(!t||d.id!==(t.identifier??t.pointerId)||d.owner!==modal||!sheet.isConnected)return reset();
  const dx=t.clientX-d.x,dy=t.clientY-d.y;
  if(!d.kind){
   if(Math.max(Math.abs(dx),Math.abs(dy))<8)return;
   if(Math.abs(dx)>Math.abs(dy)*.72){
    if(mouse&&!d.field)cancelPress632();
    return reset()
   }
   if(dy>0&&d.close&&e.cancelable)d.kind="close";
   else if(mouse&&d.inside)d.kind="scroll";
   else return reset();
   cancelPress632();
   if(mouse)try{surface.setPointerCapture(t.pointerId)}catch{}
  }
  if(e.cancelable)e.preventDefault();
  if(d.kind==="scroll"){pane.scrollTop=d.at-dy;return}
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches)sheet.style.translate="0 "+Math.max(0,Math.min(88,dy*.65))+"px"
 }
 function end(e,t,mouse=false){
  const d=drag;if(!d||d.mouse!==mouse)return;
  reset();
  if(!d.kind||!t||d.id!==(t.identifier??t.pointerId))return;
  if(e.cancelable)e.preventDefault();
  if(d.kind!=="close"||d.owner!==modal||!sheet.isConnected||modal?.type!=="globalSearch")return;
  const dy=t.clientY-d.y;
  if(dy<d.limit||Math.abs(t.clientX-d.x)>dy*.72)return;
  // Conserver le chemin de « Fermer » et neutraliser le clic de compatibilité.
  cancelPress632();suppress=Date.now()+450;
  head.querySelector('[data-a="close"]:not(:disabled)')?.click()
 }
 surface.addEventListener("touchstart",e=>start(e,e.touches.length===1&&e.touches[0]),{passive:true});
 surface.addEventListener("touchmove",e=>move(e,e.touches.length===1&&e.touches[0]),{passive:false});
 surface.addEventListener("touchend",e=>end(e,!e.touches.length&&e.changedTouches[0]),{passive:false});
 surface.addEventListener("touchcancel",reset);
 surface.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.isPrimary&&e.button===0&&!e.ctrlKey)start(e,e,true)});
 surface.addEventListener("pointermove",e=>{if(e.pointerType==="mouse")move(e,e.buttons===1&&e,true)});
 surface.addEventListener("pointerup",e=>{if(e.pointerType==="mouse")end(e,e,true)});
 for(const name of ["pointercancel","lostpointercapture","pointerleave"])surface.addEventListener(name,()=>{if(drag?.mouse)reset()})
}
function swipe721(sheet,closeDialog=null){
 const type=closeDialog?"dialog":modal?.type;
 if(type==="globalSearch"&&sheet)return swipeSearch761(sheet);
 const easy=!!closeDialog||["present770","mainMenu","more47","settings","lateOptions623","display","views47","scope47","viewPicker","plans624","reportViews","suite45","launchDetails628","update722","share750"].includes(type);
 if(!sheet||sheet.hasAttribute("data-swipe721")||!easy&&!["labRead48","scopeRead48","profile","schoolTrial","reportPeriod"].includes(type))return;
 // Un glissement ne doit pas abandonner une modification d’apparence en cours.
 if(type==="display"&&dirty750(modal))return;
 const pane=closeDialog?sheet:sheet.querySelector(".sheet-body629"),head=sheet.querySelector(closeDialog?"header":".sheet-head");
 if(!pane||!head)return;
 sheet.dataset.swipe721="";let drag=null;
 const reset=()=>{sheet.style.removeProperty("translate");drag=null};
 if(easy){
  const show=()=>sheet.toggleAttribute("data-sides750",pane.scrollTop>1);
  pane.addEventListener("scroll",show,{passive:true});show()
 }
 const start=(ev,t,mouse=false)=>{
  reset();
  if(!t||mouse&&!easy)return;
  if(ev.target.closest("input,textarea,select,a,[contenteditable],[role=slider],.grip726,.save639,[data-a=install722]"))return;
  if(!easy&&ev.target.closest("button,summary"))return;
  const r=sheet.getBoundingClientRect();
  // En cours de lecture, seuls les bords et le titre ferment la feuille.
  // Une liste défilée jusqu’en haut pendant ce geste reste ouverte.
  const edge=easy&&!closeDialog&&Math.min(t.clientX-r.left,r.right-t.clientX)<=36;
  if(closeDialog&&(!sheet.open||sheet.classList.contains("big640")||t.clientX<r.left||t.clientX>r.right||t.clientY<r.top||t.clientY>r.bottom))return;
  if(closeDialog&&ev.target.closest("header")==null){
   for(let n=ev.target;n&&n!==sheet;n=n.parentElement)
    if(n.scrollHeight>n.clientHeight+1&&/auto|scroll/.test(getComputedStyle(n).overflowY))return;
  }
  if(!(closeDialog?ev.target.closest("header"):head.contains(ev.target))&&!edge&&pane.scrollTop>1)return;
  const limit=easy?Math.min(46,Math.max(24,(innerHeight-t.clientY)*.45)):62;
  drag={x:t.clientX,y:t.clientY,id:t.identifier??t.pointerId,mouse,dy:0,owner:modal,limit};
 };
 const move=(ev,t,mouse=false)=>{
  if(!drag||drag.mouse!==mouse)return;
  if(!t||drag.owner!==modal||!ev.cancelable||(t.identifier??t.pointerId)!==drag.id)return reset();
  const dy=t.clientY-drag.y,dx=Math.abs(t.clientX-drag.x);
  if(!drag.dy&&Math.max(dx,Math.abs(dy))<8)return;
  if(dy<=0||dx>dy*.75)return reset();
  if(!drag.dy){
   cancelPress632();
   if(mouse&&sheet.isConnected)sheet.setPointerCapture(t.pointerId);
  }
  ev.preventDefault();drag.dy=dy;
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches)sheet.style.translate="0 "+Math.min(88,dy*.65)+"px";
 };
 const end=(ev,t,mouse=false)=>{
  const d=drag;if(!d||d.mouse!==mouse)return;
  reset();
  if(!d.dy||!t||(t.identifier??t.pointerId)!==d.id)return;
  if(ev.cancelable)ev.preventDefault();
  const dy=t.clientY-d.y;
  if(d.owner===modal&&sheet.isConnected&&dy>=d.limit&&Math.abs(t.clientX-d.x)<=dy*.75){
   if(closeDialog){if(sheet.open)closeDialog()}
   else head.querySelector('[data-a="close"]:not(:disabled)')?.click()
  }
 };
 sheet.addEventListener("touchstart",ev=>start(ev,ev.touches.length===1&&ev.touches[0]),{passive:true});
 sheet.addEventListener("touchmove",ev=>move(ev,ev.touches.length===1&&ev.touches[0]),{passive:false});
 sheet.addEventListener("touchcancel",reset);
 sheet.addEventListener("touchend",ev=>end(ev,!ev.touches.length&&ev.changedTouches[0]),{passive:false});
 // Une pression maintenue puis glissée à la souris ou au pavé tactile.
 // La molette et le défilement à deux doigts restent natifs.
 if(easy){
  sheet.addEventListener("pointerdown",ev=>{
   if(ev.pointerType==="mouse"&&ev.button===0&&ev.isPrimary)start(ev,ev,true)
  });
  sheet.addEventListener("pointermove",ev=>{
   if(ev.pointerType==="mouse")move(ev,ev.buttons===1&&ev,true)
  });
  sheet.addEventListener("pointerup",ev=>{
   if(ev.pointerType==="mouse")end(ev,ev,true)
  });
  for(const name of ["pointercancel","lostpointercapture","pointerleave"])sheet.addEventListener(name,()=>{
   if(drag?.mouse)reset()
  });
 }
}
function wireMenu630(sheet){
 swipe721(sheet);initMobile726(sheet);
 if(modal?.route50)wirePrep50(sheet);
 const finder=sheet.querySelector(".finder47 .field47");
 if(finder){
  const heading=sheet.querySelector(".sheet-heading62");
  heading.querySelector("h2").classList.add("sr-only");
  heading.appendChild(finder);
 const show=document.createElement("button");show.type="button";show.className="foldKey47";show.textContent="Résultats";
 show.onclick=()=>{releaseGlobalSearch627();show.blur()};heading.after(show);
  return
 }
 const body=sheet.querySelector(".sheet-body629");if(!body)return;
 const head=sheet.querySelector(".sheet-head"),btn=document.createElement("button");
 btn.type="button";btn.className="jump630";btn.dataset.a="jump630";btn.hidden=true;
 head.insertBefore(btn,head.lastElementChild);
 const menu770=sheet.querySelector(".options740"),quick770=menu770?.querySelector(".quick760");
 const search770=sheet.querySelector(":scope>button.find761");
 const sections715=body.querySelectorAll(".settings731 .section715");
 let wide715=false;
 function refresh(){
  if(sections715.length){
   const next=matchMedia("(min-width:740px)").matches;
   if(next&&!wide715)for(const item of sections715)item.open=true;
   wide715=next;
  }
  if(quick770&&search770&&BOOT.native){
   // La recherche reste fixe. Si la feuille est trop courte pour garder
   // trois lignes de commandes, les favoris rejoignent la liste défilante.
   const docked=quick770.parentNode===sheet;
   const room=sheet.clientHeight-head.offsetHeight-search770.offsetHeight-quick770.offsetHeight;
   const dock=matchMedia("(max-width:739px) and (orientation:portrait)").matches&&room>=(docked?165:190);
   if(dock!==docked){
    const focus=quick770.contains(document.activeElement)?document.activeElement:null;
    if(dock)sheet.append(quick770);else menu770.prepend(quick770);
    focus?.focus({preventScroll:true})
   }
  }
  menu770?.toggleAttribute("data-dense770",body.clientHeight<410);
  const limit=body.scrollHeight-body.clientHeight,atEnd=body.scrollTop>=limit-6;
  btn.hidden=limit<=1;
  const label=atEnd?"Début ↑":"Fin ↓";
  if(btn.textContent!==label){btn.textContent=label;btn.setAttribute("aria-label",atEnd?"Revenir au début de la liste":"Aller à la fin de la liste");}
 }
 body.refresh48=refresh;body.addEventListener("scroll",refresh,{passive:true});
 btn.addEventListener("click",e=>{
  e.stopPropagation();
  const end=body.scrollTop<body.scrollHeight-body.clientHeight-6;
  body.scrollTop=end?body.scrollHeight:0;refresh();
  const choices=sections715.length?[...body.querySelectorAll("summary,button:not(:disabled)")].filter(e=>e.getClientRects().length):body.querySelectorAll("button:not(:disabled)");
  choices[end?choices.length-1:0]?.focus({preventScroll:true});
 });
 refresh();
}
// Le plan et la saisie n’attendent jamais le chargement des vues de consultation.
let views633=null, unavailable633=false, wait633=null, ticket633=0, target633="";
function abandon633(){
 if(wait633!==null)clearTimeout(wait633);
 wait633=null;unavailable633=false;target633="";
}
function needsViews633(){return tab!=="observer"&&!views633&&!unavailable633;}
function secondary633(){
 if(views633)return (tab==="bilan"?views633.bilan:tab==="codes"?views633.codesView:views633.filesView)();
 if(unavailable633)return '<section class="panel"><p class="notice err" role="alert">Cette vue ne s’ouvre pas. Tu peux revenir à Observer.</p><div class="row">'+b("Réessayer","retry633",'class="primary"')+b("Observer","tab:observer")+'</div></section>';
 if(wait633===null){
  // L’intention existe même si deux gestes surviennent entre deux lectures.
  // Une relance ne dépend jamais de la lecture de l’échec précédent.
  target633=tab;
  const ticket=++ticket633;
  wait633=setTimeout(()=>{
  if(ticket!==ticket633||target633!==tab)return;
  wait633=null;
  if(needsViews633()){unavailable633=true;if(!modal)draw();}
  },4000);
 }
 const what=tab==="bilan"?"du bilan":tab==="codes"?"des groupes":"des fichiers";
 return '<section class="panel"><p role="status">Ouverture '+what+'…</p></section>';
}
function register633(views){
 if(views633)return;
 if(!views||!["bilan","codesView","filesView"].every(k=>typeof views[k]==="function"))throw Error("Vues incomplètes");
 views633=views;abandon633();
 // Un retour à Observer ou un menu entre-temps doit rester intact.
 if(tab!=="observer"&&!modal)draw();
}

// La couche éphémère ne contient ni action ni identifiant d'élève cliquable.
// Ne jamais animer les boîtes utilisées par fitObserver611 et le suivi tactile.
let boardTrip50=null;
function boardStop50(){
 const trip=boardTrip50;if(!trip)return;
 boardTrip50=null;
 trip.view?.removeAttribute("data-moving50");trip.layer?.remove();
 for(const a of trip.active)a.cancel();
 clearTimeout(trip.end);
}
for(const type of ["pointerdown","touchstart","keydown","resize","orientationchange","visibilitychange","scroll"])
 window.addEventListener(type,boardStop50,{passive:true,capture:true});
function boardShot50(full){
 const view=app.querySelector(".board-scroll611[data-board-scroll611]");
 if(!view||view.querySelector(".epsGrid46")||tab!=="observer"||edit||attendance||note634||document.hidden)return;
 const board=view.closest(".board"),bounds=view.getBoundingClientRect();
 const cards=new Map(),big=app.hasAttribute("data-full640");
 for(const el of view.querySelectorAll(".seat-card[data-p]")){
  const r=el.getBoundingClientRect();
  if(!r.width||r.top<bounds.top-1||r.bottom>bounds.bottom+1||r.top<0||r.bottom>innerHeight+1||r.left<0||r.right>innerWidth+1)continue;
  cards.set(el.dataset.p,{el,r})
 }
 const bars=[];
 if(full&&!big)for(const el of app.querySelectorAll(".app-surface>.band49,.board .barContext47,.observer-tools611>.barContext47")){
  const r=el.getBoundingClientRect();if(r.width&&r.height)bars.push({el,r})
 }
 return {view,board,cards,bars,big,full,rect:full?board.getBoundingClientRect():null,key:view.dataset.boardScroll611,run:s.run,w:innerWidth,h:innerHeight};
}
function boardFrom50(a){
 if(!/^(?:expand|view|chooseView|cohort|activate48|useAim48)(:|$)/.test(a))return;
 try{
  boardStop50();
  if(!app.animate||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  return boardShot50(a==="expand")
 }catch(_){}
}
function boardTo50(src){
 if(!src||modal)return;
 const trip=boardTrip50={active:[]};
 const start=()=>{
  if(boardTrip50!==trip)return;
  try{
   if(fitFrame611&&!trip.waited){trip.waited=true;requestAnimationFrame(start);return}
   const end=boardShot50(src.full);
   if(!end||modal||end.run!==src.run||end.w!==src.w||end.h!==src.h||src.key===end.key&&src.big===end.big||
      !src.cards.size||!end.cards.size||matchMedia("(prefers-reduced-motion: reduce)").matches){boardStop50();return}
   boardTravel50(src,end,trip)
  }catch(_){boardStop50()}
 };
 requestAnimationFrame(start)
}
function boardTravel50(src,end,trip){
 const put=(parent,name)=>{
  const el=document.createElement("div");el.className=name;parent.appendChild(el);return el
 };
 const layer=trip.layer=put(app.querySelector(".app-surface"),"flight50");
 layer.setAttribute("aria-hidden","true");layer.inert=true;
 const copyEl=(parent,el,r)=>{
   const node=el.cloneNode(true);
   for(const e of [node,...node.querySelectorAll("[id],[data-a],[data-p]")]){
    for(const n of ["id","data-a","data-p"])e.removeAttribute(n)
   }
   for(const old of node.querySelectorAll(".ghost49,.halo47,.spark47"))old.remove();
   node.classList.remove("pulse48","aimSeat47");node.tabIndex=-1;
   node.style.cssText="left:"+r.left+"px!important;top:"+r.top+"px!important;width:"+r.width+"px!important;height:"+r.height+"px!important";
   parent.appendChild(node);return node
 };
 const duration=src.full?238:286;
 const move=(el,frames,ms,delay=0)=>{
   const a=el.animate(frames,{duration:ms,delay,easing:"cubic-bezier(.27,.65,.25,1)",fill:"both"});
   trip.active.push(a);return a
 };
 const board=put(layer,"board "+[...end.board.classList].filter(k=>["compact630","wide48","single-line615"].includes(k)).join(" "));
 board.setAttribute("data-fit616","");board.style.setProperty("--seat615",end.board.style.getPropertyValue("--seat615"));
 const row=put(board,end.view.querySelector(".plan")?"plan":"grille");
 // Replier les commandes vers leur bord, en conservant le cadre des places.
 if(src.full){
  const fold={transform:"perspective(500px) rotateX(-76deg) scaleY(.55)",opacity:0},open={transform:"none",opacity:1};
  // Le bord du plateau suit les pastilles lors du retour au format réduit.
  const horizontal=end.rect.left-src.rect.left>5;
  if(!end.big&&(horizontal||end.rect.top-src.rect.top>5)){
   const r=src.rect,bg=getComputedStyle(end.board);
   const patch=put(layer,"ledge50"),size=horizontal?end.rect.left-r.left:end.rect.top-r.top;
   patch.style.cssText="position:absolute;background:"+bg.backgroundColor+";left:"+r.left+"px;top:"+r.top+"px;width:"+(horizontal?size+1:r.width)+"px;height:"+(horizontal?r.height:size+1)+"px;border-radius:"+(horizontal?"14px 0 0 14px":"14px 14px 0 0")+";transform-origin:"+(horizontal?"right":"bottom");
   layer.prepend(patch);move(patch,[{transform:"none"},{transform:horizontal?"scaleX(0)":"scaleY(0)"}],duration)
  }
  const bars=end.big?src.bars:end.bars;
  for(const {el,r} of bars){
   const side=el.matches(".observer-tools611>.barContext47");
   const bar=copyEl(side?put(layer,"observer-tools611"):board,el,r);
   bar.style.transformOrigin="top";
   move(bar,end.big?[open,fold]:[fold,open],end.big?144:172,end.big?0:44);
   if(!end.big)move(el,[{opacity:0},{opacity:0}],duration)
  }
  for(const el of app.querySelectorAll(".observer-layout611 .observer-tools611,.app-surface>.observer-tools611")){
   move(el,[{opacity:0},{opacity:1}],145,end.big?82:56)
  }
 }
 // Les sortants s'effacent avant que les élèves retenus n'occupent l'espace.
 for(const [id,{el,r}] of src.cards)if(!end.cards.has(id)){
  const node=copyEl(row,el,r);
  move(node,[{transform:"none"},{opacity:0,transform:"scale(.78)"}],116)
 }
 for(const [id,{el,r}] of end.cards){
  const node=copyEl(row,el,r),old=src.cards.get(id)?.r;
  if(!old){move(node,[{opacity:0,transform:"scale(.8)"},{transform:"none"}],145,duration-145);continue}
  const dx=old.left+old.width/2-r.left-r.width/2,dy=old.top+old.height/2-r.top-r.height/2;
  const scale=Math.max(.4,Math.min(1.75,old.width/r.width,old.height/r.height));
  const from={transform:"translate("+dx+"px,"+dy+"px) scale("+scale+")"},to={transform:"none"};
  const long=!src.full&&Math.hypot(dx,dy)>68;
  const mid={transform:"translate("+dx*.47+"px,"+dy*.47+"px) scale("+(Math.min(1,scale)*.76)+")",opacity:.77};
  move(node,long?[from,mid,to]:[from,to],duration)
 }
 trip.view=end.view;trip.view.setAttribute("data-moving50","");
 const done=()=>{if(boardTrip50===trip)boardStop50()};
 trip.active[trip.active.length-1].onfinish=done;
 trip.end=setTimeout(done,duration+100)
}

// Seule la zone des résultats change. Le contexte reste le même.
let lensOrigin50=null;
const reducedRead50=()=>!Element.prototype.animate||matchMedia("(prefers-reduced-motion: reduce)").matches;
function switchLens50(){
 const page=app.querySelector(".report-body");
 const key=JSON.stringify([s.run,scope,selectedDay,filter,filterGroup,activityFilter,reportSession,archiveSession,range69,latestFocus69]);
 const showing=!starLens47;
 const oldStar=app.querySelector(showing?'[data-a="lens47"] svg':'.winPanel47>header svg,.emptyWins>svg');
 const oldRect=oldStar?.getBoundingClientRect();
 const prior=showing?null:lensOrigin50;
 lensOrigin50=!showing||!page?null:{key,y:page.scrollTop,windowY:window.scrollY,
  parts:[...page.querySelectorAll('details')].map(e=>[e.firstElementChild?.textContent,e.open])};
 if(page)page.scrollTop=0;
 starLens47=showing;
 window.scrollTo(0,0);draw();
 const next=app.querySelector(".report-body");
 if(!next)return;
 if(prior?.key===key){
   [...next.querySelectorAll('details')].forEach((e,i)=>{
    const part=prior.parts[i];
    if(part&&part[0]===e.firstElementChild?.textContent)e.open=part[1]
   });
   next.scrollTop=prior.y;window.scrollTo(0,prior.windowY)
 }
 // Les zones tactiles et le cadre ne bougent pas.
 if(reducedRead50())return;
 const star=app.querySelector(showing?'.winPanel47>header svg,.emptyWins>svg':'[data-a="lens47"] svg');
 const rect=star?.getBoundingClientRect();
 if(star&&rect?.width){
  const valid=oldRect?.width&&oldRect.top>=0&&oldRect.bottom<=innerHeight&&rect.top>=0&&rect.bottom<=innerHeight;
  const dx=valid?oldRect.left-rect.left:0,dy=valid?oldRect.top-rect.top:0;
  if(valid&&(Math.abs(dx)+Math.abs(dy))>24){
   const f=document.createElement("span");
   f.setAttribute("aria-hidden","true");f.className="starLift50";
   f.innerHTML=ic('win47');
   f.style.left=rect.left+"px";f.style.top=rect.top+"px";f.style.width=rect.width+"px";f.style.height=rect.height+"px";
   // Attaché à la surface, il disparaît aussitôt lors d’une autre action.
   app.querySelector('.app-surface').appendChild(f);
   const anim=f.animate([{transform:'translate('+dx+'px,'+dy+'px) scale(.92)',opacity:.95},
    {transform:'translate('+(dx*.36)+'px,'+(dy*.36-6)+'px) scale(1.33)',opacity:1,offset:.55},
    {transform:'none',opacity:.1}],{duration:285,easing:'cubic-bezier(.27,.65,.25,1)'});
   anim.onfinish=anim.oncancel=()=>f.remove()
  }
  star.animate([{transform:"scale(.42)",opacity:.4},{transform:"scale(1.18)"},{transform:"none",opacity:1}],
   {duration:245,delay:valid?105:0,easing:"ease-out",fill:"backwards"})
 }
 next.animate([{opacity:.74},{opacity:1}],{duration:195,easing:"ease-out"})
}
// L'attente des archives peut entraîner plusieurs dessins du panneau.
const readFX50=new WeakMap();
function scopeChange50(v){
 const m=modal;
 const group=v==="group"||v==="members",from=group?(m.members?"members":"group"):m.span;
 if(from&&v!==from&&(group||["7","30","year","live","custom"].includes(v))){
  readFX50.set(m,{from,to:v,start:performance.now(),group})
 }else readFX50.delete(m);
 actionRead48(v)
}
function animateRead50(){
 const fx=readFX50.get(modal);if(!fx||reducedRead50())return;
 const time=performance.now()-fx.start;
 const results=app.querySelector('.scopeResults50');
 if(results&&!fx.seen){
  fx.seen=true;
  results.animate([{opacity:.64},{opacity:1}],{duration:182,easing:'ease-out'})
 }
 if(time>=225)return;
 const row=app.querySelector(fx.group?'.switchRead48':'.periodRead48');
 if(!row)return;
 const from=row.querySelector('[data-a="read48:'+fx.from+'"]'),to=row.querySelector('[data-a="read48:'+fx.to+'"]');
 if(!from||!to||from.offsetTop!==to.offsetTop||to.offsetWidth<=0)return;
 const dx=from.offsetLeft-to.offsetLeft;
 const rail=document.createElement("i");
 rail.className="glider50";rail.setAttribute('aria-hidden','true');
 rail.style.cssText='left:'+to.offsetLeft+'px;top:'+to.offsetTop+'px;width:'+to.offsetWidth+'px;height:'+to.offsetHeight+'px';
 row.appendChild(rail);
 const a=rail.animate([{transform:'translateX('+dx+'px) scaleX('+(from.offsetWidth/to.offsetWidth)+')'},{transform:'none'}],
  {duration:225,delay:-time,easing:'cubic-bezier(.25,.68,.26,1)'});
 a.onfinish=a.oncancel=()=>rail.remove()
}

// Le chemin de retour est local à la fiche, sans écriture dans le carnet.
let findFlight50=null;
function findValid50(f){
 return !!f&&f.run===s.run&&f.book===catalog.active&&f.trial===trial&&!!byId(f.id)
}
function rememberProfile50(f){
 f.profileTop=app.querySelector(".sheet-body629")?.scrollTop||0;
 f.profileOpen=app.querySelector(".profile-late64")?.open
}
function openFindProfile50(id,raw){
 if(!byId(id))return;
 const q=app.querySelector("#global-search");
 const f={id,run:s.run,book:catalog.active,trial,query:globalQuery,facet:modal.facet||"all",max:modal.max||10,
  start:q?.selectionStart,end:q?.selectionEnd,direction:q?.selectionDirection,
  top:app.querySelector(".sheet-body629")?.scrollTop||0,left:app.querySelector(".facets47")?.scrollLeft||0};
 startFind50(f,'[data-a="'+raw+'"] strong',"profile");
 releaseGlobalSearch627();globalQuery="";globalSearchRoutes.clear();
 if(!edit&&profileReturn?.modal?.id===id&&hasDraft630(profileReturn.modal)){
  modal=profileReturn.modal;profileReturn=null
 }else modal={type:"profile",id};
 modal.findBack50=f;draw()
}
function restoreFind50(f){
 startFind50(f,".findHead50 h2","results",true);
 globalQuery=f.query;modal={type:"globalSearch",facet:f.facet,max:f.max,selectedFind50:f,restore50:true};draw()
}
function startFind50(f,selector,to,back=false){
 findFlight50=null;
 document.querySelector("body>.flyFind50")?.remove();
 const source=app.querySelector(selector);
 if(!source||!source.animate||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)return;
 const rect=source.getBoundingClientRect();
 if(rect.width&&rect.height)findFlight50={f,rect,to,back,time:Date.now()}
}
function finishFind50(f,to,target){
 const flight=findFlight50;
 if(!flight||flight.f!==f||flight.to!==to||!target)return;
 if(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){findFlight50=null;return}
 findFlight50=null;
 if(Date.now()-flight.time>600)return;
 const a=flight.rect,z=target.getBoundingClientRect();
 if(!z.width||!z.height)return;
 const tag=document.createElement("span");
 tag.className="flyFind50";tag.setAttribute("aria-hidden","true");tag.textContent=byId(f.id).name;
 const at=r=>"translate3d("+(r.left+r.width/2-26)+"px,"+(r.top+r.height/2-16)+"px,0)";
 const opt={duration:265,easing:"cubic-bezier(.25,.68,.26,1)"};
 const colors=getComputedStyle(app);
 tag.style.color=colors.getPropertyValue("--sea47").trim();
 tag.style.background=colors.getPropertyValue("--wash47").trim();
 document.body.appendChild(tag);
 const anim=tag.animate([{transform:at(a)},{transform:at(z),opacity:1,offset:.87},{transform:at(z),opacity:0}],opt);
 anim.onfinish=anim.oncancel=()=>tag.remove();
 target.animate([{opacity:0},{opacity:0,offset:.76},{opacity:1}],opt);
 if(to!=="report")app.querySelector(".sheet-body629")?.animate([{opacity:.25,transform:"translateX("+(flight.back?-32:32)+"px)"},{opacity:1,transform:"none"}],opt)
}
function syncFind50(next){
 const pane=app.querySelector(".sheet-body629");
 if(next==="profile"&&findValid50(modal.findBack50)){
  const f=modal.findBack50,head=app.querySelector(".sheet-head"),heading=head?.querySelector("h2");
  if(!heading||!pane)return;
  head.classList.add("findHead50");
  heading.setAttribute("aria-label",heading.textContent);heading.textContent=byId(f.id).name;
  head.insertAdjacentHTML("afterbegin",b(ic("next47")+"Résultats","results50",'class="findBack50" aria-label="Retour aux résultats"'));
  if(f.profileTop!==undefined){
   const details=pane.querySelector(".profile-late64");
   if(details&&f.profileOpen!==undefined)details.open=f.profileOpen;
   pane.scrollTop=f.profileTop;delete f.profileTop;delete f.profileOpen
  }
  pane.refresh48?.();
  finishFind50(f,"profile",heading)
 }else if(next==="globalSearch"&&findValid50(modal.selectedFind50)){
  const f=modal.selectedFind50;
  if(f.query!==globalQuery||f.facet!==modal.facet)return;
  const key=[...globalSearchRoutes].find(([,hit])=>hit.pupil===f.id)?.[0];
  const row=key&&app.querySelector('[data-a="'+key+'"]');
  row?.classList.add("selectedFind50");
  if(!modal.restore50||!pane)return;
  delete modal.restore50;
  const field=app.querySelector("#global-search"),facets=app.querySelector(".facets47");
  if(field&&typeof f.start==="number")field.setSelectionRange(f.start,f.end,f.direction||"none");
  if(facets)facets.scrollLeft=f.left;
  row?.focus({preventScroll:true});pane.scrollTop=f.top;
  if(row){
   const a=pane.getBoundingClientRect(),r=row.getBoundingClientRect();
   if(r.bottom<=a.top||r.top>=a.bottom)pane.scrollTop+=r.top-a.top-(a.height-r.height)/2;
   finishFind50(f,"results",row.querySelector("strong"))
  }
 }else if(!next&&tab==="bilan"&&findValid50(profileReturn?.modal?.findBack50)){
  const f=profileReturn.modal.findBack50,back=app.querySelector('[data-a="profileReturn"]');
  if(!back)return;
  const code=document.createElement("span");
  code.className="returnCode50";code.textContent=byId(f.id).name;
  back.classList.add("returnFind50");back.appendChild(code);back.setAttribute("aria-label","Retour à la fiche de "+code.textContent);
  finishFind50(f,"report",code)
 }
}

// Les choix de préparation vivent uniquement dans le panneau ouvert.
function beginPrep50(m,i,[goal,ids]){
 const origin={type:m.type,choices50:m.choices50||[]}, s0=origin.choices50.find(x=>x.goal===goal);
 const candidates=[...new Set([...ids,...(s0?.all||[])])].filter(id=>byId(id));
 const r={origin,idx:i,goal,all:candidates,draft:s0?.draft??goal,scope:keyGroup48(),scroll:{},folds:[...app.querySelectorAll(".sheet .fold47")].map(x=>x.open)};
 return {type:"reason48",ids:candidates.slice(),keep:s0?s0.keep.filter(id=>byId(id)):[...ids],criterion:goal,route50:r}
}
function backPrep50(m){
 const r=m.route50;
 if(r.scope!==keyGroup48()){modal=null;draw();return}
 if(m.type==="go48"){
  modal={type:"mapPick48",ids:m.temp.members.slice(),criterion:r.draft,subject:m.temp.subject,name:"",route50:r}
 }else if(m.type==="mapPick48"){
  r.all=[...new Set([...r.all,...m.ids])];
  modal={type:"reason48",ids:r.all.slice(),keep:m.ids.slice(),criterion:r.goal,route50:r}
 }else{
  modal=r.origin;
  modal.choices50=modal.choices50.filter(x=>x.goal!==r.goal);
  modal.choices50.push({goal:r.goal,all:m.ids.slice(),keep:m.keep.slice(),draft:r.draft})
 }
 stepPrep50(m,modal,true)
}
function bandPrep50(m){
 const map=m.type==="mapPick48",n=(map?m.ids:m.type==="reason48"?m.keep:m.temp.members).length;
 const phrase=esc(m.route50.draft.trim()||(map?"Ajouter un critère":"Sans critère"));
 const edit=map?'<label><span>'+phrase+'</span>'+ic("pencil")+'<input id="aimPick48" type="text" aria-label="Modifier le critère facultatif" maxlength="85" enterkeyhint="done" value="'+esc(m.criterion)+'"></label>':'<span>'+phrase+'</span>';
 return '<div class="topPrep50"><div class="goal48">'+ic("win47")+edit+'<strong aria-live="polite">'+n+(n>1?" élèves":" élève")+'</strong></div></div>'
}
function wirePrep50(sheet){
 const m=modal,r=m.route50,head=sheet.querySelector(".sheet-head");
 const title=m.type==="go48"?"au plan":m.type==="mapPick48"?"au choix des élèves":r.origin.type==="suggest48"?"aux critères":"au suivi";
 head.insertAdjacentHTML("afterbegin",b(ic("next47")+"Retour","backPrep48",'class="backPrep50" aria-label="Retour '+title+'"'));
 const section=sheet.querySelector(".trackPrep50 .stack");
 const members=document.createElement("div");members.className="prepMembers50";
 const first=section.querySelector(m.type==="mapPick48"?".plan48":m.type==="reason48"?".check48":":scope > div");
 if(first){
  first.before(members);
  for(let el=first;el&&!el.matches("button")&&(m.type!=="go48"||el===first);){
   const next=el.nextElementSibling;members.appendChild(el);el=next
  }
 }
 const f=sheet.querySelector("#aimPick48");
 if(f)f.addEventListener("keydown",ev=>{if(ev.key==="Enter"&&!ev.isComposing){ev.preventDefault();f.blur()}})
}
function countPrep50(n,input){
 const count=app.querySelector(".topPrep50 strong");
 if(count)count.textContent=n+(n>1?" élèves":" élève");
 const btn=app.querySelector('[data-a="suggestPlan48"]');
 if(btn)btn.disabled=!n;
 if(!matchMedia("(prefers-reduced-motion: reduce)").matches)input.parentElement.animate?.([{transform:"scale(.98)"},{transform:"none"}],{duration:140})
}
function framePrep50(m,r){
 const pane=app.querySelector(".sheet-body629"),bounds=pane?.getBoundingClientRect();
 const visible=el=>{
  const b=el?.getBoundingClientRect();
  if(!bounds||!b||!b.width||b.top<bounds.top-1||b.bottom>bounds.bottom+1)return;
  return {x:b.x+b.width/2,y:b.y+b.height/2}
 };
 const top=app.querySelector(".topPrep50"),cut=top?.getBoundingClientRect().bottom;
 const point=visible(top||app.querySelector('[data-a="cluster47:'+r.idx+'"]'));
 const marks=[];
 if(m.type==="reason48"||m.type==="mapPick48"){
  const map=m.type==="mapPick48",a=map?m.ids:m.keep;
  for(const id of a){
   const el=map?pane.querySelector('[data-a="seat48:'+id+'"]'):pane.querySelector('[data-choice48="'+id+'"]')?.parentElement.querySelector("b");
   const p=visible(el);
   if(p&&(p.y>cut+8||p.x>top?.getBoundingClientRect().right))marks.push({id,p,el})
  }
 }
 return {point,marks}
}
function stepPrep50(prev,next,back){
 const r=prev.route50||next.route50, pane=app.querySelector(".sheet-body629");
 const move=!!pane?.animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!document.hidden;
 r.scroll[prev.type]=pane?.scrollTop||0;
 const from=move?framePrep50(prev,r):null;
 draw();
 const body=app.querySelector(".sheet-body629");
 if(!body)return;
 const origin=!next.route50;
 if(origin){
  body.querySelectorAll(".fold47").forEach((el,k)=>el.open=r.folds[k]);
  body.querySelector('[data-a="cluster47:'+r.idx+'"]')?.focus({preventScroll:true})
 }
 body.scrollTop=r.scroll[next.type]||0;body.refresh48?.();
 if(!move)return;
 try{
  const sheet=body.closest(".sheet");
  const dest=framePrep50(next,r),ease={duration:245,easing:"cubic-bezier(.22,.74,.28,1)"};
  const item=origin?body.querySelector('[data-a="cluster47:'+r.idx+'"]'):body.querySelector('.topPrep50');
  if(item&&origin)item.animate([{backgroundColor:getComputedStyle(app).getPropertyValue("--wash47").trim()},{}],{duration:430});
  if(item&&!prev.route50&&from.point&&dest.point){
   const dy=from.point.y-dest.point.y;
   item.animate([{transform:"translateY("+dy+"px)",opacity:.4},{transform:"none",opacity:1}],ease)
  }
  for(const [i,x] of from.marks.entries()){
   const to=dest.marks.find(y=>y.id===x.id);
   if(!to||i>=5)continue;
   const ghost=document.createElement("span");
   ghost.className="flightPrep50";ghost.textContent=byId(x.id)?.name||"";
   ghost.setAttribute("aria-hidden","true");sheet.appendChild(ghost);
   const p=sheet.getBoundingClientRect(),via=(u,dx,dy)=>"translate("+((1-u)*x.p.x+u*to.p.x-p.x+dx)+"px,"+((1-u)*x.p.y+u*to.p.y-p.y+dy)+"px) translate(-50%,-50%)";
   const a=ghost.animate([{transform:via(0,0,0)},{transform:via(.48,i%2?13:-9,-9),offset:.48},{transform:via(1,0,0)}],ease);
   a.oncancel=a.onfinish=()=>ghost.remove();setTimeout(()=>ghost.remove(),320);
   to.el.animate([{opacity:0},{opacity:0,offset:.88},{opacity:1}],ease)
  }
  const track=body.querySelector(".trackPrep50");
  if(track)track.querySelector(".prepMembers50")?.animate([{opacity:.06,transform:"translateX("+(back?-36:36)+"px)"},{opacity:1,transform:"none"}],ease)
 }catch(_){}
}

// Les commandes de contexte suivent le bord du plan en portrait et rejoignent la colonne de saisie en paysage.
const landscape50=window.matchMedia("(orientation:landscape) and (min-width:560px) and (max-height:520px)");
function sideTools50(){
 const line=app.querySelector(".barContext47"),tools=app.querySelector("[data-context730]")||app.querySelector(".observer-tools611"),board=app.querySelector(".board[data-fit616]");
 if(!line||!tools||!board)return;
 const owner=landscape50.matches?tools:board;
 if(line.parentNode!==owner)owner.prepend(line);
}
landscape50.addEventListener?.("change",()=>{sideTools50();refit723()});
function moves50(){
 return !document.hidden&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&typeof Element.prototype.animate==="function"
}
function sceneSlide50(previous){
 const line=app.querySelector(".scenes"),active=line?.querySelector('[aria-pressed=true]');
 if(!active||active.dataset.a===previous||!moves50())return;
 const old=[...line.querySelectorAll("button")].find(btn=>btn.dataset.a===previous);
 if(!old||!active.offsetWidth)return;
 const rect=active.getBoundingClientRect(),r=old.getBoundingClientRect();
 const to=getComputedStyle(active).backgroundColor;
 const from=previous==="win38"?"#126455":color(previous.slice(6));
 const marker=document.createElement("i");
 marker.className="shift50";marker.setAttribute("aria-hidden","true");marker.style.background=to;
 active.classList.add("stepping50");active.appendChild(marker);
 const slide=marker.animate([{transform:"translate("+(r.x-rect.x)+"px,"+(r.y-rect.y)+"px) scaleX("+(r.width/rect.width)+")",backgroundColor:from},{transform:"none",backgroundColor:to}],{duration:226,easing:"cubic-bezier(.27,.64,.19,1)"});
 const end=()=>{active.classList.remove("stepping50");marker.remove()};
 slide.oncancel=slide.onfinish=end;setTimeout(end,300)
}
function initSession50(){
 const panel=app.querySelector(".sheet-body629"),fold=panel?.querySelector(".session-tools614"),summary=fold?.querySelector("summary");
 if(!summary)return;
 const deck=document.createElement("div");deck.className="foldContent50";
 while(summary.nextSibling)deck.appendChild(summary.nextSibling);fold.appendChild(deck);
 const quick=panel.querySelector(".session-rapid622");
 if(quick&&!panel.querySelector("[data-a^='useAgenda63:']")){
  const group=document.createElement("div");group.className="quick50";
  const subtitle=quick.previousElementSibling,choices=quick.nextElementSibling;
  if(subtitle?.matches("h3")&&choices?.matches(".session-choices614")){
   subtitle.before(group);group.append(subtitle,quick,choices);panel.classList.add("session50")
  }
 }
 fold.addEventListener("toggle",()=>{
  if(!fold.isConnected||!moves50())return;
  const opts={duration:200,easing:"cubic-bezier(.2,.65,.25,1)"};
  if(fold.open)deck.animate([{opacity:.15,transform:"translateY(-7px)",clipPath:"inset(0 0 90% 0)"},{opacity:1,transform:"none",clipPath:"inset(0 0 0% 0)"}],opts);
  else summary.animate([{backgroundColor:"var(--wash47)"},{backgroundColor:"transparent"}],opts)
 })
}

// Les commandes de lecture appartiennent à chaque rapport, sans préférence à stocker.
let release751=null;
function setup751(previous){
 if(release751){release751();release751=null}
 const body=app.querySelector(".app-surface > .report-body");
 if(!body||tab!=="bilan"||!BOOT.native||demoReport631)return;
 const small=matchMedia("(max-width:739px), (max-height:520px) and (orientation:landscape)");
 const profile=body.classList.contains("profile-body610");
 const key=profile?[profilePupil,profileScene,profilePane69].join("/"):"";
 body.dataset.profile751=key;
 const same=profile&&previous?.dataset.profile751===key;
 const tools=body.querySelector(".profile-report-tools");
 if(tools){
  const tabs=body.querySelector(".profile-tabs69"),holder=document.createElement("div");
  holder.className="choice751";tools.before(holder);holder.append(tools);
  if(tabs)holder.append(tabs);
 }
 const roll=document.createElement("div");
 roll.className="read751";roll.hidden=true;
 roll.innerHTML='<div class="track751"><i></i></div><button type="button" aria-label="Revenir en haut du bilan">↑ Haut</button><button type="button">Suite du bilan ↓</button>';
 body.after(roll);
 const [up,next]=roll.querySelectorAll("button"),line=roll.querySelector("i");
 // Même liste et même action que le sélecteur, y compris pour les bilans archivés.
 const picker=tools?.querySelector('[data-change="profilePupil"]');
 const adjacent=!!picker?.value&&picker.options.length>2;
 if(adjacent){
  roll.classList.add("pupils770");
  const pos=picker.selectedIndex;
  for(const delta of [-1,1]){
   const at=pos+delta,option=at>0&&picker.options[at],prev=delta<0;
   const control=document.createElement("button"),name=document.createElement("span");
   control.type="button";control.className="step770";control.dataset.step770=String(delta);
   const id=option?.textContent||"";
   name.textContent=id||(prev?"Préc.":"Suiv.");
   control.setAttribute("aria-label",(prev?"Élève précédent":"Élève suivant")+(id?" · "+id:""));
   if(option)control.dataset.a="personVis47:"+option.value;else control.disabled=true;
   if(prev){control.append("‹",name);up.before(control)}
   else{control.append(name,"›");next.after(control)}
  }
  const here=document.createElement("span");
  here.className="here770";here.textContent=picker.options[pos].textContent;
  up.after(here);
  next.setAttribute("aria-label","Suite de la fiche");
 }
 let frame=0,compact=false,shown=-1;
 function fold(){
  if(!profile)return;
  const count=profileScene==="all"?2:window.innerHeight>=780?6:3;
  if(compact===small.matches&&count===shown)return;
  compact=small.matches;shown=count;
  const expanded=!!body.querySelector(".subjects751[open]");
  for(const box of body.querySelectorAll(compact?".subjects751":".fold751"))box.replaceWith(...[...box.children].slice(1));
  if(!compact)return;
  const wins=body.querySelector(".profile-pane69>.winPanel47");
  if(wins){
   const parts=[...wins.querySelectorAll(".numbers47>.mode47")].map(el=>{
    const v=el.querySelector("b"),tag=el.classList.contains("after47")?"Différé":"Direct";
    return v?tag+" "+v.textContent:tag+" · repères"
   });
   const details=document.createElement("details");
   details.className="fold751 wins751";
   const summary=document.createElement("summary");
   summary.innerHTML=ic("win47")+"<b>Réussites</b><span>"+esc(parts.join(" · "))+"</span>";
   details.append(summary);wins.before(details);details.append(wins);
   details.open=!!(same&&previous.querySelector(".wins751[open]"))||!!wins.querySelector(".review48");
  }
  const rows=[...body.querySelectorAll(".profile-pane69>.vCard47>.vRow47")];
  if(rows.length>count){
   const details=document.createElement("details");details.className="fold751 subjects751";
   const n=rows.length-count;
   details.innerHTML="<summary>Voir "+(n===1?"la dernière matière":"les "+n+" autres matières")+"</summary>";
   rows[count].before(details);details.append(...rows.slice(count));
   const label=details.firstElementChild,more=label.textContent;
   details.ontoggle=()=>label.textContent=details.open?"Réduire la liste des matières":more;
   if(expanded||same&&previous.querySelector(".subjects751[open]"))details.open=true
  }
 }
 function update(){
  const max=body.scrollHeight-body.clientHeight,y=Math.max(0,body.scrollTop);
  const end=max-y<2;
  up.disabled=y<2;next.disabled=end;
  line.style.width=(100*Math.min(1,(y+body.clientHeight)/Math.max(1,body.scrollHeight)))+"%";
  const label=adjacent?(end?"Fin":"Suite ↓"):end?(profile?"Fin de la fiche":"Fin du bilan"):profile?"Suite de la fiche ↓":"Suite du bilan ↓";
  if(next.textContent!==label)next.textContent=label;
  body.toggleAttribute("data-more751",!end&&!roll.hidden)
 }
 function measure(){
  frame=0;if(!body.isConnected)return;
  fold();
  const plot=body.querySelector(".radar-axis-wrap:not(.radar-all-plot610)");
  if(plot){
   // La hauteur hors graphique inclut les rubriques et les commandes fixes.
   const narrow=small.matches&&innerWidth<=520&&innerHeight>=innerWidth;
   if(narrow&&!body.querySelector("details[open]")){
    const base=body.scrollHeight-plot.offsetHeight;
    const available=Math.max(139,Math.min(169,body.clientHeight-base-3));
    const width=Math.floor(available*264/232)+"px";
    if(plot.style.width!==width)plot.style.width=width;
   }else if(plot.style.width)plot.style.removeProperty("width");
  }
  const gap=body.scrollHeight-body.clientHeight;
  const show=small.matches&&body.clientHeight+roll.offsetHeight>135&&(adjacent||gap>roll.offsetHeight+1);
  if(adjacent)roll.classList.toggle("page770",gap>1);
  if(show===roll.hidden)roll.hidden=!show;
  update();
 }
 const later=()=>{if(!frame)frame=requestAnimationFrame(measure)};
 function go(top){
  body.scrollTo({top,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})
 }
 up.onclick=()=>go(0);
 next.onclick=()=>{
  const edge=body.getBoundingClientRect(),fixed=body.querySelector(".choice751");
  const head=fixed&&getComputedStyle(fixed).position==="sticky"?fixed.offsetHeight:0;
  let amount=Math.max(52,body.clientHeight-head-18);
  // Conserver le début de la ligne ou du paragraphe à cheval sur le bas de l’écran.
  for(const node of body.querySelectorAll(".vRow47,li,tr,summary,button,h2,h3,p,.mode47")){
   const r=node.getBoundingClientRect();
   if(r.top>edge.top+head+48&&r.top<edge.bottom&&r.bottom>edge.bottom-18)amount=Math.min(amount,r.top-edge.top-head-8)
  }
  go(body.scrollTop+amount);
 };
 const ro=new ResizeObserver(later);
 for(const child of [body,...body.children])if(!child.matches(".sr-only"))ro.observe(child);
 body.addEventListener("scroll",update,{passive:true});body.addEventListener("toggle",later,true);
 window.addEventListener("resize",later);
 release751=()=>{
  ro.disconnect();if(frame)cancelAnimationFrame(frame);
  window.removeEventListener("resize",later);body.removeEventListener("scroll",update);body.removeEventListener("toggle",later,true)
 };
 measure();
 if(profile&&!same)body.scrollTop=0;
}

function draw(){
 // Un pictogramme de la vue précédente n’a plus de place de référence.
 document.querySelectorAll(".stamp47").forEach(x=>x.remove());
 const prevScene50=app.querySelector('.scenes button[aria-pressed="true"]')?.dataset.a;
focusGroup48();watch46();if(tab!=="bilan"||reportView!=="synthese"||demoReport631)starLens47=false;if(tab!=="observer"||edit||attendance)app.removeAttribute("data-full640");
 if(current(s)||s.locked)winMode=null; if(target633&&target633!==tab)abandon633();
 const retainBoard630=boardFrame630();

 const old=document.activeElement, prior=paintedModal, next=modal?.type||null;
 const focusKey=old?.id?["id",old.id]:old?.dataset?.change?["data-change",old.dataset.change]:old?.dataset?.a?["data-a",old.dataset.a]:old?.dataset?.recall?["data-recall",old.dataset.recall]:null;
 if(!prior&&next)dialogOpener=focusKey;
 shownDay711=day();shownCanCapture=canCapture();shownAgenda63=JSON.stringify(agendaNow63());
 const root57=document.documentElement;
 const size630=(modal?.type==="display"?modal.draft:prefs()).text630||100;
 if(size630!==100)root57.setAttribute("data-size630",String(size630));else root57.removeAttribute("data-size630");
 const large630=parseFloat(getComputedStyle(root57).fontSize)>=19;
 app.toggleAttribute("data-big630",large630);
 app.toggleAttribute("data-share750",next==="share750");
 const priorPane630=prior&&app.querySelector(".recall-body62,.sheet-body629");
 const keep630=prior===next&&next;
 const priorDay51=next==="planDate68"&&app.querySelector(".planner51")?.dataset.day;
 const paneY57=keep630?(priorPane630||app.querySelector(".sheet"))?.scrollTop||0:0;
 const readPane630=tab==="bilan"?app.querySelector(".report-body"):null;
 const readY630=readPane630?.scrollTop||0;
 const twoPanes47=BOOT.native&&!demoReport631&&(tab==="codes"||tab==="bilan");
 const oldList47=twoPanes47&&tab==="codes"?app.querySelector(".roster-results617"):null;
 const listY47=oldList47?.scrollTop||0, toolsY47=oldList47?app.querySelector(".roster-side617")?.scrollTop||0:0;
 const cursor630=old&&["INPUT","TEXTAREA"].includes(old.tagName)?[old.selectionStart,old.selectionEnd]:null;
 let y=frozenY57??window.scrollY;
 if(next&&frozenY57===null&&root57?.classList){
  frozenY57=y;root57.style.setProperty("--frozen-y",(-y)+"px");root57.classList.add("sheet-open");
 }else if(!next&&frozenY57!==null){
  root57.classList.remove("sheet-open");root57.style.removeProperty("--frozen-y");frozenY57=null;
 }
 const front47=homeVisible47(),observing=tab==="observer", feedback=!modal&&(error||(!pendingTrace711()&&notice));
 const text=error||notice;
 const feedbackAttrs=' role="'+(error?'alert':'status')+'"';
 app.className=(BOOT.native?"native ":"")+(!demoReport631&&["observer","bilan","codes"].includes(tab)?"shell-rail622 ":"")+(tab==="observer"?"observer-compact":tab==="bilan"&&!demoReport631?"bilan-layout613":tab==="codes"?"groupes-layout617":"");
 app.toggleAttribute("data-presence712",observing&&attendance);app.toggleAttribute("data-arrange48",observing&&edit);app.toggleAttribute("data-home47",front47);app.toggleAttribute("data-task47",inSession47());
 document.documentElement?.setAttribute("data-theme",activeTheme());
 document.documentElement.dataset.palette=modal?.type==="display"&&modal.palette721||palette721;
 app.style.setProperty("--scene",color(s.scene));
 app.style.setProperty("--scene-fill",color(s.scene,true));
 app.style.setProperty("--report-parole-fill",color("parole",true));
 const panel635=next==="quickRecall"&&observing&&prior===next&&app.querySelector(".veil");
 if(panel635){
  panel635.outerHTML=sheets();
 }else app.innerHTML='<div class="app-surface"'+(next?' inert aria-hidden="true"':"")+'><header class="hero"><span class="mark" aria-hidden="true"><svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M8 6h12M8 12h9M8 18h11"/><circle cx="4" cy="6" r=".7"/><circle cx="4" cy="12" r=".7"/><circle cx="4" cy="18" r=".7"/></svg></span><div><div class="eyebrow">Journal de classe'+(demoReport631?' · Démonstration':!BOOT.native?' · Essai fictif':'')+'</div><h1>Interactions</h1></div></header>'+
(demoReport631||observing&&edit?"":["observer","bilan","codes"].includes(tab)?navigation49():chrome625(tab,modal?.type==="mainMenu"))+
 (recoveryWarning625?'<p class="notice archive-gap621" role="status">'+esc(recoveryWarning625)+'</p>':"")+
 (blocked?'<p class="notice err">État local illisible. Restaure une sauvegarde dans Fichiers. Les fichiers d’origine sont conservés.</p>':'')+
 (!observing&&feedback?'<div class="notice '+(error?'err':'')+'" role="status">'+esc(error||notice)+'</div>':'')+
 (front47?(students724&&wide724.matches?directory724():home47()):tab==="observer"?observer():secondary633())+
 (observing?'<footer class="observer-footer muted small"><div class="feedback-wrap"><div class="feedback '+(error?'err':'')+'"'+feedbackAttrs+(feedback?'':' hidden')+'>'+esc(feedback?text:"")+'</div></div><div class="row spread">':'<footer class="row spread muted small '+(tab==="bilan"&&!writeError?'bilan-foot69':'')+'">')+
 '<span id="save" class="save-line" role="status">'+(demoReport631?"Données fictives · aucune écriture":pending&&pending.type!=="day"?"Action en cours…":blocked?"Stockage indisponible":pendingWrites626()?"Écriture à vérifier":writeError?"Sauvegarde non confirmée":acked===s.rev?(BOOT.native?"Enregistré sur cet appareil":"Données de démonstration"):"Enregistrement…")+'</span><span><span data-ready7>V7.16.1</span></span>'+
 (observing?'</div>':'')+'</footer></div>'+sheets()+(pending?.type==='trial'?'<div class="trial-progress628" role="status"><p>Ouverture du carnet d’essai…</p></div>':'');
 if(observing&&!front47&&!modal&&feedback&&!error&&text.length<=48){
  const note=app.querySelector(".observer-footer .feedback");
  if(note&&confirm750(text)){note.hidden=true;note.textContent=""}
 }
 if(app.querySelector(".dir724"))filter724();
 if(front47)sync721();
 const surface720=app.querySelector('.app-surface');
 if(surface720&&!panel635)arrange730(surface720);
 if(surface720?.querySelector(':scope > .band49')&&!edit&&(!attendance||wide724.matches)&&!demoReport631&&!surface720.querySelector('.panel720')){
 surface720.insertAdjacentHTML("beforeend",panel720());railState720()
 }
 if(pending&&pending.type!=="day") app.querySelectorAll("button,select,input,textarea").forEach(e=>e.disabled=true);
 if(["profile","quickRecall"].includes(next))pads636(app);sync635();retainBoard630?.();
 writeStatus630();window.ixUpdate722?.paint();if(next==="eps46")preview46();
 if(keep630)app.querySelector(".veil>.sheet")?.classList.add("same50");
 if(inSession47())sideTools50();
 if(next==="sessionQuick63")initSession50();if(next==="templates637")initCatalogue731();
 watchClock51(next==="planDate68");
 if(next==="planDate68"&&keep630&&moves50()){
  const body51=app.querySelector(".course51"),delta51=modal.day>priorDay51?1:-1;
  if(priorDay51&&modal.day!==priorDay51)body51?.animate([{opacity:.45,transform:"translateX("+(delta51*9)+"px)"},{opacity:1,transform:"none"}],{duration:175,easing:"ease-out"});
 }
 paintedModal=next;
 const restore=(box,key)=>{
  if(!box||!key)return false;
  const hit=[...(box.querySelectorAll?.("["+key[0]+"]")||[])].find(el=>el.getAttribute(key[0])===key[1]&&!el.disabled);
  if(!hit)return false;
  hit.focus({preventScroll:true});
  if(cursor630&&typeof cursor630[0]==="number"&&hit.tagName===old.tagName)try{hit.setSelectionRange(...cursor630);}catch(_){}
  return true;
 };
 if(next){
  const sheet=app.querySelector?.(".sheet");
  if(prior!==next||!restore(sheet,focusKey))sheet?.querySelector?.("h2")?.focus({preventScroll:true});
  if(sheet){
   const pane=sheet.querySelector(".recall-body62,.sheet-body629")||sheet;
   pane.scrollTop=(next==="planDate68"&&modal.day!==priorDay51)||modal?.type==="labRead48"&&modal.guided?0:paneY57;if(modal?.type==="labRead48")delete modal.guided;
   if(modal?.scroll636){
    delete modal.scroll636;
    const box=pane.querySelector(".when636");
    if(box)pane.scrollTop+=box.getBoundingClientRect().top-pane.getBoundingClientRect().top-4;
   }
   const focused=document.activeElement;
   if(keep630&&focusKey&&pane.contains(focused)){
    const r=focused.getBoundingClientRect(),box=pane.getBoundingClientRect();
    if(r.bottom>box.bottom||r.top<box.top)focused.scrollIntoView({block:"nearest"});
   }
   if(error&&["quickRecall","retrospective","profile","saveGroup","newBook","renameBook","planName624","class637","model637","gaps637"].includes(next)){
    const warning632=sheet.querySelector(".notice.err[role=alert]");
    if(warning632){
     const r=warning632.getBoundingClientRect(),box=sheet.getBoundingClientRect();
     if(r.bottom>box.bottom||r.top<box.top)warning632.scrollIntoView({block:"nearest"});
    }
   }
   if(!["class637","model637","gaps637","templates637","quickPlans638"].includes(next))wireMenu630(sheet);
  }
 }else if(prior){
  restore(app.querySelector?.(".app-surface"),dialogOpener);dialogOpener=null;
 }else if(["BUTTON","INPUT","SELECT","TEXTAREA"].includes(old?.tagName)&&focusKey&&!["profilePupil","profileScene"].includes(old.dataset.change)){
  restore(app.querySelector?.(".app-surface"),focusKey);
 }
 if(!panel635)setup751(readPane630);
 if(!next&&old?.dataset?.step770){
  const control=app.querySelector('[data-step770="'+old.dataset.step770+'"]');
  (control?.disabled?app.querySelector('[data-change="profilePupil"]'):control)?.focus({preventScroll:true})
 }
 if(readY630&&readPane630?.dataset.view630===reportView&&readPane630?.dataset.profile751===app.querySelector(".report-body")?.dataset.profile751){
  const area=app.querySelector(".report-body");if(area)area.scrollTop=readY630;
 }
 if(twoPanes47){
  const surface=app.querySelector(".app-surface");
  const notices=surface?.querySelectorAll(":scope > .notice");
  if(notices?.length){
   const box=document.createElement("div");box.className="railInfo47";notices[0].before(box);box.append(...notices);
  }
  if(tab==="bilan"){
   const reader=surface?.querySelector(".report-body");
   if(reader)for(const legacy of surface.querySelectorAll(":scope > details.panel"))reader.append(legacy);
  }else if(tab==="codes"){
   const list=surface?.querySelector(".roster-results617"), tools=surface?.querySelector(".roster-side617");
   if(list&&tools){
    const key=JSON.stringify([search,rosterFilter,!!bulkEditing]);
    list.dataset.rail47=key;
    if(oldList47?.dataset.rail47===key){
     if(listY47)list.scrollTop=listY47;
     if(toolsY47&&oldList47.dataset.pick47===String(!!selecting))tools.scrollTop=toolsY47;
    }
    list.dataset.pick47=String(!!selecting);
   }
  }
 }
 const rendered630=app.querySelector(".report-body");if(rendered630)rendered630.dataset.view630=reportView;
 if(!next&&window.scrollY!==y)window.scrollTo?.(0,y);
 syncFind50(next);
 if(!starLens47)lensOrigin50=null;
 else if(!next)app.querySelector('.report-body .emptyWins')?.insertAdjacentHTML("afterbegin",ic('win47')+' ');
 if(next==="scopeRead48")animateRead50();
 if(!panel635){
  if(!next&&inSession47()&&app.querySelector(".board-slot614"))fitNow750();
  else queueFit611();
  animateBrand625()
 }
 if(!next&&!prior&&prevScene50)try{sceneSlide50(prevScene50)}catch(_){}
 try{syncNavigation49(front47,prior,next)}catch(_){lastNav49=null}
 if(!ready642()||homeVisible47())receiptGesture47=null;
 if(receiptGesture47)showGesture47();
 syncCiblesUX();
}
function hasDraft630(m){
 return !!m&&(!!m.noteDraft||!!m.recallFrom||!!m.recallTo||!!m.edit630||!!m.recallActivityEdited632||Object.values(m.recallValues||{}).some(v=>String(v).trim()!==""));
}
function ensureNoDraft(){
 if(hasDraft630(profileReturn?.modal))throw Error("Retourne à la fiche pour conserver ou abandonner son brouillon avant de changer de carnet.");
 if(Object.keys(codeDraft).length||Object.keys(metaDraft).length)throw Error("Enregistre ou annule les modifications dans Élèves et groupes avant de changer de carnet.");
}
function readQuickDraft(m){
 const field=id=>document.querySelector("#"+id)?.value;
 m.noteDraft=field("quick-memo")??m.noteDraft??"";m.activity=field("quick-activity")??m.activity;m.from=field("quick-from")??m.from;m.to=field("quick-to")??m.to;
 for(const k of K)m.values[k]=field("quick-count-"+k)??m.values[k]??"";
}
function readGroupRecall(m){
 const fields={activity:"recall-activity",from:"recall-from",to:"recall-to",scene:"recall-scene"};
 for(const [k,id] of Object.entries(fields))m[k]=document.querySelector("#"+id)?.value??m[k];
 for(const input of app.querySelectorAll("[data-recall]"))m.values[Number(input.dataset.recall)]=input.value;
 const badge=document.querySelector("#recall-kind-count-"+m.scene);if(badge)badge.textContent=Object.values(m.values).filter(v=>v.trim()!=="").length||"";
}
function applyVisibleAgenda631(row,cohort){
 mutate(n=>applyAgenda63(n,row,Date.now(),cohort),false);
 lastTouch=null;fullPlanInFocus=allPlanOverride=false;modal=null;
 msg("Contexte appliqué. Aucun relevé ajouté.");
}
function chooseSession634(id){
 if(tab!=="bilan"||scope!=="seance"||!archiveSession||pending||dayError||!safeId(id))return;
 if(!past.concat(s.live||[]).some(z=>z.id===id&&z.day===selectedDay))return;
 modal=null;pauseReplay(true);resetSpan630();reportSession=id;
 filterGroup=activityFilter=filter="";draw();
}
function openOverlapDay67(){
 const d=scope==="seance"&&!archiveSession?(s.live?.day||day()):selectedDay;
 request("day",{d});
}
// Le projecteur reçoit seulement des coordonnées, dans l’ordre spatial.
// Une table libre et une place attribuée sont strictement identiques.
window.projection760.connect(()=>{
 const o=navState64(),f=o.free750||seed750(o);
 return {rows:f.rows,size:f.size,flip:!!o.boardBelow,xy:f.xy.filter(Boolean).map(([x,y])=>[x,y]).sort((a,b)=>a[1]-b[1]||a[0]-b[0])}
},()=>{draw();refit723()});
function command(action){
 if(document.documentElement.hasAttribute("data-project760"))return;
 if(action==="project760"||action==="pauseProject760"&&modal?.type==="pauseProjection760"){
  if(note634||document.querySelector("dialog[open]"))return;
  if(current(s)){
   if(action==="project760"){modal={type:"pauseProjection760"};draw();return}
   mutate(n=>{if(current(n))split(n,Date.now())},false);
   if(current(s)){draw();return}
  }
  if(!window.projection760.open()){msg("","Projection indisponible. Autorise le stockage de cet onglet.");draw();return}
  modal=null;draw();return
 }
 if(action==="short760"){modal=null;draw();editShort760();return}
 if(action.startsWith("go760:")){useShort760(action.slice(6));return}
 if(action==="free750"){modal=null;edit=attendance=false;draw();openFree750();return}
 if(modal&&["gap637","noGap637","seat637","shuffle45","fill637","seat48","batchMode611","batchAmount611","batchPick611","activitySuggestion"].includes(action.split(":")[0]))edited750.add(modal);
 if(action==="order715"){openOrder715();return}
 if(action==="layout730"){modal=null;draw();layoutEditor730();return}
 if(action==="select710"){modal={type:"select710"};draw();return}
 if(action==="about710"){window.open("./projet.html","_blank","noopener");return}
 if(action==="guest710"){modal=null;draw();guest710();return}
 if(action==="annual710"){if(trial&&s.annual48){modal=null;draw();return}if(current(s)&&!confirm("Mettre le direct en pause et ouvrir l’année fictive ?"))return;command("trial:annual48");return}
 if(action==="work79"){modal=null;draw();work79();return}
 if(action==="feedback770"){openFeedback770();return}
 if(action==="share750"){modal={type:"share750"};draw();return}
 if((action==="copyApp750"||action==="sendApp750")&&modal?.type==="share750"){sendApp750(action==="sendApp750");return}
 if((action==="backupMenu"||action==="safe12")&&!trial){modal={type:"backupMenu",fromUpdate:modal?.type==="update722"};draw();return}
 if(action==="update722"){modal={type:"update722"};draw();return}
 if(action==="check722"){window.ixUpdate722.check();return}
 if(action==="install722"){window.ixUpdate722.apply();return}
 if(action==="lab48"){openLab48();return}
 if(modal?.type==="labRead48"){
  if(action.startsWith("lab48:")){actionLab48(action.split(":")[1]);return}
  if(action==="close"&&pending?.labRead48)cancelDay()
 }
 if(modal?.type==="scopeRead48"){
  if(action.startsWith("read48:")){scopeChange50(action.slice(7));return}
  if(pending?.scopeRead48&&(action==="close"||action.startsWith("go48:")))cancelDay();
 }
 if(note634)return;
 if(pending&&pending.type!=="day")return;
 if(suspended634()&&/^(?:tap|flag|trace|undo|redo|scene|cohort|pause|play|finish|trial|returnClass|books|newBook|reset|restore|activity|phase|place|recallSave|archive|edit|absence)(?:$|:)/.test(action)){
  writeStatus630();ixNotify634();return;
 }
 const [rawAction,v]=action.split(":");const a=rawAction==="railReport624"?"report":rawAction;const i=Number(v);
 if(checkAction711(a,v))return;
 if(a==="roll714"&&!demoReport631){startRoll714(v);return}
 if(a==="apply714"&&modal?.type==="roll714"){submitRoll714(modal);return}
 if(a==="explore714"){level715="";exploreKind612=v;command("report:explore612");return}
 if(a==="own711"&&availableLab48()){showOwn711();return}
 if(a==="pause711"){if(current(s))mutate(n=>split(n,Date.now()));else draw();return}
 if(a==="check711"){beginCheck711(false);return}
 if(a==="resume711"){
  if(s.live?.day===day()&&!current(s)&&s.live?.windows.length&&canCapture()){
   mutate(n=>openWindow(n,Date.now()),false);command("direct47");
  }else draw();
  return;
 }
 const entry711=a==="direct47"||a==="tab"&&v==="observer"&&!navigate63||a==="observeMode63"&&v==="saisie";
 const first711=!navigate63&&!edit&&!attendance&&["tap","collect","pause"].includes(a);
 if((entry711||first711)&&!current(s)&&canCapture()&&!demoReport631&&!note634){
  if(s.live&&s.live.day!==day()){modal={type:"finish"};draw();return}
  if(needsDay711()||!directInfo711().p){beginCheck711(true);return}
 }
 if(["quickRecall","retrospective"].includes(modal?.type)){
  const m=modal,person=m.type==="quickRecall",pre=person?"quick":"recall";
  const read=()=>person?readQuickDraft(m):readGroupRecall(m);
  if(a==="jump770"&&!person){
   const pane=app.querySelector(".recall-body62"),time=v==="time";
   const dest=pane?.querySelector(time?".when636":".recall-kinds62");
   if(!dest)return;
   dest.setAttribute("tabindex","-1");dest.focus({preventScroll:true});
   pane.scrollTop=time?pane.scrollTop+dest.getBoundingClientRect().top-pane.getBoundingClientRect().top-3:0;
   return;
  }
  if((a==="part640"||a==="part770")&&person){read();m.time640=v==="time";m.scroll636=false;draw();const pane=app.querySelector(".recall-body62");if(pane)pane.scrollTop=0;return}
  if(a==="view636"){read();m.view636=v;m.scroll636=true;draw();return;}
  if(a==="title636"){
   read();const t=m.titles636[i];if(!t)return;
   m.activity=t.name;document.getElementById(pre+"-activity").value=t.name;
   for(const btn of app.querySelectorAll(".titles636 button"))btn.setAttribute("aria-pressed",String(btn.dataset.a===action));
   sync635();return;
  }
  if(a==="hit636"){
   const x=m.hit636[i];if(!x)return;
   m.target636=x;setRecallDate65(x.date);return;
  }
  if(["quickSlot","recallAgenda63","reuseRecall64"].includes(a)){
   m.view636="time";m.scroll636=true;m.find65="";m.dayNotice65="";
  }
  if(a==="recallDuration68"&&[5,15,30].includes(i)){
   read();const note=document.getElementById("duration636");
   const warn=t=>{note.textContent=t;note.setAttribute("role","alert")};
   const start=normalizeTime68(m.from),end=normalizeTime68(m.to||m.from),d=m.day62||day();
   if(!agendaHour63(start))return warn("Indique le début, par exemple 0900.");
   if(!agendaHour63(end)||end<start)return warn("Corrige ou efface la fin avant d’ajouter du temps.");
   const to=agendaAt63(d,end)+i*60000;
   if(day(to)!==d||to>Date.now())return warn("La fin dépasserait la journée ou l’heure actuelle.");
   m.from=start;m.to=timeTxt(to);m.custom62=true;
   document.getElementById(pre+"-from").value=start;document.getElementById(pre+"-to").value=m.to;
   note.removeAttribute("role");note.textContent="Durée · "+Math.round((to-agendaAt63(d,start))/60000)+" min";
   sync635();return;
  }
 }
 reset38();
 if(a==="showWinDay47"&&tab==="bilan"&&!demoReport631&&isDay(v)){resetSpan630();openProfileDate59(v);return}
  if(a==="undoGesture47"){cancelGesture47(v);return}
 if(a==="hideGesture47"){receiptGesture47=null;showGesture47();return}
 if(a==="lens47"&&tab==="bilan"&&reportView==="synthese"&&!demoReport631){
  switchLens50();return
 }
 if(a==="tab"||a==="report"||a==="home47"||a==="searchHit")starLens47=false;
 if(a==="openSide48"&&tab==="bilan"&&!demoReport631){
   const x=notesOf634().find(o=>o.id===v&&K.includes(o.side642)&&!o.win638);
   if(x){openNotes634(true);if(note634)noteAct634("edit:"+x.id)}return
 }
 if(a==="openWin47"&&tab==="bilan"&&!demoReport631){
   const x=wins38().find(q=>q.id===v&&!q.win638.cancelled);
   if(x)panel38("form",x);return
 }
 if(a==="results50"&&modal?.type==="profile"&&findValid50(modal.findBack50)){
  modal.noteDraft=document.querySelector("#note")?.value??modal.noteDraft??"";
  if(hasDraft630(modal)){
   rememberProfile50(modal.findBack50);
   modal={type:"discardRecall",previous:modal,backFind50:true};draw();return
  }
  restoreFind50(modal.findBack50);return
 }
 if(a==="discardRecall"&&modal?.type==="discardRecall"&&modal.backFind50&&findValid50(modal.previous.findBack50)){
  restoreFind50(modal.previous.findBack50);return
 }
if(a==="select724"&&wide724.matches&&app.querySelector(".dir724")){pick724(v);return}
 if((a==="home47"||a==="students724")&&!demoReport631){
  students724=a==="students724";query724="";selected724=null;
  pauseReplay(true);cancelDay();msg();modal=null;edit=false;attendance=false;tab="observer";onHome47=true;app.removeAttribute("data-full640");if(frozenY57!==null)frozenY57=0;window.scrollTo(0,0);draw();return
 }
 if(a==="direct47"||a==="after47"){
  if(a==="after47"){startNav64();winMode=null}else{navigate63=false;nav64=null}
  onHome47=false;tab="observer";modal=null;msg();window.scrollTo(0,0);draw();motion642(app.querySelector(".board"),[{opacity:.6},{opacity:1}],175);return
 }
 if(["views47","scope47","more47"].includes(a)){modal={type:a};draw();return}
 if(a==="catalog731"&&!demoReport631){modal={type:"templates637"};draw();return}
 if(modal?.type==="templates637"&&command731(a,v))return;
 if(a==="change47"&&modal?.type==="views47"){pickPlan638(v);draw();return}
 if(!demoReport631&&(a.endsWith("48")||a==="cluster47")&&choose48(a,v,i))return;
 if(a==="pending47"||a==="noteReview47"){
  modal=null;draw();openNotes634(true,a==="pending47"?"pending635":"review47");return
 }
 if(a==="pins47"){modal=null;draw();panel38("journal");const p=document.querySelector("#pin38");if(p){p.checked=true;p.dispatchEvent(new Event("change",{bubbles:true}))}return}
 if(a==="observeMode63"&&inSession47()&&!modal&&v===(navigate63?"navigation":"saisie"))return;
 if(a==="tab"){students724=false;query724="";selected724=null}
 if(a==="tab"&&v==="observer"||a==="attendance"||a==="edit"||a==="observeMode63")onHome47=false;

 if(a==="suite45"&&!demoReport631){pauseReplay();modal={type:a};draw();return}
 if(a==="star45"&&modal?.type==="plans624"){mutate(n=>{const id=planSet624(n).id;if(n.star45===id)delete n.star45;else n.star45=id},true,true);return}
 if(a==="rot46"&&!navScreen64()&&s.place!=="classe"&&tab==="observer"){run46(v);return}
 if(a==="terrain45"){modal={type:a};draw();return}
 if(a==="out45"&&modal?.type==="terrain45"){if(v==="off")outdoor45.delete(key45());else outdoor45.set(key45(),v);modal=null;draw();return}
 if(modal?.type==="suite45"&&["review45","memo45","path45","notes634"].includes(a)){
 modal=null;draw();
 if(a==="path45"){panel38("journal");const e=document.querySelector("#who38");e.value="eleve:"+v;e.dispatchEvent(new Event("change",{bubbles:true}))}
 else if(a==="review45"){const x=wins38().find(r=>r.id===v);if(x)panel38("form",x)}
 else{openNotes634(true);if(a==="memo45")noteAct634("edit:"+v)}
 return
 }

 if(a==="journal38"||a==="menu38"||a==="late38"||a==="config38"){if(modal){modal=null;draw()}panel38(({journal38:"journal",late38:"form",config38:"config"})[a]||"menu");return}
 if(a==="gestes642"&&modal?.type==="settings"){mode642=!mode642;modal=null;draw();return}
 if(a==="win38"){if(active38())panel38();else pick38();return}
 if(a==="cancel38"&&active38()){const x=counts38().last;if(x){if(x.win638.qual||x.win638.n!==1||x.win638.event||x.win638.tries||x.edited!==x.at||x.win638.pin){panel38("form",x);return}
 mutate(o=>o.notes634=o.notes634.filter(y=>y.id!==x.id),false,true);lastTouch=null;draw()}return}
 if(a==="tap"&&active38()){put38(i,winCriteria,winHelp);lastTouch=i;draw();return}
 if(a==="scene"&&active38()){const resume=winMode.resume;mutate(o=>{change(o,{scene:v});if(resume)openWindow(o,Date.now())},false);winMode=null;lastTouch=null;draw();return}
 if(["observeMode63","pause","edit","scene","tab","finish","trial","returnClass"].includes(a))winMode=null;
 if(a==="noteQuick634"||a==="notes634"){
  if(modal?.type==="profile")modal.noteDraft=document.querySelector("#note")?.value??modal.noteDraft??"";
  openNotes634(a==="notes634",a==="notes634"&&v?v.replace("_",":"):"");return;
 }
 if(a==="retry633"){abandon633();draw();return;}
 if(a==="openReportDemo631"){if(BOOT.native)return;enterReportDemo631();draw();return;}
 if(a==="exitReportDemo631"){exitReportDemo631();return;}
 if(a==="guideStep631"&&demoReport631){guideStep631(v);draw();return;}
 if(demoReport631&&!["profilePane69","close","chooseSession634","reportPeriod","reportViews","report","weekOpen68","weekPage68","compareQuick68","scope","reportCurrent","clearReportFilters","retryDay","moreJournal","chart","replayToggle","replayPrev","replayNext","radarEvidence","compareDate60","compareDay60","comparePick60","compareWindow60","suggest644","profileDateMenu59","profilePickDate59","profileHorizon"].includes(a))return;
 msg();
 if(a==="tab"&&v==="bilan"&&tab===v&&!modal&&!paintedModal&&!dayError)return;
 if(a==="tab"){pauseReplay(true);cancelDay();const oldTab=tab;tab=v;
  if(tab==="bilan"&&oldTab!=="bilan"){
   const mode=navigate63?"late":"direct";
   if(firstBilan69&&BOOT.native){
    firstBilan69=false;lastBilanMode64=mode;attendance=edit=false;modal=null;reportView=reportModes64[mode]="synthese";
    filter=filterGroup=activityFilter="";if(!hasDraft630(profileReturn?.modal))profileReturn=null;window.scrollTo?.(0,0);
    const example=trial?periods69().at(-1):null;
    if(trial){
     const direct634=!!s.live?.events?.length,late634=!!s.live?.deferred?.length;
     const recent634=days.filter(d=>d<=day()&&(example?d>example.to:d===day())).sort().at(-1);
     if(direct634||late634||recent634){
      resetSpan630();dayError="";reportSession="";archiveSession=false;past=[];
      reportView=reportModes64[mode]=(late634&&(!direct634||mode==="late"))?"deferred":
       orderBilan610().find(k=>!["compare60","deferred"].includes(k))||"synthese";
      if(!direct634&&!late634){openProfileDate59(recent634);return;}
      scope="seance";selectedDay=s.live.day;
      if(reportView==="deferred"){openOverlapDay67();return;}
      draw();return;
     }
    }
    if(example){reportView=reportModes64[mode]=orderBilan610()[0];setRange69(example.from,example.to,example.label);return;}
    reportView=reportModes64[mode]=orderBilan610()[0];
    const home=reportView==="compare60"||reportView==="deferred"?"day":homeBilan69();
    if(home==="week"){setRange69(weekBounds68().start,day(),"Cette semaine");return;}
    if(home==="latest"){
     latestFocus69=true;scope="seance";archiveSession=true;reportSession="";
     request("day",{d:day(),latest69:true});return;
    }
    openProfileDate59(day());return;
   }
   const sameMode632=lastBilanMode64===mode;
   if(!sameMode632){
    resetSpan630();
    lastBilanMode64=mode;scope="seance";archiveSession=false;reportSession="";selectedDay=day();past=[];
    filter=filterGroup=activityFilter="";dayError="";if(!hasDraft630(profileReturn?.modal))profileReturn=null;
   }
   reportView=reportModes64[mode];
   if(sameMode632&&["week68","profil","compare60"].includes(reportView)){
    attendance=edit=false;modal=null;window.scrollTo?.(0,0);
    request("day",{d:reportView==="profil"&&range69?range69.to:selectedDay});return;
   }
   if(reportView==="week68"){attendance=edit=false;modal=null;openWeek68(day());return;}
   if(reportView==="profil"&&range69){request("day",{d:range69.to});return;}
   if(reportView==="profil"||reportView==="compare60"){attendance=edit=false;modal=null;openProfileDate59(latestDay59());return;}
  }attendance=edit=false;modal=null;if(frozenY57!==null)frozenY57=0;window.scrollTo?.(0,0);if(tab==="bilan"&&range69&&readsRange632(reportView)){request("day",{d:range69.to});return;}if(tab==="bilan"&&reportView==="deferred"){openOverlapDay67();return;}if(tab==="bilan"&&(scope==="jour"||archiveSession)){request("day",{d:selectedDay});return;}}
 else if(a==="news770"){modal=null;setTimeout(()=>window.news770?.(),80)}
 else if(a==="guide7"){modal=null;setTimeout(()=>window.guide7?.(),80)}
 else if(a==="menu"){modal={type:"mainMenu"};}
 else if(a==="searchMenu"){globalQuery="";modal={type:"globalSearch",facet:"all",max:10};draw();app.querySelector("#global-search")?.focus({preventScroll:true});return;}
 else if(a==="facet47"&&modal?.type==="globalSearch"){modal.facet=v;modal.max=10;refreshFinder47(false);return}
 else if(a==="growFind47"&&modal?.type==="globalSearch"){modal.max+=20;refreshFinder47(true);return}
 else if(a==="searchHit"){if(modal?.type==="globalSearch")openSearchHit(action);return;}
 else if(a==="launchDetails628"&&BOOT.native){request("launchDetails628");return;}
 else if(a==="returnClass"&&!BOOT.hasClass){ensureNoDraft();window.exitTrial7();return;}
 else if(a==="trialRequest")modal={type:"schoolTrial"};
 else if(a==="trial"||a==="returnClass"){ensureNoDraft();modal=null;request(a,a==="trial"?{kind:v||"legacy"}:{});return;}
 else if(a==="activityMenu")modal={type:"activity"};
 else if((a==="profileRecallPlus"||a==="profileRecallUndo")&&modal?.type==="profile"&&!edit){
  const values=modal.recallValues??={},steps=modal.recallSteps??=[];
  let k=v;
  if(a==="profileRecallPlus"){
   if(!K.includes(k))return;
   const before=values[k]??"";
   if(before!==""&&!/^\d{1,2}$/.test(before)){
    const status=app.querySelector("#profile-recall-status");
    if(status)status.textContent="Corrige le compteur dans « Choisir le créneau ».";
    return;
   }
   if(Number(before)>=99)return;
   steps.push([k,before]);values[k]=String(Number(before)+1);
  }else{
   const step=steps.pop();if(!step)return;
   [k]=step;values[k]=step[1];
  }
  const value=document.querySelector("#profile-value-"+k);
  if(value)value.textContent=values[k]||"—";
  const undo=document.querySelector("#profile-recall-undo");if(undo)undo.disabled=!steps.length;
  const status=document.querySelector("#profile-recall-status");if(status)status.textContent=obsName(k)+" : "+(values[k]||"non renseigné")+" · brouillon";
  return;
 }
 else if(a==="quickRecall"&&modal?.type==="profile"){
  const noteDraft=document.querySelector("#note")?.value||"";
  modal={type:"quickRecall",day62:modal.recallDay63||day(),id:modal.id,noteDraft,
findBack50:modal.findBack50,values:{...modal.recallValues},initialValues:{...modal.recallValues},recallSteps:modal.recallSteps||[],initialActivity:modal.recallInitial632??s.activity??"",activity:modal.recallActivity??s.activity??"",from:modal.recallFrom||"",to:modal.recallTo||""};
 }
 else if(a==="quickBack"&&modal?.type==="quickRecall"){
  readQuickDraft(modal);
  modal={type:"profile",id:modal.id,noteDraft:modal.noteDraft,
findBack50:modal.findBack50,recallValues:{...modal.values},recallSteps:(modal.recallSteps||[]).filter(([k])=>(modal.values[k]||"")===(modal.initialValues?.[k]||"")),recallActivity:modal.activity,recallInitial632:modal.initialActivity??"",recallActivityEdited632:(modal.activity||"")!==(modal.initialActivity??""),recallFrom:modal.from,recallTo:modal.to,recallDay63:modal.day62};
 }
 else if(a==="quickStep"&&modal?.type==="quickRecall"){
  const [k,dir]=v.split("_");if(!K.includes(k)||!["plus","minus"].includes(dir))return;
  const field=document.querySelector("#quick-count-"+k);
  if(!field)return;
  const raw=field.value.trim();
  if(!raw&&dir==="minus")return;
  if(raw&&!/^\d{1,2}$/.test(raw))return;
  field.value=dir==="minus"&&Number(raw)===0?"":String(Math.max(0,Math.min(99,Number(raw)+(dir==="plus"?1:-1))));
  modal.values[k]=field.value;sync635();
  const live=app.querySelector("#pasUX");
  if(live)live.textContent=obsName(k)+" · "+(field.value===""?"Non renseigné":field.value==="0"?"Zéro observé":field.value);
  return;
 }
 else if(a==="recallType62"&&modal?.type==="retrospective"&&K.includes(v)){
  readGroupRecall(modal);
  if(v!==modal.scene){modal.valuesByType62??={};modal.valuesByType62[modal.scene]=modal.values;modal.scene=v;modal.values=modal.valuesByType62[v]||{};}
 }
 else if(a==="quickSlot"&&["quickRecall","retrospective"].includes(modal?.type)){
  if(modal.type==="quickRecall")readQuickDraft(modal);else readGroupRecall(modal);
  const w=recallSlots62(modal).find(x=>x.id===v);
  if(!w)throw Error("Ce créneau n’est plus disponible.");
  modal.from=timeTxt(w.start);modal.to=timeTxt(w.end);modal.activity=w.activity||w.discipline||"";modal.slot62=w.id;modal.planSlot63=undefined;modal.custom62=false;
 }
 else if(a==="recallAgenda63"&&["quickRecall","retrospective"].includes(modal?.type)){
  if(modal.type==="quickRecall")readQuickDraft(modal);else readGroupRecall(modal);
  const x=recallAgenda63(modal).find(x=>x.i===i);
  if(!x)throw Error("Ce créneau prévu n’est pas terminé ou n’est plus disponible.");
  const {r}=x;Object.assign(modal,{from:r.from,to:r.to,activity:r.activity,slot62:undefined,planSlot63:i,custom62:false});
 }
 else if(a==="reuseRecall64"&&["quickRecall","retrospective"].includes(modal?.type)){
  if(modal.type==="quickRecall")readQuickDraft(modal);else readGroupRecall(modal);
  const r=recallAgain64(modal);if(!r)throw Error("Ce moment n’est plus disponible.");
  Object.assign(modal,{activity:r.activity,from:r.from,to:r.to,slot62:undefined,planSlot63:undefined,custom62:false});
 }
 else if(a==="recallArchives630"&&modal){setRecallDate65(modal.day62);return;}
 else if(a==="recallDate65"){setRecallDate65(v);return;}
 else if(a==="quickRecallSave"&&modal?.type==="quickRecall"){
  readQuickDraft(modal);const {id,noteDraft,values,fromBoard64}=modal;
  if(!hasN635(modal)||!agendaHour63(normalizeTime68(modal.from))||!agendaHour63(normalizeTime68(modal.to))||normalizeTime68(modal.to)<=normalizeTime68(modal.from)){keep635(modal);draw();return;}
  const items=K.filter(k=>values[k].trim()!=="").map(scene=>({scene,values:[[id,/^\d{1,2}$/.test(values[scene].trim())?Number(values[scene]):NaN]]}));
  if(!items.length)throw Error("Renseigne au moins un compteur. Vide et zéro ne veulent pas dire la même chose.");
  if(!recallCode716(s,id))throw Error("Code introuvable.");
  if(!commitRecall65(modal,items))return;
  modal=null;msg("Ajout en différé · voir l’état de sauvegarde.");requestAnimationFrame(()=>ripple47(id,items.length===1?items[0].scene:"note"));
 }
 else if(a==="keep635"&&modal?.type==="quickRecall"){readQuickDraft(modal);keep635(modal);}
 else if(a==="recallMenu"){
  if(!edit&&!attendance)startNav64();
  const o=navState64(),activity="",scene=s.scene;
  modal={type:"retrospective",day62:day(),activity,initialActivity:activity,from:"",to:"",scene,initialScene:scene,values:{},members64:selectedCodes(o),group64:cohortTitle(o),all716:o.cohort==="tous"};
 }
 else if(a==="recallOne"&&modal?.type==="directClosed"&&byId(i))pupilRecall64(i);
 else if(a==="recallAll716"&&modal?.type==="retrospective"){
  readGroupRecall(modal);modal.all716=true;modal.recallQuery63="";
 }
 else if(a==="recallSave"&&modal?.type==="retrospective"){
  readGroupRecall(modal);
  const all={...modal.valuesByType62,[modal.scene]:modal.values};
  const items=K.map(scene=>({scene,values:Object.entries(all[scene]||{}).filter(([,v])=>v.trim()!=="").map(([id,v])=>[Number(id),/^\d{1,2}$/.test(v.trim())?Number(v):NaN])})).filter(x=>x.values.length);
  if(!items.length)throw Error("Renseigne au moins un compteur. Vide et zéro ne veulent pas dire la même chose.");
  if(!commitRecall65(modal,items))return;
  modal=null;msg("Saisie différée ajoutée · voir l’état de sauvegarde.");
 }
 else if(a==="activitySave"||a==="activityClear"||a==="activityRecent"||a==="activityStarter"||a==="activitySuggestion"){
  const name=a==="activitySave"?document.querySelector("#activity-name")?.value||"":a==="activityRecent"?s.activityRecent?.[i]||"":a==="activityStarter"?starterActivities[i]?.[0]||"":a==="activitySuggestion"?decodeURIComponent(v||""):"";
  if(a==="activitySuggestion"&&modal?.type==="activity"){
   const input=document.getElementById("activity-name");input.value=name;
   app.querySelectorAll('[data-a^="activitySuggestion:"]').forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.a===action)));
   const ok=app.querySelector('[data-a="activitySave"]');
   if(ok)ok.textContent="Utiliser · "+name;
   input.scrollIntoView({block:"nearest"});return;
  }
  const subject=a==="activitySave"?document.querySelector("#activity-discipline")?.value:undefined;
  mutate(n=>resumeActivity(n,name,Date.now(),schoolGuard(),subject==="auto"?undefined:subject),false);modal=null;activityFilter="";fullPlanInFocus=false;lastTouch=null;msg(name?"Séance · "+name:"Intitulé retiré");
 }
 else if(a==="order"&&viewOrders.includes(v)){fullPlanInFocus=allPlanOverride=false;modal=null;request("display",{display:{...prefs(),order:v}});return;}
 else if(a==="rosterManage")modal={type:"rosterManage"};
 else if(a==="askRosterUndo616"&&s.rosterUndo616){
  if(Object.keys(codeDraft).length||Object.keys(metaDraft).length)throw Error("Enregistre ou abandonne d’abord les fiches en cours de modification.");
  modal={type:"rosterUndo616"};
 }
 else if(a==="applyRosterUndo616"&&modal?.type==="rosterUndo616"){
  mutate(n=>undoRoster616(n),false);rosterRev=s.rev;editingRoster=null;bulkEditing=false;selecting=false;selected.clear();groupEditing=null;
  if(rosterFilter.startsWith("g-")&&!groupList(s).some(g=>"g-"+g.id===rosterFilter))rosterFilter="tous";
  modal=null;msg("Modification annulée · voir l’état de sauvegarde.");
 }
 else if(a==="editRoster"){
  if(!byId(i))return;ensureNoDraft();
  if(editingRoster===null)priorRoster750=rosterPosition750();
  editingRoster=i;bulkEditing=false;selecting=false;
  draw();app.querySelector?.('[data-roster-id="'+i+'"].editing-roster610')?.scrollIntoView?.({block:"nearest",behavior:"instant"});return;
 }
 else if(a==="bulkEdit"){
  ensureNoDraft();editingRoster=null;bulkEditing=true;selecting=false;modal=null;
 }
 else if(a==="saveCodes"){
  const p=codePlan(s,codeDraft);codeErrors=p.errors;
  if(Object.keys(codeErrors).length){rosterFilter="tous";search="";msg("","Corrige les lignes signalées. Aucun code n’a changé.");draw();app.querySelector("[aria-invalid=true]")?.focus();return;}
  const changed=codeChangeCount(p);
  if(changed){
   mutate(n=>rosterChange616(n,"profiles",o=>updateProfiles(o,codeDraft,metaDraft)),false);
   rosterRev=s.rev;
  }
  const single=editingRoster!==null;
  codeDraft={};metaDraft={};codeErrors={};editingRoster=null;bulkEditing=false;
  if(single)return finishRoster750();
 }
 else if(a==="rosterDiscard614"&&modal?.type==="discardRoster614"){codeDraft={};metaDraft={};codeErrors={};editingRoster=null;modal=null;return finishRoster750();}
 else if(a==="rosterCancel614"&&editingRoster!==null&&!bulkEditing){
  if(codeChangeCount(codePlan(s,codeDraft)))modal={type:"discardRoster614"};
  else{codeDraft={};metaDraft={};codeErrors={};editingRoster=null;return finishRoster750();}
 }
 else if(a==="resetCodes"){codeDraft={};metaDraft={};codeErrors={};editingRoster=null;bulkEditing=false;}
 else if(a==="selectMode"){ensureNoDraft();draft48=null;editingRoster=null;bulkEditing=false;selecting=!selecting;selected.clear();groupEditing=null;}
 else if(a==="selectAll"){for(const c of s.codes)selected.add(c.id);}
 else if(a==="selectLevel"&&["CE1","CE2"].includes(v)){for(const c of s.codes)if((metaDraft[c.id]?.level??c.level)===v)selected.add(c.id);}
 else if(a==="selectVisible"){for(const c of visibleRoster())selected.add(c.id);}
 else if(a==="unselectVisible"){for(const c of visibleRoster())selected.delete(c.id);}
 else if(a==="unselect")selected.clear();
 else if(a==="batch")modal={type:"batch"};
 else if(a==="applyBatch"){
  for(const key of ["level","group"]){const value=document.querySelector("#batch-"+key).value;if(value!=="inchangé")for(const id of selected)setMeta(id,key,value);}
  modal=null;
 }
 else if(a==="rosterImport"){ensureNoDraft();modal={type:"rosterImport",raw:"",mode:"match"};}
 else if(a==="importPreview"&&modal?.type==="rosterImport"){
  modal.raw=document.querySelector("#import-roster-text")?.value||"";
  modal.mode=document.querySelector("#import-roster-mode")?.value||"match";
  const result=planRosterImport(s,modal.raw,modal.mode);
  if(result.errors.length)modal.errors=result.errors;
  else if(!result.changed.length)modal.errors=["Aucun changement à enregistrer."];
  else{modal.review=result;modal.errors=[];modal.revision=s.rev;}
 }
 else if(a==="importBack"&&modal?.type==="rosterImport"){modal.review=null;}
 else if(a==="importApply"&&modal?.type==="rosterImport"&&modal.review){
  if(modal.revision!==s.rev){modal.review=null;modal.errors=["Le carnet a changé depuis l’aperçu. Vérifie la liste de nouveau."];}
  else{
   const {raw,mode}=modal;mutate(n=>rosterChange616(n,"profiles",o=>applyRosterImport(o,raw,mode)),false);rosterRev=s.rev;
   modal=null;msg("Fiches mises à jour · voir l’état de sauvegarde.");
  }
 }
 else if(a==="groupsMenu")modal={type:"groups"};
 else if(a==="groupStart"){ensureNoDraft();draft48=null;paneSet48("p");editingRoster=null;bulkEditing=false;tab="codes";selected.clear();selecting=true;groupEditing=null;modal=null;rosterFilter="tous";search="";}
 else if(a==="groupEdit"){draft48=null;paneSet48("p");
  ensureNoDraft();editingRoster=null;bulkEditing=false;
  const g=groupList(s).find(g=>g.id===v);if(!g)throw Error("Groupe introuvable.");
  tab="codes";selected=new Set(g.members);selecting=true;groupEditing=g.id;modal=null;rosterFilter="tous";search="";
 }
 else if(a==="saveGroup")modal={type:"saveGroup"};
 else if(a==="commitGroup"){
  const name=document.querySelector("#group-title").value,subject=document.querySelector("#group-subject")?.value||"";
  const criterion48=document.querySelector("#aim48").value.trim(),due48=document.querySelector("#due48").value;
  if((criterion48&&!goalText48(criterion48))||(due48&&!agendaDate63(due48)))throw Error("Vérifie le critère et la date.");
  if(groupEditing===s.cohort&&circuit46)throw Error("Termine les rotations avant de modifier ce groupe.");
  const old=find48(groupEditing);
  if(old&&links48(old)&&activityKey(old.name)!==activityKey(name)&&modal.confirmName48!==name){
   modal.confirmName48=name;const btn=app.querySelector('[data-a="commitGroup"]');btn.textContent="Confirmer le changement de nom";btn.insertAdjacentHTML("beforebegin","<strong>L’emploi du temps ne reconnaîtra plus ce groupe. Confirme pour le renommer.</strong>");btn.scrollIntoView({block:"nearest"});return
  }
  mutate(n=>rosterChange616(n,"groups",o=>reviseGroup(o,groupEditing,name,[...selected],Date.now(),subject,{criterion48,due48})),false);closedDraft48();modal=null;rosterRev=s.rev;
 }
 else if(a==="confirmUngroup")modal={type:"ungroup"};
 else if(a==="ungroup"&&modal?.type==="ungroup"){const id=modal.gid48||groupEditing;if(circuit46&&s.cohort===id)throw Error("Termine les rotations avant de retirer ce groupe.");mutate(n=>rosterChange616(n,"groups",o=>removeGroup(o,id)),false);closedDraft48();modal=null;rosterRev=s.rev;msg("Historique conservé.");}
 else if(a==="displayMenu"){
  const p=prefs(),level=levelLook(p),group=profileLook(p);
  modal={type:"display",palette721,draft:{...p,level,group,seatLevel:level==="couleur",seatShape:group==="forme"}};
  modal.base750=JSON.stringify([modal.palette721,modal.draft]);
 }
 else if(a==="repereLevel"&&modal?.type==="display"&&["couleur","texte","masque"].includes(v)){
  modal.draft.level=v;modal.draft.seatLevel=v==="couleur";
 }
 else if(a==="repereGroup"&&modal?.type==="display"&&["forme","texte","masque"].includes(v)){
  modal.draft.group=v;modal.draft.seatShape=v==="forme";
 }
 else if(a==="repereSize630"&&modal?.type==="display"&&[100,115,130].includes(i))modal.draft.text630=i;
 else if(a==="palette721"&&modal?.type==="display"&&palettes721.some(([k])=>k===v))modal.palette721=v;
 else if(a==="repereTheme"&&modal?.type==="display"&&["auto","clair","sombre"].includes(v)){modal.draft.theme=v;}
 else if(a==="repereLegend"&&modal?.type==="display"){modal.draft.legend=!modal.draft.legend;}
 else if(a==="applyDisplay"&&modal?.type==="display"){
  if(modal.palette721){palette721=modal.palette721;try{localStorage.setItem(paletteKey721,palette721)}catch{}}
  const display=modal.draft;modal=null;request("display",{display});return;
 }
 else if(a==="pick637"&&!trial){
  ensureNoDraft();
  if(!BOOT.native)throw Error("Ouvre ce carnet dans Scriptable.");
  if(blocked||BOOT.catalogBroken)throw Error("Carnet indisponible. Vérifie le stockage avant l’import.");
  modal=null;request("pick637",{book:catalog.active,run:s.run,rev:s.rev});return;
 }
 else if(a==="create637"&&modal?.type==="class637"&&!trial){
  ensureNoDraft();
  const name=app.querySelector("#name637").value.trim();
  if(!validLabel(name))throw Error("Choisis un nom de 1 à 30 caractères.");
  request("create637",{name,book:catalog.active,run:s.run,rev:s.rev,source637:modal.source637,levels:app.querySelector("#levels637").checked,which:app.querySelector("#plan637").value});return;
 }
 else if(a==="booksMenu")modal={type:"books"};
 else if(a==="newBookMenu"){ensureNoDraft();modal={type:"newBook"};}
 else if(a==="renameBookMenu")modal={type:"renameBook"};
 else if(a==="openBook"){ensureNoDraft();modal=null;request("books",{book:v});return;}
 else if(a==="newBook"||a==="renameBook"){
   if(a==="newBook")ensureNoDraft();
   const name=document.querySelector("#book-title").value.trim(),count=a==="newBook"?Number(document.querySelector("#book-size").value):null;
   if(!validLabel(name))throw Error("Choisis un nom de 1 à 30 caractères.");
   if(a==="newBook"&&(!Number.isInteger(count)||count<1||count>48))throw Error("Choisis un effectif entre 1 et 48.");
   modal=null;request(a,{name,count});return;
 }
 else if(a==="observeMode63"&&tab==="observer"&&!edit&&!attendance){
  if(v==="navigation")startNav64();
  else if(v==="saisie"){navigate63=false;nav64=null;}
  modal=null;
 }
 else if(a==="jump51"&&modal?.type==="planDate68"){
  const el=app.querySelector('.slot51[data-idx51="'+i+'"]');
  el?.scrollIntoView({block:"center",behavior:moves50()?"smooth":"instant"});
  if(el&&moves50())el.animate([{opacity:.42},{opacity:1}],{duration:380});
  return
 }
 else if(a==="exceptionBack51"&&modal?.type==="exceptionEdit68")modal={type:"planDate68",day:modal.date};
 else if(a==="planDate68")modal={type:"planDate68",day:day()};
 else if(a==="exceptionDay68"&&modal?.type==="planDate68"){
  if(!agendaDate63(v))throw Error("Choisis une date valide.");
  modal.day=v;
 }
 else if(a==="exceptionEdit68"&&modal?.type==="planDate68"){
  const row=agendaEntries68(s,modal.day)[i];if(!row)return;
  modal={type:"exceptionEdit68",date:modal.day,source:row.source,patch:row.patch,detached:row.detached,draft:copy(row.current||row.source)};
 }
 else if(a==="exceptionCancelAsk68"&&modal?.type==="exceptionEdit68")modal={type:"exceptionCancel68",previous:modal};
 else if(a==="exceptionCancelBack68"&&modal?.type==="exceptionCancel68")modal=modal.previous;
 else if(a==="exceptionCancel68"&&modal?.type==="exceptionCancel68"){
  const {date,source}=modal.previous;
  mutate(n=>setException68(n,date,source,null),false,true);
  modal={type:"planDate68",day:date};msg("Créneau annulé pour ce jour seulement.");
 }
 else if(a==="exceptionRestore68"&&modal?.type==="exceptionEdit68"){
  const {date,source}=modal;
  mutate(n=>setException68(n,date,source,null,true),false,true);
  modal={type:"planDate68",day:date};msg("Exception retirée.");
 }
 else if(a==="exceptionSave68"&&modal?.type==="exceptionEdit68"){
  editDraft68(modal);const {date,source,draft}=modal;
  const r={date,activity:draft.activity.trim(),from:draft.from,to:draft.to,discipline:draft.discipline||"",place:draft.place,group:source.group||""};
  mutate(n=>setException68(n,date,source,r),false,true);
  modal={type:"planDate68",day:date};msg("Remplacement enregistré pour ce jour seulement.");
 }
 else if(a==="opening65")modal=openingDraft65();
 else if(a==="openingReset65"&&modal?.type==="opening65"){modal=openingDraft65(openingDefaults65());edited750.add(modal);}
 else if(a==="openingSave65"&&modal?.type==="opening65"){
  readOpening65(modal);const setting=normalizeOpening65(modal);
  mutate(n=>{n.opening65=setting;},false);modal=null;msg("Horaires enregistrés. Le mode actuel n’a pas changé.");
 }
 else if(a==="templates637"&&["plans624","model637"].includes(modal?.type)){
  if(current(s))throw Error("Mets le Direct en pause avant de créer un plan.");
  if(navState64().place!=="classe")throw Error("Choisis d’abord le lieu Classe.");
  if(planSet624(s).others.length>=7)throw Error("Huit plans au maximum. Retire d’abord un plan inutilisé.");
  modal=modal.back731||{type:"templates637"};
 }
 else if(a==="shuffle45"&&modal?.type==="model637"){
 if(modal.mode==="manual"&&modal.desks.some(x=>x>0)&&!modal.confirm45){modal.confirm45=true;msg("","Retouche pour remplacer le placement manuel.");return}
 fill637(modal,"shuffle");modal.confirm45=false;
 }
 else if(a==="seat637"&&modal?.type==="model637"){
  modal.confirm45=false;const m=modal,id=m.desks[i],manual=m.mode==="manual";
  if(!(id>=0))return;
  if(m.chosen>=0){
   if(m.chosen!==i)[m.desks[m.chosen],m.desks[i]]=[id,m.desks[m.chosen]];
   else if(manual)m.desks[i]=0;
   m.chosen=-1;
  }else if(id>0)m.chosen=i;
  else if(manual){
   const code=Number(app.querySelector("#pupil637")?.value);
   if(byId(code)&&!m.desks.includes(code)){m.desks[i]=code;m.next=0;}
  }
 }
 else if(a==="fill637"&&modal?.type==="model637")fill637(modal,"auto",true);
 else if(a==="saveModel637"&&modal?.type==="model637"){
  const m=modal,late=navScreen64(),before=planSet624(s).id;
  if(s.rev!==m.rev||current(s))throw Error("Le plan a changé. Rouvre les modèles.");
  if(!validDesks(m.desks,activeCodes(s)))throw Error("Place tous les codes ou touche « Compléter ».");
  const name=app.querySelector("#nameModel637").value;
  let id;
  mutate(n=>{
   duplicatePlan624(n,name);id=n.plans624.id;
   delete n.free750;n.desks=m.desks.slice();n.gaps637=copy(m.gaps637);n.boardBelow=m.boardBelow;
   delete n.aisleAfter61;delete n.aisleRow69;
   if(late)choosePlan624(n,before);else n.mode="plan";
  },false);
  resetPlanEdit624();modal=null;enter731();
  if(late){nav64.plan624=id;nav64.boardBelow=m.boardBelow;nav64.mode="plan";nav64.order="";nav64.full=true;rememberLateView623();}
  else{fullPlanInFocus=true;allPlanOverride=true;}
  msg("Plan créé · "+name.trim());
 }
 else if(a==="gaps637"&&!current(s)&&(edit||modal?.type==="model637"||modal?.type==="plans624"&&!navScreen64())){
  modal=openGaps637(modal?.type==="model637"?modal:null);
 }
 else if(a==="gap637"&&modal?.type==="gaps637"&&/^[vh]\d+$/.test(v)){
  const axis=v[0],last=axis==="v"?7:modal.desks.length/7,g=modal.gaps637;
  const k=modal.boardBelow?last-Number(v.slice(1)):Number(v.slice(1));
  if(!count(k,1,last-1))return;
  g[axis]=g[axis].includes(k)?g[axis].filter(x=>x!==k):[...g[axis],k].sort((a,b)=>a-b);
 }
 else if(a==="noGap637"&&modal?.type==="gaps637")modal.gaps637={v:[],h:[]};
 else if((a==="backGap637"||a==="close")&&modal?.type==="gaps637")modal=modal.from||null;
 else if(a==="applyGap637"&&modal?.type==="gaps637"){
  const m=modal;
  if(m.rev!==s.rev||current(s))throw Error("Le plan a changé. Rouvre les allées.");
  if(m.from){m.from.gaps637=copy(m.gaps637);modal=m.from;edited750.add(modal);}
  else{
   const apply=n=>{n.gaps637=copy(m.gaps637);delete n.aisleRow69;delete n.aisleAfter61;};
   if(edit)editPlan693(apply,"allées");else{mutate(apply,false);resetPlanEdit624();}
   chosen=-1;modal=null;msg("Allées enregistrées · places conservées.");
  }
 }
 else if(a==="plans624"&&(tab==="observer"||modal?.type==="templates637")){if(modal?.type==="templates637")enter731();modal={type:"plans624"}}
 else if(a==="quickPlans638"&&tab==="observer"&&!modal&&!edit&&!attendance&&navState64().place==="classe")modal={type:"quickPlans638"};
 else if((a==="quickPlan638"&&modal?.type==="quickPlans638")||(a==="planPick624"&&modal?.type==="plans624"))pickPlan638(v);
 else if(["planNew624","planRename624"].includes(a)&&modal?.type==="plans624"&&!navScreen64()&&!current(s)){
  modal={type:"planName624",rename:a==="planRename624",raw:a==="planRename624"?planSet624(s).name:""};
 }
 else if(a==="planSave624"&&modal?.type==="planName624"&&!navScreen64()){
  const m=modal; m.raw=document.querySelector("#plan-name624")?.value||"";
  if(!m.rename&&s.place!=="classe")throw Error("Reviens au lieu Classe avant de créer un plan.");
  mutate(n=>m.rename?renamePlan624(n,m.raw):duplicatePlan624(n,m.raw),false);resetPlanEdit624();
  modal=null;if(!m.rename){fullPlanInFocus=true;allPlanOverride=true;startArrangement692();}msg(m.rename?"Nom enregistré.":"Nouveau plan. Tu peux réorganiser ses places.");
 }
 else if(a==="planRemove624"&&modal?.type==="plans624"&&!navScreen64()&&!current(s)){
  const q=planSet624(s).others.find(x=>x.id===v&&x.id!==CLASS_PLAN624);if(q)modal={type:"planRemove624",id:q.id,name:q.name};
 }
 else if(a==="planRemoveApply624"&&modal?.type==="planRemove624"&&!navScreen64()){
  const deleted=modal.id;mutate(n=>removePlan624(n,deleted),false);
  if(lateView623?.plan624===deleted)lateView623=null;
  modal={type:"plans624"};msg("Disposition retirée, relevés conservés.");
 }
 else if(a==="lateOptions623"&&navScreen64())modal={type:"lateOptions623"};
 else if(navScreen64()&&modal?.type==="lateOptions623"&&["lateMode623","lateOrder623","lateFacing623"].includes(a)){
  if(a==="lateMode623"&&nav64.place==="classe"&&["plan","grille"].includes(v)){
   nav64.mode=v;nav64.full=v==="plan";
  }else if(a==="lateOrder623"&&Object.hasOwn(labelsOrder,v)){
   nav64.order=v;nav64.mode="grille";nav64.full=false;
  }else if(a==="lateFacing623"&&nav64.place==="classe"&&["haut","bas"].includes(v)){
   nav64.boardBelow=v==="bas";
  }
  rememberLateView623();
 }
 else if(a==="navOptions64"&&navScreen64())modal={type:"navOptions64"};
 else if(a==="pupilRecall64"&&navScreen64())pupilRecall64(i);
 else if(a==="openDeferredBilan64"&&navScreen64()){
  pauseReplay(true);cancelDay();resetSpan630();firstBilan69=false;tab="bilan";lastBilanMode64="late";reportModes64.late=reportView="deferred";scope="jour";archiveSession=false;reportSession="";
  filter=filterGroup=activityFilter="";dayError="";modal=null;
  request("day",{d:recentPastSaved65||s.live?.day||day()});return;
 }
 else if(a==="sessionQuick63")modal={type:"sessionQuick63",day631:day()};
 else if(a==="contextSubjectDirect63")modal={type:"contextSubjects",from63:true};
 else if(a==="skipNow63"){
  const r=agendaNow63();if(r)skippedPlan63=agendaSignature63(r);
 }
 else if(a==="useAgenda63"||a==="useNow63"){
  if(a==="useAgenda63"&&(modal?.type!=="sessionQuick63"||modal.day631!==day()))throw Error("La date ou l’emploi du temps a changé. Rouvre Séance.");
  const r=a==="useNow63"?agendaNow63():agendaFor63(s)[i];
  if(!r||(a==="useNow63"&&shownAgenda63!==JSON.stringify(r)))throw Error("L’emploi du temps a changé. Rouvre Séance.");
  if(r.group&&!agendaCohort63(s,r.group))modal={type:"agendaGroup631",row:copy(r),day631:day(),run:s.run,back:modal};
  else applyVisibleAgenda631(r);
 }
 else if(a==="agendaGroupBack631"&&modal?.type==="agendaGroup631")modal=modal.back;
 else if(a==="pickAgendaGroup631"&&modal?.type==="agendaGroup631"){
  if(modal.day631!==day()||modal.run!==s.run)throw Error("La date ou le carnet a changé. Rouvre Séance.");
  if(!validAgendaCohort624(s,v))throw Error("Ce groupe n’est plus disponible.");
  applyVisibleAgenda631(modal.row,v);
 }
 else if((a==="swipeOuting66"||a==="outing63")&&(gesturePlan63()||modal?.type==="scope47")){
  if(navScreen64()){nav64.place="autre";nav64.outing=true;}
  else if(s.place!=="autre"){mutate(n=>applyAgenda63(n,{place:"autre",activity:"Sortie scolaire"}),false);fullPlanInFocus=allPlanOverride=false;}
  lastTouch=null;modal=null;
 }
 else if(a==="outingName617"&&s.place==="autre"&&!navScreen64()){
  modal={type:"outing63",raw:(s.activity||"").replace(/^Sortie(?: scolaire)?(?: : )?/i,"")};
 }
 else if(a==="outingApply63"&&modal?.type==="outing63"){
  const raw=(document.querySelector("#outing-name63")?.value||"").trim();
  mutate(n=>applyAgenda63(n,{place:"autre",activity:raw?"Sortie : "+raw:"Sortie scolaire"}),false);
  fullPlanInFocus=allPlanOverride=false;lastTouch=null;modal=null;
 }
 else if(a==="importTable63"&&["agenda","groups"].includes(v)){
  ensureNoDraft();modal={type:"importTable63",kind:v,raw:""};
 }
 else if(a==="importExample63"&&modal?.type==="importTable63"){
  const field=document.querySelector("#import-table63");
  if(field?.value.trim())throw Error("Le champ n’est pas vide. Efface le texte avant de charger un exemple.");
  modal.raw=modal.kind==="groups"?"Groupe;Codes;Matière\nGroupe essai;"+s.codes.slice(0,2).map(c=>c.name).join(" ")+";Français":
   "Jour;Début;Fin;Séance;Matière;Lieu;Groupe\n"+day()+";09:10;09:25;Dictée;Français;Classe;Tous\n"+day()+";10:30;11:00;Visite;Questionner le monde;Sortie;Tous";
 }
 else if(a==="importPreview63"&&modal?.type==="importTable63"){
  modal.raw=document.querySelector("#import-table63")?.value??modal.raw;
  const rows=modal.kind==="groups"?parseGroups63(modal.raw,s.codes):parseAgenda63(modal.raw);
  const probe=copy(s);
  if(modal.kind==="groups")applyImportedGroups63(probe,rows);else agendaMerge63(probe.agenda63,rows);
  modal.review=rows;
 }
 else if(a==="importBack63"&&modal?.type==="importTable63")modal.review=null;
 else if(a==="importApply63"&&modal?.type==="importTable63"&&modal.review){
  const {review,kind}=modal;
  mutate(n=>{if(kind==="groups")rosterChange616(n,"groups",o=>applyImportedGroups63(o,review));else n.agenda63=agendaMerge63(n.agenda63,review);},false);
  if(kind==="groups"){rosterRev=s.rev;paneSet48("g")}
  modal=null;msg(kind==="groups"?"Groupes importés sans modifier les groupes existants.":"Emploi du temps importé. Aucun relevé modifié.");
 }
 else if(a==="agendaRemoveAsk63"&&modal?.kind==="agenda")modal={type:"agendaRemove63"};
 else if(a==="agendaRemove63"&&modal?.type==="agendaRemove63"){mutate(n=>{delete n.agenda63;delete n.exceptions68;},false,true);modal=null;msg("Emploi du temps retiré. Observations conservées.");}
 else if(a==="scene"){if(!s.locked&&v!==s.scene){lastTouch=null;mutate(n=>change(n,{scene:v}),false);}}
 else if(a==="lock"){mutate(n=>n.locked=!n.locked,false);modal=null;}
 else if(a==="context")modal={type:"context"};
 else if(a==="contextSubjects"&&modal?.type==="context")modal={type:"contextSubjects"};
 else if(a==="pickContextSubject"&&modal?.type==="contextSubjects"&&count(i,0,subjects54.length)){
  const name=subjects54[i]||"";
  if(s.activity||(s.discipline||"")!==name)mutate(n=>pickSubject55(n,name),false);
  modal=modal.from63?{type:"sessionQuick63",day631:day()}:{type:"context"};lastTouch=null;
 }

 else if(a==="place"){if(navScreen64()){
  if(L.includes(v)){nav64.place=v;nav64.outing=false;}
 }else if(v!==s.place){mutate(n=>switchPlace55(n,v),false);fullPlanInFocus=allPlanOverride=false;}modal=null;}
 else if(a==="phase"){if(i!==s.phase)mutate(n=>change(n,{phase:i}),false);modal=null;}
 else if(a==="cohort"){if((v==="CE1"||v==="CE2")&&!s.codes.some(c=>c.level===v))throw Error("Renseigne d’abord les niveaux dans Élèves et groupes.");if(navScreen64()){if(["tous","CE1","CE2"].includes(v)||groupList(s).some(g=>g.id===v)){if(v!==nav64.cohort){nav64.cohort=v;nav64.full=false;}}}else if(v!==s.cohort){if(s.cohort==="tous")allPlanOverride=fullPlanInFocus;mutate(n=>change(n,{cohort:v}),false);fullPlanInFocus=v==="tous"&&allPlanOverride;lastTouch=null;}modal=null;}
 else if(a==="viewPicker")modal={type:navScreen64()?"lateOptions623":"viewPicker"};
 else if(a==="chooseView"&&["plan","grille"].includes(v)){
  if(modal===null&&app.querySelector('.board-view692 [data-a="chooseView:'+v+'"][aria-pressed="true"]'))return;
  if(navScreen64()){if(v!=="plan"||nav64.place==="classe"){nav64.mode=v;nav64.full=v==="plan";rememberLateView623();}modal=null;draw();return;}
  if(v==="plan"&&s.place!=="classe")return;
  fullPlanInFocus=v==="plan";
  if(s.cohort==="tous"){allPlanOverride=fullPlanInFocus;if(s.mode!==v)mutate(n=>n.mode=v,false);}
  modal=null;
 }
 else if(a==="view"){if(edit||attendance)return;if(s.cohort!=="tous"||(prefs().order||(s.place==="classe"?"places":"codes"))!=="places")fullPlanInFocus=!fullPlanInFocus;else mutate(n=>n.mode=n.mode==="plan"?"grille":"plan",false);modal=null;}
 else if(a==="tap"&&navigate63&&!edit&&!attendance){pupilRecall64(i);}
 else if(["collect","pause"].includes(a)&&navigate63)return;
 else if((a==="tap"||a==="collect")&&canCapture()&&!current(s)&&s.live?.windows.length){msg(s.live.day===day()?"En pause. Touche « Reprendre » pour noter.":"Séance précédente en pause. Archive-la pour ouvrir une nouvelle journée.");}
 else if(a==="tap"){if(!canCapture()){modal={type:"directClosed",id:i};draw();return;}if(s.absent.includes(i)){msg("","Élève indiqué absent. Change sa présence si nécessaire.");}else{const first632=!current(s);mutate(n=>capture(n,i),false);lastTouch=i;
   if(!first632&&updateSeat632(i,first632))return;}}
 else if(a==="collect"){if(!canCapture()){modal={type:"directClosed"};draw();return;}mutate(n=>capture(n,null),false);lastTouch=null;msg(s.scene==="aide"?"Aide collective notée.":"Rappel collectif noté.");if(updateSeat632(null,false,notice))return;}
 else if(a==="undo"||a==="redo"){const t=editTrail(s);if(t[a].length){
 const e=t[a][0],target=cibleUX(e),n=a==="redo"?t.redo.filter(x=>x.undoOrder===e.undoOrder).length:1;
 mutate(st=>amendTrail(st,a),false);lastTouch=null;
 msg(n>1?n+" rétablis en tout":(a==="undo"?"Annulé · ":"Rétabli · ")+target.text);if(updateSeat632(null,false,notice))return;}}
 else if(a==="history")modal={type:"traceHistory",direction:v==="redo"?"redo":"undo"};
 else if(a==="traceActions60")modal={type:"traceActions60"};
 else if(a==="restoreTrace60"&&modal?.type==="traceActions60"){
  const redo=editTrail(s).redo,n=redo.filter(e=>e.undoOrder===redo[0]?.undoOrder).length;
  if(!n)return;
  mutate(x=>amendTrail(x,"redo"),false);modal=null;lastTouch=null;
  msg(n>1?n+" relevés de la séance rétablis.":"Dernier relevé rétabli.");
 }
 else if(a==="traceDirection"&&modal?.type==="traceHistory")modal.direction=v==="redo"?"redo":"undo";
 else if(a==="traceApply"&&modal?.type==="traceHistory"&&i>0&&i<=60){
  const direction=modal.direction;mutate(n=>amendTrail(n,direction,i),false);modal=null;lastTouch=null;
  msg(direction==="undo"?"Relevés annulés.":"Relevés rétablis.");
 }
 else if(a==="speechPreview58"&&!trial&&!blocked){ensureNoDraft();request(a);return;}
 else if(a==="speechReview58"&&modal?.type==="speech58"){
  const selection=[...app.querySelectorAll("[data-speech-day]:checked")].map(e=>e.dataset.speechDay);
  if(!selection.length)throw Error("Coche au moins un jour dont tous les relevés Parole sont fictifs.");
  modal={...modal,type:"speechReview58",selection};
 }
 else if(a==="speechBack58"&&modal?.type==="speechReview58")modal={...modal,type:"speech58"};
 else if(a==="speechApply58"&&modal?.type==="speechReview58"&&!trial&&!blocked){
  ensureNoDraft();request(a,{book:catalog.active,rev:modal.preview.rev,run:modal.preview.run,days:modal.selection});return;
 }
 else if(a==="speechBackup58"&&!trial&&speechBackup58){request(a);return;}
 else if(a==="resetBookMenu57"&&!trial&&!blocked){ensureNoDraft();modal={type:"resetBook57"};}
 else if(a==="resetBookApply57"&&modal?.type==="resetBook57"&&!trial&&!blocked){ensureNoDraft();request("resetBook57",{book:catalog.active,run:s.run,rev:s.rev});return;}
 else if(a==="resetBackup57"&&!trial&&resetBackup57){request("resetBackup57");return;}
 else if(a==="resetTrace"&&modal?.type==="traceHistory")modal={type:"resetTrace"};
 else if(a==="resetTraceApply"&&modal?.type==="resetTrace"){mutate(n=>amendTrail(n,"reset"),false);modal=null;lastTouch=null;msg("Compteurs de la séance remis à zéro.");}
 else if(a==="flipBoard"){mutate(n=>n.boardBelow=!n.boardBelow,false);modal=null;}
 else if(a==="pause"){if(!canCapture()){modal={type:"directClosed"};draw();return;}mutate(n=>current(n)?split(n,Date.now()):openWindow(n,Date.now()),false);}
 else if(a==="present770"&&!modal&&inSession47()&&!navigate63&&!active38()){modal={type:"present770"}}
 else if(a==="attendance"){attendance=true;edit=false;modal=null;}
 else if(a==="absence")mutate(n=>toggleAbsent(n,i),false);
 else if(a==="edit"||a==="organize692"){
  if(current(s))modal={type:"pauseOrganize692"};else startArrangement692();
 }
 else if(a==="pauseOrganizeApply692"&&modal?.type==="pauseOrganize692"){
  if(current(s))mutate(n=>split(n,Date.now()),false);startArrangement692();
 }
 else if(a==="rowMenu692"&&edit&&!current(s)&&count(i,0,s.desks.length/7-1))modal={type:"rowMenu692",row:i};
 else if(a==="insertVisual692"&&modal?.type==="rowMenu692"&&["above","below"].includes(v)){
  editRow692(modal.row,(v==="below")!==!!s.boardBelow?"after":"before");
 }
 else if(a==="removeSelectedRow692"&&modal?.type==="rowMenu692"){editRow692(modal.row,"remove");}
 else if(a==="batchRows611"&&edit&&!current(s))modal={type:"batchRows611",mode:s.desks.length<84?"add":"remove",amount:s.desks.length<84?1:0,picks:[],rev:s.rev};
 else if(a==="batchMode611"&&modal?.type==="batchRows611"&&["add","remove"].includes(v))modal.mode=v;
 else if(a==="batchAmount611"&&modal?.type==="batchRows611"&&count(i,1,12-s.desks.length/7))modal.amount=i;
 else if(a==="batchPick611"&&modal?.type==="batchRows611"&&count(i,0,s.desks.length/7-1)&&s.desks.slice(7*i,7*i+7).every(x=>x<=0))modal.picks=modal.picks.includes(i)?modal.picks.filter(j=>j!==i):[...modal.picks,i];
 else if(a==="batchApply611"&&modal?.type==="batchRows611")batchRows611(modal.mode,modal.mode==="add"?modal.amount:modal.picks,modal.rev);
 else if(a==="appendRow692"&&edit){editRow692(s.desks.length/7-1,"after");}
 else if(a==="done"){attendance=edit=false;chosen=-1;swap60=null;}
 else if(a==="planUndo693"||a==="planRedo693"){replayPlan693(a==="planUndo693");}
 else if(a==="desk"&&edit&&!current(s)){
  if(chosen>=0&&chosen!==i){const from=chosen;chosen=-1;movePlan693(from,i);}
  else if(s.desks[i]===-1)editPlan693(n=>n.desks[i]=0,"table ajoutée");
  else if(chosen===i){chosen=-1;modal={type:"desk",d:i};}
  else{chosen=i;msg("Choisis une destination ou retouche la table.");}
 }
 else if(a==="undoSwap60"&&edit&&swap60?.rev===s.rev){const {i,j}=swap60;mutate(n=>{[n.desks[i],n.desks[j]]=[n.desks[j],n.desks[i]];},false);swap60=null;chosen=-1;msg("Échange annulé.");}
 else if(a==="rowAisle69"&&edit&&!current(s))modal={type:"rowAisle69"};
 else if(a==="rowAisleSet69"&&edit&&!current(s)&&modal?.type==="rowAisle69"&&count(i,0,s.desks.length/7-1)){
  editPlan693(n=>{if(i===0)delete n.aisleRow69;else n.aisleRow69=n.boardBelow?n.desks.length/7-i:i;},"allée horizontale");modal=null;
 }
 else if(a==="aisleEdit61"&&edit)modal={type:"aisle61",pos:displayAisle61(s)};
 else if(a==="aislePick61"&&modal?.type==="aisle61"&&count(i,1,6))modal.pos=i;
 else if(a==="aisleApply61"&&edit&&modal?.type==="aisle61"){
  const n=modal.pos;
  if(n!==displayAisle61(s))editPlan693(st=>setVisibleAisle61(st,n),"allée verticale");
  modal=null;msg("Position de l’allée enregistrée. Les places n’ont pas changé.");
 }
 else if(a==="rows")modal={type:"rows"};
 else if(a==="addRow")mutate(n=>{if(n.desks.length>=84)throw Error("Douze rangées au maximum.");n.desks.push(...Array(7).fill(-1));},false);
 else if(a==="rmRow")mutate(n=>{if(n.desks.length<=35||n.desks.slice(-7).some(x=>x!==-1))throw Error("Seule une rangée vide ajoutée peut être enlevée.");n.desks.splice(-7);shifted637(n,[n.desks.length/7]);if(n.aisleRow69>=n.desks.length/7)delete n.aisleRow69;},false);
 else if(a==="addP"&&edit&&!s.live&&s.desks[i]===0){startRoll714("in",0,i);return}
 else if(a==="removePReview693"&&edit&&!s.live&&s.desks[i]>0){startRoll714("out",s.desks[i]);return}
 else if(a==="removeD"&&edit){editPlan693(n=>{if(n.desks[i]!==0)throw Error("Cette table est occupée.");n.desks[i]=-1;},"table retirée");modal=null;}
 else if(a==="profile"){
  if(!edit&&profileReturn?.modal?.id===i&&hasDraft630(profileReturn.modal)){
   modal=profileReturn.modal;profileReturn=null;
  }else modal={type:"profile",id:i};
 }
 else if(a==="profileSave"){
  const name=document.querySelector("#code").value.trim().toUpperCase(),level=document.querySelector("#lev").value,group=document.querySelector("#grp").value;
  mutate(n=>{const c=n.codes.find(c=>c.id===modal.id);if(!c)throw Error("Code introuvable.");
   if(!/^[A-Z0-9]{1,4}$/.test(name)||n.codes.some(x=>x.id!==c.id&&x.name===name))throw Error("Choisis un code unique de 1 à 4 caractères.");
   const d={};if(c.level!==level)d.level=level;if(c.group!==group)d.group=group;
   rosterChange616(n,"profiles",o=>updateProfiles(o,{[c.id]:name},Object.keys(d).length?{[c.id]:d}:{}));
  },false);modal.edit630=null;
  if(hasDraft630(modal))modal.kept630="Profil mis à jour. La note reste en brouillon.";
  else modal=null;
  msg("Profil mis à jour.");
 }
 else if(a==="flag"||a==="note"){
  const t=a==="note"?document.querySelector("#note").value.trim():"";
  if(t&&!openMarker632(s.live,modal.id)){
   const m=modal;keep635({id:m.id,noteDraft:t,values:{},day62:day()});
   m.noteDraft="";if(hasDraft630(m)){modal=m;m.kept630="Note ajoutée à Mes notes. Brouillon conservé.";}
   draw();return;
  }
  if(a==="flag")ensureCapture();
  if(a==="note"&&!t)throw Error("La note est vide.");
  mutate(n=>{
   const old=t&&openMarker632(n.live,modal.id);
   if(old){old.note=t;old.flag=false;return;}
   if(n.live&&n.live.day!==day())throw Error("La séance ouverte date du "+prettyDay(n.live.day)+". Archive-la avant de noter un repère pour aujourd’hui.");
   flag(n,modal.id,t);
  },false);if(t){
   msg(BOOT.native?"Note ajoutée · voir l’état de sauvegarde.":"Note de démonstration ajoutée.");
   modal.noteDraft="";modal.recallSaved=false;
   if(hasDraft630(modal))modal.kept630=edit?"Note ajoutée. Le profil reste en brouillon.":"Note ajoutée. Le différé reste en brouillon.";
   else modal=null;
  }
 }
 else if(a==="settings")modal={type:"settings"};
 else if(a==="session")modal={type:"session"};
 else if(a==="partial"){mutate(n=>{const w=current(n);if(w)w.partial=true;},false);modal=null;msg("Plage marquée comme partielle.");}
 else if(a==="confirmFinish")modal={type:"finish"};
 else if(a==="finish"){const review79=reviewRead79();modal=null;lastTouch=null;request("finish",{review79});return;}
 else if(a==="import3")modal={type:"import3"};
 else if(a==="doImport3"){modal=null;request("import3");return;}
 else if(a==="writes626")modal={type:"writes626"};
 else if(a==="writeExport626"&&modal?.type==="writes626"&&writeAlerts626[i]){
  const w=writeAlerts626[i];request("exportPending626",{source:w.source,name:w.name});return;
 }
 else if(a==="askShelve626"&&modal?.type==="writes626"&&writeAlerts626[i]&&!writeAlerts626[i].held)modal={type:"shelveWrite626",choice:writeAlerts626[i]};
 else if(a==="doShelve626"&&modal?.type==="shelveWrite626"){
  const w=modal.choice;request("shelvePending626",{source:w.source,name:w.name});return;
 }
 else if(a==="showRecallEdit626"&&tab==="bilan"&&reportView==="deferred"){
  const target=shownRecall626.get(v);if(target){recentRecallEdit626=target.pack.entry;modal={type:"recallEdit626",target};}
 }
 else if(a==="commitRecallEdit626"&&modal?.type==="recallEdit626"){request("amendRecall626",{pack:modal.target.pack});return;}
 else if(a==="privateCSVMenu")modal={type:"privateCSV"};
 else if(a==="privateCSV"){const d=document.querySelector("#privateDay").value;modal=null;request(a,{d});return;}
 else if(["beforeJSON","private","restore","preview","share"].includes(a)){if(a==="restore")ensureNoDraft();request(a);return;}
 else if(a==="chart"&&["curves","dots","dial"].includes(v)){chartMode=v;}
 else if(a==="replayToggle"){toggleReplay();return;}
 else if(a==="replayPrev"||a==="replayNext"){replayStep(a==="replayPrev"?-1:1);return;}
 else if(a==="export69Prompt"&&tab==="bilan"&&reportView==="synthese"&&export69&&!trial&&canShare625()){modal={type:"export69"};}
 else if(a==="export69File"&&modal?.type==="export69"&&export69&&!trial&&canShare625()){const summary={...export69};modal=null;request("readableExport69",{summary});return;}
 else if(a==="replayRecent610"&&tab==="bilan"&&reportView==="replay"){range69=null;rangePast69=[];replayDay610=null;latestFocus69=false;scope="jour";archiveSession=false;reportSession="";filterGroup=filter=activityFilter="";request("day",{d:day(),latest69:true});return;}
 else if(a==="rangeDay69"){range69=null;rangePast69=[];openProfileDate59(selectedDay);return;}
 else if(a==="rangeWeek69"){setRange69(weekBounds68().start,day(),"Cette semaine");return;}
 else if(a==="rangeMonth69"){setRange69(previousDay65(27,day()),day(),"4 semaines");return;}
 else if(a==="allPeriods48"&&trial&&s.annual48&&periods69().length){setRange69(periods69()[0].from,periods69().at(-1).to,"Année fictive");return;}
 else if(a==="rangeExample69"){const p=periods69()[i];if(p)setRange69(p.from,p.to,p.label);return;}
 else if(a==="rangeCustom69"){setRange69(document.querySelector("#range-start69").value,document.querySelector("#range-end69").value,"Période");return;}
 else if(a==="personVis47"&&reportView==="profil"&&i>0){profilePupil=i}
 else if(a==="profilePane69"&&["radar","table","evolution"].includes(v)){profilePane69=v;}
 else if(a==="bilanReorder610"&&tab==="bilan"&&!demoReport631){modal={type:"bilanOrder610",order:orderBilan610().slice()};}
 else if(a==="bilanShift610"&&modal?.type==="bilanOrder610"){
  const [index,d]=v.split("_"),x=Number(index),y=x+(d==="up"?-1:1);
  if(!count(x,0,modal.order.length-1)||!count(y,0,modal.order.length-1))return;
  [modal.order[x],modal.order[y]]=[modal.order[y],modal.order[x]];draw();
  app.querySelector('[data-a="bilanShift610:'+y+'_'+d+'"]:not([disabled])')?.focus();return;
 }
 else if(a==="bilanReset610"&&modal?.type==="bilanOrder610"){modal.order=bilanDefault610.slice();}
 else if(a==="bilanSave610"&&modal?.type==="bilanOrder610"){
  const array=modal.order.slice();if(!validBilanOrder610(array))return;
  modal=null;request("display",{display:{...prefs(),bilanOrder610:array}});return;
 }
 else if(a==="weekScale614"&&reportView==="graph"&&["level","delta"].includes(v)){weekScale614=v;}
 else if(a==="exploreLevel715"&&reportView==="explore612"&&["all","CE1","CE2","?"].includes(v)){level715=v==="all"?"":v;}
 else if(a==="exploreKind612"&&reportView==="explore612"&&K.includes(v)){exploreKind612=v;}
 else if(a==="chooseSession634"&&!modal){chooseSession634(v);return;}
 else if(a==="reportPeriod"||a==="reportViews"){pauseReplay();modal={type:a,filters715:a==="reportPeriod"&&v==="filters715",thumb770:a==="reportViews"&&v==="thumb770"};}
 else if(a==="report"){
  if(v==="explore612"&&reportView!==v)level715="";
  // L’index ancien ne connaît pas le type de relevé. Sa réponse tardive
  // ne doit plus changer la vue après un choix explicite.
  if(pending?.type==="day"&&pending.checkKind60)delete pending.checkKind60;
  const fromWeek630=reportView==="week68";modal=null;pauseReplay(true);if(["synthese","graph","tableau","journal","replay","deferred","profil","compare60","week68","explore612"].includes(v))reportView=v;journalLimit=20;window.scrollTo?.(0,0);
  if(demoReport631){demoReport631.stage=v;if(v==="profil"||v==="compare60"){guideStep631(v);draw();return;}}
  else reportModes64[navigate63?"late":"direct"]=reportView;
  if(range69&&readsRange632(v)){
   const inProgress=pending?.type==="day"&&pending.range69?.from===range69.from&&pending.range69.to===range69.to;
   const loaded=!pending&&!dayError&&loadedRange632===range69&&rangeRevision632===s.rev&&selectedDay===range69.to;
   if(inProgress||loaded){draw();return;}
   request("day",{d:range69.to});return;
  }
  if(fromWeek630&&!demoReport631&&v!=="week68"){
   profileWeek=false;request("day",{d:weekAnchor630||day()});return;
  }
  if(v==="profil"){
   if(scope==="jour"||archiveSession||s.live){
    profileWeek=false;request("day",{d:scope==="jour"||archiveSession?selectedDay:s.live.day});return;
   }
   openProfileDate59(latestDay59());return;
  }
  if(v==="compare60"){request("day",{d:scope==="jour"||archiveSession?selectedDay:latestDay59()});return;}
  if(v==="deferred"){openOverlapDay67();return;}
  if(v==="week68"){openWeek68(demoReport631?.data.guided631.date||(scope==="jour"||archiveSession?selectedDay:s.live?.day||day()));return;}
 }
 else if(a==="profileReport"){
  if(!byId(i))return;
  if(hasDraft630(profileReturn?.modal)){
   if(profileReturn.modal.id!==i)throw Error("Une autre fiche a un brouillon. Reviens d’abord à cette fiche depuis le Bilan.");
   tab="bilan";modal=null;reportView="profil";profilePupil=i;draw();return;
  }
  if(modal?.type==="profile")modal.noteDraft=document.querySelector("#note")?.value??modal.noteDraft??"";
  if(modal?.type==="profile"&&findValid50(modal.findBack50)){
   rememberProfile50(modal.findBack50);
   startFind50(modal.findBack50,".findHead50 h2","report");
  }
profileReturn={roster750:tab==="codes"?rosterPosition750():null,tab,modal,scope,reportView,selectedDay,archiveSession,reportSession,filter,filterGroup,activityFilter,past,profilePupil,profileScene,profileWeek,profilePast,profilePastDay,range69,rangePast69,replayDay610,latestFocus69,y:window.scrollY};
  pauseReplay(true);cancelDay();tab="bilan";modal=null;reportView="profil";profilePupil=i;profileScene=s.scene;
  resetSpan630();scope="seance";archiveSession=false;reportSession="";filterGroup=filter=activityFilter="";profileWeek=true;
  window.scrollTo?.(0,0);openProfileDate59(latestDay59());return;
 }
 else if(a==="profileReturn"&&profileReturn){
 if(findValid50(profileReturn.modal?.findBack50))startFind50(profileReturn.modal.findBack50,".returnCode50","profile",true);
  const r=profileReturn;profileReturn=null;pauseReplay(true);cancelDay();dayError="";
  ({tab,modal,scope,reportView,selectedDay,archiveSession,reportSession,filter,filterGroup,activityFilter,past,profilePupil,profileScene,profileWeek,profilePast,profilePastDay,range69,rangePast69,replayDay610,latestFocus69}=r);draw();window.scrollTo?.(0,r.y);restoreRoster750(r.roster750);return;
 }
 else if(a==="radarEvidence"&&tab==="bilan"&&reportView==="profil"&&radarEvidenceCache?.stats.rows.some(x=>x.name===subjects54[i])){
  modal={type:"radarEvidence",subject:subjects54[i]};
 }
 else if(a==="weekOpen68"&&tab==="bilan"){
  openWeek68(demoReport631?.data.guided631.date||(scope==="jour"||archiveSession?selectedDay:s.live?.day||day()));return;
 }
 else if(a==="weekPage68"&&reportView==="week68"&&(i===1||i===-1)){
  const next=previousDay65(-7*i,weekBounds68(selectedDay).end);
  if(next<=weekBounds68().end)openWeek68(next);return;
 }
 else if(a==="compareQuick68"&&tab==="bilan"){
  modal=null;pauseReplay(true);reportView="compare60";
  if(demoReport631){guideStep631("compare60");draw();return;}
  reportModes64[navigate63?"late":"direct"]="compare60";
  openProfileDate59(scope==="jour"||archiveSession?selectedDay:s.live?.day||latestDay59());return;
 }
 else if(a==="compareDate60"&&reportView==="compare60")modal={type:"compareDate60"};
 else if(a==="compareDay60"&&modal?.type==="compareDate60"&&days59().includes(v)){if(v!==selectedDay)pair60=[null,null];openProfileDate59(v);return;}
 else if(a==="suggest644"&&reportView==="compare60"&&suggestions644[i]){
  const {a:left,b:right}=suggestions644[i],available=new Set(comparisonData60().filter(o=>o.ready).map(o=>o.k));
  if(available.has(left.k)&&available.has(right.k))pair60=[left.k,right.k];
  draw();requestAnimationFrame(()=>{
    const card=app.querySelector(".read644"),pane=card?.closest(".report-body");
    if(!card||!pane)return;
    const r=card.getBoundingClientRect(),box=pane.getBoundingClientRect();
    if(pane.scrollHeight>pane.clientHeight+1){
     if(r.top<box.top||r.bottom>box.bottom)pane.scrollTop+=r.top-box.top-10;
    }else if(r.top<74||r.bottom>innerHeight-8)card.scrollIntoView({block:"center"});
   });return
 }
 else if(a==="comparePick60"&&reportView==="compare60"&&(i===0||i===1))modal={type:"comparePick60",side:i};
 else if(a==="compareWindow60"&&modal?.type==="comparePick60"&&v!==pair60[1-modal.side]&&comparisonData60().some(o=>o.ready&&o.k===v)){pair60[modal.side]=v;modal=null;}
 else if(a==="profileDateMenu59"&&reportView==="profil")modal={type:"profileDate59"};
 else if(a==="profilePickDate59"&&modal?.type==="profileDate59"&&days59().includes(v)){openProfileDate59(v);return;}
 else if(a==="profileQuickDay610"&&isDay(v)){range69=null;rangePast69=[];profileWeek=false;openProfileDate59(v);return;}
 else if(a==="profileHorizon"){range69=null;rangePast69=[];profileWeek=v==="week";openProfileDate59(selectedDay);return;}
 else if(a==="moreJournal"){journalLimit+=20;}
 else if(a==="reportCurrent"){
  // Ces vues exigent plusieurs jours. Ne jamais présenter la séance seule comme une semaine.
  if(reportView==="week68"||reportView==="compare60"){
   reportView="synthese";
   if(!demoReport631)reportModes64[navigate63?"late":"direct"]=reportView;
  }
  selectedDay=s.live?.day||day();
  latestFocus69=false;range69=null;rangePast69=[];pauseReplay(true);cancelDay();scope="seance";archiveSession=false;profileWeek=false;reportSession="";filterGroup=activityFilter=filter="";dayError="";journalLimit=20;modal=null;}
 else if(a==="clearReportFilters"){pauseReplay(true);filterGroup=activityFilter=filter="";journalLimit=20;}
 else if(a==="retryDay"){request("day",{d:selectedDay});return;}
 else if(a==="scope"){
  if(scope===v&&!range69){
   if(latestFocus69&&v==="seance"){latestFocus69=false;draw();}
   else if(profileWeek&&v==="jour"&&reportView==="profil"){profileWeek=false;draw();}
   return;
  }
  if(v==="jour")profileWeek=false;
  latestFocus69=false;range69=null;rangePast69=[];
  const keep=scope==="jour"&&!pending&&!dayError&&past.some(z=>z.day===selectedDay);
  pauseReplay(true);cancelDay();scope=v;filter="";filterGroup="";activityFilter="";reportSession="";journalLimit=20;
  archiveSession=v==="seance"&&keep;dayError="";
  if(archiveSession){profileWeek=false;reportSession=null;}
  else if(v==="seance")selectedDay=s.live?.day||day();
  if(v==="jour"){request("day",{d:selectedDay});return;}
 }
 else if(a==="keepRecall"&&modal?.type==="discardRecall")modal=modal.previous;
 else if(a==="discardRecall"&&modal?.type==="discardRecall")modal=null;
 else if(a==="close"){
  if(modal?.type==="globalSearch"){releaseGlobalSearch627();globalSearchRoutes.clear();globalQuery=""}
  if(modal?.type==="discardRecall"||modal?.type==="exceptionCancel68")modal=modal.previous;
  else if(["quickRecall","profile","retrospective"].includes(modal?.type)){
   if(modal.type==="quickRecall")readQuickDraft(modal);
   else if(modal.type==="retrospective")readGroupRecall(modal);
   else modal.noteDraft=document.querySelector("#note")?.value??modal.noteDraft??"";
   const values=modal.type==="profile"?modal.recallValues:modal.values;
   const otherValues=Object.values(modal.valuesByType62||{}).flatMap(x=>Object.values(x));
   const details=modal.type==="profile"?hasDraft630(modal):
    !!(modal.noteDraft||modal.from||modal.to||(modal.activity||"")!==(modal.initialActivity??s.activity??"")||(modal.initialScene&&modal.scene!==modal.initialScene));
   if(details||[...otherValues,...Object.values(values||{})].some(v=>String(v).trim()!==""))modal={type:"discardRecall",previous:modal};
   else modal=null;
  }else modal=null;
 }
 draw();
}
function dispatch(a){try{
 // Autoriser les gestes rapprochés. Différer une sortie du plan jusqu’au reçu,
 // pour ne jamais construire un bilan ou une fiche à partir d’un geste en attente.
 if(pendingTrace711()){
  if(suspended634()){writeStatus630();return}
  if(!/^(?:tap|collect|undo|redo|cancel38|undoGesture47|scene|pause)(?:$|:)/.test(a)){
   next711={action:a,run:s.run,book:catalog.active,tab,modal};return
  }
  next711=null
 }
 const rev=s.rev,prev=tab,win=active38();const beforeBoard50=boardFrom50(a);command(a);boardTo50(beforeBoard50);
 if((a.startsWith("tap:")||a==="collect")&&s.rev!==rev&&receiptGesture47){receiptGesture47=null;showGesture47()}
 if((a.startsWith("tap:")||a==="collect")&&s.rev!==rev){
  const id=a==="collect"?null:+a.split(":")[1];
  if(pendingTrace711())pulse711={run:s.run,scene:s.scene,id,win};
  else if(id)pop642(id,win);
  else ripple47(null,s.scene,app.querySelector('[data-a="collect"]'))
 }
 if(!app.querySelector(".band49")&&(prev!==tab||a.startsWith("tab:")))nav642();

 }catch(e){msg("",String(e.message||e));draw();}}
let mode642=false;
function ready642(){return mode642&&s.live?.day===day()&&tab==="observer"&&!navigate63&&!edit&&!attendance&&!s.locked&&canCapture()&&!!current(s)}
function dir642(x,y){
 if(Math.max(Math.abs(x),Math.abs(y))<30||Math.max(Math.abs(x),Math.abs(y))<1.6*Math.min(Math.abs(x),Math.abs(y)))return "";
 const k=Math.abs(x)>Math.abs(y)?(x<0?"aide":"rappel"):(y<0?"win":"parole");
 return k===s.scene||!s.bar638?.hide?.includes(k)?k:""
}
function motion642(el,frames,duration,delay=0){
 if(el?.animate&&!matchMedia("(prefers-reduced-motion: reduce)").matches)el.animate(frames,{duration,delay,easing:"ease-out"})
}
function nav642(){
 const icon=app.querySelector('.chrome625 [aria-current=page] svg');
 const frames=tab==="observer"?["none","translateY(-1px)","none"]:tab==="bilan"?["scaleY(.15)","scaleY(1.15)","none"]:["translateX(-4px)","translateX(3px)","none"];
 if(icon){icon.style.transformOrigin=tab==="bilan"?"50% 95%":"center";motion642(icon,frames.map(transform=>({transform})),560,110)}
 app.querySelectorAll(".ix-mark-detail625 circle").forEach((el,i)=>motion642(el,[{transform:"none"},{transform:"translateY(-10px)"},{transform:"none"}],550,220+i*130))
}
const emblems47={
 parole:['#164f7e','#a6e5ff','<path d="M9 10h14a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-7l-6 4v-4h-1a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3Z"/><g stroke="none" fill="currentColor"><circle class="talk47" cx="11" cy="16" r="1.5"/><circle class="talk47" cx="16" cy="16" r="1.5"/><circle class="talk47" cx="21" cy="16" r="1.5"/></g>'],
 aide:['#186056','#afe9df','<g class="lift47"><path stroke-width="2.7" d="M16 5v10M11 10h10"/></g><path d="M5 19h5l4 2h5a2 2 0 0 0-2-3h-2l-5-2-5 1M5 23l10 3 11-7q1-3-2-2l-4 2"/>'],
 rappel:['#803b20','#ffda95','<g class="chime47"><path d="M8 21h16l-2-3v-4a6 6 0 0 0-12 0v4zM16 6v2m-2 16q2 3 4 0"/><path stroke-width="1.6" d="M6 13q0-4 3-6m14 0q3 2 3 6" stroke="var(--gleam47)"/></g>'],
 win:['#184b47','#ffd577','<path class="star47" stroke="var(--gleam47)" fill="var(--gleam47)" d="m16 5 3.2 6.7 7.3 1-5.3 5.2 1.3 7.4-6.5-3.6-6.5 3.6 1.3-7.4-5.3-5.2 7.3-1Z"/><path class="shine47" stroke-width="1.5" d="M25 4v5m-2.5-2.5h5M5 21v4m-2-2h4"/>'],
 note:['#166056','#a9efdd','<path d="M14 7H8v18h16v-7"/><path stroke="var(--gleam47)" stroke-width="2.7" d="m12 15 4 4 9-11"/>']
};
function ripple47(id,kind,anchor=null){
 const seat=id!=null&&app.querySelector('.seat-card[data-p="'+Number(id)+'"]');
 const el=seat||anchor;
 if(!el||!el.isConnected||!emblems47[kind])return;
 const r=el.getBoundingClientRect();
 const v=seat&&seat.closest(".board-scroll611")?.getBoundingClientRect();
 if(!r.width||r.bottom<0||r.top>innerHeight||v&&(r.top<v.top-1||r.top>v.bottom-15))return;
 const [bg,ink,symbol]=emblems47[kind];
 const mark=document.createElement("span");
 mark.className="stamp47";
 mark.setAttribute("aria-hidden","true");
 mark.dataset.place=seat?id:"other";
 if(seat){
  mark.classList.add("onSeat47");
  seat.style.setProperty("--light48",ink);seat.style.setProperty("--dark48",bg);
  seat.classList.remove("pulse48");void seat.offsetWidth;seat.classList.add("pulse48");
  const tick=String(performance.now());seat.dataset.pulse=tick;
  motion642(seat.querySelector(".seat-metric")||seat,[{transform:"scale(.8)"},{transform:"scale(1)"},{transform:"none"}],245);
  setTimeout(()=>{if(seat.dataset.pulse===tick)seat.classList.remove("pulse48")},690);
  // Sur une petite place, le halo et le compteur suffisent. Le pictogramme masquerait le chiffre.
  if(r.width<72||r.height<48)return;
 }
 const pos=seat?r.left+Math.min(11,r.width*.20):r.right-Math.min(24,r.width*.5);
 mark.style.left=Math.max(14,Math.min(innerWidth-14,pos))+"px";
 mark.style.top=Math.max(22,r.top+(seat?7:-8))+"px";
 mark.style.setProperty("--base47",bg);mark.style.setProperty("--gleam47",ink);
 mark.innerHTML='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+symbol+'</svg>';
 document.querySelectorAll(".stamp47").forEach(prev=>{if(prev.dataset.place===mark.dataset.place)prev.remove()});
 document.body.append(mark);
 if(seat)requestAnimationFrame(()=>{
   if(!seat.isConnected||!mark.isConnected)return;
   const box=seat.getBoundingClientRect();
   mark.style.left=Math.max(14,Math.min(innerWidth-14,box.left+Math.min(11,box.width*.20)))+"px";
   mark.style.top=Math.max(22,box.top+7)+"px"
 });
 setTimeout(()=>mark.remove(),790)
}
function pop642(id,win=false){
 ripple47(id,win?"win":s.scene)
}
let receiptGesture47=null;
function undoable47(q){
 if(!q||q.run!==s.run||q.window!==current(s)?.id||!ready642())return false;
 if(q.tracked)return editTrail(s).undo[0]?.id===q.key;
 return s.notes634?.some(x=>x.id===q.key&&JSON.stringify(x)===q.snapshot)
}
function gestureBar47(){
 const q=receiptGesture47;
 if(!undoable47(q)){receiptGesture47=null;return ""}
 const label=q.k==="win"?"Réussite":LABEL[q.k],icon=({win:"win47",parole:"speech",aide:"palm47",rappel:"bell"})[q.k];
 const hint=q.tracked?"Compteur":q.k==="win"?"Journal":"Note à part";
 return '<div class="cue47" role="group" aria-label="Dernier geste"><div class="who47" role="status">'+ic(icon)+'<span><b>'+esc(q.code)+' · '+esc(label)+'</b><small>'+hint+'</small></span></div>'+
 b(ic("undo")+" Annuler","undoGesture47:"+q.key,'aria-label="'+esc("Annuler "+label+" pour "+q.code)+'"')+
 b('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" width="17" height="17"><path d="m6 6 12 12M18 6 6 18"/></svg>',"hideGesture47",'aria-label="Garder le relevé et fermer"')+'</div>'
}
function showGesture47(){
 const html=gestureBar47();
 for(const box of app.querySelectorAll(".gestureSlot47"))box.innerHTML=html;
 const arrow=app.querySelector('.trace-actions [data-a="undo"],.trace-actions [data-a="history:undo"]');
 if(!arrow)return;
 arrow.dataset.a=html?"history:undo":"undo";
 arrow.innerHTML=ic(html?"journal":"undo");
 arrow.title=html?"Historique des compteurs":"Annuler le dernier relevé";
 arrow.setAttribute("aria-label",arrow.title);
 arrow.disabled=!html&&!editTrail(s).undo.length;
 arrow.removeAttribute("data-code-ux");if(!html)syncCiblesUX()
}
function cancelGesture47(key){
 const q=receiptGesture47;
 if(!q||q.key!==key||!undoable47(q)){receiptGesture47=null;draw();return}
 if(q.tracked){mutate(n=>amendTrail(n,"undo"),false);lastTouch=null}
 else mutate(n=>{n.notes634=n.notes634.filter(x=>x.id!==key)},false);
 receiptGesture47=null;draw()
}
function resetAim47(){
 app.querySelector(".aim47")?.classList.remove("aim47");
 app.querySelector(".aimSeat47")?.classList.remove("aimSeat47")
}
app.addEventListener("pointermove",e=>{
 if(!finger?.rad||!finger.moved641)return;
 const k=dir642(e.clientX-finger.x,e.clientY-finger.y);
 if(k===finger.aim47)return;
 finger.aim47=k;resetAim47();
 if(!k)return;
 app.querySelector('.scenes button[data-a="'+(k==="win"?"win38":"scene:"+k)+'"]')?.classList.add("aim47");
 app.querySelector('.seat-card[data-p="'+Number(finger.p)+'"]')?.classList.add("aimSeat47")
});
app.addEventListener("pointerup",resetAim47,true);
function mark642(id,k){
 if(s.live?.day!==day()){ixNotify634();throw Error("Archive la séance précédente avant de saisir.")}
 if(!current(s)?.present.includes(id)||s.absent.includes(id)||!byId(id))return;
 const t=Date.now(),label=k==="win"?"Réussite":LABEL[k],code=byId(id).name;
 const tracked=k===s.scene,w=current(s),rev=s.rev;
 if(tracked)dispatch("tap:"+id);
 else if(k==="win"){put38(id,winCriteria,winHelp);draw();pop642(id,true)}
 else{
  mutate(n=>{if(!current(n))throw Error("Plage fermée");
  (n.notes634||(n.notes634=[])).push({id:id4(),at:t,edited:t,text:label+" · relevé ponctuel",side642:k,session47:n.live.id,window47:current(n).id,group47:n.cohort,activity47:n.activity||"",place47:n.place,context635:("Pendant "+LABEL[n.scene]+" · "+(n.activity||n.discipline||"")).slice(0,150),links:[{key:"eleve:"+id,label:code}]})});
  ripple47(id,k)
 }
 if(s.rev===rev||current(s)?.id!==w.id)return;
 const entry=tracked?editTrail(s).undo[0]:s.notes634.at(-1);
 if(!entry)return;
 receiptGesture47={key:entry.id,tracked,id,k,code,run:s.run,window:w.id,snapshot:JSON.stringify(entry)};
 showGesture47()
}
let pending643=false;let finger=null,held=null,suppress=0,backdropArmed=false;
// Un appui ne peut pas devenir un clic sur le panneau qui vient de
// s’ouvrir ou sur une autre place apparue sous le même doigt.
let press632=null,consumed632=false,release632=null;
// Repositionner le plan uniquement dans la marge libre du plein écran.
const posKey770=()=>screenKey712("ix-plan-position");
function readPos770(){
 try{
  const raw=localStorage.getItem(posKey770()),n=Number(raw);
  if(raw?.trim()&&Number.isFinite(n)&&n>=0&&n<=1)return n
 }catch{}
 return .5
}
function rememberPos770(){try{localStorage.setItem(posKey770(),String(position722))}catch{}}
let position722=readPos770(), slide722=null;
const room761=(slot,view)=>Math.max(0,slot.clientHeight-view.offsetHeight);
const movable761=(slot,view)=>app.hasAttribute("data-full640")&&view.querySelector(".plan")&&!view.hasAttribute("data-overflow611")&&room761(slot,view)>=32;
// En plein écran, seul le panneau change de place. Le plan, les boutons
// et les choix personnalisés de « Organiser l’écran » restent intacts.
function readBlocks712(){
 let raw;
 try{raw=JSON.parse(localStorage.getItem(screenKey712("ix-full-plan")))}catch{}
 return {stack:["top","bottom"].includes(raw?.stack)?raw.stack:"auto",rail:["left","right"].includes(raw?.rail)?raw.rail:"auto"}
}
let blocks712=readBlocks712();
const original712=new WeakMap();
function placePanel712(board,rail){
 const wrap=board.closest(".observer-layout611"),canvas=board.closest(".observer-canvas611");
 if(!wrap||!canvas)return;
 const full=app.hasAttribute("data-full640")&&!!board.querySelector(".plan");
 const side=full&&rail?blocks712.rail:"auto",order=full&&!rail?blocks712.stack:"auto";
 wrap.closest(".app-surface").toggleAttribute("data-left730",side==="auto"?layout730.left:side==="left");
 if(order===(wrap.dataset.blocks712||"auto"))return;
 // Garder le parcours clavier dans l’ordre d’affichage, sans déplacer les places.
 if(order==="auto"){
  const next=original712.get(wrap);
  wrap.insertBefore(canvas,next?.parentElement===wrap?next:null);
  original712.delete(wrap);delete wrap.dataset.blocks712
 }else{
  if(!original712.has(wrap))original712.set(wrap,canvas.nextSibling);
  wrap.dataset.blocks712=order;
  if(order==="top")wrap.prepend(canvas);else wrap.append(canvas)
 }
}
function align722(slot,view){
 const movable=movable761(slot,view);
 view.style.top=movable?Math.round((position722-.5)*room761(slot,view))+"px":"";
 const meta=slot.nextElementSibling;
 if(!meta?.classList.contains("board-meta611"))return;
 let handle=meta.querySelector(".position761");
 if(!app.hasAttribute("data-full640")||!view.querySelector(".plan")||meta.querySelector(".scope48,.gestureSlot47:not(:empty)")){
  if(handle)handle.hidden=true;return
 }
 if(!handle){
  handle=document.createElement("label");handle.className="position761";
  handle.innerHTML='<svg width="16" height="18" viewBox="0 0 16 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v14M4 6l4-4 4 4M4 12l4 4 4-4"/></svg><span>Ajuster</span><select aria-label="Ajuster le plan et les commandes"></select>';
  meta.querySelector(".expand640")?.before(handle);
  handle.querySelector("select").onblur=e=>{const sel=e.target;sel.value=blocks712[sel.dataset.axis712]};
  handle.querySelector("select").onchange=e=>{
   const sel=e.target,axis=sel.dataset.axis712,value=sel.value;
   if(["0","0.5","1"].includes(value)&&movable761(slot,view)){
    position722=Number(value);rememberPos770();align722(slot,view);return
   }
   if(!(axis==="rail"?["auto","left","right"]:["auto","top","bottom"]).includes(value))return;
   blocks712[axis]=value;
   try{localStorage.setItem(screenKey712("ix-full-plan"),JSON.stringify(blocks712))}
   catch{confirm750("Réglage temporaire · stockage indisponible")}
   const focused=document.activeElement===sel;
   refit723();
   if(focused)sel.focus({preventScroll:true})
  }
 }
 handle.hidden=false;
 const sel=handle.querySelector("select");
 const rail=matchMedia("(orientation:landscape) and (min-width:560px) and (max-height:520px)").matches;
 const axis=rail?"rail":"stack",preset=movable&&[0,.5,1].includes(position722)?String(position722):"";
 const sig=[axis,movable,preset].join(":");
 // Garder les flèches du clavier utilisables dans le second groupe.
 const keep=preset&&document.activeElement===sel&&sel.value===preset;
 if(sel.dataset.options712!==sig){
  sel.dataset.options712=sig;sel.dataset.axis712=axis;
  sel.innerHTML='<optgroup label="Panneau complet"><option value="auto">Disposition habituelle</option>'+
   (rail?'<option value="left">Plan à gauche · commandes à droite</option><option value="right">Plan à droite · commandes à gauche</option>':
    '<option value="top">Plan en haut · commandes dessous</option><option value="bottom">Plan en bas · commandes dessus</option>')+'</optgroup>';
  if(movable){
   const group=document.createElement("optgroup");group.label="Places à l’intérieur du plan";
   for(const [n,name] of [[0,"En haut"],[.5,"Au centre"],[1,"En bas"]])group.append(new Option(name+(position722===n?" (actuel)":""),String(n)));
   sel.append(group)
  }
  handle.title=movable?"Ajuster le panneau ou les places · appui long dans une zone vide pour un réglage fin":"Déplacer le panneau et les commandes"
 }
 sel.value=keep?preset:blocks712[axis];
 const right=meta.getBoundingClientRect().right-50;
 const end=Math.max(meta.getBoundingClientRect().left,...Array.from(meta.querySelectorAll(".chart-legend>span"),x=>x.getBoundingClientRect().right));
 handle.classList.toggle("short761",right-end<108)
}
function stop722(e){
 const d=slide722;if(!d||e?.pointerId!==undefined&&e.pointerId!==d.id)return;
 clearTimeout(d.timer);slide722=null;d.slot.classList.remove("drag722");
 if(d.ready&&e?.type==="pointerup")rememberPos770();
 if(d.ready&&e?.type==="pointercancel"){position722=d.start;align722(d.slot,d.view)}
}
app.addEventListener("pointerdown",e=>{
 stop722();
 if(!e.isPrimary||e.button!==0||modal||edit||attendance||!app.hasAttribute("data-full640"))return;
 // Le navigateur peut rapprocher le toucher d’un bouton dans une allée étroite.
 const hit=e.pointerType==="touch"?document.elementFromPoint(e.clientX,e.clientY):e.target;
 if(!hit||hit.closest("button,[data-a],input,select,a,.seat-card"))return;
 const slot=hit.closest(".board-slot614"),view=slot?.querySelector(".board-scroll611");
 if(!view||!movable761(slot,view))return;
 const d=slide722={slot,view,id:e.pointerId,x:e.clientX,y:e.clientY,start:position722};
 d.timer=setTimeout(()=>{
  if(!slot.isConnected||modal||!movable761(slot,view))return stop722();
  cancelPress632();d.ready=true;slot.classList.add("drag722");
  if(slot.hasPointerCapture(d.id)===false)try{slot.setPointerCapture(d.id)}catch{}
 },400)
},true);
document.addEventListener("pointermove",e=>{
 const d=slide722;if(!d||d.id!==e.pointerId)return;
 if(!d.ready){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>9)stop722();return}
 if(!d.slot.isConnected||modal||!movable761(d.slot,d.view))return stop722();
 position722=Math.min(1,Math.max(0,d.start+(e.clientY-d.y)/room761(d.slot,d.view)));align722(d.slot,d.view)
},true);
for(const type of ["pointerup","pointercancel","lostpointercapture"])document.addEventListener(type,stop722,true);
window.addEventListener("blur",()=>stop722());
window.addEventListener("orientationchange",()=>stop722());

function cancelPress632(){resetAim47();pending643=false;
 clearTimeout(held);finger=null;backdropArmed=false;
 clearDrag69();clearOrder610();swipeBilan610=radarTap610=null;
 press632=null;consumed632=true;
}
function samePress632(){
 const q=press632;if(!q)return true;
 if(q.tab!==tab||q.modal!==modal||q.run!==s.run||q.scene!==s.scene||q.place!==s.place||q.group!==s.cohort)return false;
 if(q.el.isConnected&&(finger?.aisle731||!q.el.hasAttribute("data-p")))return true;
 const hit=document.elementFromPoint(q.x,q.y)?.closest("[data-a]");
 return !!hit&&!hit.disabled&&hit.dataset.a===q.a;
}
function hold632(fn,ms){
 const start=finger;
 return setTimeout(()=>{
  if(!start||start!==finger)return;
  if(!samePress632()){cancelPress632();return;}
  consumed632=true;fn();
 },ms);
}
app.addEventListener("pointerdown",e=>{
 if(e.isPrimary===false){cancelPress632();return;}
 pending643=false;clearTimeout(held);finger=null;clearDrag69();clearOrder610();swipeBilan610=radarTap610=null;
 const el=e.target.closest("[data-a]");
 press632=el?{el,a:el.dataset.a,x:e.clientX,y:e.clientY,tab,modal,run:s.run,scene:s.scene,place:s.place,group:s.cohort}:null;
 consumed632=false;release632=null;suppress=0;
 backdropArmed=e.button===0&&!e.ctrlKey&&e.target.hasAttribute?.("data-dismiss-backdrop")?{x:e.clientX,y:e.clientY,veil:e.target,owner:modal}:false;
 const target=e.target.closest("button"),board=gesturePlan63()&&e.target.closest("[data-place-swipe63]")&&!e.target.closest(".barContext47,.board-meta611,.bar46,.board-chrome628,.place-bar63,.board-switch60,.quick638,.expand640");
 if(edit&&!modal&&target?.dataset.desk69!==undefined&&s.desks[Number(target.dataset.desk69)]>=0){
  const from=Number(target.dataset.desk69);
  dragPlan69={from,target,x:e.clientX,y:e.clientY,active:false};
  dragPlan69.timer=setTimeout(()=>{if(!dragPlan69)return;dragPlan69.active=true;target.classList.add("drag-source69");},390);
  return;
 }
 const strip731=e.button!==0?null:modal?.type==="retrospective"?e.target.closest(".recall-kinds62"):
  gesturePlan63()&&!navigate63?e.target.closest(".observer-tools611 .scenes"):null;
 if(!target&&!board&&!strip731)return;
 // Sur écran tactile, le navigateur peut viser une pastille voisine de l’allée.
 // N’autoriser alors que la navigation. Ni clic, ni geste sur cet élève.
 if(board&&target?.hasAttribute("data-p")&&e.pointerType==="touch"){
  const hit=document.elementFromPoint(e.clientX,e.clientY);
  if(hit?.closest("[data-place-swipe63]")===target.closest("[data-place-swipe63]")&&!hit.closest("button,[data-a]")){
   finger={x:e.clientX,y:e.clientY,board:true,aisle731:true};
   consumed632=true;return;
  }
 }
 finger={x:e.clientX,y:e.clientY,strip731,pointer731:e.pointerId,board:!!board,rad:!!board&&ready642()&&target?.dataset.a?.startsWith("tap:")&&!target.disabled&&current(s).id,p:target?.dataset.p,action:target?.dataset.a};
 if(finger.action==="win38")held=hold632(()=>{suppress=Date.now()+650;finger=null;pending643=true;window.getSelection()?.removeAllRanges()},490);
 if(["undo","redo"].includes(finger.action))held=hold632(()=>{if(!finger)return;suppress=Date.now()+650;dispatch("history:"+finger.action);finger=null;},490);
 if(finger.action==="cohort:tous"&&!modal)held=hold632(()=>{if(!finger)return;suppress=Date.now()+650;dispatch("viewPicker");finger=null;},490);
 if(finger.action==="sessionQuick63"&&!modal)held=hold632(()=>{if(!finger)return;suppress=Date.now()+650;dispatch("context");finger=null;},490);
 if(attendance&&finger.action?.startsWith("absence:")&&!modal)held=hold632(()=>{
  if(!finger)return;suppress=Date.now()+700;finger=null;dispatch("organize692");
 },480);
 if(finger.p&&!navigate63)held=hold632(()=>{if(!finger)return;suppress=Date.now()+650;dispatch("profile:"+finger.p);finger=null;},490);
});
app.addEventListener("pointermove",e=>{if(backdropArmed&&Math.hypot(e.clientX-backdropArmed.x,e.clientY-backdropArmed.y)>10)backdropArmed=false;if(finger&&Math.hypot(e.clientX-finger.x,e.clientY-finger.y)>11){clearTimeout(held);if((finger.board||finger.strip731)&&Math.hypot(e.clientX-finger.x,e.clientY-finger.y)>16){
  finger.moved641=true;
  if(finger.strip731&&e.pointerType==="mouse"&&!finger.strip731.hasPointerCapture(e.pointerId)){
   try{finger.strip731.setPointerCapture(e.pointerId)}catch{}
  }
 }}});
function clearDrag69(){
 const drag=dragPlan69;if(!drag)return;
 clearTimeout(drag.timer);drag.target.classList.remove("drag-source69");
 app.querySelector(".drag-dest69")?.classList.remove("drag-dest69");
 dragPlan69=null;
}
app.addEventListener("pointermove",e=>{
 const drag=dragPlan69;if(!drag)return;
 if(!drag.active){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>10)clearDrag69();return;}
 app.querySelector(".drag-dest69")?.classList.remove("drag-dest69");
 const btn=document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-desk69]");
 if(btn&&Number(btn.dataset.desk69)!==drag.from)btn.classList.add("drag-dest69");
});
let fingerY57=null;
app.addEventListener("touchstart",e=>{fingerY57=e.touches.length===1?e.touches[0].clientY:null;},{passive:true});
app.addEventListener("touchmove",e=>{
 if(!modal||fingerY57===null||e.touches.length!==1)return;
 const y=e.touches[0].clientY,dy=y-fingerY57;fingerY57=y;
 const panel=e.target.closest?.(".grid731,.families731,.tabs731,.recall-body62,.sheet-body629,.sheet");
 if(dy&&(!panel||(dy>0&&panel.scrollTop<=0)||(dy<0&&panel.scrollTop+panel.clientHeight>=panel.scrollHeight-1))&&e.cancelable)e.preventDefault();
},{passive:false});
app.addEventListener("pointercancel",cancelPress632);
window.addEventListener("blur",cancelPress632);
document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelPress632();});
app.addEventListener("pointerup",e=>{
 if(pending643){const ok=e.isPrimary!==false&&samePress632()&&Math.hypot(e.clientX-press632.x,e.clientY-press632.y)<22;cancelPress632();if(ok){suppress=Date.now()+600;dispatch("config38")}return}
 if(e.isPrimary===false||!samePress632()){cancelPress632();return;}
 release632=press632?.a;press632=null;
 const drag=dragPlan69;
 if(drag){
  clearDrag69();
  if(drag.active){suppress=Date.now()+650;const btn=document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-desk69]");if(btn){chosen=-1;try{movePlan693(drag.from,Number(btn.dataset.desk69));}catch(err){msg("",err.message);}draw();}return;}
 }
 clearTimeout(held);const f=finger;finger=null;
 if(f?.strip731){
  const strip=f.strip731,dx=e.clientX-f.x,dy=e.clientY-f.y;
  if(!f.moved641&&Math.hypot(dx,dy)<=16)return;
  consumed632=true;suppress=Date.now()+500;
  if(!strip.isConnected||e.pointerId!==f.pointer731||Math.abs(dx)<=46||Math.abs(dx)<=1.6*Math.abs(dy))return;
  const late=strip.matches(".recall-kinds62");
  if(late?modal?.type!=="retrospective":!gesturePlan63()||navigate63||s.locked||!canCapture())return;
  cycle731(strip,dx);return;
 }
 if(!f?.board||!gesturePlan63())return;
 const dx=e.clientX-f.x,dy=e.clientY-f.y;
 if(Math.hypot(dx,dy)>16||f.moved641){
  consumed632=true;suppress=Date.now()+500;
 }
 if(f.rad){
  if(Math.hypot(dx,dy)>16&&ready642()&&current(s).id===f.rad){
   const k=dir642(dx,dy);
   if(k)try{mark642(+f.p,k)}catch(err){msg("",err.message);draw()}
  }
  return;
 }
 if(Math.abs(dx)<=46||Math.abs(dx)<=Math.abs(dy)*1.6)return;
 if(navigate63){
  if(app.hasAttribute("data-full640"))return;
  const order=["classe","couloir","cour","autre"],p=order.indexOf(navState64().place),next=order[p+(dx<0?1:-1)];
  if(p>=0&&next)dispatch(next==="autre"?"swipeOuting66":"place:"+next);
  return;
 }
 if(s.locked||!canCapture())return;
 cycle731(app.querySelector(".observer-tools611 .scenes"),dx);
});
// Le balayage utilise le même ordre que les boutons actuellement visibles.
function cycle731(strip,dx){
 if(!strip)return;
 const choices=[...strip.querySelectorAll("button[data-a]:not(:disabled)")].filter(el=>el.getClientRects().length);
 const at=choices.findIndex(el=>el.getAttribute("aria-pressed")==="true");
 if(at<0||choices.length<2)return;
 const next=choices[(at+choices.length+(dx<0?1:-1))%choices.length];
 dispatch(next.dataset.a);
}
// Un relâchement sur un <summary> ou un champ peut exécuter son
// action native avant même le traitement du clic par le carnet.
app.addEventListener("touchend",e=>{
 if(consumed632&&!e.touches.length&&e.cancelable)e.preventDefault();
},{passive:false});
function guardPress632(e){
 if(e.detail===0)return;
 const switched=release632&&e.target.closest?.("[data-a]")?.dataset.a!==release632;
 if(!consumed632&&!switched)return;
 e.preventDefault();e.stopImmediatePropagation();
}
app.addEventListener("mousedown",guardPress632,true);
app.addEventListener("click",guardPress632,true);
app.addEventListener("selectstart",e=>{if(e.target.closest?.(".quick-scope,.sheet-head,[data-p],.recall-step"))e.preventDefault();});
app.addEventListener("contextmenu",e=>{if(e.target.closest("[data-p],[data-desk69],[data-a^='absence:'],.scenes,.trace-tool,.quick-scope,.activity-pick"))e.preventDefault();});
app.addEventListener("click",e=>{if(e.target.hasAttribute?.("data-dismiss-backdrop")){outsideSheet750(e);return;}const v=e.target.closest("[data-a]");if(!v||(e.detail>0&&Date.now()<suppress)||repeatTab770(v))return;dispatch(v.dataset.a);});
app.addEventListener("click",e=>{
 const t=e.target.closest?.("button[data-switch47]");
 if(!t||modal||!t.closest(".mix47"))return;
 const view=t.closest(".mix47");
 for(const v of view.querySelectorAll("button[data-switch47]"))v.setAttribute("aria-pressed",v===t?"true":"false");
 for(const chart of view.querySelectorAll("[data-mix47]"))chart.hidden=chart.dataset.mix47!==t.dataset.switch47;
});
app.addEventListener("keydown",e=>{
 if(e.key==="Tab"&&modal){
  const sheet=app.querySelector?.(".sheet");
  const controls=[...(sheet?.querySelectorAll?.('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex="0"]')||[])].filter(el=>el.getClientRects().length);
  const i=controls.indexOf(document.activeElement);
  if(controls.length&&(i<0||(!e.shiftKey&&i===controls.length-1)||(e.shiftKey&&i===0))){e.preventDefault();controls[e.shiftKey?controls.length-1:0].focus();}
  return;
 }
 if(e.key==="Escape"&&app.querySelector(".edit641")){e.preventDefault();app.querySelector(".edit641 .back641").click();return;}if(e.key==="Escape"&&app.querySelector(".wide636")){e.preventDefault();app.querySelector(".wide636 button").click();return;}if(e.key==="Enter"&&e.target.id==="global-search"){e.preventDefault();releaseGlobalSearch627();return;}if(e.key==="Escape"&&modal){dispatch("close");}else if(e.key==="F2"&&e.target.dataset.p){dispatch("profile:"+e.target.dataset.p);}});
app.addEventListener("input",e=>{
 if(e.target.id!=="replay-slider"||!replay)return;
 pauseReplay();replay.t=replay.data.start+(replay.data.end-replay.data.start)*Number(e.target.value)/10000;updateReplay();
});
app.addEventListener("input",e=>{
 if(e.target.id!=="global-search")return;
 if(modal?.type!=="globalSearch")return;
 globalQuery=e.target.value;modal.max=10;refreshFinder47(false);
});
function clearTimeUX(m){
 if(error!=="Choisis un créneau terminé, avec une fin après le début.")return;
 try{
  const d=m.day62||day(),f=recallTime65(d,m.from),t=recallTime65(d,m.to);
  if(f<t&&t<=Date.now()){
   for(const node of app.querySelectorAll('.notice.err[role="alert"]'))if(node.textContent===error)node.remove();
   error="";
  }
 }catch{}
}
function keepModalFields(e){
 const input=e.target,m=modal;if(!m)return;
 if(m.type==="roll714")readRoll714(m);
 if(input.matches?.("input[data-recall],input[id^=quick-count-]"))input.removeAttribute("aria-invalid");
 if(m.type==="profile"&&edit&&["code","lev","grp"].includes(input.id)){
  const c=byId(m.id);
  if(!c)return;
  const draft={name:app.querySelector("#code").value,level:app.querySelector("#lev").value,group:app.querySelector("#grp").value};
  m.edit630=["name","level","group"].some(k=>draft[k]!==c[k])?draft:null;
 }
 if(m.type==="model637"&&input.id==="nameModel637")m.name=input.value;
 if(m.type==="model637"&&input.id==="pupil637")m.next=Number(input.value);
 if(m.type==="class637"){
  if(input.id==="name637")m.name=input.value;
  if(input.id==="levels637")m.levels=input.checked;
  if(input.id==="plan637")m.which=input.value;
 }
 if(m.type==="saveGroup"&&input.id==="group-title")m.name632=input.value;
 else if(m.type==="saveGroup"&&input.id==="group-subject")m.subject632=input.value;
 else if((m.type==="newBook"||m.type==="renameBook")&&input.id==="book-title")m.name632=input.value;
 else if(m.type==="newBook"&&input.id==="book-size")m.size632=input.value;
 else if(m.type==="planName624"&&input.id==="plan-name624")m.raw=input.value;
 else if(m.type==="exceptionEdit68"&&input.id?.startsWith("exception-"))editDraft68(m);
 else if(["quickRecall","retrospective"].includes(m.type)&&input.id==="recall-find-date65"){
  if(m.find65===input.value)return;
  m.find65=input.value;
  const results=document.querySelector("#recall-find-results65");if(results)results.innerHTML=recallFinder65(m.find65);
 }else if(m.type==="opening65"){
  readOpening65(m);
  if(input.id==="opening-auto65"){const panel=app.querySelector(".opening-body65");if(panel)panel.hidden=!m.auto;}
 }else if(m.type==="importTable63"&&input.id==="import-table63")m.raw=input.value;
 else if(m.type==="outing63"&&input.id==="outing-name63")m.raw=input.value;
 else if(m.type==="profile"&&input.id==="note")m.noteDraft=input.value;
 else if(m.type==="quickRecall"&&input.id?.startsWith("quick-")){readQuickDraft(m);clearTimeUX(m);sync635();}
 else if(m.type==="retrospective"&&input.id==="recall-find63"){
  m.recallQuery63=input.value.trim().toUpperCase();
  let shown=0;for(const label of app.querySelectorAll("[data-recall-code63]")){label.hidden=!label.dataset.recallCode63.includes(m.recallQuery63);if(!label.hidden)shown++;}
  const empty=document.querySelector("#recall-no-code63");if(empty)empty.hidden=shown>0;
 }else if(m.type==="retrospective"&&(input.id?.startsWith("recall-")||input.dataset?.recall))readGroupRecall(m);
}
app.addEventListener("toggle",e=>{
 if(e.target.classList?.contains("recall-manual62")&&modal&&app.contains(e.target))modal.custom62=e.target.open;
},true);
app.addEventListener("input",e=>{
 if(e.target.id==="activity-name"){
 const ok=app.querySelector('[data-a="activitySave"]');if(ok)ok.textContent="Utiliser cet intitulé";
 for(const el of app.querySelectorAll('[data-a^="activitySuggestion:"]'))el.setAttribute("aria-pressed","false");
 }
 if(e.target.closest(".when636")&&modal){
  const el=document.getElementById("duration636");
  if(el&&/-(from|to)$/.test(e.target.id)){el.textContent="Chaque appui prolonge la fin.";el.removeAttribute("role");}
  if(e.target.id.endsWith("-activity"))app.querySelectorAll(".titles636 button").forEach((btn,i)=>btn.setAttribute("aria-pressed",String(modal.titles636[i]?.name===e.target.value)));
 }
});
app.addEventListener("input",keepModalFields);
app.addEventListener("change",keepModalFields);
app.addEventListener("input",codeInput);
app.addEventListener("input",liveSearch);
app.addEventListener("keydown",e=>{
 if(e.key!=="Enter"||!e.target.dataset.code)return;
 e.preventDefault();
 const inputs=[...app.querySelectorAll("[data-code]")],index=inputs.indexOf(e.target);
 if(index+1<inputs.length)inputs[index+1].focus();else e.target.blur();
});
app.addEventListener("change",e=>{
 const d=e.target.dataset;
 if(modal?.type==="model637"&&e.target.id==="order637"){fill637(modal,e.target.value);draw();return;}
 if(e.target.dataset.lab48&&modal?.type==="labRead48"){filterLab48(e.target);return}
 if(e.target.id==="exception-day68"){dispatch("exceptionDay68:"+e.target.value);return;}
 if(e.target.id==="recall-calendar65"){dispatch("recallDate65:"+e.target.value);return;}
 if(d.meta){codeInput(e);return;}
 if(d.selectId){const id=Number(d.selectId);if(e.target.checked)selected.add(id);else selected.delete(id);draw();return;}
 if(d.change==="replaySpeed"){replaySpeed=[5,60,300,900].includes(+e.target.value)?+e.target.value:300;}
 else if(d.change==="day"){
  const chosenDay634=e.target.value;
  if(modal?.type!=="reportPeriod"||chosenDay634&&!isDay(chosenDay634))return;
  modal=null;pauseReplay(true);resetSpan630();filterGroup=activityFilter=filter="";
  if(!chosenDay634){command("reportCurrent");return;}
  archiveSession=scope==="seance";
  // null means the user picked a date and has not yet picked a particular session.
  reportSession=archiveSession?null:"";
  request("day",{d:chosenDay634});
 }
 else if(d.change==="replayDay610"){if(isDay(e.target.value)){replayDay610=e.target.value;pauseReplay(true);draw();}}
 else if(d.change==="reportSession"&&modal?.type==="reportPeriod"){chooseSession634(e.target.value);}
 else if(d.change==="filter"){pauseReplay(true);filter=e.target.value;journalLimit=20;draw();}
 else if(d.change==="filterGroup"){pauseReplay(true);filterGroup=e.target.value;journalLimit=20;draw();}
 else if(d.change==="activityFilter"){pauseReplay(true);activityFilter=e.target.value;journalLimit=20;draw();}
 else if(d.change==="profilePupil"){profilePupil=Number(e.target.value)||null;e.target.blur();draw();}
 else if(d.change==="profileScene"){if(K.includes(e.target.value)||e.target.value==="all")profileScene=e.target.value;e.target.blur();draw();}
 else if(d.change==="contextDiscipline"){
  if(validSubject54(e.target.value)&&s.discipline!==e.target.value)mutate(n=>pickSubject55(n,e.target.value),false);
  draw();
 }
 else if(d.change==="viewSubject"){fullPlanInFocus=allPlanOverride=false;modal=null;request("display",{display:{...prefs(),order:"groupes",subject:e.target.value}});}
 else if(d.change==="importFile63"&&modal?.type==="importTable63"){
  const file=e.target.files?.[0],opening=modal;if(!file)return;
  if(file.size>192000){msg("","Ce fichier est trop volumineux.");draw();return;}
  file.text().then(raw=>{if(modal!==opening)return;if(raw.length>64000){msg("","Ce fichier est trop volumineux.");draw();return;}
   opening.raw=raw;msg();draw();
  }).catch(()=>{if(modal===opening){msg("","Impossible de lire ce fichier. Tu peux coller le tableau.");draw();}});
 }
 else if(d.change==="importFile"&&modal?.type==="rosterImport"){
  const file=e.target.files?.[0],opening=modal;if(!file)return;
  if(file.size>48000){opening.errors=["Ce fichier est trop volumineux."];draw();return;}
  const input=document.querySelector("#import-roster-text");
  file.text().then(raw=>{if(modal!==opening||!input?.isConnected)return;if(raw.length>16000){opening.errors=["Ce fichier est trop volumineux."];draw();return;}
   input.value=raw;}).catch(()=>{if(modal===opening){opening.errors=["Impossible de lire ce fichier. Tu peux coller le texte."];draw();}});
 }
 else if(d.speechDay&&modal?.type==="speech58")modal.selection=[...app.querySelectorAll("[data-speech-day]:checked")].map(e=>e.dataset.speechDay);
 else if(d.change==="rosterFilter"){rosterFilter=e.target.value;draw();}
});
// Les boutons et les volets fonctionnent aussi au clavier. Les gestes sont facultatifs.
let touchTrail715=null,heldSummary715=null;
function cancelTrail715(){clearTimeout(touchTrail715?.timer);touchTrail715=null}
app.addEventListener("pointerdown",e=>{
 cancelTrail715();heldSummary715=null;
 if(e.pointerType!=="touch"||!e.isPrimary||modal||!e.target.closest(".explore612")||e.target.closest("button,a,select,input,textarea"))return;
 const q=touchTrail715={id:e.pointerId,x:e.clientX,y:e.clientY},summary=e.target.closest(".explore-pupil612>summary");
 if(summary)q.timer=setTimeout(()=>{
  if(!summary.isConnected||q!==touchTrail715)return;
  q.held=true;heldSummary715=summary;const d=summary.parentElement;
  d.open=true;for(const node of d.querySelectorAll(".body715>.explore-evidence-list612 .slots715"))node.open=true;
 },490);
});
app.addEventListener("pointermove",e=>{
 const q=touchTrail715;if(!q||e.pointerId!==q.id)return;
 if(Math.hypot(e.clientX-q.x,e.clientY-q.y)>11)clearTimeout(q.timer);
});
app.addEventListener("pointercancel",cancelTrail715);
app.addEventListener("click",e=>{
 if(e.detail&&heldSummary715?.contains(e.target)){e.preventDefault();e.stopPropagation();heldSummary715=null}
},true);
app.addEventListener("pointerup",e=>{
 const q=touchTrail715;cancelTrail715();
 if(!q||e.pointerId!==q.id||q.held||modal||reportView!=="explore612")return;
 const dx=e.clientX-q.x,dy=e.clientY-q.y;
 if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.7)return;
 const next=K[K.indexOf(exploreKind612)+(dx<0?1:-1)];
 if(next){e.preventDefault();dispatch("exploreKind612:"+next)}
});

let swipeBilan610=null, orderDrag610=null, radarTap610=null;
app.addEventListener("pointerdown",e=>{
 const target=e.target.closest(".radar-axis-button");
 if(e.pointerType==="touch"&&e.isPrimary&&target&&!modal)radarTap610={id:e.pointerId,x:e.clientX,y:e.clientY,action:target.dataset.a};
});
app.addEventListener("pointermove",e=>{
 const r=radarTap610;if(r&&e.pointerId===r.id&&Math.hypot(e.clientX-r.x,e.clientY-r.y)>12)radarTap610=null;
});
app.addEventListener("pointercancel",()=>{radarTap610=null;});
app.addEventListener("pointerup",e=>{
 const r=radarTap610;radarTap610=null;
 if(!r||r.id!==e.pointerId||tab!=="bilan"||reportView!=="profil"||modal||Math.hypot(e.clientX-r.x,e.clientY-r.y)>12)return;
 if(e.target.closest(".radar-axis-button")?.dataset.a!==r.action)return;
 suppress=Date.now()+450;dispatch(r.action);
});
app.addEventListener("pointerdown",e=>{
 if(tab!=="bilan"||!e.isPrimary)return;
 const view=e.target.closest("[data-report-view610]");
 if(view&&modal?.type==="reportViews"&&!demoReport631){
  orderDrag610={id:e.pointerId,x:e.clientX,y:e.clientY,t:setTimeout(()=>{if(!orderDrag610)return;if(!samePress632()){cancelPress632();return;}consumed632=true;suppress=Date.now()+650;dispatch("bilanReorder610");orderDrag610=null;},470)};
  return;
 }
 const list=e.target.closest("[data-bilan-index]");
 if(list&&modal?.type==="bilanOrder610"&&e.target.closest("[data-grip610]")){
  const drag=orderDrag610={id:e.pointerId,index:Number(list.dataset.bilanIndex),x:e.clientX,y:e.clientY};
  drag.t=setTimeout(()=>{if(orderDrag610===drag){drag.held=true;list.classList.add("held610");}},370);
  return;
 }
 if(modal||e.pointerType!=="touch"||!e.target.closest(".report-body")||e.target.closest("button,a,summary,input,select,textarea,[data-no-swipe]"))return;
 swipeBilan610={id:e.pointerId,x:e.clientX,y:e.clientY};
});
function clearOrder610(){
 if(!orderDrag610)return;
 clearTimeout(orderDrag610.t);app.querySelector(".held610")?.classList?.remove("held610");orderDrag610=null;
}
app.addEventListener("pointermove",e=>{
 const q=orderDrag610;
 if(q&&q.id===e.pointerId&&!q.held&&Math.hypot(e.clientX-q.x,e.clientY-q.y)>12)clearOrder610();
});
app.addEventListener("pointercancel",()=>{swipeBilan610=null;clearOrder610();});
app.addEventListener("pointerup",e=>{
 const d=orderDrag610;
 if(d&&d.id===e.pointerId){
  clearOrder610();
  if(d.held&&modal?.type==="bilanOrder610"){
   suppress=Date.now()+600;
   const dest=document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-bilan-index]"),i=Number(dest?.dataset.bilanIndex);
   if(count(i,0,modal.order.length-1)&&i!==d.index){const [x]=modal.order.splice(d.index,1);modal.order.splice(i,0,x);draw();}
  }
  return;
 }
 const q=swipeBilan610;swipeBilan610=null;
 if(!q||q.id!==e.pointerId||tab!=="bilan"||modal)return;
 const dx=e.clientX-q.x,dy=e.clientY-q.y;
 if(Math.abs(dx)<54||Math.abs(dx)<Math.abs(dy)*1.6)return;
 suppress=Date.now()+350;stepBilan610(dx<0?1:-1);
});
document.addEventListener("visibilitychange",()=>{
 if(document.hidden&&replayTimer!==null){pauseReplay();updateReplay();}
 if(!demoReport631&&document.hidden&&current(s)&&(!pending||pending.type==="day")&&!blocked){try{mutate(n=>closeInterruptedWindow60(n),true,true);}catch(e){}}
});
window.L4={
 loaded633(){return !!views633;},
 bridgeDelay(){
  const status=document.querySelector("#start630 #startup");
  if(status)status.textContent="En attente du carnet local. La saisie reste désactivée.";
  if(s.rev>acked){if(!writeError)writeError="Écriture locale interrompue";writeStatus630();const a=document.querySelector("#save");if(a)a.textContent="Sauvegarde non confirmée · laisse l’application ouverte.";
    for(const n of app.querySelectorAll("[data-roster-write]"))n.textContent=rosterWriteStatus();}
 },
 poll(){
  if(demoReport631)return JSON.stringify({state:null,job:null});
  if(schoolGuard()&&!blocked&&!suspended634()&&schoolWindowExpired(s)){
   const n=copy(s);if(expiredClose60(n)){n.rev++;stamp79(n,s);if(valid(n)){s=n;watchWrite632();draw();}}
  }
  if(!document.hidden)lastVisiblePoll60=Date.now();
  if(tab==="bilan"&&!document.hidden&&current(s)){
   const t=app.querySelector("[data-elapsed711]");
   if(t){const label=elapsed711(current(s));if(t.textContent!==label)t.textContent=label}
  }
  if(tab==="observer"&&!modal){const livePlan=JSON.stringify(agendaNow63());if(shownDay711!==day()||shownCanCapture!==canCapture()||shownAgenda63!==livePlan)draw();}
  if(document.hidden&&s.rev<=acked&&!pending&&!current(s))return JSON.stringify({state:null,job:null,run634:s.run,hidden632:true});
  if(s.rev>acked)sent711=s;
  const packet630=JSON.stringify({run634:s.run,state:s.rev>acked?s:null,job:pending,views633:needsViews633()?ticket633:0});
  return packet630;
 },
 // Le premier poll envoie une chaîne. Seul le retour du script après
 // réception et décodage de cette chaîne peut rendre le carnet actif.
 activate631(){
  const cover630=document.getElementById("start630");
  if(cover630){
   if(!window.__l4Ready||!app.firstElementChild||!window.ixOpening631.ready())return "WAIT";
   // Une seule mise en page, terminée avant le premier appui possible.
   if(fitFrame611){window.cancelAnimationFrame?.(fitFrame611);fitObserver611();}
   app.removeAttribute("inert");app.removeAttribute("aria-hidden");try{window.finish644?.()}catch(_){}if(cover630.id==="start630")cover630.remove();
   if(trial&&BOOT.startupWarning?.startsWith("Essai fictif repris.")){
    const msg=document.createElement("div");msg.className="n-toast634 brief640";msg.setAttribute("role","status");msg.textContent="Essai repris · séparé de la classe";document.body.append(msg);setTimeout(()=>msg.remove(),2600)
   }
   if(modal)app.querySelector(".sheet h2")?.focus({preventScroll:true});
   animateBrand625();
  }
  return "ACTIF";
 },
 snapshot(){return !demoReport631&&s.rev>acked?JSON.stringify(s):null;},
 job(){return !demoReport631&&pending?JSON.stringify(pending):null;},
 ack(r,ok,e,alerts,run632){
  // Une réponse retardée peut arriver après un changement de carnet ou une restauration.
  if((run632!==undefined&&run632!==s.run)||!Number.isSafeInteger(r)||r>s.rev||r<acked||(!ok&&r===acked))return;
  if(Array.isArray(alerts)){const had=pendingWrites626();writeAlerts626=alerts;if(!had&&pendingWrites626()&&!modal){modal={type:"writes626"};draw();}}
  if(ok){
   const progress=r>acked, priorError=writeError;
   acked=Math.max(acked,r);
   if(r===s.rev)saved711=s;
   else if(sent711?.run===s.run&&sent711.rev===r)saved711=sent711;
   if(acked>=s.rev||progress&&writeError==="Écriture locale interrompue")writeError="";
   if(!writeError&&priorError&&/Saisie suspendue|Sauvegarde non confirmée/.test(error))error="";
   if(progress||acked>=s.rev)watchWrite632(true);
  }else if(r>acked)writeError=String(e||"Sauvegarde non confirmée");
  if(ok&&traceRev711&&acked>=traceRev711)releaseTrace711();
  writeStatus630();
  if(note634)noteReceipt634();showUndo48();announceUndo48();
  const a=document.querySelector("#save");if(a)a.textContent=writeError?caution634():s.rev<=acked?"Enregistré sur cet appareil":"Enregistrement…";
  for(const n of app.querySelectorAll("[data-roster-write]"))n.textContent=rosterWriteStatus();
 },
 result(d){
  if(!pending||pending.id!==d.id)return;
  if(pending.labRead48){finishLab48(d);return}
  if(pending.scopeRead48){finishRead48(d);return}
  if(pending.type!=="day"){
   clearTimeout(jobTimer632);jobTimer632=null;
   document.getElementById("jobWait632")?.remove();
  }
  if(pending.pack?.paper79?.source==="invite")window.done710?.(d);else if(pending.pack?.paper79)window.done79?.(d);
  if(d.s){clearTimeout(writeTimer632);writeTimer632=null;}
  if(d.error&&(pending.type==="renameBook"||pending.type==="newBook")&&!modal){
   modal={type:pending.type,name632:pending.name,size632:String(pending.count??"")};
  }
  if(pending.type==="recallDay65"){
   pending=null;
   if(modal&&d.recallDay65?.date===modal.day62){modal.history65=d.recallDay65.windows;resolve636(modal);modal.scroll636=true;}
   if(d.error){if(modal)delete modal.target636;msg("","Archives indisponibles pour ce jour. Tu peux indiquer les heures manuellement.");}
   if(!resumeDay632(d))draw();return;
  }
  if(["savePastRecall65","rollRecall68","saveTodayRecall617"].includes(pending.type)&&d.recallSaved65&&modal){
   rememberRecall64(modal);
   recentPastSaved65=d.todaySaved617||d.rolled68?null:d.recallSaved65;
   modal=null;
  }
  if(pending.type==="day"){
   const checkKind=pending.checkKind60,filters716=pending.filters716;
   pauseReplay(true);cancelDay();dayError=d.error||"";
   if(checkKind&&!d.error){const records=[...(d.past||[]),...(s.live?.day===d.selectedDay?[s.live]:[])];
    if(records.some(o=>(o.deferred||[]).some(e=>e.activity===checkKind))&&!records.some(o=>o.windows.some(w=>w.activity===checkKind)))reportView=reportModes64[navigate63?"late":"direct"]="deferred";}
   if(d.latestSelected69)reportSession=d.latestSelected69;
   if(d.rangePast69){
    rangePast69=d.rangePast69;
    if(!d.error){loadedRange632=range69;rangeRevision632=s.rev;}
   }
   if(d.profilePast){profilePast=d.profilePast;profilePastDay=d.selectedDay||selectedDay;}if(d.past)past=d.past;if(d.selectedDay)selectedDay=d.selectedDay;paintDay632();
   if(filters716&&!d.error&&!modal&&tab==="bilan"&&reportPickers?.more)dispatch("reportPeriod:filters715");
   return;
  }
  if(modal?.type==="backupMenu"&&["beforeJSON","private"].includes(pending.type))modal.receipt=d.error||d.msg||"Aucun fichier enregistré.";
  pending=null;if(d.s){if(d.resetBook||d.s.run!==s.run){students724=false;selected724=null;query724="";codeDraft={};metaDraft={};codeErrors={};editingRoster=null;bulkEditing=false;rosterRev=null;writeError="";}s=d.s;acked=s.rev;saved711=s;sent711=next711=pulse711=null;traceRev711=0;}if(d.days)days=d.days;if(d.legacy)legacy=d.legacy;
  if(Array.isArray(d.writeAlerts626))writeAlerts626=d.writeAlerts626;
  if(d.shelved626)modal={type:"writes626"};
  if(typeof d.recoveryWarning625==="string")recoveryWarning625=d.recoveryWarning625;
  if(d.catalog)catalog=d.catalog;
  if(typeof d.resetBackup57==="boolean")resetBackup57=d.resetBackup57;
  if(typeof d.speechBackup58==="boolean")speechBackup58=d.speechBackup58;
  if(d.source637){
   const levels=["CE1","CE2"].filter(k=>d.source637.codes.some(c=>c.level===k));
   const base=levels.join("-")||"Nouvelle classe";
   let name=base,num=2;
   while(catalog.books.some(b=>b.name.toUpperCase()===name.toUpperCase()))name=base+" ("+(num++)+")";
   modal={type:"class637",name,source637:d.source637,levels:true,which:"base"};
  }
  if(d.speechPreview58)modal={type:"speech58",preview:d.speechPreview58};
  if(d.resetBook&&["resetBook57","speechReview58"].includes(modal?.type))modal=null;
  if(typeof d.trial==="boolean"&&d.trial!==trial){
   stop722();trial=d.trial;layout730=readLayout730();syncHand770();
   position722=readPos770();blocks712=readBlocks712()
  }
  if(d.searchIndex)searchIndex=d.searchIndex;
  if(d.resetBook){loadedAim48=null;draft48=null;clearUndo48();starLens47=false;onHome47=true;circuit46=null;
   // Aucun résultat, brouillon ou choix de l'ancien carnet n'est repris après restauration ou bascule.
   modal=null;reportView="synthese";reportPickers=null;preview=null;export69=null;profileScene="parole";
   radarEvidenceCache=null;shownRecall626.clear();recentRecallEdit626="";globalQuery="";globalSearchRoutes.clear();
   chosen=-1;dragPlan69=null;jiggle692=false;journalLimit=20;
   weekScale614="level";exploreKind612="parole";level715="";undoPlan693=[];redoPlan693=[];firstBilan69=true;latestFocus69=false;range69=null;rangePast69=[];profilePane69="table";replayDay610=null;navigate63=false;nav64=null;lateView623=null;recentPastSaved65=null;lastRecall64=null;reportModes64={direct:"synthese",late:"deferred"};lastBilanMode64="direct";skippedPlan63="";pair60=[null,null];swap60=null;if(frozenY57!==null)frozenY57=0;attendance=edit=false;dayError="";pauseReplay(true);lastTouch=null;fullPlanInFocus=allPlanOverride=false;tab="observer";scope="seance";archiveSession=false;reportSession="";profileWeek=false;profilePast=[];profilePastDay="";profilePupil=null;profileReturn=null;activityFilter="";selecting=false;selected.clear();groupEditing=null;search="";rosterFilter="tous";filter="";filterGroup="";codeDraft={};metaDraft={};codeErrors={};}
  if(d.recallChanged626&&modal?.type==="recallEdit626")modal=null;
  if(d.recallPatch626){
   const rec=d.recallPatch626, replace=xs=>xs.map(old=>old.id===rec.id&&old.day===rec.day?rec:old);
   past=replace(past);rangePast69=replace(rangePast69);profilePast=replace(profilePast);
  }
  if(d.past)past=d.past;if(d.selectedDay)selectedDay=d.selectedDay;if(typeof d.blocked==="boolean")blocked=d.blocked;
  if(d.preview){preview=d.preview;modal={type:"preview"};}
  if(d.launchDetails628)modal={type:"launchDetails628",data:d.launchDetails628};
  msg(d.msg,d.error);if(!resumeDay632(d))draw();
 }
};
initialWorkspace65();onHome47=tab==="observer"&&!current(s);if(pendingWrites626())modal={type:"writes626"};draw();
window.__l4Ready=true;
if(window.ixOpening631)window.ixOpening631.stage("Premier échange avec le carnet");
try{if(darkPref&&typeof darkPref.addEventListener==="function")darkPref.addEventListener("change",draw);}catch(_){}

;(function(){
"use strict";
function curve(x,segments){
 if(!segments.length||!x.series.length)return '<p class="muted">Pas de première voix relevée sur cette sélection.</p>';
 const covered=(t)=>segments.reduce((n,w)=>n+Math.max(0,Math.min(t,w.end??Date.now())-w.start),0);
 const max=Math.max(1,segments.reduce((n,w)=>n+Math.max(0,(w.end??Date.now())-w.start),0));
 let d="M25 92",last=92;
 x.series.forEach((t,i)=>{const a=25+265*covered(t)/max,y=92-73*(i+1)/x.series.length;d+='H'+a.toFixed(1)+'V'+y.toFixed(1);last=y;});
 d+='H290';
 return '<svg class="plot" viewBox="0 0 315 112" role="img" aria-label="'+x.voices.size+' élèves entendus cumulés"><path d="M25 14V92H293" fill="none" stroke="var(--line)"/><path d="'+d+'" stroke="var(--accent)" stroke-width="3" fill="none"/><text x="5" y="'+Math.max(15,last)+'" fill="var(--fg)" font-size="12">'+x.voices.size+'</text><text x="25" y="107" fill="var(--muted)" font-size="10">0</text><text x="246" y="107" fill="var(--muted)" font-size="10">'+esc(minute(max))+'</text></svg><p class="muted">Temps cumulé observé en Parole, hors pauses. Une marche = une première voix.</p>';
}
function timeline(windows,events){
 if(!windows.length)return '<p class="muted">Aucune plage observée.</p>';
 const end=x=>x.end??Date.now(),a=windows[0].start,z=Math.max(a+1,end(windows[windows.length-1])),delta=z-a;
 let last=a,str="",list="";const map=new Map();
 for(const e of events)if(!e.cancel&&e.kind==="observation")map.set(e.w,(map.get(e.w)||0)+1);
 windows.forEach((w,i)=>{
  if(w.start>last){
   str+='<span style="flex:'+((w.start-last)/delta)+';background:var(--neutral)" title="Non observé"></span>';
   list+='<li><small>'+timeTxt(last)+'–'+timeTxt(w.start)+'</small><span class="muted">Non observé</span></li>';
  }
  str+='<span class="'+(w.partial?'stripes':'')+'" style="flex:'+Math.max(.001,(end(w)-w.start)/delta)+';'+(w.partial?'':'background:'+color(w.scene))+'" title="'+obsName(w.scene)+'"></span>';
  list+='<li><small>'+timeTxt(w.start)+'–'+(w.end===null?"…":timeTxt(w.end))+'</small><span>'+obsName(w.scene)+' · '+esc(w.place)+(w.phase?' · '+esc(PH[w.phase]):'')+(w.groupName?' · '+esc(w.groupName):'')+(w.partial?' · partiel':'')+'</span><b>'+ (map.get(w.id)||0)+'</b></li>';
  last=end(w);
 });
 const lookup=new Map(windows.map(w=>[w.id,w]));
 events.filter(e=>!e.cancel&&e.kind==="observation"&&lookup.has(e.w)).slice(-500).forEach(e=>{str+='<b aria-hidden="true" style="left:'+Math.max(0,Math.min(99.9,100*(e.at-a)/delta)).toFixed(2)+'%;border-color:var(--paper)"></b>';});
 return '<div class="track" role="img" aria-label="Frise des plages observées et des interruptions">'+str+'</div><div class="row spread muted"><span>'+timeTxt(a)+'</span><span>'+timeTxt(z)+'</span></div><ul class="list">'+list+'</ul>';
}
function groups(p){
 const one=(o,keys)=>keys.filter(k=>o[k]).map(k=>'<li><span>'+({F:"Filles",G:"Garçons","?":"Non renseigné"}[k]||k)+'</span><b>'+o[k].h.size+' / '+o[k].p.size+'</b></li>').join("");
 const l=one(p.eligible.level,["CE1","CE2","?"]),g=one(p.eligible.group,["F","G","?"]);
 return '<div class="panel"><div class="marker">Voix entendues / présents concernés</div><p class="muted">Élèves distincts sur les plages Parole de la sélection. Un profil modifié en cours de séance ne change pas les plages précédentes.</p>'+
 (l?'<h3 class="bf">Niveau</h3><ul class="list">'+l+'</ul>':'')+(g?'<h3 class="bf">Groupe</h3><ul class="list">'+g+'</ul>':'')+'</div>';
}
function advancedCharts({windows,entries,now=Date.now(),chartMode="curves"}){
 const spans=windows.map(w=>({...w,stop:Math.max(w.start,w.end??now)})).sort((a,b)=>a.start-b.start);
 if(!spans.length)return '<p>Aucune plage dans cette sélection.</p>';
 const retained=entries.filter(({e})=>e.kind==="observation"&&!e.cancel);
 const subsets=Object.fromEntries(K.map(k=>[k,retained.filter(({w})=>w.scene===k).map(({e})=>e.at).sort((a,b)=>a-b)]));
 const lo=Math.min(...spans.map(w=>w.start)),hi=Math.max(lo+1,...spans.map(w=>w.stop),...retained.map(({e})=>e.at));
 const plot=t=>40+277*(t-lo)/(hi-lo), count=Math.max(1,...K.map(k=>subsets[k].length));
 const y=n=>126-90*n/count, f=n=>n.toFixed(2), ink='var(--muted)', line='var(--line)';
 const tx=(a,b,t,where="start")=>'<text x="'+a+'" y="'+b+'" fill="'+ink+'" font-size="12" text-anchor="'+where+'">'+esc(t)+'</text>';
 const timeLabels=y=>tx(40,y,timeTxt(lo))+tx(317,y,timeTxt(hi),"end");
 const svg=(label,h,g)=>'<svg class="plot" viewBox="0 0 340 '+h+'" role="img" aria-label="'+esc(label)+'">'+g+'</svg>';
 const summary=K.map(k=>obsName(k)+' : '+(spans.some(w=>w.scene===k)?subsets[k].length:'non observé')).join(' · ');
 const selectors='<div class="chart-picks">'+[["curves","Courbes"],["dots","Points"],["dial","Cadran"]].map(([k,v])=>b(v,"chart:"+k,'aria-pressed="'+(chartMode===k)+'"')).join("")+'</div>';
 const legend='<div class="chart-legend">'+K.map((k,i)=>'<span style="color:'+color(k)+'">'+['●','◆','■'][i]+' '+esc(obsName(k))+'</span>').join('')+'</div>';
 let content="";
 if(chartMode==="curves"){
  const curve=K.map(k=>{
   const p=subsets[k];let i=0,covered=-Infinity;
   return spans.filter(w=>w.scene===k).map(w=>{
    const a=Math.max(covered,w.start);covered=Math.max(covered,w.stop);if(a>w.stop)return "";
    while(i<p.length&&p[i]<a)i++;
    let d='M'+f(plot(a))+' '+f(y(i));
    while(i<p.length&&p[i]<=w.stop){d+='H'+f(plot(p[i]))+'V'+f(y(++i));}
    return '<path d="'+d+'H'+f(plot(w.stop))+'" stroke="'+color(k)+'" fill="none" stroke-width="2.4" '+(w.partial?'stroke-dasharray="4 3"':'')+'/>';
   }).join("");
  }).join("");
  const numbers=tx(36,39,count,"end")+tx(36,129,"0","end");
  const guides='<path d="M40 36H317M40 81H317M40 126H317M40 36V126" stroke="'+line+'" fill="none"/>';
  content='<h2 class="bf">Relevés cumulés</h2>'+legend+svg("Courbes cumulées sur l’heure réelle. "+summary,154,numbers+guides+curve+timeLabels(150))+
   '<p class="muted">Une marche = un relevé saisi. Une coupure = pas de plage pour ce type. Pointillés = plage partielle.</p>';
 }else if(chartMode==="dots"){
  const pts=K.map((k,i)=>{
   const yy=24+i*30;
   const tracks=spans.filter(w=>w.scene===k).map(w=>'<path d="M'+f(plot(w.start))+' '+yy+'H'+f(plot(w.stop))+'" stroke="'+color(k)+'" stroke-width="5" opacity=".48" '+(w.partial?'stroke-dasharray="3 3"':'')+'/>').join("");
   const bins=new Map();for(const t of subsets[k]){const n=Math.min(69,Math.max(0,Math.floor((plot(t)-40)/4)));bins.set(n,(bins.get(n)||0)+1);}
   const marks=[...bins].map(([n,m])=>{
    const r=Math.min(6,2.4+Math.log2(m)),a=40+n*4,c=color(k),title='<title>'+m+' relevé'+(m===1?'':'s')+'</title>';
    if(i===0)return '<circle cx="'+a+'" cy="'+yy+'" r="'+r+'" fill="'+c+'">'+title+'</circle>';
    if(i===1)return '<path d="M'+a+' '+(yy-r)+'l'+r+' '+r+'l'+(-r)+' '+r+'l'+(-r)+' '+(-r)+'z" fill="'+c+'">'+title+'</path>';
    return '<rect x="'+(a-r)+'" y="'+(yy-r)+'" width="'+r*2+'" height="'+r*2+'" fill="'+c+'">'+title+'</rect>';
   }).join("");
   return tracks+marks;
  }).join("");
  content='<h2 class="bf">Les relevés dans le temps</h2>'+legend+svg("Nuage : Parole, Aide et Rappel de haut en bas. "+summary,116,pts+timeLabels(113))+
   '<p class="muted">Des relevés très proches partagent un point plus gros. Les traits montrent les plages, pas des relevés supplémentaires.</p>';
 }else{
  const xy=(h,r)=>{const a=h*Math.PI/12;return [170+Math.sin(a)*r,91-Math.cos(a)*r].map(f);};
  const hour=t=>{const d=new Date(t);return d.getHours()+d.getMinutes()/60+d.getSeconds()/3600+d.getMilliseconds()/3600000;};
  const arcs=K.map((k,i)=>{
   const r=51-i*10,rounds='<circle cx="170" cy="91" r="'+r+'" fill="none" stroke="'+line+'" stroke-width="4"/>';
   return rounds+spans.filter(w=>w.scene===k&&w.stop>w.start).map(w=>{
    const a=hour(w.start),z=Math.min(23.999,a+(w.stop-w.start)/3600000);
    return '<path d="M'+xy(a,r).join(" ")+'A'+r+' '+r+' 0 '+(z-a>12?1:0)+' 1 '+xy(z,r).join(" ")+'" stroke="'+color(k)+'" stroke-width="5" fill="none" '+(w.partial?'stroke-dasharray="3 3"':'')+'/>';
   }).join("");
  }).join("");
  content='<h2 class="bf">Horloge des plages observées</h2>'+legend+svg("Cadran des plages observées. Anneaux extérieur à intérieur : Parole, Aide, Rappel.",172,
   arcs+tx(170,28,"0 h","middle")+tx(232,95,"6 h")+tx(170,164,"12 h","middle")+tx(108,95,"18 h","end"))+
   '<p class="muted">Parole à l’extérieur, Aide au milieu, Rappel à l’intérieur. Ici on voit quand tu observes, pas un score ni le nombre de relevés. Pointillés = partiel.</p>';
 }
 const words=content.lastIndexOf('<p class="muted">');
 return '<section class="vTime47">'+selectors+(words<0?content:content.slice(0,words))+'<details class="vMore47"><summary>Lire le graphique</summary>'+(words<0?"":content.slice(words))+'<p class="muted">'+esc(summary)+'.</p></details></section>';
}
function replayView(windows,entries,now){
 const key=[scope,selectedDay,replayDay610,windows[0]?.id,archiveSession,reportSession,filter,filterGroup,activityFilter].join("|");
 if(!replay||replay.key!==key){pauseReplay(true);const data=replayData(windows,entries,now);replay={key,data,t:data.start,lastEvent:-1};}
 const data=replay.data,F=replayFrame(data,replay.t);
 replay.lastEvent=F.index;
 const pct=t=>Math.max(0,Math.min(100,(t-data.start)/(data.end-data.start)*100));
 const strip='<div class="replay-strip" aria-hidden="true">'+data.bands.map(w=>'<i class="'+(w.partial?'partial':'full')+'" style="left:'+pct(w.start)+'%;width:'+Math.max(0,pct(w.stop)-pct(w.start))+'%"></i>').join("")+'</div>';
 const rates=[[5,"×5"],[60,"×60"],[300,"×300"],[900,"×900"]].map(([v,n])=>'<option value="'+v+'" '+(v===replaySpeed?"selected":"")+'>'+n+'</option>').join("");
 return '<h2 class="bf">Rejouer les relevés</h2><p class="muted">Horloge réelle accélérée. Les pauses restent sur la frise. Aucun relevé n’est ajouté.</p>'+
  '<div class="replay-now"><strong id="replay-time">'+clockText(F.t)+'</strong><span id="replay-status">'+esc(replayStatus(F,data))+'</span></div>'+
  strip+'<input id="replay-slider" type="range" min="0" max="10000" value="'+Math.round(pct(F.t)*100)+'" aria-label="Heure du replay" aria-valuetext="'+clockText(F.t)+'">'+
  '<div class="row spread muted"><span>'+timeTxt(data.start)+'</span><span>'+timeTxt(data.end)+'</span></div>'+
  '<p class="muted">Plein : plage non marquée partielle · hachures : partiel · gris : non observé dans la sélection.</p>'+
  '<div class="replay-controls">'+b("◀ Relevé","replayPrev",'aria-label="Instant précédent"')+b(replayTimer!==null?"Pause":F.t>=data.end?"Rejouer":"Lire","replayToggle",'class="primary" id="replay-toggle"')+b("Relevé ▶","replayNext",'aria-label="Instant suivant"')+
  '<select data-change="replaySpeed" aria-label="Vitesse du replay">'+rates+'</select></div>'+
  '<div class="report-kpis">'+K.map(k=>'<div class="report-kpi"><span>'+obsName(k)+'</span><strong id="replay-count-'+k+'">'+(F.seen.has(k)?F.counts[k]:"—")+'</strong></div>').join("")+'</div>'+
  '<h3 class="bf">Derniers relevés à cette heure</h3><ul class="list" id="replay-events">'+replayEvents(F)+'</ul>'+
  '<p class="muted">Le compteur est cumulatif. — : ce type n’a pas encore été observé. Une plage sans saisie ne dit pas ce qui s’est réellement passé. Les positions des élèves ne sont pas rejouées.</p>';
}
function profileSubjects54(windows,entries,pupil,scene,now){
 const chosen=windows.filter(w=>w.scene===scene), rows=new Map(), eligible=new Map();
 let unlabeled=0;
 for(const w of chosen){
  if(!w.discipline){if(w.present.includes(pupil))unlabeled++;continue;}
  let row=rows.get(w.discipline);
  if(!row){row={name:w.discipline,parts:[],count:0};rows.set(w.discipline,row);}
  if(!w.present.includes(pupil))continue;
  const stop=Math.max(w.start,w.end??now),open=w.end===null,partial=!!w.partial;
  const part={id:w.id,start:w.start,stop,open,partial,interrupted:!!w.interrupted60,usable:!open&&!partial&&stop>w.start,activity:w.activity||"",place:w.place||"",count:0};
  row.parts.push(part);eligible.set(w.id,{row,part});
 }
 for(const {e,w} of entries)if(e.kind==="observation"&&!e.cancel&&e.p===pupil&&eligible.has(w.id)){const x=eligible.get(w.id);x.row.count++;x.part.count++;}
 const duration=list=>{let total=0,end=-Infinity;for(const {start,stop} of list.slice().sort((x,y)=>x.start-y.start)){total+=Math.max(0,stop-Math.max(start,end));end=Math.max(end,stop);}return total;};
 return {rows:[...rows.values()].map(o=>{
  const usable=o.parts.filter(p=>p.usable),out=o.parts.filter(p=>!p.usable),closedCount=usable.reduce((n,x)=>n+x.count,0);
  return {...o,closedMs:duration(usable),closedCount,extraCount:o.count-closedCount,extraMs:duration(out),open:out.some(p=>p.open),partial:out.some(p=>p.partial)};
 }).sort((a,b)=>subjects54.indexOf(a.name)-subjects54.indexOf(b.name)),unlabeled};
}
function subjectRadar54({windows,entries,now=Date.now(),pupil,scene="parole",code="",stats,pane="both"}){
 if(scene==="all")return subjectRadarAll610(stats?.byScene?stats:profileRadarAll610(windows,entries,pupil,now),pane);
 const {rows,unlabeled}=stats||profileSubjects54(windows,entries,pupil,scene,now);
 const axes=rows.filter(o=>o.closedMs>0), total=axes.reduce((n,x)=>n+x.closedCount,0), max=Math.max(1,...axes.map(x=>x.closedCount));
 const open=rows.some(x=>x.open),partial=rows.some(x=>x.partial);
 const plots=axes.length>=3&&axes.length<=8&&total>0;
 let plot="";
 if(plots){
  const pt=(i,r)=>{const a=2*Math.PI*i/axes.length-Math.PI/2;return [132+r*Math.cos(a),116+r*Math.sin(a)].map(x=>x.toFixed(1));};
  const ring=r=>axes.map((_,i)=>pt(i,r).join(",")).join(" ");
  const grid=[20,40,60,80].map(r=>'<polygon points="'+ring(r)+'" fill="none" stroke="var(--line)"/>').join("");
  const spokes=axes.map((row,i)=>{const [x,y]=pt(i,80);return '<path d="M132 116L'+x+' '+y+'" stroke="var(--line)"/>';}).join("");
  const edges=axes.map((o,i)=>pt(i,80*o.closedCount/max).join(",")).join(" ");
  const marks=axes.map((o,i)=>{const [x,y]=pt(i,80*o.closedCount/max);return '<circle cx="'+x+'" cy="'+y+'" r="3" fill="var(--accent)"/>';}).join("");
  const actions=axes.map((o,i)=>{
   const [x,y]=pt(i,99).map(Number);
   return b(esc(radarShort56[o.name]||o.name),"radarEvidence:"+subjects54.indexOf(o.name),
    'id="radar-axis-'+subjects54.indexOf(o.name)+'" class="radar-axis-button" style="left:'+(100*Math.min(233,Math.max(31,x))/264)+'%;top:'+(100*Math.min(209,Math.max(23,y))/232)+'%" aria-label="Voir les plages · '+esc(o.name)+'" aria-haspopup="dialog"');
  }).join("");
  plot='<p class="muted radar-hint">Touche une matière pour voir ses plages.</p>'+
   '<div class="radar-axis-wrap"><svg class="plot pupil-plot" viewBox="0 0 264 232" role="img" aria-label="Radar des relevés par matière ; chiffres et durées dans le tableau">'+grid+spokes+'<polygon points="'+edges+'" fill="'+color(scene)+'" fill-opacity="0.18" stroke="'+color(scene)+'" stroke-width="2.5"/>'+marks+'</svg><div class="radar-axis-actions">'+actions+'</div></div>'+
   '<details class="vMore47"><summary>Lire le radar</summary><p class="muted">Centre · 0 saisi. Bord : '+max+' relevé'+(max===1?"":"s")+'. Échelle propre à ce profil ; ne compare pas la taille de deux radars.</p></details>';
 }else{
  let why=axes.length>8?"Plus de huit matières : le tableau est plus lisible.":axes.length<3?axes.length+' matière'+(axes.length===1?"":"s")+" sur 3 prêtes pour le radar.":"Au moins un relevé saisi est nécessaire pour tracer le radar.";
  if(axes.length<3)why+=" Il faut trois matières avec une plage terminée, non partielle et l’élève présent.";
  plot='<div class="report-caution radar-status">'+why+(open?" Une plage est encore en cours.":"")+(partial?" Les plages partielles restent dans le détail.":"")+'</div>';
 }
 const outside=open||partial||rows.some(o=>o.parts.some(p=>!p.usable));
 const table=rows.length?'<div class="profile-table-scroll626" role="region" aria-label="Relevés et durées par matière" tabindex="0"><table class="report-table radar-report-table profile-table619 single-scene619" style="--profile-ink619:'+color(scene)+';--profile-fill619:'+color(scene,true)+'"><caption class="sr-only">Relevés et durées par matière</caption><thead><tr><th scope="col">Matière</th><th scope="col">Relevés</th><th scope="col" title="Temps en plage avec l’élève présent">Durée</th></tr></thead><tbody>'+rows.map(o=>'<tr><th scope="row">'+
  b(esc(o.name)+' <span aria-hidden="true">›</span>',"radarEvidence:"+subjects54.indexOf(o.name),'id="radar-table-'+subjects54.indexOf(o.name)+'" class="radar-table-link" aria-haspopup="dialog"')+
  (o.partial?'<small>Partielle</small>':'')+(o.open?'<small>En cours</small>':'')+'</th><td><strong class="'+(o.closedMs?(o.closedCount?'count619':'count619 zero619'):'none619')+'">'+(o.closedMs?o.closedCount:"—")+
  '</strong>'+(o.parts.some(p=>!p.usable)?'<small>'+o.extraCount+' à part</small>':"")+'</td><td>'+(o.closedMs?esc(minute(o.closedMs)):"—")+
  (o.extraMs?'<small>'+esc(minute(o.extraMs))+' à part</small>':"")+'</td></tr>').join("")+'</tbody></table></div>':
  '<p>Aucune matière renseignée pour ce type de relevé sur la période.</p>';
 return (pane==="table"?"":plot)+(pane==="radar"?(plots?"":pupilVis47(windows,entries,pupil,scene,false,now)+'<details class="vMore47"><summary>Matières et durées retenues</summary>'+table+'</details>'):table)+'<details class="vMore47"><summary>Critères de lecture</summary>'+
  (outside?'<p class="muted">Les plages en cours ou partielles restent consultables, mais ne changent pas la forme du radar.</p>':"")+
  (unlabeled?'<p class="muted">'+unlabeled+(unlabeled===1?" plage sans matière renseignée, exclue.":" plages sans matière renseignée, exclues.")+'</p>':"")+
  (total>0&&total<5?'<p class="muted">Moins de cinq relevés : indications descriptives, pas une tendance.</p>':"")+
  (pane==="table"?'<p class="muted table-key619"><b>Durée :</b> temps observé en direct avec l’élève présent, pas son temps de parole. <b>0</b> : aucun relevé saisi. <b>—</b> : aucune plage complète retenue. Les durées aident à remettre les écarts en contexte.</p>':'<p class="muted">Relevés directs seulement. — : aucune plage retenue avec cet élève présent. 0 : aucun relevé saisi. Compare les durées avant les nombres.</p>')+'</details>';
}
function profileRadarAll610(windows,entries,pupil,now=Date.now()){
 const byScene=Object.fromEntries(K.map(k=>[k,profileSubjects54(windows,entries,pupil,k,now)]));
 const names=new Set(K.flatMap(k=>byScene[k].rows.filter(r=>r.parts.length).map(r=>r.name)));
 const rows=subjects54.filter(name=>names.has(name)).map(name=>({name,scenes:Object.fromEntries(K.map(k=>[k,byScene[k].rows.find(r=>r.name===name)]))}));
 return {byScene,rows,unlabeled:K.reduce((n,k)=>n+byScene[k].unlabeled,0)};
}
function matterCell612(o){
 if(!o?.parts.length)return {kind:"missing",html:'<strong>—</strong><small>Non observé</small>'};
 const outside=o.parts.filter(p=>!p.usable);
 const status=[o.open?"En cours":"",o.partial?"Partielle":"",outside.some(p=>!p.open&&!p.partial)?"Sans durée":""].filter(Boolean).join(" · ");
 const extra=outside.length?'<small class="matter-extra612">'+esc(status)+' · '+o.extraCount+' saisi'+(o.extraCount===1?'':'s')+' · '+esc(minute(o.extraMs))+'</small>':"";
 if(!o.closedMs)return {kind:"incomplete",html:'<strong>—</strong><small>Pas de plage terminée</small>'+extra};
 const short=o.closedMs<radarMin610;
 return {kind:short?"short":o.closedCount?"count":"zero",html:'<strong>'+o.closedCount+'</strong><small>'+esc(minute(o.closedMs))+(short?' · bref':'')+'</small>'+extra};
}
function subjectRadarAll610(stats,pane="both"){
 const {rows,unlabeled}=stats;
 const key='<details class="vMore47"><summary>Plages retenues</summary><p class="muted matter-key612">Chiffre : relevés saisis en plage terminée non partielle. Durée : temps observé avec l’élève présent, pas la durée d’une prise de parole ou d’une aide. <b>0</b> : plage sans relevé saisi. <b>—</b> : pas de plage retenue. « Bref » : moins de 2 min. Plages ouvertes ou partielles à part.</p>'+
 (unlabeled?'<p class="muted matter-key612">'+unlabeled+(unlabeled===1?' plage sans matière renseignée, exclue.':' plages sans matière renseignée, exclues.')+'</p>':"")+'</details>';
 if(!rows.length)return '<p>Aucune plage avec cet élève présent et une matière renseignée.</p>'+key;
 const open=(row,prefix)=>b(esc(row.name)+'<span aria-hidden="true"> ›</span>',"radarEvidence:"+subjects54.indexOf(row.name),
  'id="radar-'+prefix+'-'+subjects54.indexOf(row.name)+'" class="radar-table-link matter-link612" aria-label="Voir les plages · '+esc(row.name)+'" aria-haspopup="dialog"');
 if(pane==="table")return '<div class="profile-table-scroll626" role="region" aria-label="Relevés et durées par matière et par type" tabindex="0"><table class="report-table radar-report-table matter-table612 profile-table619"><caption class="sr-only">Relevés saisis et durées par matière et par type</caption><thead><tr><th scope="col">Matière</th>'+
  K.map(k=>'<th scope="col" style="--profile-ink619:'+color(k)+'">'+esc(obsName(k))+'</th>').join("")+'</tr></thead><tbody>'+rows.map(o=>'<tr><th scope="row">'+open(o,"table")+'</th>'+
   K.map(k=>{const c=matterCell612(o.scenes[k]);return '<td data-status="'+c.kind+'" style="--profile-ink619:'+color(k)+';--profile-fill619:'+color(k,true)+'">'+c.html+'</td>';}).join("")+'</tr>').join("")+'</tbody></table></div>'+key;
 return '<p class="muted matter-intro612">Touche une matière pour voir ses plages.</p><div class="matter-grid612">'+rows.map(o=>'<section class="matter-card612"><h3>'+open(o,"axis")+'</h3><div class="matter-columns612">'+
  K.map((k,i)=>{const c=matterCell612(o.scenes[k]);return '<div class="matter-metric612" data-scene="'+k+'" data-status="'+c.kind+'" style="--matter-tone:'+color(k)+'"><span class="matter-type612"><span aria-hidden="true">'+["●","◆","■"][i]+'</span> '+esc(obsName(k))+'</span>'+c.html+'</div>';}).join("")+'</div></section>').join("")+'</div>'+key;
}
function exploreContext612(w){
 if(w.scene==="rappel")return w.phase>0&&PH[w.phase]?(places63[w.place]||w.place)+" · "+PH[w.phase]:"";
 return w.discipline||"";
}
function levels714(x,base,windows,entries){
 const data=exploreData612(windows,entries,base);
 const links=K.map(k=>{
  const n=data.out[k].length;
  return b(esc(obsName(k))+' <b>'+n+'</b>',"explore714:"+k,'class="explore714" aria-label="'+esc(obsName(k))+' · '+n+(n===1?' piste':' pistes')+'"')
 }).join("");
 return '<section class="summary714 hints715"><h3>Pistes à explorer</h3><div>'+links+'</div>'+
  (K.some(k=>data.out[k].length)?"":'<small>Aucune piste pour cette sélection. Ouvre un type pour vérifier le suivi.</small>')+'</section>';
}

// Ne retenir comme répétition que ce qu’on retrouve sur les deux moitiés des dates.
// Toutes les lectures admissibles restent accessibles, même si les tâches changent.
function exploreData612(windows,entries,sessions,level=""){
 const names=new Map(), people=new Map(), byWindow=new Map(), source=new Map(), {ms,days,positive,ratio}=exploreRules612;
 const out={},info={},coverage={};
 for(const k of K){
  out[k]=[];coverage[k]=0;
  info[k]={seen:0,tech:0,poor:0,weak:0,missing:0,kept:0,present:0,days:new Set(),matched:false,contrast:false,levels:new Set()};
 }
 for(const z of sessions){
  const codes=new Map();
  for(const p of z.codes){names.set(p.id,p.name);codes.set(p.id,p.level)}
  for(const w of z.windows)source.set(w.id,{codes,quality:z.review79?.quality});
 }
 const registered=new Set();
 for(const w of windows){
  const i=info[w.scene];if(!i||registered.has(w.id))continue;
  const {codes,quality}=source.get(w.id)||{};
  i.seen++;
  if(w.end==null||w.partial||w.interrupted60||!(w.end>w.start)){i.tech++;continue}
  if(quality==="Très partielle"){i.poor++;continue}
  const key=exploreContext612(w).trim();
  if(!key){i.missing++;continue}
  const weak=quality==="Avec interruptions";
  registered.add(w.id);i.kept++;
  const known=new Map(),date=day(w.start),task=(w.activity||"").trim(),phase=w.phase||0;
  const group=w.cohortId||"tous",meta=new Map((w.meta||[]).map(([id,l])=>[id,l]));
  const slot={id:w.id,day:date,start:w.start,end:w.end,title:task||w.discipline||key,place:w.place,weak,phase,task,group,known};
  byWindow.set(w.id,known);
  let some=false;
  for(const id of w.present){
   if(!names.has(id)||known.has(id))continue;
   const cell={slot,n:0},l=(meta.get(id)??codes?.get(id))||"?";
   known.set(id,cell);i.levels.add(l);
   if(level&&l!==level)continue;
   some=true;
   if(!people.has(id))people.set(id,{parole:new Map(),aide:new Map(),rappel:new Map(),levels:new Set()});
   const person=people.get(id),m=person[w.scene];person.levels.add(l);
   if(!m.has(key))m.set(key,{label:key,slots:[]});
   m.get(key).slots.push(cell);
  }
  if(some){i.present++;i.days.add(date);if(weak)i.weak++}
 }
 const eventIds=new Set();
 for(const {e,w} of entries){
  if(e.kind!=="observation"||e.cancel||e.p==null||eventIds.has(e.id))continue;
  const x=byWindow.get(w.id)?.get(e.p);if(!x)continue;
  eventIds.add(e.id);x.n++;
 }
 function ready(row){
  const a=row.slots.sort((x,y)=>x.slot.start-y.slot.start),dates=new Set(),hitDates=new Set();
  let dur=0,end=-Infinity,hits=0,weak=false;
  for(const {slot:x,n} of a){
   dur+=Math.max(0,x.end-Math.max(x.start,end));end=Math.max(end,x.end);dates.add(x.day);
   hits+=n;if(n)hitDates.add(x.day);if(x.weak)weak=true;
  }
  return {...row,dur,dates:dates.size,hitDates:hitDates.size,hits,weak};
 }
 function comparable(a,b){return Math.max(a.dur,b.dur)<=ratio*Math.min(a.dur,b.dur)}
 function repeated(rows){
  if(rows[0].hitDates<4||rows.some(r=>r.dates<4||r.weak))return false;
  const ref=rows[0].slots[0].slot;
  // Le nom d’activité peut varier d’une matière à l’autre, jamais à l’intérieur d’une série.
  const dates=new Set();
  for(const r of rows){
   const task=r.slots[0].slot.task;
   if(!task||!ref.phase)return false;
   for(const {slot:s} of r.slots){
    if(s.task!==task||s.phase!==ref.phase||rows.length===2&&s.group!==ref.group||s.place!==ref.place)return false;
    dates.add(s.day);
   }
  }
  const split=[...dates].sort()[Math.floor(dates.size/2)];
  for(const first of [true,false]){
   const [a,b]=rows.map(r=>ready({slots:r.slots.filter(({slot})=>(slot.day<split)===first)}));
   if(a.hitDates<days||a.dur<ms||b&&(b.dates<days||b.dur<ms||!comparable(a,b)))return false;
  }
  return true;
 }
 for(const [id,p] of people)for(const k of K){
  const rows=[...p[k].values()].map(ready).filter(x=>x.dur>=ms&&x.dates>=days).sort((a,b)=>collate.compare(a.label,b.label));
  if(rows.length<(k==="parole"?2:1))continue;
  coverage[k]++;
  const options=[],i=info[k];
  if(k==="parole"){
   for(const a of rows)for(const b of rows){
    if(a===b)continue;
    const match=comparable(a,b);if(match)i.matched=true;
    if(a.hits<positive||a.hitDates<days||b.hits!==0)continue;
    i.contrast=true;
    if(match)options.push({rows:[a,b],r:Math.max(a.dur,b.dur)/Math.min(a.dur,b.dur),again:repeated([a,b])});
   }
  }else for(const a of rows)if(a.hitDates>=days)options.push({rows:[a],r:1,again:repeated([a])});
  options.sort((a,b)=>Number(b.again)-Number(a.again)||a.r-b.r);
  if(options.length)out[k].push({id,name:names.get(id),levels:[...p.levels],rows:options[0].rows,again:options[0].again,options});
 }
 for(const v of Object.values(out))v.sort((a,b)=>collate.compare(a.name,b.name));
 return {out,coverage,info};
}
function class715(row){
 const all=new Set(),heard=new Set();let n=0;
 for(const {slot} of row.slots)for(const [id,x] of slot.known){
  all.add(id);if(x.n){heard.add(id);n+=x.n}
 }
 return {all:all.size,heard:heard.size,n};
}
function why715({info,coverage},k){
 const i=info[k],speech=k==="parole";
 if(!i.seen)return "Aucune plage en direct pour cette catégorie. Vérifie la période et les filtres.";
 if(!i.kept){
  if(i.missing)return k==="rappel"?"Phase manquante. Indique la phase pour rapprocher les rappels.":"Matière manquante. Renseigne-la pour rapprocher les observations.";
  if(i.poor)return "Suivi déclaré très partiel. Aucune autre plage utilisable.";
  return "Aucune plage complète. Les plages en cours, partielles ou interrompues restent à part.";
 }
 if(!i.present)return "Aucune présence correspondante. Essaie tous les niveaux.";
 if(i.days.size===1)return "Un seul jour observé. Sélectionne au moins deux dates.";
 if(!coverage[k])return speech?"Il faut deux matières observées chacune au moins 5 min sur deux dates pour un même élève.":"Il faut 5 min cumulées sur deux dates pour un même élève et "+(k==="aide"?"une même matière.":"un même lieu et une même phase.");
 if(speech&&(!i.matched||i.contrast))return "Durées trop éloignées pour comparer les matières. La plus longue peut atteindre le double de l’autre.";
 return speech?"Assez de plages, sans contraste entre deux jours avec parole et une autre matière sans relevé.":"Assez de plages, sans répétition sur deux dates pour un même élève dans ce contexte.";
}
function question715(rows,k){
 if(rows.some(r=>r.weak))return "Suivi avec interruptions. Vérifie ce qui a pu être relevé avant de comparer.";
 const mixed=rows.some(r=>new Set(r.slots.map(({slot:x})=>x.task)).size>1);
 const phases=new Set(rows.flatMap(r=>r.slots.map(({slot:x})=>x.phase)));
 if(mixed)return "Plusieurs activités réunies. Les consignes se ressemblaient-elles ? Isole une activité avec les filtres.";
 if(phases.size!==1||phases.has(0))return "Les phases sont différentes ou manquantes. Vérifie le moment de la séance avant de rapprocher les relevés.";
 if(k==="parole"){
  if(new Set(rows.flatMap(r=>r.slots.map(({slot:x})=>x.group))).size>1)return "Le groupe change. Les occasions de parole étaient-elles comparables ?";
  const p=class715(rows[0]),q=class715(rows[1]);
  if(q.heard*p.all<p.heard*q.all)return "Moins de voix en proportion en "+rows[1].label+". L’activité laissait-elle autant de place à la parole ?";
  return "Les occasions de répondre étaient-elles comparables ? Regarde qui a été sollicité à la prochaine séance.";
 }
 if(new Set(rows[0].slots.map(c=>c.slot.group)).size>1)return "Le groupe change. La consigne et les conditions étaient-elles les mêmes ?";
 if(k==="aide")return phases.has(3)?"Qu’a proposé le binôme avant ton intervention ? Que fait l’élève au prochain essai ?":"Qu’a tenté l’élève avant l’aide ? Que reprend-il seul au prochain essai ?";
 return ({"1":"Comment les tours de parole étaient-ils organisés pendant la mise en commun ?","2":"Quelle étape du travail autonome demandait une nouvelle consigne ?","3":"Comment les rôles étaient-ils répartis dans le binôme ?","4":"Que fallait-il faire à ce moment de la transition ? Relis la consigne et le déroulement."})[[...phases][0]]||"Quelle consigne accompagnait ce moment ?";
}
// Les longues listes de plages sont produites à l’ouverture du volet, sans stockage.
let batchExplore715=0;
function listSlots715(show,split){
 const one=({slot:p,n})=>'<li><time datetime="'+esc(p.day)+'">'+esc(prettyDay(p.day))+' · '+esc(timeTxt(p.start))+'</time><span>'+esc(p.title)+'</span><strong>'+n+'<span class="sr-only"> relevé'+(n>1?'s':'')+'</span></strong><small>'+esc(minute(p.end-p.start))+' · '+esc(PH[p.phase]||PH[0])+(p.weak?' · interruptions':'')+'</small></li>';
 const list=slots=>'<ul>'+slots.slice(0,10).map(one).join("")+'</ul>'+
  (slots.length>10?'<details><summary>Voir '+(slots.length-10)+' autre'+(slots.length>11?'s plages':' plage')+'</summary><ul>'+slots.slice(10).map(one).join("")+'</ul></details>':'');
 if(!split)return list(show);
 function part(slots,title){
  const n=new Set(slots.filter(x=>x.n).map(x=>x.slot.day)).size,total=new Set(slots.map(x=>x.slot.day)).size;
  return '<h4>'+title+' · '+n+' / '+total+' jours</h4>'+list(slots);
 }
 return part(show.filter(x=>x.slot.day<split).reverse(),"Première moitié")+part(show.filter(x=>x.slot.day>=split).reverse(),"Seconde moitié");
}
function exploreRow612(row,pendingSlots,split){
 const index=pendingSlots.push({slots:row.slots,split})-1;
 return '<details class="slots715" data-slots715="'+index+'"><summary>'+esc(row.label)+' · '+row.slots.length+' plages</summary></details>';
}
function attachSlots715(batch,lists){
 const panel=app.querySelector('[data-series715="'+batch+'"]');
 if(!panel)return;
 for(const node of panel.querySelectorAll("details.slots715")){
  const rows=lists[Number(node.dataset.slots715)];
  const fill=()=>{
   if(!node.open||node.querySelector("ul"))return;
   node.insertAdjacentHTML("beforeend",listSlots715(rows.slots.slice().reverse(),rows.split));
   node.removeEventListener("toggle",fill);
  };
  if(rows){node.addEventListener("toggle",fill);fill()}
 }
}
function reportExplore715(windows,entries,base){
 // Recalculer sur les seules présences du niveau, y compris si un niveau historique a changé.
 const all=exploreData612(windows,entries,base),counts={},levels=new Set(["",level715]);
 for(const k of K)for(const l of all.info[k].levels)levels.add(l);
 let result=all;
 for(const l of levels){
  const d=l?exploreData612(windows,entries,base,l):all;
  counts[l]=Object.fromEntries(K.map(k=>[k,d.out[k].length]));
  if(l===level715)result=d;
 }
 return {...result,counts};
}
function explorePanel612(data,kind,warning630=""){
 const pendingSlots=[],batch=++batchExplore715;
 queueMicrotask(()=>attachSlots715(batch,pendingSlots));
 const rows=data.out[kind],i=data.info[kind],again=rows.filter(x=>x.again),other=rows.filter(x=>!x.again);
 const flags=[i.tech?i.tech+' plage'+(i.tech>1?'s':'')+' incomplète'+(i.tech>1?'s':'')+' écartée'+(i.tech>1?'s':''):'',i.poor?i.poor+' écartée'+(i.poor>1?'s':'')+' (suivi très partiel)':'',i.missing?i.missing+' sans '+(kind==="rappel"?'phase':'matière'):'',i.weak?i.weak+' avec interruptions':''].filter(Boolean);
 const levels=["","CE1","CE2",...(i.levels.has("?")||level715==="?"?["?"]:[])];
 const tabs='<div class="switch715" role="group" aria-label="Catégorie et nombre total de pistes">'+K.map(k=>b(obsName(k)+' <b>'+data.out[k].length+'</b>',"exploreKind612:"+k,'aria-pressed="'+(k===kind)+'"')).join("")+'</div>';
 const counts=l=>data.counts[l]?.[kind]??0;
 const selector='<div class="switch715 level715" role="group" aria-label="Niveau des élèves">'+levels.map(l=>b((!l?'Tous':l==="?"?'Inconnu':l)+' <b>'+counts(l)+'</b>',"exploreLevel715:"+(l||'all'),'aria-pressed="'+(l===level715)+'"')).join("")+'</div>';
 function glance(rs){return '<span class="explore-glance613">'+rs.map(r=>'<span><b>'+esc(r.label)+'</b><span>'+r.hitDates+' / '+r.dates+' jours</span></span>').join('')+'</span>'}
 function detail(opt){
  // La découpe porte sur les dates des deux séries réunies, comme dans repeated().
  const dates=opt.again?[...new Set(opt.rows.flatMap(r=>r.slots.map(({slot})=>slot.day)))].sort():[];
  const split=dates[Math.floor(dates.length/2)];
  const count=n=>n+' relevé'+(n>1?'s':'');
  const figures=opt.rows.map(r=>'<span><span class="sr-only">'+esc(r.label)+' · </span>'+count(r.hits)+' · '+esc(minute(r.dur))+' de suivi</span>').join("");
  const group=opt.rows.map(r=>{
   const c=class715(r);
   return '<span><span class="sr-only">'+esc(r.label)+' · </span><b>'+c.heard+' / '+c.all+'</b> · '+count(c.n)+'</span>';
  }).join("");
  return '<div class="explore-evidence-list612">'+
   '<div class="facts716">'+figures+'</div>'+
   '<div class="cohort716">Élèves avec relevé sur les mêmes plages<div class="facts716">'+group+'</div></div>'+
   '<p class="explore-next612">'+esc(question715(opt.rows,kind))+'</p>'+
   '<div class="explore-evidence612">'+opt.rows.map(r=>exploreRow612(r,pendingSlots,split)).join("")+'</div></div>';
 }
 function card(x){
  const n=x.options.length-1,plural=n>1?"s":"",extra="autre"+plural+(kind==="parole"?" comparaison":" contexte")+plural;
  return '<details class="explore-pupil612" data-again="'+x.again+'"><summary><span class="who716"><strong>'+esc(x.name)+'</strong> <small>'+esc(x.levels.join(" / "))+(x.rows.some(r=>r.weak)?" · interruptions":"")+'</small></span>'+glance(x.rows)+'</summary>'+
   '<div class="body715">'+detail(x.options[0])+(n?'<details class="also715"><summary>'+n+' '+extra+'</summary>'+x.options.slice(1).map(q=>'<details><summary>'+(q.again?'Constat répété':'')+glance(q.rows)+'</summary>'+detail(q)+'</details>').join("")+'</details>':'')+'</div></details>';
 }
 function grid(list){return '<div class="cards715">'+list.map(card).join("")+'</div>'}
 const covered=data.coverage[kind],common=again.length>=2&&again.length*2>covered;
 const title=(again.length===1?"Constat répété":"Constats répétés")+" · "+again.length;
 const explanation='<p class="why716">Chaque moitié du suivi donne le même constat.</p>';
 // Une répétition majoritaire mérite d’abord une lecture collective. Les fiches restent consultables.
 const repeated=common?'<div class="explore-next612"><b>'+again.length+' sur '+covered+' élèves suivis dans ce cadre</b><br>La répétition est fréquente. Relis une période plus courte ou une seule activité.</div><details class="others715"><summary>'+title+'</summary>'+explanation+grid(again)+'</details>':
  again.length?'<h3 class="repeat715">'+title+'</h3>'+explanation+grid(again):
  '<p class="why716">'+(i.days.size<4?'Il faut au moins quatre dates pour vérifier si un constat se répète.':'Aucun constat ne ressort à la fois dans la première et la seconde moitié du suivi.')+'</p>';
 const list=rows.length?repeated+(other.length?'<details class="others715"><summary>'+(again.length?(other.length===1?'Autre constat':'Autres constats'):(other.length===1?'Voir le constat':'Voir les constats'))+' · '+other.length+'</summary>'+grid(other)+'</details>':''):'<p class="report-caution">'+why715(data,kind)+'</p>';
 const back=b('<span aria-hidden="true">‹</span> Synthèse',"report:synthese",'class="back716" aria-label="Retour à la synthèse"');
 const info=kind==="parole"?"En parole, il faut au moins deux jours avec relevé dans une matière et aucun dans une autre. La durée la plus longue ne dépasse pas le double de la plus courte.":kind==="aide"?"Il faut au moins deux jours avec aide dans la même matière.":"Il faut au moins deux jours avec rappel au même endroit et dans la même phase.";
 return '<section class="panel report-body explore612" data-series715="'+batch+'" data-no-swipe aria-label="À explorer"><div class="tools716"><div class="exploreHead715">'+back+selector+'</div>'+tabs+'</div>'+
  '<div class="results715"><div class="legend715" aria-live="polite">'+(rows.length?'Jours avec '+esc(obsName(kind).toLowerCase())+' relevé'+(kind==="rappel"?'':'e')+' / jours de présence observée':'')+'</div>'+
  (flags.length?'<small class="limits715">'+esc(flags.join(" · "))+'</small>':'')+list+'</div>'+
  '<details class="report-details"><summary>Comment lire ces repères ?</summary><p><b>Le choix des élèves.</b> Le niveau filtre les présences. Le groupe filtre les séances. Les effectifs comparent tous les présents sur les mêmes plages, élève inclus.</p>'+
  '<p><b>Une fiche par élève et par catégorie.</b> Il faut au moins 5 min de suivi en direct sur deux dates par contexte. '+info+'</p>'+
  '<p><b>Constat répété.</b> Chaque comparaison divise ses dates en deux séries chronologiques. Si leur nombre est impair, la seconde en contient une de plus. Chaque série remplit les mêmes critères. L’activité reste stable dans chaque matière ou contexte, le lieu et la phase sont communs et, pour la parole, le groupe aussi. Ouvre les plages pour voir les deux séries. Si une majorité des élèves ayant assez de suivi présentent une répétition, leurs fiches sont regroupées.</p>'+
  '<p><b>Limites.</b> Les plages incomplètes et le suivi déclaré très partiel restent hors calcul. Une séance avec interruptions ne peut étayer une répétition. Un zéro signifie seulement qu’aucun relevé n’a été saisi.</p>'+
  '<p><b>Gestes.</b> Balaie pour changer de catégorie ou maintiens une fiche pour voir ses plages.</p></details>'+warning630+'</section>';
}

function benchmarkData613(windows,entries,pupil,scene,byWeek=false){
 const rows=new Map(), locations=new Map(), seenWindows=new Set(), seenEvents=new Set();
 for(const w of windows){
  if(w.scene!==scene||!w.present.includes(pupil)||seenWindows.has(w.id))continue;
  seenWindows.add(w.id);
  const d=day(w.start),key=byWeek?weekBounds68(d).start:d;
  if(!rows.has(key))rows.set(key,{date:key,excluded:0,ms:0,intervals:[],peers:null,counts:new Map()});
  const r=rows.get(key);
  if(w.end===null||w.partial||w.interrupted60||w.end<=w.start){r.excluded++;continue;}
  r.intervals.push([w.start,w.end]);locations.set(w.id,r);
  const attendees=new Set(w.present.filter(id=>id!==pupil));
  r.peers=r.peers===null?attendees:new Set([...r.peers].filter(id=>attendees.has(id)));
 }
 for(const {e,w} of entries){
  if(e.kind!=="observation"||e.cancel||e.p===null||!locations.has(w.id)||(e.id!=null&&seenEvents.has(e.id)))continue;
  if(e.id!=null)seenEvents.add(e.id);
  const r=locations.get(w.id);
  if(e.p===pupil||r.peers?.has(e.p))r.counts.set(e.p,(r.counts.get(e.p)||0)+1);
 }
 return [...rows.values()].map(r=>{
  let end=-Infinity;
  for(const [a,b] of r.intervals.sort((a,b)=>a[0]-b[0])){r.ms+=Math.max(0,b-Math.max(a,end));end=Math.max(end,b);}
  const raw=r.counts.get(pupil)||0, peers=[...(r.peers||[])].map(id=>r.counts.get(id)||0).sort((a,b)=>a-b);
  const enoughTime=r.ms>=benchmarkMinTime613;
  const enoughPeers=peers.length>=benchmarkMinPeers613;
  const rate=n=>600000*n/r.ms;
  const middle=(a)=>a.length%2?a[(a.length-1)/2]:(a[a.length/2-1]+a[a.length/2])/2;
  return {date:r.date,ms:r.ms,raw,excluded:r.excluded,peerCount:peers.length,enoughTime,enoughPeers,
   ownRate:enoughTime?rate(raw):null,
   stats:enoughTime&&enoughPeers?{min:rate(peers[0]),median:rate(middle(peers)),max:rate(peers.at(-1))}:null};
 }).sort((a,b)=>a.date.localeCompare(b.date));
}
function benchmarkPanel613(windows,entries,pupil,scene,byWeek=false){
 const rows=benchmarkData613(windows,entries,pupil,scene,byWeek);
 if(!rows.length)return '<p>Aucune plage de '+esc(obsName(scene).toLowerCase())+' avec cet élève présent dans la sélection.</p>';
 const rawMax=Math.max(0,...rows.flatMap(r=>[r.stats?.max||0,r.ownRate||0])), step=10**Math.floor(Math.log10(Math.max(1,rawMax)));
 const scale=Math.max(1,Math.ceil(rawMax/step*2)/2*step);
 const fmt=n=>n.toLocaleString("fr-FR",{maximumFractionDigits:1});
 const pos=n=>6+88*n/scale, p=n=>'left:'+pos(n)+'%';
 const title='<h3 class="bf">Évolution · '+esc(obsName(scene))+'</h3>';
 const method='<details class="report-details bench-method613"><summary>Comment lire le repère ?</summary><p>Le repère inclut au moins cinq autres élèves présents dans toutes les mêmes plages, et au moins cinq minutes de plages terminées non partielles. Ces seuils évitent d’afficher un repère à partir de trop peu d’observation ; ils ne rendent pas les écarts significatifs. Une plage peut être incomplètement saisie même si elle est terminée.</p><p>Un taux pour 10 min tient compte de la durée, pas des différences d’activité, de sollicitation ou d’occasion de parler. La composition du groupe de référence peut changer d’une date à l’autre. Ce n’est ni une note ni un classement. Aucune identité des autres élèves n’apparaît.</p></details>';
 const legend='<div class="bench-legend613"><span><i class="bench-own613"></i> Élève</span><span><i class="bench-med613"></i> Médiane</span><span><i class="bench-range613"></i> Min–max</span></div>';
 const body=rows.map(r=>{
  const date=(byWeek?"Semaine du ":"")+prettyDay(r.date).slice(0,5);
  const own=r.ms?String(r.raw)+' saisi'+(r.raw===1?'':'s')+' · '+minute(r.ms):'Aucune plage terminée retenue';
  const excluded=r.excluded?' · '+r.excluded+(r.excluded===1?' plage mise à part':' plages mises à part'):"";
  let chart="";
  if(r.stats){
   const {min,median,max}=r.stats;
   const aria="Sur 10 minutes, élève : "+fmt(r.ownRate)+", médiane : "+fmt(median)+", minimum : "+fmt(min)+", maximum : "+fmt(max)+".";
   chart='<div class="bench-plot613" role="img" aria-label="'+esc(aria)+'"><div class="bench-track613"></div>'+
    '<i class="bench-range613" style="'+p(min)+';width:'+(pos(max)-pos(min))+'%"></i>'+
    '<i class="bench-med613" style="'+p(median)+'"></i><i class="bench-own613" style="'+p(r.ownRate)+'"></i></div>'+
    '<div class="bench-values613"><span><b>'+esc(fmt(r.ownRate))+'</b> élève</span><span>'+esc(fmt(median))+' médiane</span><span>'+esc(fmt(min))+'–'+esc(fmt(max))+' min–max</span></div>'+
    '<small class="muted">'+r.peerCount+' autres élèves présents sur ces mêmes plages</small>';
  }else if(r.ms){
   chart='<small class="muted">Pas de repère : '+(!r.enoughTime?'moins de 5 min de plage retenue':'moins de 5 autres élèves présents sur toutes ces plages')+'.</small>';
  }
  return '<li><div class="bench-line613"><b>'+esc(date)+'</b><span>'+esc(own+excluded)+'</span></div>'+chart+'</li>';
 }).join("");
 return title+(rows.some(r=>r.stats)?legend+'<p class="muted bench-unit613">Relevés / 10 min · échelle commune : 0 à '+esc(fmt(scale))+'</p>':"")+
  '<ol class="bench-rows613">'+body+'</ol>'+method;
}
function classWeek613(windows,entries,k){
 const byWeek=new Map(), byWindow=new Map(), used=new Set();
 for(const w of windows){
  if(w.scene!==k||w.end===null||w.partial||w.interrupted60||w.end<=w.start||used.has(w.id))continue;
  used.add(w.id);
  const key=weekBounds68(day(w.start)).start;
  if(!byWeek.has(key))byWeek.set(key,{spans:[],n:0,occasions:new Set()});
  const v=byWeek.get(key);
  v.spans.push([w.start,w.end]);v.occasions.add(day(w.start));byWindow.set(w.id,v);
 }
 const marked=new Set();
 for(const {e,w} of entries){
  if(e.kind!=="observation"||e.cancel||marked.has(e.id)||!byWindow.has(w.id))continue;
  marked.add(e.id);byWindow.get(w.id).n++;
 }
 return [...byWeek].sort(([a],[b])=>a.localeCompare(b)).map(([d,x])=>{
  let ms=0,last=-Infinity;
  for(const [a,b] of x.spans.sort((u,v)=>u[0]-v[0])){ms+=Math.max(0,b-Math.max(a,last));last=Math.max(b,last);}
  return {d,ms,n:x.n,rate:ms>=600000&&x.occasions.size>=2?600000*x.n/ms:null};
 });
}
function classWeekPanel613(windows,entries,k,mode="level"){
 const data=classWeek613(windows,entries,k),eligible=data.filter(x=>x.rate!==null);
 if(!data.length)return '<p>Aucune plage terminée non partielle pour ce type.</p>';
 const format=n=>n.toLocaleString("fr-FR",{maximumFractionDigits:2}),rates=eligible.map(x=>x.rate).sort((a,b)=>a-b);
 const ref=rates.length>=3?(rates[(rates.length-1)>>1]+rates[rates.length>>1])/2:null;
 const limit=Math.max(1,...rates), deltaMode=mode==="delta"&&ref!==null;
 const span=ref===null?1:Math.max(.1,Math.ceil(Math.max(...rates.map(x=>Math.abs(x-ref)))*10)/10);
 const pos=x=>Math.round((deltaMode?50+50*(x-ref)/span:x/limit*100)*10)/10;
 const scaleText=deltaMode?"Écarts, échelle symétrique : −"+format(span)+" à +"+format(span)+" relevés / 10 min. Centre : médiane.":"Valeurs : 0 à "+format(limit)+" relevés / 10 min.";
 return (ref===null?'<p class="muted class-week-caption613">'+(mode==="delta"?"Pas assez de semaines pour les écarts ; valeurs observées à la place.":"Pas encore de médiane : il faut trois semaines renseignées.")+'</p>':'<p class="class-week-caption613"><b>Médiane des '+rates.length+' semaines renseignées : '+esc(format(ref))+'</b> relevés / 10 min.</p>')+
  '<p class="muted class-week-caption613">'+esc(scaleText)+'</p><ol class="class-week-list613">'+data.map(x=>{
   const fig=x.rate===null?'<span class="muted">Trop peu de plages pour un taux</span>':
    '<div class="class-week-chart613" aria-hidden="true"><b style="left:'+pos(x.rate)+'%"></b>'+(ref===null?"":'<em style="left:'+pos(ref)+'%"></em>')+'</div>';
   const delta=x.rate===null||ref===null?null:Math.round((x.rate-ref)*100)/100;
   const difference=delta===null?"":'<small class="class-week-delta613">'+(delta===0?"médiane":(delta>0?"+":"−")+esc(format(Math.abs(delta)))+" vs médiane")+'</small>';
   return '<li><div><span>Semaine du '+esc(prettyDay(x.d).slice(0,5))+'</span><span class="class-week-number613"><strong>'+(x.rate===null?"—":esc(format(x.rate)))+'</strong>'+difference+'</span></div>'+fig+'<small>'+x.n+' relevé'+(x.n===1?'':'s')+' · '+esc(minute(x.ms))+' de plages terminées</small></li>';
  }).join("")+'</ol><details class="bilan-help615"><summary>Comprendre l’échelle et la médiane</summary><p>Total des relevés saisis pour 10 minutes de plage, pas une moyenne par élève. '+(deltaMode?"Au centre, l’écart est nul : c’est la médiane, pas zéro relevé.":"Quand elle est disponible, la médiane est marquée par le trait vertical. Un point à 0 correspond à zéro relevé saisi.")+'</p><p>Au moins 10 min sur 2 dates par semaine. Les semaines non observées, les pauses, les plages en cours ou partielles et le différé ne servent pas au repère. Les matières, groupes et tâches peuvent varier : l’écart est descriptif, pas un test de significativité.</p></details>';
}

function bars640(title,rows,max=0){
 if(!rows.length)return "";
 const cap=max||Math.max(1,...rows.map(r=>r[1]));
 return '<section class="bars640"><b>'+esc(title)+'</b>'+rows.map(([name,value,detail,ink])=>'<div><span>'+esc(name)+(detail?'<small>'+esc(detail)+'</small>':'')+'</span><i aria-hidden="true"><b style="width:'+100*value/cap+'%;background:'+(ink||'var(--accent)')+'"></b></i><strong>'+value+'</strong></div>').join("")+'</section>';
}

function hueVis47(k){
 return (isDark()?{parole:"#82c5fc",aide:"#67d4be",rappel:"#ffbf76"}:{parole:"#2869af",aide:"#077966",rappel:"#aa5708"})[k]
}
function keyVis47(keys){
 return '<div class="vKey47">'+keys.map(k=>'<span style="--vc:'+hueVis47(k)+'"><i aria-hidden="true">'+({parole:"●",aide:"◆",rappel:"■"})[k]+'</i>'+esc(obsName(k))+'</span>').join("")+'</div>'
}
function columnsVis47(title,caption,keys,items){
 if(!items.length||!keys.length)return "";
 const cap=items.reduce((x,g)=>Math.max(x,...keys.map(k=>g.values[k]??0)),1);
 const matrix=items.map(({label,values,hint})=>{
  const columns=keys.map(k=>{
   const n=values[k],h=(100*(n||0)/cap).toFixed(3);
   return '<div class="vColumn47" style="--vc:'+hueVis47(k)+'" aria-label="'+esc(obsName(k)+' · '+(n==null?'non observé':n))+'">'+
    '<div style="height:'+h+'%"><strong>'+(n??"—")+'</strong></div></div>'
  }).join("");
  return '<section class="vBand47" aria-label="'+esc(label)+'"><div>'+columns+'</div><b>'+esc(label)+'</b>'+(hint?'<small>'+esc(hint)+'</small>':"")+'</section>'
 }).join("");
 const cell=Math.max(54,keys.length*Math.max(32,12*String(cap).length+6)), min=cell*items.length;
 const wide=min>290;
 return '<section class="vCard47"><header><h3>'+esc(title)+'</h3><span>'+esc(caption)+'</span></header>'+keyVis47(keys)+
  '<div class="vPlot47" '+(wide?'data-no-swipe tabindex="0" role="region" aria-label="Historique défilant"':'')+'><div class="vMatrix47" style="--cell47:'+(wide?cell:0)+'px;min-width:max(100%,'+(wide?min+4:0)+'px)">'+matrix+'</div></div>'+
  (wide?'<small>← Glisse pour parcourir les dates →</small>':'')+
  (items.some(g=>keys.some(k=>g.values[k]==null))?'<small>— Hors observation</small>':'')+'</section>'
}
function totalsVis47(ws,es,scene){
 const tab=new Map();
 for(const w of ws)if(scene==="all"||w.scene===scene)for(const id of w.present){
  if(!tab.has(id))tab.set(id,{});
  tab.get(id)[w.scene]??=0
 }
 for(const {e,w} of es)if((scene==="all"||scene===w.scene)&&e.kind==="observation"&&!e.cancel&&w.present.includes(e.p)&&tab.has(e.p))tab.get(e.p)[w.scene]++;
 return tab
}
function choiceVis47(ws,es,choices,scene){
 const total=totalsVis47(ws,es,scene),keys=scene==="all"?K:[scene];
 return keyVis47(keys)+'<div class="vChoices47 '+(keys.length>1?'multi47':'')+'">'+choices.map(([id,code])=>{
  const line=total.get(id)||{};
  return b('<strong>'+esc(code)+'</strong><span>'+keys.map(k=>'<i style="color:'+hueVis47(k)+'">'+(line[k]??'—')+'</i>').join('')+'</span>',"personVis47:"+id,'aria-label="'+esc(code+' · '+keys.map(k=>obsName(k)+' '+(line[k]??'non observé')).join(' · '))+'"')
 }).join("")+'</div>'
}

// Regrouper les élèves présents uniquement, en conservant une classe distincte à zéro.
// Pour que quelques volumes élevés ne tassent pas l’histogramme, placer au moins 80 %
// des valeurs positives dans les 4 premières classes, puis garder la dernière ouverte.
function distBars48(kind,values,names){
 if(!values.size)return '<p class="noneHist48">Aucune présence observée pour ce type.</p>';
 const numbers=[...values.values()].filter(n=>n>0).sort((a,b)=>a-b);
 const target=numbers[Math.ceil(numbers.length*.8)-1]||0;
 const raw=Math.max(1,Math.ceil(target/4)),unit=Math.pow(10,Math.floor(Math.log10(raw)));
 const size=Math.ceil(raw/unit)*unit;
 const bins=Array.from({length:6},(_,i)=>{
  const lo=i?(i-1)*size+1:0,hi=i<5?i*size:null;
  return {lo,hi,label:hi===null?lo+"+":lo===hi?String(lo):lo+"–"+hi,people:[]}
 });
 for(const [id,n] of values){
  const label=names.get(id)||"Ancien code";
  bins[n?Math.min(5,Math.ceil(n/size)):0].people.push({label,n})
 }
 const peak=Math.max(1,...bins.map(o=>o.people.length));
 const cols=bins.map(({lo,hi,label,people},i)=>{
  const unit=people.length>1?" élèves":" élève",title=hi===null?lo+" ou plus":hi===lo?String(lo):lo+" à "+hi;
  const note=people.length+unit+" · "+title+" relevé"+(hi===1||hi===0?"":"s");
  return '<button type="button" class="bin48" data-bin48="'+i+'" data-lo="'+lo+'" data-hi="'+(hi??'')+'" aria-label="'+esc(note)+'" '+(people.length?'aria-expanded="false"':'disabled')+'><span><b>'+people.length+'</b><i style="height:'+60*people.length/peak+'%"></i></span><em>'+esc(label)+'</em></button>'
 }).join("");
 const rows=bins.map(({label,people},i)=>{
  if(!people.length)return "";
  const codes=people.sort((a,b)=>collate.compare(a.label,b.label)).map(o=>'<span>'+esc(o.label)+' <b>'+o.n+'</b></span>').join("");
  return '<section hidden data-bin-list48="'+i+'"><b>'+esc(label)+' relevé'+(label==="1"||label==="0"?"":"s")+' · '+people.length+' élève'+(people.length>1?'s':'')+'</b><div>'+codes+'</div></section>'
 }).join("");
 return '<div class="bins48" style="--column48:'+hueVis47(kind)+'"><div><strong>'+esc(kind==="parole"?"Prises de parole":obsName(kind))+'</strong><span>'+values.size+' élève'+(values.size>1?'s':'')+'</span></div><div class="bars48" role="group" aria-label="Nombre d’élèves par tranche">'+cols+'</div><small>Relevés par élève · touche pour les codes</small>'+rows+'</div>'
}
function dist48(base,tab,onlyVoice){
 const names=new Map();
 for(const z of base)for(const p of z.codes)names.set(p.id,p.name);
 const series=(onlyVoice?["parole"]:K).map(k=>[k,new Map([...tab].filter(([id,o])=>o[k]!=null).map(([id,o])=>[id,o[k]]))]);
 const first=series.find(([k,m])=>m.size)?.[0];
 if(!first)return "";
 const controls=onlyVoice?"":'<div class="controls48" role="group" aria-label="Type de relevé">'+series.map(([k,m])=>'<button type="button" data-dist48="'+k+'" aria-pressed="'+(k===first)+'" '+(m.size?'':'disabled')+'>'+esc(obsName(k))+(m.size?'':'<small>Non observé</small>')+'</button>').join("")+'</div>';
 return '<section class="dist48" data-no-swipe>'+controls+series.map(([k,m])=>'<div data-pane48="'+k+'" '+(k===first?'':'hidden')+'>'+distBars48(k,m,names)+'</div>').join("")+
 '<details><summary>Lire la répartition</summary><p>Chaque barre compte les élèves d’une tranche de relevés. Seuls les élèves présents au moins une fois dans ce type de plage figurent ici. Les tranches s’adaptent aux volumes de la sélection. Le signe + indique un minimum.</p><p>0 indique une présence sans relevé individuel. Les élèves hors observation et les relevés collectifs sont exclus. Les durées de présence peuvent varier.</p></details></section>'
}
app.addEventListener("click",event=>{
 const btn=event.target.closest?.(".dist48 button");
 if(!btn||btn.disabled)return;
 const root=btn.closest(".dist48");
 if(btn.hasAttribute("data-dist48")){
  for(const other of root.querySelectorAll("[data-dist48]"))other.setAttribute("aria-pressed",String(other===btn));
  for(const pane of root.querySelectorAll("[data-pane48]"))pane.hidden=pane.dataset.pane48!==btn.dataset.dist48
 }else if(btn.hasAttribute("data-bin48")){
  const box=btn.closest(".bins48"),show=btn.getAttribute("aria-expanded")!=="true";
  for(const other of box.querySelectorAll("[data-bin48]:not(:disabled)"))other.setAttribute("aria-expanded",String(other===btn&&show));
  for(const item of box.querySelectorAll("[data-bin-list48]"))item.hidden=!show||item.dataset.binList48!==btn.dataset.bin48
 }
});
function groupVis47(ws,es,base,wide){
 const tab=totalsVis47(ws,es,"all"),rows=[...tab.values()];
 const keys=K.filter(k=>rows.some(r=>r[k]!=null));
 if(!keys.length)return '<p>Pas de présence enregistrée dans ces plages.</p>';
 if(wide&&range69.from!==range69.to)return dist48(base,tab,false);
 const groups=['0','1 à 3','4 et +'].map((label,i)=>({label,values:Object.fromEntries(keys.map(k=>[k,rows.filter(r=>r[k]!=null&&(r[k]===0?0:r[k]<=3?1:2)===i).length]))}));
 return columnsVis47('Nombre d’élèves','Par nombre de relevés',keys,groups)+
 '<details class="vMore47"><summary>Effectifs par type</summary>'+distribution640(ws,es)+'</details>'
}
function weekVis47(ws,es){
 const data=new Map(),keys=[];
 for(const k of K){
  const week=classWeek613(ws,es,k);if(!week.length)continue;
  keys.push(k);
  for(const r of week){if(!data.has(r.d))data.set(r.d,{});data.get(r.d)[k]=r.n}
 }
 const groups=[...data.keys()].sort().map(d=>({label:prettyDay(d).slice(0,5),values:data.get(d)}));
 return columnsVis47('Relevés par semaine','Direct · plages complètes',keys,groups)
}
function pupilVis47(ws,es,id,scene,dates,now){
 const chosen=ws.filter(w=>w.present.includes(id)&&(scene==="all"||w.scene===scene)).sort((a,b)=>a.start-b.start);
 if(!chosen.length)return '<p class="muted">Aucune plage avec cet élève présent.</p>';
 const keys=K.filter(k=>chosen.some(w=>w.scene===k)),data=new Map(),lookup=new Map();
 const split=dates&&new Set(chosen.map(w=>day(w.start))).size===1;
 for(const w of chosen){
  const key=dates?(split?w.id:day(w.start)):w.discipline||'Non précisée';
  if(!data.has(key))data.set(key,{label:split?timeTxt(w.start):dates?prettyDay(key).slice(0,5):key,values:{},time:{},partial:false});
  const g=data.get(key),k=w.scene;g.values[k]??=0;
  g.time[k]=(g.time[k]||0)+Math.max(0,(w.end??now)-w.start);
  g.partial||=w.partial||w.end===null||w.interrupted60;
  lookup.set(w.id,g)
 }
 for(const {e,w} of es)if(e.kind==="observation"&&!e.cancel&&e.p===id&&lookup.has(w.id))lookup.get(w.id).values[w.scene]++;
 const items=[...data.values()];
 const tip=items.some(g=>g.partial)?'<small>* Plage en cours ou incomplète</small>':'';
 if(dates){
  for(const g of items){
   if(g.partial)g.label+=' *';
   const ns=Object.keys(g.time);
   if(ns.length===1)g.hint=minute(g.time[ns[0]])
  }
  return columnsVis47(split?'Relevés par plage':'Relevés par jour','Direct',keys,items)+tip
 }
 const cap=items.reduce((n,r)=>Math.max(n,...Object.values(r.values)),1);
 const lines=items.sort((a,b)=>Math.max(...Object.values(b.values))-Math.max(...Object.values(a.values))).map(g=>{
  const i=subjects54.indexOf(g.label);
  const title=esc(g.label)+(g.partial?' *':'');
  return '<div class="vRow47">'+(i>=0?b(title+' ›','radarEvidence:'+i,'class="vSubject47" aria-label="Voir les plages · '+esc(g.label)+'"'):'<strong>'+title+'</strong>')+
   keys.filter(k=>g.values[k]!=null).map(k=>'<div style="--vc:'+hueVis47(k)+'" aria-label="'+esc(obsName(k))+'"><i aria-hidden="true"><em style="width:'+(100*g.values[k]/cap)+'%"></em></i><b>'+g.values[k]+'</b><small>'+esc(minute(g.time[k]))+'</small></div>').join("")+'</div>'
 }).join("");
 return '<section class="vCard47"><header><h3>Relevés par matière</h3><span>Direct</span></header>'+keyVis47(keys)+lines+tip+'</section>'
}

function distribution640(ws,es){
 return K.map(k=>{
 const counts=new Map();
 for(const w of ws)if(w.scene===k)for(const id of w.present)counts.set(id,0);
 if(!counts.size)return "";
 const bins=[0,0,0];
 for(const {e,w} of es)if(w.scene===k&&e.kind==="observation"&&!e.cancel&&w.present.includes(e.p))counts.set(e.p,counts.get(e.p)+1);
 for(const n of counts.values())bins[n===0?0:n<=3?1:2]++;
 return bars640(obsName(k)+" · "+counts.size+" élèves",["0 relevé","1 à 3","4 et plus"].map((t,i)=>[t,bins[i],"",i?color(k):"var(--muted)"]),counts.size)
 }).join("")+'<small>Direct · Élèves présents sur les plages du type indiqué. Hors relevés collectifs.</small>';
}
function pupil640(ws,es,id,scene,dates,now){
 return (scene==="all"?K:[scene]).map(k=>{
 const data=new Map(),key=w=>dates?day(w.start):w.discipline||"Non précisée";
 for(const w of ws)if(w.scene===k&&w.present.includes(id)){
 const label=key(w),r=data.get(label)||{n:0,ms:0,partial:false};
 r.ms+=Math.max(0,(w.end??now)-w.start);r.partial||=w.partial||w.end===null||w.interrupted60;data.set(label,r);
 }
 for(const {e,w} of es)if(w.scene===k&&w.present.includes(id)&&e.p===id&&!e.cancel&&e.kind==="observation")data.get(key(w)).n++;
 const rows=[...data].sort(([a,x],[b,y])=>dates?a.localeCompare(b):y.n-x.n).map(([label,r])=>[dates?prettyDay(label):label,r.n,minute(r.ms)+(r.partial?" *":""),color(k)]);
 return bars640(obsName(k)+(dates?" · par jour":" · par matière"),rows);
 }).join("")+'<small>Direct · Plages observées uniquement. * Partielle ou en cours.</small>';
}

// Seuls les liens vers une plage précise sont recevables. Pas de rapprochement à partir du jour seul.

function abLinked47(a,bx){
 const pair=[a,bx],counts=[0,0],common=new Set(a.w.present.filter(id=>bx.w.present.includes(id)));
 if(!common.size)return "";
 const rows=wins38().filter(x=>!x.win638.cancelled&&pair.some(o=>o.z.day===x.win638.date));
 const links=indexRead48([...new Set(pair.map(o=>o.z))],rows);
 for(const x of rows){
  const pid=actorRead48(x);
  if(!common.has(pid))continue;
  const hit=boundRead48(x,pid,links);
  if(!hit)continue;
  const i=pair.findIndex(o=>o.z.id===hit.z.id&&o.w.id===hit.w.id&&o.z.day===hit.z.day);
  if(i>=0)counts[i]++;
 }
 return counts[0]+counts[1]?'<div class="winsAB47">'+ic("win47")+'<strong>Fiches réussite liées</strong><b>A · '+counts[0]+'</b><b>B · '+counts[1]+'</b><small>Présents communs uniquement · hors compte des voix.</small></div>':"";
}
function comparePanel60(){
 const weeks=weekDates54(selectedDay),list=comparisonData60(),ready=list.filter(o=>o.ready),selected=pair60.map(key=>ready.find(o=>o.k===key)),[a,bx]=selected;
 const c=compareVoice60(a,bx),excluded=list.length-ready.length;
 const pickers=selected.map((o,i)=>b('<b>'+(i?"B":"A")+'</b><span>'+(o?esc(prettyDay(o.z.day).slice(0,5)+" · "+timeTxt(o.w.start)):"Choisir")+'</span>'+ic("next47")+(o?'<small>'+esc(o.w.activity||o.w.discipline||"Parole")+'</small>':""),"comparePick60:"+i,'class="pickAB47 '+(i?"rightAB47":"")+'" aria-label="Moment '+(i?"B":"A")+' · '+esc(o?compareLabel60(o):"Choisir une plage")+'" aria-haspopup="dialog"')).join("");
 let results="";
 if(c){
  const flags=[];
  for(const [j,o] of [a,bx].entries())if(["Avec interruptions","Très partielle"].includes(o.z.review79?.quality))flags.push("Suivi de la séance "+(j?"B":"A")+" · "+o.z.review79.quality);
  if(a.w.place!==bx.w.place||a.w.phase!==bx.w.phase)flags.push("Lieu ou phase différents");
  if(!a.w.discipline||!bx.w.discipline)flags.push("Matière non renseignée");
  else if(a.w.discipline!==bx.w.discipline)flags.push("Matières différentes");
  const da=a.w.end-a.w.start,db=bx.w.end-bx.w.start;
  if(Math.max(da,db)/Math.min(da,db)>1.25)flags.push("Durées différentes");
  if(c.aOnlyPresent||c.bOnlyPresent)flags.push("Présents différents · "+c.aOnlyPresent+" seulement en A et "+c.bOnlyPresent+" seulement en B");
  const facts=[["A et B",c.both],["A seul",c.aOnly],["B seul",c.bOnly],["Ni A ni B",c.neither]];
  const context=o=>esc([compareLabel60(o),o.w.groupName||"Classe entière",o.w.place,o.w.phase?PH[o.w.phase]:""].filter(Boolean).join(" · "));
  const notes=[a,bx].flatMap(({z,w},i)=>z.events.filter(e=>e.w===w.id&&e.kind==="note"&&!e.cancel&&e.note).map(e=>'<li><span>Moment '+(i?"B":"A")+' · '+esc(timeTxt(e.at))+'</span><span>'+esc(e.note)+'</span></li>'));
  const detail='<details class="infoAB47"><summary>Contexte des deux moments</summary><p><b>A</b> · '+context(a)+'</p><p><b>B</b> · '+context(bx)+'</p><p>Chaque élève présent aux deux moments compte une fois par moment où sa parole a été relevée. Les chiffres ne mesurent ni les apprentissages ni l’effet d’une méthode.</p></details>';
  results=(c.same?'<div class="read644"><strong>'+insight644(c)+'</strong><span class="captionAB47">Voix · '+c.same+' '+(c.same===1?'élève présent':'élèves présents')+' en A et B</span>'+
   abRow47("A",minute(da),c.both+c.aOnly,c.same)+abRow47("B",minute(db),c.both+c.bOnly,c.same)+
   '<div class="sumAB47" aria-hidden="true">'+facts.map(([t,n])=>'<i style="width:'+100*n/c.same+'%"></i>').join("")+'</div><div class="factsAB47">'+facts.map(([t,n])=>'<span>'+t+'<b>'+n+'</b></span>').join("")+'</div></div>':
   '<p class="report-caution">Aucun élève présent aux deux moments. Les voix ne sont pas comparables.</p>')+
   (flags.length?'<p class="report-caution">'+flags.map(esc).join(" · ")+'.</p>':"")+
   abLinked47(a,bx)+'<p class="captionAB47">Ces relevés de parole ne mesurent pas les apprentissages.</p>'+
   (notes.length?'<details class="infoAB47"><summary>Notes des deux moments · '+notes.length+'</summary><ul class="list compare-notes60">'+notes.join("")+'</ul></details>':"")+detail;
 }
 return '<div class="pairAB47"><div class="headAB47"><h2>Comparer</h2>'+b('<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5M17 3v5M3 11h18"/></svg>'+'<span>'+prettyDay(weeks.at(-1)).slice(0,5)+' – '+prettyDay(weeks[0]).slice(0,5)+'</span>',"compareDate60",'aria-label="Changer les dates · du '+prettyDay(weeks.at(-1))+' au '+prettyDay(weeks[0])+'" aria-haspopup="dialog"')+'</div>'+
  '<p class="captionAB47 focusAB47">Parole en direct · deux plages complètes · présents communs</p>'+scope714()+
  (ready.length<2?'<p class="report-caution">'+(ready.length===1?"Une seule plage de parole terminée.":"Aucune plage de parole terminée.")+' Change les dates pour en trouver deux.</p>':'<div class="pickersAB47">'+pickers+'</div>')+
  cards644(ready,c)+results+
  (excluded?'<p class="captionAB47">'+excluded+(excluded===1?" plage écartée":" plages écartées")+" · en cours, partielle ou sans durée.</p>":"")+'</div>';
}
function deferredOverlap56(items){
 const ends=new Map();
 for(const {d} of items){
  for(const [id] of d.values){
   const key=d.scene+"|"+id, prior=ends.get(key)||0;
   if(d.from<prior)return true;
   ends.set(key,Math.max(d.to,prior));
  }
 }
 return false;
}
function noteLine60(e,w,code){
 const ctx=[prettyDay(day(w.start)).slice(0,5),timeTxt(e.at),code,w.activity||w.discipline||"Observation",w.place].filter(Boolean).join(" · ");
 return '<li class="note-entry60"><details><summary><b>Note locale</b> · '+esc(ctx)+'</summary><p>'+esc(e.note||"Repère à compléter")+'</p></details></li>';
}
function focusLatest69(record){
 if(!record?.windows.length)return null;
 const ordered=record.windows.slice().sort((x,y)=>x.start-y.start), last=ordered.at(-1), chosen=[last];
 const signature=w=>[w.activity||"",w.discipline||"",w.place].join("|");
 for(let i=ordered.length-2;i>=0;i--){
  const w=ordered[i],following=chosen[0];
  if(signature(last)!==signature(w)||w.end===null||following.start-w.end>3*60000)break;
  chosen.unshift(w);
 }
 const w=chosen[0], ids=new Set(chosen.map(y=>y.id));
 return {label:(w.activity||w.discipline||"Dernière observation")+(last.end===null?" · En cours":""),record:{...record,windows:chosen,events:record.events.filter(e=>ids.has(e.w)),deferred:[]}};
}
function reportScope625(records,{group="",place="",title=""}={},now=Date.now()){
 const prefix=w=>(!group||reportCohortKey625(w)===group)&&(!place||w.place===place)&&(!title||w.activity===title);
 const base=records.map(z=>({...z,windows:z.windows.filter(prefix)}));
 const windows=base.flatMap(z=>z.windows).sort((a,b)=>a.start-b.start);
 const entries=base.flatMap(z=>{
  const byW=new Map(z.windows.map(w=>[w.id,w]));
  const codes=new Map(z.codes.map(c=>[c.id,c.name]));
  return z.events.flatMap(e=>byW.has(e.w)?[{e,w:byW.get(e.w),code:e.p===null?"Collectif":codes.get(e.p)||"Code historique"}]:[]);
 }).sort((a,b)=>a.e.at-b.e.at);
 return {base,windows,entries,summary:summarize(base,null,now)};
}
function recallAction626(record,d,p,n,code,restore){
 if(demoReport631||blocked)return "";
 const token=record.id+"~"+d.id+"~"+p+"~"+(restore?"restore":"remove");
 shownRecall626.set(token,{pack:{run:s.run,rev:s.rev,session:record.id,day:record.day,entry:d.id,pupil:p,value:n,restore},title:code,scene:obsName(d.scene),from:timeTxt(d.from),to:timeTxt(d.to)});
 return b(restore?"Rétablir":"Retirer…","showRecallEdit626:"+token,'class="chip" aria-label="'+esc((restore?"Rétablir":"Retirer")+" le relevé différé de "+code)+'" aria-haspopup="dialog"');
}

// Lien explicite ou parole identifiée. Une date seule ne suffit jamais à attribuer une séance.
function records47({from,to,one,session,focus,recent,sessions,place,group,title}){
 const rows=[],sides=[],missing=[],cancelled=[],groups=new Set(),activities=new Set(),reason48=new Map();
 const links=new Map(),sessionIndex=new Map(),winIndex=new Map();
 const notes=notesOf634().filter(x=>{const d=x.win638?.date||(K.includes(x.side642)?day(x.at):"");return d&&d>=from&&d<=to});
 const requested=new Set(notes.map(x=>x.win638?.event).filter(Boolean));
 // Une clé de parole ou de plage répétée dans deux séances n’est pas un lien univoque.
 function unique(map,k,v){map.set(k,map.has(k)?null:v)}
 for(const z of sessions){
  if(!z||z.day<from||z.day>to)continue;
  const windows=new Map(z.windows.map(w=>[w.id,w]));
  unique(sessionIndex,z.id,{z,windows});
  for(const w of z.windows)unique(winIndex,z.day+"|"+w.id,{z,w});
  if(requested.size)for(const e of z.events)if(requested.has(e.id)&&e.kind==="observation"&&windows.has(e.w)){
   unique(links,z.day+"|"+e.id+"|"+e.p,{z,w:windows.get(e.w),e});
  }
 }
 const target=sessionIndex.get(session)?.z;
 for(const x of notes){
  const r=x.win638,d=r?r.date:day(x.at),p=Number(x.links.find(t=>t.key.startsWith("eleve:"))?.key.slice(6));
  const sid0=r?.session47||x.session47,wid0=r?.window47||x.window47;
  const ref=r?.event?links.get(d+"|"+r.event+"|"+p):undefined;
  const anchored=sid0&&sessionIndex.get(sid0);
  const win=wid0?(anchored?{z:anchored.z,w:anchored.windows.get(wid0)}:!sid0?winIndex.get(d+"|"+wid0):undefined):undefined;
  const exact=ref||win,ctrl=exact?.w,sid=sid0||exact?.z.id,wid=wid0||ctrl?.id;
  // Éliminer les autres contextes connus avant de compter les contextes indéterminés.
  if((one||focus)&&sid&&sid!==session||focus&&wid&&!recent.has(wid))continue;
  if((one||focus)&&target&&target.day!==d)continue;
  // Une heure de saisie en différé ne dit rien du moment observé. En direct,
  // une heure extérieure permet d'exclure, jamais de rattacher une fiche.
  if((one||focus)&&target&&!sid&&!r?.late&&Number.isFinite(x.at)&&day(x.at)===d&&
    (x.at<target.start||target.end!=null&&x.at>target.end))continue;
  const conflict=!!(sid0&&ref&&ref.z.id!==sid0||wid0&&ref&&ref.w.id!==wid0||
    ctrl&&(!ctrl.present.includes(p)||ref&&ctrl.scene!=="parole")||anchored&&anchored.z.day!==d||
    win&&win.z.day!==d||wid0&&anchored&&!win?.w);
  const w=!conflict?ctrl:null,loc=w?.place||(r?r.place:x.place47),
   grp=w?reportCohortKey625(w):r?r.group:x.group47,act=w?w.activity:r?r.activity:x.activity47;
  const uncertain=[];
  if(one||focus){
   if(!session||!target)uncertain.push("Aucune séance sélectionnée");
   else if(conflict)uncertain.push("Liens à vérifier");
   else if(r?.event&&!ref)uncertain.push("Parole liée non identifiée");
   else if(!sid)uncertain.push("Séance non renseignée");
   else if(focus&&!wid)uncertain.push("Plage non renseignée");
  }else if((place||group||title)&&conflict)uncertain.push("Liens à vérifier");
  if(!uncertain.length&&!r?.cancelled&&!ref?.e.cancel){
   if(typeof grp==="string"&&grp)groups.add(grp);
   if(typeof act==="string"&&act)activities.add(act);
  }
  if(place&&loc&&place!==loc||group&&grp&&group!==grp||title&&act&&title!==act)continue;
  if(place&&!loc)uncertain.push("Lieu non renseigné");
  if(group&&!grp)uncertain.push("Groupe non renseigné");
  if(title&&!act)uncertain.push("Activité non renseignée");
  if(r?.cancelled||ref?.e.cancel){
   if(r&&!uncertain.length){cancelled.push(x);reason48.set(x.id,"Parole annulée")}
   continue
  }
  if(uncertain.length){missing.push(x);reason48.set(x.id,uncertain.join(" · "));continue}
  if(r)rows.push(x);else sides.push(x)
 }
 return {rows,sides,missing,cancelled,reason48,groups,activities,from,to,one,focus:!!focus,filtered:!!(place||group||title)}
}
// Une liste à la demande garde la synthèse légère, y compris avec un carnet chargé.
let pendingReview48=[];
function review48(items,scope47,kind){
 if(!items.length)return "";
 const one=items.length===1,spot=kind==="spot",voided=kind==="void",stamp=scope47.from===scope47.to?prettyDay(scope47.to):"la période";
 const head=spot?"Relevés ponctuels":voided?"Réussites · parole annulée":"Réussites à vérifier";
 const reasonSet=new Set(items.map(x=>scope47.reason48.get(x.id)));
 const reason=voided?"La parole associée a été annulée. Ces fiches restent dans le journal.":
   reasonSet.size===1&&reasonSet.has("Séance non renseignée")?"Le lien avec la séance manque.":
   reasonSet.size===1&&reasonSet.has("Parole liée non identifiée")?"La parole associée est introuvable.":
   scope47.filtered?"Le contexte ne permet pas de vérifier les filtres.":
   scope47.focus?"Le lien avec la dernière activité manque.":
   "Le lien avec la séance reste à vérifier.";
 const count=(one?"Voir ": "Voir les ")+(one?(spot?"le relevé":"la fiche"):items.length+(spot?" relevés":" fiches"));
 const list=items.slice().sort((x,y)=>(y.win638?.date||day(y.at)).localeCompare(x.win638?.date||day(x.at))||y.at-x.at);
 const i=pendingReview48.push({list,kind,reason:scope47.reason48,page:0})-1;
 const dayLink=scope47.from===scope47.to&&!voided&&!demoReport631?b("Voir le "+stamp+" sans filtre","showWinDay47:"+scope47.to,'class="dayReview48"'):"";
 return '<section class="review48 '+(spot?'spot48':'')+'"><strong>'+head+'</strong><p>'+reason+'</p><details data-review48="'+i+'"><summary>'+count+'</summary>'+
 (!voided?'<small>'+esc(stamp)+' · Ces fiches restent dans leur journée, hors des totaux affichés.</small>':"")+
 dayLink+'<div class="detailList48"></div></details></section>'
}
function fillReview48(details){
 const ref=pendingReview48[Number(details.dataset.review48)];
 if(!ref||!details.isConnected)return;
 const box=details.querySelector(".detailList48");
 if(!box)return;
 box.querySelector("[data-more48]")?.remove();
 const entries=ref.list.slice(ref.page,ref.page+12);
 ref.page+=entries.length;
 const html=entries.map(x=>{
  const r=x.win638,p=x.links.find(l=>l.key.startsWith("eleve:")),who=p?noteCaption634(p):"Classe";
  const title=r?r.criterion||"Réussite libre":obsName(x.side642);
  const when=prettyDay(r?.date||day(x.at))+(r?.late?" · Différé":" · "+timeTxt(x.at)+" · Direct");
  const amount=!r?"":r.qual?"Repère qualitatif":r.tries?r.n+" sur "+r.tries:r.n+" réussite"+(r.n>1?"s":"");
  const context=[amount,r?.help,r?.intent,r?.activity||x.activity47].filter(Boolean).join(" · ");
  const info='<strong>'+esc(who+" · "+title)+'</strong><small>'+esc(when)+'</small>'+(context?'<small>'+esc(context)+'</small>':"")+
    '<span>'+esc(ref.reason.get(x.id)||"Contexte à vérifier")+'</span>';
  const open=!demoReport631&&ref.kind!=="void"&&(!r||p&&byId(Number(p.key.slice(6))));
  const memo=x.text&&x.text!==title&&x.text!=="Réussite observée"?'<p>'+esc(x.text)+'</p>':"";
  return '<div class="reviewItem48">'+info+memo+(open?b(r?"Ouvrir la fiche":"Ouvrir le relevé",(r?"openWin47:":"openSide48:")+x.id,'class="chip"'):"")+'</div>'
 }).join("");
 const n=ref.list.length-ref.page;
 box.insertAdjacentHTML("beforeend",html+(n>0?'<button type="button" data-more48>Voir la suite · '+n+'</button>':""))
}
document.addEventListener("toggle",e=>{
 const t=e.target;if(t?.matches?.("details[data-review48]")&&t.open&&!t.querySelector(".reviewItem48"))fillReview48(t)
},true);
document.addEventListener("click",e=>{
 const more=e.target.closest?.("[data-more48]");if(!more)return;
 const t=more.closest("details[data-review48]");if(t)fillReview48(t)
});
function mixes47(records,id,detail){
 const wings=[false,true].map(late=>records.filter(x=>!!x.win638.late===late));
 const who=x=>noteCaption634(x.links[0]);
 const splits=[
 ["crit","Critère",x=>x.win638.criterion||"Libre"],
 ...(id?[]:[["who","Élève",x=>x.links[0].key]]),
 ["date","Date",x=>x.win638.date],
 ["support","Appui",x=>x.win638.help||"Non précisé"],
 ["aim","Intention",x=>x.win638.intent||"Non précisée"]
 ];
 let serial=0;
 const groups=splits.map(([key,label,val])=>{
  const series=new Map();
  for(const x of records){
   const term=val(x);
   if(!series.has(term))series.set(term,{tag:key==="date"?prettyDay(term):key==="who"?who(x):term,parts:[0,0],code:term});
   series.get(term).parts[x.win638.late?1:0]++
  }
  const sets=[...series.values()].sort((a,b)=>key==="date"?b.code.localeCompare(a.code):key==="who"?collate.compare(a.tag,b.tag):Math.max(...b.parts)-Math.max(...a.parts)||collate.compare(a.tag,b.tag));
  const top=Math.max(1,...sets.map(z=>Math.max(...z.parts)));
  const lines=sets.map(z=>'<div class="mixLine47"><strong>'+esc(z.tag)+'</strong>'+z.parts.map((n,i)=>wings[i].length?'<div class="mixSide47 modeInk47'+i+'" aria-label="'+esc((i?"Différé":"Direct")+" · "+n+" fiche"+(n===1?"":"s"))+'"><i><em style="width:'+100*n/top+'%"></em></i><b>'+n+'</b></div>':"").join("")+'</div>');
  return '<div class="mixBox47" data-mix47="'+key+'"'+(key===(id&&profilePane69==="evolution"?"date":"crit")?"":" hidden")+'>'+lines.slice(0,8).join("")+(lines.length>8?'<details><summary>Voir les '+(lines.length-8)+' autres</summary>'+lines.slice(8).join("")+'</details>':"")+'</div>'
 }).join("");
 const key=id&&profilePane69==="evolution"?"date":"crit";
 const tabs=splits.map(([k,label])=>'<button type="button" data-switch47="'+k+'" aria-pressed="'+(k===key)+'">'+label+'</button>').join("");
 const badges=wings.map((rows,i)=>rows.length?'<b class="modeInk47'+i+'">'+ic(i?"clock":"play")+(i?"Différé":"Direct")+'</b>':"").join("");
 const list=records.slice().sort((x,y)=>y.win638.date.localeCompare(x.win638.date)||y.at-x.at).map(x=>{
  const r=x.win638,msg=r.qual?"Repère qualitatif":r.tries?r.n+" sur "+r.tries:r.n+" réussite"+(r.n>1?"s":"");
  const side=[prettyDay(r.date).slice(0,5),r.late?"Différé":"Direct",msg,r.help,r.intent,r.pin?"À reprendre":""].filter(Boolean).join(" · ");
  const head='<strong>'+esc((id?"":who(x)+" · ")+(r.criterion||"Libre"))+'</strong><small>'+esc(side)+'</small>';
  return demoReport631?'<div class="recentWin47">'+head+'</div>':b(head,"openWin47:"+x.id,'class="recentWin47"')
 });
 return '<details class="mix47" '+(detail?"open":"")+'><summary>Répartition des fiches</summary><div class="tabMix47">'+tabs+'</div><div class="keysMix47">'+badges+'</div>'+groups+'<small>Barres en nombre de fiches. Une fiche peut décrire plusieurs essais.</small></details>'+
 '<details class="archivesWin47"><summary>Fiches · '+records.length+'</summary>'+list.slice(0,12).join("")+(list.length>12?'<details><summary>Toutes les autres</summary>'+list.slice(12).join("")+'</details>':"")+'</details>'
}
function tiles47(x,observed){
 return '<div class="tinyK47" role="group" aria-label="Relevés en direct et durées observées">'+K.map((k,i)=>'<div class="metric47 kind47'+i+(!observed[k]?' blank47':'')+'"><div>'+ic(["speech","palm47","bell"][i])+' '+esc(obsName(k))+'</div><strong>'+(observed[k]?x.events[k]:"—")+'</strong><small>'+(observed[k]?esc(minute(x.ms[k])):"Non observé")+'</small></div>').join("")+'</div>'
}
function frequency47(eligible,entries){
 if(!eligible.size)return "";
 const per=new Map([...eligible].map(id=>[id,0]));
 for(const {e,w} of entries)if(w.scene==="parole"&&e.kind==="observation"&&!e.cancel&&per.has(e.p))per.set(e.p,per.get(e.p)+1);
 const buckets=[0,0,0,0,0,0];
 for(const c of per.values())buckets[Math.min(c,5)]++;
 const top=Math.max(...buckets);
 return '<div class="freq47"><div><strong>Prises de parole relevées</strong><small>Nombre d’élèves</small></div><div class="sticks47">'+buckets.map((n,i)=>'<span class="stick47" aria-label="'+n+(n===1?' élève, ':' élèves, ')+i+(i===5?" ou plus":"")+(i===1?' prise':' prises')+' de parole"><span><b>'+n+'</b><i style="height:'+(n*47/top)+'px"></i></span><em>'+i+(i===5?"+":"")+'</em></span>').join("")+'</div></div>'
}

function attention46(base,windows,entries,wins47){
 const rows=new Map();
 for(const z of base)for(const p of z.codes)rows.set(p.id,{label:p.name,h:[0,0,0],ms:[0,0,0],win:[0,0]});
 const valid=new Set(windows.filter(w=>K.includes(w.scene)&&!w.partial&&!w.interrupted60&&w.end!==null&&w.end>w.start));
 for(const w of valid)for(const id of w.present){const row=rows.get(id);if(row)row.ms[K.indexOf(w.scene)]+=w.end-w.start}
 let collective=0;
 for(const {e,w} of entries){
 if(e.cancel||e.kind!=="observation"||!valid.has(w))continue;
 if(e.p===null){collective++;continue}
 const row=rows.get(e.p);if(row&&w.present.includes(e.p))row.h[K.indexOf(w.scene)]++
 }
 for(const x of wins47){
 const r=x.win638;
 const row=rows.get(Number(x.links[0].key.slice(6)));
 if(row)row.win[r.late?1:0]++
 }
 const all=[...rows.values()].sort((a,b)=>collate.compare(a.label,b.label)),eligible=all.filter(r=>r.ms.some(Boolean));
 const reached=eligible.filter(r=>r.h.some(Boolean)),zero=eligible.filter(r=>!r.h.some(Boolean)),none=all.filter(r=>!r.ms.some(Boolean));
 const info=(list)=>list.map(r=>esc(r.label)).join(" · ");
 const omitted=windows.length-valid.size;
 const only=eligible.filter(r=>r.ms.every(Boolean)&&r.h[2]&&!r.h[0]&&!r.h[1]);
 const cover=K.map((k,i)=>{
 const seen=all.filter(r=>r.ms[i]),tag=seen.filter(r=>r.h[i]),blank=seen.filter(r=>!r.h[i]);
 return '<details class="cov46" style="--ink46:'+color(k)+'"><summary>'+esc(obsName(k))+'<b>'+(seen.length?tag.length+' / '+seen.length:"—")+'</b><i><em style="width:'+(seen.length?100*tag.length/seen.length:0)+'%"></em></i></summary>'+(seen.length?(blank.length?'Présents sans relevé individuel · '+info(blank):'Chaque présent a au moins un relevé.'):'Aucune plage complète.')+'</details>'
 }).join("");
 const peak=K.map((_,i)=>Math.max(1,...all.map(r=>r.h[i])));
 const lines=all.map(r=>'<details class="line46"><summary><b>'+esc(r.label)+'</b>'+K.map((k,i)=>'<span style="--ink46:'+color(k)+';--pct46:'+100*r.h[i]/peak[i]+'%">'+(r.ms[i]?r.h[i]:"—")+'</span>').join("")+'</summary>'+K.map((k,i)=>esc(obsName(k))+' · '+(r.ms[i]?r.h[i]+' en '+Math.floor(r.ms[i]/60000)+' min '+Math.floor(r.ms[i]/1000%60)+' s':'hors observation')).join('<br>')+(r.win.some(Boolean)?'<br>Fiches réussite · '+r.win[0]+' direct, '+r.win[1]+' différé':'')+'</details>').join("");
 return '<details class="attention46"><summary>Relevés individuels · plages complètes<div class="fineBar47" aria-hidden="true"><i style="width:'+(eligible.length?100*reached.length/eligible.length:0)+'%"></i></div><small>'+(eligible.length?reached.length+' / '+eligible.length+' avec un relevé individuel':'Aucune plage complète')+'</small></summary>'+
 '<small>Direct · '+valid.size+' plages complètes</small>'+
 (zero.length?'<p class="zero46"><b>Présents sans relevé individuel</b><br>'+info(zero)+'</p>':"")+cover+(only.length?'<p class="zero46"><b>Uniquement des rappels relevés</b><br>'+info(only)+'<br>Présents dans les trois types de plages. Une occasion de rechercher aussi une prise de parole.</p>':"")+
 '<details><summary>Lire les chiffres</summary><p>Un élève compte une fois dans le total. Ouvre sa ligne pour voir les durées. Les barres se comparent dans chaque colonne.</p></details><div class="key46"><b>Code</b><b>Parole</b><b>Aide</b><b>Rappel</b></div>'+lines+
 '<details><summary>Périmètre et limites</summary><p>0 · présent sans relevé. — · aucune présence observée dans cette catégorie.</p>'+(none.length?'<p>Hors des plages retenues · '+info(none)+'</p>':"")+
 '<p>Exclus · '+omitted+' plages en cours, partielles, interrompues ou sans durée et '+collective+' relevés collectifs dans les plages retenues. Les saisies différées, ponctuelles et les réussites restent séparées.</p>'+
 (wins47.length?'<p>Fiches de réussite de la sélection, à part des trois compteurs. Une fiche peut décrire plusieurs essais.</p>':'')+
 '<p>Ces chiffres décrivent les interactions notées. Ils ne mesurent ni le temps consacré à un élève ni ses besoins.</p></details></details>'
}

function criteria711(onlyLate=false,groupName=""){
 const place=!onlyLate&&filter?(filter==="autre"?"Sortie / autre":places63[filter]||filter):"";
 return [groupName,place,activityFilter].filter(Boolean).join(" · ");
}
// Un bilan peut retenir une partie de séance. La réflexion reste attachée à
// son archive d’origine, jamais à une date seule, un élève ou un créneau.
function reading711(base,onlyLate=false){
 const records=base.filter(z=>onlyLate?z.deferred?.length:z.windows.length);
 if(!records.length)return "";
 const names=new Map(),present=new Set(),planned=new Set(),cohorts=new Map();
 let completeRoster=true,partial=false,live=false,interrupted=false;
 for(const z of records){
  for(const c of z.codes)names.set(c.id,c.name);
  if(!onlyLate)for(const w of z.windows){
   cohorts.set(reportCohortKey625(w),w.groupName||(windowCohort(w)==="tous"?"Toute la classe":"Groupe"));
   const expected=w.planned48||(w.cohortId==="tous"?z.codes.map(c=>c.id):null);
   if(expected)for(const p of expected)planned.add(p);else completeRoster=false;
   for(const p of w.present)present.add(p);
   partial||=w.partial||w.interrupted60;
   interrupted||=w.interrupted60;
   live||=w.end===null;
  }
 }
 const absent=completeRoster?[...planned].filter(id=>!present.has(id)).map(id=>names.get(id)):[], n=present.size;
 const contexts=[...cohorts.values()];
 const context=onlyLate?"Différé":(contexts.length===1?contexts[0]:contexts.length+" groupes")+" · "+
   (n?n+" présent"+(n===1?"":"s"):"Aucun présent")+(absent.length?" sur "+planned.size:"");
 const labels=new Map(),texts=[];
 for(const z of records){
  const r=z.review79,q=r?.quality||"Non renseignée";
  labels.set(q,1+(labels.get(q)||0));
  const body=(r?.notes||[]).map((text,i)=>text?'<p><b>'+prompts79()[i]+'</b><br>'+esc(text)+'</p>':"").join("");
  if(body||records.length>1&&r?.quality){
   const title=esc(prettyDay(z.day)+" · "+timeTxt(z.start)+" · "+q);
   texts.push(body&&records.length>1?'<details><summary>'+title+' · Réflexion</summary>'+body+'</details>':'<div><b>'+title+'</b>'+body+'</div>');
  }
 }
 const quality=records.length===1?(records[0].end===null?"Séance non clôturée":"Qualité déclarée · "+labels.keys().next().value):
  records.length+" séances · "+[...labels].map(([q,n])=>q+" ("+n+")").join(" · ");
 const more=(absent.length?'<p>Absents sur les plages retenues · '+esc(absent.join(" · "))+'</p>':"")+
   (texts.length?'<p>Appréciation de la séance entière. Les filtres limitent les chiffres.</p>'+texts.reverse().join(""):"")+
   (onlyLate?"":'<p>0 indique une présence sans relevé de ce type. Un tiret indique une absence de suivi. Une trace manquante ne permet pas de conclure sur la participation.</p>');
 const selected=criteria711(onlyLate);
 const head='<strong>'+esc(context)+'</strong>'+(selected?'<span>Filtré · '+esc(selected)+'</span>':"")+'<span class="ixQuality">'+esc(quality)+'</span>'+
   (partial||live?'<span>'+[partial?"Plage partielle":null,interrupted?"interruption technique":null,live?"Direct en cours":null].filter(Boolean).join(" · ")+'</span>':"");
 const label=texts.length?(records.some(z=>z.review79?.notes.some(Boolean))?(records.length===1?"Lire la réflexion":"Lire les réflexions"):"Détail par séance"):"Lire les chiffres";
 if(reportView==="synthese"&&!onlyLate){
  const restricted=records.some(z=>["Avec interruptions","Très partielle"].includes(z.review79?.quality));
  const partCount=partial?records.reduce((n,z)=>n+z.windows.filter(w=>w.partial||w.interrupted60).length,0):0;
  const caution=[partCount?partCount+(partCount===1?" plage partielle":" plages partielles"):"",interrupted?"Interruption":"",live?"En cours":"",restricted?"Suivi incomplet":""].filter(Boolean).join(" · ");
  const short=[records.length+(records.length>1?" séances":" séance"),contexts.length===1?contexts[0]:contexts.length+" groupes",selected].filter(Boolean).join(" · ");
  const note=partial?'<p>Le relevé peut être incomplet.'+(interrupted?' Après interruption, la durée s’arrête à la dernière trace disponible. La fin est inconnue.':'')+'</p>':"";
  return '<details class="context715"><summary>'+esc(short)+(caution?'<b>'+esc(caution)+'</b>':"")+'</summary><div class="reading711">'+head+note+'<p>'+label+'</p>'+more+'</div></details>';
 }
 return more?'<details class="reading711"><summary>'+head+'<b>'+label+'</b></summary>'+more+'</details>':'<div class="reading711">'+head+'</div>';
}
function bilan(){
 radarEvidenceCache=null;shownRecall626.clear();
 const wide=range69&&rangeViews69.includes(reportView);
 const ranged=wide?[...rangePast69,...(s.live&&s.live.day>=range69.from&&s.live.day<=range69.to?[s.live]:[])]:null;
 const dated=[...past.filter(z=>z.day===selectedDay),...(s.live?.day===selectedDay?[s.live]:[])].sort((a,b)=>b.start-a.start);
 const choose634=scope==="seance"&&archiveSession&&reportSession===null&&dated.length>1&&!latestFocus69&&!range69&&!["compare60","week68"].includes(reportView);
 const single=archiveSession?(reportSession?dated.find(z=>z.id===reportSession):choose634?null:dated[0]):s.live;
 const focused=latestFocus69&&["synthese","graph","tableau","journal","replay","profil"].includes(reportView)?focusLatest69(single):null;
 const replayWithin=reportView==="replay"&&range69?[...rangePast69,...(s.live&&s.live.day>=range69.from&&s.live.day<=range69.to?[s.live]:[])].filter(z=>z.windows.length):null;
 const replayDates=replayWithin?[...new Set(replayWithin.map(z=>z.day))].sort().reverse():null;
 const replayAnchor=replayDates?.includes(replayDay610)?replayDay610:replayDates?.[0];
 const profileDays=reportView==="profil"&&profileWeek&&scope!=="seance"?weekDates54(selectedDay):null;
 const profileSource=reportView==="profil"?(focused?[focused.record]:ranged||(profileDays?[...(profilePastDay===selectedDay?profilePast:[]),...(s.live&&profileDays.includes(s.live.day)?[s.live]:[])]:scope==="seance"?(single?[single]:[]):dated)):null;
 const wb715=reportView==="week68"?weekBounds68(selectedDay):reportView==="compare60"?{start:weekDates54(selectedDay).at(-1),end:selectedDay}:null;
 const weekSource715=wb715?[...(profilePastDay===wb715.end?profilePast:[]),s.live].filter(z=>z&&z.day>=wb715.start&&z.day<=wb715.end):null;
 const a=reportRecords630(weekSource715||profileSource||replayWithin?.filter(z=>z.day===replayAnchor)||ranged||(focused?[focused.record]:scope==="seance"?(single?[single]:[]):dated));
 const dateEnd47=wb715?wb715.end:wide?range69.to:scope==="seance"?single?.day||(archiveSession?selectedDay:day()):selectedDay;
 const dateStart47=wb715?wb715.start:wide?range69.from:profileDays?profileDays.slice().sort()[0]:dateEnd47;
 pendingReview48=[];
 const scope47=records47({
  from:dateStart47,to:dateEnd47,one:!wide&&scope==="seance",session:single?.id,focus:focused,
  recent:focused?new Set(focused.record.windows.map(w=>w.id)):null,sessions:(!wide&&(focused||scope==="seance")&&single)?[single,...dated.filter(z=>z.id!==single.id&&z.day===single.day)]:a,
  place:reportView==="deferred"?"":filter,group:reportView==="deferred"?"":filterGroup,title:activityFilter
 });
 const groupNames=new Map(),groupAliases=new Map();
 const pickerWindows715=z=>wb715?z.windows.filter(w=>w.scene==="parole"&&(reportView!=="week68"||w.phase===1)):z.windows;
 for(const w of a.flatMap(pickerWindows715).sort((a,b)=>a.start-b.start)){
  const id=reportCohortKey625(w),name=id==="tous"?"Toute la classe":w.groupName||id;
  groupNames.set(id,name);
  const names=groupAliases.get(id)||new Set();names.add(name);groupAliases.set(id,names);
 }
 if(!wb715)for(const k of scope47.groups)if(!groupNames.has(k))groupNames.set(k,k==="tous"?"Toute la classe":groupList(s).find(g=>g.id===k)?.name||(/^(CE1|CE2)$/.test(k)?k:"Ancien groupe"));
 if(filterGroup&&!groupNames.has(filterGroup))groupNames.set(filterGroup,"Groupe absent de la période");
 const titles=[...groupNames.values()];let occurrence=new Map();
 // Le focus sur la dernière activité exclut les totaux sans chronologie.
 // Le lien vers le différé annonce la séance entière, sans les agréger au direct.
 const deferred=(focused&&single?[single]:a).flatMap(z=>(z.deferred||[]).map(d=>({d,record:z,codes:new Map(z.codes.map(c=>[c.id,c.name]))}))).sort((a,b)=>a.d.from-b.d.from);
 const activities=[...new Set(a.flatMap(x=>reportView==="deferred"?[...(x.deferred||[]).map(d=>d.activity),...(x.recallVoids626||[]).map(q=>q.entry.activity)]:pickerWindows715(x).map(w=>w.activity)).filter(Boolean))].sort(collate.compare);
 if(!wb715)for(const k of scope47.activities)if(!activities.includes(k))activities.push(k);
 if(activityFilter&&!activities.includes(activityFilter))activities.push(activityFilter);
 const filteredDeferred=deferred.filter(({d})=>!activityFilter||d.activity===activityFilter);
 const now=Date.now(),{base,windows,entries,summary:x}=reportScope625(a,{group:filterGroup,place:filter,title:activityFilter},now);
 const checkDays630=reportView==="week68"?weekDates54(weekBounds68(selectedDay).end):reportView==="compare60"?weekDates54(selectedDay):profileDays;
 const gaps625=(s.archiveGaps621||[]).filter(g=>wide?g.day>=range69.from&&g.day<=range69.to:checkDays630?checkDays630.includes(g.day):g.day===(replayAnchor||(scope==="seance"?single?.day:null)||selectedDay));
 const partial625=gaps625.length?'<p class="notice archive-gap621" role="status">Archives manquantes : cette vue ne montre que les données récupérées.</p>':"";


 function success640(id=null,detail=false,lateOnly=false){
  const keep=x=>(!lateOnly||x.win638?.late)&&(!id||x.links.some(l=>l.key==="eleve:"+id));
  const records=scope47.rows.filter(keep),side=starLens47?[]:scope47.sides.filter(keep);
  const hidden=scope47.missing.filter(x=>(!starLens47||x.win638)&&keep(x)),dropped=scope47.cancelled.filter(keep);
  const period=scope47.focus?"Dernière activité":scope47.one?"Séance":scope47.from===scope47.to?prettyDay(scope47.to):prettyDay(scope47.from).slice(0,5)+" – "+prettyDay(scope47.to).slice(0,5);
  const extra=side.length?bars640("Relevés ponctuels · "+period,K.map(k=>[obsName(k),side.filter(x=>x.side642===k).length,"",color(k)]).filter(r=>r[1])):"";
  const apart=review48(hidden.filter(x=>x.win638),scope47,"win")+review48(hidden.filter(x=>!x.win638),scope47,"spot");
  const omitted=review48(dropped,scope47,"void");
  if(!records.length)return extra+(lateOnly&&!apart&&!omitted?"":'<div class="wins640">'+
    (hidden.some(x=>x.win638)||dropped.length?"":'<small class="emptyWins">Réussites · '+esc(period)+' · aucune fiche pour cette sélection</small>')+apart+omitted+'</div>');
  const codes=new Set(records.map(x=>x.links[0].key)),pinned=records.filter(x=>x.win638.pin).length;
  let stats="",bars="",foot="";
  for(const late of [false,true]){
   const batch=records.filter(x=>!!x.win638.late===late);
   if(!batch.length)continue;
   const data=batch.map(x=>x.win638),kind=late?"Différé":"Direct";
   const counts=data.filter(r=>!r.qual),qual=data.length-counts.length,total=counts.reduce((sum,r)=>sum+Number(r.n),0);
   const attempts=counts.length&&counts.every(r=>Number(r.tries)>0)?counts.reduce((sum,r)=>sum+Number(r.tries),0):0;
   stats+='<div class="mode47 '+(late?'after47':'')+'"><span>'+kind+'</span>'+(counts.length?'<b>'+total+'</b>'+(attempts?'<small>sur '+attempts+' essais</small><span class="fineBar47"><i style="width:'+100*total/attempts+'%"></i></span>':'<small>réussite'+(total>1?'s':'')+'</small>'):"")+(qual?'<small>'+(counts.length?"":ic("pin47"))+qual+' repère'+(qual>1?'s':'')+' qualitatif'+(qual>1?'s':'')+'</small>':"")+'</div>';
  }
  return extra+'<section class="wins640 winPanel47"><header><b>'+ic("win47")+' Réussites</b><small>'+esc(period)+(scope47.filtered?' · filtré':'')+'</small></header><div class="numbers47">'+stats+'</div>'+
   '<small>'+[id?"":codes.size+" élève"+(codes.size>1?"s":""),pinned?pinned+" à reprendre":""].filter(Boolean).join(" · ")+'</small>'+
   mixes47(records,id,detail)+apart+omitted+'</section>';
 }
 const observed=Object.fromEntries(K.map(k=>[k,x.events[k]>0||windows.some(w=>w.scene===k&&w.present.length>0)]));
 const paroleWindows=windows.filter(w=>w.scene==="parole"), eligible=new Set(paroleWindows.flatMap(w=>w.present));
 const dayOptions=[...new Set([day(),s.live?.day,...days,...winDays47(),selectedDay].filter(Boolean))].sort().reverse();
 const viewBtns=[...orderBilan610(),"week68","explore612"].map(k=>[k,bilanNames610[k]+(k==="deferred"&&filteredDeferred.length?" · "+filteredDeferred.length:"")])
  .map(([k,n])=>b(ic(({synthese:"overview",graph:"bilan",tableau:"grid",journal:"journal",replay:"play",profil:"radar",compare60:"overview",week68:"speech",deferred:"clock",explore612:"overview"})[k])+'<span class="report-label">'+esc(n)+'</span>',"report:"+k,'aria-pressed="'+(reportView===k)+'" aria-label="'+esc(n)+'" title="'+esc(n)+'" data-report-view610')).join("");
 const all='<option value="">Tous les lieux</option>'+L.map(k=>'<option value="'+k+'" '+(filter===k?'selected':'')+'>'+esc(k==="autre"?"Sortie / autre":places63[k]||k)+'</option>').join("");
 const grp=[...groupNames].map(([k,name])=>{
   const index=(occurrence.get(name)||0)+1;occurrence.set(name,index);
   const detail=k.startsWith("ancien:")?" · avant mise à jour":(groupAliases.get(k)?.size||0)>1?" · nom modifié":titles.filter(n=>n===name).length>1?" · profil "+index:"";
   return '<option value="'+esc(k)+'" '+(filterGroup===k?'selected':'')+'>'+esc(name+detail)+'</option>';
  }).join("");
 const reading=pending?.type==="day";
 const dateList=dayOptions.map(d=>'<option value="'+esc(d)+'" '+((scope==="jour"||archiveSession)&&d===selectedDay?'selected':'')+'>'+prettyDay(d)+'</option>').join("");
 const sessionList=(choose634?'<option value="" selected disabled>Choisir une séance</option>':"")+dated.map(z=>{const names=[...new Set([...z.windows.map(w=>w.activity),...(z.deferred||[]).map(d=>d.activity)].filter(Boolean))];return '<option value="'+esc(z.id)+'" '+(archiveSession&&single?.id===z.id?'selected':'')+'>'+esc(timeTxt(z.start)+(z.end===null?' · en cours':'')+(names.length===1?' · '+names[0]:''))+'</option>';}).join("");
 const period='<section class="panel report-head">'+(focused?'<p class="muted">Dernière activité seulement. Touche « Séance » pour voir la séance entière.</p>':'')+'<div class="report-scope">' +b("Séance","scope:seance",'aria-pressed="'+(scope==="seance"&&!focused)+'"')+b("Journée","scope:jour",'aria-pressed="'+(scope==="jour"&&!range69&&!profileDays)+'"')+
 '</div><div class="report-period-selects'+(scope==="seance"&&archiveSession&&!reading&&!dayError&&dated.length>1?'':' single-selector')+'"><select aria-label="Jour du bilan" data-change="day">'+(scope==="seance"?'<option value="">Séance actuelle</option>':"")+dateList+'</select>'+
 (scope==="seance"&&archiveSession&&!reading&&!dayError&&dated.length>1?'<select aria-label="Séance du jour" data-change="reportSession">'+sessionList+'</select>':"")+'</div>'+
 (reading?'<p id="periodWaiting634" class="muted" role="status">Lecture en cours…</p>':"")+'</section>';
 const activeFilters=!!(reportView==="deferred"?activityFilter:filter||filterGroup||activityFilter);
 const fields='<div class="report-filters">'+(reportView==="deferred"?'':'<label>Lieu<select data-change="filter" aria-label="Filtrer par lieu">'+all+'</select></label>')+(reportView!=="deferred"&&(groupNames.size>1||filterGroup)?'<label>Groupe observé<select data-change="filterGroup" aria-label="Groupe observé"><option value="">Tous les groupes observés</option>'+grp+'</select></label><small>Seuls les moments menés avec le groupe choisi sont retenus. Pour les niveaux en classe entière, ouvre « Élèves et niveaux » dans la synthèse.</small>':'')+
 (activities.length?'<label>Intitulé de séance<select data-change="activityFilter" aria-label="Filtrer par séance"><option value="">Tous les intitulés</option>'+activities.map(n=>'<option value="'+esc(n)+'" '+(activityFilter===n?"selected":"")+'>'+esc(n)+'</option>').join("")+'</select></label>':"")+
 '</div>';
 const more=reportView==="deferred"&&!activities.length?"":'<section class="panel report-head"><details class="report-details" '+(activeFilters?'open':'')+'><summary>Filtres'+(activeFilters?' · actifs':'')+'</summary>' +fields+'</details></section>';
 const viewName=({synthese:"Synthèse",graph:"Graphiques",tableau:"Tableau",journal:"Journal",replay:"Replay",profil:"Par élève",compare60:"Comparer",week68:"Semaine",deferred:"Différé",explore612:"À explorer"})[reportView];
 
 const context=replayWithin?(replayAnchor?"Replay · "+prettyDay(replayAnchor).slice(0,5):"Replay · aucune journée"):focused?prettyDay(single.day).slice(0,5)+" · "+focused.label:wide?range69.label+" · "+prettyDay(range69.from).slice(0,5)+"–"+prettyDay(range69.to).slice(0,5):reportView==="profil"?(scope==="seance"?(archiveSession?"Séance · "+(single?timeTxt(single.start)+" · ":""):"Séance actuelle · "):profileWeek?"7 j · ":selectedDay===day()?"Aujourd’hui · ":selectedDay===pastDay59()?"Hier · ":"Jour · ")+prettyDay(selectedDay).slice(0,5):scope==="jour"?"Journée · "+prettyDay(selectedDay):archiveSession?"Séance · "+prettyDay(selectedDay)+(single?" · "+timeTxt(single.start):""):"Séance actuelle";
 const enabled715=more&&!profileReturn;
 const count715=(reportView==="deferred"?[activityFilter]:[filter,filterGroup,activityFilter]).filter(Boolean).length;
 const filterAction715=enabled715?b('Filtres'+(count715?' · '+count715:''),"reportPeriod:filters715",'class="filters715" aria-haspopup="dialog" aria-expanded="'+!!modal?.filters715+'" data-active="'+!!count715+'"'):"";
 reportPickers={period,more,fields,activeFilters,views:'<div class="report-switch fixed-views" role="group" aria-label="Forme du bilan">'+viewBtns+'</div>'+(!demoReport631?b("Réorganiser les vues…","bilanReorder610",'class="chip"'):'')};
 const back=profileReturn?b('‹ '+(profileReturn.modal?'Fiche':'Élèves'),'profileReturn','class="chip profile-back" aria-label="'+(profileReturn.modal?'Retour à la fiche':'Retour aux élèves')+'"'):"";
 // Le rail garde les actions de secours pendant le chargement ou le choix de séance.
 const inline716=reportView==="synthese"&&BOOT.native&&!starLens47&&!demoReport631&&!choose634&&!reading&&!dayError;
 const journal716=(!starLens47&&!profileReturn?b(ic("journal")+" Journal","railReport624:journal",'class="ixOpenLog" aria-label="Ouvrir le journal du bilan"'):"");
 const wins716=b(ic(starLens47?"overview":"win47")+(starLens47?"Vue d’ensemble":"Réussites"),"lens47",'aria-pressed="'+starLens47+'"');
 const follow716=b(ic("pin47")+" Suivi à faire","suite45",'aria-label="Suivi à faire · préparer la prochaine séance"');
 const head=reportStrip711()+(BOOT.native&&!demoReport631?'<div class="railViews47">':"")+(reportView==="synthese"&&!demoReport631&&!inline716?'<div class="suite45 splitLens47">'+journal716+wins716+follow716+'</div>':"")+(demoReport631?guideShell631():BOOT.native?'':'<div class="demo-entry631">'+b(navMark("flask","Essai fictif de démonstration"),"openReportDemo631")+'</div>')+'<div class="report-context'+(enabled715?" hasFilters715":"")+(profileReturn?' with-profile-return':'')+'">'+back+(["compare60","week68"].includes(reportView)?'<div class="profile-context59">'+(reportView==="profil"?"Profil par matière":reportView==="week68"?"Mises en commun":"Deux moments")+"</div>":b(disclosure(esc(context)+(activeFilters&&!enabled715?' <span class="report-filtered">Filtré</span>':'')),"reportPeriod",'aria-haspopup="dialog" aria-expanded="'+(modal?.type==="reportPeriod"&&!modal.filters715)+'" aria-label="Période et filtres : '+esc(context)+(activeFilters?' ; filtres actifs':'')+'"'))+filterAction715+b(ic("layers")+'<span class="views-full624"><span class="views-prefix624" aria-hidden="true">Vues · </span>'+esc(viewName)+'</span><span class="viewArrow715" aria-hidden="true">⌄</span><span class="views-more624">Autres vues'+(["synthese","profil","graph","journal"].includes(reportView)?"":" · "+esc(viewName))+'</span>',"reportViews",'aria-haspopup="dialog" aria-expanded="'+(modal?.type==="reportViews")+'" aria-label="Vues du bilan : '+esc(viewName)+'"')+(!demoReport631&&!profileReturn&&!["compare60","week68"].includes(reportView)?'<div class="report-shortcuts624" role="group" aria-label="Accès rapides du bilan">'+b("Synthèse","railReport624:synthese",'aria-pressed="'+(reportView==="synthese")+'"')+b("Par élève","railReport624:profil",'aria-pressed="'+(reportView==="profil")+'"')+b("Graphiques","railReport624:graph",'aria-pressed="'+(reportView==="graph")+'"')+b("Journal","railReport624:journal",'aria-pressed="'+(reportView==="journal")+'"')+'</div>':"")+'</div>'+(BOOT.native&&!demoReport631?'</div>':''),tail="";
 const lateLink=filteredDeferred.length&&reportView!=="deferred"?b(ic("clock")+'<span>'+filteredDeferred.length+(filteredDeferred.length===1?" saisie en différé":" saisies en différé")+(focused?" · séance entière":"")+(filter||filterGroup?" · hors filtres groupe et lieu":"")+'</span>',"report:deferred",'class="report-evidence"'):"";
 const legacyPage=legacy.length?'<details class="panel"><summary>Archives V3 · totaux sans chronologie</summary><ul class="list">'+legacy.map(a=>'<li><span>'+prettyDay(a.day)+'</span><span>'+a.total+' prises · '+a.voices+' voix · '+a.present+' présents à la clôture</span></li>').join("")+'</ul></details>':"";
 if((scope==="jour"||archiveSession||reportView==="profil"||reportView==="compare60"||reportView==="week68")&&(pending?.type==="day"||dayError)){
  const period634=range69&&readsRange632(reportView)?"du "+prettyDay(range69.from)+" au "+prettyDay(range69.to):
   pending?.latest69?"de la dernière séance":checkDays630?.length?"du "+prettyDay(checkDays630.at(-1))+" au "+prettyDay(checkDays630[0]):"du "+prettyDay(selectedDay);
  return head+'<section class="panel report-body" role="status"><h2 class="bf waiting634">'+(dayError?'Lecture impossible · '+esc(prettyDay(selectedDay)):'Chargement '+esc(period634)+'…')+'</h2>'+
   (dayError?'<p>'+esc(dayError)+'</p>'+b("Réessayer","retryDay"):'<p>La séance actuelle reste accessible.</p>')+(reportView==="profil"?b("Changer de date","profileDateMenu59",'class="chip"'):reportView==="compare60"?b("Changer de date","compareDate60",'class="chip"'):b("Séance actuelle","reportCurrent",'class="chip"'))+'</section>';
 }
 if(choose634){
  const rows634=dated.map((z,i)=>{
   const labels=[...new Set([...z.windows.map(w=>w.activity||w.discipline),...(z.deferred||[]).map(d=>d.activity)].filter(Boolean))];
   const times=timeTxt(z.start)+(z.end===null?" · en cours":" – "+timeTxt(z.end));
   const label=labels.length?labels.slice(0,2).join(" · ")+(labels.length>2?"…":""):z.windows.length?"Observation":"Différé";
   return b('<time>'+esc(times)+'</time><small>'+esc(label)+'</small>',"chooseSession634:"+esc(z.id),'aria-label="Séance '+(dated.length-i)+' · '+esc(times)+' · '+esc(label)+'"');
  }).join("");
  return head+'<section class="panel report-body"><h2 class="bf">Choisis une séance</h2><p class="muted">'+esc(prettyDay(selectedDay))+' · '+dated.length+' séances</p>'+partial625+'<div class="stack choices634">'+rows634+'</div>'+b("Voir toute la journée","scope:jour",'class="chip"')+'</section>';
 }
 if(starLens47&&reportView==="synthese"&&!demoReport631){
  export69=null;
  const empty=!scope47.rows.length&&!scope47.missing.some(x=>x.win638)&&!scope47.cancelled.length;
  return head+'<section class="panel report-body">'+partial625+gapsNote621()+success640(null,true)+
   (empty?'<p class="muted">Essaie une autre période ou ouvre le journal du carnet.</p>':"")+
   (activeFilters?b("Effacer les filtres","clearReportFilters",'class="chip"'):"")+
   '<details class="lensHelp47"><summary>Comment lire ces repères ?</summary><p>Une fiche peut réunir plusieurs réussites. Les repères qualitatifs sont présentés à part. La barre d’essais apparaît uniquement si le nombre d’essais figure sur chaque fiche chiffrée du mode. Les appuis et les critères peuvent varier.</p><p>Une fiche sans séance connue reste visible à sa date dans la journée sans filtre. Les fiches liées à une parole annulée sont écartées.</p></details>'+
   b(ic("journal")+" Journal de toutes les réussites","journal38",'class="allStar47"')+(availableLab48()?trialLinks711():"")+'</section>'
 }
 if(reportView==="explore612")return head+explorePanel612(reportExplore715(windows,entries,base),exploreKind612,partial625+scope714());
 if(reportView==="week68")return head+weekSummary68(partial625);
 if(reportView==="compare60")return head+'<section class="panel report-body">'+partial625+comparePanel60()+'</section>';
 if(reportView==="profil"){
  const source=a,w=windows,e=entries;
  const roster=new Map();
  for(const z of source)for(const p of z.codes)roster.set(p.id,p.name);
  for(const p of s.codes)roster.set(p.id,p.name);
  const choices=[...roster].sort((a,b)=>collate.compare(a[1],b[1]));
  const pick=profilePupil&&roster.has(profilePupil)?profilePupil:null;
  const intervals=s.roll714?.find(x=>x.id===pick)?.spans;
  const history=intervals?'<details class="infoAB47"><summary>Inscription · '+(byId(pick)?'en classe':'ancien élève')+'</summary>'+intervals.map(t=>'<p>'+(t.from?prettyDay(t.from):"Arrivée inconnue")+" → "+(t.to?prettyDay(t.to):"en classe")+'</p>').join("")+'<small>Les relevés suivent les présences de chaque plage.</small></details>':"";
  const stats=pick?(profileScene==="all"?profileRadarAll610(w,e,pick,now):profileSubjects54(w,e,pick,profileScene,now)):null;
  radarEvidenceCache=stats?{stats,code:roster.get(pick),scene:profileScene}:null;
  const switched=pick?'<div class="profile-tabs69" aria-label="Affichage de l’élève">'+[["radar",profileScene==="all"?"Par matière":"Radar"],["table","Tableau"],["evolution","Évolution"]].map(([key,title])=>b(esc(title),"profilePane69:"+key,'aria-pressed="'+(profilePane69===key)+'"')).join("")+'</div>':"";
  const picker='<div class="profile-report-tools"><label><span class="sr-only">Élève</span><select aria-label="Élève" data-change="profilePupil"><option value="">Élève</option>'+choices.map(([id,n])=>'<option value="'+id+'" '+(pick===id?"selected":"")+'>'+esc(n)+'</option>').join("")+'</select></label>'+
   '<label><span class="sr-only">Type de relevé</span><select aria-label="Type de relevé" data-change="profileScene">'+["all",...K].map(k=>'<option value="'+k+'" '+(profileScene===k?"selected":"")+'>'+esc(k==="all"?"Les trois":obsName(k))+'</option>').join("")+'</select></label></div>';  return head+'<section class="panel report-body profile-body610"><h2 class="sr-only">Profil de l’élève</h2>'+partial625+picker+switched+
   
   (!source.length?'<p class="muted">Aucune plage de comptage pour cette période.</p>':!w.length&&activeFilters?'<p class="muted">Aucune plage ne correspond aux filtres.</p>'+b("Effacer les filtres","clearReportFilters",'class="chip"'):"")+
   (pick?'<div class="profile-pane69" data-profile-pane69>'+history+(profilePane69==="radar"?"":pupilVis47(w,e,pick,profileScene,profilePane69==="evolution",now)+success640(pick)+'<details class="vMore47"><summary>Chiffres, durées et repères</summary>'+pupil640(w,e,pick,profileScene,profilePane69==="evolution",now))+(
     profilePane69==="evolution"?(profileScene==="all"?K.map(k=>'<details class="report-details" '+(k==="parole"?"open":"")+'><summary>'+esc(obsName(k))+'</summary>'+benchmarkPanel613(w,e,pick,k,!!wide)+'</details>').join(""):benchmarkPanel613(w,e,pick,profileScene,!!wide)):subjectRadar54({windows:w,entries:e,now,pupil:pick,scene:profileScene,code:roster.get(pick),stats,pane:profilePane69})
    )+(profilePane69==='radar'?success640(pick):'</details>')+'</div>'+
    (()=>{const notes=e.filter(({e:w})=>w.p===pick&&w.kind==="note"&&!w.cancel).sort((a,b)=>b.e.at-a.e.at);
      return notes.length?'<details class="report-details"><summary>Notes locales · '+notes.length+'</summary><ul class="note-list60">'+notes.map(({e,w})=>noteLine60(e,w,"")).join("")+'</ul></details>':"";})():'<div class="vPick47"><h3>Choisir un profil</h3>'+choiceVis47(w,e,choices,profileScene)+'</div><details class="vMore47"><summary>Comment lire les chiffres ?</summary><p>Relevés individuels en direct, avec l’élève présent. Les tirets indiquent les types sans observation. Le radar utilise les matières renseignées avant la saisie.</p></details>')+'</section>';
 }
 if(reportView==="deferred"){
  const list=filteredDeferred;
  // A deferred addition can sit in a standalone archived batch; compare against the original day's direct events too.
  const relevant=overlapIndex67(wide?a:[...a,...dated]);
  const items=list.slice(-journalLimit).reverse().map(({d,codes,record})=>{
   const rows=overlapRows67(d,relevant),label=!rows.some(x=>x.direct)?"Plages communes":rows.some(x=>x.late>0&&x.direct>0)?"Recouvrement possible":"Écart à relire";
   const away=d.paper79?.absent.map(id=>codes.get(id)).filter(Boolean)||[];
   return '<details class="report-details" '+(recentRecallEdit626===d.id?'open':'')+'><summary>'+(wide?prettyDay(day(d.from)).slice(0,5)+' · ':'')+timeTxt(d.from)+'–'+timeTxt(d.to)+' · '+esc(obsName(d.scene))+(d.paper79?source79(d):"")+' · <b class="idUX">'+(d.values.length===1?esc(codes.get(d.values[0][0])||"Code historique"):d.values.length+" codes")+'</b>'+(d.activity?' · '+esc(d.activity):"")+
    (rows.length?'<span class="overlap-badge67">'+label+'</span>':"")+'</summary>'+
    '<p class="muted">Renseigné à '+timeTxt(d.at)+(day(d.at)!==day(d.from)?' le '+prettyDay(day(d.at)):'')+' · créneau estimé par toi, sans heure par interaction.</p>'+
    (away.length?'<p class="muted">Absences déclarées sur la fiche · '+esc(away.join(" · "))+'</p>':"")+
    overlapMarkup67(rows,codes)+(rows.length?'<p class="muted">Saisie différée complète :</p>':"")+
    '<ul class="list recall-saved626">'+d.values.map(([id,n])=>{const code=codes.get(id)||"Code historique";return '<li><span>'+esc(code)+'</span><b>'+n+'</b>'+recallAction626(record,d,id,n,code,false)+'</li>';}).join("")+'</ul></details>';
  }).join("");
  const removed=a.flatMap(record=>(record.recallVoids626||[]).filter(q=>!activityFilter||q.entry.activity===activityFilter).map(q=>({record,q}))).sort((a,b)=>b.q.withdrawn-a.q.withdrawn);
  const removedView=removed.length?'<details class="report-details recall-removed626" '+(removed.some(({q})=>q.entry.id===recentRecallEdit626)||!items?'open':'')+'><summary>Relevés différés retirés · '+removed.length+'</summary>'+
    '<p class="muted">Ces valeurs ne sont plus comptées. Le Direct et les autres élèves n’ont pas changé.</p><ul class="list recall-saved626">'+removed.slice(0,journalLimit).map(({record,q})=>{
     const d=q.entry,[id,n]=d.values[0],code=record.codes.find(c=>c.id===id)?.name||"Code historique";
     return '<li><span>'+esc(code)+'<small>'+esc(prettyDay(record.day)+' · '+timeTxt(d.from)+'–'+timeTxt(d.to)+' · '+obsName(d.scene))+'</small></span><b>'+n+'</b>'+recallAction626(record,d,id,n,code,true)+'</li>';
    }).join("")+'</ul></details>':"";

  return head+'<section class="panel report-body">'+partial625+'<h2 class="bf">Saisies en différé</h2>'+reading711(a.filter(z=>z.review79&&(z.deferred||[]).some(d=>!activityFilter||d.activity===activityFilter)),true)+'<p class="muted">Souvenirs par créneau, à part des courbes, du replay et du CSV horodaté. 0 signifie qu’aucune occurrence n’a été relevée. Les codes non renseignés restent inconnus. Les filtres de lieu et de groupe ne s’appliquent pas ici.</p>'+
    (dayError?'<p class="muted">Archives du jour non chargées : le rapprochement avec le direct est incomplet.</p>':"")+(deferredOverlap56(list)?'<p class="report-caution">Des créneaux se recouvrent pour le même élève et le même type. Ne les additionne pas sans vérifier.</p>':"")+success640(null,false,true)+(items||'<p>Aucun créneau différé actif dans cette sélection.</p>')+removedView+(list.length>journalLimit||removed.length>journalLimit?b("Afficher plus","moreJournal"):"")+'</section>'+tail;
 }
 const replayPicker617=(replayDates?.length?'<label class="replay-day610">Journée rejouée <select aria-label="Journée rejouée" data-change="replayDay610">'+replayDates.map(d=>'<option value="'+esc(d)+'" '+(d===replayAnchor?"selected":"")+'>'+prettyDay(d)+'</option>').join("")+'</select></label>':"");
 if(reportView==="replay"&&!windows.length)return head+'<section class="panel report-body">'+partial625+'<h2 class="bf">Rien à rejouer ici</h2>'+replayPicker617+(activeFilters?'<p>Aucune plage ne correspond aux filtres pour ce jour.</p>'+b("Effacer les filtres","clearReportFilters",'class="chip"'):"")+'<p>Le replay montre uniquement les plages observées en direct et leurs relevés horodatés. Les saisies différées restent à part.</p>'+
  (days.length?b("Dernière journée observée","replayRecent610",'class="chip"'):"")+'</section>';
 if(!windows.length){
  const first716=inline716&&!activeFilters&&!partial625&&!days.length&&!s.live?.windows?.length&&!filteredDeferred.length&&canCapture();
  const links716=inline716?'<div class="readActions716">'+journal716+wins716+follow716+'</div>':"";
  return head+'<section class="panel report-body">'+outside711(entries)+'<h2 class="bf">'+(partial625?'Données incomplètes':'Aucune plage en direct')+'</h2>'+(activeFilters?'<p class="muted">Filtré · '+esc(criteria711(false,groupNames.get(filterGroup)))+'</p>':"")+partial625+(partial625?'':'<p>Pour cette sélection, il n’y a pas de comptage en direct. Ce n’est pas un zéro.</p>')+(activeFilters?b("Effacer les filtres","clearReportFilters",'class="chip"'):"")+lateLink+(scope==="seance"&&days.length?'<p class="muted">Pour ouvrir une séance clôturée, choisis son jour dans Période et filtres.</p>':'')+
   (first716?b("Ouvrir le direct","direct47",'class="chip"'):"")+links716+success640()+
   (reportView==="synthese"&&availableLab48()&&!demoReport631?trialLinks711():"")+'</section>'+tail+legacyPage;
 }
 const n=k=>observed[k]?String(x.events[k]):"—";
 const nReleves=K.reduce((sum,k)=>sum+x.events[k],0);
 const readingDirect711=["synthese","tableau","graph","journal"].includes(reportView)?reading711(base):"";
 const partial='<details class="bilan-help615 report-reading615"><summary>Limites des observations</summary><p>Les chiffres décrivent la saisie, pas toute la journée. Les présences et niveaux sont ceux des plages observées. Les codes suivent l’effectif actuel. « Ancien » désigne un élève retiré du carnet. Un 0 correspond à une plage ouverte sans interaction notée ; les pauses et les plages absentes ne sont pas des zéros.</p>'+
 (x.partial?'<p>'+(x.partial===1?'1 plage partielle':x.partial+' plages partielles')+'. Des interactions peuvent manquer, même dans une plage en cours ou notée complète.</p>':"")+
 (nReleves<5?'<p>Moins de cinq relevés dans cette sélection : des repères descriptifs seulement, pas une tendance.</p>':"")+
 '<p>Pour comparer deux moments, vérifie le type de relevé, le groupe, la durée et les conditions d’observation.</p></details>';
 let content="";
 if(reportView==="replay")content=replayPicker617+replayView(windows,entries,now);
 else if(reportView==="synthese"){
  const tiles=K.map(k=>'<div class="report-kpi"><span style="color:'+color(k)+'">'+obsName(k)+'</span><strong>'+n(k)+'</strong><small>'+(observed[k]?"Plage : "+esc(minute(x.ms[k])):"Non observé")+'</small></div>').join("");
  const finalDay=wide?range69.to:scope==="jour"||archiveSession?selectedDay:s.live?.day||day();
  export69={from:wide?range69.from:finalDay,to:finalDay,voices:x.voices.size,present:eligible.size,partial:windows.some(w=>w.partial||w.end===null),subset630:focused?"latest":scope==="seance"?"session":"",filtered:activeFilters,declaredPartial711:base.some(z=>z.windows.length&&["Avec interruptions","Très partielle"].includes(z.review79?.quality)),rows:K.map(k=>({n:observed[k]?x.events[k]:null,ms:observed[k]?x.ms[k]:0}))};
  const compactVoice617='<div class="report-kpi synthesis-voice617"><span>Voix entendues</span><strong>'+(eligible.size?x.voices.size+' / '+eligible.size:'—')+'</strong><small>'+(eligible.size?'Élèves présents en Parole':'Non observé')+'</small></div>';
  const dist715=(wide&&range69.from!==range69.to)?dist48(base,totalsVis47(windows,entries,'parole'),true):frequency47(eligible,entries);
  const week715=b('<span>Fréquence</span><small>Mises en commun · semaine</small>'+ic("next47"),"weekOpen68",'class="week715" aria-label="Fréquence des prises de parole en mise en commun · semaine"');
  content='<div class="overview715"><div class="lead715">'+voicesSummary68(base,eligible,x.voices,paroleWindows,x.ms.parole,x)+week715+
   '</div><div class="stats715"><div class="statHead716"><h3>Relevés en direct</h3>'+(inline716?journal716:"")+'</div>'+tiles47(x,observed)+levels714(x,base,windows,entries)+lateLink+'</div></div>'+
   '<div class="further715"><div class="readActions716">'+b(ic("layers")+' Comparer',"compareQuick68")+(inline716?wins716+follow716:"")+'</div>'+(dist715?'<details class="dist715"><summary>Répartition des prises de parole</summary>'+dist715+'</details>':"")+attention46(base,windows,entries,scope47.rows)+success640()+
   (!trial&&!demoReport631&&BOOT.native&&canShare625()?b("Exporter ce bilan…","export69Prompt",'class="chip"'):"")+
   (availableLab48()&&!demoReport631?trialLinks711():"")+'</div>';
 }else if(reportView==="graph"){
  content=groupVis47(windows,entries,base,wide)+(wide?weekVis47(windows,entries)+'<details class="vMore47"><summary>Chiffres par semaine</summary>'+K.map(k=>bars640(obsName(k)+" · semaine du",classWeek613(windows,entries,k).map(r=>[prettyDay(r.d),r.n,minute(r.ms),color(k)]))).join("")+'<small>Relevés bruts · plages terminées et complètes</small></details><details '+(weekScale614==="delta"?"open":"")+'><summary>Taux et médiane</summary><h2 class="bf">Relevés par semaine</h2><div class="profile-tabs69 week-scale614" aria-label="Échelle des graphiques">'+b("Valeurs","weekScale614:level",'aria-pressed="'+(weekScale614==="level")+'"')+b("Écarts à la médiane","weekScale614:delta",'aria-pressed="'+(weekScale614==="delta")+'"')+'</div>'+K.map(k=>'<details class="week-type615" style="--week-ink:'+color(k)+'" '+(k==="parole"?"open":"")+'><summary>'+esc(obsName(k))+'</summary>'+classWeekPanel613(windows,entries,k,weekScale614)+'</details>').join("")+'</details>':advancedCharts({windows,entries,x,now,chartMode}))+success640();
 }else if(reportView==="tableau"){
  const roster=new Map(),rows=[];
  for(const z of base)for(const w of z.windows)for(const p of w.present){
   if(!roster.has(p))roster.set(p,{code:byId(p)?.name||z.codes.find(c=>c.id===p)?.name||"Code historique",seen:new Set(),n:{parole:0,aide:0,rappel:0}});
   roster.get(p).seen.add(w.scene);
  }
  for(const {e,w} of entries)if(e.kind==="observation"&&!e.cancel&&e.p!==null&&roster.has(e.p))roster.get(e.p).n[w.scene]++;
  const peaks47=K.map(k=>Math.max(1,...Array.from(roster.values(),z=>z.n[k])));
  for(const z of [...roster.values()].sort((a,b)=>collate.compare(a.code,b.code)))rows.push('<tr><th scope="row">'+esc(z.code)+'</th>'+K.map((k,i)=>'<td class="val47 kind47'+i+'">'+(z.seen.has(k)?'<span style="--v47:'+100*z.n[k]/peaks47[i]+'%">'+z.n[k]+'</span>':"—")+'</td>').join("")+'</tr>');
  content=success640()+'<h2 class="bf">Par type</h2><table class="report-table"><thead><tr><th>Type</th><th>Relevés</th><th>Temps observé</th></tr></thead><tbody>'+
    K.map(k=>'<tr><th scope="row">'+obsName(k)+'</th><td>'+n(k)+'</td><td>'+(observed[k]?esc(minute(x.ms[k])):"—")+'</td></tr>').join("")+'</tbody></table>'+
   (rows.length?'<details class="report-details"><summary>Par élève · sur cet appareil</summary><small>Maximum de chaque colonne en barre pleine.</small><table class="report-table"><thead><tr><th>Code</th><th>Parole</th><th>Aide</th><th>Rappel</th></tr></thead><tbody>'+rows.join("")+'</tbody></table><p class="muted">— : non observé pour ce type. Les relevés collectifs ne sont pas attribués à un élève.</p></details>':"")+
   (Object.keys(x.eligible.level).length?'<details class="report-details"><summary>Voix entendues par profil</summary>'+groups(x)+'</details>':"");
 }else{
  const stamp630=t=>(wide?prettyDay(day(t)).slice(0,5)+" · ":"")+timeTxt(t);
  const log=entries.filter(({e})=>e.kind==="observation"||e.kind==="note").slice().reverse();
  const raw=log.slice(0,journalLimit).map(({e,w,code})=>e.kind==="note"&&!e.cancel?noteLine60(e,w,code):'<li class="ixTrace'+(e.cancel?' ixVoid':'')+'"><time>'+stamp630(e.at)+'</time><b>'+esc(code)+'</b><span>'+esc(e.kind==="note"?"Note locale":obsName(w.scene))+(e.cancel?" · Annulé":"")+'</span></li>').join("");
  const map=new Map(entries.filter(({e})=>!e.cancel&&e.kind==="observation").map(({e})=>[e.w,0]));
  for(const {e} of entries)if(map.has(e.w)&&!e.cancel&&e.kind==="observation")map.set(e.w,map.get(e.w)+1);
  const win=windows.slice().reverse().slice(0,journalLimit).map(w=>'<li><span>'+stamp630(w.start)+'–'+(w.end===null?"…":timeTxt(w.end))+' · '+esc(obsName(w.scene))+' · '+esc(w.groupName||"Tous")+' · '+esc(w.place==="autre"?"Sortie / autre":places63[w.place]||w.place)+(w.activity||w.discipline?' · '+esc(w.activity||w.discipline):'')+(w.plan624?' · Plan '+esc(w.plan624.name):'')+(w.moment?' · '+esc(w.moment):'')+(w.interrupted60?" · Fin inconnue":w.partial?" · Partielle":"")+'</span><b>'+(map.get(w.id)||0)+'</b></li>').join("");
  content='<div class="ixLogHead"><h2 class="bf">Journal local</h2>'+(!demoReport631&&!profileReturn?b(ic("overview")+' Synthèse','railReport624:synthese','aria-label="Retour à la synthèse du bilan"'):"")+'</div>'+
    (log.length?'<p class="ixLogMeta">'+Math.min(log.length,journalLimit)+(log.length===1?" ligne sur ":" lignes sur ")+log.length+' · Plus récentes en haut</p>':"")+
    (log.some(({e})=>e.kind==="note"&&!e.cancel)?'<p class="muted">Touche une note pour la relire. Le texte reste dans ce carnet privé.</p>':"")+
    (raw?'<ul class="list ixLog">'+raw+'</ul>':'<p>Aucun relevé dans ces plages.</p>')+
    '<details class="report-details"><summary>Plages observées · '+windows.length+'</summary><ul class="list">'+win+'</ul></details>'+
    (Math.max(log.length,windows.length)>journalLimit?b((n=>n===1?"Afficher 1 ligne de plus":"Afficher "+n+" lignes de plus")(Math.min(20,Math.max(log.length,windows.length)-journalLimit)),"moreJournal"):"")+success640();
 }
 return head+'<section class="panel report-body">'+partial625+gapsNote621()+outside711(entries)+readingDirect711+content+(x.partial&&!readingDirect711&&reportView==="synthese"?'<div class="report-caution">'+(x.partial===1?'1 plage partielle':x.partial+' plages partielles')+' · le relevé peut être incomplet'+(windows.some(w=>w.interrupted60)?' · après interruption, durée bornée à la dernière trace ; fin inconnue':'')+'</div>':"")+(reportView==="synthese"?"":lateLink)+partial+'</section>'+tail+legacyPage;
}
function selectionBar(){
 if(!selecting)return "";
 const disabled=selected.size?"":" disabled";
 return '<section class="picker-mode" aria-label="Mode sélection"><div class="row spread"><strong>'+selected.size+' sélectionné(s)'+(groupEditing?' · '+esc(groupList(s).find(g=>g.id===groupEditing)?.name||"groupe"):"")+'</strong><span class="hidden48">'+countHidden48()+'</span>'+b("Quitter","selectMode",'class="chip"')+'</div>'+
 '<div class="row">'+b("Tout cocher","selectAll",'class="chip"')+b("Tout décocher","unselect",'class="chip"')+b("+ CE1","selectLevel:CE1",'class="chip" aria-label="Ajouter les CE1 à la sélection"')+b("+ CE2","selectLevel:CE2",'class="chip" aria-label="Ajouter les CE2 à la sélection"')+'</div>'+
 (visibleRoster().length<s.codes.length?'<div class="row">'+b("Cocher les visibles","selectVisible",'class="chip"')+b("Décocher les visibles","unselectVisible",'class="chip"')+'</div>':"")+
 '<div class="row">'+b(groupEditing?"Mettre à jour le groupe":"Créer un groupe","saveGroup",'class="primary"'+disabled)+(!groupEditing?b("Ponctuel","fromList48",'class="chip"'+disabled):"")+b("Modifier les fiches","batch",'class="chip"'+disabled)+'</div>'+
 '</section>';
}
function codesView(){
 if(panes48.get(keyGroup48())==="g"&&!editingRoster&&!bulkEditing&&!selecting&&!Object.keys(codeDraft).length&&!Object.keys(metaDraft).length)return preparation48();
 const p=codePlan(s,codeDraft),changed=codeChangeCount(p),vis=visibleRoster();
 const rawDraft=Object.keys(codeDraft).length+Object.keys(metaDraft).length;
 const body=orderCodes715(s).map(c=>{
  const raw=codeDraft[c.id]??c.name,e=codeErrors[c.id],d=metaDraft[c.id]||{};
  if(!bulkEditing&&c.id!==editingRoster){
   const level=d.level??c.level, meta=d.group??c.group, groups=groupList(s).filter(g=>g.members.includes(c.id));
   const desc=[meta==="F"?"Fille":meta==="G"?"Garçon":"",...groups.map(g=>(g.subject?g.subject+" · ":"")+g.name)].filter(Boolean).join(" · ");
   const tag='<span class="roster-level '+(level?'roster-level-'+level.toLowerCase():"")+'">'+(level||"—")+'</span>';
   const summary='<strong>'+esc(raw)+'</strong>'+tag+'<span class="roster-sub">'+esc(desc||(!level?"Repères facultatifs":""))+'</span>';
   const attrs='class="roster-open" aria-label="'+esc("Modifier "+raw+(level?", "+level:"")+(desc?", "+desc:""))+'"';
   return '<div class="roster-compact" data-roster-id="'+c.id+'" '+(vis.includes(c)?'':'hidden')+'>'+
    (selecting?'<label class="roster-open roster-check"><input type="checkbox" aria-label="Sélectionner '+esc(c.name)+'" data-select-id="'+c.id+'" '+(selected.has(c.id)?"checked":"")+'>'+summary+'</label>':
     b(summary+'<span class="roster-chevron" aria-hidden="true">›</span>',"editRoster:"+c.id,attrs))+'</div>';
  }
  function pick(key,options,aria){return '<select aria-label="'+aria+' pour '+esc(c.name)+'" data-meta="'+key+'" data-id="'+c.id+'">'+options.map(([v,n])=>'<option value="'+v+'" '+((d[key]??c[key])===v?"selected":"")+'>'+n+'</option>').join("")+'</select>';}
  const codeInput614='<input aria-label="Nouveau code pour '+esc(c.name)+'" data-code="'+c.id+'" autocapitalize="characters" autocorrect="off" spellcheck="false" autocomplete="off" enterkeyhint="next" value="'+esc(raw)+'" '+(e?'aria-invalid="true" aria-describedby="code-err-'+c.id+'"':'')+'>';
  const levelInput614=pick("level",[["","—"],["CE1","CE1"],["CE2","CE2"]],"Niveau"), groupInput614=pick("group",[["","—"],["F","Fille"],["G","Garçon"]],"Fille ou garçon");
  const groups614=!selecting?groupList(s).filter(g=>g.members.includes(c.id)):[];
  return '<div data-roster-id="'+c.id+'" '+((vis.includes(c)||editingRoster===c.id)?'':'hidden')+' class="roster-row '+(bulkEditing?'':'roster-inline editing-roster610 ')+((d.level!==undefined||d.group!==undefined||codeDraft[c.id]!==undefined)?'changed':'')+'">'+
   (!bulkEditing&&c.id===editingRoster?'<div class="edit-roster-head610"><strong>'+esc(c.name)+'</strong><span>Modification en cours</span></div>':"")+
   (selecting?'<input type="checkbox" aria-label="Sélectionner '+esc(c.name)+'" data-select-id="'+c.id+'" '+(selected.has(c.id)?"checked":"")+'>':bulkEditing?'<span class="roster-index" title="Code enregistré">'+esc(c.name)+'</span>':"" )+
   (bulkEditing?codeInput614+levelInput614+groupInput614:'<div class="roster-fields614"><label>Code'+codeInput614+'</label><label>Niveau'+levelInput614+'</label><label>Repère'+groupInput614+'</label></div>')+
   (e?'<small id="code-err-'+c.id+'" class="code-error">'+esc(e)+'</small>':"")+
   (groups614.length?'<div class="memberships">'+groups614.map(g=>b(esc((g.subject?g.subject+" · ":"")+g.name),"groupEdit:"+g.id,'class="chip"'+subjectAttrs614(g.subject))).join("")+'</div>':"")+
   (!bulkEditing&&c.id===editingRoster?'<div class="roster-actions614">'+b(navMark("radar","Consulter le bilan"),"profileReport:"+c.id,'class="chip roster-profile614 profile-report-link"')+
    '<div class="roster-save614">'+b(changed?"Annuler":"Fermer","rosterCancel614",'class="chip roster-cancel614"')+b("Enregistrer","saveCodes",'class="primary" data-codes-save '+(!changed?"disabled":""))+'</div></div>':"")+'</div>';
 }).join("");
 const actions='<div class="save-roster"><span class="muted" data-code-count role="status">'+(changed?changed+' fiche(s) à enregistrer':"Modifie les fiches puis enregistre.")+'</span><div class="row">'+
 b(bulkEditing?"Quitter sans enregistrer":"Abandonner","resetCodes",'class="chip"')+
 b("Enregistrer","saveCodes",'class="primary" data-codes-save '+(!changed?"disabled":""))+'</div></div>';
 const format=[["tous","Tous"],["incomplets","À compléter"],["CE1","CE1"],["CE2","CE2"],["F","Filles"],["G","Garçons"],...groupList(s).map(g=>["g-"+g.id,(g.subject?g.subject+" · ":"")+g.name])];
 const showBatch=bulkEditing||(!editingRoster&&rawDraft);
 return '<section class="panel roster-panel"><div class="roster-side617"><div class="roster-head"><div><h2 class="bf">Élèves et groupes</h2><p class="book-info">'+esc(bookName())+' · '+s.codes.length+' élèves</p></div>'+
 b(ic("roster")+'<span>Gérer</span>',"rosterManage",'class="roster-manage" aria-haspopup="dialog" aria-label="Gérer la classe"')+'</div>'+
 (!selecting&&!bulkEditing&&!editingRoster?paneBar48(false)+'<div class="orderTools715">'+rollButton714()+orderBtn715()+'</div>':"")+'<div class="roster-tools"><input id="roster-search" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Rechercher un code" placeholder="Code" value="'+esc(search)+'" type="search"><select data-change="rosterFilter" aria-label="Filtrer les élèves">'+format.map(([v,n])=>'<option value="'+esc(v)+'" '+(rosterFilter===v?"selected":"")+'>'+esc(n)+'</option>').join("")+'</select></div>'+
 (selecting?selectionBar():bulkEditing?'<p class="roster-edit-label">Édition groupée · les modifications restent en brouillon.</p>':'<div class="roster-menu roster-quick">'+
 b(ic("codes")+'<span>Créer un groupe</span>',"groupStart",'class="roster-link"')+
 b(ic("check")+'<span>Sélectionner</span>',"selectMode",'class="roster-link"')+'</div>')+
 '<p class="muted roster-write" data-roster-write role="status">'+esc(rosterWriteStatus())+'</p>'+

 '</div><div class="roster-results617">'+(showBatch?actions:"")+
 (bulkEditing?'<div class="roster-column" aria-hidden="true"><span>Actuel</span><span>Code</span><span>Niveau</span><span>Fille / garçon</span></div>':"")+
 body+'<p class="muted" id="roster-none" '+((vis.length||editingRoster!==null)?'hidden':'')+'>Aucun code ne correspond au filtre.</p>'+(showBatch&&s.codes.length>6?actions:"")+'</div></section>';
}
function gapsNote621(){
 const gaps=s.archiveGaps621||[];
 if(!gaps.length)return "";
 const dates=[...new Set(gaps.map(g=>g.day))].sort();
 return '<details class="report-details archive-gap621"><summary>Copie partielle · '+gaps.length+' archive(s) manquante(s)</summary><p>Le carnet ne contient pas toutes ses archives d’origine. Ces dates ne doivent pas être interprétées comme des jours sans relevé.</p><p>'+dates.map(d=>esc(prettyDay(d))).join(" · ")+'</p></details>';
}
function filesView(){
 if(trial)return '<section class="panel"><h2 class="bf">Essai fictif</h2><p>Les fichiers ne mélangent pas les observations de test et le carnet de classe.</p>'+b("Carnets fictifs","trialRequest",'class="primary"')+'</section>';
 return '<section class="panel files-priority">'+b("Fiches, journal et contrôles","work79")+'<h2 class="bf">Sauvegarder le carnet</h2>'+gapsNote621()+'<p class="muted">La sauvegarde de « '+esc(bookName())+' » contient les codes, les profils et les observations. Garde cette copie privée.</p><div class="stack filebuttons">'+
 b(navMark("shieldSave","Sauvegarder le journal"),"private",'class="primary settings-entry" '+(blocked?'disabled':''))+(!blocked&&!BOOT.catalogBroken?b(navMark("school","Reprendre la classe sans les observations…"),"pick637",'class="settings-entry"'):"")+b("Importer une sauvegarde complète…","restore")+(writeAlerts626.length?b("Écritures à vérifier","writes626"):"")+
 (BOOT.old&&!s.v3&&!blocked&&!s.live&&!days.length?b("Reprendre mon plan et mes bilans V3…","import3"):"")+'</div></section>'+
 '<section class="panel"><h2 class="bf">Exporter des relevés</h2><div class="stack filebuttons">'+b(navMark("download","Relevé privé du direct · CSV"),"privateCSVMenu")+(canShare625()?b(navMark("overview","Voir la synthèse avant export"),"preview"):'<p class="muted">Synthèse à partager indisponible : carnet récupéré ou incomplet.</p>')+'</div>'+
 '<details class="report-details"><summary>Quel fichier choisir ?</summary><p><strong>Pour retrouver ton carnet</strong><br>Choisis le fichier privé créé par « Sauvegarder le journal ». Son nom finit par .json. Restaurer ce fichier remplace le contenu du carnet choisi après confirmation. Fais d’abord une copie.</p><p><strong>Pour reprendre uniquement la classe</strong><br>La même sauvegarde permet de créer un carnet sans les anciennes observations.</p><p><strong>Pour lire les relevés dans un tableur</strong><br>Le fichier .csv du direct contient des codes élèves. Il ne contient pas les notes et les observations en différé. Garde-le privé.</p><p>Une synthèse regroupe les résultats sans codes, notes, horaires ou places. Relis-la avant tout partage, car certains groupes peuvent rester reconnaissables.</p></details></section>'+
 (!trial&&!blocked&&(s.live||days.length||resetBackup57||speechBackup58)?'<section class="panel"><details class="report-details"><summary>Nettoyer des essais</summary><p class="muted">Retire uniquement des prises de parole en direct, y compris celles déjà annulées. Rien ne change sans confirmation.</p><div class="stack filebuttons">'+
 ((s.live||days.length)?b("Choisir les jours de test…","speechPreview58"):"")+
 (speechBackup58?b("Exporter la copie d’avant le nettoyage","speechBackup58"):"")+
 (resetBackup57?b("Exporter la copie d’avant la remise à zéro (5.7)","resetBackup57"):"")+'</div></details></section>':"")+
 '<p class="muted">Sans synchronisation. Ouvre le carnet dans une seule fenêtre à la fois.</p>';
}
register633({bilan,codesView,filesView});
})();
function openFeedback770(){
 if(document.documentElement.hasAttribute("data-project760")||document.querySelector("dialog[open]"))return;
 const dlg=document.createElement("dialog");
 dlg.id="feedback770";dlg.setAttribute("aria-labelledby","feedbackTitle770");
 const version=document.querySelector("#welcome7 header small")?.textContent?.match(/^V(\d+\.\d+\.\d+)$/)?.[1]||"7.16.1";
 const native=typeof navigator.share==="function";
 const hints=["Qu’as-tu fait et que s’est-il passé ?","Qu’aimerais-tu pouvoir faire ?","Que souhaites-tu signaler ?"];
 dlg.innerHTML='<header><h2 id="feedbackTitle770">Faire un retour</h2><small>v'+version+'</small>'+
  '<button type="button" class="close770" aria-label="Fermer">×</button></header>'+
  '<div class="edit770"><div class="links780"></div><p class="web780">Sites externes · Internet requis. Aucun texte transmis automatiquement. Sur le mur, les messages sont publics.</p><p>Ne partage aucune information sur tes élèves.</p><details id="draft79"><summary>Préparer un brouillon hors ligne</summary><p>Copie-le avant de fermer. Il ne sera pas conservé.</p><div class="kind770" role="group" aria-label="Type de retour">'+
  ["Problème","Idée","Autre"].map((kind,i)=>'<button data-kind770="'+i+'" aria-pressed="'+(i===0)+'">'+kind+'</button>').join("")+'</div>'+
  '<label for="text770">Brouillon facultatif <span class="count770"></span></label>'+
  '<p id="privacy770">Aucun nom, code ou détail sur un élève.</p>'+
  '<textarea id="text770" aria-describedby="privacy770" maxlength="600" rows="4" autocomplete="off" autocorrect="off" spellcheck="false"></textarea>'+
  '<p class="hint770">Tu peux préparer ton message ici puis le copier et le coller sur le site choisi.</p>'+
  '</details><p role="status"></p></div>'+
  '<footer><button data-copy770 class="'+(native?"":"primary")+'">Copier</button>'+
  (native?'<button data-share770 class="primary">Partager…</button>':"")+
  '<button data-done770>Terminé</button></footer>'+
  '<section class="confirm770" hidden><h3>Effacer ce message ?</h3><p>Le texte n’est pas enregistré dans l’appli.</p>'+
  '<div><button data-keep770>Continuer</button><button data-clear770>Effacer</button></div></section>'+
  '<section class="manual770" hidden><label for="selected770">Copie le texte sélectionné.</label>'+
  '<textarea id="selected770" readonly rows="5" spellcheck="false" autocomplete="off"></textarea>'+
  '<button data-back770>Retour au message</button></section>';
 const get=sel=>dlg.querySelector(sel);
 // Liens publics uniquement. Ne jamais mettre le texte ou des données du carnet dans une URL.
 const channels780=[["Retour privé · Framaforms","https://framaforms.org/interactions-retour-prive-1797867004"],["Échanges publics · Digipad","https://digipad.app/p/2057242/29a86e75e73fe8"]];
 for(const [label,url] of channels780){
  if(!url)continue;
  const link=document.createElement("a");
  link.textContent=label+" ↗";link.href=url;link.target="_blank";link.rel="noopener noreferrer";link.referrerPolicy="no-referrer";
  get(".links780").append(link)
 }
 const field=get("#text770"),status=get("[role=status]"),counter=get(".count770"),copy=get("[data-copy770]"),send=get("[data-share770]");
 const confirm=get(".confirm770"),manual=get(".manual770"),selected=get("#selected770"),edit=get(".edit770"),footer=get("footer");
 let kind=0,shared="",busy=false;
 function subject(){return "Interactions "+version+" · "+get('[aria-pressed="true"]').textContent}
 function output(){return subject()+"\n\n"+field.value.trim()}
 function dirty(){return !!field.value.trim()&&output()!==shared}
 function update(){
  const blocked=!field.value.trim()||busy;
  field.placeholder=hints[kind];counter.textContent=field.value.length+" / 600";
  copy.disabled=blocked;if(send)send.disabled=blocked;

 }
 function pane(element){
  confirm.hidden=element!==confirm;manual.hidden=element!==manual;edit.hidden=footer.hidden=!!element;
  selected.value="";layout();
  if(element===confirm)get("[data-keep770]").focus();
  else if(element===manual){
   selected.value=output();selected.focus();selected.select();selected.setSelectionRange(0,selected.value.length)
  }else field.focus({preventScroll:true})
 }
 function layout(){
  const h=window.visualViewport?.height||innerHeight;
  dlg.toggleAttribute("data-tight770",h<420);
  dlg.toggleAttribute("data-key770",!edit.hidden&&h<310&&h<innerHeight-65)
 }
 function onLeave(e){if(dirty()){e.preventDefault();e.returnValue=""}}
 function close(){
  field.value=selected.value=shared="";
  window.removeEventListener("beforeunload",onLeave);
  window.removeEventListener("resize",layout);
  window.visualViewport?.removeEventListener("resize",layout);
  dlg.close();dlg.remove()
 }
 function dismiss(){
  if(!manual.hidden||!confirm.hidden){pane(null);return}
  if(dirty())pane(confirm);else close()
 }
 async function transmit(share){
  if(busy||!field.value.trim())return;
  const text=output();
  busy=true;update();status.textContent="";
  try{
   if(share)await navigator.share({text});
   else await navigator.clipboard.writeText(text);
   if(!dlg.open)return;
   if(share)shared=text;
   if(output()===text)status.textContent=share?"Partage terminé.":"Message copié. Colle-le dans ta messagerie."
  }catch(error){
   if(!dlg.open)return;
   if(share)status.textContent=error?.name==="AbortError"?"Partage annulé.":"Partage indisponible. Utilise Copier.";
   else if(text===output()&&!edit.hidden)pane(manual)
  }finally{busy=false;if(dlg.open)update()}
 }
 field.oninput=()=>{status.textContent="";update()};
 dlg.onclick=e=>{
  const button=e.target.closest("button");if(!button||button.disabled)return;
  if(button.matches(".close770"))dismiss();
  else if(button.matches("[data-keep770],[data-back770]"))pane(null);
  else if(button.matches("[data-clear770]"))close();
  else if(button.matches("[data-done770]"))field.blur();
  else if(button.hasAttribute("data-kind770")){
   kind=Number(button.dataset.kind770);
   for(const node of dlg.querySelectorAll("[data-kind770]"))node.setAttribute("aria-pressed",String(node===button));
   status.textContent="";update()
  }else if(button===send||button===copy)transmit(button===send)
 };
 dlg.oncancel=e=>{e.preventDefault();dismiss()};
 outside750(dlg);
 window.addEventListener("resize",layout);
 window.visualViewport?.addEventListener("resize",layout);
 window.addEventListener("beforeunload",onLeave);
 document.body.append(dlg);update();layout();dlg.showModal()
}

function essential79(){return pref79("essential")==="1"}
function prompts79(){return ["Ce que j’ai remarqué","Une question","À essayer"]}
function reviewForm79(){return '<div class="ixFields"><label>Observation <select id="quality79"><option value="">Non renseignée</option><option>Suivie</option><option>Avec interruptions</option><option>Très partielle</option></select></label><details><summary>Journal facultatif</summary>'+prompts79().map((t,i)=>'<label>'+t+'<textarea id="j79'+i+'" maxlength="300" rows="2"></textarea></label>').join("")+'</details></div>'}
function reviewRead79(){return {quality:document.querySelector("#quality79")?.value||"",notes:prompts79().map((_,i)=>document.querySelector("#j79"+i)?.value.trim()||"")}}
function source79(d){let p=d.paper79;return p?" · "+(p.peer?"Collègue":"Moi")+" · "+(p.source==="papier"?"Fiche ":p.source==="invite"?"Invitation ":"Mémoire ")+esc(p.ref):" · Différé"}
function map79(p,codes){
 const names=new Map(codes.map(c=>[c.id,c.name])),board="<small>TABLEAU</small>",rows=p.free750?.rows||Math.ceil(p.desks.length/7);
 return '<div class="map79">'+(p.boardBelow?"":board)+'<div style="aspect-ratio:7/'+rows+'">'+p.desks.map((v,i)=>{
  if(!names.has(v))return "";
  const [x,y]=p.free750?.xy[i]||[i%7*1000,Math.floor(i/7)*1000],size=p.free750?.size||960;
  return '<span style="left:'+x/70+'%;top:'+y/(rows*10)+'%;width:'+size/70+'%;height:'+size/(rows*10)+'%">'+esc(names.get(v))+'</span>'
 }).join("")+'</div>'+(p.boardBelow?board:"")+'</div>'
}
function log79(x){
 const r=x.review79;
 return '<details><summary>'+esc(prettyDay(x.day))+' · '+timeTxt(x.start)+' · '+esc(r?.quality||"Suivi non précisé")+'</summary>'+
 (r?.notes||[]).map((v,i)=>v?'<p><b>'+prompts79()[i]+'</b> '+esc(v)+'</p>':"").join("")+
 x.windows.map(w=>{const p=x.plans79?.[w.planIndex79];return '<details><summary>Direct · '+timeTxt(w.start)+' · '+esc(obsName(w.scene))+' · '+esc(p?.name||"Sans plan enregistré")+'</summary>'+(p?map79(p,x.codes):"")+'</details>'}).join("")+
 (x.deferred||[]).map(e=>'<p>'+timeTxt(e.from)+' – '+timeTxt(e.to)+' · '+esc(obsName(e.scene))+source79(e)+' · '+esc(e.paper79?.group)+' · '+esc(e.activity)+' · '+e.values.length+' codes · total '+e.values.reduce((t,v)=>t+v[1],0)+(e.paper79?.absent.length?' · absents '+esc(x.codes.filter(c=>e.paper79.absent.includes(c.id)).map(c=>c.name).join(", ")):"")+'<br>Totaux sans chronologie</p>').join("")+'</details>'
}
function work79(){
 const dlg=document.createElement("dialog");dlg.id="work79";dlg.className="ixFields";dlg.setAttribute("aria-label","Fiches, journal et contrôles");
 const q=a=>dlg.querySelector("#"+a),val=a=>q(a).value,records=()=>[...window.read79(s.run,s.rev),...s.live?[s.live]:[]];
 dlg.innerHTML='<header><b>Mon carnet'+(trial?" · Essai":"")+'</b><button id="leave79">Fermer</button></header><nav><button id="paper">Fiches</button><button id="history79">Journal</button><button id="health">Contrôles</button></nav><section id="zone79"></section><p role="alert" id="err79"></p>';
 document.body.append(dlg);const zone=q("zone79"),err=q("err79");
 let dirty=false,busy=false;
 const clear=()=>{if(busy||dirty&&!confirm("Quitter cette saisie sans l’enregistrer ?"))return false;dirty=false;err.textContent="";return true};
 dlg.oncancel=e=>{e.preventDefault();q("leave79").click()};q("leave79").onclick=()=>{if(clear())dlg.close()};
 dlg.onclose=()=>{document.getElementById("print79")?.remove();dlg.remove();window.done79=null};
 window.done79=d=>{busy=false;if(d.error||!d.recallSaved65){err.textContent=d.error||"Vérifie le journal avant de recommencer.";return}dirty=false;dlg.close()};
 q("history79").onclick=()=>{
  if(!clear())return;
  try{const a=records().sort((a,b)=>b.start-a.start);zone.innerHTML='<h3>Journal des séances</h3><div id="rows79"></div><button id="more79">Voir la suite</button>';
  (q("more79").onclick=()=>{q("rows79").insertAdjacentHTML("beforeend",a.splice(0,15).map(log79).join("")||"Aucune séance.");q("more79").hidden=!a.length})()
  }catch(e){err.textContent=e.message}
 };
 q("health").onclick=()=>{
  if(!clear())return;
  try{
   const a=records(),m=s.ix79,ids=a.flatMap(x=>[x.id,...x.windows.map(w=>w.id),...x.events.map(e=>e.id),...(x.deferred||[]).map(e=>e.id)]),key=m?.book;
   zone.innerHTML='<h3>État local</h3><p>'+s.codes.length+' codes · '+a.length+' séances, en cours comprise · '+(m&&s.codes.every(c=>m.ids[c.id])?'identifiants élèves présents':'identifiants à initialiser')+'</p><p>'+(!s.archiveGaps621&&a.every(validSession)&&uniq(ids)?'Archives lisibles, aucun identifiant de relevé répété.':'Contrôle incomplet ou doublon. Conserve une copie avant toute restauration.')+'</p><p>Dernier export lancé · '+esc(pref79("out"+key)||"inconnu")+'<br>Copie de cette révision vérifiée · '+esc(m&&pref79("check"+key)===m.revision?"oui":"non")+'</p><label>Vérifier un fichier sans le restaurer<input type="file" id="check79" accept=".json"></label><p role="status" id="answer79"></p><hr><label><input id="essential79" type="checkbox" '+(essential79()?"checked":"")+'> Mode essentiel sur cet appareil</label><p>En Direct, afficher les trois indicateurs sans le raccourci Réussite. Les réglages personnalisés sont conservés.</p>';
   q("essential79").onchange=e=>{pref79("essential",e.target.checked?"1":"0");draw()};
   q("check79").onchange=async e=>{try{const file=e.target.files[0];if(!file)return;if(file.size>maxBackupBytes621)throw Error("Fichier trop volumineux.");
    const d=parse4(await file.text()),same=m&&m.book===d.state.ix79?.book,match=same&&JSON.stringify(d.state)===JSON.stringify(s)&&JSON.stringify(d.legacy)===JSON.stringify(window.legacy79(s.run,s.rev))&&JSON.stringify(d.sessions)===JSON.stringify(window.read79(s.run,s.rev))&&!d.state.archiveGaps621;
    if(match)pref79("check"+key,m.revision);
    q("answer79").textContent=(d.state.archiveGaps621?"Copie partielle":"Format valide")+" · "+d.sessions.length+" archives · "+(match?"État et séances identiques.":same?"Même carnet, contenu différent.":d.state.ix79?"Autre carnet.":"Ancienne copie sans identifiant de carnet.")
   }catch(e){if(q("answer79"))q("answer79").textContent=e.message}}
  }catch(e){err.textContent=e.message}
 };
 q("paper").onclick=()=>{
  if(!clear())return;
  const groups=["tous","CE1","CE2",...groupList(s).map(g=>g.id)].filter(cohort=>selectedCodes({...s,cohort}).length);
  zone.innerHTML='<h3>Observer seul ou à deux</h3><p>Confie uniquement la feuille au collègue. Récupère-la après la séance. Vérifie que les codes correspondent toujours aux mêmes élèves.</p><div class="pair79"><label>Périmètre<select id="team79">'+groups.map(g=>'<option value="'+esc(g)+'" '+(g===s.cohort?'selected':'')+'>'+esc(cohortTitle({...s,cohort:g}))+'</option>').join("")+'</select></label><label>Observateur<select id="who79"><option>Moi</option><option>Collègue</option></select></label></div><div class="pair79"><label>Date<input type="date" id="date79" max="'+day()+'" value="'+day()+'"></label><label>Activité<input id="activity79" maxlength="42"></label><label>Début<input type="time" id="from79"></label><label>Fin<input type="time" id="to79"></label><label>Source<select id="origin79"><option value="papier">Papier</option><option value="memoire">Mémoire</option></select></label><label>Référence<input id="ref79" maxlength="32" value="'+uid79().slice(0,8).toUpperCase()+'"></label></div><p>Pour une reprise, recopie la référence imprimée. Une référence par feuille.</p><button id="list79">Imprimer la liste</button> <button id="plan79">Avec plan</button> <button id="newref79">Nouvelle référence</button><h3>Reprendre les totaux</h3><p>Pour une date passée, choisis « Toute la classe » pour inclure les anciens élèves. Les groupes sont ceux d’aujourd’hui.</p><p>A = absent · 0 = observé sans occurrence · vide = inconnu. Ces totaux rejoignent le bilan sans créer de chronologie.</p><div id="grid79"></div><button class="primary" id="submit79">Vérifier et enregistrer</button>';
  q("newref79").onclick=()=>{q("ref79").value=uid79().replace(/-/g,"").slice(-10).toUpperCase()};
  q("newref79").click();
  const people=()=>{
   const date=val("date79"),cohort=val("team79");
   const rows=agendaDate63(date)&&date<day()?pastCodes716(s,date):s.codes;
   if(cohort==="tous")return rows;
   const members=new Set(selectedCodes({...s,cohort}));
   return rows.filter(c=>members.has(c.id))
  },ref=()=>val("ref79").trim().toUpperCase();
  let team=val("team79"),gridDate=val("date79");
  const table=print=>'<table><thead><tr><th>Code</th><th>A</th><th>Parole</th><th>Aide</th><th>Rappel</th></tr></thead><tbody>'+people().map(c=>'<tr><th>'+esc(c.name)+'</th>'+["a",...K].map(k=>'<td>'+(print?"":'<input aria-label="'+esc(c.name)+' '+k+'" id="'+k+c.id+'" '+(k==="a"?'type="checkbox"':'inputmode="numeric" maxlength="2"')+'>')+'</td>').join("")+'</tr>').join("")+'</tbody></table>';
  q("grid79").innerHTML=table(false);
  q("date79").onchange=()=>{
   const next=val("date79"),saved=new Map();
   if(!agendaDate63(next)||next>day()){q("date79").value=gridDate;return}
   for(const input of q("grid79").querySelectorAll("input")){
    const value=input.type==="checkbox"?input.checked:input.value;
    if(value)saved.set(input.id,value)
   }
   const fields=new Set(people().flatMap(c=>["a",...K].map(k=>k+c.id)));
   if([...saved.keys()].some(id=>!fields.has(id))){
    q("date79").value=gridDate;err.textContent="Date inchangée. Un élève renseigné n’était pas inscrit à cette date. Vérifie les compteurs et les absences.";return
   }
   gridDate=next;err.textContent="";q("grid79").innerHTML=table(false);
   for(const [id,value] of saved)if(value===true)q(id).checked=true;else q(id).value=value
  };
  q("team79").onchange=()=>{if(dirty&&!confirm("Changer de groupe efface les compteurs en cours. Continuer ?")){q("team79").value=team;return}team=val("team79");q("grid79").innerHTML=table(false);dirty=false};
  zone.oninput=e=>{if(e.target.id!=="team79"&&q("grid79"))dirty=true};
  for(const id of ["list79","plan79"])q(id).onclick=()=>{
   if(val("origin79")!=="papier"){err.textContent="Sélectionne Papier pour imprimer.";return}
   if(!/^[A-Z0-9-]{5,32}$/.test(ref())){err.textContent="Référence de 5 à 32 lettres, chiffres ou tirets.";return}
   if(id==="plan79"&&val("date79")<day()&&people().some(c=>!byId(c.id))){err.textContent="Le plan actuel ne contient pas tous ces élèves. Utilise « Imprimer la liste ».";return}
   const node=document.createElement("article");node.id="print79";
   node.innerHTML='<h2>Interactions · '+esc(ref())+' · '+esc(val("who79"))+' · '+people().length+' élèves</h2><p>'+esc(val("date79")||"________")+' · '+esc(val("from79")||"__:__")+' – '+esc(val("to79")||"__:__")+' · '+esc(val("activity79")||"Activité ___________________")+'</p><p>A = absent · 0 = observé sans occurrence · vide = inconnu. Restituer la feuille après observation.</p>'+table(true)+(id==="plan79"?'<div style="break-before:page"><h2>Plan · '+esc(ref())+'</h2>'+map79(s,people())+'</div>':"");
   document.getElementById("print79")?.remove();document.body.append(node);
   window.addEventListener("afterprint",()=>node.remove(),{once:true});window.print()
  };
  q("submit79").onclick=()=>{
   if(busy)return;
   try{
    if(pending||demoReport631||current(s)||writeError||acked<s.rev)throw Error("Mets le Direct en pause et attends la fin de l’enregistrement.");
    const d=val("date79"),ms=k=>new Date(d+"T"+val(k)).getTime(),from=ms("from79"),to=ms("to79");
    if(!isDay(d)||!(from<to&&to<=Date.now()))throw Error("Indique la date et les heures d’une observation terminée.");
    const absent=people().filter(c=>q("a"+c.id).checked).map(c=>c.id);
    const items=K.map(scene=>({scene,values:people().flatMap(c=>{const v=val(scene+c.id).trim();if(!v)return [];if(absent.includes(c.id)||!/^\d{1,2}$/.test(v))throw Error("Vérifie "+c.name+" · de 0 à 99, aucune valeur si absent.");return [[c.id,+v]]})})).filter(i=>i.values.length);
    if(!items.length)throw Error("Renseigne au moins un compteur, même égal à zéro.");
    const pack={d,from,to,activity:val("activity79").trim(),items,paper79:{ref:ref(),source:val("origin79"),peer:val("who79")==="Collègue",absent,group:cohortTitle({...s,cohort:team})}};
    const a=records();checkPaper79(pack,a);
    (d<day()?pastRecall65:todayRecall617)(s,a.filter(x=>x!==s.live),pack,Date.now(),!trial);
    if(!confirm([d,val("who79"),ref(),...items.map(i=>obsName(i.scene)+" · "+i.values.reduce((t,v)=>t+v[1],0))].join(" / ")+" — Ajouter au bilan ?"))return;
    busy=true;request(d<day()?"savePastRecall65":"saveTodayRecall617",{pack,run:s.run,rev:s.rev});
   }catch(e){busy=false;err.textContent=e.message}
  }
 };
 q("paper").click();dlg.showModal()
}

function purge710(){
 try{const prefix="invite710:"+location.pathname.replace(/index[.]html$/,"")+":";
 for(const k of Object.keys(localStorage).filter(k=>k.startsWith(prefix)))if(JSON.parse(localStorage.getItem(k)).expires<Date.now())localStorage.removeItem(k)}catch{}
}
purge710();
window.try710=()=>{if(trial&&s.annual48)dispatch("lab48");else dispatch("annual710")};
function guest710(){
 const {read,download,validate,validateReturn,check,labels}=window.exchange710;
 const dlg=document.createElement("dialog");dlg.id="guest710";dlg.className="ixFields";dlg.setAttribute("aria-label","Observateur invité");
 const q=id=>dlg.querySelector("#"+id),cohorts=["tous","CE1","CE2",...groupList(s).map(g=>g.id)].filter(cohort=>selectedCodes({...s,cohort}).length);
 const run=s.run,book=s.ix79?.book,prefix="invite710:"+location.pathname.replace(/index[.]html$/,"")+":";
 let busy=false;
 function clean(){
  for(const key of Object.keys(localStorage).filter(k=>k.startsWith(prefix))){
   try{if(JSON.parse(localStorage.getItem(key)).expires<Date.now())localStorage.removeItem(key)}catch{}
  }
 }
 dlg.innerHTML='<header><b>Observateur invité · bêta</b><button id="leave710">Fermer</button></header><p>'+(trial?'Essai fictif · ':'')+'Transmets une invitation par un canal adapté. Le collègue ouvre <a target="_blank" rel="noopener" href="./invite.html">la page invité</a> sur son appareil, choisit le fichier puis te rend les totaux.</p><button id="url710">Copier le lien invité</button><details id="make710"><summary>Créer une invitation</summary><label>Classe ou groupe<select id="team710">'+cohorts.map(g=>'<option value="'+esc(g)+'" '+(g===s.cohort?'selected':'')+'>'+esc(cohortTitle({...s,cohort:g}))+'</option>').join("")+'</select></label><p id="codes710"></p>'+K.map(k=>'<label><input id="g'+k+'" type="checkbox" '+(s.scene===k?'checked':'')+'> '+labels[k]+'</label>').join("")+'<label>Date<input type="date" id="day710" value="'+day()+'"></label><label>Début<input type="time" id="from710"></label><label>Fin<input type="time" id="to710"></label><p>Entre 8 h et 17 h. Le fichier contient ces codes, les indicateurs cochés, le créneau et une référence. Aucun profil ni journal. Le retour est accepté ici pendant 14 jours après la séance. Les références expirées sont purgées à la prochaine utilisation. Les fichiers téléchargés restent à supprimer manuellement.</p><button class="primary" id="create710">Télécharger l’invitation</button></details><details id="receive710"><summary>Comparer et intégrer un retour</summary><p>Depuis le même carnet et le même navigateur, après la séance. Vérifie la provenance du fichier auprès du collègue.</p><input type="file" id="file710" accept=".json"><div id="preview710"></div></details><p role="alert" id="msg710"></p>';
 document.body.append(dlg);const alert=t=>q("msg710").textContent=t;
 q("leave710").onclick=()=>{if(!busy)dlg.close()};dlg.oncancel=e=>{if(busy)e.preventDefault()};dlg.onclose=()=>{dlg.remove();window.done710=null};
 q("url710").onclick=async()=>{const url=new URL("./invite.html",location.href).href;try{await navigator.clipboard.writeText(url);alert("Lien copié. Envoie séparément le fichier Invitation.")}catch{alert(url)}};
 const roster=()=>s.codes.filter(c=>selectedCodes({...s,cohort:q("team710").value}).includes(c.id));
 (q("team710").onchange=()=>q("codes710").textContent=roster().map(c=>c.name).join(" · "))();
 function ready(){
  check(book&&book===s.ix79?.book&&s.run===run&&!pending&&!writeError&&acked===s.rev&&!blocked&&!demoReport631,"Attends la sauvegarde et rouvre ce carnet.");
  clean();return [...window.read79(run,s.rev),...s.live?[s.live]:[]]
 }
 q("create710").onclick=()=>{try{
  ready();const team=q("team710").value,people=roster(),date=q("day710").value,from=q("from710").value,to=q("to710").value,scenes=K.filter(k=>q("g"+k).checked);
  check(agendaDate63(date)&&from>="08:00"&&from<to&&to<="17:00"&&scenes.length,"Choisis un indicateur et un créneau entre 8 h et 17 h.");
  const expires=+new Date(date+"T"+to)+14*86400000;check(expires>Date.now(),"Créneau trop ancien.");
  const token=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("");
  const m=validate({type:"ix-invite-1",token,date,from,to,scenes,codes:people.map(c=>c.name)});
  const ids=people.map(c=>s.ix79.ids[c.id]);check(ids.every(Boolean));
  localStorage.setItem(prefix+token,JSON.stringify({book,ids,team,expires,date,from,to,scenes,trial}));
  download("Invitation",m);alert("Téléchargement lancé · "+token.slice(0,8)+". Vérifie le fichier.")
 }catch(e){alert(e.message)}};
 const preview=q("preview710");
 let generation=0;
 q("file710").onchange=async e=>{
  const seq=++generation;preview.replaceChildren();alert("");
  try{
   const r=await read(e.target.files[0]);if(seq!==generation||!dlg.open)return;
   const records=ready();check(typeof r.token==="string"&&/^[a-f0-9]{32}$/.test(r.token));
   const a=JSON.parse(localStorage.getItem(prefix+r.token));check(a&&a.book===book&&a.trial===trial,"Invitation absente, expirée ou associée à un autre carnet.");
   const people=a.ids.map(uid=>s.codes.find(c=>s.ix79.ids[c.id]===uid));check(people.every(Boolean),"Un élève a quitté le carnet. Vérifie les codes avec le collègue.");
   validateReturn(r,{token:r.token,codes:people,scenes:a.scenes});
   const from=+new Date(a.date+"T"+a.from),to=+new Date(a.date+"T"+a.to),ref=r.token.toUpperCase(),d=a.date;
   const paper79={ref,peer:true,source:"invite",group:groupList(s).find(g=>g.id===a.team)?.name||(["CE1","CE2","tous"].includes(a.team)?cohortTitle({...s,cohort:a.team}):"Groupe invité"),absent:people.filter((c,i)=>r.rows[i]==="A").map(c=>c.id)};
   let lines="",excluded=0;const conflicts=new Set();
   const items=a.scenes.map((scene,j)=>{
    const values=[];
    people.forEach((c,i)=>{
     const n=r.rows[i]==="A"?"A":r.rows[i][j];if(n===null)return;
     let total=0,overlap=false,partial=false;
     for(const x of records.filter(x=>x.day===d)){
      for(const w of x.windows)if(w.scene===scene&&w.present.includes(c.id)&&w.start<to&&(w.end??Infinity)>from){
       overlap=true;if(w.start>from||(w.end??Infinity)<to)partial=true;
       total+=x.events.filter(v=>v.w===w.id&&v.kind==="observation"&&!v.cancel&&v.p===c.id&&v.at>=from&&v.at<to).length
      }
      for(const v of x.deferred||[])if(v.scene===scene&&v.from<to&&v.to>from){
       const pair=v.values.find(y=>y[0]===c.id);if(pair){overlap=true;if(v.from!==from||v.to!==to)partial=true;total+=pair[1]}
      }
     }
     if(overlap){excluded++;if(n==="A")conflicts.add(c.id)}else if(n!=="A")values.push([c.id,n]);
     lines+='<tr><td>'+esc(c.name)+' · '+labels[scene]+'</td><td>'+n+'</td><td>'+(overlap?(partial?"Partiel":total):"—")+'</td><td>'+(overlap?"Exclu":n==="A"?"Absent":"Ajouter")+'</td></tr>'
    });return {scene,values}
   }).filter(x=>x.values.length);
   const pack={d,from,to,items,activity:"Observation invitée",paper79};
   paper79.absent=paper79.absent.filter(id=>!conflicts.has(id));
   preview.innerHTML='<p>'+esc(d+' · '+a.from+' – '+a.to+' · '+r.token.slice(0,8))+'</p><table><tr><th>Code actuel</th><th>Invité</th><th>Ici</th><th>Choix</th></tr>'+lines+'</table><p>'+excluded+' chevauchement(s) exclu(s). « Partiel » indique des créneaux différents. Les absences restent propres au retour. Vérifie les codes en cas de renommage.</p>';
   checkPaper79(pack,records);check(items.length,"Comparaison seule. Aucun compteur nouveau à intégrer.");
   check(to<=Date.now(),"Attends la fin du créneau puis rouvre le retour.");
   const rev=s.rev,apply=document.createElement("button");apply.textContent="Intégrer les compteurs nouveaux";apply.className="primary";preview.append(apply);
   apply.onclick=()=>{try{
    if(busy)return;check(rev===s.rev&&!current(s),"Mets le Direct en pause et rouvre le retour.");
    checkPaper79(pack,ready());check(Date.now()<=a.expires,"Invitation expirée.");
    if(!confirm("Ajouter les valeurs indiquées au bilan, sans modifier les observations existantes ?"))return;
    busy=true;q("file710").disabled=true;request(d<day()?"savePastRecall65":"saveTodayRecall617",{pack,run,rev})
   }catch(x){busy=false;q("file710").disabled=false;alert(x.message)}}
  }catch(x){alert(x.message)}finally{q("file710").value=""}
 };
 window.done710=d=>{busy=false;q("file710").disabled=false;if(d.error||!d.recallSaved65)alert(d.error||"Vérifie le journal.");else dlg.close()};
 dlg.showModal()
}
