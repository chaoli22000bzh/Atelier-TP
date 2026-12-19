import {TP_HOST_API_VERSION} from "../../commun/hote/ctp-host-h1.mjs";

// Seules les versions enregistrées peuvent fournir du code à un paquet.
const registry = new Map([
  ["gantt@1.0.0", ["gantt.mjs", "codec.mjs", "gantt.css"]]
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
