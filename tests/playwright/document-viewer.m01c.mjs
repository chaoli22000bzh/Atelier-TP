// Recette automatisée M01C du visualiseur documentaire 1.0.0 (T01 à T19).
// Exécution : depuis un dossier où « playwright » est installé,
//   BASE_URL=http://localhost:8080/Atelier-TP/ C2_DIR=../C2 OUT_DIR=./m01c node <chemin>/document-viewer.m01c.mjs
import {createRequire} from "node:module";
import {createHash} from "node:crypto";
import {readFileSync,mkdirSync,writeFileSync} from "node:fs";
import {execSync} from "node:child_process";
import {fileURLToPath} from "node:url";

const {chromium,firefox}=createRequire(process.cwd()+"/")("playwright");
const BASE=process.env.BASE_URL??"http://localhost:8080/Atelier-TP/";
const RECETTE=BASE+"recette/document-viewer/";
const ATELIER=fileURLToPath(new URL("../../",import.meta.url));
const C2=process.env.C2_DIR??ATELIER+"../C2/";
const OUT=process.env.OUT_DIR??"m01c";
mkdirSync(OUT,{recursive:true});
const origin=new URL(BASE).origin;
const results=[], external=[];

function check(value,message){if(!value)throw Error(message);}
function lum(rgb){const [r,g,b]=rgb.match(/\d+(\.\d+)?/g).slice(0,3).map(Number).map(c=>{c/=255;return c<=.03928?c/12.92:((c+.055)/1.055)**2.4;});return .2126*r+.7152*g+.0722*b;}
const contrast=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05);};

async function session(browser,{options={},url=RECETTE,ready=/Révision \d+/}={}){
  const context=await browser.newContext({viewport:{width:1280,height:800},...options});
  const errors=[], requests=[];
  // Requêtes observées dans tous les onglets. Blocage hors origine : résolution DNS coupée pour Chromium
  // (son routage Playwright fige les images des fenêtres « about:blank »), routage Playwright pour Firefox.
  context.on("request",r=>{requests.push(r.url());if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==origin)external.push(r.url());});
  const page=await context.newPage();
  if(browser.name!=="chromium")await page.route("**/*",route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto(url);
  await page.waitForFunction(re=>new RegExp(re).test(document.querySelector("#state")?.textContent),ready.source,{timeout:15000});
  const frame=page.frames().find(f=>f!==page.mainFrame());
  return {context,page,frame,errors,requests};
}
const S={
  thumb:'[data-c2-document="annexes/schema-reseau.webp"]',
  plan:'[data-c2-document="annexes/plan-baie.webp"]',
  overlay:".c2-dv-overlay",zoom:".c2-dv-controls output",img:".c2-dv-viewport img",msg:".c2-dv-status",
  plus:'.c2-dv-controls button[aria-label="Agrandir"]',minus:'.c2-dv-controls button[aria-label="Réduire"]',
  fit:'.c2-dv-controls button:text-is("Ajuster")',indep:'.c2-dv-controls button:text-is("Fenêtre indépendante")',close:".c2-dv-close"
};
const visible=(f)=>f.evaluate(s=>{const o=document.querySelector(s);return !!o&&!o.hidden;},S.overlay);
const zoom=f=>f.locator(S.zoom).textContent();
const active=f=>f.evaluate(()=>{const a=document.activeElement;return a?.getAttribute("data-c2-document")||a?.getAttribute("aria-label")||a?.textContent.trim();});
const loaded=f=>f.waitForFunction(s=>{const i=document.querySelector(s);return i?.complete&&i.naturalWidth>0;},S.img);
async function until(page,fn,arg){let last;for(let i=0;i<100;i++){last=await page.evaluate(fn,arg).catch(e=>e.message.split("\n")[0]);if(last===true)return;await page.waitForTimeout(100);}throw Error("délai dépassé ("+last+") : "+fn);}
const noErrors=s=>check(!s.errors.length,"Erreurs JavaScript : "+s.errors.join(" | "));

async function openThumb(s,sel=S.thumb){await s.frame.click(sel);check(await visible(s.frame),"visualiseur non ouvert");await loaded(s.frame);}

