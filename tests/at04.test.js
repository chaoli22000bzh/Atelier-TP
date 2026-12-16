import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createTpHost} from "../commun/hote/ctp-host-h1.mjs";
import {createRecipeTransport,createMemoryRecipeStore} from "../commun/hote/transport-recette.mjs";
import {runAT04Checks} from "../recette/at04/controles.mjs";
const read=p=>JSON.parse(readFileSync(new URL("../"+p,import.meta.url),"utf8"));
const results=await runAT04Checks({createTpHost,createRecipeTransport,createMemoryRecipeStore,r1:read("tp/R1/R1-TEMOIN/1.0.0/tp.json"),r2:read("recette/at05/brouillons/R2-TEMOIN/tp.template.json"),d3:read("recette/at05/brouillons/D3-TEMOIN/tp.template.json")});
for(const r of results)test(r.name,()=>assert.ok(r.ok,r.error));
