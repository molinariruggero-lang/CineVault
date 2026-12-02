import type {LocalGame} from "./pcGamesModel";
export function readSteamManifest(raw:string):LocalGame{
 if(raw.length>1024*1024||!/^\s*"AppState"\s*\{/i.test(raw))throw Error("Manifest Steam non valido.");
 const pairs=new Map<string,string>();
 for(const m of raw.matchAll(/^\s*"([^"\r\n]+)"\s+"([^"\r\n]*)"\s*$/gm)){const key=m[1]!.toLowerCase();if(!pairs.has(key))pairs.set(key,m[2]!);}
 const id=pairs.get("appid")??"",title=(pairs.get("name")??"").trim().slice(0,200);
 if(!/^[1-9]\d{0,9}$/.test(id)||!title)throw Error("Manifest senza identificativo o nome.");
 const flags=Number(pairs.get("stateflags")??"0");
 return {id:"steam:"+id,title,genre:"Altro",year:null,status:Number.isSafeInteger(flags)&&(flags&4)!==0?"installato":"posseduto",rating:null,notes:"Importato da manifest Steam locale."};
}
export function mergeSteamGames(current:readonly LocalGame[],incoming:readonly LocalGame[]):LocalGame[]{
 const map=new Map(current.map(g=>[g.id,g]));
 for(const g of incoming)if(!map.has(g.id))map.set(g.id,g);
 if(map.size>10000)throw Error("Limite giochi raggiunto. Raccolta invariata.");
 return [...map.values()];
}
