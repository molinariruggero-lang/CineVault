import type { MediaType } from "./tmdbCatalogueModel";
type Obj=Record<string,unknown>;
const obj=(x:unknown):Obj=>x!==null&&typeof x==="object"?x as Obj:{};
const arr=(x:unknown):unknown[]=>Array.isArray(x)?x:[];
const str=(x:unknown):string=>typeof x==="string"?x.trim():"";
const int=(x:unknown,min=0):number|null=>typeof x==="number"&&Number.isSafeInteger(x)&&x>=min?x:null;
export function validDate(x:unknown):string {
  const value=str(x);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return "";
  const d=new Date(value+"T00:00:00Z");
  return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value?value:"";
}
export function localDate(value:string):string {
  return validDate(value)?value.split("-").reverse().join("/"):"Non disponibile";
}
export function imageUrl(path:unknown,size:"w185"|"w342"="w342"):string {
  const p=str(path);return /^\/[a-z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(p)?"https://image.tmdb.org/t/p/"+size+p:"";
}
function uniqueNames(values:unknown):string[] {return [...new Set(arr(values).map(v=>str(obj(v).name)).filter(Boolean))];}
function safeId(id:number,allowZero=false):number {
  if(!Number.isSafeInteger(id)||id<(allowZero?0:1)||id>2147483647)throw Error("Identificativo non valido.");
  return id;
}
export function detailUrl(kind:MediaType,id:number):URL {
  const url=new URL("https://api.themoviedb.org/3/"+kind+"/"+safeId(id));
  url.searchParams.set("language","it-IT");
  url.searchParams.set("append_to_response",kind==="movie"?"credits,release_dates":"credits,content_ratings");
  return url;
}
export function seasonUrl(id:number,season:number):URL {
  const url=new URL("https://api.themoviedb.org/3/tv/"+safeId(id)+"/season/"+safeId(season,true));
  url.searchParams.set("language","it-IT");return url;
}
export interface SeasonInfo {number:number;name:string;overview:string;poster:string;date:string;count:number|null;}
export interface EpisodeInfo {season:number;number:number;name:string;overview:string;date:string;runtime:number|null;still:string;}
export interface ItalianRelease {date:string;type:number;certification:string;}
export function italianReleases(data:unknown):ItalianRelease[] {
  const region=arr(obj(data).results).map(obj).find(r=>r.iso_3166_1==="IT");
  const found=new Map<string,ItalianRelease>();
  for(const entry of arr(region?.release_dates)){const r=obj(entry),date=validDate(str(r.release_date).slice(0,10)),type=int(r.type,1);if(!date||type===null||type>6)continue;const certification=str(r.certification);const key=date+"|"+type+"|"+certification;found.set(key,{date,type,certification});}
  return [...found.values()].sort((a,b)=>a.date.localeCompare(b.date)||a.type-b.type);
}
export function titlePage(kind:MediaType,id:number):string {return "https://www.themoviedb.org/"+kind+"/"+safeId(id)+"?language=it-IT";}
export function providersUrl(kind:MediaType,id:number):URL {return new URL("https://api.themoviedb.org/3/"+kind+"/"+safeId(id)+"/watch/providers");}
export type OfferType="flatrate"|"rent"|"buy"|"free"|"ads";
export interface WatchOffer {id:number;name:string;logo:string;}
export interface ItalianAvailability {hasRegion:boolean;link:string;offers:Record<OfferType,WatchOffer[]>;}
export function decodeAvailability(data:unknown,expectedId:number,kind:MediaType):ItalianAvailability {
  const root=obj(data);if(int(root.id,1)!==expectedId||root.results===null||typeof root.results!=="object"||Array.isArray(root.results))throw Error("Risposta disponibilità non valida.");
  const entry=obj(root.results).IT;const it=obj(entry);
  const offers:Record<OfferType,WatchOffer[]>={flatrate:[],rent:[],buy:[],free:[],ads:[]};
  for(const key of Object.keys(offers) as OfferType[]){const map=new Map<number,WatchOffer>();for(const raw of arr(it[key])){const v=obj(raw),id=int(v.provider_id,1),name=str(v.provider_name);if(id!==null&&name)map.set(id,{id,name,logo:imageUrl(v.logo_path,"w185")});}offers[key]=[...map.values()];}
  let link="";try{const url=new URL(str(it.link));if(url.origin==="https://www.themoviedb.org"&&!url.username&&!url.password&&new RegExp("^/"+kind+"/"+expectedId+"(?:-[^/]+)?/watch/?$").test(url.pathname))link=url.href;}catch{/* No safe URL returned. */}
  return {hasRegion:entry!==null&&typeof entry==="object"&&!Array.isArray(entry),link,offers};
}
export interface TitleDetail {
  id:number;kind:MediaType;title:string;originalTitle:string;overview:string;poster:string;runtime:number|null;directors:string[];cast:{name:string;character:string}[];countries:string[];certification:string;collection:string;releases:ItalianRelease[];status:string;seriesType:string;seasons:SeasonInfo[];episodeCount:number|null;seasonCount:number|null;firstDate:string;lastDate:string;creators:string[];nextEpisode:EpisodeInfo|null;lastEpisode:EpisodeInfo|null;
}
function decodeEpisode(value:unknown,expectedSeason?:number):EpisodeInfo|null {
  const r=obj(value),season=int(r.season_number),number=int(r.episode_number);
  if(season===null||number===null||(expectedSeason!==undefined&&season!==expectedSeason))return null;
  return {season,number,name:str(r.name),overview:str(r.overview),date:validDate(r.air_date),runtime:int(r.runtime,1),still:imageUrl(r.still_path,"w185")};
}
export function decodeSeason(data:unknown,expectedSeason:number):EpisodeInfo[] {
  const r=obj(data);
  if(int(r.season_number)!==expectedSeason||!Array.isArray(r.episodes))throw Error("Risposta stagione non valida.");
  const found=new Map<number,EpisodeInfo>();
  for(const entry of r.episodes){const episode=decodeEpisode(entry,expectedSeason);if(episode)found.set(episode.number,episode);}
  return [...found.values()].sort((a,b)=>a.number-b.number);
}
export function decodeDetail(data:unknown,kind:MediaType,expectedId:number):TitleDetail {
  const r=obj(data);
  const title=str(kind==="movie"?r.title:r.name),originalTitle=str(kind==="movie"?r.original_title:r.original_name);
  if(int(r.id,1)!==expectedId||(!title&&!originalTitle)||r.adult===true)throw Error("Scheda TMDB non disponibile.");
  const credits=obj(r.credits);
  const directors=[...new Set(arr(credits.crew).filter(v=>obj(v).job==="Director").map(v=>str(obj(v).name)).filter(Boolean))];
  const cast=arr(credits.cast).map(obj).filter(v=>str(v.name)).slice(0,15).map(v=>({name:str(v.name),character:str(v.character)}));
  const countries=[...new Set([...uniqueNames(r.production_countries),...arr(r.origin_country).map(str).filter(Boolean)])];
  let certification="";
  if(kind==="movie"){
    const it=arr(obj(r.release_dates).results).map(obj).find(v=>v.iso_3166_1==="IT");
    certification=arr(it?.release_dates).map(v=>str(obj(v).certification)).find(Boolean)??"";
  }else{
    const it=arr(obj(r.content_ratings).results).map(obj).find(v=>v.iso_3166_1==="IT");certification=str(it?.rating);
  }
  const seasons=new Map<number,SeasonInfo>();
  for(const item of arr(r.seasons)){
    const s=obj(item),number=int(s.season_number);if(number===null)continue;
    seasons.set(number,{number,name:str(s.name)||(number===0?"Speciali":"Stagione "+number),overview:str(s.overview),poster:imageUrl(s.poster_path,"w185"),date:validDate(s.air_date),count:int(s.episode_count)});
  }
  return {id:expectedId,kind,title:title||originalTitle,originalTitle,overview:str(r.overview),poster:imageUrl(r.poster_path),runtime:kind==="movie"?int(r.runtime,1):null,directors,cast,countries,certification,collection:str(obj(r.belongs_to_collection).name),releases:kind==="movie"?italianReleases(r.release_dates):[],status:str(r.status),seriesType:str(r.type),seasons:[...seasons.values()].sort((a,b)=>a.number-b.number),episodeCount:int(r.number_of_episodes),seasonCount:int(r.number_of_seasons),firstDate:validDate(kind==="movie"?r.release_date:r.first_air_date),lastDate:validDate(r.last_air_date),creators:uniqueNames(r.created_by),nextEpisode:decodeEpisode(r.next_episode_to_air),lastEpisode:decodeEpisode(r.last_episode_to_air)};
}
export function episodeCode(episode:EpisodeInfo):string {return "S"+String(episode.season).padStart(2,"0")+"E"+String(episode.number).padStart(2,"0");}
export function isFutureDate(date:string,today=new Date().toISOString().slice(0,10)):boolean {return !!validDate(date)&&date>today;}
