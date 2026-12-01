// Public metadata discovery. No credential persistence; requests only to the official API.
export type MediaType = "movie" | "tv";
export type BrowseSort = "popular" | "recent" | "rated";
export type ReleaseWindow = "" | "7" | "30" | "upcoming";
export interface BrowseFilters { kind: MediaType; year: string; genre: string; sort: BrowseSort; page: number; query?: string; originalLanguage?:string; minScore?:number; minVotes?:number; genres?:readonly number[]; genreMode?:"all"|"any"; excludedGenres?:readonly number[]; releaseWindow?:ReleaseWindow; }
export interface BrowseGenre { id: number; name: string; }
export function mergeGenres(defaults: readonly BrowseGenre[], fetched: readonly BrowseGenre[]): BrowseGenre[] {
  const map=new Map(defaults.map(g=>[g.id,g]));for(const g of fetched)map.set(g.id,g);return [...map.values()].sort((a,b)=>a.name.localeCompare(b.name,"it"));
}
export function defaultGenres(kind:MediaType): BrowseGenre[] {
  const movie: [number,string][]=[[28,"Azione"],[12,"Avventura"],[16,"Animazione"],[35,"Commedia"],[80,"Crime"],[99,"Documentario"],[18,"Drammatico"],[10751,"Famiglia"],[14,"Fantasy"],[36,"Storico"],[27,"Horror"],[10402,"Musica"],[9648,"Mistero"],[10749,"Romance"],[878,"Fantascienza"],[10770,"Film TV"],[53,"Thriller"],[10752,"Guerra"],[37,"Western"]];
  const tv:[number,string][]=[[10759,"Azione e avventura"],[16,"Animazione"],[35,"Commedia"],[80,"Crime"],[99,"Documentario"],[18,"Drammatico"],[10751,"Famiglia"],[10762,"Bambini"],[9648,"Mistero"],[10763,"Notizie"],[10764,"Reality"],[10765,"Fantascienza e fantasy"],[10766,"Soap"],[10767,"Talk show"],[10768,"Guerra e politica"],[37,"Western"]];
  return (kind==="movie"?movie:tv).map(([id,name])=>({id,name})).sort((a,b)=>a.name.localeCompare(b.name,"it"));
}
export interface BrowseItem { id: number; title: string; year: string; overview: string; poster: string; genres: number[]; score: number | null; originalTitle:string; originalLanguage:string; }
export function genreIds(values:readonly number[]):number[] {
  return [...new Set(values.filter(id=>Number.isSafeInteger(id)&&id>0))].sort((a,b)=>a-b);
}
export function genreParameters(included:readonly number[],excluded:readonly number[],mode:"all"|"any"="all") {
  const include=genreIds(included);const exclude=genreIds(excluded).filter(id=>!include.includes(id));
  return {include:include.join(mode==="any"?"|":","),exclude:exclude.join(",")};
}
export function releaseWindowDates(window:ReleaseWindow,today=new Date().toISOString().slice(0,10)):{from:string;to:string}|null {
  if(!window)return null;
  const date=new Date(today+"T00:00:00Z");if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==today)throw Error("Data non valida.");
  const offset=(days:number)=>{const copy=new Date(date);copy.setUTCDate(copy.getUTCDate()+days);return copy.toISOString().slice(0,10);};
  return window==="upcoming"?{from:offset(1),to:offset(90)}:{from:offset(1-Number(window)),to:today};
}
export function discoveryUrl(f: BrowseFilters): URL {
  const query=f.query?.trim()??"";
  const url = new URL("https://api.themoviedb.org/3/"+(query?"search":"discover")+"/"+f.kind);
  url.searchParams.set("language","it-IT");
  url.searchParams.set("include_adult","false");
  url.searchParams.set("page",String(Math.max(1,Math.min(500,Math.trunc(f.page)||1))));
  if(query){
    url.searchParams.set("query",query.slice(0,200));
    if(/^\d{4}$/.test(f.year))url.searchParams.set(f.kind==="movie"?"primary_release_year":"first_air_date_year",f.year);
    return url;
  }
  const date = f.kind==="movie"?"primary_release_date":"first_air_date";
  const window=releaseWindowDates(f.releaseWindow??"");
  url.searchParams.set("sort_by", f.sort==="recent"?date+".desc":f.sort==="rated"?"vote_average.desc":"popularity.desc");
  if(f.sort==="rated") url.searchParams.set("vote_count.gte","100");
  if(f.sort==="recent") url.searchParams.set(date+".lte",new Date().toISOString().slice(0,10));
  if(/^\d{4}$/.test(f.year)){
    if(f.kind==="movie")url.searchParams.set("primary_release_year",f.year);
    else {url.searchParams.set("first_air_date.gte",f.year+"-01-01");const end=f.year+"-12-31";const today=new Date().toISOString().slice(0,10);url.searchParams.set("first_air_date.lte",f.sort==="recent"&&today<end?today:end);}
  }
  if(window){url.searchParams.delete("primary_release_year");url.searchParams.set(date+".gte",window.from);url.searchParams.set(date+".lte",window.to);if(f.releaseWindow==="upcoming")url.searchParams.set("sort_by",date+".asc");}
  const ids=f.genres??(/^[1-9]\d*$/.test(f.genre)?[Number(f.genre)]:[]);
  const genres=genreParameters(ids,f.excludedGenres??[],f.genreMode);
  if(genres.include)url.searchParams.set("with_genres",genres.include);
  if(genres.exclude)url.searchParams.set("without_genres",genres.exclude);
  if(/^[a-z]{2}$/.test(f.originalLanguage??""))url.searchParams.set("with_original_language",f.originalLanguage!);
  if(f.minScore&&f.minScore>=1&&f.minScore<=10)url.searchParams.set("vote_average.gte",String(f.minScore));
  if(f.minVotes&&f.minVotes>=1&&f.minVotes<=10000)url.searchParams.set("vote_count.gte",String(Math.max(f.sort==="rated"?100:0,f.minVotes)));
  return url;
}
function object(v: unknown): Record<string,unknown> {return v!==null&&typeof v==="object"?v as Record<string,unknown>:{};}
const text = (v:unknown)=>typeof v==="string"?v.trim():"";
export function decodeGenres(data:unknown):BrowseGenre[] {
  const raw=object(data).genres;
  if(!Array.isArray(raw))throw Error("Risposta generi TMDB non valida.");
  return raw.flatMap(v=>{const r=object(v);return typeof r.id==="number"&&Number.isSafeInteger(r.id)&&r.id>0&&text(r.name)?[{id:r.id,name:text(r.name)}]:[];}).sort((a,b)=>a.name.localeCompare(b.name,"it"));
}
export function decodePage(data:unknown,kind:MediaType):{items:BrowseItem[];pages:number;total:number|null} {
  const d=object(data);
  if(!Array.isArray(d.results))throw Error("Risposta catalogo TMDB non valida.");
  const found=new Map<number,BrowseItem>();
  for(const v of d.results){
    const r=object(v), title=text(kind==="movie"?r.title:r.name);
    if(!title||typeof r.id!=="number"||!Number.isSafeInteger(r.id)||r.id<=0||r.adult===true)continue;
    const date=text(kind==="movie"?r.release_date:r.first_air_date);
    const poster=text(r.poster_path);
    found.set(r.id,{id:r.id,title,originalTitle:text(kind==="movie"?r.original_title:r.original_name),originalLanguage:text(r.original_language),year:/^\d{4}-\d{2}-\d{2}$/.test(date)?date.slice(0,4):"",overview:text(r.overview),
      poster:/^\/[A-Za-z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(poster)?"https://image.tmdb.org/t/p/w342"+poster:"",
      genres:Array.isArray(r.genre_ids)?r.genre_ids.filter((x):x is number=>typeof x==="number"&&Number.isSafeInteger(x)):[],
      score:typeof r.vote_average==="number"&&r.vote_average>0&&r.vote_average<=10?r.vote_average:null});
  }
  const pages=typeof d.total_pages==="number"&&Number.isFinite(d.total_pages)?Math.max(1,Math.min(500,Math.trunc(d.total_pages))):1;
  const total=typeof d.total_results==="number"&&Number.isSafeInteger(d.total_results)&&d.total_results>=0?d.total_results:null;
  return {items:[...found.values()],pages,total};
}
export async function fetchMetadata(url:URL,token:string,signal:AbortSignal):Promise<unknown> {
  if(url.origin!=="https://api.themoviedb.org")throw Error("Indirizzo API non consentito.");
  const key=token.trim();const target=new URL(url);const headers:Record<string,string>={Accept:"application/json"};
  if(/^[a-f0-9]{32}$/i.test(key))target.searchParams.set("api_key",key);else headers.Authorization="Bearer "+key;
  let response:Response;try {response=await fetch(target,{headers,signal,redirect:"error",credentials:"omit",cache:"no-store"});}catch{throw Error("Connessione a TMDB non riuscita.");}
  if(response.status===401||response.status===403)throw Error("Token TMDB non valido o accesso negato.");
  if(response.status===429)throw Error("Limite richieste TMDB raggiunto. Riprova più tardi.");
  if(!response.ok)throw Error("TMDB ha restituito HTTP "+response.status+".");
  return response.json();
}

export function appendBrowseItems(previous:readonly BrowseItem[],next:readonly BrowseItem[]):BrowseItem[] {
  const found=new Map(previous.map(e=>[e.id,e]));
  for(const entry of next)found.set(entry.id,entry);
  return [...found.values()];
}
export interface BrowsePreferences {kind:MediaType;year:string;genre:string;extraGenres:number[];excludedGenres:number[];genreMode:"all"|"any";sort:BrowseSort;originalLanguage:string;minScore:number;minVotes:number;onlyPosters:boolean;columns:string;}
export function readBrowsePreferences(value:unknown):BrowsePreferences {
  const r=object(value);const kind=r.kind==="tv"?"tv":"movie";
  const validIds=new Set(defaultGenres(kind).map(g=>g.id));
  const readIds=(v:unknown)=>genreIds(Array.isArray(v)?v.filter((x):x is number=>typeof x==="number"&&validIds.has(x)):[]);
  const genre=typeof r.genre==="string"&&validIds.has(Number(r.genre))?r.genre:"";
  const extraGenres=readIds(r.extraGenres);
  const included=new Set([...extraGenres,...(genre?[Number(genre)]:[])]);
  const excludedGenres=readIds(r.excludedGenres).filter(id=>!included.has(id));
  return {kind,year:typeof r.year==="string"&&/^\d{4}$/.test(r.year)&&Number(r.year)>=1870&&Number(r.year)<=new Date().getFullYear()?r.year:"",genre,extraGenres,excludedGenres,genreMode:r.genreMode==="any"?"any":"all",sort:r.sort==="recent"||r.sort==="rated"?r.sort:"popular",originalLanguage:typeof r.originalLanguage==="string"&&/^[a-z]{2}$/.test(r.originalLanguage)?r.originalLanguage:"",minScore:typeof r.minScore==="number"&&[0,5,6,7,8,9].includes(r.minScore)?r.minScore:0,minVotes:typeof r.minVotes==="number"&&[0,10,50,100,500,1000].includes(r.minVotes)?r.minVotes:0,onlyPosters:r.onlyPosters===true,columns:r.columns==="compact"||r.columns==="large"?r.columns:"normal"};
}
export function genreSummary(genres:readonly BrowseGenre[],included:readonly number[],excluded:readonly number[],mode:"all"|"any"):string {
  const ids=genreIds(included);const omit=genreIds(excluded).filter(id=>!ids.includes(id));
  const label=(id:number)=>genres.find(g=>g.id===id)?.name??String(id);
  return (ids.length?ids.map(label).join(mode==="all"?" + ":" / "):"Tutti i generi")+(omit.length?" · Esclusi: "+omit.map(label).join(", "):"");
}
