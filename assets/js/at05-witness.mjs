// Registre de lancement réservé à l'hôte de recette ; aucun rôle dans l'API P2.
import {resolveDistribution} from "../../commun/distributions/r2d3-loader.mjs";
const entries=Object.freeze({
 "R2-TEMOIN":Object.freeze({family:"R2",actorId:"user-1",supportLevel:1}),
 "D3-TEMOIN":Object.freeze({family:"D3",actorId:"user-2",supportLevel:2})
});
export function resolveWitness(entry,m,registry){
 const w=entries[m.id];
 if(entry.launch!=="at05"||!Object.hasOwn(entries,m.id)||m.family!==w.family||m.version!=="1.0.0"||entry.manifest!=="tp/"+w.family+"/"+m.id+"/1.0.0/tp.json"||m.modules.length!==1||m.modules[0].id!=="parc"||m.modules[0].type!=="r2d3"||m.modules[0].version!=="30.1.0"||m.modules[0].scenario!=="scenarios/parc-initial.json"||m.entry!=="index.html"||m.dependencies?.length||m.host?.apiVersion!=="1"||!Array.isArray(m.host.requiredCapabilities)||m.host.requiredCapabilities.some(x=>!["getContext","loadWork","saveAnswer","submitWork"].includes(x)))throw Error("Témoin AT05 hors périmètre.");
 const distribution=resolveDistribution(registry,"30.1.0");if(!distribution.originRoot)throw Error("Distribution officielle requise.");
 return {...w,id:m.id,moduleId:"parc",distribution};
}
export function nativeContext(w,park){
 const actor=Array.isArray(park?.users?.users)?park.users.users.find(u=>u.id===w.actorId):null;
 if(park?.format!=="r2d3-functional-state"||park.version!==2||park.assembly?.format!=="r2d3-assembly-state"||park.scope?.studentId!=="autonome"||park.scope?.tpId!==w.id.toLowerCase()||!park.d3||!Array.isArray(park.pedagogicalTrace?.entries)||park.autonomous?.version!==1||actor?.active!==true||actor.supportLevel!==w.supportLevel||park.autonomous.definition?.scenarioId!==park.assembly.scenarioId)throw Error("Parc natif fonctionnel V2 ou acteur incompatible.");
 return {actorId:w.actorId,supportLevel:w.supportLevel,scope:park.scope,scenarioId:park.assembly.scenarioId,scenarioVersion:park.assembly.scenarioVersion};
}
