import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "../../components/Button";
import { catalogueGenres, exportCatalogue, filterCatalogue, parseCatalogue, catalogueKey, catalogueStats, filterExtras, updateCatalogueEntry } from "./catalogueModel";
import type { CatalogueEntry } from "./catalogueModel";
import { TorrentsViewSwitch } from "./TorrentsViewSwitch";
import { TmdbCatalogue } from "./TmdbCatalogue";
import { CataloguePoster } from "./CataloguePoster";
import { GenreBadges } from "../library/GenreBadges";
import { parseCatalogueCsv } from "./catalogueCsv";
const STORE = "cinevault.it.catalogue.v1";
function load(): CatalogueEntry[] { try { return parseCatalogue(JSON.parse(localStorage.getItem(STORE) ?? "[]")); } catch { return []; } }
export function CataloguePage() {
  const navigate = useNavigate();
  const [entries,setEntries] = useState(load);
  const [mode,setMode] = useState<"tmdb"|"local">("tmdb");
  const [query,setQuery] = useState("");
  const [year,setYear] = useState("");
  const [genre,setGenre] = useState("");
  const [kind,setKind] = useState("");
  const [limit,setLimit] = useState(60);
  const [status,setStatus] = useState("");
  const [importing,setImporting] = useState(false);
  const [sort,setSort] = useState("recent");
  const [source,setSource]=useState("");const [watched,setWatched]=useState("");const [rated,setRated]=useState(false);const [withPoster,setWithPoster]=useState(false);const [minScore,setMinScore]=useState(0);
  const [layout,setLayout]=useState("grid");const [removeKey,setRemoveKey]=useState<string|null>(null);
  const [undo,setUndo]=useState<CatalogueEntry|null>(null);
  const stats=useMemo(()=>catalogueStats(entries),[entries]);
  const sources=useMemo(()=>[...new Set(entries.map(e=>e.source).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"it")),[entries]);
  const [showPosters,setShowPosters] = useState(false);
  const years = useMemo(()=>[...new Set(entries.flatMap(e=>e.year===null?[]:[e.year]))].sort((a,b)=>b-a),[entries]);
  const genres = useMemo(()=>catalogueGenres(entries),[entries]);
  const filtered = useMemo(()=>filterExtras(filterCatalogue(entries,query,year,genre,kind),{source,watched,rated,withPoster,minScore}).sort((a,b)=>sort==="az"?a.title.localeCompare(b.title,"it"):sort==="za"?b.title.localeCompare(a.title,"it"):sort==="score"?(b.score??0)-(a.score??0):sort==="rating"?(b.personalRating??0)-(a.personalRating??0):sort==="oldest"?(a.year??9999)-(b.year??9999)||a.title.localeCompare(b.title,"it"):(b.year??0)-(a.year??0)||a.title.localeCompare(b.title,"it")),[entries,query,year,genre,kind,sort,source,watched,rated,withPoster,minScore]);
  function persist(next:CatalogueEntry[]){try{localStorage.setItem(STORE,JSON.stringify(next));setEntries(next);return true;}catch{setStatus("Spazio locale insufficiente o non disponibile. Esporta il catalogo prima di continuare.");return false;}}
  function edit(key:string,patch:Pick<CatalogueEntry,"watched"|"personalRating">){persist(updateCatalogueEntry(entries,key,patch));}
  function remove(entry:CatalogueEntry){if(persist(entries.filter(e=>catalogueKey(e)!==catalogueKey(entry)))){setUndo(entry);setRemoveKey(null);setStatus("Titolo rimosso dal catalogo, non dal disco.");}}
  function saveEntries(added: CatalogueEntry[]) {
    const next=parseCatalogue([...entries,...added]);
    if(!persist(next))throw Error("Impossibile salvare il catalogo locale.");setLimit(60);
    setStatus("Catalogo salvato: "+next.length+" titoli.");
  }
  function exportFile() {
    try {
      const url=URL.createObjectURL(new Blob([exportCatalogue(entries)],{type:"application/json"}));
      const link=document.createElement("a");link.href=url;link.download="CineVault-catalogo.json";document.body.append(link);link.click();link.remove();window.setTimeout(()=>URL.revokeObjectURL(url),30000);
      setStatus("Esportazione richiesta. Verifica la cartella Download.");
    } catch {setStatus("Esportazione non riuscita.");}
  }
  async function importFile(file: File) {
    if(importing)return;
    setImporting(true);
    try {
      if(file.size>8*1024*1024)throw Error("File troppo grande (massimo 8 MB).");
      const raw=await file.text();
      const added=/\.csv$/i.test(file.name)?parseCatalogueCsv(raw):parseCatalogue(JSON.parse(raw));
      if(!added.length)throw Error("Nessun titolo valido nel file.");
      saveEntries(added);
    } catch(e) {setStatus("Importazione non riuscita: "+(e instanceof Error?e.message:String(e)));}
    finally {setImporting(false);}
  }
  return <section className="flex h-full min-h-0 flex-col gap-3 p-4" aria-label="Catalogo film e serie">
    <div className="flex flex-wrap items-center gap-3"><TorrentsViewSwitch value="catalogue"/><h1 className="text-text">Catalogo film e serie</h1></div>
    <div className="flex gap-2"><Button size="sm" onClick={()=>setMode("tmdb")}>Esplora TMDB</Button><Button size="sm" onClick={()=>setMode("local")}>Catalogo locale ({entries.length})</Button></div>
    {mode==="tmdb" ? <TmdbCatalogue onSave={(added)=>{try {saveEntries(added);return "Salvati "+added.length+" metadati nel catalogo locale.";}catch(e){return "Salvataggio non riuscito: "+(e instanceof Error?e.message:String(e));}}}/> : <>
    <p className="text-text-muted">Importa metadati JSON di cataloghi che puoi utilizzare. Nessun video viene scaricato. L'importazione automatica da siti esterni non è disponibile.</p>
    <label>Importa catalogo JSON o CSV <input type="file" disabled={importing} accept=".json,.csv,application/json,text/csv" onChange={e=>{const f=e.target.files?.[0];if(f)void importFile(f);e.target.value="";}}/></label>
    <div className="flex items-center gap-2"><Button size="sm" disabled={!entries.length||importing} onClick={exportFile}>Esporta catalogo JSON</Button>{importing&&<span role="status">Importazione…</span>}</div>
    <p className="text-text-muted">Campi: title/titolo, year/anno, kind/tipo, genres/generi, overview/trama, poster/locandina, source/fonte.</p>
    {status && <p role="status">{status}</p>}
    <div className="flex flex-wrap gap-3">
      <label>Titolo <input className="rounded border border-line-section bg-surface-card p-1" value={query} onChange={e=>{setQuery(e.target.value);setLimit(60);}}/></label>
      <label>Anno <select value={year} onChange={e=>{setYear(e.target.value);setLimit(60);}}><option value="">Tutti</option>{years.map(y=><option key={y}>{y}</option>)}</select></label>
      <label>Genere <select value={genre} onChange={e=>{setGenre(e.target.value);setLimit(60);}}><option value="">Tutti</option>{genres.map(g=><option key={g}>{g}</option>)}</select></label>
      <label>Tipo <select value={kind} onChange={e=>{setKind(e.target.value);setLimit(60);}}><option value="">Tutti</option><option value="movie">Film</option><option value="show">Serie TV</option></select></label>
      <label>Ordina <select value={sort} onChange={e=>{setSort(e.target.value);setLimit(60);}}><option value="recent">Più recenti</option><option value="oldest">Più vecchi</option><option value="az">A–Z</option><option value="za">Z–A</option><option value="score">Voto TMDB</option><option value="rating">Voto personale</option></select></label>
      <label>Fonte <select value={source} onChange={e=>{setSource(e.target.value);setLimit(60);}}><option value="">Tutte</option>{sources.map(x=><option key={x}>{x}</option>)}</select></label>
      <label>Visione <select value={watched} onChange={e=>{setWatched(e.target.value);setLimit(60);}}><option value="">Tutti</option><option value="yes">Visti</option><option value="no">Non visti</option></select></label>
      <label><input type="checkbox" checked={rated} onChange={e=>{setRated(e.target.checked);setLimit(60);}}/> Solo valutati</label>
      <label><input type="checkbox" checked={withPoster} onChange={e=>{setWithPoster(e.target.checked);setLimit(60);}}/> Con locandina</label>
      <label>Voto TMDB minimo <select value={minScore} onChange={e=>{setMinScore(Number(e.target.value));setLimit(60);}}>{[0,5,6,7,8,9].map(n=><option key={n} value={n}>{n===0?"Qualsiasi":n}</option>)}</select></label>
      <label>Vista <select value={layout} onChange={e=>setLayout(e.target.value)}><option value="grid">Griglia</option><option value="list">Elenco</option></select></label>
      <label><input type="checkbox" checked={showPosters} onChange={e=>setShowPosters(e.target.checked)}/> Mostra locandine HTTPS esterne</label>
      <Button size="sm" onClick={()=>{setQuery("");setYear("");setGenre("");setKind("");setSort("recent");setSource("");setWatched("");setRated(false);setWithPoster(false);setMinScore(0);setLimit(60);}}>Azzera filtri</Button>
    </div>
    <p role="status">{filtered.length} di {entries.length} titoli · {stats.movies} film · {stats.shows} serie · {stats.watched} visti · {stats.rated} valutati · {stats.missingPoster} senza locandina</p>
    {undo&&<div className="flex items-center gap-2"><span>Titolo rimosso</span><Button size="sm" onClick={()=>{try{saveEntries([undo]);setUndo(null);}catch(e){setStatus(String(e));}}}>Annulla rimozione</Button></div>}
    <div className="min-h-0 flex-1 overflow-auto">
      <div className={layout==="list"?"flex flex-col gap-2":"grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-3"}>
        {filtered.slice(0,limit).map((e,i)=><article key={e.kind+"|"+(e.tmdbId??(e.title+"|"+e.year))+"|"+i} className="flex flex-col gap-2 rounded border border-line-section bg-surface-card p-2">
          {layout==="grid"&&<CataloguePoster key={showPosters?e.poster:""} url={showPosters?e.poster:""} title={e.title}/>}
          <strong>{e.title}</strong><span>{e.year??"Anno sconosciuto"} · {e.kind==="show"?"Serie TV":"Film"}</span><GenreBadges genres={e.genres}/>
          {e.originalTitle&&e.originalTitle!==e.title&&<span className="text-text-muted">Originale: {e.originalTitle}</span>}
          {e.score!==undefined&&<span>TMDB: {e.score.toFixed(1)}/10</span>}
          {e.overview&&<details><summary>Trama</summary><p>{e.overview}</p></details>}
          <label><input type="checkbox" checked={e.watched===true} onChange={ev=>edit(catalogueKey(e),{watched:ev.target.checked,personalRating:e.personalRating})}/> Visto</label>
          <label>Voto personale <select value={e.personalRating??""} onChange={ev=>edit(catalogueKey(e),{watched:e.watched,personalRating:ev.target.value?Number(ev.target.value):undefined})}><option value="">Non valutato</option>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n} ★</option>)}</select></label>
          {removeKey===catalogueKey(e)?<div><span>Rimuovere solo dal catalogo?</span><Button size="sm" onClick={()=>remove(e)}>Conferma</Button><Button size="sm" onClick={()=>setRemoveKey(null)}>Annulla</Button></div>:<Button size="sm" variant="ghost" onClick={()=>setRemoveKey(catalogueKey(e))}>Rimuovi scheda</Button>}
          {e.source&&<span className="text-text-muted">{e.source}</span>}
          <Button size="sm" onClick={()=>void navigate({to:"/torrents",search:{q:e.title+(e.year?" ("+e.year+")":"")}})}>Cerca titolo</Button>
        </article>)}
      </div>
      {filtered.length>limit&&<Button onClick={()=>setLimit(n=>n+60)}>Carica altri</Button>}
      {!filtered.length&&<p>{entries.length?"Nessun titolo corrisponde ai filtri.":"Importa un file JSON per popolare il catalogo."}</p>}
    </div>
    </>}
  </section>;
}
