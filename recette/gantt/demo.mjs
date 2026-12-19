import { mountGantt } from '../../commun/composants/gantt/1.0.0/gantt.mjs';
import { createTpHost } from '../../commun/hote/ctp-host-h1.mjs';
import { createRecipeTransport } from '../../commun/hote/transport-recette.mjs';
import { createIndexedRecipeStore } from '../../commun/hote/stockage-recette.mjs';
import { bindP2Fields } from '../../commun/hote/liaison-p2-recette.mjs';
async function ask(message, action) {
  const {confirmC2} = await import('/R2D3/distribution/portails/30.1.0/src/c2-modal-v1.js');
  return confirmC2(message, document, action);
}
const $ = id => document.getElementById(id);
const fieldRef = 'organiser/planning/planning';
const rows = [{id:'installer-ap',label:'Installer le point d’accès'}, {id:'tester-ap',label:'Tester le point d’accès'}, {id:'documenter',label:'Rédiger le compte rendu'}];
const columns = [{id:'j01',label:'Jour 1'}, {id:'j02',label:'Jour 2'}, {id:'j03',label:'Jour 3'}, {id:'j04',label:'Jour 4'}, {id:'j05',label:'Jour 5'}];
const manifest = { format:'c2-tp', schemaVersion:1, id:'D1-GANTT-RECETTE', version:'0.0.1', title:'Banc de recette Gantt', family:'D1', entry:'index.html', missions:[{id:'organiser', title:'Organiser', activities:[{id:'planning',title:'Planning',fields:[{id:'planning',type:'text',label:'Planning des interventions'}]}]}], resources:[], modules:[], host:{apiVersion:'1'}, dependencies:[{id:'gantt',type:'component',version:'1.0.0'}] };
const store = createIndexedRecipeStore();
let current, busy = false;
const status = s => $('status').textContent = s;
const message = s => $('message').textContent = s;
const widget = mountGantt({root:$('gantt'),field:$('planning-field'),rows,columns,label:'Planning des interventions'});
const dirty = new Map();
const binder = bindP2Fields({doc:document,manifest,onChange:(ref,value)=>{
  if (!current) return;
  dirty.set(ref,value);
  status('Réponse modifiée, non enregistrée.');
  // Un effacement P2 explicite (null) ne doit pas créer une sélection vide enregistrée.
  if (value === null) widget.restore('',{absent:true});
}});
function lock(on) {busy=on; for(const id of ['generation','open','save','reload','submit']) $(id).disabled=on;widget.setReadOnly(on||Boolean(current?.work?.submission)); if(!on && current?.work?.submission){ $('save').disabled=true;$('submit').disabled=true;binder.disable(true);}else if(!on)binder.disable(false);}
async function applyWork(data, revision){
  current.revision=revision;current.work=data;dirty.clear();
  binder.restore(data.answers);
  const present=Object.prototype.hasOwnProperty.call(data.answers,fieldRef);
  const restored=widget.restore($('planning-field').value,{absent:!present});
  if(!restored)message('Erreur de restauration : la réponse est conservée, vérifiez le JSON.');
  $('output').textContent=JSON.stringify(data,null,2);
  status(`Révision acquittée : ${revision} · ${data.submission?'Remise fictive confirmée':'Travail non remis'} · ${present?'Réponse présente':'Réponse absente'}`);
  widget.setReadOnly(Boolean(data.submission));
}
async function load(){const r=await current.host.loadWork();if(!r.ok)throw Error(`${r.code} : ${r.message}`);await applyWork(r.data,r.revision);}
async function open(){
  if(dirty.size && !await ask('Abandonner les modifications non enregistrées et changer de génération ?', 'Ouvrir'))return;
  const generation=Number($('generation').value);if(!Number.isSafeInteger(generation)||generation<1||generation>9999)throw Error('Génération invalide');
  const {transport}=createRecipeTransport({manifest,store,copyId:'recette-gantt',generation});
  current={host:createTpHost({transport}),revision:0,work:null};
  await load();message(`Génération ${generation} ouverte, stockage local fictif.`);
}
async function save(){
  for(const [ref,value] of [...dirty]){
    const r=await current.host.saveAnswer(ref,value,{expectedRevision:current.revision,requestId:crypto.randomUUID()});
    if(!r.ok)throw Error(`${r.code} : ${r.message??'écriture refusée'}${r.currentRevision===undefined?'':` (révision actuelle ${r.currentRevision})`}`);
    current.revision=r.revision;dirty.delete(ref);
  }
  await load();message('Enregistrement fictif acquitté.');
}
async function submit(){if(!await ask('Confirmer la remise fictive ? La génération deviendra en lecture seule.', 'Remettre'))return;await save();const r=await current.host.submitWork({expectedRevision:current.revision,requestId:crypto.randomUUID()});if(!r.ok)throw Error(`${r.code} : ${r.message}`);await load();message('Remise fictive acquittée.');}
async function work(fn){if(busy)return;lock(true);try{await fn()}catch(error){message(`ERREUR : ${error.message}`);status('Échec : aucun succès présumé.');}finally{lock(false)}}
$('theme').addEventListener('change',e=>{if(e.target.value==='auto')document.body.removeAttribute('data-theme');else document.body.dataset.theme=e.target.value});
$('open').addEventListener('click',()=>work(open));
$('save').addEventListener('click',()=>work(save));
$('reload').addEventListener('click',()=>work(async()=>{if(dirty.size&&!await ask('Abandonner les modifications non enregistrées ?', 'Relire'))return;await load();message('Dernière réponse acquittée restaurée sans nouvel enregistrement.')}));
$('submit').addEventListener('click',()=>work(submit));
work(open);
