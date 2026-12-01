import { GENRES, hasGenre } from "./italianFilters";
export interface CatalogueEntry {
  title: string; year: number | null; kind: "movie" | "show"; genres: string[];
  overview: string; poster: string; source: string; tmdbId?: number; originalTitle?: string; score?: number; watched?: boolean | undefined; personalRating?: number | undefined;
}
const str = (v: unknown, max = 500) => typeof v === "string" ? v.trim().slice(0,max) : "";
const norm = (v: string) => v.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
export const catalogueKey = (e:CatalogueEntry) => e.tmdbId===undefined ? JSON.stringify([e.kind,norm(e.title),e.year]) : e.kind+"|tmdb:"+e.tmdbId;
function rating(v:unknown,max:number):number|undefined {return typeof v==="number"&&Number.isFinite(v)&&v>=1&&v<=max?v:undefined;}
function posterUrl(v: unknown) {
  try { const u = new URL(str(v,2048)); return u.protocol === "https:" && !u.username && !u.password ? u.href : ""; } catch { return ""; }
}
export function parseCatalogue(value: unknown): CatalogueEntry[] {
  const arr = Array.isArray(value) ? value : value && typeof value === "object" && "items" in value && Array.isArray(value.items) ? value.items : null;
  if (!arr) throw new Error("Il file deve contenere un elenco JSON o un oggetto con items.");
  if (arr.length > 20000) throw new Error("Massimo 20.000 titoli per file.");
  const found = new Map<string,CatalogueEntry>();
  for (const raw of arr) {
    if (!raw || typeof raw !== "object") continue;
    const r = raw as Record<string,unknown>, title = str(r.title ?? r.titolo);
    if (!title) continue;
    const n = Number(r.year ?? r.anno);
    const year = Number.isInteger(n) && n >= 1870 && n <= 2100 ? n : null;
    const kind = /^(show|tv|serie|serie tv)$/i.test(str(r.kind ?? r.type ?? r.tipo)) ? "show" : "movie";
    const g = r.genres ?? r.genre ?? r.generi ?? r.genere;
    const values = Array.isArray(g) ? g : typeof g === "string" ? g.split(/[,;|]/) : [];
    const gs = [...new Set(values.map(v=>str(v,80)).filter(Boolean))];
    const idValue = r.tmdbId ?? r.tmdb_id;
    const tmdbId = typeof idValue === "number" && Number.isSafeInteger(idValue) && idValue > 0 ? idValue : undefined;
    const entry: CatalogueEntry = {title,year,kind,genres:gs,overview:str(r.overview ?? r.plot ?? r.trama,3000),poster:posterUrl(r.poster ?? r.locandina),source:str(r.source ?? r.fonte,120),...(tmdbId === undefined ? {} : {tmdbId})};
    const originalTitle=str(r.originalTitle??r.original_title??r.titoloOriginale);
    if(originalTitle)entry.originalTitle=originalTitle;
    const score=rating(r.score??r.vote_average,10);if(score!==undefined)entry.score=score;
    const personalRating=rating(r.personalRating,5);if(personalRating!==undefined&&Number.isInteger(personalRating))entry.personalRating=personalRating;
    if(typeof r.watched==="boolean")entry.watched=r.watched;
    const id = catalogueKey(entry);
    const prev = found.get(id);
    found.set(id,prev ? {...entry,...prev,year:prev.year??entry.year,genres:[...new Set([...prev.genres,...entry.genres])],overview:prev.overview||entry.overview,poster:prev.poster||entry.poster,source:prev.source||entry.source} : entry);
  }
  return [...found.values()];
}
export function exportCatalogue(entries: readonly CatalogueEntry[]): string {
  return JSON.stringify({schema:"cinevault-it-catalogue",version:1,items:entries},null,2);
}
export function catalogueGenres(entries: readonly CatalogueEntry[]) {
  const out = new Set<string>();
  for (const entry of entries) for(const g of entry.genres) {
    const canonical = Object.keys(GENRES).filter(name=>hasGenre([g],name));
    for (const name of canonical.length ? canonical : [g]) out.add(name);
  }
  return [...out].sort((a,b)=>a.localeCompare(b,"it"));
}
export function filterCatalogue(entries: readonly CatalogueEntry[], query: string, year: string, genre: string, kind: string) {
  const q = norm(query);
  return entries.filter(e=>(!q||q.split(" ").every(word=>norm(e.title+" "+(e.originalTitle??"")).includes(word)))&&(!year||String(e.year)===year)&&(!genre||hasGenre(e.genres,genre))&&(!kind||e.kind===kind));
}

export interface CatalogueExtraFilters { source?:string; watched?:string; rated?:boolean; withPoster?:boolean; minScore?:number; }
export function filterExtras(entries:readonly CatalogueEntry[],f:CatalogueExtraFilters) {
  return entries.filter(e=>(!f.source||e.source===f.source)&&(!f.watched||(f.watched==="yes"?e.watched===true:e.watched!==true))&&(!f.rated||e.personalRating!==undefined)&&(!f.withPoster||!!e.poster)&&(!f.minScore||(e.score??0)>=f.minScore));
}
export function catalogueStats(entries:readonly CatalogueEntry[]) {
  return {total:entries.length,movies:entries.filter(e=>e.kind==="movie").length,shows:entries.filter(e=>e.kind==="show").length,watched:entries.filter(e=>e.watched).length,rated:entries.filter(e=>e.personalRating!==undefined).length,missingPoster:entries.filter(e=>!e.poster).length};
}
export function updateCatalogueEntry(entries:readonly CatalogueEntry[],key:string,patch:Pick<CatalogueEntry,"watched"|"personalRating">) {
  return entries.map(e=>{if(catalogueKey(e)!==key)return e;const next={...e,...patch};if(next.personalRating===undefined)delete next.personalRating;return next;});
}
