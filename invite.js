// Interactions 7.12.0
(()=>{
const q=id=>document.getElementById(id),labels={parole:"Parole",aide:"Aide",rappel:"Rappel"};
const check=(x,msg="Fichier incompatible ou incomplet.")=>{if(!x)throw Error(msg)};
const keys=(o,list)=>o&&Object.keys(o).sort().join(",")===list.split(" ").sort().join(",");
function validate(m){
 check(keys(m,"type token date from to scenes codes")&&m.type==="ix-invite-1"&&typeof m.token==="string"&&/^[a-f0-9]{32}$/.test(m.token));
 check([m.from,m.to].every(h=>typeof h==="string"&&/^(0[89]|1[0-6]):[0-5]\d$|^17:00$/.test(h))&&m.from<m.to&&typeof m.date==="string"&&/^\d{4}-\d\d-\d\d$/.test(m.date)&&new Date(m.date+"T12:00Z").toISOString().slice(0,10)===m.date);
 check(Array.isArray(m.codes)&&m.codes.length&&m.codes.length<=48&&m.codes.every(c=>typeof c==="string"&&/^[A-Z0-9]{1,4}$/.test(c))&&new Set(m.codes).size===m.codes.length);
 check(Array.isArray(m.scenes)&&m.scenes.length&&m.scenes.every(k=>Object.keys(labels).includes(k))&&new Set(m.scenes).size===m.scenes.length);
 return m
}
function validateReturn(r,m){
 check(keys(r,"type token rows")&&r.type==="ix-retour-1"&&r.token===m.token&&Array.isArray(r.rows)&&r.rows.length===m.codes.length);
 check(r.rows.every(row=>row==="A"||Array.isArray(row)&&row.length===m.scenes.length&&row.every(n=>n===null||Number.isInteger(n)&&n>=0&&n<=99)));
 check(r.rows.some(row=>row!=="A"&&row.some(n=>n!==null)),"Indique au moins une valeur, même zéro.");return r
}
async function read(f){check(f&&f.size<32768);try{return JSON.parse(await f.text())}catch{throw Error("JSON illisible.")}}
function download(name,v){
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(v)],{type:"application/json"}));a.download=name+"-"+v.token.slice(0,8)+".json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
window.exchange710={read,download,validate,validateReturn,check,labels};
if(!q("session")||!q("file"))return;
navigator.serviceWorker?.register("./sw.js").then(()=>navigator.serviceWorker.ready).then(()=>q("offline").textContent="Application disponible hors ligne.").catch(()=>{});
let m,rows,scene=0,mode="+1",history=[],dirty=false;
function button(parent,label,fn,active){
 const b=document.createElement("button");b.textContent=label;b.onclick=fn;if(active!==undefined)b.setAttribute("aria-pressed",active);q(parent).append(b);return b
}
function render(){
 q("error").textContent="";q("bar").replaceChildren();q("grid").replaceChildren();
 m.scenes.forEach((k,i)=>button("bar",labels[k],()=>{scene=i;mode="+1";render()},i===scene));
 q("bar").append(document.createElement("br"));
 for(const op of ["+1","Zéro","Absent","Effacer"])button("bar",op,()=>{mode=op;render()},op===mode);
 const hint=document.createElement("span");hint.setAttribute("role","status");
 hint.textContent=({"+1":"+1 au prochain appui","Zéro":"Zéro pour le prochain élève","Absent":"Prochain élève absent sur tout le créneau","Effacer":"Effacer la prochaine valeur choisie"})[mode];q("bar").append(hint);
 m.codes.forEach((code,i)=>{
 const row=rows[i],v=row==="A"?"A":row[scene]??"–";
 const b=button("grid",code,()=>{
 if(row==="A"&&mode!=="Effacer"){q("error").textContent="Efface d’abord l’absence.";return}
 if(mode==="Absent"&&row.some(n=>n!==null)&&!confirm("Effacer tous les compteurs de ce code pour le marquer absent ?"))return;
 if(mode==="+1"&&v===99){q("error").textContent="Maximum de 99 atteint.";return}
 history.push([i,row==="A"?"A":row.slice()]);dirty=true;
 if(mode==="Absent")rows[i]="A";else if(row==="A")rows[i]=m.scenes.map(()=>null);
 else row[scene]=mode==="Effacer"?null:mode==="Zéro"?0:(row[scene]||0)+1;
 mode="+1";render()
 });const n=document.createElement("b");n.textContent=v;b.append(n)
 });
 q("undo").disabled=!history.length;
 q("summary").textContent=m.scenes.map((k,j)=>labels[k]+" · "+rows.reduce((t,r)=>t+(r==="A"?0:r[j]||0),0)+" ("+rows.filter(r=>r!=="A"&&r[j]!==null).length+" codes renseignés)").join(" / ");
}
q("file").onchange=async e=>{try{m=validate(await read(e.target.files[0]));rows=m.codes.map(()=>m.scenes.map(()=>null));q("start").hidden=true;q("session").hidden=false;q("context").textContent=m.date+" · "+m.from+" – "+m.to+" · "+rows.length+" codes · "+m.token.slice(0,8);render()}catch(x){q("error").textContent=x.message}};
q("undo").onclick=()=>{const [i,v]=history.pop();rows[i]=v;dirty=true;render()};
q("save").onclick=()=>{try{download("Retour",validateReturn({type:"ix-retour-1",token:m.token,rows},m));q("error").textContent="Téléchargement lancé. Vérifie le fichier avant de quitter."}catch(x){q("error").textContent=x.message}};
q("clear").onclick=()=>{if(confirm("Supprimer cette saisie de la mémoire ? Vérifie ton fichier avant de quitter.")){dirty=false;location.replace("./invite.html")}};
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=""}};
})();
