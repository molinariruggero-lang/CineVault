import type {PremiumItem} from "./premiumModel";
import {premiumKey} from "./premiumModel";
export const WATCHLIST_STORE="cinevault.it.premium.watchlist.v1";
export interface WatchTitle {kind:"movie"|"tv";id:number;title:string;originalTitle:string;year:string;poster:string;addedAt:string;providers:string[];}
const clean=(v:unknown,n=300)=>typeof v==="string"?v.trim().slice(0,n):"";
export const watchKey=(p:Pick<WatchTitle,"kind"|"id">)=>p.kind+"|"+p.id;
function safePoster(raw:unknown){try{const u=new URL(clean(raw,1000));return u.origin==="https://image.tmdb.org"&&/^\/t\/p\/[A-Za-z0-9]+\/[A-Za-z0-9_-]+\.(jpg|png|webp)$/i.test(u.pathname)&&!u.search&&!u.hash&&!u.username&&!u.password?u.href:"";}catch{return "";}}
export function parseWatchlist(raw:unknown):WatchTitle[]{
 if(!Array.isArray(raw)||raw.length>5000)throw Error("Lista Premium non valida.");
 const map=new Map<string,WatchTitle>();
 for(const v of raw){if(!v||typeof v!=="object")continue;const r=v as Record<string,unknown>,kind=r.kind,id=r.id,title=clean(r.title);if((kind!=="movie"&&kind!=="tv")||typeof id!=="number"||!Number.isSafeInteger(id)||id<=0||!title)continue;const year=clean(r.year,4),addedAt=clean(r.addedAt,40);const row:WatchTitle={kind,id,title,originalTitle:clean(r.originalTitle),year:/^\d{4}$/.test(year)?year:"",poster:safePoster(r.poster),addedAt:Number.isFinite(Date.parse(addedAt))?addedAt:"",providers:Array.isArray(r.providers)?[...new Set(r.providers.map(p=>clean(p,100)).filter(Boolean))].slice(0,30):[]};map.set(watchKey(row),row);}
 return [...map.values()];
}
export function addWatchTitle(rows:readonly WatchTitle[],item:PremiumItem,now=new Date().toISOString()):WatchTitle[]{
 const key=premiumKey(item);if(rows.some(r=>watchKey(r)===key))return [...rows];if(rows.length>=5000)throw Error("Limite di 5.000 titoli raggiunto.");
 return parseWatchlist([...rows,{kind:item.kind,id:item.item.id,title:item.item.title,originalTitle:item.item.originalTitle,year:item.item.year,poster:item.item.poster,addedAt:now,providers:item.providers??[]}]);
}
export function readWatchlist():{rows:WatchTitle[];error:string}{try{return {rows:parseWatchlist(JSON.parse(localStorage.getItem(WATCHLIST_STORE)??"[]")),error:""};}catch{return {rows:[],error:"Lista Premium non leggibile. Nessuna sovrascrittura eseguita."};}}

export function watchlistBackup(rows:readonly WatchTitle[]):string {
 return JSON.stringify({schema:"cinevault-premium-watchlist",version:1,items:parseWatchlist(rows)},null,2);
}
export function readWatchlistBackup(raw:unknown):WatchTitle[]{
 if(!raw||typeof raw!=="object")throw Error("Backup Premium non valido.");
 const r=raw as Record<string,unknown>;
 if(r.schema!=="cinevault-premium-watchlist"||r.version!==1||!Array.isArray(r.items)||r.items.length>5000)throw Error("Formato backup Premium non supportato.");
 if(r.items.some(v=>parseWatchlist([v]).length!==1))throw Error("Backup contenente titoli non validi.");
 return parseWatchlist(r.items);
}
export function mergeWatchlists(current:readonly WatchTitle[],incoming:readonly WatchTitle[]):WatchTitle[]{
 const map=new Map(current.map(p=>[watchKey(p),p]));
 for(const p of incoming)if(!map.has(watchKey(p)))map.set(watchKey(p),p);
 if(map.size>5000)throw Error("Limite di 5.000 titoli: nessuna modifica eseguita.");
 return [...map.values()];
}

export function filterWatchTitles(rows:readonly WatchTitle[],query:string,kind:"all"|"movie"|"tv",year:string,sort:"added"|"title"|"year"){
 const fold=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();const words=fold(query).split(/\s+/).filter(Boolean);
 return rows.filter(p=>(kind==="all"||p.kind===kind)&&(!year||p.year===year)&&words.every(w=>fold(p.title+" "+p.originalTitle+" "+p.providers.join(" ")).includes(w))).sort((a,b)=>sort==="title"?a.title.localeCompare(b.title,"it"):sort==="year"?b.year.localeCompare(a.year)||a.title.localeCompare(b.title,"it"):b.addedAt.localeCompare(a.addedAt));
}
