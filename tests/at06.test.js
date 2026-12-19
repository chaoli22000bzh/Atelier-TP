import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {resolveComponents} from "../assets/js/composants-p2.mjs";
import {createRecipeTransport,createMemoryRecipeStore} from "../commun/hote/transport-recette.mjs";
import {createTpHost} from "../commun/hote/ctp-host-h1.mjs";
const manifest=JSON.parse(readFileSync(new URL("../tp/D1/D1-01/1.0.0/tp.json",import.meta.url)));
test("AT06 · Gantt commun et version exacte",()=>{
  const [g]=resolveComponents(manifest);
  assert.equal(g.id,"gantt");
  assert.equal(g.version,"1.0.0");
  assert.ok(g.urls.every(url=>existsSync(new URL(url))));
  for (const change of [{version:"1.0.1"},{version:"*"},{type:"module"},{id:"absent"}])
    assert.throws(()=>resolveComponents({...manifest,dependencies:[{...manifest.dependencies[0],...change}]}));
  assert.throws(()=>resolveComponents(manifest,["loadWork"]));
  assert.throws(()=>resolveComponents({...manifest,host:{apiVersion:"2"}}));
  assert.throws(()=>resolveComponents({...manifest,modules:[{}]}));
});
test("AT06 · cycle P2, conflit et remise",async()=>{
  const store=createMemoryRecipeStore();
  const open=()=>createTpHost(createRecipeTransport({store,manifest,copyId:"recette-p2"}));
  const host=open(), expected={};
  let revision=0;
  const opt=()=>({expectedRevision:revision,requestId:crypto.randomUUID()});
  const old=opt();
  assert.deepEqual((await host.loadWork()).data.answers,{});
  for(const m of manifest.missions)for(const a of m.activities)for(const f of a.fields){
    const ref=[m.id,a.id,f.id].join("/");
    const value=f.id==="planning"?JSON.stringify({format:"c2-gantt-cells",version:1,cells:[]}):
      f.type==="boolean"?false:f.options?.[0].value??"test";
    expected[ref]=value;
    const r=await host.saveAnswer(ref,value,opt());
    assert.equal(r.revision,++revision,ref);
  }
  assert.equal(revision,95);
  assert.equal((await open().submitWork(old)).code,"CONFLICT");
  assert.deepEqual((await open().loadWork()).data.answers,expected);
  assert.equal((await host.submitWork(opt())).revision,96);
  revision++;
  assert.equal((await open().saveAnswer(Object.keys(expected)[0],null,opt())).code,"UNAUTHORIZED");
});
