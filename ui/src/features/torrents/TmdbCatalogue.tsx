import { useEffect, useRef, useState } from "react";
import { Button } from "../../components/Button";
import { decodeGenres, decodePage, discoveryUrl, fetchMetadata } from "./tmdbCatalogueModel";
import type { BrowseGenre, BrowseItem, BrowseSort, MediaType } from "./tmdbCatalogueModel";
import type { CatalogueEntry } from "./catalogueModel";
export function TmdbCatalogue({onSave}:{onSave:(entries:CatalogueEntry[])=>string}) {
  const [token,setToken]=useState("");
  const [kind,setKind]=useState<MediaType>("movie");
  const [query,setQuery]=useState("");
  const [saveMessage,setSaveMessage]=useState("");
  const [year,setYear]=useState("");
  const [genre,setGenre]=useState("");
  const [sort,setSort]=useState<BrowseSort>("popular");
  const [genres,setGenres]=useState<BrowseGenre[]>([]);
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
    if(!token.trim()){setError("Inserisci il token di lettura API di TMDB.");return;}
    abort.current?.abort();const controller=new AbortController();abort.current=controller;
    setBusy(true);setError("");
    const timeout=window.setTimeout(()=>controller.abort(),20000);
    try {
      const genreUrl=new URL("https://api.themoviedb.org/3/genre/"+kind+"/list?language=it-IT");
      const [g,d]=await Promise.all([genres.length?Promise.resolve(null):fetchMetadata(genreUrl,token,controller.signal),fetchMetadata(discoveryUrl({kind,year,genre,sort,page:target,query}),token,controller.signal)]);
      if(abort.current!==controller)return;
      const decoded=decodePage(d,kind);if(g!==null)setGenres(decodeGenres(g));setItems(decoded.items);setPages(decoded.pages);setPage(target);
    } catch(e) {if(abort.current===controller)setError(controller.signal.aborted?"Richiesta interrotta o tempo scaduto.":e instanceof Error?e.message:"Errore TMDB.");}
    finally {window.clearTimeout(timeout);if(abort.current===controller){setBusy(false);abort.current=null;}}
  }
  function save(rows:BrowseItem[]) {
    setSaveMessage(onSave(rows.map(e=>({title:e.title,tmdbId:e.id,year:e.year?Number(e.year):null,kind:kind==="movie"?"movie":"show",genres:e.genres.flatMap(id=>{const g=genres.find(g=>g.id===id);return g?[g.name]:[];}),overview:e.overview,poster:e.poster,source:"TMDB"}))));
  }
  return <div className="flex min-h-0 flex-1 flex-col gap-3">
    <p className="text-text-muted">Esplora il catalogo ufficiale TMDB in italiano. Il token di lettura resta in memoria durante questa schermata; non viene salvato o inviato ad altri servizi. Inseriscilo localmente, non in chat.</p>
    <div className="flex flex-wrap items-end gap-3">
      <label>Token API di lettura <input type="password" autoComplete="off" className="rounded border border-line-section bg-surface-card p-1" value={token} onChange={e=>{reset();setToken(e.target.value);setGenres([]);}}/></label>
      <label>Tipo <select value={kind} onChange={e=>{reset();setKind(e.target.value==="tv"?"tv":"movie");setGenre("");setGenres([]);}}><option value="movie">Film</option><option value="tv">Serie TV</option></select></label>
      <label>Titolo (facoltativo) <input className="rounded border border-line-section bg-surface-card p-1" value={query} onChange={e=>{reset();setQuery(e.target.value);}}/></label>
      <label>Anno <select value={year} onChange={e=>{reset();setYear(e.target.value);}}><option value="">Tutti</option>{Array.from({length:new Date().getFullYear()-1870+1},(_,i)=>new Date().getFullYear()-i).map(y=><option key={y}>{y}</option>)}</select></label>
      <label>Genere <select disabled={!!query.trim()} value={genre} onChange={e=>{reset();setGenre(e.target.value);}}><option value="">Tutti</option>{genres.map(g=><option value={g.id} key={g.id}>{g.name}</option>)}</select></label>
      <label>Ordina <select disabled={!!query.trim()} value={sort} onChange={e=>{reset();setSort(e.target.value as BrowseSort);}}><option value="popular">Popolarità</option><option value="recent">Più recenti</option><option value="rated">Più votati</option></select></label>
      <Button disabled={busy||!token.trim()} onClick={()=>void search(1)}>{busy?"Caricamento…":"Esplora"}</Button>
      <Button size="sm" onClick={()=>{reset();setQuery("");setYear("");setGenre("");setSort("popular");}}>Azzera filtri</Button>
    </div>
    {!genres.length&&<p className="text-text-muted">Avvia Esplora per caricare anche l'elenco completo dei generi del tipo selezionato.</p>}
    {query.trim()&&<p className="text-text-muted">La ricerca per titolo usa la rilevanza TMDB; genere e ordinamento sono disponibili in modalità esplorazione senza titolo.</p>}
    {error&&<p role="alert">{error}</p>}
    {saveMessage&&<p role="status">{saveMessage}</p>}
    <Button size="sm" disabled={busy||!items.length} onClick={()=>save(items)}>Salva metadati della pagina nel catalogo locale</Button>
    <div className="flex flex-wrap items-center gap-2"><Button size="sm" disabled={busy||page<=1} onClick={()=>void search(page-1)}>Precedente</Button><span>Pagina {page} di {pages}</span><Button size="sm" disabled={busy||page>=pages} onClick={()=>void search(page+1)}>Successiva</Button></div>
    <div className="min-h-0 flex-1 overflow-auto" aria-busy={busy}>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-3">
        {items.map(e=><article key={e.id} className="flex flex-col gap-2 rounded border border-line-section bg-surface-card p-2">
          {e.poster?<img src={e.poster} alt="" loading="lazy" referrerPolicy="no-referrer" className="aspect-[2/3] w-full rounded object-cover" onError={ev=>{ev.currentTarget.style.visibility="hidden";}}/>:<div className="flex aspect-[2/3] items-center justify-center bg-surface-card text-text-muted">Locandina non disponibile</div>}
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
