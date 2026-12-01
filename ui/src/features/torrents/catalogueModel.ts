import { GENRES, hasGenre } from "./italianFilters";
export interface CatalogueEntry {
  title: string; year: number | null; kind: "movie" | "show"; genres: string[];
  overview: string; poster: string; source: string; tmdbId?: number;
}
const str = (v: unknown, max = 500) => typeof v === "string" ? v.trim().slice(0,max) : "";
const norm = (v: string) => v.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();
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
    const id = tmdbId === undefined ? norm(title)+"|"+(year??"")+"|"+kind : kind+"|tmdb:"+tmdbId;
    const prev = found.get(id);
    found.set(id,prev ? {...prev,genres:[...new Set([...prev.genres,...entry.genres])],overview:prev.overview||entry.overview,poster:prev.poster||entry.poster,source:prev.source||entry.source} : entry);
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
  return entries.filter(e=>(!q||norm(e.title).includes(q))&&(!year||String(e.year)===year)&&(!genre||hasGenre(e.genres,genre))&&(!kind||e.kind===kind));
}
