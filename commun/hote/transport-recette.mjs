export function createReadOnlyTransport({manifest,copyId,modules=[]}){
 if(typeof copyId!=="string"||!copyId.startsWith("recette-"))throw Error("Contexte fictif obligatoire.");
 return Object.freeze({
  async getContext(){return {ok:true,revision:0,data:{mode:"atelier",capabilities:["getContext","loadWork"],context:{copyId},package:{id:manifest.id,version:manifest.version},modules:JSON.parse(JSON.stringify(modules)),fictif:true}};},
  async loadWork(){return {ok:true,revision:0,data:{answers:{},fictif:true}};}
 });
}

export function createRecipeTransport({manifest,store,copyId="recette-locale",generation=1,simulateModules=false,requireDeposit=false,nativeModules=null,clock=()=>new Date().toISOString(),fault=()=>false}){
 const record=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
 const copy=x=>JSON.parse(JSON.stringify(x));
 const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
 const safeId=x=>typeof x==="string"&&/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(x);
 const uuid=x=>typeof x==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
 if(!/^recette-[a-z0-9-]+$/.test(copyId)||!Number.isSafeInteger(generation)||generation<1||!manifest||!/^[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*$/.test(manifest.id)||!/^\d+\.\d+\.\d+$/.test(manifest.version)||!store||typeof store.transact!=="function")throw Error("Contexte fictif invalide.");
 manifest=copy(manifest);
 const fields=new Map();
 for(const m of manifest.missions)for(const a of m.activities)for(const f of a.fields){const k=[m.id,a.id,f.id].join("/");if(![m.id,a.id,f.id].every(safeId)||fields.has(k))throw Error("Champ P2 invalide");fields.set(k,f)}
 const modules=new Map(manifest.modules.map(m=>[m.id,m]));
 if(modules.size!==manifest.modules.length||[...modules.keys()].some(x=>!safeId(x)))throw Error("Module invalide");
 const native=nativeModules!==null;
 if(native){
  nativeModules=copy(nativeModules);
  if(simulateModules||!requireDeposit||!record(nativeModules)||modules.size!==1||Object.keys(nativeModules).length!==1)throw Error("Mode natif 1A : une instance attendue.");
  for(const [id,m] of modules){const n=nativeModules[id];if(!record(n)||m.type!=="r2d3"||m.version!=="30.1.0"||!safeId(n.actorId)||n.actorId==="system-admin"||![1,2].includes(n.supportLevel)||!record(n.scope)||typeof n.scenarioId!=="string"||typeof n.scenarioVersion!=="string")throw Error("Contexte natif 1A invalide.");}
 }
 const key=JSON.stringify([native?"AT05-native-v1":"AT04-v1",manifest.id,manifest.version,copyId,generation,simulateModules,requireDeposit]);
 const initial=()=>({format:"atelier-h1-fictif-v1",revision:0,answers:{},states:{},evidence:{},deposits:{},submission:null,requests:{}});
 const fail=(code,message,currentRevision)=>({ok:false,code,message,...(currentRevision===undefined?{}:{currentRevision})});
 const success=(data,revision)=>({ok:true,data,revision});
 const capabilities=["getContext","loadWork","saveAnswer","submitWork",...(simulateModules?["saveModuleState","getEvidence"]:[])];
 const moduleContext=[...modules.values()].map(m=>({id:m.id,type:m.type,version:native?m.version:null,requestedVersion:m.version,simulated:simulateModules,resolved:native}));
 const canonical=v=>{
  if(v===null||typeof v==="string"||typeof v==="boolean"||typeof v==="number"&&Number.isFinite(v))return JSON.stringify(v);
  if(Array.isArray(v))return "["+v.map(canonical).join(",")+"]";
  if(record(v)&&(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null))return "{"+Object.keys(v).sort().map(k=>JSON.stringify(k)+":"+canonical(v[k])).join(",")+"}";
  throw Error("Valeur non JSON");
 };
 function read(fn){return store.transact(key,initial,s=>({result:fn(s)}),false);}
 function write(kind,payload,opt,apply){
  if(!opt||!uuid(opt.requestId)||!Number.isSafeInteger(opt.expectedRevision)||opt.expectedRevision<0)return Promise.resolve(fail("INVALID","Options H1 invalides."));
  let fingerprint;
  try{fingerprint=canonical([kind,opt.expectedRevision,payload]);}catch{return Promise.resolve(fail("INVALID","Contenu JSON invalide."))}
  if(fingerprint.length>(native&&kind==="depositNative"?4*1024*1024:65536))return Promise.resolve(fail("TOO_LARGE",native&&kind==="depositNative"?"Limite de dépôt natif fictif : 4 Mio de caractères.":"Limite fictive : 65 536 caractères."));
  return store.transact(key,initial,s=>{
   const requestKey=opt.requestId.toLowerCase(),prev=s.requests[requestKey];
   if(prev)return {result:prev.fingerprint===fingerprint?copy(prev.result):fail("INVALID","requestId déjà lié à un autre contenu.")};
   if(fault("before",kind))throw Error("Incident fictif avant écriture");
   if(Object.keys(s.requests).length>=2000)return {result:fail("TOO_LARGE","Registre fictif plein ; utiliser une nouvelle génération de recette.")};
   let r;
   const candidate=copy(s);
   if(s.revision!==opt.expectedRevision)r=fail("CONFLICT","Révision obsolète.",s.revision);
   else if(s.submission)r=fail("UNAUTHORIZED","Copie fictive déjà remise.",s.revision);
   else if(s.revision===Number.MAX_SAFE_INTEGER)r=fail("TOO_LARGE","Révision maximale.");
   else{
    const x=apply(candidate);
    if(x.ok===false)r=x;
    else{candidate.revision++;r=success({...x,fictif:true},candidate.revision);}
   }
   const next=r.ok?candidate:copy(s);
   next.requests[requestKey]={fingerprint,result:copy(r)};
   return {next,result:r};
  },true).then(r=>{if(r.ok&&fault("after",kind))throw Error("Acquittement fictif perdu");return r;});
 }
 const validAnswer=(field,value)=>value===null||((field.type==="text"||field.type==="textarea")&&typeof value==="string")||(field.type==="boolean"&&typeof value==="boolean")||(field.type==="singleChoice"&&typeof value==="string"&&field.options.some(o=>o.value===value));
 const transport={
  getContext:()=>read(s=>success({mode:"atelier",context:{copyId,generation},package:{id:manifest.id,version:manifest.version},capabilities:[...capabilities],modules:copy(moduleContext),fictif:true},s.revision)),
  loadWork:()=>read(s=>success({answers:copy(s.answers),moduleStates:copy(s.states),deposits:native?Object.fromEntries(Object.entries(s.deposits).map(([id,d])=>[id,{reference:d.reference,revision:d.revision,actorId:d.actorId,fictif:true}])):copy(s.deposits),submission:copy(s.submission),fictif:true},s.revision)),
  saveAnswer:(ref,value,opt)=>write("saveAnswer",{ref,value},opt,s=>{
   if(!fields.has(ref)||!validAnswer(fields.get(ref),value))return fail("INVALID","Champ ou valeur hors manifeste.");
   if(value===null)delete s.answers[ref];else s.answers[ref]=value;
   return {fieldRef:ref};
  }),
  saveModuleState:(id,state,opt)=>{
   if(!simulateModules)return Promise.resolve(fail("UNAVAILABLE","Module fictif non activé."));
   return write("saveModuleState",{id,state},opt,s=>{
    if(!modules.has(id)||!record(state))return fail("INVALID","Instance ou état invalide.");
    const at=clock();s.states[id]={state:copy(state),revision:s.revision+1,reference:"etat-fictif-"+(s.revision+1),fictif:true};
    delete s.deposits[id];
    (s.evidence[id]??=[]).push({moduleId:id,source:"transport-recette-AT04",version:"simulation-1",at,revision:s.revision+1,observation:"État fictif enregistré",verification:"fictive",fictif:true});
    return {reference:s.states[id].reference};
   });
  },
  getEvidence:id=>{
   if(!simulateModules)return Promise.resolve(fail("UNAVAILABLE","Preuve technique indisponible."));
   if(!modules.has(id))return Promise.resolve(fail("INVALID","Instance inconnue."));
   return read(s=>{const obs=copy(s.evidence[id]??[]);return success({observations:obs,provenance:"transport-recette-AT04",version:"simulation-1",coverage:obs.length?{from:obs[0].at,to:obs.at(-1).at}:null,verification:obs.length?"fictive":"indisponible",fictif:true},s.revision)});
  },
  submitWork:opt=>write("submitWork",{},opt,s=>{
   if(requireDeposit&&[...modules.keys()].some(id=>!s.deposits[id]||native&&s.deposits[id].revision!==s.revision))return fail("UNAVAILABLE","Dépôt technique fictif manquant ; remise non confirmée.");
   const incomplete=[...fields].some(([k,f])=>f.required&&!own(s.answers,k));
   s.submission={reference:"remise-fictive-"+(s.revision+1),status:"remis-fictif",at:clock(),incomplete,deposits:Object.values(s.deposits).map(d=>d.reference),fictif:true};
   return copy(s.submission);
  })
 };
 // Opération interne de recette 1A, jamais exposée au paquet ou à la façade H1.
 const depositMock=(id,state,opt)=>{
  if(!simulateModules)return Promise.resolve(fail("UNAVAILABLE","Dépôt fictif non activé."));
  return write("depositMock",{id,state},opt,s=>{
   if(!modules.has(id)||!record(state))return fail("INVALID","Dépôt fictif invalide.");
   s.deposits[id]={reference:"depot-fictif-"+(s.revision+1),state:copy(state),revision:s.revision+1,fictif:true};
   return {reference:s.deposits[id].reference};
  });
 };
 // Le snapshot 1A est natif ; seul son stockage et son acquittement sont fictifs.
 const depositNative=(id,{state,actorId}={},opt)=>{
  if(!native)return Promise.resolve(fail("UNAVAILABLE","Dépôt natif non activé."));
  const n=nativeModules[id];
  if(!n||actorId!==n.actorId)return Promise.resolve(fail("UNAUTHORIZED","Acteur ou instance non autorisé."));
  const actor=Array.isArray(state?.users?.users)?state.users.users.find(u=>u?.id===actorId):null;
  let scopeMatches=false;
  try{scopeMatches=canonical(state.scope)===canonical(n.scope);}catch{}
  if(!record(state)||state.format!=="r2d3-functional-state"||state.version!==2||!scopeMatches||state.assembly?.format!=="r2d3-assembly-state"||state.assembly.scenarioId!==n.scenarioId||state.assembly.scenarioVersion!==n.scenarioVersion||state.autonomous?.version!==1||state.autonomous.definition?.scenarioId!==n.scenarioId||!record(state.d3)||!record(state.pedagogicalTrace)||!Array.isArray(state.pedagogicalTrace.entries)||actor?.active!==true||actor.supportLevel!==n.supportLevel)return Promise.resolve(fail("INVALID","Snapshot natif V2 ou contexte incohérent."));
  return write("depositNative",{id,state,actorId},opt,s=>{
   const reference="depot-natif-fictif-"+(s.revision+1);
   s.deposits[id]={reference,state:copy(state),actorId,revision:s.revision+1,fictif:true};
   return {depositId:reference,reference};
  });
 };
 const inspectNativeDeposit=id=>native?read(s=>success(copy(s.deposits[id]??null),s.revision)):Promise.resolve(fail("UNAVAILABLE","Dépôt natif non activé."));
 return {transport:Object.freeze(transport),depositMock,depositNative,inspectNativeDeposit};
}

export function createMemoryRecipeStore(){
 const records=new Map();let queue=Promise.resolve(),failNext=false;
 return {failNextCommit(){failNext=true},transact(key,initial,action,write){
  const job=queue.then(()=>{const s=records.has(key)?JSON.parse(records.get(key)):initial();const out=action(s);
   if(out.next!==undefined){if(!write)throw Error("Lecture mutante");if(failNext){failNext=false;throw Error("Panne de stockage fictive");}records.set(key,JSON.stringify(out.next));}
   return JSON.parse(JSON.stringify(out.result));
  });queue=job.catch(()=>{});return job;
 }};
}
