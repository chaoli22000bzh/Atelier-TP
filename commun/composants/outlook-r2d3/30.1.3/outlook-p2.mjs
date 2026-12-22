// Adaptateur de compatibilité des exercices à trous existants : les nœuds P2
// et leurs écouteurs restent les mêmes. Aucun envoi SMTP, aucun corrigé embarqué.
export function mountMailExercise(exercise,{flush,writable},mountOutlook){
 const legacy=exercise.querySelector('.c2-outlook-compose');
 const body=legacy?.querySelector('.c2-outlook-body');
 const fields=legacy?.querySelectorAll('.d3-outlook-fields input');
 if(!body||fields?.length!==2)throw Error('Exercice mail incompatible');
 const [recipient,subject]=[...fields].map(x=>x.value);
 const selects=[...body.querySelectorAll('select[data-proxy]')];
 if(!selects.length)throw Error('Champs mail absents');
 const home=exercise.querySelector('.c2-outlook-home');
 const storage=document.createElement('div');storage.hidden=true;exercise.append(storage);storage.append(body);
 legacy.hidden=true;home.hidden=true;
 const slot=document.createElement('div');exercise.append(slot);
// Le cadre interdit les soumissions HTML. Déclencher uniquement le gestionnaire
// local de l'exercice Outlook, sans navigation ni permission supplémentaire.
slot.addEventListener('click',event=>{
 const button=event.target.closest('#ou-compose-form button[type=submit]');
 if(!button||button.disabled||!button.form)return;
 event.preventDefault();
 if(button.form.checkValidity())button.form.dispatchEvent(new SubmitEvent('submit',{submitter:button,bubbles:true,cancelable:true}));
},true);
 // Mesure du libellé avec la police effective, sans remplacer les champs P2.
 const canvas=document.createElement('canvas');
 const ctx=canvas.getContext('2d');
 function resizeChoices(){
  for(const s of selects){
   if(!s.getClientRects().length)continue;
   // V30.1.3 : conserver le select natif, sans flèche ni réserve horizontale.
   for(const [key,value] of Object.entries({appearance:'none','background-image':'none','padding-inline':'0','margin-inline':'0','border-inline-width':'0','text-indent':'0','text-align':'start','display':'inline-block','vertical-align':'baseline'}))s.style.setProperty(key,value,'important');
   const css=getComputedStyle(s);
   ctx.font=`${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
   const label=s.selectedOptions[0]?.label||'';
   const px=k=>parseFloat(css[k])||0;
   const width=Math.ceil(ctx.measureText(label).width+Math.max(0,label.length-1)*px('letterSpacing')+px('paddingLeft')+px('paddingRight')+px('borderLeftWidth')+px('borderRightWidth')+1);
   s.style.setProperty('width',`${width}px`,'important');
   s.style.setProperty('min-width','0','important');
   s.style.setProperty('max-width','100%','important');
   s.style.setProperty('box-sizing','border-box','important');
  }
 }
 const observer=new ResizeObserver(resizeChoices);
 observer.observe(body);
 document.addEventListener('ctp:d3-answers-restored',()=>{sync();requestAnimationFrame(resizeChoices);});
 document.fonts?.ready.then(resizeChoices);
 let sent=false;
 function textBody(){
  return [...body.querySelectorAll('.c2-outlook-message p')].map(p=>{
   const clone=p.cloneNode(true),a=[...p.querySelectorAll('select')];
   [...clone.querySelectorAll('select')].forEach((el,i)=>el.replaceWith(document.createTextNode(a[i].selectedOptions[0]?.textContent||'')));
   clone.querySelectorAll('input').forEach(el=>el.remove());return clone.textContent.trim();
  }).join('\n');
 }
 function sync(){
  const form=slot.querySelector('#ou-compose-form');
  if(!form){if(body.parentNode!==storage)storage.append(body);return;}
  const to=form.querySelector('#ou-to'),sub=form.querySelector('#ou-subject'),area=form.querySelector('textarea[name=body]');
  if(!to||!sub||!area)return;
  to.value=recipient;sub.value=subject;to.readOnly=sub.readOnly=true;
  area.hidden=true;area.style.display='none';area.value=textBody();
  if(body.parentNode!==form)form.insertBefore(body,area);
  for(const s of selects)s.disabled=!writable;
  resizeChoices();
  form.querySelector('button[type=submit]').disabled=!writable;
 }
 body.addEventListener('change',()=>sync());
 // Restreindre les fonctions étrangères à l'activité ; l'UI officielle reste responsable de la composition.
 slot.addEventListener('click',e=>{
  if(e.target.closest('[data-action="settings"],[data-view="calendar"],[data-view="people"],[data-action="discard-draft"]')){
   e.preventDefault();e.stopImmediatePropagation();
  }
 },true);
 const address=exercise.dataset.mailFrom||'';
 const email=/^[a-z0-9._+-]+@[a-z0-9.-]+$/i.test(address)?address:'eleve@formation.invalid';
 const initials=address?email.split('@')[0].split('.').map(x=>x[0]).join('').slice(0,2).toUpperCase():'C²';
 const ui=mountOutlook(slot,{
  account:{email},avatar:{initials},calendarItems:[],
  projection:{compose:{open:true,fields:{to:recipient,subject,body:textBody()}}},
  callbacks:{onProjectionChange:sync,onSend:async()=>{
   if(!writable||selects.some(s=>!s.value)||new Set(selects.map(s=>s.value)).size!==selects.length)return {success:false,message:'Compléter le message avec des expressions distinctes.'};
   try{await flush();sent=true;return {success:true,delivered:false,message:'Envoi pédagogique simulé.'};}
   catch{return {success:false,message:'Sauvegarde non confirmée.'};}
  }}
 });
 sync();return Object.freeze({ui,lock(){writable=false;sync();},get sent(){return sent;}});
}
