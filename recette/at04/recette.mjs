import {createRecipeConfirm} from "../../commun/hote/modale-recette.mjs";
import {createTpHost} from "../../commun/hote/ctp-host-h1.mjs";
import {createRecipeTransport,createMemoryRecipeStore} from "../../commun/hote/transport-recette.mjs";
import {createIndexedRecipeStore} from "../../commun/hote/stockage-recette.mjs";
import {bindP2Fields} from "../../commun/hote/liaison-p2-recette.mjs";
import {runAT04Checks} from "./controles.mjs";
const $=id=>document.getElementById(id),root=new URL("../../",import.meta.url);
const paths={R1:"tp/R1/R1-TEMOIN/1.0.0/tp.json",R2:"recette/at05/brouillons/R2-TEMOIN/tp.template.json",D3:"recette/at05/brouillons/D3-TEMOIN/tp.template.json"};
const store=createIndexedRecipeStore();
const manifests={};
let current=null,busy=false,pendingOperation=null,binding=null;
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
const opts=revision=>({expectedRevision:revision,requestId:crypto.randomUUID()});
async function fetchManifest(f){if(!manifests[f]){const r=await fetch(new URL(paths[f],root),{redirect:"error",cache:"no-cache"});if(!r.ok)throw Error("Manifeste indisponible");manifests[f]=await r.json()}return manifests[f]}
const msg=t=>$("message").textContent=t;
const ask=createRecipeConfirm($("confirmation"));
const hasUnsaved=()=>!!(current?.dirty.size||pendingOperation);
function updateWarning(){$("non-enregistre").hidden=!hasUnsaved();}
function markDirty(ref,value){current.dirty.set(ref,value);updateWarning();}

