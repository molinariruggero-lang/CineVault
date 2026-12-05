export const JELLYFIN_ADDRESS="cinevault.it.jellyfin.address.v1";
export function jellyfinAddress(raw:string):string {
 const u=new URL(raw.trim());
 if(!["https:","http:"].includes(u.protocol)||!u.hostname||u.username||u.password||u.search||u.hash)throw Error("Inserisci l'indirizzo del server senza credenziali, query o frammenti.");
 if(u.pathname.includes("/web/")||u.pathname.endsWith("/web"))throw Error("Inserisci l'indirizzo base del server, senza /web.");
 return u.origin+u.pathname.replace(/\/+$/,"");
}
export function jellyfinUrls(raw:string){const base=jellyfinAddress(raw);return {base,web:base+"/web/index.html",publicInfo:base+"/System/Info/Public"};}
export function readPublicInfo(raw:unknown){if(!raw||typeof raw!=="object")throw Error("Risposta Jellyfin non valida.");const r=raw as Record<string,unknown>;if(typeof r.ServerName!=="string"||typeof r.Version!=="string"||r.ProductName!=="Jellyfin Server")throw Error("Il server non è stato identificato come Jellyfin.");return {name:r.ServerName.slice(0,200),version:r.Version.slice(0,80),setup:r.StartupWizardCompleted===true};}

export function jellyfinHttpError(status:number):string {
 if(status===401||status===403)return "Accesso negato: verifica la configurazione del server.";
 if(status===404)return "Endpoint Jellyfin non trovato: controlla il percorso base.";
 if(status>=500)return "Errore del server Jellyfin (HTTP "+status+").";
 return "Risposta HTTP "+status+".";
}

export interface JellyfinLibrary {id:string;name:string;type:string;}
export function jellyfinAuth(raw:string,token:string){
 const base=jellyfinAddress(raw);const url=new URL(base);
 if(url.protocol!=="https:"&&!["localhost","127.0.0.1","[::1]"].includes(url.hostname))throw Error("Per inviare credenziali usa HTTPS o un server sullo stesso PC.");
 const key=token.trim();if(!/^[A-Za-z0-9._~-]{8,512}$/.test(key))throw Error("Token non valido.");
 return {base,headers:{Authorization:'MediaBrowser Token="'+key+'"',Accept:"application/json"}};
}
export function readJellyfinUser(raw:unknown):string{
 if(!raw||typeof raw!=="object"||!("Id" in raw)||typeof raw.Id!=="string"||!/^[a-f0-9-]{32,36}$/i.test(raw.Id))throw Error("Token utente non valido o utente non identificato.");
 return raw.Id;
}
export function readJellyfinLibraries(raw:unknown):JellyfinLibrary[]{
 if(!raw||typeof raw!=="object"||!("Items" in raw)||!Array.isArray(raw.Items)||raw.Items.length>2000)throw Error("Elenco librerie Jellyfin non valido.");
 const map=new Map<string,JellyfinLibrary>();
 for(const v of raw.Items){if(!v||typeof v!=="object"||typeof v.Id!=="string"||!/^[a-f0-9-]{32,36}$/i.test(v.Id)||typeof v.Name!=="string"||!v.Name.trim())continue;map.set(v.Id,{id:v.Id,name:v.Name.trim().slice(0,200),type:typeof v.CollectionType==="string"?v.CollectionType.slice(0,80):""});}
 return [...map.values()].sort((a,b)=>a.name.localeCompare(b.name,"it"));
}

