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
