// Génération native, vérification intégrale des blobs officiels, recette locale.
import assert from "node:assert/strict";
import {execFileSync,spawnSync} from "node:child_process";
import {readFileSync,writeFileSync,mkdirSync,existsSync,mkdtempSync,rmSync,statSync} from "node:fs";
import {createHash} from "node:crypto";
import {tmpdir} from "node:os";
import {resolve,dirname,join,sep,extname} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {createServer} from "node:http";
import {createRequire} from "node:module";
import {validateManifest,catalogueEntries,checkLocation,resourcePaths} from "../assets/js/p2.js";
import {resolveWitness,nativeContext} from "../assets/js/at05-witness.mjs";
import {resolveDistribution,relativePath} from "../commun/distributions/r2d3-loader.mjs";
import {runBrowserAT05} from "./recette-browser-at05.mjs";
const root=fileURLToPath(new URL("../",import.meta.url));
const r2d3=resolve(process.argv[2]??resolve(root,"../R2D3"));
const publish=process.argv.includes("--publish");
const git=(cwd,args,opts={})=>execFileSync("git",["-C",cwd,...args],{maxBuffer:32*1024*1024,...opts});
const txt=(cwd,args)=>git(cwd,args,{encoding:"utf8"}).trim();
const readJson=p=>JSON.parse(readFileSync(p,"utf8"));
const sha=b=>createHash("sha256").update(b).digest("hex");
const registry=readJson(resolve(root,"commun/distributions/catalogue-r2d3.json"));
const d=resolveDistribution(registry,"30.1.0");
const distPath="distribution/portails/"+d.version;
const generatedPaths=["catalogue.json"];
const definitions=[
 {family:"R2",id:"R2-TEMOIN",actorId:"user-1",supportLevel:1,label:"Nom d’un équipement relevé",instruction:"Consultez le parc puis relevez le nom d’un équipement. Le parc est initialement indépendant du travail D3."},
 {family:"D3",id:"D3-TEMOIN",actorId:"user-2",supportLevel:2,label:"Compte rendu d’intervention",instruction:"Consultez le ticket Incident diagnostic V29 confié au N2, effectuez une vérification puis notez votre constat. Vous pouvez remettre un travail incomplet."}
];
for(const w of definitions)for(const p of ["tp.json","index.html","scenarios/parc-initial.json"])generatedPaths.push("tp/"+w.family+"/"+w.id+"/1.0.0/"+p);
function assertAtelierClean(){
 const status=git(root,["status","--porcelain=v1","-z","--untracked-files=all"],{encoding:"utf8"});
 for(const row of status.split("\0").filter(Boolean)){assert.ok(["?? "," M ","M  ","A  "].includes(row.slice(0,3)),"État Git non pris en charge : "+row);assert.ok(generatedPaths.includes(row.slice(3)),"Modification hors périmètre : "+row);}
}
function sameOrCreate(path,bytes,allowCRLF=false){
 const b=Buffer.from(bytes);
 if(existsSync(path)){const previous=readFileSync(path);if(allowCRLF)assert.equal(previous.toString("utf8").replace(/\r\n/g,"\n"),b.toString("utf8"),"Fichier existant différent : "+path);else assert.deepEqual(previous,b,"Fichier existant différent : "+path);return;}
 mkdirSync(dirname(path),{recursive:true});writeFileSync(path,b,{flag:"wx"});
}
const jsonBytes=x=>JSON.stringify(x,null,2)+"\n";
function html(w){return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+w.id+'</title><style>:root{color-scheme:light dark}*{box-sizing:border-box}body{font:16px/1.5 Arial,sans-serif;margin:12px;background:Canvas;color:CanvasText}h1{font-size:21px;margin:0 0 8px}label,textarea{display:block;width:100%;margin-top:8px}textarea{font:inherit;min-height:90px;padding:8px;color:CanvasText;background:Canvas;border:1px solid GrayText;border-radius:6px}</style></head><body><main><h1>'+w.id+' : '+(w.family==="R2"?"inventaire du parc":"traiter un incident")+'</h1><p>'+w.instruction+'</p><label for="constat">'+w.label+'</label><textarea id="constat" data-tp-field="intervenir/parc/constat"></textarea></main></body></html>\n';}
let server,temp;
try{
 assert.equal(txt(r2d3,["rev-parse","HEAD"]),d.deliverySha,"Checkout R2D3 différent du commit officiel.");
 assert.equal(txt(r2d3,["status","--porcelain","--untracked-files=no"]),"","Checkout R2D3 modifié : utiliser un checkout propre.");
 assertAtelierClean();
 temp=mkdtempSync(join(tmpdir(),"atelier-at05-"));
 const dist=join(temp,"distribution");
 const blob=path=>git(r2d3,["show",d.deliverySha+":"+distPath+"/"+path]);
 const manifestBytes=blob("manifest.json");assert.equal(sha(manifestBytes),d.manifestSha256);
 const official=JSON.parse(manifestBytes);
 assert.equal(official.version,d.version);assert.equal(official.sourceSha,d.sourceSha);
 assert.equal(official.entrypoints.pedagogicalHost.path,d.entry);assert.equal(official.entrypoints.application.path,d.application);
 assert.ok(official.api[d.entry].includes("mountPedagogicalPark"));
 assert.equal(official.files.length,237);
 const expected=new Set(["manifest.json"]);sameOrCreate(join(dist,"manifest.json"),manifestBytes);
 for(const item of official.files){
  assert.ok(relativePath(item.path)&&!expected.has(item.path),"Chemin de distribution invalide : "+item.path);expected.add(item.path);
  const bytes=blob(item.path);assert.equal(bytes.length,item.size,item.path);assert.equal(sha(bytes),item.sha256,item.path);
  sameOrCreate(join(dist,item.path),bytes);
 }
 const paths=txt(r2d3,["ls-tree","-r","--name-only",d.deliverySha,"--",distPath]).split(/\r?\n/).map(x=>x.slice(distPath.length+1));
 assert.deepEqual(paths.sort(),[...expected].sort());
 console.log("PASS AT05-INTEGRITE : "+expected.size+" fichiers Git officiels (237 + manifeste), SHA-256 conformes");
 const fixtureModule=await import(pathToFileURL(join(r2d3,"tests/fixtures/diagnostic-product-v29.mjs")).href);
 const {executeWindowsNetworkCommand}=await import(pathToFileURL(join(r2d3,"src/assembly-windows-network-v1.js")).href);
 const catalogue=readJson(join(root,"catalogue.json"));
 const witnesses=[];
 for(const w of definitions){
  const packagePath="tp/"+w.family+"/"+w.id+"/1.0.0",path=join(root,packagePath);
  const m=readJson(join(root,"recette/at05/brouillons",w.id,"tp.template.json"));
  m.modules[0].version=d.version;m.host={apiVersion:"1",requiredCapabilities:["getContext","loadWork","saveAnswer","submitWork"]};
  m.missions[0].activities[0].fields=[{id:"constat",label:w.label,type:"textarea",required:true}];
  const entry={manifest:packagePath+"/tp.json",description:w.family==="R2"?"Recette native R2D3 N1, remise locale fictive.":"Recette native R2D3 N2, ticket escaladé, remise locale fictive.",launch:"at05"};
  assert.deepEqual(validateManifest(m).errors,[]);assert.ok(checkLocation(entry,m));const launch=resolveWitness(entry,m,registry);
  const parkPath=join(path,"scenarios/parc-initial.json");
  let park;
  if(existsSync(parkPath))park=readJson(parkPath);
  else{
   const fixture=fixtureModule.createProductFixture({scope:{studentId:"autonome",tpId:w.id.toLowerCase()}});
   try{
    if(w.family==="D3"){fixture.start();fixture.bank.tickets.command("escalate",{ticketId:fixture.ticket.id,n2:w.actorId});}
    else{fixture.setActor(w.actorId);const r=executeWindowsNetworkCommand({assembly:fixture.bank.assembly,assetId:fixture.pc.assetId,portId:fixture.pc.portId,commandId:()=>"at05-r2-baseline-ipconfig",command:"ipconfig /all"});assert.equal(r.success,true);}
    fixture.setActor("system-admin");park=fixture.exportPark();
   }finally{fixture.bank.destroy();}
  }
  nativeContext(launch,park);assert.equal(park.scope.tpId,w.id.toLowerCase());
  if(w.family==="D3"){assert.equal(park.d3.tickets[0].escalation.n2,w.actorId);assert.ok(park.pedagogicalTrace.entries.length>0);}
  else assert.equal(park.d3.tickets[0].escalation??null,null);
  sameOrCreate(join(path,"tp.json"),jsonBytes(m),true);sameOrCreate(join(path,"index.html"),html(w),true);
  if(!existsSync(parkPath))sameOrCreate(parkPath,jsonBytes(park));
  for(const p of resourcePaths(m))assert.ok(existsSync(join(path,p)),p);
  const previous=catalogue.paquets.find(p=>p.manifest===entry.manifest);
  if(previous)assert.deepEqual(previous,entry);else catalogue.paquets.push(entry);
  witnesses.push({...w,entry,packagePath,park});
  console.log("PASS AT05-FIXTURE "+w.id+" : "+Buffer.byteLength(JSON.stringify(park))+" octets JSON natif V2, acteur N"+w.supportLevel);
 }
 assert.equal(new Set(witnesses.map(w=>w.park.scope.tpId)).size,2);
 catalogueEntries(catalogue);
 if(JSON.stringify(readJson(join(root,"catalogue.json")))!==JSON.stringify(catalogue))writeFileSync(join(root,"catalogue.json"),jsonBytes(catalogue));
 const tests=spawnSync(process.execPath,["--test",...["p2","at04","at05","at05-native"].map(x=>"tests/"+x+".test.js")],{cwd:root,stdio:"inherit"});
 assert.equal(tests.status,0,"Tests Node en échec.");
 const mime={".html":"text/html; charset=utf-8",".mjs":"text/javascript; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json; charset=utf-8",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp",".jpg":"image/jpeg",".woff2":"font/woff2"};
 const prefix="/R2D3/"+distPath+"/";
 server=createServer((req,res)=>{
  try{
   const pathname=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname);
   if(pathname==="/favicon.ico"){res.writeHead(204);return res.end();}
   const [base,rel]=pathname.startsWith("/Atelier-TP/")?[root,pathname.slice("/Atelier-TP/".length)]:pathname.startsWith(prefix)?[dist,pathname.slice(prefix.length)]:[];
   if(!base)throw Error("hors périmètre");
   let target=resolve(base,rel.endsWith("/")||rel===""?rel+"index.html":rel);
   if(!target.startsWith(resolve(base)+sep)||!statSync(target).isFile())throw Error("hors périmètre");
   res.writeHead(200,{"content-type":mime[extname(target)]??"application/octet-stream","cache-control":"no-store"});res.end(readFileSync(target));
  }catch{res.writeHead(404);res.end("Not found");}
 });
 await new Promise((ok,ko)=>{server.once("error",ko);server.listen(0,"127.0.0.1",ok);});
 const origin="http://127.0.0.1:"+server.address().port;
 const {chromium}=createRequire(join(r2d3,"package.json"))("playwright");
 await runBrowserAT05({chromium,origin,witnesses,distPrefix:prefix});
 console.log("PASS AT05 : intégrité, génération native, Node et Chromium");
 if(publish){
  assert.equal(txt(root,["branch","--show-current"]),"main","Publication réservée à main.");
  const remote=txt(root,["remote","get-url","origin"]);
  assert.ok(/^(https:\/\/github\.com\/|git@github\.com:)chaoli22000bzh\/Atelier-TP(?:\.git)?$/i.test(remote),"Dépôt distant inattendu.");
  assertAtelierClean();
  git(root,["add","--",...generatedPaths],{stdio:"inherit"});
  const staged=txt(root,["diff","--cached","--name-only"]);
  if(staged){assert.ok(staged.split(/\r?\n/).every(p=>generatedPaths.includes(p)));git(root,["commit","-m","AT05 : publier les deux témoins V2 recettés localement"],{stdio:"inherit"});}
  git(root,["push","origin","HEAD:main"],{stdio:"inherit"});
  console.log("CANDIDAT PUBLIE : "+txt(root,["rev-parse","HEAD"]));
 }else console.log("CANDIDAT LOCAL : fichiers générés, aucune publication. Relancer avec -Publier après contrôle.");
}finally{if(server)await new Promise(r=>server.close(r));if(temp)rmSync(temp,{recursive:true,force:true});}
