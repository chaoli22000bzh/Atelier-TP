export function exactVersion(v){return typeof v==="string"&&/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(v)}

export function relativePath(v){return typeof v==="string"&&v.length>0&&v.split("/").every(p=>/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(p)&&p!=="."&&p!=="..")}

export function resolveDistribution(catalogue,version){
 if(!exactVersion(version))throw Error("Version de distribution exacte obligatoire (H1).");
 if(!catalogue||!Array.isArray(catalogue.distributions))throw Error("Registre interne invalide.");
 const seen=new Set();
 for(const d of catalogue.distributions){
  if(!d||!exactVersion(d.version)||seen.has(d.version)||d.type!=="r2d3"||!/^[a-f0-9]{40}$/.test(d.sourceSha)||!/^[a-f0-9]{64}$/.test(d.manifestSha256)||!relativePath(d.root)||!(d.originRoot===true?d.root==="R2D3/distribution/portails/"+d.version&&d.kind==="module"&&d.entry==="src/pedagogical-bridge-v30-1.js"&&d.application==="index.html"&&/^[a-f0-9]{40}$/.test(d.deliverySha):d.root.startsWith("commun/distributions/r2d3/"+d.version+"/"))||!relativePath(d.entry)||!["module","document"].includes(d.kind)||d.approved!==true)throw Error("Distribution non autorisée ou métadonnées invalides.");
  seen.add(d.version);
 }
 const d=catalogue.distributions.find(d=>d.version===version);
 if(!d)throw Error("Distribution R2D3 "+version+" indisponible : aucune substitution.");
 return {...d};
}

export async function prepareR2D3({manifest,moduleId,packagePath,catalogue,readJson}){
 if(!manifest||!Array.isArray(manifest.modules))throw Error("Manifeste P2 invalide.");
 if(!relativePath(packagePath)||packagePath!=="tp/"+manifest.family+"/"+manifest.id+"/"+manifest.version||!["R1","R2","D1","D3"].includes(manifest.family)||!exactVersion(manifest.version))throw Error("Racine de paquet invalide.");
 const declared=manifest.modules.filter(m=>m.id===moduleId);
 if(declared.length!==1||declared[0].type!=="r2d3")throw Error("Instance R2D3 non déclarée.");
 const m=declared[0];
 if(!relativePath(m.scenario)||!m.scenario.endsWith(".json"))throw Error("Chemin de scénario interdit.");
 const dist=resolveDistribution(catalogue,m.version);
 const entryPath=dist.root+"/"+dist.entry,scenarioPath=packagePath+"/"+m.scenario;
 const scenario=await readJson(scenarioPath);
 if(!scenario||typeof scenario!=="object"||Array.isArray(scenario))throw Error("Scénario JSON invalide.");
 return {moduleId:m.id,distribution:dist,entryPath,scenarioPath,scenario};
}

export function createDistributionLoader(importModule){
 const imports=new Map();
 return async prepared=>{
  if(prepared.distribution.kind!=="module")throw Error("Entrée document : lancement natif à raccorder, aucun import ESM présumé.");
  const key=prepared.entryPath+"@"+prepared.distribution.sourceSha;
  if(!imports.has(key))imports.set(key,Promise.resolve().then(()=>importModule(prepared.entryPath)).catch(e=>{imports.delete(key);throw e}));
  return {namespace:await imports.get(key),scenario:JSON.parse(JSON.stringify(prepared.scenario)),distribution:prepared.distribution,moduleId:prepared.moduleId};
 };
}
