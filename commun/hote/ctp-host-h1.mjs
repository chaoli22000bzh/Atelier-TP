/* C² H1 : façade publique commune, indépendante du transport. 
 * La sécurité, les révisions et les acquittements réels relèvent du serveur C².
 * Aucun stockage, transport fictif ni élévation de rôle dans cette façade.
 */
export const TP_HOST_API_VERSION="1";
export function createTpHost({transport}={}) {
 const names=["getContext","loadWork","saveAnswer","saveModuleState","getEvidence","submitWork"];
 const codes=["UNAVAILABLE","UNAUTHORIZED","INVALID","CONFLICT","TOO_LARGE","FAILED"];
 const localId=/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
 const fieldRef= /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*\/[a-z][a-z0-9]*(?:-[a-z0-9]+)*\/[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
 const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
 const revision=x=>Number.isSafeInteger(x)&&x>=0;
 const record=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
 const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
 const fail=(code,message)=>({ok:false,code,message});
 const invalid=()=>fail("INVALID","Paramètres H1 invalides.");
 const options=x=>record(x)&&revision(x.expectedRevision)&&typeof x.requestId==="string"&&uuid.test(x.requestId);
 const available=name=>typeof transport?.[name]==="function";
 const writeOptions=x=>({expectedRevision:x.expectedRevision,requestId:x.requestId});
 async function invoke(name,args) {
  if(!available(name))return fail("UNAVAILABLE","Service non disponible.");
  try {
   const result=await transport[name](...args);
   if(!record(result))return fail("FAILED","Réponse de l’hôte invalide.");
   if(result.ok===false&&codes.includes(result.code)){
    if(own(result,"currentRevision")&&!revision(result.currentRevision))return fail("FAILED","Révision invalide.");
    return {ok:false,code:result.code,...(typeof result.message==="string"?{message:result.message}:{}),...(own(result,"currentRevision")?{currentRevision:result.currentRevision}:{})};
   }
   if(result.ok!==true||!own(result,"data")||result.data===undefined||!revision(result.revision))
    return fail("FAILED","Acquittement H1 incomplet.");
   if(name==="getContext"){
    const d=result.data;
    if(!record(d)||!["atelier","c2"].includes(d.mode)||!Array.isArray(d.capabilities)||
       new Set(d.capabilities).size!==d.capabilities.length||
       d.capabilities.some(n=>!names.includes(n)||!available(n)))
     return fail("FAILED","Capacités hôte incohérentes.");
   }
   if(name==="loadWork"){
    const d=result.data;
    if(!record(d)||!record(d.answers)||Object.entries(d.answers).some(([k,v])=>!fieldRef.test(k)||!["string","boolean"].includes(typeof v)))
     return fail("FAILED","Collection de réponses invalide.");
   }
   return {ok:true,data:result.data,revision:result.revision};
  }catch{
   return fail("FAILED","Communication avec l’hôte impossible.");
  }
 }
 return Object.freeze({
  async getContext(){return invoke("getContext",[]);},
  async loadWork(){return invoke("loadWork",[]);},
  async saveAnswer(ref,value,opt){
   if(typeof ref!=="string"||!fieldRef.test(ref)||!(value===null||["string","boolean"].includes(typeof value))||!options(opt))return invalid();
   return invoke("saveAnswer",[ref,value,writeOptions(opt)]);
  },
  async saveModuleState(moduleId,state,opt){
   if(typeof moduleId!=="string"||!localId.test(moduleId)||!record(state)||!options(opt))return invalid();
   return invoke("saveModuleState",[moduleId,state,writeOptions(opt)]);
  },
  async getEvidence(moduleId){
   if(typeof moduleId!=="string"||!localId.test(moduleId))return invalid();
   return invoke("getEvidence",[moduleId]);
  },
  async submitWork(opt){
   if(!options(opt))return invalid();
   return invoke("submitWork",[writeOptions(opt)]);
  }
 });
}
