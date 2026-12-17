import {relativePath,prepareR2D3,createDistributionLoader,resolveDistribution} from "./r2d3-loader.mjs";
const root=new URL("../../",import.meta.url);
function localUrl(path){if(!relativePath(path))throw Error("Chemin local invalide.");return new URL(path,root);}
function distUrl(d,path){
 if(!relativePath(path))throw Error("Chemin de distribution invalide.");
 const url=new URL((d.originRoot?"/":"")+d.root+"/"+path,root);
 if(url.origin!==root.origin||!["http:","https:"].includes(url.protocol))throw Error("Origine pédagogique non autorisée.");
 return url;
}
async function get(url){const r=await fetch(url,{redirect:"error",cache:"no-cache"});if(!r.ok)throw Error("HTTP "+r.status+" : "+url.pathname);return r;}
async function readJson(path){return (await get(localUrl(path))).json();}
async function digest(bytes){return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");}
const verified=new Map();
export async function verifyOfficialDistribution(d){
 if(!d.originRoot)throw Error("Distribution pédagogique officielle requise.");
 const key=d.root+"@"+d.manifestSha256;
 if(!verified.has(key))verified.set(key,(async()=>{
  const bytes=await (await get(distUrl(d,"manifest.json"))).arrayBuffer();
  if(await digest(bytes)!==d.manifestSha256)throw Error("Empreinte du manifeste R2D3 incorrecte.");
  const m=JSON.parse(new TextDecoder().decode(bytes));
  if(m.version!==d.version||m.sourceSha!==d.sourceSha||m.entrypoints?.pedagogicalHost?.path!==d.entry||m.entrypoints?.application?.path!==d.application||!m.api?.[d.entry]?.includes("mountPedagogicalPark")||!Array.isArray(m.files))throw Error("Contrat de distribution incorrect.");
  // Vérification des deux points d'entrée au lancement. Le script Windows vérifie tous les fichiers.
  await Promise.all([d.entry,d.application].map(async path=>{
   const entry=m.files.find(f=>f.path===path);
   const payload=await (await get(distUrl(d,path))).arrayBuffer();
   if(!entry||entry.size!==payload.byteLength||entry.sha256!==await digest(payload))throw Error("Intégrité du point d'entrée "+path+" incorrecte.");
  }));
  return m;
 })().catch(e=>{verified.delete(key);throw e;}));
 return verified.get(key);
}
const load=createDistributionLoader(path=>import((path.startsWith("R2D3/distribution/portails/")?new URL("/"+path,root):localUrl(path)).href));
export async function preparePublishedR2D3(manifest,moduleId,packagePath,catalogue){catalogue??=await readJson("commun/distributions/catalogue-r2d3.json");return prepareR2D3({manifest,moduleId,packagePath,catalogue,readJson});}
export async function loadPreparedModule(prepared,catalogue){
 catalogue??=await readJson("commun/distributions/catalogue-r2d3.json");
 const d=resolveDistribution(catalogue,prepared.distribution.version);
 if(d.sourceSha!==prepared.distribution.sourceSha||d.manifestSha256!==prepared.distribution.manifestSha256||prepared.entryPath!==d.root+"/"+d.entry)throw Error("Distribution préparée incohérente.");
 if(d.originRoot)await verifyOfficialDistribution(d);
 const loaded=await load({...prepared,distribution:d});
 return {...loaded,applicationUrl:d.originRoot?distUrl(d,d.application).href:null};
}
