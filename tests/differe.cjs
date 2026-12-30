// Exécuter avec Node.js 18+ depuis le dépôt, sans dépendance ni données réelles.
// node --test tests/differe.cjs
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path");
const src=fs.readFileSync(path.join(__dirname,"../engine.js"),"utf8");
const {fresh,changeRoll714,pastRecall65,todayRecall617,capture,finish,makeStore,
 changeRecall626,valid,backup4,parse4}=new Function("window","prettyDay",src+
 '\nreturn {fresh,changeRoll714,pastRecall65,todayRecall617,capture,finish,makeStore,changeRecall626,valid,backup4,parse4}')(
 {addEventListener(){}},d=>d.split("-").reverse().join("/"));
const date=n=>"2026-11-"+String(n).padStart(2,"0");
const at=(n,h)=>+new Date(date(n)+"T"+h+":00");
const now=at(30,"16:00");
const move=(s,kind,id,n,archives=[])=>changeRoll714(s,{kind,id,date:date(n),name:"X04",level:"CE1"},archives,date(30));
const pack=(n,id,value=2)=>({d:date(n),activity:"Lecture",from:at(n,"10:00"),to:at(n,"10:20"),
 items:[{scene:"aide",values:[[id,value]]}]});
function fixture(){
 const s=fresh(3);
 s.groups=[{id:"atelier",name:"Atelier",members:[1,2]}];
 capture(s,2,at(4,"08:55"));
 const z=finish(s,at(4,"09:05"));
 move(s,"out",2,5,[z]);move(s,"in",undefined,10,[z]);
 move(s,"out",3,7,[z]);move(s,"back",3,12,[z]);
 assert.ok(valid(s));
 return {s,z};
}
for(const [n,ids] of [[4,[1,2,3]],[5,[1,2,3]],[6,[1,3]],[7,[1,3]],
 [8,[1]],[9,[1]],[10,[1,4]],[11,[1,4]],[12,[1,3,4]],[13,[1,3,4]]]){
 test("Inscriptions au "+date(n),()=>{
  const {s,z}=fixture(),before=JSON.stringify([s,z]);
  for(const id of [1,2,3,4]){
   const run=()=>pastRecall65(s,[z],pack(n,id,0),now);
   if(ids.includes(id)){
    const x=run();
    assert.deepEqual(x.codes.map(c=>c.id).sort(),ids);
    assert.deepEqual(x.deferred[0].values,[[id,0]]);
    assert.equal(x.deferred[0].at,now);
    assert.equal(x.day,date(n));
   }else assert.throws(run,/hors de sa période/);
  }
  assert.equal(JSON.stringify([s,z]),before);
 });
}
test("Deux départs, retours successifs et retour le même jour",()=>{
 const {s}=fixture();
 move(s,"out",3,15);move(s,"back",3,17);move(s,"out",3,20);move(s,"back",3,20);
 for(const n of [4,7,12,15,17,20,21]){
  assert.equal(pastRecall65(s,[],pack(n,3),now).codes.filter(c=>c.id===3).length,1);
 }
 for(const n of [9,16])assert.throws(()=>pastRecall65(s,[],pack(n,3),now),/hors de sa période/);
});
test("Archives intactes sur disque simulé, doublon refusé et sauvegarde relue",()=>{
 const {s,z}=fixture(),files=new Map();
 const fm={joinPath:(a,b)=>a+"/"+b,createDirectory(){},fileExists:p=>files.has(p),
  writeString:(p,v)=>files.set(p,v),readString:p=>files.get(p)};
 const store=makeStore(fm,"test");
 store.restore({state:s,sessions:[z],legacy:[]});
 const previous=[...files].filter(([p])=>p.includes("/a-"));
 assert.equal(previous.length,1);
 const before=store.state,late=pack(4,2,0);
 late.items.push({scene:"rappel",values:[[1,1],[2,4]]});
 store.appendPastRecall65(late,now);
 const saved=[...files];
 assert.throws(()=>store.appendPastRecall65(late,now),/existe déjà/);
 assert.throws(()=>store.appendPastRecall65(pack(6,2),now),/hors de sa période/);
 assert.deepEqual([...files],saved);
 for(const [p,raw] of previous)assert.equal(files.get(p),raw);
 const reopened=makeStore(fm,"test"),st=reopened.state;
 for(const k of ["codes","desks","groups","absent","roll714","live","next"])assert.deepEqual(st[k],before[k]);
 const sessions=reopened.all();
 assert.equal(sessions.length,2);
 assert.deepEqual(sessions[0],z);
 assert.deepEqual(sessions[1].deferred.map(x=>[x.scene,x.values]),[["aide",[[2,0]]],["rappel",[[1,1],[2,4]]]]);
 assert.deepEqual(parse4(backup4(st,sessions)).sessions,sessions);
 const x=sessions[1],op={session:x.id,day:x.day,entry:x.deferred[0].id,pupil:2,value:0,restore:false};
 const withdrawn=changeRecall626(x,op,sessions,now);
 const back=changeRecall626(withdrawn,{...op,restore:true},[z,withdrawn],now);
 assert.deepEqual(back.deferred.find(v=>v.id===op.entry),x.deferred[0]);
});
test("Aujourd’hui et Direct gardent la classe active. Ancien carnet sans dates accepté",()=>{
 const {s}=fixture();
 assert.throws(()=>capture(s,2,now),/présent/);
 assert.throws(()=>todayRecall617(s,[],pack(30,2),now));
 assert.throws(()=>pastRecall65(s,[],pack(30,1),now));
 assert.throws(()=>pastRecall65(s,[],pack(5,99),now));
 assert.deepEqual(pastRecall65(fresh(2),[],pack(1,2),now).codes.map(c=>c.id),[1,2]);
 assert.deepEqual(todayRecall617(s,[],pack(30,4),now).live.deferred[0].values,[[4,2]]);
});
test("Une fiche ne peut pas déclarer absent un élève hors inscription",()=>{
 const {s}=fixture(),p=pack(8,1);
 p.paper79={absent:[2],group:"Classe",peer:false,ref:"FICHE01",source:"papier"};
 assert.throws(()=>pastRecall65(s,[],p,now),/hors de sa période/);
});
test("Remplacement le même jour à 48, sans troncature des valeurs",()=>{
 const s=fresh(48);
 move(s,"out",1,5);move(s,"in",undefined,5);
 const p=pack(5,1);
 p.items[0].values.push([49,0]);
 const z=pastRecall65(s,[],p,now);
 assert.deepEqual(z.codes.map(c=>c.id),[1,49]);
 assert.deepEqual(z.deferred[0].values,[[1,2],[49,0]]);
 p.items[0].values=Array.from({length:49},(_,i)=>[i+1,1]);
 assert.throws(()=>pastRecall65(s,[],p,now),/48 élèves/);
});
