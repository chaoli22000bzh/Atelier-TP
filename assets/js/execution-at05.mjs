import {catalogueEntries,validateManifest,checkLocation,resourcePaths} from "./p2.js";
import {resolveWitness,nativeContext} from "./at05-witness.mjs";
import {preparePublishedR2D3,loadPreparedModule,verifyOfficialDistribution} from "../../commun/distributions/browser-loader.mjs";
import {createRecipeTransport} from "../../commun/hote/transport-recette.mjs";
import {createIndexedRecipeStore} from "../../commun/hote/stockage-recette.mjs";
import {createTpHost} from "../../commun/hote/ctp-host-h1.mjs";
import {createNativeSubmission} from "../../commun/hote/remise-native-recette.mjs";
import {bindP2Fields} from "../../commun/hote/liaison-p2-recette.mjs";
const $=id=>document.getElementById(id),root=new URL("../../",import.meta.url);
// Composant commun officiel de la distribution épinglée, importé seulement à la demande.
async function ask({text,action}){
 try{const {confirmC2}=await import("/R2D3/distribution/portails/30.1.0/src/c2-modal-v1.js");return await confirmC2(text,document,action);}
 catch(e){msg("Confirmation indisponible : "+e.message);return false;}
}
const query=new URLSearchParams(location.search);
const generation=Number(query.get("generation")??"1");
const msg=t=>$("message").textContent=t;
const desc=r=>r.code+" : "+(r.message??"Opération refusée")+(r.currentRevision===undefined?"":" (révision "+r.currentRevision+")");
const json=async path=>{const r=await fetch(new URL(path,root),{cache:"no-cache",redirect:"error"});if(!r.ok)throw Error("HTTP "+r.status+" : "+path);return r.json();};
let ctl,binding,handle,host,work,done=false,busy=false,resuming=false,blocked=false;const dirty=new Map();
function locks(){
 $("sauver").disabled=busy||done||blocked||resuming||!binding||!dirty.size;
 $("remettre").disabled=busy||done||blocked||!binding||(!resuming&&!handle);
 $("ouvrir").disabled=busy;
 binding?.disable(busy||done||blocked||resuming||!!ctl?.pending);
 $("park").inert=busy||done||blocked||!!ctl?.pending;
 $("non-enregistre").hidden=!dirty.size&&!ctl?.pending;
}
function draw(revision){
 $("revision").textContent="Révision acquittée : "+revision+" · "+(done?"Remise fictive confirmée":"Travail non remis");
}
async function readWork(){
 const r=await host.loadWork();if(!r.ok)throw Error(desc(r));
 work=r.data;done=!!work.submission;
 $("depot").textContent=work.deposits.parc?"Dépôt technique natif acquitté localement (fictif) : "+work.deposits.parc.reference:"Aucun dépôt technique acquitté.";
 draw(r.revision);return r;
}
async function saveDirty(){
 for(const [ref,value] of dirty){
  const r=await ctl.saveAnswer(ref,value);
  if(!r.ok){msg(desc(r));if(r.code==="CONFLICT")blocked=true;return false;}
  dirty.delete(ref);
 }
 return true;
}
async function perform(fn){
 if(busy)return;busy=true;locks();
 try{await fn();}catch(e){msg("Opération non confirmée : "+e.message);}finally{busy=false;locks();}
}
$("sauver").onclick=()=>perform(async()=>{if(await saveDirty())msg("Réponses enregistrées localement (fictif).");});
$("remettre").onclick=()=>perform(async()=>{
 if(!ctl.pending&&!await ask({title:"Remettre mon travail",text:"Confirmer cette remise fictive ? Un travail incomplet peut être remis. Aucun envoi à C².",action:"Remettre"}))return;
 if(!resuming&&!await saveDirty())return;
 const r=await ctl.submit(handle);
 if(r.ok){done=true;await readWork();handle?.destroy();handle=null;$("park").hidden=true;msg("Remise fictive confirmée, aucune transmission à C². Travail "+(r.data.incomplete?"incomplet.":"complet."));}
 else{
  // Ne pas avancer la révision du client après lecture d'un autre onglet.
  const observed=await host.loadWork();
  if(observed.ok&&observed.data.deposits.parc)$("depot").textContent="Dépôt technique conservé localement (fictif) : "+observed.data.deposits.parc.reference;
  if(r.code==="CONFLICT")blocked=true;
  msg("Remise non confirmée. "+desc(r)+(blocked?" Ouvrez à nouveau cette génération.":""));
 }
});
$("ouvrir").onclick=async()=>{
 if(busy)return;const next=Number($("generation").value);
 if(!Number.isSafeInteger(next)||next<1||next>9999){msg("Génération invalide.");return;}
 if(!done&&!await ask({title:"Ouvrir une génération",text:"Les modifications techniques non déposées seront perdues.",action:"Ouvrir"}))return;
 const u=new URL(location.href);u.searchParams.set("generation",String(next));location.assign(u);
};
$("retour").onclick=async e=>{
 if(done||!ctl)return;e.preventDefault();if(busy)return;
 if(await ask({title:"Retour à l’accueil",text:"Les modifications techniques non déposées seront perdues.",action:"Quitter"}))location.assign($("retour").href);
};
async function start(){
 performance.mark("at05-start");
 try{
  if(!Number.isSafeInteger(generation)||generation<1||generation>9999)throw Error("Génération fictive invalide.");
  $("generation").value=String(generation);
  const path=query.get("manifest"),[catalogue,registry]=await Promise.all([json("catalogue.json"),json("commun/distributions/catalogue-r2d3.json")]);
  const entry=catalogueEntries(catalogue).find(p=>p.manifest===path);
  if(!entry)throw Error("Paquet absent du catalogue.");
  const m=await json(path),v=validateManifest(m);if(v.errors.length||!checkLocation(entry,m))throw Error("Manifeste P2 invalide : "+v.errors.join("; "));
  const w=resolveWitness(entry,m,registry),packagePath=path.slice(0,-"/tp.json".length);
  $("titre").textContent=m.id+" · V"+m.version;document.title=m.id+" | Atelier-TP";
  $("retour").href=new URL("#"+m.family,root).href;
  // Registre déjà lu et vérifié ; lecture du scénario et contrôle de la distribution en parallèle.
  const [prepared]=await Promise.all([preparePublishedR2D3(m,w.moduleId,packagePath,registry),verifyOfficialDistribution(w.distribution)]);
  const loaded=await loadPreparedModule(prepared,registry);
  const park=loaded.scenario,ctx=nativeContext(w,park);
  if(typeof loaded.namespace.mountPedagogicalPark!=="function")throw Error("Pont R2D3 indisponible.");
  const t=createRecipeTransport({manifest:m,store:createIndexedRecipeStore(),generation,requireDeposit:true,nativeModules:{[w.moduleId]:ctx}});
  host=createTpHost({transport:t.transport});
  const context=await host.getContext();if(!context.ok||!m.host.requiredCapabilities.every(c=>context.data.capabilities.includes(c))||context.data.modules[0]?.version!=="30.1.0")throw Error("Capacités H1 incompatibles.");
  const read=await readWork();resuming=!done&&!!work.deposits.parc;
  ctl=createNativeSubmission({host,depositNative:t.depositNative,moduleId:w.moduleId,actorId:w.actorId,revision:read.revision,existingDeposit:resuming?work.deposits.parc:null,onRevision:draw});
  const frame=$("paquet");
  await new Promise((resolve,reject)=>{
   frame.onload=()=>{try{if(frame.contentWindow.location.href!==new URL(packagePath+"/"+m.entry,root).href)throw Error("Document du paquet indisponible.");binding=bindP2Fields({doc:frame.contentDocument,manifest:m,onChange:(ref,value)=>{dirty.set(ref,value);locks();}});binding.restore(work.answers);resolve();}catch(e){reject(e);}};
   frame.src=new URL(packagePath+"/"+m.entry,root).href;
  });
  $("travail").hidden=false;
  $("acteur").textContent="Technicien N"+w.supportLevel+" · R2D3 "+loaded.distribution.version;
  if(!done&&!resuming){
   $("park").hidden=false;
   $("statut").textContent="Chargement du parc pédagogique R2D3…";
   performance.mark("at05-mount-start");
   performance.measure("at05-preparation","at05-start","at05-mount-start");
   handle=await loaded.namespace.mountPedagogicalPark({iframe:$("park"),applicationUrl:loaded.applicationUrl,park,actorId:w.actorId,supportLevel:w.supportLevel,deposit:payload=>ctl.deposit(payload)});
   performance.mark("at05-ready");
   performance.measure("at05-montage-r2d3","at05-mount-start","at05-ready");
   performance.measure("at05-total","at05-start","at05-ready");
   $("statut").textContent="Parc pédagogique chargé automatiquement.";
  }else if(done){$("statut").textContent="Génération déjà remise (lecture seule).";msg("Remise fictive confirmée, aucune transmission à C². Travail "+(work.submission.incomplete?"incomplet.":"complet."));}
  else{$("statut").textContent="Dépôt technique déjà acquitté ; finalisez la remise sans nouveau dépôt.";}
  locks();
 }catch(e){handle?.destroy();$("park").hidden=true;blocked=true;$("statut").textContent="Lancement indisponible : "+e.message;locks();}
}
start();
