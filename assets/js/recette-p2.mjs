import {mountAccordionPosition} from "./accordion-position.mjs";
import {catalogueEntries,validateManifest,checkLocation,safePath,resourcePaths} from "./p2.js";
import {resolveComponents,mountHostComponents} from "./composants-p2.mjs";
import {createRecipeTransport} from "../../commun/hote/transport-recette.mjs";
import {createIndexedRecipeStore} from "../../commun/hote/stockage-recette.mjs";
import {createTpHost} from "../../commun/hote/ctp-host-h1.mjs";
import {bindP2Fields} from "../../commun/hote/liaison-p2-recette.mjs?v=at06-1";

const frame = document.querySelector("iframe");
const submit = document.querySelector("#submit"), recover = document.querySelector("#recover");
const status = text => document.querySelector("#state").textContent = text;
async function get(url) {
  const response = await fetch(url,{cache:"no-cache",redirect:"error"});
  if (!response.ok) throw Error("Ressource indisponible : "+new URL(url,location.href).pathname);
  return response;
}
async function confirmAction(text, action) {
  try {
    const {confirmC2} = await import("/R2D3/distribution/portails/30.1.0/src/c2-modal-v1.js");
    return await confirmC2(text,document,action);
  } catch { status("Confirmation C² indisponible. Opération annulée."); return false; }
}

