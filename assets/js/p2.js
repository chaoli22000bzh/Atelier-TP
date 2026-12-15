export function safePath(v){return typeof v==="string"&&v.length>0&&!/[%\\?#:\u0000-\u001f\u007f]/.test(v)&&v.split("/").every(x=>x!==""&&x!=="."&&x!==".."&&!x.startsWith(".")&&!/^\s|\s$/.test(x));}

export function validateManifest(m){
  const errors=[],pending=[];
  const obj=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const nonempty=v=>typeof v==="string"&&v.trim().length>0;
  const internal=v=>typeof v==="string"&&/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(v);
  const tpId=v=>typeof v==="string"&&/^[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*$/.test(v);
  const array=(v,p)=>{if(!Array.isArray(v)){errors.push(p+" : tableau attendu");return []}return v};
  const items=(v,p,callback)=>{const seen=new Set();for(const [i,item] of array(v,p).entries()){const at=p+"["+i+"]";if(!obj(item)){errors.push(at+" : objet attendu");continue}if(!internal(item.id))errors.push(at+".id invalide");else if(seen.has(item.id))errors.push(at+".id dupliqué");else seen.add(item.id);callback(item,at)}return seen};
  const string=(v,p)=>{if(!nonempty(v))errors.push(p+" : chaîne non vide attendue")};
  const path=(v,p)=>{if(!safePath(v))errors.push(p+" : chemin relatif interdit ou invalide")};
  const refs=(v,p,ids)=>{const seen=new Set();for(const x of array(v,p)){if(typeof x!=="string"||!ids.has(x))errors.push(p+" : référence inconnue");else if(seen.has(x))errors.push(p+" : référence dupliquée");seen.add(x)}};
  if(!obj(m))return {errors:["Manifeste : objet attendu"],pending};
  const keys=["format","schemaVersion","id","version","title","family","entry","missions","resources","modules","host","dependencies"];
  for(const k of Object.keys(m))if(!keys.includes(k))errors.push("Clé racine inconnue : "+k);
  for(const k of keys.slice(0,10))if(!own(m,k))errors.push("Clé obligatoire absente : "+k);
  if(m.format!=="c2-tp")errors.push("format : c2-tp attendu");
  if(m.schemaVersion!==1)errors.push("schemaVersion : entier 1 attendu");
  if(!tpId(m.id))errors.push("id du TP invalide");
  string(m.version,"version");string(m.title,"title");string(m.family,"family");path(m.entry,"entry");
  const resourceIds=items(m.resources,"resources",(r,p)=>{path(r.path,p+".path");if(own(r,"title"))string(r.title,p+".title")});
  const moduleIds=items(m.modules,"modules",(r,p)=>{string(r.type,p+".type");string(r.version,p+".version");if(own(r,"scenario"))path(r.scenario,p+".scenario")});
  if(Array.isArray(m.modules)&&m.modules.length)pending.push("Modules : résolution et compatibilité H1 non recettées");
  if(own(m,"host")){
    if(!obj(m.host))errors.push("host : objet attendu");
    else{if(own(m.host,"apiVersion"))string(m.host.apiVersion,"host.apiVersion");if(own(m.host,"requiredCapabilities"))for(const x of array(m.host.requiredCapabilities,"host.requiredCapabilities"))string(x,"host.requiredCapabilities[]");pending.push("Hôte : capacités et compatibilité à vérifier après H1")}
  }
  if(own(m,"dependencies")){items(m.dependencies,"dependencies",(d,p)=>{string(d.version,p+".version");if(own(d,"type"))string(d.type,p+".type")});if(Array.isArray(m.dependencies)&&m.dependencies.length)pending.push("Dépendances : résolution H1 non recettée")}
  items(m.missions,"missions",(mission,mp)=>{string(mission.title,mp+".title");items(mission.activities,mp+".activities",(a,ap)=>{
    string(a.title,ap+".title");if(own(a,"resourceIds"))refs(a.resourceIds,ap+".resourceIds",resourceIds);if(own(a,"moduleIds"))refs(a.moduleIds,ap+".moduleIds",moduleIds);
    items(a.fields,ap+".fields",(f,fp)=>{string(f.label,fp+".label");if(!["text","textarea","singleChoice","boolean"].includes(f.type))errors.push(fp+".type hors socle P2");if(own(f,"required")&&typeof f.required!=="boolean")errors.push(fp+".required : booléen attendu");
      if(f.type==="singleChoice"){const seen=new Set();const options=array(f.options,fp+".options");if(!options.length)errors.push(fp+".options vide");for(const o of options){if(!obj(o)||!nonempty(o.value)||!nonempty(o.label)){errors.push(fp+".options : value et label attendus");continue}if(seen.has(o.value))errors.push(fp+".options : valeur dupliquée");seen.add(o.value)}}
    })
  })});
  return {errors,pending};
}

export function catalogueEntries(c){
 if(!c||typeof c!=="object"||c.schemaVersion!==1||!Array.isArray(c.paquets))throw new Error("Catalogue invalide : schemaVersion 1 et paquets attendus");
 const seen=new Set();
 return c.paquets.map((p,i)=>{
 if(!p||!safePath(p.manifest)||!/^tp\/(?:R1|R2|D1|D3)\/[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*\/[^/]+\/tp\.json$/.test(p.manifest))throw new Error("Chemin de manifeste invalide à l'entrée "+(i+1));
 if(seen.has(p.manifest))throw new Error("Manifeste dupliqué : "+p.manifest);seen.add(p.manifest);
 if(p.description!==undefined&&typeof p.description!=="string")throw new Error("Description invalide : "+p.manifest);
 return p;
 });
}

export function checkLocation(p,m){const [,family,id,version]=p.manifest.split("/");return family===m.family&&id===m.id&&version===m.version}

export function resourcePaths(m){return [...new Set([m.entry,...m.resources.map(x=>x.path),...m.modules.filter(x=>x.scenario!==undefined).map(x=>x.scenario)])]}
