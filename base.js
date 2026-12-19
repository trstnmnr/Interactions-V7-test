// Interactions V6.52 RC · fonctions portables extraites du module direct633
const K=["parole","aide","rappel","reussite"], L=["classe","couloir","cour","autre"], PH=["Sans phase","Mise en commun","Travail autonome","Binômes","Transition"], LABEL={parole:"Parole",aide:"Aide",rappel:"Rappel",reussite:"Réussite"};
const copy=x=>JSON.parse(JSON.stringify(x));
const id4=()=>Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,12);
const uniq=a=>new Set(a).size===a.length, safeId=x=>typeof x==="string"&&/^[a-z0-9-]{4,70}$/.test(x);
const count=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const time=n=>count(n,0,8640000000000000);
const pad=n=>String(n).padStart(2,"0");
const day=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());};
const isDay=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d);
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
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const iconPaths={star:'<path d="M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',observer:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.6"/>',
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
const ic=k=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(iconPaths[k]||"")+'</svg>';
const navMark=(k,t)=>ic(k)+'<span class="nav-label">'+t+'</span>';
const timeTxtFmt632=new Intl.DateTimeFormat("fr-FR",{hour:"2-digit",minute:"2-digit"});
const timeTxt=t=>timeTxtFmt632.format(new Date(t));
function logo48(){ const mark='<span class="brand-mark623" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false"><path d="M37 9H19A12 12 0 0 0 7 21v5a12 12 0 0 0 9 12v8l11-8h10a12 12 0 0 0 12-12v-5A12 12 0 0 0 37 9Z" stroke="currentColor" stroke-width="5.6" stroke-linejoin="round"/><path d="M53 30a10 10 0 0 1 4 8v3a10 10 0 0 1-7 10v7l-10-7h-5a10 10 0 0 1-10-8" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/><g class="ix-mark-detail625" fill="currentColor"><circle cx="18" cy="23.5" r="2.7"/><circle cx="28" cy="23.5" r="2.7"/><circle cx="38" cy="23.5" r="2.7"/></g></svg></span>';return mark}
function validCodes(a){
 return Array.isArray(a)&&a.length>=1&&a.length<=48&&a.every(c=>c&&count(c.id,1,1e8)&&typeof c.name==="string"&&/^[A-Z0-9]{1,4}$/.test(c.name)&&["","CE1","CE2"].includes(c.level)&&["","F","G"].includes(c.group))&&uniq(a.map(c=>c.id))&&uniq(a.map(c=>c.name));
}
function validDesks(a,c){
 return Array.isArray(a)&&a.length>=7&&a.length<=84&&a.length%7===0&&a.every(v=>v===-1||v===0||c.includes(v))&&a.filter(x=>x>0).length===c.length&&uniq(a.filter(x=>x>0));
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
