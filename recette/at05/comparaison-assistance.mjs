import {resolveDistribution} from "../../commun/distributions/r2d3-loader.mjs";
import {verifyOfficialDistribution} from "../../commun/distributions/browser-loader.mjs";
const $=id=>document.getElementById(id);
let park=null,actors=[],handle=null,busy=false;
const status=t=>{$("statut").textContent=t};
function lock(on){busy=on;$("fichier").disabled=on;$("acteur").disabled=on||!actors.length;$("ouvrir").disabled=on||!park||!actors.length;}
function close(){handle?.destroy();handle=null;$("park").hidden=true;}
$("fichier").onchange=async()=>{
 if(busy)return;close();park=null;actors=[];$("acteur").replaceChildren();lock(true);
 try{
  const file=$("fichier").files[0];if(!file){status("Sélectionnez votre fichier JSON.");return;}
  if(file.size>16*1024*1024)throw Error("Fichier supérieur à 16 Mio.");
  const p=JSON.parse(await file.text());
  if(p?.format!=="r2d3-functional-state"||p.version!==2||p.assembly?.format!=="r2d3-assembly-state"||!Array.isArray(p.users?.users)||!Array.isArray(p.d3?.tickets)||p.autonomous?.version!==1)throw Error("Parc fonctionnel V2 requis.");
  actors=p.users.users.filter(u=>u.active===true&&typeof u.id==="string"&&u.id!=="system-admin"&&[1,2].includes(u.supportLevel));
  if(!actors.length||new Set(actors.map(u=>u.id)).size!==actors.length)throw Error("Aucun acteur N1/N2 valide ou identifiant en double.");
  const t=p.d3.tickets.find(t=>t.status==="En cours"&&actors.some(u=>u.id===(t.escalation?.n2??t.assignee)));
  for(const u of actors){const o=document.createElement("option");o.value=u.id;o.textContent=[u.firstName,u.lastName].filter(Boolean).join(" ")+" (N"+u.supportLevel+")";$("acteur").append(o);}
  if(t)$("acteur").value=t.escalation?.n2??t.assignee;
  park=p;status(file.name+" : parc prêt, "+p.d3.tickets.length+" ticket(s).");
 }catch(e){park=null;actors=[];$("acteur").replaceChildren();status("Fichier refusé : "+e.message);}finally{lock(false);}
};
$("ouvrir").onclick=async()=>{
 if(busy||!park)return;const actor=actors.find(u=>u.id===$("acteur").value);if(!actor)return;
 close();lock(true);const start=performance.now();
 try{
  status("Vérification de la distribution 30.1.0…");
  const response=await fetch("../../commun/distributions/catalogue-r2d3.json",{cache:"no-cache",redirect:"error"});if(!response.ok)throw Error("Registre indisponible.");
  const d=resolveDistribution(await response.json(),"30.1.0");
  if(!d.originRoot)throw Error("Distribution officielle requise.");
  await verifyOfficialDistribution(d);
  const base="/"+d.root+"/",bridge=await import(base+d.entry);
  status("Chargement du parc pédagogique…");$("park").hidden=false;
  handle=await bridge.mountPedagogicalPark({iframe:$("park"),applicationUrl:base+d.application,park,actorId:actor.id,supportLevel:actor.supportLevel,deposit:async()=>({ok:false,code:"UNAVAILABLE",message:"Aucun dépôt dans ce banc isolé."})});
  status("Parc chargé sous N"+actor.supportLevel+" · R2D3 "+d.version+" · "+((performance.now()-start)/1000).toFixed(1)+" s.");
 }catch(e){close();status("Chargement refusé : "+e.message);}finally{lock(false);}
};