async function mount(manifest, base, components) {
  const html = await (await get(new URL(manifest.entry,base))).text();
  const doc = new DOMParser().parseFromString(html,"text/html");
  const files = new Set(resourcePaths(manifest).filter(p=>p!==manifest.entry).map(p=>new URL(p,base).href));
  // Garder les ancres internes dans le document embarqué.
  for (const node of doc.querySelectorAll("[src],[href]")) {
    const attr = node.hasAttribute("src") ? "src" : "href";
    const path = node.getAttribute(attr);
    if (path.startsWith("#")) continue;
    if (!safePath(path.replace(/^\.\//,""))) throw Error("Chemin de paquet invalide : "+path);
    const url = new URL(path,new URL(manifest.entry,base)).href;
    node.setAttribute(attr,url);
    files.add(url);
  }
  if (manifest.id === "D1-01" && manifest.version === "2.0.8") {
    const baseTag = doc.createElement("base");
    baseTag.href = new URL("./",base).href;
    doc.head.prepend(baseTag);
  }
  const imports = {};
  for (const {id,version,urls} of components) {
    urls.forEach(url=>files.add(url));
    const link = doc.createElement("link");
    link.rel="modulepreload";
    link.dataset.component=id;
    link.dataset.version=version;
    link.href=imports[id]=urls[0];
    doc.head.prepend(link);
  }
  const map = doc.createElement("script");
  map.type="importmap";
  map.textContent=JSON.stringify({imports});
  doc.head.prepend(map);
  await Promise.all([...files].map(async url => (await get(url)).arrayBuffer()));
  await new Promise(resolve=>{
    frame.addEventListener("load",resolve,{once:true});
    frame.srcdoc="<!doctype html>"+doc.documentElement.outerHTML;
  });
  return frame.contentDocument;
}

async function connect(doc, manifest, host, work, components) {
  let revision=work.revision, done=!!work.data.submission, blocked=false, sending=false;
  const pending=new Map();
  let timer, running;
  const options=()=>({requestId:crypto.randomUUID(),expectedRevision:revision});
  const binding=bindP2Fields({doc,manifest,clearButtons:false,onChange(ref,value) {
    if (done || blocked || sending) return;
    pending.set(ref,value);
    status("Enregistrement local…");
    clearTimeout(timer);
    timer=setTimeout(flush,250);
  }});
  let mail;
  let planning;
  function lock(value) {
    if (value) mail?.lock();
    if (value && planning) {
      const root = doc.getElementById("gantt");
      if (root) root.inert = true;
    }
    binding.disable(value);
    submit.disabled=value;
  }
  function report() {
    status(done ? "Travail remis localement · Lecture seule" : "Copie locale · Révision "+revision);
  }
  function stop(result) {
    blocked=true;
    lock(true);
    recover.hidden=false;
    status(result.code==="CONFLICT" ? "Conflit de sauvegarde. Modifications locales non enregistrées." :
      "Écriture non confirmée. "+result.message);
  }
  async function write(call) {
    const opt=options();
    let result=await call(opt);
    if (result.code==="FAILED") result=await call(opt);
    if (!result.ok) return stop(result);
    revision=result.revision;
  }
  async function drain() {
    while (pending.size && !blocked) {
      const [ref,value]=pending.entries().next().value;
      pending.delete(ref);
      await write(opt=>host.saveAnswer(ref,value,opt));
    }
    if (!blocked) report();
  }
  function flush() {
    clearTimeout(timer);
    if (!running && pending.size && !blocked)
      running=drain().finally(()=>{running=null;});
    return running;
  }
  doc.addEventListener("change",flush);
  window.addEventListener("pagehide",flush);
  document.addEventListener("visibilitychange",()=>{if(document.hidden) flush();});
  recover.onclick=async()=>{
    if (await confirmAction("Abandonner les modifications non enregistrées et reprendre la dernière copie locale ?","Recharger"))
      location.reload();
  };
  submit.onclick=async()=>{
    if (!await confirmAction("Cette remise fictive verrouille la copie dans ce navigateur. Aucun envoi à C². Continuer ?","Remettre") || blocked) return;
    sending=true;
    lock(true);
    await flush();
    if (blocked) return;
    await write(opt=>host.submitWork(opt));
    if (!blocked) { done=true; report(); }
  };
  lock(true);
  binding.restore(work.data.answers);
  lock(done);
  if (manifest.id === "D1-01" && manifest.version === "2.0.8") {
    const win = doc.defaultView;
    const load = win.Function("url", "return import(url)");
    for (const component of components) {
      if (!["gantt", "outlook-r2d3"].includes(component.id)) continue;
      for (const url of component.urls.filter(u => u.endsWith(".css"))) {
        await new Promise((resolve,reject) => {
          const link = doc.createElement("link");
          link.rel = "stylesheet"; link.href = url;
          link.onload = resolve; link.onerror = reject;
          doc.head.append(link);
        });
      }
      if (component.id === "gantt") {
        planning = await win.initPlanning(await load(component.urls[0]));
        if (done) doc.getElementById("gantt").inert = true;
      } else {
        const adapter = await load(component.urls[0]);
        const outlook = await load(component.urls.find(u => u.endsWith("/outlook.js")));
        mail = adapter.mountMailExercise(doc.querySelector(".c2-outlook-exercise"), {
          writable: !done && !blocked,
          flush: async () => {
            while (running || pending.size) { if (blocked) throw Error("Sauvegarde bloquee"); await flush(); }
            if (blocked) throw Error("Sauvegarde bloquee");
          }
        }, outlook.mountOutlook);
      }
    }
  }
  const steps=[...doc.querySelectorAll('main > details.step')];
  // Navigation native de recette, indépendante des écritures H1.
  doc.addEventListener('click',event=>{
    const next=event.target.closest('[data-next]');
    const summary=event.target.closest('summary');
    const target=next?steps.find(step=>step.id===next.dataset.next):steps.find(step=>step===summary?.parentElement);
    if(!target||event.defaultPrevented)return;
    event.preventDefault();
    steps.forEach(step=>{step.open=step===target;});
  });
  mountAccordionPosition(doc);
  frame.inert=false;
  report();
}

async function start() {
  const query=new URLSearchParams(location.search);
  const generation=Number(query.get("generation")??1);
  const entries=catalogueEntries(await (await get("catalogue.json")).json());
  const entry=entries.find(p=>p.launch==="p2" && p.manifest===query.get("manifest"));
  if (!entry) throw Error("Paquet absent du catalogue de recette.");
  const manifest=await (await get(entry.manifest)).json();
  const {errors}=validateManifest(manifest);
  if (errors.length || !checkLocation(entry,manifest)) throw Error(errors.join(" · ") || "Emplacement incohérent.");
  const {transport}=createRecipeTransport({manifest,generation,copyId:"recette-p2",store:createIndexedRecipeStore()});
  const host=createTpHost({transport});
  const context=await host.getContext();
  if (!context.ok) throw Error(context.message);
  const components=resolveComponents(manifest,context.data.capabilities);
  const doc=await mount(manifest,new URL(entry.manifest,location.href),components);
  const viewers=await mountHostComponents({doc,packageBase:new URL(entry.manifest,location.href),components});
  window.addEventListener("pagehide",event=>{if(!event.persisted)viewers.destroy();});
  const work=await host.loadWork();
  if (!work.ok) throw Error(work.message);
  document.title=manifest.id+" · "+manifest.title;
  document.querySelector("#copy").textContent=manifest.id+" · Essai "+generation;
  await connect(doc,manifest,host,work,components);
}
start().catch(e=>status("Ouverture impossible. "+e.message));
