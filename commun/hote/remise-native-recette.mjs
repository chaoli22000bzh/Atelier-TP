// Orchestration 1A privée de l'hôte. Aucune API supplémentaire pour le paquet.
const fail=(code,message)=>({ok:false,code,message});
const copy=x=>JSON.parse(JSON.stringify(x));
export function createNativeSubmission({host,depositNative,moduleId,actorId,revision,existingDeposit=null,uuid=()=>crypto.randomUUID(),onRevision=()=>{}}){
 if(!Number.isSafeInteger(revision)||revision<0)throw Error("Révision de départ invalide.");
 let busy=false,submitted=false,answer=null,deposit=null,final=null,ack=null;
 if(existingDeposit&&(!existingDeposit.reference||existingDeposit.revision!==revision))throw Error("Dépôt conservé à une autre révision.");
 const options=()=>({expectedRevision:revision,requestId:uuid()});
 async function retry(call){
  let r;
  for(let i=0;i<2;i++){
   try{r=await call();}catch{r=fail("FAILED","Acquittement non reçu.");}
   if(r?.ok===true||r?.ok===false&&r.code!=="FAILED")return r;
  }
  return fail("FAILED","Acquittement non confirmé ; réessayer la même opération.");
 }
 function acquired(r){revision=r.revision;onRevision(revision);}
 async function sendDeposit(){
  const p=deposit;
  const r=await retry(()=>depositNative(moduleId,p.payload,p.options));
  if(r.ok){ack=r;acquired(r);}
  else if(r.code!=="FAILED"){deposit=null;ack=null;}
  return r;
 }
 async function finish(){
  const r=await retry(()=>host.submitWork(final));
  if(r.ok){acquired(r);submitted=true;final=null;deposit=null;ack=null;}
  return r;
 }
 return Object.freeze({
  get revision(){return revision;},
  get pending(){return !!(answer||deposit||final);},
  get submitted(){return submitted;},
  async saveAnswer(ref,value){
   if(busy||submitted||deposit||final||existingDeposit)return fail("CONFLICT","Une remise est engagée.");
   if(answer&&(answer.ref!==ref||answer.value!==value))return fail("CONFLICT","Réessayer d'abord la réponse en attente.");
   answer??={ref,value,options:options()};
   busy=true;
   try{const r=await retry(()=>host.saveAnswer(answer.ref,answer.value,answer.options));if(r.ok)acquired(r);if(r.ok||r.code!=="FAILED")answer=null;return r;}finally{busy=false;}
  },
  async deposit(payload){
   if(!busy||submitted||answer||final||deposit)return fail("CONFLICT","Dépôt inattendu.");
   if(payload?.actorId!==actorId)return fail("UNAUTHORIZED","Acteur non autorisé.");
   deposit={payload:copy(payload),options:options()};
   return sendDeposit();
  },
  async submit(handle){
   if(busy||submitted||answer)return fail("CONFLICT","Opération en cours ou travail déjà remis.");
   busy=true;
   try{
    if(final)return await finish();
    if(existingDeposit){final=options();return await finish();}
    if(deposit){
     // Rejouer le même snapshot et le même UUID, sans le régénérer.
     const r=await sendDeposit();if(!r.ok)return r;
    }else{
     let r;
     try{r=await handle.submit();}catch{return fail("FAILED","Dépôt natif non confirmé.");}
     if(!r?.ok)return r??fail("FAILED","Dépôt natif non confirmé.");
     if(!ack||r.depositId!==ack.data.depositId||r.revision!==ack.revision)return fail("FAILED","Acquittement natif incohérent.");
    }
    if(!ack)return fail("FAILED","Dépôt non acquitté.");
    final=options();
    return await finish();
   }finally{busy=false;}
  }
 });
}
