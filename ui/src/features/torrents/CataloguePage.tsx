import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "../../components/Button";
import { catalogueGenres, exportCatalogue, filterCatalogue, parseCatalogue } from "./catalogueModel";
import type { CatalogueEntry } from "./catalogueModel";
import { TorrentsViewSwitch } from "./TorrentsViewSwitch";
import { TmdbCatalogue } from "./TmdbCatalogue";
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
  const [showPosters,setShowPosters] = useState(false);
  const years = useMemo(()=>[...new Set(entries.flatMap(e=>e.year===null?[]:[e.year]))].sort((a,b)=>b-a),[entries]);
  const genres = useMemo(()=>catalogueGenres(entries),[entries]);
  const filtered = useMemo(()=>filterCatalogue(entries,query,year,genre,kind).sort((a,b)=>sort==="az"?a.title.localeCompare(b.title,"it"):sort==="oldest"?(a.year??9999)-(b.year??9999)||a.title.localeCompare(b.title,"it"):(b.year??0)-(a.year??0)||a.title.localeCompare(b.title,"it")),[entries,query,year,genre,kind,sort]);
  function saveEntries(added: CatalogueEntry[]) {
    const next=parseCatalogue([...entries,...added]);
    localStorage.setItem(STORE,JSON.stringify(next));setEntries(next);setLimit(60);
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
      const added=parseCatalogue(JSON.parse(await file.text()));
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
    <label>Importa catalogo JSON <input type="file" disabled={importing} accept=".json,application/json" onChange={e=>{const f=e.target.files?.[0];if(f)void importFile(f);e.target.value="";}}/></label>
    <div className="flex items-center gap-2"><Button size="sm" disabled={!entries.length||importing} onClick={exportFile}>Esporta catalogo JSON</Button>{importing&&<span role="status">Importazione…</span>}</div>
    <p className="text-text-muted">Campi: title/titolo, year/anno, kind/tipo, genres/generi, overview/trama, poster/locandina, source/fonte.</p>
    {status && <p role="status">{status}</p>}
    <div className="flex flex-wrap gap-3">
      <label>Titolo <input className="rounded border border-line-section bg-surface-card p-1" value={query} onChange={e=>{setQuery(e.target.value);setLimit(60);}}/></label>
      <label>Anno <select value={year} onChange={e=>{setYear(e.target.value);setLimit(60);}}><option value="">Tutti</option>{years.map(y=><option key={y}>{y}</option>)}</select></label>
      <label>Genere <select value={genre} onChange={e=>{setGenre(e.target.value);setLimit(60);}}><option value="">Tutti</option>{genres.map(g=><option key={g}>{g}</option>)}</select></label>
      <label>Tipo <select value={kind} onChange={e=>{setKind(e.target.value);setLimit(60);}}><option value="">Tutti</option><option value="movie">Film</option><option value="show">Serie TV</option></select></label>
      <label>Ordina <select value={sort} onChange={e=>{setSort(e.target.value);setLimit(60);}}><option value="recent">Più recenti</option><option value="oldest">Più vecchi</option><option value="az">A–Z</option></select></label>
      <label><input type="checkbox" checked={showPosters} onChange={e=>setShowPosters(e.target.checked)}/> Mostra locandine HTTPS esterne</label>
      <Button size="sm" onClick={()=>{setQuery("");setYear("");setGenre("");setKind("");setSort("recent");setLimit(60);}}>Azzera filtri</Button>
    </div>
    <p role="status">{filtered.length} di {entries.length} titoli</p>
    <div className="min-h-0 flex-1 overflow-auto">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-3">
        {filtered.slice(0,limit).map((e,i)=><article key={e.kind+"|"+(e.tmdbId??(e.title+"|"+e.year))+"|"+i} className="flex flex-col gap-2 rounded border border-line-section bg-surface-card p-2">
          {showPosters&&e.poster?<img src={e.poster} alt="" loading="lazy" referrerPolicy="no-referrer" className="aspect-[2/3] w-full rounded object-cover" onError={ev=>{ev.currentTarget.style.visibility="hidden";}}/>:<div className="flex aspect-[2/3] items-center justify-center bg-surface-card text-text-muted">Locandina</div>}
          <strong>{e.title}</strong><span>{e.year??"Anno sconosciuto"} · {e.kind==="show"?"Serie TV":"Film"}</span><span className="text-text-muted">{e.genres.join(" · ")}</span>
          {e.overview&&<details><summary>Trama</summary><p>{e.overview}</p></details>}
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
