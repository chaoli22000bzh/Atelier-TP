// Modale HTML intégrée : aucune boîte de dialogue JavaScript native.
export function createRecipeConfirm(dialog){
 const heading=dialog.querySelector("[data-modal-title]"),message=dialog.querySelector("[data-modal-message]"),accept=dialog.querySelector("[data-modal-accept]"),cancel=dialog.querySelector("[data-modal-cancel]");
 let pending=null;
 function finish(value){
  if(!pending)return;
  const {resolve,focus}=pending;pending=null;
  if(dialog.open)dialog.close();
  if(focus?.isConnected&&!focus.disabled)focus.focus();
  resolve(value);
 }
 accept.addEventListener("click",()=>finish(true));
 cancel.addEventListener("click",()=>finish(false));
 dialog.addEventListener("cancel",e=>{e.preventDefault();finish(false)});
 dialog.addEventListener("close",()=>{if(!dialog.open)finish(false)});
 return ({title,text,action="Confirmer"})=>new Promise((resolve,reject)=>{
  if(pending){reject(Error("Une confirmation est déjà ouverte."));return}
  heading.textContent=title;message.textContent=text;accept.textContent=action;
  pending={resolve,focus:dialog.ownerDocument.activeElement};
  try{dialog.showModal();cancel.focus();}catch(e){pending=null;reject(e);}
 });
}