function lock(on){busy=on;binding?.disable(on||!!current?.work?.submission);for(const id of ["ouvrir","sauver","relire","remettre","etat-module","preuve","temoin","generation"])$(id).disabled=on;for(const e of $("champs").querySelectorAll("input,textarea,button"))e.disabled=on;if(!on&&current){const done=!!current.work?.submission;$("sauver").disabled=done;$("remettre").disabled=done;$("etat-module").disabled=done;$("sauver").hidden=current.family!=="R1";for(const e of $("champs").querySelectorAll("input,textarea,button"))e.disabled=done;}}
async function perform(fn){if(busy)return;const focus=document.activeElement;lock(true);try{await fn()}catch(e){msg("Erreur : "+e.message);$("statut").textContent="Erreur de recette : "+e.message;}finally{lock(false);updateWarning();if(focus?.isConnected&&!focus.disabled&&document.activeElement===document.body)focus.focus();}}
function describe(x){return x.ok?"Acquittement fictif, révision "+x.revision:x.code+" : "+(x.message??"opération refusée")+(x.currentRevision===undefined?"":" (révision "+x.currentRevision+")")}
function draw(){
 const {manifest,work,revision}=current;$("titre").textContent=manifest.id+" · V"+manifest.version;$("revision").textContent="Révision acquittée : "+revision+(work.submission?" · Remise fictive confirmée":" · Travail non remis");
 $("json").textContent=JSON.stringify(work,null,2);$("module").hidden=current.family==="R1";
 $("consigne").textContent=current.family==="R1"?"Les champs sont ceux du TP original. Le banc ajoute la sauvegarde fictive ; enregistrez avant de fermer. Un champ non touché reste absent. Les annexes restent consultables.":"Brouillon AT05 : seul le transport H1 est simulé. La distribution R2D3 n'est pas chargée.";
 current.dirty=new Map();
 binding?.restore(work.answers,current.dirty);
 binding?.disable(busy||!!work.submission);

}
async function reload(){const x=await current.host.loadWork();if(!x.ok)throw Error(describe(x));current.revision=x.revision;current.work=x.data;draw();}
async function open(){
 if(hasUnsaved()&&!await ask({title:"Changer ou reprendre le TP",text:"Des modifications ne sont pas confirmées. Ouvrir le TP sans les conserver ?",action:"Ouvrir le TP"}))return;
 const family=$("temoin").value,generation=Number($("generation").value);if(!Number.isInteger(generation)||generation<1||generation>9999)throw Error("Génération invalide.");
 const manifest=await fetchManifest(family);const a=createRecipeTransport({manifest,store,generation,simulateModules:family!=="R1",requireDeposit:family==="D3"});const host=createTpHost({transport:a.transport});const ctx=await host.getContext();if(!ctx.ok)throw Error(describe(ctx));
 const work=await host.loadWork();if(!work.ok)throw Error(describe(work));pendingOperation=null;current={family,manifest,host,depositMock:a.depositMock,revision:work.revision,work:work.data,dirty:new Map()};$("travail").hidden=false;$("statut").textContent="Contexte fictif ouvert : "+manifest.id+", génération "+generation;binding?.destroy();binding=null;$("preuves").textContent="";const original=$("original");original.replaceChildren();const frame=$("tp-original");frame.hidden=family!=="R1";frame.onload=null;if(family==="R1"){const entry=new URL(paths.R1.replace(/[^/]+$/,"index.html"),root);frame.onload=()=>{binding?.destroy();binding=null;try{if(current?.family!=="R1"||frame.contentWindow.location.href!==entry.href)return;binding=bindP2Fields({doc:frame.contentDocument,manifest:current.manifest,onChange:markDirty});binding.restore(current.work.answers,current.dirty);binding.disable(busy||!!current.work.submission);const note=frame.contentDocument.querySelector(".notice");if(note)note.textContent="Recette H1 fictive : utilisez les commandes de sauvegarde du banc sous ce TP. Aucune donnée réelle.";}catch(e){msg("Liaison P2 indisponible : "+e.message);}};frame.src=entry.href;}else{frame.removeAttribute("src");}
 const link=el("a",family==="R1"?"Consulter le TP et son annexe d'origine (nouvel onglet)":"Consulter le brouillon technique AT05 (nouvel onglet)");link.href=new URL(paths[family].replace(/[^/]+$/,"index.html"),root).href;link.target="_blank";link.rel="noopener";original.append(link);
 draw();msg("Dernier travail local chargé.");
}
async function callWrite(kind,payload,invoke){
 // En cas de perte d'acquittement, même requête et même contenu au prochain essai.
 const fingerprint=JSON.stringify([kind,payload]);
 if(pendingOperation&&pendingOperation.fingerprint!==fingerprint){msg("Une opération reste non confirmée. Rejouez-la à l'identique ou relisez explicitement le travail.");return null}
 const o=pendingOperation?.options??opts(current.revision);pendingOperation={fingerprint,options:o};
 const x=await invoke(o);msg(describe(x));
 if(x.ok){current.revision=Math.max(current.revision,x.revision);pendingOperation=null;}
 else if(x.code!=="FAILED")pendingOperation=null;
 return x;
}
async function saveDirty(){
 for(const [key,value] of [...current.dirty]){
  const x=await callWrite("answer",[key,value],o=>current.host.saveAnswer(key,value,o));
  if(!x?.ok)return false;current.dirty.delete(key);
 }
 return true;
}
$("ouvrir").onclick=()=>perform(open);
$("sauver").onclick=()=>perform(async()=>{if(await saveDirty()){await reload();msg("Réponses enregistrées localement (fictif).")}});
$("relire").onclick=()=>perform(async()=>{if(hasUnsaved()&&!await ask({title:"Relire le travail enregistré",text:"Les modifications non enregistrées seront abandonnées. Le dernier travail enregistré sera conservé.",action:"Relire"}))return;await reload();pendingOperation=null;msg("Dernier travail acquitté relu.")});
$("etat-module").onclick=()=>perform(async()=>{const state={action:"recette",counter:(current.work.moduleStates.parc?.state.counter??0)+1};const x=await callWrite("state",state,o=>current.host.saveModuleState("parc",state,o));if(x?.ok){await reload();msg(describe(x))}});
$("preuve").onclick=()=>perform(async()=>{const x=await current.host.getEvidence("parc");$("preuves").textContent=JSON.stringify(x,null,2);msg(describe(x))});
$("remettre").onclick=()=>perform(async()=>{
 if(!await ask({title:"Remettre mon travail",text:"Confirmer cette remise fictive ? Cette génération sera ensuite en lecture seule. Aucun envoi à C².",action:"Remettre"}))return;
 if(!await saveDirty())return;
 if(current.family==="D3"&&(!current.work.deposits.parc||pendingOperation?.fingerprint.startsWith('["deposit"'))){
  const state=current.work.moduleStates.parc?.state??{action:"snapshot-fictif",counter:0};
  const d=await callWrite("deposit",state,o=>current.depositMock("parc",state,o));if(!d?.ok){msg("Remise non confirmée : "+(d?describe(d):"dépôt fictif non acquitté"));return}
  await reload();
 }
 const x=await callWrite("submit",{},o=>current.host.submitWork(o));if(x?.ok){await reload();msg("Remise fictive confirmée, aucune transmission à C².")}else msg("Travail enregistré, remise non confirmée. "+(x?describe(x):""));
});
$("tests").onclick=async()=>{const b=$("tests");b.disabled=true;try{const [r1,r2,d3]=await Promise.all(["R1","R2","D3"].map(fetchManifest));const results=await runAT04Checks({createTpHost,createRecipeTransport,createMemoryRecipeStore,r1,r2,d3});$("resultats").textContent=results.filter(r=>r.ok).length+"/"+results.length+"\n"+results.map(r=>(r.ok?"OK ":"ÉCHEC ")+r.name+(r.error?" : "+r.error:"")).join("\n")}catch(e){$("resultats").textContent=String(e)}finally{b.disabled=false}};
$("retour-accueil").addEventListener("click",async e=>{
 if(!hasUnsaved())return;
 e.preventDefault();
 if(busy)return;
 const href=e.currentTarget.href;
 await perform(async()=>{if(await ask({title:"Retour à l’accueil",text:"Les modifications non enregistrées seront abandonnées. Le dernier travail enregistré sera conservé.",action:"Quitter"}))location.assign(href);});
});
perform(open);