const tests={
  async T01(b){const s=await session(b);try{
    const info=await s.frame.evaluate(()=>[...document.querySelectorAll('link[data-component="document-viewer"]')].map(l=>[l.dataset.version,l.getAttribute("href"),!!l.sheet]));
    check(info.length===1,"feuille de styles chargée "+info.length+" fois");
    check(info[0][0]==="1.0.0"&&info[0][1].endsWith("/commun/composants/document-viewer/1.0.0/viewer.css")&&info[0][2],"CSS versionné absent : "+info);
    check(s.requests.some(u=>u.endsWith("/commun/composants/document-viewer/1.0.0/viewer.mjs")),"module versionné non chargé");
    noErrors(s);return "1 CSS + module 1.0.0 chargés depuis commun/composants/document-viewer/1.0.0/";
  }finally{await s.context.close();}},
  async T02(b){const s=await session(b);try{
    await openThumb(s);
    const src=await s.frame.getAttribute(S.img,"src"),alt=await s.frame.getAttribute(S.img,"alt");
    check(src.endsWith("/paquet/1.0.0/annexes/schema-reseau.webp"),"src "+src);
    check(alt==="Schéma réseau fictif","alt "+alt);
    check(await s.frame.evaluate(()=>document.querySelector(".c2-dv-overlay").getAttribute("aria-modal"))==="true","aria-modal");
    await s.page.screenshot({path:`${OUT}/${b.name}-T02-ouverture.png`});
    noErrors(s);return "WebP affichée, dialogue modal, titre repris";
  }finally{await s.context.close();}},
  async T03(b){const s=await session(b);try{
    await openThumb(s);
    await s.frame.click(S.plus);check(await zoom(s.frame)==="130 %","+ → "+await zoom(s.frame));
    await s.frame.click(S.minus);check(await zoom(s.frame)==="100 %","− → "+await zoom(s.frame));
    for(let i=0;i<10;i++)await s.frame.click(S.plus);check(await zoom(s.frame)==="600 %","borne haute "+await zoom(s.frame));
    for(let i=0;i<10;i++)await s.frame.click(S.minus);check(await zoom(s.frame)==="50 %","borne basse "+await zoom(s.frame));
    await s.frame.click(S.fit);
    await s.frame.hover(".c2-dv-viewport");await s.page.mouse.wheel(0,-120);await s.page.waitForTimeout(200);
    const wheel=await zoom(s.frame);check(wheel==="112 %","molette "+wheel);
    noErrors(s);return "130 %/100 %, bornes 50–600 %, molette 112 %";
  }finally{await s.context.close();}},
  async T04(b){const s=await session(b);try{
    await openThumb(s);for(let i=0;i<3;i++)await s.frame.click(S.plus);
    await s.frame.click(S.fit);
    const [z,iw,vw]=[await zoom(s.frame),...await s.frame.evaluate(()=>{const v=document.querySelector(".c2-dv-viewport");return [v.querySelector("img").getBoundingClientRect().width,v.clientWidth];})];
    check(z==="100 %"&&Math.abs(iw-vw)<=1,`ajuster ${z} ${iw}/${vw}`);
    noErrors(s);return `100 %, largeur image ${Math.round(iw)} = zone ${vw}`;
  }finally{await s.context.close();}},
  async T05(b){const s=await session(b);try{
    const out=[];
    for(const [how,act] of [["bouton",f=>f.click(S.close)],["Échap",()=>s.page.keyboard.press("Escape")],["fond",f=>f.locator(S.overlay).click({position:{x:4,y:4}})]]){
      await openThumb(s);check(await active(s.frame)==="Fermer","focus initial "+await active(s.frame));
      await act(s.frame);
      check(!await visible(s.frame),"non fermé par "+how);
      const a=await active(s.frame);check(a==="annexes/schema-reseau.webp","focus après "+how+" : "+a);
      check(await s.frame.evaluate(()=>document.body.style.overflow)==="","défilement de page non restauré");
      out.push(how);
    }
    noErrors(s);return "fermeture par "+out.join(", ")+" ; focus rendu à la miniature";
  }finally{await s.context.close();}},
  async T06(b){const s=await session(b);try{
    await s.frame.focus(S.thumb);await s.page.keyboard.press("Enter");await loaded(s.frame);
    check(await active(s.frame)==="Fermer","Entrée → focus "+await active(s.frame));
    await s.page.keyboard.press("Tab");const v=await active(s.frame);check(v.startsWith("Document, défilement"),"Tab → "+v);
    const ring=await s.frame.evaluate(()=>getComputedStyle(document.querySelector(".c2-dv-viewport")).outlineStyle);check(ring!=="none","contour de focus absent");
    await s.page.keyboard.press("Tab");check(await active(s.frame)==="Réduire","Tab boucle → "+await active(s.frame));
    await s.page.keyboard.press("Shift+Tab");check((await active(s.frame)).startsWith("Document"),"Maj+Tab boucle → "+await active(s.frame));
    for(let i=0;i<4;i++)await s.frame.click(S.plus);
    await s.frame.focus(".c2-dv-viewport");for(let i=0;i<5;i++)await s.page.keyboard.press("ArrowDown");
    await s.page.waitForTimeout(300);
    const top=await s.frame.evaluate(()=>document.querySelector(".c2-dv-viewport").scrollTop);check(top>0,"flèches sans défilement");
    await s.page.keyboard.press("Escape");check(!await visible(s.frame)&&await active(s.frame)==="annexes/schema-reseau.webp","Échap/focus");
    noErrors(s);return `Entrée, Tab/Maj+Tab confinés, flèches (scrollTop ${Math.round(top)}), contour ${ring} au Tab, Échap`;
  }finally{await s.context.close();}},
  async T07(b){const s=await session(b);try{
    await openThumb(s);await s.frame.click(S.plus);
    const [popup]=await Promise.all([s.context.waitForEvent("page"),s.frame.click(S.indep)]);
    await until(popup,()=>{const i=document.getElementById("image");return i?.complete&&i.naturalWidth>0;});
    check(!await visible(s.frame),"visualiseur intégré resté ouvert");
    check((await popup.getAttribute("#image","src")).endsWith("schema-reseau.webp"),"image popup");
    await popup.click("#plus");check(await popup.textContent("#percent")==="130 %","+ popup");
    await popup.click("#minus");await popup.click("#minus");check(await popup.textContent("#percent")==="77 %","− popup "+await popup.textContent("#percent"));
    await popup.click("#fit");check(await popup.textContent("#percent")==="100 %","ajuster popup");
    await popup.setViewportSize({width:640,height:480});await popup.waitForTimeout(200);
    const fit=await popup.evaluate(()=>[document.querySelector("main").clientWidth,document.getElementById("image").getBoundingClientRect().width,document.querySelector("main").getBoundingClientRect().bottom,innerHeight]);
    check(Math.abs(fit[0]-fit[1])<=1&&fit[2]<=fit[3]+1,"popup non adaptée au redimensionnement "+fit);
    await popup.screenshot({path:`${OUT}/${b.name}-T07-fenetre.png`});
    await openThumb(s,S.plan);await s.frame.click(S.indep);await until(popup,()=>{const i=document.getElementById("image");return i.src.endsWith("plan-baie.webp")&&i.naturalWidth>0;});
    check(s.context.pages().length===2,"fenêtre non réutilisée : "+s.context.pages().length+" pages");
    const closing=popup.waitForEvent("close",{timeout:5000}).catch(()=>{});await popup.keyboard.press("Escape").catch(()=>{});await closing;
    check(popup.isClosed(),"Échap ne ferme pas la fenêtre");
    noErrors(s);return "ouverture, zoom 130/77/100 %, adaptation 640×480 simulée, réutilisation, Échap ; déplacement réel : humain (H03)";
  }finally{await s.context.close();}},
  async T08(b){const s=await session(b);try{
    await s.frame.evaluate(()=>{window.open=()=>null;});
    await openThumb(s);await s.frame.click(S.indep);
    const m=await s.frame.textContent(S.msg);
    check(await visible(s.frame)&&/indisponible\. Le document reste accessible ici/.test(m),"repli "+m);
    check(await s.frame.isVisible(S.msg),"message masqué");await loaded(s.frame);
    check(await active(s.frame)==="Fermer","focus "+await active(s.frame));
    check(s.context.pages().length===1,"une fenêtre s'est ouverte");
    noErrors(s);return "message de repli, document conservé, focus sur Fermer";
  }finally{await s.context.close();}},
  async T09(b){return theme(b,"light");},
  async T10(b){return theme(b,"dark");},
  async T11(b){return device(b,"tablette",{width:820,height:1180});},
  async T12(b){return device(b,"smartphone",{width:390,height:844});},
  async T13(b){const s=await session(b);try{
    await s.frame.fill("#routeur","192.0.2.1");await s.frame.fill("#constat","Liaison fibre multimode");await s.frame.check('input[value="fibre"]');
    await s.page.waitForFunction(()=>/Révision [1-9]/.test(document.querySelector("#state").textContent),null,{timeout:10000});
    await s.page.waitForTimeout(800);const before=await s.page.textContent("#state");
    const values=()=>s.frame.evaluate(()=>[document.querySelector("#routeur").value,document.querySelector("#constat").value,document.querySelector('input[value="fibre"]').checked]);
    for(const sel of [S.thumb,S.plan]){await openThumb(s,sel);await s.frame.click(S.plus);await s.page.keyboard.press("Escape");}
    await openThumb(s);const [p]=await Promise.all([s.context.waitForEvent("page"),s.frame.click(S.indep)]);await p.close();
    await s.page.waitForTimeout(500);
    check(JSON.stringify(await values())==='["192.0.2.1","Liaison fibre multimode",true]',"réponses modifiées "+await values());
    check(await s.page.textContent("#state")===before,"révision modifiée par la consultation : "+before+" → "+await s.page.textContent("#state"));
    await s.page.reload();await s.page.waitForFunction(()=>/Révision/.test(document.querySelector("#state").textContent));
    s.frame=s.page.frames().find(f=>f!==s.page.mainFrame());await s.page.waitForTimeout(300);
    check(JSON.stringify(await values())==='["192.0.2.1","Liaison fibre multimode",true]',"après rechargement "+await values());
    check(await s.page.textContent("#state")===before,"révision après rechargement "+await s.page.textContent("#state"));
    noErrors(s);return before+" inchangée après consultation (2 annexes + fenêtre) et rechargement";
  }finally{await s.context.close();}},
  async T14(b){const s=await session(b);try{
    for(let i=0;i<15;i++){await openThumb(s);await s.frame.click(S.plus);await s.page.keyboard.press("Escape");await openThumb(s,S.plan);await s.frame.click(S.close);}
    const n=await s.frame.evaluate(()=>[document.querySelectorAll(".c2-dv-overlay").length,document.querySelectorAll('link[data-component="document-viewer"]').length]);
    check(n[0]===1&&n[1]===1,"doublons overlay/link "+n);
    await openThumb(s);check(await zoom(s.frame)==="100 %","zoom non réinitialisé");await s.frame.click(S.plus);check(await zoom(s.frame)==="130 %","écouteurs dupliqués");
    await s.page.keyboard.press("Escape");check(!await visible(s.frame),"Échap");
    noErrors(s);return "30 ouvertures/fermetures, 1 overlay, 1 CSS, zoom réinitialisé, pas d'écouteur dupliqué";
  }finally{await s.context.close();}},
  async T15(b){const s=await session(b);try{
    const out=[];
    for(const [label,forbid,data] of [["Document absent",null,"annexes/absent.webp"],["Chemin hors paquet","recette/document-viewer/index.html","../../index.html"],["URL externe","example.com","https://example.com/schema.webp"],["Format non WebP","schema-reseau.png","annexes/schema-reseau.png"]]){
      const start=s.requests.length;
      await s.frame.click(`button:text-is("${label}")`);
      await s.frame.waitForFunction(s=>/indisponible ou non autorisé/.test(document.querySelector(s)?.textContent)&&!document.querySelector(s).hidden,S.msg,{timeout:5000});
      const after=s.requests.slice(start);
      if(forbid)check(!after.some(u=>u.includes(forbid)),label+" : requête émise "+after);
      check(!await s.frame.evaluate(s=>document.querySelector(s).naturalWidth,S.img),label+" : image affichée");
      await s.page.keyboard.press("Escape");check(await active(s.frame)===data,label+" focus "+await active(s.frame));
      out.push(label+(forbid?" (aucune requête)":" (404 → message)"));
    }
    noErrors(s);return out.join(" ; ");
  }finally{await s.context.close();}},
  async T16(b){const s=await session(b);try{
    await openThumb(s);
    await s.page.evaluate(()=>{window.recetteDocumentViewer.destroy();window.recetteDocumentViewer.destroy();});
    const gone=await s.frame.evaluate(()=>[document.querySelectorAll(".c2-dv-overlay").length,document.querySelectorAll('link[data-component="document-viewer"]').length,document.body.style.overflow]);
    check(gone[0]===0&&gone[1]===0&&gone[2]==="","destruction incomplète "+gone);
    await s.frame.click(S.thumb);await s.page.waitForTimeout(300);check(!await s.frame.$(S.overlay),"clic encore actif après destruction");
    await s.page.evaluate(()=>window.recetteDocumentViewer.remount());
    await openThumb(s);await s.frame.click(S.plus);check(await zoom(s.frame)==="130 %","après réinitialisation");
    const n=await s.frame.evaluate(()=>[document.querySelectorAll(".c2-dv-overlay").length,document.querySelectorAll('link[data-component="document-viewer"]').length]);
    check(n[0]===1&&n[1]===1,"doublons après réinitialisation "+n);
    noErrors(s);return "destruction ×2 sans erreur (overlay, CSS, écouteurs retirés), réinitialisation fonctionnelle sans doublon";
  }finally{await s.context.close();}},
  async T18(b){const url=BASE+"recette-p2.html?manifest=tp/D1/D1-01/1.0.0/tp.json";
    const s=await session(b,{url,ready:/Copie locale · Révision/});try{
    const d=await s.frame.evaluate(()=>[document.querySelectorAll('[data-component="gantt"]').length,document.querySelectorAll('[data-component="document-viewer"],.c2-dv-overlay').length]);
    check(d[0]>=1&&d[1]===0,"D1-01 : gantt/document-viewer "+d);
    noErrors(s);return "D1-01 (Gantt 1.0.0) s'ouvre en recette P2, sans document-viewer";
  }finally{await s.context.close();}}
};

