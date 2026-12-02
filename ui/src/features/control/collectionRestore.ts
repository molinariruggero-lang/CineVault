import {GAME_STORE,validateLocalGames,readGamesBackup} from "../torrents/pcGamesModel";
import {SOFTWARE_STORE,parseSavedPrograms,readProgramBackup} from "../software/programsModel";
import {WATCHLIST_STORE,parseWatchlist,readWatchlistBackup,watchKey} from "../premium/premiumWatchlist";
import {parseCatalogue,catalogueKey} from "../torrents/catalogueModel";
export function mergeMissing<T>(current:readonly T[],incoming:readonly T[],key:(item:T)=>string,max:number){
 const rows=[...current],seen=new Set(current.map(key));let added=0;
 for(const item of incoming){const id=key(item);if(seen.has(id))continue;seen.add(id);rows.push(item);added++;}
 if(rows.length>max)throw Error("Limite raccolta superato; nessun dato modificato.");
 return {rows,added,kept:current.length};
}
type StorageIO=Pick<Storage,"getItem"|"setItem">;
export function restoreSection(storage:StorageIO,section:{file:string;content:string},apply=false){
 const backup=JSON.parse(section.content);
 function merge<T>(store:string,parse:(raw:unknown)=>T[],incoming:T[],key:(item:T)=>string,max:number){
  const raw=JSON.parse(storage.getItem(store)??"[]");
  if(!Array.isArray(raw))throw Error("Raccolta corrente non leggibile.");
  const current=parse(raw);if(current.length!==raw.length)throw Error("Raccolta corrente contiene dati ambigui: nessuna sovrascrittura.");
  const result=mergeMissing(current,incoming,key,max);
  if(apply&&result.added)storage.setItem(store,JSON.stringify(result.rows));
  return {added:result.added,kept:result.kept};
 }
 switch(section.file){
 case "DrLode-giochi.json":return merge(GAME_STORE,validateLocalGames,readGamesBackup(backup),x=>x.id,10000);
 case "DrLode-programmi.json":return merge(SOFTWARE_STORE,parseSavedPrograms,readProgramBackup(backup),x=>x.id,10000);
 case "DrLode-premium.json":return merge(WATCHLIST_STORE,parseWatchlist,readWatchlistBackup(backup),watchKey,5000);
 case "DrLode-catalogo.json":if(backup.schema!=="cinevault-it-catalogue"||backup.version!==1)throw Error("Backup catalogo incompatibile.");return merge("cinevault.it.catalogue.v1",parseCatalogue,parseCatalogue(backup.items),catalogueKey,20000);
 default:throw Error("Sezione non riconosciuta.");
 }
}
