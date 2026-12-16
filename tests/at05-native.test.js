import test from "node:test";
import assert from "node:assert/strict";
import {createRecipeTransport,createMemoryRecipeStore} from "../commun/hote/transport-recette.mjs";
import {createTpHost} from "../commun/hote/ctp-host-h1.mjs";
import {createNativeSubmission} from "../commun/hote/remise-native-recette.mjs";
const manifest={id:"R2-TEST",version:"1.0.0",modules:[{id:"parc",type:"r2d3",version:"30.1.0"}],missions:[{id:"a",activities:[{id:"b",fields:[{id:"c",type:"text",required:true}]}]}]};
const context={actorId:"user-1",supportLevel:1,scope:{studentId:"autonome",tpId:"test"},scenarioId:"test",scenarioVersion:"1"};
const state={format:"r2d3-functional-state",version:2,scope:context.scope,assembly:{format:"r2d3-assembly-state",scenarioId:"test",scenarioVersion:"1"},autonomous:{version:1,definition:{scenarioId:"test"}},users:{users:[{id:"user-1",active:true,supportLevel:1}]},d3:{tickets:[{id:"T1"}]},pedagogicalTrace:{entries:[{action:"test"}]}};
const payload={state,actorId:"user-1"};
const ids=()=>{let n=0;return ()=>"00000000-0000-4000-8000-"+String(++n).padStart(12,"0")};
function setup(extra={}){
 const x=createRecipeTransport({manifest,store:createMemoryRecipeStore(),nativeModules:{parc:context},requireDeposit:true,...extra});
 const host=createTpHost({transport:x.transport}),uuid=ids();
 const ctl=createNativeSubmission({host,depositNative:x.depositNative,moduleId:"parc",actorId:"user-1",revision:0,uuid});
 const handle={async submit(){const r=await ctl.deposit(payload);return r.ok?{ok:true,depositId:r.data.depositId,revision:r.revision}:r;}};
 return {...x,host,ctl,handle};
}
test("1A : deux écritures, remise incomplète, snapshot intact, six services",async()=>{
 const x=setup();assert.equal(Object.keys(x.host).length,6);
 assert.equal((await x.host.getContext()).data.modules[0].version,"30.1.0");
 assert.equal((await x.host.saveModuleState("parc",{}, {expectedRevision:0,requestId:ids()()})).code,"UNAVAILABLE");
 const r=await x.ctl.submit(x.handle);assert.equal(r.ok,true);assert.equal(r.revision,2);assert.equal(r.data.incomplete,true);
 assert.deepEqual((await x.inspectNativeDeposit("parc")).data.state,state);
 assert.equal((await x.host.loadWork()).data.deposits.parc.state,undefined);
 assert.equal((await x.ctl.submit(x.handle)).code,"CONFLICT");
});
test("1A : réponse acquittée, remise complète",async()=>{
 const x=setup();assert.equal((await x.ctl.saveAnswer("a/b/c","PC01")).ok,true);
 const r=await x.ctl.submit(x.handle);assert.equal(r.ok,true);assert.equal(r.revision,3);assert.equal(r.data.incomplete,false);
});
test("1A : refus du mauvais acteur, scénario et remise sans dépôt",async()=>{
 const x=setup(),opt={expectedRevision:0,requestId:ids()()};
 assert.equal((await x.depositNative("parc",{...payload,actorId:"user-2"},opt)).code,"UNAUTHORIZED");
 assert.equal((await x.depositNative("parc",{...payload,state:{...state,version:1}},opt)).code,"INVALID");
 assert.equal((await x.host.submitWork(opt)).code,"UNAVAILABLE");
 assert.equal((await x.host.loadWork()).revision,0);
});
test("1A : perte des deux acquittements après commit, puis rejeu exact",async()=>{
 let losses=2,submittedLosses=2,calls=0;
 const x=setup({fault:(phase,kind)=>phase==="after"&&(kind==="depositNative"?losses-->0:kind==="submitWork"?submittedLosses-->0:false)});
 const h={submit(){calls++;return x.handle.submit();}};
 assert.equal((await x.ctl.submit(h)).ok,false);
 assert.equal((await x.host.loadWork()).revision,1);
 assert.equal((await x.ctl.submit(h)).ok,false);
 assert.equal((await x.host.loadWork()).revision,2);
 const r=await x.ctl.submit(h);assert.equal(r.ok,true);assert.equal(r.revision,2);assert.equal(calls,1);
});
test("1A : conflit et isolation de génération",async()=>{
 const store=createMemoryRecipeStore(),a=setup({store}),b=setup({store}),c=setup({store,generation:2});
 assert.equal((await a.ctl.saveAnswer("a/b/c","PC01")).ok,true);
 // UUID distinct pour le second onglet.
 const opt={expectedRevision:0,requestId:"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"};
 assert.equal((await b.depositNative("parc",payload,opt)).code,"CONFLICT");
 assert.equal((await c.host.loadWork()).revision,0);
 assert.equal((await b.host.loadWork()).data.answers["a/b/c"],"PC01");
});
test("1A : dépôt supérieur à 64 Kio accepté, 4 Mio refusés sans écriture",async()=>{
 const x=setup(),opt={expectedRevision:0,requestId:ids()()};
 assert.equal((await x.depositNative("parc",{...payload,state:{...state,large:"x".repeat(4*1024*1024)}},opt)).code,"TOO_LARGE");
 assert.equal((await x.depositNative("parc",{...payload,state:{...state,large:"x".repeat(100000)}},opt)).ok,true);
});

test("1A : dépôt conservé et finalisation après rechargement sans nouvelle capture",async()=>{
 const x=setup(),opt={expectedRevision:0,requestId:"eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee"};
 assert.equal((await x.depositNative("parc",payload,opt)).ok,true);
 const w=await x.host.loadWork();assert.equal(w.revision,1);
 const resumed=createNativeSubmission({host:x.host,depositNative:x.depositNative,moduleId:"parc",actorId:"user-1",revision:w.revision,existingDeposit:w.data.deposits.parc,uuid:ids()});
 const r=await resumed.submit({submit(){throw Error("Pas de nouveau snapshot");}});
 assert.equal(r.ok,true);assert.equal(r.revision,2);
 assert.deepEqual((await x.inspectNativeDeposit("parc")).data.state,state);
});
test("1A : acquittement du pont incohérent ne finalise pas",async()=>{
 const x=setup();
 const r=await x.ctl.submit({async submit(){await x.ctl.deposit(payload);return {ok:true,depositId:"autre",revision:1};}});
 assert.equal(r.code,"FAILED");const w=await x.host.loadWork();assert.equal(w.revision,1);assert.equal(w.data.submission,null);
});