async function theme(b,value){const out=[];
  for(const scheme of ["light","dark"]){
    const s=await session(b,{options:{colorScheme:scheme}});try{
      await s.page.selectOption("#theme",value);await openThumb(s);
      const [bg,fg,vbg]=await s.frame.evaluate(()=>{const f=getComputedStyle(document.querySelector(".c2-dv-frame"));return [f.backgroundColor,f.color,getComputedStyle(document.querySelector(".c2-dv-viewport")).backgroundColor];});
      const dark=lum(bg)<.2;check(dark===(value==="dark"),`fond ${bg} en thème ${value} (système ${scheme})`);
      check(contrast(bg,fg)>=4.5,"contraste "+contrast(bg,fg).toFixed(1));
      if(scheme===value)await s.page.screenshot({path:`${OUT}/${b.name}-${value==="dark"?"T10":"T09"}-visualiseur.png`});
      const [p]=await Promise.all([s.context.waitForEvent("page"),s.frame.click(S.indep)]);
      await until(p,()=>document.getElementById("image")?.naturalWidth>0);
      const [pbg,pfg,hbg]=await p.evaluate(()=>[getComputedStyle(document.body).backgroundColor,getComputedStyle(document.body).color,getComputedStyle(document.querySelector("header")).backgroundColor]);
      check(pbg===vbg&&hbg===bg&&pfg===fg,`fenêtre ${pbg}/${hbg}/${pfg} ≠ dialogue ${vbg}/${bg}/${fg}`);
      check(contrast(hbg,pfg)>=4.5,"contraste fenêtre");
      if(scheme===value)await p.screenshot({path:`${OUT}/${b.name}-${value==="dark"?"T10":"T09"}-fenetre.png`});
      noErrors(s);out.push(`système ${scheme} : ${bg}, contraste ${contrast(bg,fg).toFixed(1)}`);
    }finally{await s.context.close();}}
  return "dialogue et fenêtre indépendante identiques ; "+out.join(" ; ");
}
async function device(b,name,viewport){
  const options={viewport,hasTouch:true,...(b.name==="chromium"?{isMobile:true,deviceScaleFactor:2}:{})};
  const s=await session(b,{options});try{
    const out=[];
    for(const sel of [S.thumb,S.plan]){
      await s.frame.tap(sel);await loaded(s.frame);
      const m=await s.frame.evaluate(()=>{const W=innerWidth,H=innerHeight;const bs=[...document.querySelectorAll(".c2-dv-controls button")].map(x=>x.getBoundingClientRect());
        return {inside:bs.every(r=>r.left>=0&&r.right<=W+.5&&r.top>=0&&r.bottom<=H+.5),minH:Math.min(...bs.map(r=>r.height)),minW:Math.min(...bs.map(r=>r.width)),frame:document.querySelector(".c2-dv-frame").getBoundingClientRect().width,W};});
      const box=await s.page.evaluate(()=>{const r=document.querySelector("iframe").getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+.5&&scrollY===0;});
      check(m.inside&&box,"commandes hors écran");check(m.minH>=24&&m.minW>=24,"cibles tactiles "+m.minW+"×"+m.minH);
      await s.frame.tap(S.plus);await s.frame.tap(S.plus);check(await zoom(s.frame)==="169 %","zoom tactile");
      const scroll=await s.frame.evaluate(()=>{const v=document.querySelector(".c2-dv-viewport");v.scrollTop=200;v.scrollLeft=100;return v.scrollLeft>0&&(v.scrollHeight<=v.clientHeight||v.scrollTop>0);});
      check(scroll,"défilement du document");
      if(sel===S.thumb)await s.page.screenshot({path:`${OUT}/${b.name}-${name}.png`});
      await s.frame.tap(S.close);check(!await visible(s.frame),"fermeture tactile");
      out.push(`${Math.round(m.minW)}×${Math.round(m.minH)} px`);
    }
    const ov=await s.frame.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);check(ov,"débordement horizontal de la page");
    noErrors(s);return `${viewport.width}×${viewport.height}, commandes visibles, cibles min ${out.join("/")}, zoom/défilement/fermeture au toucher`;
  }finally{await s.context.close();}
}

