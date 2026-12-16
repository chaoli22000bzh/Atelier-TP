import {relativePath,prepareR2D3,createDistributionLoader} from "./r2d3-loader.mjs";
const root=new URL("../../",import.meta.url);
function localUrl(path){if(!relativePath(path))throw Error("Chemin local invalide.");return new URL(path,root);}
async function readJson(path){const r=await fetch(localUrl(path),{redirect:"error",cache:"no-cache"});if(!r.ok)throw Error("HTTP "+r.status+" : "+path);return r.json();}
const load=createDistributionLoader(path=>import(localUrl(path).href));
export async function preparePublishedR2D3(manifest,moduleId,packagePath){const catalogue=await readJson("commun/distributions/catalogue-r2d3.json");return prepareR2D3({manifest,moduleId,packagePath,catalogue,readJson});}
// Aucune invocation métier : l'adaptateur officiel de lancement reste à raccorder.
export {load as loadPreparedModule};
