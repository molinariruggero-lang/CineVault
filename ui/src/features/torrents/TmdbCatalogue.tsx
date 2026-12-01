import { useEffect, useRef, useState } from "react";
import { Button } from "../../components/Button";
import { decodeGenres, decodePage, defaultGenres, mergeGenres, discoveryUrl, fetchMetadata } from "./tmdbCatalogueModel";
import type { BrowseGenre, BrowseItem, BrowseSort, MediaType } from "./tmdbCatalogueModel";
import type { CatalogueEntry } from "./catalogueModel";
import { CataloguePoster } from "./CataloguePoster";
export function TmdbCatalogue({onSave}:{onSave:(entries:CatalogueEntry[])=>string}) {
  const [token,setToken]=useState("");
  const [kind,setKind]=useState<MediaType>("movie");
  const [query,setQuery]=useState("");
  const [saveMessage,setSaveMessage]=useState("");
  const [year,setYear]=useState("");
  const [genre,setGenre]=useState("");
  const [sort,setSort]=useState<BrowseSort>("popular");
  const [genres,setGenres]=useState<BrowseGenre[]>(()=>defaultGenres("movie"));
  const [genresLoaded,setGenresLoaded]=useState(false);
  const [columns,setColumns]=useState("normal");
  const [items,setItems]=useState<BrowseItem[]>([]);
  const [page,setPage]=useState(1);
  const [pages,setPages]=useState(1);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const abort=useRef<AbortController|null>(null);
  useEffect(()=>()=>abort.current?.abort(),[]);
  function reset(){
    abort.current?.abort();abort.current=null;setBusy(false);setItems([]);setPage(1);setPages(1);setError("");setSaveMessage("");
  }
  async function search(target:number) {
    if(!token.trim()){setError("Inserisci la chiave API v3 o il token di lettura di TMDB.");return;}
    abort.current?.abort();const controller=new AbortController();abort.current=controller;
    setBusy(true);setError("");
    const timeout=window.setTimeout(()=>controller.abort(),20000);
    try {
      const genreUrl=new URL("https://api.themoviedb.org/3/genre/"+kind+"/list?language=it-IT");
      const [g,d]=await Promise.all([genresLoaded?Promise.resolve(null):fetchMetadata(genreUrl,token,controller.signal),fetchMetadata(discoveryUrl({kind,year,genre,sort,page:target,query}),token,controller.signal)]);
      if(abort.current!==controller)return;
      const decoded=decodePage(d,kind);if(g!==null){setGenres(mergeGenres(defaultGenres(kind),decodeGenres(g)));setGenresLoaded(true);}setItems(decoded.items);setPages(decoded.pages);setPage(target);
    } catch(e) {if(abort.current===controller)setError(controller.signal.aborted?"Richiesta interrotta o tempo scaduto.":e instanceof Error?e.message:"Errore TMDB.");}
    finally {window.clearTimeout(timeout);if(abort.current===controller){setBusy(false);abort.current=null;}}
  }
  function save(rows:BrowseItem[]) {
    setSaveMessage(onSave(rows.map(e=>({title:e.title,tmdbId:e.id,year:e.year?Number(e.year):null,kind:kind==="movie"?"movie":"show",genres:e.genres.flatMap(id=>{const g=genres.find(g=>g.id===id);return g?[g.name]:[];}),overview:e.overview,poster:e.poster,source:"TMDB"}))));
  }
  return <div className="flex min-h-0 flex-1 flex-col gap-3">
    <p className="text-text-muted">Esplora il catalogo ufficiale TMDB in italiano. La chiave o il token resta in memoria durante questa schermata; non viene salvato o inviato ad altri servizi. Inseriscilo localmente, non in chat.</p>
    <div className="flex flex-wrap items-end gap-3">
      <label>Chiave API v3 / token di lettura <input type="password" autoComplete="off" className="rounded border border-line-section bg-surface-card p-1" value={token} onChange={e=>{reset();setToken(e.target.value);setGenres(defaultGenres(kind));setGenresLoaded(false);}}/></label>
      <label>Tipo <select value={kind} onChange={e=>{reset();const k=e.target.value==="tv"?"tv":"movie";setKind(k);setGenre("");setGenres(defaultGenres(k));setGenresLoaded(false);}}><option value="movie">Film</option><option value="tv">Serie TV</option></select></label>
      <label>Titolo (facoltativo) <input className="rounded border border-line-section bg-surface-card p-1" value={query} onChange={e=>{reset();setQuery(e.target.value);}}/></label>
      <label>Anno <select value={year} onChange={e=>{reset();setYear(e.target.value);}}><option value="">Tutti</option>{Array.from({length:new Date().getFullYear()-1870+1},(_,i)=>new Date().getFullYear()-i).map(y=><option key={y}>{y}</option>)}</select></label>
      <label>Genere <select disabled={!!query.trim()} value={genre} onChange={e=>{reset();setGenre(e.target.value);}}><option value="">Tutti</option>{genres.map(g=><option value={g.id} key={g.id}>{g.name}</option>)}</select></label>
      <label>Ordina <select disabled={!!query.trim()} value={sort} onChange={e=>{reset();setSort(e.target.value as BrowseSort);}}><option value="popular">Popolarità</option><option value="recent">Più recenti</option><option value="rated">Più votati</option></select></label>
      <Button disabled={busy||!token.trim()} onClick={()=>void search(1)}>{busy?"Caricamento…":"Esplora"}</Button>
      <Button size="sm" onClick={()=>{reset();setQuery("");setYear("");setGenre("");setSort("popular");}}>Azzera filtri</Button>
    </div>
    <div role="group" aria-label="Categorie" className="flex flex-wrap gap-1.5"><Button size="sm" disabled={!!query.trim()} onClick={()=>{reset();setGenre("");}}>Tutti</Button>{genres.map(g=><button type="button" key={g.id} aria-pressed={genre===String(g.id)} disabled={!!query.trim()} onClick={()=>{reset();setGenre(String(g.id));}} className={"rounded border border-line-section px-2 py-1 text-text "+(genre===String(g.id)?"font-bold bg-surface-card":"")}>{g.name}</button>)}</div>
    {!genresLoaded&&<p className="text-text-muted">Generi disponibili da subito; Esplora aggiorna le categorie dalla fonte ufficiale.</p>}
    <label>Dimensione locandine <select value={columns} onChange={e=>setColumns(e.target.value)}><option value="compact">Compatte</option><option value="normal">Normali</option><option value="large">Grandi</option></select></label>
    {query.trim()&&<p className="text-text-muted">La ricerca per titolo usa la rilevanza TMDB; genere e ordinamento sono disponibili in modalità esplorazione senza titolo.</p>}
    {error&&<p role="alert">{error}</p>}
    {saveMessage&&<p role="status">{saveMessage}</p>}
    <Button size="sm" disabled={busy||!items.length} onClick={()=>save(items)}>Salva metadati della pagina nel catalogo locale</Button>
    <div className="flex flex-wrap items-center gap-2"><Button size="sm" disabled={busy||page<=1} onClick={()=>void search(page-1)}>Precedente</Button><span>Pagina {page} di {pages}</span><Button size="sm" disabled={busy||page>=pages} onClick={()=>void search(page+1)}>Successiva</Button></div>
    <div className="min-h-0 flex-1 overflow-auto" aria-busy={busy}>
      <div className={"grid gap-3 "+(columns==="compact"?"grid-cols-[repeat(auto-fill,minmax(125px,1fr))]":columns==="large"?"grid-cols-[repeat(auto-fill,minmax(230px,1fr))]":"grid-cols-[repeat(auto-fill,minmax(170px,1fr))]")}>
        {items.map(e=><article key={e.id} className="flex flex-col gap-2 rounded border border-line-section bg-surface-card p-2">
          <CataloguePoster key={e.poster} url={e.poster} title={e.title}/>
          <strong>{e.title}</strong><span>{e.year||"Anno sconosciuto"}{e.score===null?"":" · "+e.score.toFixed(1)+"/10"}</span><span className="text-text-muted">{e.genres.map(id=>genres.find(g=>g.id===id)?.name).filter(Boolean).join(" · ")}</span>
          {e.overview&&<details><summary>Trama</summary><p>{e.overview}</p></details>}
          <span className="text-text-muted">ID TMDB: {e.id}</span>
          <Button size="sm" onClick={()=>save([e])}>Salva nel catalogo</Button>
        </article>)}
      </div>
      {!busy&&!error&&!items.length&&<p>Nessun titolo visualizzato. Premi Esplora per caricare una pagina.</p>}
    </div>
    <p className="text-text-muted">Dati e immagini: TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
  </div>;
}
