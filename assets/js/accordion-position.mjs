// A06 : observation de l'ouverture effective, sans stockage ni écriture P2/H1.
export function mountAccordionPosition(doc) {
  const win=doc.defaultView;
  const steps=[...doc.querySelectorAll('main > details.step')];
  let pending=0;
  function onToggle(event) {
    const step=event.currentTarget;
    if(!step.open)return;
    const token=++pending;
    win.requestAnimationFrame(()=>{if(token===pending&&step.open&&step.isConnected)step.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});});
  }
  steps.forEach(step=>step.addEventListener('toggle',onToggle));
  return ()=>{++pending;steps.forEach(step=>step.removeEventListener('toggle',onToggle));};
}
