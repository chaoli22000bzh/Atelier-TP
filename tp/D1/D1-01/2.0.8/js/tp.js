'use strict';
// Le connecteur P2 fourni par l’hôte gère exclusivement les écritures.
(()=>{
 const proxies=[...document.querySelectorAll('[data-proxy]')];
 const radios=p=>Array.from(document.getElementsByName(p.dataset.proxy));
 function hydrate(){
  for(const p of proxies){
   const chosen=radios(p).find(r=>r.checked);
   if(p.type==='checkbox')p.checked=chosen?.value==='true';
   else p.value=chosen?.value||'';
  }
  lockWords();
 }
 function lockWords(){
  const controls=proxies.filter(p=>p.closest('.c2-outlook-message'));
  const used=new Set(controls.map(p=>p.value).filter(Boolean));
  for(const p of controls)for(const o of p.options)if(o.value)o.disabled=used.has(o.value)&&o.value!==p.value;
 }
 for(const p of proxies)p.addEventListener('change',()=>{
  const value=p.type==='checkbox'?String(p.checked):p.value;
  const r=radios(p).find(r=>r.value===value);
  if(!r)return;
  r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}));lockWords();
 });
 // Le menu C² grise les expressions déjà utilisées. L’exercice interdit aussi leur réemploi.
 function preventReuse(e){
  if(e.target.closest?.('.c2-choice-menu-portal .is-used')){
   e.preventDefault();e.stopImmediatePropagation();
  }
 }
 document.addEventListener('mousedown',preventReuse,true);
 document.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key))preventReuse(e)},true);
 document.addEventListener('ctp:d3-answers-restored',hydrate);
 hydrate();
})();

// Appelé après la restauration P2 avec les ressources résolues par l’hôte.
window.initPlanning=async function({mountGantt}){
 const response=await fetch('planning.json');
 if(!response.ok)throw Error('Configuration du planning indisponible.');
 const config=await response.json();
 const field=document.querySelector('[data-tp-field="planning/calendrier/planning"]');
 return mountGantt({...config,root:document.getElementById('gantt'),field,readOnly:field.disabled});
};
