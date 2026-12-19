import {resolveComponents} from "./composants-p2.mjs";
import {resolveWitness} from "./at05-witness.mjs";
import {validateManifest,catalogueEntries,checkLocation,resourcePaths} from "./p2.js";
const families=["R1","R2","D1","D3"];
const root=new URL("../../",import.meta.url);
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
async function get(url){const response=await fetch(url,{cache:"no-cache",redirect:"error"});if(!response.ok)throw new Error("HTTP "+response.status+" : "+url.pathname);return response}
async function json(url){return (await get(url)).json()}
const icons={R1:"M7 3h10v4h3v14H4V7h3zM8 11h8M8 15h8",R2:"M3 4h18v13H3zM8 21h8M12 17v4",D1:"M4 3h12l4 4v14H4zM8 9h8M8 13h8",D3:"M4 4h16v16H4zM12 8v5M12 16h.01"};
function card(p,m,base,pending){
 const blocked=pending.length>0;
 const a=el(blocked?"article":"a","carte");if(!blocked){const preview=new URL(p.launch==="p2"?"recette-p2.html":p.launch==="at05"?"executer.html":"consulter.html",root);preview.searchParams.set("manifest",p.manifest);a.href=preview.href;}
 const body=el("div","contenu"),top=el("div","entete");
 top.append(el("span","code",m.id),el("span","version","V"+m.version));
 body.append(top,el("h3",null,m.title));
 if(p.description)body.append(el("p","description",p.description));
 if(blocked)body.append(el("p","erreur",pending.join(" · ")+" : lancement indisponible"));
 const visual=el("div","visuel");
 const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),path=document.createElementNS(ns,"path");
 svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");path.setAttribute("d",icons[m.family]);path.setAttribute("fill","none");path.setAttribute("stroke","currentColor");path.setAttribute("stroke-width","1.5");path.setAttribute("stroke-linecap","round");path.setAttribute("stroke-linejoin","round");svg.append(path);visual.append(svg);a.append(body,visual);return a;
}
async function start(){
 const status=document.querySelector("#etat"),target=document.querySelector("#catalogue");
 try{
 const entries=catalogueEntries(await json(new URL("catalogue.json",root)));
 let registry=null;
 if(entries.some(p=>p.launch==="at05"))try{registry=await json(new URL("commun/distributions/catalogue-r2d3.json",root));}catch{/* seul le lancement technique est bloqué */}
 const grouped=new Map(families.map(f=>[f,[]]));let invalid=0,available=0,blocked=0;
 const results=await Promise.all(entries.map(async p=>{
  const family=p.manifest.split("/")[1];
  try{
   const url=new URL(p.manifest,root),base=new URL("./",url),m=await json(url),v=validateManifest(m);
   if(v.errors.length)throw new Error(v.errors.join(" ; "));
   if(!checkLocation(p,m))throw new Error("Le chemin ne correspond pas à family/id/version");
   await Promise.all(resourcePaths(m).map(async path=>{const r=await get(new URL(path,base));if(r.body)await r.body.cancel()}));
   const pending=p.launch==="at05"?(resolveWitness(p,m,registry),[]):p.launch==="p2"?(resolveComponents(m),[]):v.pending;
   return {family,node:card(p,m,base,pending),blocked:pending.length>0};
  }catch(e){return {family,node:el("div","erreur",p.manifest+" : "+e.message),invalid:true}}
 }));
 for(const r of results){grouped.get(r.family).push(r.node);if(r.invalid)invalid++;else if(r.blocked)blocked++;else available++}
 for(const family of families){const section=el("section");section.id=family;section.append(el("h2",null,family));const nodes=grouped.get(family);if(nodes.length){const grid=el("div","grille");grid.append(...nodes);section.append(grid)}else section.append(el("p","vide","Aucun paquet publié dans cette rubrique."));target.append(section)}
 status.textContent=available+" paquet(s) consultable(s), "+blocked+" en attente de raccordement, "+invalid+" en erreur. La consultation ne vaut pas validation d'intégration.";
 if(location.hash){const target=document.getElementById(location.hash.slice(1));if(target)target.scrollIntoView()}
 }catch(e){status.className="erreur";status.textContent="Catalogue indisponible : "+e.message}
}
start();
