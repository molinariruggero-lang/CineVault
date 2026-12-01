import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useNavigate } from "@tanstack/react-router";
import { transport } from "../../lib/transport";
import { Button } from "../../components/Button";
import { decodeGenres, decodePage, defaultGenres, mergeGenres, discoveryUrl, fetchMetadata, appendBrowseItems, readBrowsePreferences, genreSummary } from "./tmdbCatalogueModel";
import type { BrowseGenre, BrowseItem, BrowseSort, MediaType, ReleaseWindow } from "./tmdbCatalogueModel";
import type { CatalogueEntry } from "./catalogueModel";
import { CataloguePoster } from "./CataloguePoster";
import { GenreBadges } from "../library/GenreBadges";
import { CatalogueTitleDetail } from "./CatalogueTitleDetail";
export function TmdbCatalogue({onSave}:{onSave:(entries:CatalogueEntry[])=>string}) {
  const desktop=transport()==="desktop";
  const navigate=useNavigate();
  const [token,setToken]=useState("");
  const [authStatus,setAuthStatus]=useState("Non verificata");
  const [checkingAuth,setCheckingAuth]=useState(false);
  const [initial]=useState(()=>{try{return readBrowsePreferences(JSON.parse(localStorage.getItem("cinevault.it.browse.v1")??"null"));}catch{return readBrowsePreferences(null);}});
  const [kind,setKind]=useState<MediaType>(initial.kind);
  const [query,setQuery]=useState("");
  const [saveMessage,setSaveMessage]=useState("");
  const [year,setYear]=useState(initial.year);
  const [genre,setGenre]=useState(initial.genre);
  const [extraGenres,setExtraGenres]=useState<number[]>(initial.extraGenres);
  const [excludedGenres,setExcludedGenres]=useState<number[]>(initial.excludedGenres);
  const [genreMode,setGenreMode]=useState<"all"|"any">(initial.genreMode);
  const [sort,setSort]=useState<BrowseSort>(initial.sort);
  const [originalLanguage,setOriginalLanguage]=useState(initial.originalLanguage);const [minScore,setMinScore]=useState(initial.minScore);const [minVotes,setMinVotes]=useState(initial.minVotes);
  const [onlyPosters,setOnlyPosters]=useState(initial.onlyPosters);const [pageInput,setPageInput]=useState("1");
  const [genres,setGenres]=useState<BrowseGenre[]>(()=>defaultGenres(initial.kind));
  const [genresLoaded,setGenresLoaded]=useState(false);
  const [columns,setColumns]=useState(initial.columns);
  const [items,setItems]=useState<BrowseItem[]>([]);
  const [detailId,setDetailId]=useState<number|null>(null);
  const [releaseWindow,setReleaseWindow]=useState<ReleaseWindow>("");
  const [page,setPage]=useState(1);
  const [pages,setPages]=useState(1);
  const [total,setTotal]=useState<number|null>(null);
  const [updatedAt,setUpdatedAt]=useState<number|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const abort=useRef<AbortController|null>(null);
  useEffect(()=>()=>abort.current?.abort(),[]);
  useEffect(()=>{try{localStorage.setItem("cinevault.it.browse.v1",JSON.stringify({kind,year,genre,extraGenres,excludedGenres,genreMode,sort,originalLanguage,minScore,minVotes,onlyPosters,columns}));}catch{/* Preferences are optional; no credentials are saved here. */}},[kind,year,genre,extraGenres,excludedGenres,genreMode,sort,originalLanguage,minScore,minVotes,onlyPosters,columns]);
  function reset(){
    abort.current?.abort();abort.current=null;setBusy(false);setItems([]);setDetailId(null);setPage(1);setPageInput("1");setPages(1);setTotal(null);setUpdatedAt(null);setError("");setSaveMessage("");
  }
  async function requestMetadata(url:URL,signal:AbortSignal):Promise<unknown> {
    if(!desktop)return fetchMetadata(url,token,signal);
    if(signal.aborted)throw Error("Richiesta annullata.");
    const params:string[][]=[];url.searchParams.forEach((value,key)=>params.push([key,value]));
    const raw=await invoke<string>("catalogue_tmdb_metadata",{endpoint:url.pathname.replace(/^\/3\//,""),params});
    if(signal.aborted)throw Error("Richiesta annullata.");return JSON.parse(raw);
  }
  async function checkCredential(){setCheckingAuth(true);setAuthStatus("Verifica in corso");try{await requestMetadata(new URL("https://api.themoviedb.org/3/configuration"),new AbortController().signal);setAuthStatus("Valida");}catch(e){setAuthStatus(typeof e==="string"?e:e instanceof Error?e.message:"Verifica non riuscita");}finally{setCheckingAuth(false);}}
  const ready=desktop||!!token.trim();
  async function search(target:number,append=false) {
    if(!ready){setError("Inserisci la chiave API v3 o il token di lettura di TMDB.");return;}
    abort.current?.abort();const controller=new AbortController();abort.current=controller;
    setBusy(true);setError("");
    const timeout=window.setTimeout(()=>controller.abort(),20000);
    try {
      const genreUrl=new URL("https://api.themoviedb.org/3/genre/"+kind+"/list?language=it-IT");
      const [g,d]=await Promise.all([genresLoaded?Promise.resolve(null):requestMetadata(genreUrl,controller.signal),requestMetadata(discoveryUrl({kind,year,genre,sort,page:target,query,originalLanguage,minScore,minVotes,genres:[...(genre?[Number(genre)]:[]),...extraGenres],excludedGenres,genreMode,releaseWindow}),controller.signal)]);
      if(abort.current!==controller)return;
      const decoded=decodePage(d,kind);if(g!==null){setGenres(mergeGenres(defaultGenres(kind),decodeGenres(g)));setGenresLoaded(true);}setItems(old=>append?appendBrowseItems(old,decoded.items):decoded.items);setAuthStatus("Valida");setPages(decoded.pages);setTotal(decoded.total);setUpdatedAt(Date.now());setPage(target);setPageInput(String(target));
    } catch(e) {if(abort.current===controller){const message=controller.signal.aborted?"Richiesta interrotta o tempo scaduto.":typeof e==="string"?e:e instanceof Error?e.message:"Errore TMDB.";setError(message);if(!controller.signal.aborted)setAuthStatus("Ultima richiesta non riuscita");}}
    finally {window.clearTimeout(timeout);if(abort.current===controller){setBusy(false);abort.current=null;}}
  }
  function save(rows:BrowseItem[]) {
    setSaveMessage(onSave(rows.map(e=>({title:e.title,tmdbId:e.id,year:e.year?Number(e.year):null,kind:kind==="movie"?"movie":"show",genres:e.genres.flatMap(id=>{const g=genres.find(g=>g.id===id);return g?[g.name]:[];}),overview:e.overview,poster:e.poster,source:"TMDB",originalTitle:e.originalTitle,...(e.score===null?{}:{score:e.score})}))));
  }
  return <div className="flex min-h-0 flex-1 flex-col gap-3">
    <p className="text-text-muted">{desktop?"Esplora il catalogo TMDB con la chiave già salvata nelle impostazioni. La chiave non viene letta dalla schermata.":"Esplora il catalogo ufficiale TMDB in italiano. Inserisci localmente la chiave o il token temporaneo, non in chat."}</p>
    <div className="flex flex-wrap items-center gap-2"><span role="status">Credenziale TMDB: {authStatus}</span><Button size="sm" disabled={checkingAuth||!ready||busy} onClick={()=>void checkCredential()}>Verifica chiave</Button>{desktop&&<Button size="sm" onClick={()=>void navigate({to:"/settings",search:{section:"providers"}})}>Impostazioni Provider</Button>}</div>
    <div className="flex flex-wrap items-end gap-3">
      {!desktop&&<label>Chiave API v3 / token di lettura <input type="password" autoComplete="off" className="rounded border border-line-section bg-surface-card p-1" value={token} onChange={e=>{reset();setToken(e.target.value);setAuthStatus("Non verificata");setGenres(defaultGenres(kind));setGenresLoaded(false);}}/></label>}
      <label>Tipo <select value={kind} onChange={e=>{reset();const k=e.target.value==="tv"?"tv":"movie";setKind(k);setGenre("");setExtraGenres([]);setExcludedGenres([]);setGenres(defaultGenres(k));setGenresLoaded(false);}}><option value="movie">Film</option><option value="tv">Serie TV</option></select></label>
      <label>Titolo (facoltativo) <input className="rounded border border-line-section bg-surface-card p-1" value={query} onChange={e=>{reset();setQuery(e.target.value);}}/></label>
      <label>Anno <select disabled={!!releaseWindow&&!query.trim()} value={year} onChange={e=>{reset();setYear(e.target.value);}}><option value="">Tutti</option>{Array.from({length:new Date().getFullYear()-1870+1},(_,i)=>new Date().getFullYear()-i).map(y=><option key={y}>{y}</option>)}</select></label>
      <label>Genere <select disabled={!!query.trim()} value={genre} onChange={e=>{reset();setGenre(e.target.value);}}><option value="">Tutti</option>{genres.map(g=><option value={g.id} key={g.id}>{g.name}</option>)}</select></label>
      <label>Uscite <select disabled={!!query.trim()} value={releaseWindow} onChange={e=>{reset();setYear("");setReleaseWindow(e.target.value as ReleaseWindow);}}><option value="">Tutte</option><option value="7">Ultimi 7 giorni</option><option value="30">Ultimi 30 giorni</option><option value="upcoming">Prossimi 90 giorni</option></select></label>
      <label>Ordina <select disabled={!!query.trim()||releaseWindow==="upcoming"} value={sort} onChange={e=>{reset();setSort(e.target.value as BrowseSort);}}><option value="popular">Popolarità</option><option value="recent">Più recenti</option><option value="rated">Più votati</option></select></label>
      <label>Lingua originale <select disabled={!!query.trim()} value={originalLanguage} onChange={e=>{reset();setOriginalLanguage(e.target.value);}}><option value="">Tutte</option><option value="it">Italiano</option><option value="en">Inglese</option><option value="fr">Francese</option><option value="es">Spagnolo</option><option value="de">Tedesco</option><option value="ja">Giapponese</option><option value="ko">Coreano</option></select></label>
      <label>Voto minimo <select disabled={!!query.trim()} value={minScore} onChange={e=>{reset();setMinScore(Number(e.target.value));}}>{[0,5,6,7,8,9].map(n=><option key={n} value={n}>{n||"Tutti"}</option>)}</select></label>
      <label>Numero voti minimo <select disabled={!!query.trim()} value={minVotes} onChange={e=>{reset();setMinVotes(Number(e.target.value));}}>{[0,10,50,100,500,1000].map(n=><option key={n} value={n}>{n||"Tutti"}</option>)}</select></label>
      <Button disabled={busy||!ready} onClick={()=>void search(1)}>{busy?"Caricamento…":"Esplora"}</Button>
      <Button size="sm" onClick={()=>{reset();setQuery("");setYear("");setReleaseWindow("");setGenre("");setExtraGenres([]);setExcludedGenres([]);setGenreMode("all");setSort("popular");setOriginalLanguage("");setMinScore(0);setMinVotes(0);setOnlyPosters(false);setColumns("normal");}}>Azzera filtri</Button>
    </div>
    <div role="group" aria-label="Categorie" className="flex flex-wrap gap-1.5"><Button size="sm" disabled={!!query.trim()} onClick={()=>{reset();setGenre("");}}>Tutti</Button>{genres.map(g=><button type="button" key={g.id} aria-pressed={genre===String(g.id)} disabled={!!query.trim()} onClick={()=>{reset();setGenre(String(g.id));}} className={"rounded border border-line-section px-2 py-1 text-text "+(genre===String(g.id)?"font-bold bg-surface-card":"")}>{g.name}</button>)}</div>
    <details className="rounded border border-line-section p-2">
      <summary>Combinazione avanzata dei generi</summary>
      <p role="status">{query.trim()?"Combinazione sospesa durante ricerca per titolo":genreSummary(genres,[...(genre?[Number(genre)]:[]),...extraGenres],excludedGenres,genreMode)}</p>
      <label>Modalità <select disabled={!!query.trim()} value={genreMode} onChange={e=>{reset();setGenreMode(e.target.value==="any"?"any":"all");}}><option value="all">Tutti i generi scelti (AND)</option><option value="any">Almeno uno (OR)</option></select></label>
      <div className="grid gap-1">{genres.map(g=><div key={g.id} className="flex flex-wrap items-center gap-3"><span className="min-w-32">{g.name}</span><label><input type="checkbox" disabled={!!query.trim()||genre===String(g.id)} checked={extraGenres.includes(g.id)||genre===String(g.id)} onChange={e=>{reset();setExtraGenres(old=>e.target.checked?[...old,g.id]:old.filter(id=>id!==g.id));setExcludedGenres(old=>old.filter(id=>id!==g.id));}}/> Includi</label><label><input type="checkbox" disabled={!!query.trim()||genre===String(g.id)||extraGenres.includes(g.id)} checked={excludedGenres.includes(g.id)&&genre!==String(g.id)&&!extraGenres.includes(g.id)} onChange={e=>{reset();setExcludedGenres(old=>e.target.checked?[...old,g.id]:old.filter(id=>id!==g.id));}}/> Escludi</label></div>)}</div>
      <Button size="sm" onClick={()=>{reset();setGenre("");setExtraGenres([]);setExcludedGenres([]);setGenreMode("all");}}>Azzera generi</Button>
      <p className="text-text-muted">I filtri riguardano il catalogo cinematografico TMDB, non la lingua audio o la disponibilità dei file.</p>
    </details>
    {releaseWindow&&!query.trim()&&<p className="text-text-muted">Intervallo attivo: {releaseWindow==="upcoming"?"prossimi 90 giorni":"ultimi "+releaseWindow+" giorni"}. Date primarie TMDB; la data italiana può differire.</p>}
    {!genresLoaded&&<p className="text-text-muted">Generi disponibili da subito; Esplora aggiorna le categorie dalla fonte ufficiale.</p>}
    <label>Dimensione locandine <select value={columns} onChange={e=>setColumns(e.target.value)}><option value="compact">Compatte</option><option value="normal">Normali</option><option value="large">Grandi</option></select></label>
    <label><input type="checkbox" checked={onlyPosters} onChange={e=>setOnlyPosters(e.target.checked)}/> Mostra solo titoli con locandina</label>
    {busy&&<Button size="sm" onClick={()=>{abort.current?.abort();}}>Annulla richiesta</Button>}
    {query.trim()&&<p className="text-text-muted">La ricerca per titolo usa la rilevanza TMDB; genere e ordinamento sono disponibili in modalità esplorazione senza titolo.</p>}
    {error&&<p role="alert">{error}</p>}
    {saveMessage&&<p role="status">{saveMessage}</p>}
    <Button size="sm" disabled={busy||!items.length} onClick={()=>save(items)}>Salva metadati della pagina nel catalogo locale</Button>
    <div className="flex flex-wrap items-center gap-2"><Button size="sm" disabled={busy||page<=1} onClick={()=>void search(page-1)}>Precedente</Button><Button size="sm" disabled={busy||page<=1} onClick={()=>void search(1)}>Prima</Button><span>Pagina {page} di {pages} (massimo 500) · {items.length} titoli caricati{total===null?"":" · "+total.toLocaleString("it-IT")+" risultati dichiarati da TMDB"}</span><Button size="sm" disabled={busy||page>=pages} onClick={()=>void search(pages)}>Ultima</Button><label>Vai a <input type="number" min={1} max={pages} value={pageInput} onChange={e=>setPageInput(e.target.value)} className="w-20 rounded border border-line-section bg-surface-card p-1"/></label><Button size="sm" disabled={busy||!ready||!Number.isInteger(Number(pageInput))||Number(pageInput)<1||Number(pageInput)>pages} onClick={()=>void search(Number(pageInput))}>Vai</Button><Button size="sm" disabled={busy||page>=pages} onClick={()=>void search(page+1)}>Successiva</Button><Button size="sm" disabled={busy||!items.length||page>=pages} onClick={()=>void search(page+1,true)}>Carica altri</Button></div>
    {updatedAt!==null&&<span className="text-text-muted">Ultimo caricamento: {new Date(updatedAt).toLocaleString("it-IT")}</span>}
    <div className="min-h-0 flex-1 overflow-auto" aria-busy={busy}>
      <div className={"grid gap-3 "+(columns==="compact"?"grid-cols-[repeat(auto-fill,minmax(125px,1fr))]":columns==="large"?"grid-cols-[repeat(auto-fill,minmax(230px,1fr))]":"grid-cols-[repeat(auto-fill,minmax(170px,1fr))]")}>
        {items.filter(e=>!onlyPosters||!!e.poster).map(e=><article key={e.id} className="flex flex-col gap-2 rounded border border-line-section bg-surface-card p-2">
          <CataloguePoster key={e.poster} url={e.poster} title={e.title}/>
          <strong>{e.title}</strong><span>{e.year||"Anno sconosciuto"}{e.score===null?"":" · "+e.score.toFixed(1)+"/10"}</span><GenreBadges genres={e.genres.flatMap(id=>{const g=genres.find(g=>g.id===id);return g?[g.name]:[];})}/>
          {e.overview&&<details><summary>Trama</summary><p>{e.overview}</p></details>}
          {e.originalTitle&&e.originalTitle!==e.title&&<span className="text-text-muted">Originale: {e.originalTitle}</span>}
          {e.originalLanguage&&<span className="text-text-muted">Lingua originale: {e.originalLanguage.toUpperCase()}</span>}
          <span className="text-text-muted">ID TMDB: {e.id}</span>
          <Button size="sm" onClick={()=>setDetailId(detailId===e.id?null:e.id)}>{detailId===e.id?"Chiudi dettagli":"Dettagli film / serie"}</Button>
          {detailId===e.id&&<CatalogueTitleDetail key={kind+"|"+e.id} item={e} kind={kind} request={requestMetadata} onClose={()=>setDetailId(null)}/>}
          <Button size="sm" onClick={()=>save([e])}>Salva nel catalogo</Button>
        </article>)}
      </div>
      {onlyPosters&&items.length>0&&items.every(e=>!e.poster)&&<p>Nessun titolo con locandina in questa pagina.</p>}
      {!busy&&!error&&!items.length&&<p>Nessun titolo visualizzato. Premi Esplora per caricare una pagina.</p>}
    </div>
    <p className="text-text-muted">Dati e immagini: TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
  </div>;
}
