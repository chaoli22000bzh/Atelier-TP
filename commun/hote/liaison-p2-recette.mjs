// Adaptateur DOM de recette, générique par référence P2. Pas de service H1 supplémentaire.
export function bindP2Fields({doc,manifest,onChange,clearButtons=true}){
 const declared=new Map();
 for(const m of manifest.missions)for(const a of m.activities)for(const f of a.fields)declared.set([m.id,a.id,f.id].join("/"),f);
 const groups=new Map();
 for(const node of doc.querySelectorAll("[data-tp-field]")){
  const ref=node.getAttribute("data-tp-field");if(!declared.has(ref))throw Error("Champ HTML non déclaré : "+ref);
  if(!groups.has(ref))groups.set(ref,[]);groups.get(ref).push(node);
 }
 const clean=[];
 // Valider l'ensemble avant d'ajouter les écouteurs.
 for(const [ref,f] of declared){
  const nodes=groups.get(ref)??[];
  if(f.type==="text"||f.type==="textarea"){
   if(nodes.length!==1||(f.type==="text"?nodes[0].tagName!=="INPUT"||nodes[0].type!=="text":nodes[0].tagName!=="TEXTAREA"))throw Error("Champ texte incompatible : "+ref);
  }else if(f.type==="singleChoice"||f.type==="boolean"){
   const expected=f.type==="boolean"?["true","false"]:f.options.map(x=>x.value);
   if(nodes.length!==expected.length||nodes.some(n=>n.tagName!=="INPUT"||n.type!=="radio"||!n.name||n.name!==nodes[0].name)||new Set(nodes.map(n=>n.value)).size!==expected.length||expected.some(x=>!nodes.some(n=>n.value===x)))throw Error("Groupe de choix incompatible : "+ref);
  }else throw Error("Type non pris en charge : "+ref);
 }
 const names=new Set();
 for(const [ref,nodes] of groups){if(nodes[0].type==="radio"){if(names.has(nodes[0].name))throw Error("Nom radio partagé par deux champs : "+ref);names.add(nodes[0].name)}}
 const buttons=[];
 for(const [ref,f] of declared){
  const nodes=groups.get(ref),radio=nodes[0].type==="radio";
  for(const node of nodes){
   const event=radio?"change":"input",handler=()=>{if(radio&&!node.checked)return;onChange(ref,f.type==="boolean"?node.value==="true":node.value)};
   node.addEventListener(event,handler);clean.push(()=>node.removeEventListener(event,handler));
  }
  if(!clearButtons)continue;
  const b=doc.createElement("button");b.type="button";b.textContent="Effacer la réponse";b.style.cssText="display:block;margin:8px 0 14px;padding:7px;min-height:36px;font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:6px";
  const anchor=radio?(nodes.at(-1).closest("fieldset")??nodes.at(-1).parentElement):nodes[0];anchor.after(b);
  b.addEventListener("click",()=>{for(const n of nodes){if(radio)n.checked=false;else n.value="";}onChange(ref,null);});buttons.push(b);
 }
 return {
  restore(answers,dirty=new Map()){for(const [ref,f] of declared){const nodes=groups.get(ref),v=dirty.has(ref)?dirty.get(ref):answers[ref];for(const n of nodes){if(n.type==="radio")n.checked=v!==undefined&&v!==null&&(f.type==="boolean"?String(v):v)===n.value;else n.value=v??"";}}},
  disable(on){for(const nodes of groups.values())for(const n of nodes)n.disabled=on;for(const b of buttons)b.disabled=on;},
  destroy(){for(const fn of clean)fn();for(const b of buttons)b.remove();}
 };
}