function T17(){
  const rows=["viewer.mjs","viewer.css","README.md"].map(f=>{const h=p=>createHash("sha256").update(readFileSync(p+"commun/composants/document-viewer/1.0.0/"+f)).digest("hex");return [f,h(ATELIER),h(C2)];});
  check(rows.every(r=>r[1]===r[2]),"divergence "+rows.filter(r=>r[1]!==r[2]).map(r=>r[0]));
  return rows.map(r=>r[0]+" "+r[1].slice(0,12)).join(" ; ");
}
async function run(id,browser,fn){
  const t=Date.now();
  try{results.push({id,browser,status:"PASS",detail:await fn(),ms:Date.now()-t});}
  catch(e){results.push({id,browser,status:"FAIL",detail:e.message.split("\n")[0],ms:Date.now()-t});}
  const r=results.at(-1);console.log(r.status.padEnd(4),id,browser.padEnd(8),r.detail);
}

await run("T17","node",async()=>T17());
await run("T18","node",async()=>{const o=execSync("npm test",{cwd:ATELIER,encoding:"utf8"});const m=o.match(/# pass (\d+)[\s\S]*# fail (\d+)/);check(m&&m[2]==="0","npm test");return `npm test : ${m[1]} PASS, 0 FAIL`;});
const only=process.env.ONLY?.split(",");
for(const type of [chromium,firefox]){
  const browser=await type.launch(type===chromium?{args:["--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE localhost"]}:{});browser.name=type.name();
  for(const [id,fn] of Object.entries(tests))if(!only||only.includes(id))await run(id,browser.name,()=>fn(browser));
  await browser.close();
}
await run("T19","all",async()=>{check(!external.length,"requêtes hors origine : "+[...new Set(external)].join(", "));return "aucune requête hors "+origin+" observée (tous onglets, fenêtres indépendantes comprises)";});
writeFileSync(`${OUT}/results.json`,JSON.stringify(results,null,1));
const fails=results.filter(r=>r.status==="FAIL").length;
console.log(`\n${results.length-fails} PASS, ${fails} FAIL`);
process.exit(fails?1:0);
