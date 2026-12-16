// IndexedDB : transaction exclusive sur le store, acquittement après oncomplete.
export function createIndexedRecipeStore(){
 let opening;
 function open(){
  if(!opening)opening=new Promise((resolve,reject)=>{
   const q=indexedDB.open("Atelier-TP-H1-recette",1);
   q.onupgradeneeded=()=>{q.result.createObjectStore("copies");};
   q.onerror=()=>reject(q.error);q.onblocked=()=>reject(Error("Stockage fictif bloqué."));
   q.onsuccess=()=>{const db=q.result;db.onversionchange=()=>{db.close();opening=undefined};resolve(db)};
  }).catch(e=>{opening=undefined;throw e;});
  return opening;
 }
 return {async transact(key,initial,action,write){
  const db=await open();
  return new Promise((resolve,reject)=>{
   let tx,result,problem;
   try{tx=db.transaction("copies",write?"readwrite":"readonly");}catch(e){reject(e);return}
   tx.oncomplete=()=>resolve(result);
   tx.onabort=()=>reject(problem??tx.error??Error("Transaction annulée."));
   tx.onerror=()=>{problem??=tx.error};
   const store=tx.objectStore("copies"),q=store.get(key);
   q.onsuccess=()=>{try{
    const s=q.result??initial();if(s.format!=="atelier-h1-fictif-v1"||!Number.isSafeInteger(s.revision)||s.revision<0)throw Error("Copie fictive incompatible.");
    const out=action(s);result=out.result;
    if(out.next!==undefined){if(!write)throw Error("Lecture mutante");store.put(out.next,key);}
   }catch(e){problem=e;tx.abort();}};
  });
 }};
}
