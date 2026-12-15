import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {validateManifest,catalogueEntries,checkLocation,resourcePaths} from "../assets/js/p2.js";
const base=new URL("../tp/R1/R1-TEMOIN/1.0.0/",import.meta.url);
const m=JSON.parse(readFileSync(new URL("tp.json",base),"utf8"));
const cases=[
["témoin valide",x=>{},false,false],
["champs vides",x=>{x.missions[0].activities[0].fields=[]},false,false],
["missions vides",x=>{x.missions=[]},false,false],
["module déclaré mais non résolu",x=>{x.modules=[{id:"parc",type:"r2d3",version:"VERSION_COMPATIBLE_A_CONFIRMER",scenario:"scenarios/parc.json"}];x.missions[0].activities[0].moduleIds=["parc"]},false,true],
["dépendance déclarée",x=>{x.dependencies=[{id:"diagcore",version:"^1.0.0"}]},false,true],
["hôte déclaré",x=>{x.host={apiVersion:"1",requiredCapabilities:["saveAnswer"]}},false,true],
["clé absente",x=>{delete x.title},true,false],
["clé racine inconnue",x=>{x.corrige="interdit"},true,false],
["mauvais schema",x=>{x.schemaVersion="1"},true,false],
["id invalide",x=>{x.id="r1-temoin"},true,false],
["traversée",x=>{x.entry="../index.html"},true,false],
["encodage",x=>{x.entry="%2e%2e/index.html"},true,false],
["URL absolue",x=>{x.resources[0].path="https://example.com/a"},true,false],
["chemin absolu",x=>{x.entry="/index.html"},true,false],
["doublon ressource",x=>{x.resources.push(x.resources[0])},true,false],
["référence inconnue",x=>{x.missions[0].activities[0].resourceIds=["inconnue"]},true,false],
["doublon champ",x=>{x.missions[0].activities[0].fields.push(x.missions[0].activities[0].fields[0])},true,false],
["type inconnu",x=>{x.missions[0].activities[0].fields[0].type="number"},true,false],
["required non booléen",x=>{x.missions[0].activities[0].fields[0].required="true"},true,false],
["option dupliquée",x=>{x.missions[0].activities[0].fields[2].options.push({value:"cuivre",label:"Autre"})},true,false],
["scenario hors paquet",x=>{x.modules=[{id:"parc",type:"r2d3",version:"1.0.0",scenario:"../parc.json"}]},true,true]
];
for(const [name,mutate,err,pend] of cases)test(name,()=>{const x=structuredClone(m);mutate(x);const r=validateManifest(x);assert.equal(Boolean(r.errors.length),err,JSON.stringify(r));assert.equal(Boolean(r.pending.length),pend,JSON.stringify(r))});
test("catalogue, emplacement et fichiers",()=>{const c=JSON.parse(readFileSync(new URL("../catalogue.json",import.meta.url),"utf8"));const entries=catalogueEntries(c);for(const p of entries){const url=new URL("../"+p.manifest,import.meta.url);const m=JSON.parse(readFileSync(url,"utf8"));assert.deepEqual(validateManifest(m).errors,[]);assert.ok(checkLocation(p,m));for(const path of resourcePaths(m))assert.ok(existsSync(new URL(path,new URL("./",url))),path)}});
test("liaison HTML du témoin",()=>{const html=readFileSync(new URL(m.entry,base),"utf8");const declared=m.missions.flatMap(m=>m.activities.flatMap(a=>a.fields.map(f=>m.id+"/"+a.id+"/"+f.id)));const actual=[...html.matchAll(/data-tp-field="([^"]+)"/g)].map(x=>x[1]);assert.deepEqual([...new Set(actual)].sort(),declared.sort());assert.match(html,/value="false" data-tp-field="observer\/releve\/releve-effectue"/)});
