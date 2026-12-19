import {validateManifest} from "../../assets/js/p2.js";
import {resolveComponents,mountHostComponents} from "../../assets/js/composants-p2.mjs";
import {createRecipeTransport} from "../../commun/hote/transport-recette.mjs";
import {createIndexedRecipeStore} from "../../commun/hote/stockage-recette.mjs";
import {createTpHost} from "../../commun/hote/ctp-host-h1.mjs";
import {bindP2Fields} from "../../commun/hote/liaison-p2-recette.mjs";

const packageBase=new URL("paquet/1.0.0/",import.meta.url);
const frame=document.querySelector("iframe"), theme=document.querySelector("#theme");
if(matchMedia("(max-width:600px)").matches)document.querySelector("details").open=false;
const status=text=>document.querySelector("#state").textContent=text;
const query=new URLSearchParams(location.search);
const generation=Number(query.get("generation")??localStorage.getItem("recette-document-viewer")??1);

async function start(){
  const response=await fetch(new URL("tp.json",packageBase),{cache:"no-cache"});
  if(!response.ok)throw Error("Manifeste indisponible");
  const manifest=await response.json();
  const {errors}=validateManifest(manifest);
  if(errors.length)throw Error(errors.join(" · "));
  const {transport}=createRecipeTransport({manifest,generation,copyId:"recette-document-viewer",store:createIndexedRecipeStore()});
  const host=createTpHost({transport});
  const context=await host.getContext();
  if(!context.ok)throw Error(context.message);
  const components=resolveComponents(manifest,context.data.capabilities);
  await new Promise(resolve=>{frame.addEventListener("load",resolve,{once:true});frame.src=new URL(manifest.entry,packageBase).href;});
  const doc=frame.contentDocument;
  let viewers=await mountHostComponents({doc,packageBase,components});
  const work=await host.loadWork();
  if(!work.ok)throw Error(work.message);
  let revision=work.revision, blocked=false, running=null;
  const pending=new Map();
  const report=()=>status(blocked?"Écriture non confirmée":"Copie fictive "+generation+" · Révision "+revision);
  async function drain(){
    while(pending.size&&!blocked){
      const [ref,value]=pending.entries().next().value;
      pending.delete(ref);
      const result=await host.saveAnswer(ref,value,{requestId:crypto.randomUUID(),expectedRevision:revision});
      if(result.ok)revision=result.revision;else blocked=true;
    }
    report();
  }
  const binding=bindP2Fields({doc,manifest,clearButtons:false,onChange(ref,value){
    pending.set(ref,value);
    status("Enregistrement local…");
    running??=drain().finally(()=>{running=null;});
  }});
  binding.restore(work.data.answers);
  const applyTheme=()=>{if(theme.value)doc.documentElement.dataset.theme=theme.value;else delete doc.documentElement.dataset.theme;};
  theme.onchange=applyTheme;applyTheme();
  window.addEventListener("pagehide",event=>{if(!event.persisted)viewers.destroy();});
  // Accès réservé aux contrôles automatisés de destruction et de réinitialisation.
  window.recetteDocumentViewer=Object.freeze({
    destroy(){viewers.destroy();},
    async remount(){viewers.destroy();viewers=await mountHostComponents({doc,packageBase,components});}
  });
  report();
}
document.querySelector("#reset").onclick=()=>{
  localStorage.setItem("recette-document-viewer",String(Date.now()));
  location.replace(location.pathname);
};
start().catch(error=>status("Ouverture impossible. "+error.message));
