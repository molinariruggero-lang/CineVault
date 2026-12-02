import {GAME_STORE,validateLocalGames,exportGames} from "../torrents/pcGamesModel";
import {SOFTWARE_STORE,parseSavedPrograms,programBackup} from "../software/programsModel";
import {WATCHLIST_STORE,parseWatchlist,watchlistBackup} from "../premium/premiumWatchlist";
import {parseCatalogue,exportCatalogue} from "../torrents/catalogueModel";
export function collectionBackup(storage:Pick<Storage,"getItem">){
 const read=(key:string):unknown=>JSON.parse(storage.getItem(key)??"[]");
 const games=validateLocalGames(read(GAME_STORE)),software=parseSavedPrograms(read(SOFTWARE_STORE)),premium=parseWatchlist(read(WATCHLIST_STORE)),catalogue=parseCatalogue(read("cinevault.it.catalogue.v1"));
 return {schema:"drlode-collections",version:1,sections:[
 {file:"DrLode-giochi.json",count:games.length,content:exportGames(games)},
 {file:"DrLode-programmi.json",count:software.length,content:programBackup(software)},
 {file:"DrLode-premium.json",count:premium.length,content:watchlistBackup(premium)},
 {file:"DrLode-catalogo.json",count:catalogue.length,content:exportCatalogue(catalogue)}
 ]};
}
export function readCollectionBackup(raw:unknown){
 if(!raw||typeof raw!=="object"||!("schema" in raw)||raw.schema!=="drlode-collections"||!("version" in raw)||raw.version!==1||!("sections" in raw)||!Array.isArray(raw.sections)||raw.sections.length!==4)throw Error("Backup raccolte non valido.");
 const files=new Map<string,string>();
 for(const section of raw.sections){if(!section||typeof section!=="object"||typeof section.file!=="string"||typeof section.content!=="string"||section.content.length>16*1024*1024||files.has(section.file))throw Error("Sezione backup non valida.");const content=JSON.parse(section.content);
 switch(section.file){
 case "DrLode-giochi.json":if(content.schema!=="cinevault-games"||content.version!==1)throw Error("Formato giochi");files.set(section.file,exportGames(validateLocalGames(content.items)));break;
 case "DrLode-programmi.json":if(content.schema!=="cinevault-programs"||content.version!==1)throw Error("Formato programmi");files.set(section.file,programBackup(parseSavedPrograms(content.items)));break;
 case "DrLode-premium.json":if(content.schema!=="cinevault-premium-watchlist"||content.version!==1)throw Error("Formato Premium");files.set(section.file,watchlistBackup(parseWatchlist(content.items)));break;
 case "DrLode-catalogo.json":if(content.schema!=="cinevault-it-catalogue"||content.version!==1)throw Error("Formato catalogo");files.set(section.file,exportCatalogue(parseCatalogue(content.items)));break;
 default:throw Error("Sezione sconosciuta");
 }}
 return [...files].map(([file,content])=>({file,content}));
}