export interface JellyfinTitle {id:string;name:string;year:number|null;type:string;}
export type JellyfinBrowseFilter={query:string;kind:"all"|"Movie"|"Series";sort:"name"|"recent"|"year"};
export const DEFAULT_JELLYFIN_FILTER:JellyfinBrowseFilter={query:"",kind:"all",sort:"name"};
export const JELLYFIN_PAGE_SIZE=100;
export function jellyfinItemsPath(user:string,parent:string,start=0,filter:JellyfinBrowseFilter=DEFAULT_JELLYFIN_FILTER){
 if(!/^[a-f0-9-]{32,36}$/i.test(user)||!/^[a-f0-9-]{32,36}$/i.test(parent)||!Number.isSafeInteger(start)||start<0||start>100000)throw Error("Parametri libreria non validi.");
 if(!["all","Movie","Series"].includes(filter.kind)||!["name","recent","year"].includes(filter.sort)||filter.query.length>200)throw Error("Filtri libreria non validi.");
 const params=new URLSearchParams({userId:user,parentId:parent,recursive:"true",includeItemTypes:filter.kind==="all"?"Movie,Series":filter.kind,sortBy:filter.sort==="recent"?"DateCreated":filter.sort==="year"?"ProductionYear,SortName":"SortName",startIndex:String(start),limit:String(JELLYFIN_PAGE_SIZE)});
 if(filter.sort!=="name")params.set("sortOrder","Descending");
 if(filter.query.trim())params.set("searchTerm",filter.query.trim());
 return "/Items?"+params.toString();
}
/** Decode a paginated response; received counts raw entries, not just valid unique titles. */
export function readJellyfinPage(raw:unknown){
 if(!raw||typeof raw!=="object"||!("Items" in raw)||!Array.isArray(raw.Items)||raw.Items.length>100)throw Error("Risposta titoli non valida.");
 const rows:JellyfinTitle[]=[];const seen=new Set<string>();
 for(const v of raw.Items){if(!v||typeof v!=="object"||typeof v.Id!=="string"||!/^[a-f0-9-]{32,36}$/i.test(v.Id)||seen.has(v.Id)||typeof v.Name!=="string"||!["Movie","Series"].includes(v.Type))continue;seen.add(v.Id);rows.push({id:v.Id,name:v.Name.slice(0,200),year:Number.isInteger(v.ProductionYear)&&v.ProductionYear>=1870&&v.ProductionYear<=2100?v.ProductionYear:null,type:v.Type});}
 const total="TotalRecordCount" in raw&&typeof raw.TotalRecordCount==="number"&&Number.isSafeInteger(raw.TotalRecordCount)&&raw.TotalRecordCount>=0?raw.TotalRecordCount:null;
 return {rows,total,received:raw.Items.length};
}
/** Preserve the existing title decoder contract for callers outside the paginated explorer. */
export function readJellyfinTitles(raw:unknown){
 const {rows,total}=readJellyfinPage(raw);
 return {rows,total};
}
export function jellyfinPageResult(previous:readonly JellyfinTitle[],page:ReturnType<typeof readJellyfinPage>,start:number){
 const rows=[...new Map([...(start===0?[]:previous),...page.rows].map(row=>[row.id,row])).values()];
 const offset=start+page.received;
 const more=page.received>0&&offset<100000&&(page.total===null?page.received===JELLYFIN_PAGE_SIZE:offset<page.total);
 return {rows,offset,more,total:page.total};
}

/** A response is usable only for the active request and an accessible library. */
export function jellyfinBrowseCurrent<T>(active:T|null,request:T,aborted:boolean,parent:string,libraries:readonly {id:string}[]){
 return active===request&&!aborted&&libraries.some(l=>l.id===parent);
}

/** Filter loaded titles only; never imply that the server catalogue is exhausted. */
export function filterLoadedJellyfinTitles(rows:readonly JellyfinTitle[],query:string){
 const fold=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
 const words=fold(query).trim().split(/\s+/).filter(Boolean);
 return rows.filter(r=>words.every(w=>fold(r.name+" "+(r.year??"")).includes(w)));
}

/** Scope the in-memory explorer to its server and authentication mode/device. No credentials in the scope. */
export function jellyfinExplorerScope(base:string,device:string|undefined){return JSON.stringify([base,device??null]);}

/** Release ownership immediately on timeout, without allowing an old request to clear a newer one. */
export function expireJellyfinRequest<T extends {abort:()=>void}>(active:{current:T|null},request:T):boolean {
 if(active.current!==request)return false;
 active.current=null;request.abort();return true;
}
