import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {resolveComponents} from "../assets/js/composants-p2.mjs";
import {validateManifest,resourcePaths} from "../assets/js/p2.js";
const base=new URL("../recette/document-viewer/paquet/1.0.0/",import.meta.url);
const manifest=JSON.parse(readFileSync(new URL("tp.json",base)));
test("document-viewer · version exacte résolue par le registre",()=>{
  assert.deepEqual(validateManifest(manifest).errors,[]);
  for(const path of resourcePaths(manifest))assert.ok(existsSync(new URL(path,base)),path);
  const [viewer]=resolveComponents(manifest);
  assert.equal(viewer.id,"document-viewer");
  assert.equal(viewer.version,"1.0.0");
  assert.deepEqual(viewer.urls.map(url=>url.split("/").slice(-4).join("/")),["document-viewer/1.0.0/viewer.mjs","document-viewer/1.0.0/viewer.css"].map(x=>"composants/"+x));
  assert.ok(viewer.urls.every(url=>existsSync(new URL(url))));
  for(const change of [{version:"1.0.1"},{version:"1"},{type:"module"}])
    assert.throws(()=>resolveComponents({...manifest,dependencies:[{...manifest.dependencies[0],...change}]}));
});
test("document-viewer · aucune ressource externe ni dépendance D3",()=>{
  for(const file of ["viewer.mjs","viewer.css"]){
    const text=readFileSync(new URL("../commun/composants/document-viewer/1.0.0/"+file,import.meta.url),"utf8");
    assert.doesNotMatch(text,/https?:\/\/|\/\/[a-z0-9.-]+\.[a-z]{2,}\/|@import|\bimport\s*\(|\bfrom\s+['"]/i,file);
    assert.doesNotMatch(text,/tps\/D3-0[123]|D3-0[123]\//,file);
  }
  for(const path of resourcePaths(manifest).filter(p=>/\.(png|jpe?g|gif|svg)$/i.test(p)))assert.fail("Visuel non WebP : "+path);
});
