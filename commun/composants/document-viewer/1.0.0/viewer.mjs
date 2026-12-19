/* C² document-viewer 1.0.0. Adaptation du zoom R2-10 et de la fenêtre D3-01. */
export const DOCUMENT_VIEWER_VERSION = '1.0.0';
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
export function createDocumentViewer({ root = document, baseUrl = document.baseURI } = {}) {
 const doc = root.ownerDocument || root, win = doc.defaultView;
 let overlay = null, picture = null, display = null, zoom = 1, invoker = null, priorOverflow = '', closeButton = null, message = null;
 const handler = event => {
  if (event.key === 'Escape' && overlay && !overlay.hidden) { event.preventDefault(); close(); }
  if (event.key !== 'Tab' || !overlay || overlay.hidden) return;
  const buttons = [...overlay.querySelectorAll('button:not([disabled]),.c2-dv-viewport')];
  const first = buttons[0], last = buttons[buttons.length-1];
  if (event.shiftKey && doc.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && doc.activeElement === last) { event.preventDefault(); first.focus(); }
 };
 function localUrl(raw) {
  if (typeof raw !== 'string' || !raw.trim()) throw new TypeError('Document manquant');
  const base = new URL(baseUrl); const decoded = decodeURIComponent(raw); 
  if (/^(?:[/\\]|[a-z][a-z0-9+.-]*:)/i.test(decoded) || /[?#%\\]/.test(decoded) || decoded.split('/').some(s => s === '..' || s === '.') || raw.includes('%')) throw new TypeError('Chemin document invalide');
  const url = new URL(raw, baseUrl), packageRoot = new URL('.', base);
  if (!['http:', 'https:'].includes(url.protocol) || url.origin !== base.origin || !url.pathname.startsWith(packageRoot.pathname) || url.username || url.password)
   throw new TypeError('Document hors origine interdit');
  return url;
 }
 function button(label, fn, className = '', name = '') {
  const b = doc.createElement('button'); b.type = 'button'; b.textContent = label;
  if (name) { b.setAttribute('aria-label', name); b.title = name; }
  if (className) b.className = className; b.addEventListener('click', fn); return b;
 }
 function ensureOverlay() {
  if (overlay) return;
  overlay = doc.createElement('div'); overlay.className = 'c2-dv-overlay'; overlay.hidden = true;
  overlay.setAttribute('role','dialog'); overlay.setAttribute('aria-modal','true');
  overlay.setAttribute('aria-label','Visualiseur documentaire');
  const frame = doc.createElement('div'); frame.className = 'c2-dv-frame';
  const controls = doc.createElement('div'); controls.className = 'c2-dv-controls';
  display = doc.createElement('output'); display.textContent = '100 %';
  controls.append(button('−',()=>setZoom(zoom/1.3),'','Réduire'),display,button('+',()=>setZoom(zoom*1.3),'','Agrandir'),button('Ajuster',()=>setZoom(1)),button('Fenêtre indépendante',independent),closeButton=button('Fermer',close,'c2-dv-close'));
  message = doc.createElement('p'); message.className = 'c2-dv-status'; message.setAttribute('role','status'); message.hidden = true;
  const viewport = doc.createElement('div'); viewport.className = 'c2-dv-viewport'; viewport.tabIndex = 0;
  viewport.setAttribute('aria-label','Document, défilement au clavier par les flèches');
  picture = doc.createElement('img'); picture.alt = 'Document agrandi'; picture.draggable = false; viewport.append(picture);
  picture.addEventListener('error',()=>{if(picture.getAttribute('src')){message.textContent='Ce document est indisponible ou non autorisé.';message.hidden=false;}});
  viewport.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoom*(e.deltaY<0?1.12:0.89));},{passive:false});
  frame.append(controls,message,viewport);overlay.append(frame);doc.body.append(overlay);
  overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
  doc.addEventListener('keydown',handler);
 }
 function setZoom(value) {
  zoom = clamp(value,.5,6);
  if(picture)picture.style.width = (zoom*100)+'%';
  if(display)display.textContent = Math.round(zoom*100)+' %';
 }
 function open(raw,title='Document',source=null) {
  const url = localUrl(raw);
  if(url.pathname.split('.').pop()?.toLowerCase() !== 'webp')throw new TypeError('Seul WebP est autorisé');
  ensureOverlay();
  if(overlay.hidden){invoker=source||doc.activeElement;priorOverflow=doc.body.style.overflow;}
  picture.src=url.href;picture.alt=title;overlay.hidden=false;doc.body.style.overflow='hidden';
  message.hidden=true;setZoom(1);closeButton.focus();
 }
 function close() {
  if(!overlay||overlay.hidden)return;
  overlay.hidden=true;picture.removeAttribute('src');doc.body.style.overflow=priorOverflow;
  if(invoker?.isConnected && typeof invoker.focus==='function')invoker.focus();
 }
 function independent() {
  if(!picture?.src)return;
  const src=picture.src,width=Math.min(1150,win.screen?.availWidth||1150),height=Math.min(820,win.screen?.availHeight||820);
  try{
   const popup=win.open('','c2_document_viewer_v1','popup=yes,width='+width+',height='+height+',resizable=yes,scrollbars=yes');
   if(!popup||popup.closed)throw new Error('blocked');
   popup.document.open();
   popup.document.write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Document C²</title><style>body{margin:0;font:16px system-ui}header{position:sticky;top:0;padding:.7rem;display:flex;gap:.5rem;align-items:center;border-bottom:1px solid currentColor}button{padding:.5rem;border:1px solid currentColor;border-radius:6px;background:transparent;color:inherit}main{overflow:auto;height:calc(100vh - 65px);text-align:center}img{max-width:none;width:100%;height:auto}output{min-width:4rem;text-align:center}</style></head><body><header><button id="minus" aria-label="Réduire" title="Réduire">−</button><output id="percent">100 %</output><button id="plus" aria-label="Agrandir" title="Agrandir">+</button><button id="fit">Ajuster</button><button id="close">Fermer</button></header><main><img id="image" alt="Document agrandi"></main></body></html>');
   popup.document.close();
   const pdoc=popup.document,image=pdoc.getElementById('image');image.src=src;image.alt=picture.alt;
   const frameStyle=win.getComputedStyle(overlay.firstChild),viewStyle=win.getComputedStyle(picture.parentNode);
   pdoc.documentElement.style.colorScheme=win.getComputedStyle(doc.documentElement).colorScheme;
   pdoc.body.style.color=frameStyle.color;pdoc.body.style.background=viewStyle.backgroundColor;pdoc.querySelector('header').style.background=frameStyle.backgroundColor;
   let factor=1;function update(){image.style.width=factor*100+'%';pdoc.getElementById('percent').textContent=Math.round(factor*100)+' %';}
   pdoc.getElementById('minus').onclick=()=>{factor=clamp(factor/1.3,.5,6);update();};
   pdoc.getElementById('plus').onclick=()=>{factor=clamp(factor*1.3,.5,6);update();};
   pdoc.getElementById('fit').onclick=()=>{factor=1;update();};
   pdoc.getElementById('close').onclick=()=>popup.close();
   popup.addEventListener('keydown',e=>{if(e.key==='Escape')popup.close();});
   close();popup.focus();
  }catch{
   ensureOverlay();message.textContent='La fenêtre indépendante est indisponible. Le document reste accessible ici.';message.hidden=false;closeButton.focus();
  }
 }
 function onClick(event) {
  const target=event.target.closest?.('[data-c2-document]');
  if(!target||!root.contains(target))return;
  event.preventDefault();
  const raw=target.getAttribute('data-c2-document')||target.getAttribute('href');
  try{open(raw,target.getAttribute('data-c2-title')||target.getAttribute('aria-label')||'Document',target);}
  catch{ensureOverlay();invoker=target;priorOverflow=doc.body.style.overflow;overlay.hidden=false;doc.body.style.overflow='hidden';message.textContent='Ce document est indisponible ou non autorisé.';message.hidden=false;closeButton.focus();}
 }
 root.addEventListener('click',onClick);
 return Object.freeze({open,close,destroy(){close();root.removeEventListener('click',onClick);doc.removeEventListener('keydown',handler);overlay?.remove();overlay=null;}});
}
