export type Distribution="torrent"|"launcher"|"direct";
export interface OfficialGame {id:string;title:string;genre:string;description:string;source:string;url:string;distribution:Distribution;}
/** Official publisher pages checked 2026-12-01; no implied live peer availability. */
export const OFFICIAL_GAMES:readonly OfficialGame[]=[
 {id:"0ad",title:"0 A.D.",genre:"Strategia",description:"Strategia storica in tempo reale.",source:"Wildfire Games",url:"https://play0ad.com/download/win/",distribution:"torrent"},
 {id:"xonotic",title:"Xonotic",genre:"Sparatutto",description:"Sparatutto arena open source.",source:"Xonotic",url:"https://xonotic.org/download/",distribution:"torrent"},
 {id:"unvanquished",title:"Unvanquished",genre:"Sparatutto",description:"Sparatutto strategico con umani e alieni.",source:"Unvanquished",url:"https://unvanquished.net/download/",distribution:"launcher"},
 {id:"wesnoth",title:"The Battle for Wesnoth",genre:"Strategia",description:"Strategia fantasy a turni.",source:"Wesnoth",url:"https://wiki.wesnoth.org/Download",distribution:"direct"},
 {id:"openra",title:"OpenRA",genre:"Strategia",description:"Motore open source per giochi di strategia in tempo reale.",source:"OpenRA",url:"https://www.openra.net/download/",distribution:"direct"},
 {id:"supertuxkart",title:"SuperTuxKart",genre:"Corse",description:"Corse arcade con kart e modalità multiplayer.",source:"SuperTuxKart",url:"https://supertuxkart.net/it/Download",distribution:"direct"},
 {id:"supertux",title:"SuperTux",genre:"Platform",description:"Platform bidimensionale con livelli e avventure.",source:"SuperTux",url:"https://www.supertux.org/download",distribution:"direct"},
 {id:"openttd",title:"OpenTTD",genre:"Simulazione",description:"Gestione di reti di trasporto e infrastrutture.",source:"OpenTTD",url:"https://www.openttd.org/downloads/openttd-releases/latest",distribution:"direct"},
 {id:"freecol",title:"FreeCol",genre:"Strategia",description:"Strategia a turni e gestione delle colonie.",source:"FreeCol",url:"https://github.com/FreeCol/freecol",distribution:"direct"},
 {id:"endlesssky",title:"Endless Sky",genre:"Avventura",description:"Esplorazione spaziale, commercio e combattimento.",source:"Endless Sky",url:"https://github.com/endless-sky/endless-sky",distribution:"direct"}
];
export const GAME_GENRES=["Azione","Avventura","Strategia","Sparatutto","GDR","Simulazione","Corse","Sport","Puzzle","Horror","Platform","Altro"] as const;
export type GameStatus="posseduto"|"installato"|"completato";
export interface LocalGame {id:string;title:string;genre:string;year:number|null;status:GameStatus;rating:number|null;notes:string;}
export const GAME_STORE="cinevault.it.games.v1";
export const clean=(v:unknown,max=200)=>typeof v==="string"?v.trim().slice(0,max):"";
export const normalized=(v:string)=>v.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
export function matchesGame(title:string,query:string){const q=normalized(query);return !q||q.split(" ").every(word=>normalized(title).includes(word));}
export function findOfficialGames(query:string,genre:string,distribution:string):OfficialGame[]{
 return OFFICIAL_GAMES.filter(g=>matchesGame(g.title+" "+g.description+" "+g.genre+" "+g.source,query)&&(!genre||g.genre===genre)&&(!distribution||g.distribution===distribution));
}
export function validateLocalGames(raw:unknown):LocalGame[]{
 if(!Array.isArray(raw))throw Error("Catalogo giochi non valido.");
 if(raw.length>10000)throw Error("Massimo 10.000 giochi.");
 const map=new Map<string,LocalGame>();
 for(const v of raw){
  if(v===null||typeof v!=="object")continue;
  const r=v as Record<string,unknown>,title=clean(r.title),id=clean(r.id,100);
  if(!id||!title)continue;
  const genre=clean(r.genre,80)||"Altro";
  const year=typeof r.year==="number"&&Number.isInteger(r.year)&&r.year>=1970&&r.year<=2100?r.year:null;
  const rating=typeof r.rating==="number"&&Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5?r.rating:null;
  const status:GameStatus=r.status==="installato"||r.status==="completato"?r.status:"posseduto";
  map.set(id,{id,title,genre,year,rating,status,notes:clean(r.notes,2000)});
 }
 return [...map.values()];
}
export function filterLocalGames(rows:readonly LocalGame[],query:string,genre:string,status:string,year:string,sort:string){
 return rows.filter(g=>matchesGame(g.title,query)&&(!genre||g.genre===genre)&&(!status||g.status===status)&&(!year||String(g.year)===year)).sort((a,b)=>sort==="rating"?(b.rating??0)-(a.rating??0)||a.title.localeCompare(b.title,"it"):sort==="year"?(b.year??0)-(a.year??0)||a.title.localeCompare(b.title,"it"):a.title.localeCompare(b.title,"it"));
}
/** Descriptive import only: no installer, tracker or network requests. */
export interface TorrentRecord {name:string;size:number;addedAt:string;}
export function readTorrentFileRecord(name:string,size:number):TorrentRecord {
 const cleaned=clean(name,255);
 if(!/\.torrent$/i.test(cleaned)||!Number.isSafeInteger(size)||size<=0||size>16*1024*1024)throw Error("Seleziona un file .torrent di dimensione valida (massimo 16 MB).");
 return {name:cleaned,size,addedAt:new Date().toISOString()};
}
export function readTorrentRecords(raw:unknown):TorrentRecord[]{
 if(!Array.isArray(raw))return [];
 const map=new Map<string,TorrentRecord>();
 for(const v of raw.slice(0,2000)){
  if(!v||typeof v!=="object")continue;
  try{const r=readTorrentFileRecord(v.name,v.size);map.set(r.name+"|"+r.size,{...r,addedAt:typeof v.addedAt==="string"&&Number.isFinite(Date.parse(v.addedAt))?v.addedAt:r.addedAt});}catch{/* discard malformed entries */}
 }
 return [...map.values()];
}

export function exportGames(rows:readonly LocalGame[]):string{return JSON.stringify({schema:"cinevault-games",version:1,items:rows},null,2);}
export function readGamesBackup(value:unknown):LocalGame[]{if(!value||typeof value!=="object"||!("schema" in value)||value.schema!=="cinevault-games"||!("version" in value)||value.version!==1||!("items" in value))throw Error("Backup giochi non compatibile.");return validateLocalGames(value.items);}
