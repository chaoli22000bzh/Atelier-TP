export function createReadOnlyTransport({manifest,copyId,modules=[]}){
 if(typeof copyId!=="string"||!copyId.startsWith("recette-"))throw Error("Contexte fictif obligatoire.");
 return Object.freeze({
  async getContext(){return {ok:true,revision:0,data:{mode:"atelier",capabilities:["getContext","loadWork"],context:{copyId},package:{id:manifest.id,version:manifest.version},modules:JSON.parse(JSON.stringify(modules)),fictif:true}};},
  async loadWork(){return {ok:true,revision:0,data:{answers:{},fictif:true}};}
 });
}
