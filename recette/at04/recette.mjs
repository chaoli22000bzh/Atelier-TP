import {createTpHost} from "../../commun/hote/ctp-host-h1.mjs";
import {createRecipeTransport,createMemoryRecipeStore} from "../../commun/hote/transport-recette.mjs";
import {createIndexedRecipeStore} from "../../commun/hote/stockage-recette.mjs";
import {runAT04Checks} from "./controles.mjs";
const $=id=>document.getElementById(id),root=new URL("../../",import.meta.url);
const paths={R1:"tp/R1/R1-TEMOIN/1.0.0/tp.json",R2:"recette/at05/brouillons/R2-TEMOIN/tp.template.json",D3:"recette/at05/brouillons/D3-TEMOIN/tp.template.json"};
const store=createIndexedRecipeStore();
const manifests={};
let current=null,busy=false,pendingOperation=null;
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n};
const opts=revision=>({expectedRevision:revision,requestId:crypto.randomUUID()});
async function fetchManifest(f){if(!manifests[f]){const r=await fetch(new URL(paths[f],root),{redirect:"error",cache:"no-cache"});if(!r.ok)throw Error("Manifeste indisponible");manifests[f]=await r.json()}return manifests[f]}
const msg=t=>$("message").textContent=t;
function lock(on){busy=on;for(const id of ["ouvrir","sauver","relire","remettre","etat-module","preuve","temoin","generation"])$(id).disabled=on;for(const e of $("champs").querySelectorAll("input,textarea,button"))e.disabled=on;if(!on&&current){const done=!!current.work?.submission;$("sauver").disabled=done;$("remettre").disabled=done;$("etat-module").disabled=done;$("sauver").hidden=current.family!=="R1";for(const e of $("champs").querySelectorAll("input,textarea,button"))e.disabled=done;}}
async function perform(fn){if(busy)return;lock(true);try{await fn()}catch(e){msg("Erreur : "+e.message);$("statut").textContent="Erreur de recette : "+e.message;}finally{lock(false)}}
function describe(x){return x.ok?"Acquittement fictif, révision "+x.revision:x.code+" : "+(x.message??"opération refusée")+(x.currentRevision===undefined?"":" (révision "+x.currentRevision+")")}
function draw(){
 const {manifest,work,revision}=current;$("titre").textContent=manifest.id+" · V"+manifest.version;$("revision").textContent="Révision acquittée : "+revision+(work.submission?" · Remise fictive confirmée":" · Travail non remis");
 $("json").textContent=JSON.stringify(work,null,2);$("module").hidden=current.family==="R1";
 $("consigne").textContent=current.family==="R1"?"Les champs ci-dessous proviennent du manifeste R1-TEMOIN. Enregistrez avant de fermer. Un champ non touché reste absent.":"Brouillon AT05 : seul le transport H1 est simulé. La distribution R2D3 n'est pas chargée.";
 const container=$("champs");container.replaceChildren();current.dirty=new Map();
 for(const m of manifest.missions)for(const a of m.activities)for(const f of a.fields){
  const key=[m.id,a.id,f.id].join("/"),value=work.answers[key],present=Object.hasOwn(work.answers,key),box=el("div");box.className="champ";const id="field-"+key.replaceAll("/","-");
  const mark=v=>current.dirty.set(key,v);
  if(f.type==="text"||f.type==="textarea"){
   const label=el("label",f.label);label.htmlFor=id;const input=el(f.type==="text"?"input":"textarea");input.id=id;if(f.type==="text")input.type="text";else input.rows=3;input.value=present?value:"";input.setAttribute("data-tp-field",key);input.addEventListener("input",()=>mark(input.value));box.append(label,input);
  }else{
   const group=el("fieldset");group.append(el("legend",f.label));const options=f.type==="boolean"?[{label:"Oui",value:true},{label:"Non",value:false}]:f.options;
   for(const option of options){const label=el("label"),radio=el("input");radio.type="radio";radio.name=id;radio.value=String(option.value);radio.checked=present&&value===option.value;radio.setAttribute("data-tp-field",key);radio.addEventListener("change",()=>{if(radio.checked)mark(option.value)});label.append(radio,document.createTextNode(option.label));group.append(label)}box.append(group);
  }
  const clear=el("button","Effacer la réponse (absente)");clear.className="effacer";clear.type="button";clear.onclick=()=>{for(const e of box.querySelectorAll("input,textarea"))if(e.type==="radio")e.checked=false;else e.value="";mark(null)};box.append(clear);container.append(box);
 }
}
async function reload(){const x=await current.host.loadWork();if(!x.ok)throw Error(describe(x));current.revision=x.revision;current.work=x.data;draw();}
async function open(){
 if((current?.dirty.size||pendingOperation)&&!confirm("Des modifications ou opérations non confirmées existent. Relire le dernier travail enregistré ?"))return;
 const family=$("temoin").value,generation=Number($("generation").value);if(!Number.isInteger(generation)||generation<1||generation>9999)throw Error("Génération invalide.");
 const manifest=await fetchManifest(family);const a=createRecipeTransport({manifest,store,generation,simulateModules:family!=="R1",requireDeposit:family==="D3"});const host=createTpHost({transport:a.transport});const ctx=await host.getContext();if(!ctx.ok)throw Error(describe(ctx));
 const work=await host.loadWork();if(!work.ok)throw Error(describe(work));pendingOperation=null;current={family,manifest,host,depositMock:a.depositMock,revision:work.revision,work:work.data,dirty:new Map()};$("travail").hidden=false;$("statut").textContent="Contexte fictif ouvert : "+manifest.id+", génération "+generation;const original=$("original");original.replaceChildren();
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
$("relire").onclick=()=>perform(async()=>{if((current.dirty.size||pendingOperation)&&!confirm("Abandonner la saisie non confirmée et relire le dernier travail enregistré ?"))return;await reload();pendingOperation=null;msg("Dernier travail acquitté relu.")});
$("etat-module").onclick=()=>perform(async()=>{const state={action:"recette",counter:(current.work.moduleStates.parc?.state.counter??0)+1};const x=await callWrite("state",state,o=>current.host.saveModuleState("parc",state,o));if(x?.ok){await reload();msg(describe(x))}});
$("preuve").onclick=()=>perform(async()=>{const x=await current.host.getEvidence("parc");$("preuves").textContent=JSON.stringify(x,null,2);msg(describe(x))});
$("remettre").onclick=()=>perform(async()=>{
 if(!confirm("Confirmer cette remise fictive ? Cette génération sera ensuite en lecture seule."))return;
 if(!await saveDirty())return;
 if(current.family==="D3"&&(!current.work.deposits.parc||pendingOperation?.fingerprint.startsWith('["deposit"'))){
  const state=current.work.moduleStates.parc?.state??{action:"snapshot-fictif",counter:0};
  const d=await callWrite("deposit",state,o=>current.depositMock("parc",state,o));if(!d?.ok){msg("Remise non confirmée : "+(d?describe(d):"dépôt fictif non acquitté"));return}
  await reload();
 }
 const x=await callWrite("submit",{},o=>current.host.submitWork(o));if(x?.ok){await reload();msg("Remise fictive confirmée, aucune transmission à C².")}else msg("Travail enregistré, remise non confirmée. "+(x?describe(x):""));
});
$("tests").onclick=async()=>{const b=$("tests");b.disabled=true;try{const [r1,r2,d3]=await Promise.all(["R1","R2","D3"].map(fetchManifest));const results=await runAT04Checks({createTpHost,createRecipeTransport,createMemoryRecipeStore,r1,r2,d3});$("resultats").textContent=results.filter(r=>r.ok).length+"/"+results.length+"\n"+results.map(r=>(r.ok?"OK ":"ÉCHEC ")+r.name+(r.error?" : "+r.error:"")).join("\n")}catch(e){$("resultats").textContent=String(e)}finally{b.disabled=false}};
window.addEventListener("beforeunload",e=>{if(current?.dirty.size||pendingOperation){e.preventDefault();e.returnValue=""}});
perform(open);
