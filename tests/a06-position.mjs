import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(process.argv[2],'utf8');
const browser=await chromium.launch();
try{
 for(const colorScheme of ['light','dark']){
  const page=await browser.newPage({viewport:{width:1440,height:900},colorScheme});
  await page.setContent('<style>html{color-scheme:light dark}body{margin:0}header{height:400px}summary{height:60px}article{height:1400px}</style><header></header><main><details class="step" id="contexte" open><summary>Contexte</summary><article><input id="answer"><button data-next="m1">Continuer</button></article></details><details class="step" id="m1"><summary>Mission 1</summary><article><button data-next="m2">Continuer</button></article></details><details class="step" id="m2"><summary>Mission 2</summary><article></article></details></main>');
  await page.addScriptTag({content:source.replace('export function','function')+'\nmountAccordionPosition(document);'});
  await page.evaluate(()=>{const steps=[...document.querySelectorAll('details')];window.show=id=>steps.forEach(s=>s.open=s.id===id);document.addEventListener('click',e=>{const b=e.target.closest('[data-next],summary');if(!b)return;e.preventDefault();setTimeout(()=>window.show(b.dataset.next||b.parentElement.id),80);});});
  await page.locator('#answer').fill('preuve A06');
  const aligned=async id=>{await page.waitForFunction(id=>{const el=document.getElementById(id);return el.open&&Math.abs(el.getBoundingClientRect().top)<3},id);};
  await page.locator('#contexte [data-next]').click();await aligned('m1');
  await page.locator('#m2 summary').click();await aligned('m2');
  await page.locator('#contexte summary').click();await aligned('contexte');
  assert.equal(await page.locator('#answer').inputValue(),'preuve A06');
  await page.evaluate(()=>window.show('m2'));await aligned('m2');
  assert.equal(await page.locator('#answer').inputValue(),'preuve A06');
  console.log('PASS '+colorScheme+' progression, clic direct, ouverture asynchrone, réponse intacte (fixture DOM)');
  await page.close();
 }
}finally{await browser.close();}
