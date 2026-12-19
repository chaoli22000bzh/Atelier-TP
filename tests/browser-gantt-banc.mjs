import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
const root=process.cwd();
const server=createServer(async(req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname;const f=p.startsWith('/R2D3/')?resolve(root,'r2d3-source',p.slice(6)):resolve(root,p.replace(/^\/Atelier-TP\//,''));const file=await readFile(f.endsWith('/')?f+'index.html':f);res.setHeader('Content-Type',({'.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.html':'text/html'})[extname(f)]||'text/html');res.end(file)}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/Atelier-TP/recette/gantt/index.html';
const browser=await chromium.launch();
try{
for(const colorScheme of ['light','dark']){
 const context=await browser.newContext({colorScheme});const p=await context.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',async d=>{errors.push('Dialogue natif');await d.dismiss()});
 const status=()=>p.locator('#status').innerText();const wait=async s=>p.locator('#status').filter({hasText:s}).waitFor();const cell=p.locator('.c2-gantt__cell').first();
 await p.goto(url);await wait('Réponse absente');await cell.click();await p.locator('#save').click();await wait('Révision acquittée : 1');assert.equal(await cell.getAttribute('aria-pressed'),'true');
 await p.reload();await wait('Révision acquittée : 1');assert.equal(await cell.getAttribute('aria-pressed'),'true');
 const q=await context.newPage();await q.goto(url);await q.locator('#status').filter({hasText:'Révision acquittée : 1'}).waitFor();
 await cell.click();await p.locator('#save').click();await wait('Révision acquittée : 2');assert.match(await p.locator('#output').textContent(),/cells/);
 await q.locator('.c2-gantt__cell').nth(1).click();await q.locator('#save').click();await q.locator('#message').filter({hasText:'CONFLICT'}).waitFor();
 await q.locator('#reload').click();await q.getByRole('button',{name:'Relire',exact:true}).click();await q.locator('#status').filter({hasText:'Révision acquittée : 2'}).waitFor();assert.equal(await q.locator('.c2-gantt__cell').nth(1).getAttribute('aria-pressed'),'false');
 await cell.click();await p.locator('#generation').fill('2');await p.locator('#open').click();await p.getByRole('button',{name:'Annuler',exact:true}).click();assert.equal(await cell.getAttribute('aria-pressed'),'true');
 await p.locator('#reload').click();await p.getByRole('button',{name:'Relire',exact:true}).click();await wait('Révision acquittée : 2');
 await p.getByRole('button',{name:'Effacer la réponse',exact:true}).click();await p.locator('#save').click();await wait('Réponse absente');
 await p.locator('#submit').click();await p.getByRole('button',{name:'Annuler',exact:true}).click();assert.equal(await cell.isDisabled(),false);
 await p.locator('#submit').click();await p.getByRole('button',{name:'Remettre',exact:true}).click();await wait('Remise fictive confirmée');assert.equal(await cell.isDisabled(),true);assert.deepEqual(errors,[]);
 console.log('PASS banc complet, conflit, confirmations C2, '+colorScheme);await context.close();
}
}finally{await browser.close();server.close()}
