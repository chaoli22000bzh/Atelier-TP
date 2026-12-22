import {TP_HOST_API_VERSION} from "../../commun/hote/ctp-host-h1.mjs";

// Seules les versions enregistrées peuvent fournir du code à un paquet.
const registry = new Map([
  ["gantt@1.0.0", ["gantt.mjs", "codec.mjs", "gantt.css"]],
  ["gantt@1.1.0", ["gantt.mjs", "codec.mjs", "gantt.css"]],
  ["outlook-r2d3@30.1.3", ["outlook-p2.mjs", "src/outlook.js", "src/outlook.css", "src/c2-modal-v1.js", "src/c2-modal-v1.css", "src/assets/pepette.webp"]],
  ["document-viewer@1.0.0", ["viewer.mjs", "viewer.css"]]
]);

export function resolveComponents(manifest, capabilities = ["getContext","loadWork","saveAnswer","submitWork"]) {
  if (manifest.modules.length) throw Error("Ce lancement ne prend pas en charge les simulateurs.");
  const host = manifest.host;
  if (host?.apiVersion !== TP_HOST_API_VERSION ||
      host.requiredCapabilities?.some(name => !capabilities.includes(name)))
    throw Error("Version ou capacités H1 incompatibles.");
  return (manifest.dependencies ?? []).map(({id,type,version}) => {
    const files = registry.get(id+"@"+version);
    if (type !== "component" || !files) throw Error("Composant indisponible : "+id+" "+version);
    const base = new URL("../../commun/composants/"+id+"/"+version+"/", import.meta.url);
    return {id,version,urls:files.map(path => new URL(path,base).href)};
  });
}

// Composants initialisés par l'hôte dans le document du paquet, et non par le TP.
export async function mountHostComponents({doc, packageBase, components}) {
  const mounted = [];
  const destroy = () => mounted.splice(0).reverse().forEach(fn => fn());
  try {
    for (const {id,version,urls} of components) {
      if (id !== "document-viewer") continue;
      const link = doc.createElement("link");
      link.rel = "stylesheet";
      link.dataset.component = id;
      link.dataset.version = version;
      link.href = urls.find(url => url.endsWith(".css"));
      mounted.push(() => link.remove());
      await new Promise((resolve,reject) => {
        link.onload = resolve;
        link.onerror = () => reject(Error("Styles indisponibles : "+id+" "+version));
        doc.head.append(link);
      });
      const api = await import(urls.find(url => url.endsWith(".mjs")));
      if (api.DOCUMENT_VIEWER_VERSION !== version) throw Error("Version chargée incohérente : "+id+" "+version);
      const viewer = api.createDocumentViewer({root: doc, baseUrl: new URL("./", packageBase).href});
      mounted.push(() => viewer.destroy());
    }
  } catch (error) { destroy(); throw error; }
  return {destroy};
}
