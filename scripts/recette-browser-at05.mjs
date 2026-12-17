import assert from "node:assert/strict";
const byId=id=>"tp/"+(id.startsWith("R2")?"R2":"D3")+"/"+id+"/1.0.0/tp.json";
export async function runBrowserAT05({chromium,origin,witnesses,distPrefix}){
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]}:{});
 const url=(id,generation=1)=>origin+"/Atelier-TP/executer.html?manifest="+encodeURIComponent(byId(id))+"&generation="+generation;
 async function guarded(viewport,colorScheme,fn){
  const context=await browser.newContext({viewport,colorScheme,acceptDownloads:true,reducedMotion:"reduce"}),violations=[],errors=[],downloads=[],bad=[];
  await context.route("**/*",route=>{
   const u=new URL(route.request().url());
   if(u.origin===origin&&!/c2-lab/i.test(u.pathname)&&(u.pathname.startsWith("/Atelier-TP/")||u.pathname.startsWith(distPrefix)||u.pathname==="/favicon.ico"))return route.continue();
   violations.push(u.href);return route.abort();
  });
  const page=async()=>{const p=await context.newPage();p.on("pageerror",e=>errors.push(e.message));p.on("download",d=>downloads.push(d.suggestedFilename()));p.on("response",r=>{if(r.status()>=400)bad.push(r.url()+": "+r.status());});return p;};
  try{await fn({page,context});assert.deepEqual(violations,[],"Requête externe ou C2-Lab");assert.deepEqual(errors,[],"Erreur JS");assert.deepEqual(downloads,[],"Téléchargement manuel inattendu");assert.deepEqual(bad,[],"HTTP en erreur");}finally{await context.close();}
 }
 async function waitText(page,selector,text){await page.locator(selector).filter({hasText:text}).waitFor({timeout:45000});}
 async function open(page,w,generation=1,viaCatalogue=false){
  if(viaCatalogue){await page.goto(origin+"/Atelier-TP/");const card=page.locator("a.carte").filter({hasText:w.id});await card.click({timeout:20000});}
  else await page.goto(url(w.id,generation));
  await waitText(page,"#statut","Parc pédagogique chargé automatiquement.");
  const timing=await page.evaluate(()=>Object.fromEntries(["at05-preparation","at05-montage-r2d3","at05-total"].map(k=>[k,performance.getEntriesByName(k).at(-1)?.duration])));
  assert.ok(Object.values(timing).every(n=>Number.isFinite(n)&&n>=0));console.log("AT05 durée ms",timing);
  const frame=page.frameLocator("#park"),role=frame.locator("#demo-role");
  assert.equal(await role.inputValue(),w.actorId);assert.equal(await role.isDisabled(),true);
  assert.match(await frame.locator("#actor-role").textContent(),new RegExp("N"+w.supportLevel));
  assert.equal(await role.locator('option[value="system-admin"]').count(),0);
  assert.equal(await frame.getByRole("button",{name:"Sauvegardes",exact:true}).count(),0);
  await role.evaluate(select=>{const o=new Option("Administration","system-admin");select.add(o);select.value="system-admin";select.dispatchEvent(new Event("change"));});
  assert.equal(await role.inputValue(),w.actorId);
  await frame.getByRole("link",{name:"PC01",exact:true}).waitFor({timeout:30000});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"Débordement de l'hôte");
  assert.ok(await frame.locator("html").evaluate(el=>el.scrollWidth<=el.ownerDocument.defaultView.innerWidth+2),"Débordement R2D3");
  return frame;
 }
 async function answer(page,value){await page.frameLocator("#paquet").locator("textarea[data-tp-field]").fill(value);await page.locator("#sauver").click();await waitText(page,"#message","Réponses enregistrées localement");}
 async function submit(page,{cancel=false}={}){
  await page.locator("#remettre").click();const modal=page.getByRole("dialog");await modal.waitFor();
  assert.equal(await modal.locator("xpath=../self::*[contains(@class,'c2-modal')]").count(),1,"Composant modal C2 officiel attendu");
  assert.ok(await modal.evaluate(el=>{const s=getComputedStyle(el),body=getComputedStyle(document.body);return s.color===body.color&&el.getBoundingClientRect().width<=innerWidth&&el.scrollWidth<=el.clientWidth+2;}),"Couleurs ou débordement de la modale C2");
  if(cancel){await modal.getByRole("button",{name:"Annuler",exact:true}).click();assert.match(await page.locator("#revision").textContent(),/Travail non remis/);await page.locator("#remettre").click();}
  await modal.getByRole("button",{name:"Remettre",exact:true}).click();
 }
 async function stored(page,id,generation=1){
  return page.evaluate(({id,generation})=>new Promise((resolve,reject)=>{
   const q=indexedDB.open("Atelier-TP-H1-recette",1);
   q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction("copies"),k=JSON.stringify(["AT05-native-v1",id,"1.0.0","recette-locale",generation,false,true]);const r=tx.objectStore("copies").get(k);r.onsuccess=()=>resolve(r.result??null);r.onerror=()=>reject(r.error);tx.oncomplete=()=>db.close();};
  }),{id,generation});
 }
 try{
  for(const [colorScheme,viewport] of [["light",{width:1440,height:950}],["dark",{width:1440,height:950}],["light",{width:390,height:844}],["dark",{width:390,height:844}]]){
   await guarded(viewport,colorScheme,async({page})=>{
    const a=await page(),b=await page(),[r2,d3]=witnesses;
    const frameA=await open(a,r2,1,true),frameB=await open(b,d3,1,true);
    await answer(a,"PC01");
    assert.equal(await stored(b,d3.id),null,"Une écriture R2 ne doit pas créer un travail D3.");
    await submit(a,{cancel:true});await waitText(a,"#message","Travail complet.");
    const r=await stored(a,r2.id);
    assert.equal(r.revision,3);assert.equal(r.submission.incomplete,false);assert.equal(r.deposits.parc.actorId,r2.actorId);
    assert.deepEqual(r.deposits.parc.state.users,r2.park.users);assert.deepEqual(r.deposits.parc.state.d3,r2.park.d3);assert.deepEqual(r.deposits.parc.state.pedagogicalTrace,r2.park.pedagogicalTrace);
    assert.equal(r.submission.deposits[0],r.deposits.parc.reference);
    assert.ok(await a.locator("#remettre").isDisabled());
    // Diagnostic natif N2 sur un ticket escaladé, avec commande Windows tracée.
    const nav=frameB.getByRole("navigation",{name:"Navigation principale"});
    await nav.getByRole("button",{name:"Tickets",exact:true}).click();
    await frameB.getByRole("button",{name:"Incident diagnostic V29",exact:true}).click();
    await frameB.locator(".d3-ticket-heading").getByRole("button",{name:"Diagnostic",exact:true}).click();
    const pc=frameB.locator(".diagnostic-target.diagnostic-selected");
    await pc.getByRole("button",{name:"Sur place",exact:true}).click();
    await pc.locator('[data-app="network-command"]:visible').first().click();
    const command=pc.getByRole("textbox",{name:"Commande Windows"});
    await command.fill("ipconfig /all");await command.press("Enter");
    await frameB.getByRole("button",{name:"Retour au ticket",exact:true}).click();
    await submit(b);await waitText(b,"#message","Travail incomplet.");
    const t=await stored(b,d3.id);
    assert.equal(t.revision,2);assert.equal(t.submission.incomplete,true);assert.equal(t.deposits.parc.actorId,d3.actorId);
    assert.deepEqual(t.deposits.parc.state.users,d3.park.users);
    assert.deepEqual(t.deposits.parc.state.d3.tickets,d3.park.d3.tickets);
    const trace=t.deposits.parc.state.pedagogicalTrace.entries,initial=d3.park.pedagogicalTrace.entries;
    assert.deepEqual(trace.slice(0,initial.length),initial);assert.ok(trace.some(e=>e.source==="windows.command"&&e.request.command==="ipconfig /all"&&e.context.actorId===d3.actorId&&e.context.ticketId==="T1"));
    assert.deepEqual(await stored(a,r2.id),r);
    await a.reload();await waitText(a,"#statut","Génération déjà remise");assert.ok(await a.locator("#remettre").isDisabled());assert.ok(await a.locator("#park").isHidden());
    await open(a,r2,2);assert.match(await a.locator("#revision").textContent(),/Révision acquittée : 0/);
    console.log("PASS AT05-CHROMIUM R2 N1 complet + D3 N2 incomplet, "+colorScheme+" "+viewport.width+" px");
   });
  }
  await guarded({width:1440,height:950},"light",async({page})=>{
   const a=await page(),b=await page(),r2=witnesses[0];
   await open(a,r2,3);await open(b,r2,3);
   await answer(a,"PC01");
   await submit(b);await waitText(b,"#message","CONFLICT");
   const r=await stored(a,r2.id,3);assert.equal(r.revision,1);assert.equal(r.submission,null);assert.deepEqual(r.deposits,{});
   assert.equal(r.answers["intervenir/parc/constat"],"PC01");
   // Historique R1 et contrôles AT04 préservés.
   await a.goto(origin+"/Atelier-TP/");await a.locator("a.carte").filter({hasText:"R1-TEMOIN"}).click();
   await a.frameLocator("#paquet").locator("[data-tp-field]").first().waitFor();
   await a.goto(origin+"/Atelier-TP/recette/at04/");await a.locator("#tests").click();await waitText(a,"#resultats","25/25");
   console.log("PASS AT05-CHROMIUM conflit inter-onglets, AT01-AT04 (R1 et 25/25)");
  });
 }finally{await browser.close();}
}
