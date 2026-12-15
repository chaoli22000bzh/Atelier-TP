import {catalogueEntries,validateManifest,checkLocation,resourcePaths} from "./p2.js";
const root=new URL("../../",import.meta.url);
const status=document.querySelector("#etat-consultation");
const frame=document.querySelector("#paquet");
async function get(url){const response=await fetch(url,{cache:"no-cache",redirect:"error"});if(!response.ok)throw new Error("HTTP "+response.status+" : "+url.pathname);return response}
async function json(url){return (await get(url)).json()}
async function start(){
 try{
  const path=new URLSearchParams(location.search).get("manifest");
  const entries=catalogueEntries(await json(new URL("catalogue.json",root)));
  const entry=entries.find(p=>p.manifest===path);
  if(!entry)throw new Error("Paquet absent du catalogue.");
  const url=new URL(entry.manifest,root),base=new URL("./",url);
  const m=await json(url),v=validateManifest(m);
  if(v.errors.length)throw new Error(v.errors.join(" ; "));
  if(!checkLocation(entry,m))throw new Error("Emplacement du paquet incompatible.");
  if(v.pending.length)throw new Error(v.pending.join(" ; "));
  await Promise.all(resourcePaths(m).map(async p=>{const r=await get(new URL(p,base));if(r.body)await r.body.cancel()}));
  document.querySelector("#identifiant").textContent=m.id+" · V"+m.version;
  document.querySelector("#retour").href=new URL("#"+m.family,root).href;
  document.title=m.id+" | Atelier-TP";
  frame.title=m.title;
  frame.src=new URL(m.entry,base).href;
  frame.hidden=false;
  status.hidden=true;
 }catch(e){status.className="erreur";status.textContent="Consultation indisponible : "+e.message;}
}
start();
