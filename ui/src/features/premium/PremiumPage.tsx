import {useEffect,useMemo,useRef,useState} from "react";
import {invoke,isTauri} from "@tauri-apps/api/core";
import {useNavigate} from "@tanstack/react-router";
import {Button} from "../../components/Button";
import {Dialog} from "../../components/Dialog";
import {PremiumTitleActions} from "./PremiumTitleActions";
import {CataloguePoster} from "../torrents/CataloguePoster";
import {CatalogueTitleDetail} from "../torrents/CatalogueTitleDetail";
import {GenreBadges} from "../library/GenreBadges";
import {PremiumTorrentChooser} from "./PremiumTorrentChooser";
import {PremiumLocalMatch} from "./PremiumLocalMatch";
import {addWatchTitle,readWatchlist,watchKey,WATCHLIST_STORE,watchlistBackup,readWatchlistBackup,mergeWatchlists,filterWatchTitles} from "./premiumWatchlist";
import type {WatchTitle} from "./premiumWatchlist";
import {defaultGenres,discoveryUrl,fetchMetadata} from "../torrents/tmdbCatalogueModel";
import type {MediaType,BrowseSort,ReleaseWindow,BrowseFilters} from "../torrents/tmdbCatalogueModel";
import {providersUrl} from "../torrents/catalogueDetailsModel";
import {SERVICES,SUBSCRIPTIONS,readSubscriptions,decodeProviders,serviceProviders,premiumDiscover,providerListUrl,decodePremiumPage,mergePremium,premiumKey,matchingOffers,premiumBatchEnd,filterPremiumCards} from "./premiumModel";
import type {ServiceKey,Provider,PremiumItem,Monetization} from "./premiumModel";
const field="rounded border border-line-section bg-surface-card px-2 py-1 text-text";
const types:readonly MediaType[]=["movie","tv"];
function readSaved(){try{return readSubscriptions(JSON.parse(localStorage.getItem(SUBSCRIPTIONS)??"[]"));}catch{return [];}}
export function PremiumPage(){
 const native=isTauri(),navigate=useNavigate();
 const [watchInitial]=useState(readWatchlist);const [watch,setWatch]=useState(watchInitial.rows);const [watchMode,setWatchMode]=useState(false);const [watchMessage,setWatchMessage]=useState(watchInitial.error);const [watchQuery,setWatchQuery]=useState("");const [watchSort,setWatchSort]=useState<"added"|"title"|"year">("added");const [watchKind,setWatchKind]=useState<"all"|"movie"|"tv">("all");const [watchYear,setWatchYear]=useState("");const [watchLimit,setWatchLimit]=useState(60);
 function persistWatch(next:WatchTitle[]){if(watchInitial.error){setWatchMessage(watchInitial.error);return;}try{localStorage.setItem(WATCHLIST_STORE,JSON.stringify(next));setWatch(next);setWatchMessage("Lista personale salvata.");}catch{setWatchMessage("Salvataggio non riuscito; lista precedente conservata.");}}
 function addWatch(p:PremiumItem){try{persistWatch(addWatchTitle(watch,p));}catch(e){setWatchMessage(String(e));}}
 function exportWatch(){if(watchInitial.error)return;const url=URL.createObjectURL(new Blob([watchlistBackup(watch)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="cinevault-premium.json";a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);}
 async function importWatch(file:File){try{if(watchInitial.error)throw Error(watchInitial.error);if(file.size>5*1024*1024)throw Error("Backup troppo grande (massimo 5 MB).");const incoming=readWatchlistBackup(JSON.parse(await file.text()));const current=readWatchlist();if(current.error)throw Error(current.error);const next=mergeWatchlists(current.rows,incoming);localStorage.setItem(WATCHLIST_STORE,JSON.stringify(next));setWatch(next);setWatchMessage((next.length-current.rows.length)+" nuovi titoli importati. Nessun titolo precedente rimosso.");}catch(e){setWatchMessage(e instanceof Error?e.message:"Importazione non riuscita.");}}
 const visibleWatch=useMemo(()=>filterWatchTitles(watch,watchQuery,watchKind,watchYear,watchSort),[watch,watchQuery,watchKind,watchYear,watchSort]);
 const [token,setToken]=useState("");const [subscriptions,setSubscriptions]=useState(readSaved);
 const [onlyMine,setOnlyMine]=useState(false);const [selected,setSelected]=useState<ServiceKey|null>(null);
 const [kind,setKind]=useState<"movie"|"tv"|"all">("movie");
 const [genre,setGenre]=useState("");const [anime,setAnime]=useState(false);const [query,setQuery]=useState("");
 const [year,setYear]=useState("");const [score,setScore]=useState(0);const [sort,setSort]=useState<BrowseSort>("popular");
 const [windowFilter,setWindowFilter]=useState<ReleaseWindow>("");const [monetization,setMonetization]=useState<Monetization>("");
 const [providers,setProviders]=useState<Partial<Record<MediaType,Provider[]>>>({});
 const [items,setItems]=useState<PremiumItem[]>([]);const [detail,setDetail]=useState<string|null>(null);
 const [batchSize,setBatchSize]=useState(5);const [autoPage,setAutoPage]=useState(false);const providerCache=useRef<Partial<Record<MediaType,{at:number;rows:Provider[]}>>>({});
 const [displayLimit,setDisplayLimit]=useState(100);const [quickFilter,setQuickFilter]=useState("");const [posterOnly,setPosterOnly]=useState(false);const [cardSize,setCardSize]=useState("normal");
 const [pages,setPages]=useState(1);const [page,setPage]=useState(0);const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");const [status,setStatus]=useState("");const [checked,setChecked]=useState<number|null>(null);
 const active=useRef<AbortController|null>(null);const limits=useRef<Partial<Record<MediaType,number>>>({});
 useEffect(()=>()=>{active.current?.abort();active.current=null;},[]);
 const keys=useMemo(()=>SERVICES.filter(s=>(!selected||s.key===selected)&&(!onlyMine||subscriptions.includes(s.key))).map(s=>s.key),[selected,onlyMine,subscriptions]);
 const kinds:readonly MediaType[]=kind==="all"?types:[kind];
 const genres=kind==="all"?defaultGenres("movie").filter(g=>defaultGenres("tv").some(t=>t.id===g.id)):defaultGenres(kind);
 function reset(){setDisplayLimit(100);setQuickFilter("");limits.current={};active.current?.abort();active.current=null;setBusy(false);setItems([]);setPage(0);setPages(1);setDetail(null);setError("");setStatus("");setChecked(null);setProviders({});}
 function changeSubscriptions(key:ServiceKey){const next=subscriptions.includes(key)?subscriptions.filter(x=>x!==key):[...subscriptions,key];try{localStorage.setItem(SUBSCRIPTIONS,JSON.stringify(next));setSubscriptions(next);if(onlyMine)reset();}catch{setError("Impossibile salvare gli abbonamenti.");}}
 async function request(url:URL,signal:AbortSignal):Promise<unknown>{
  if(url.origin!=="https://api.themoviedb.org"||signal.aborted)throw Error("Richiesta non consentita o annullata.");
  if(!native)return fetchMetadata(url,token,signal);
  const params:string[][]=[];url.searchParams.forEach((v,k)=>params.push([k,v]));
  const raw=await invoke<string>("catalogue_tmdb_metadata",{endpoint:url.pathname.replace(/^\/3\//,""),params});
  if(signal.aborted)throw Error("Richiesta annullata.");return JSON.parse(raw);
 }
 async function load(target=1,append=false){
  if(append&&active.current)return;
  if(!keys.length){setError("Seleziona almeno una piattaforma o un abbonamento.");return;}
  if(!native&&!token.trim()){setError("Inserisci la credenziale TMDB.");return;}
  active.current?.abort();const controller=new AbortController();active.current=controller;setBusy(true);setError("");setStatus("");
  const timeout=window.setTimeout(()=>controller.abort(),60000);
  try{
   const lists=await Promise.all(kinds.map(async k=>{const cached=providerCache.current[k];if(cached&&Date.now()-cached.at<600000)return [k,cached.rows] as const;const rows=decodeProviders(await request(providerListUrl(k),controller.signal));if(!controller.signal.aborted)providerCache.current[k]={at:Date.now(),rows};return [k,rows] as const;}));
   if(active.current!==controller||controller.signal.aborted)return;
   setProviders(old=>({...old,...Object.fromEntries(lists)}));
   const out:PremiumItem[]=[];const nextLimits=append?{...limits.current}:{} as Partial<Record<MediaType,number>>;let totalPages=1,errors=0,scanned=0,lastPage=target;const batchEnd=premiumBatchEnd(target,batchSize,!!query.trim());const covered:string[]=[];
   for(const [k,list] of lists){
    const picked=serviceProviders(list,keys),ids=picked.map(p=>p.id);if(!ids.length)continue;
    covered.push(k==="movie"?"film":"serie");const previousLimit=nextLimits[k];if(append&&previousLimit!==undefined&&target>previousLimit){totalPages=Math.max(totalPages,previousLimit);continue;}
    for(let current=target;current<=batchEnd&&(nextLimits[k]===undefined||current<=nextLimits[k]!);current++){
    const f:BrowseFilters={kind:k,page:current,year:windowFilter&&!query.trim()?"":year,genre:anime?"16":genre,sort,minScore:score,releaseWindow:windowFilter,...(anime?{originalLanguage:"ja"}:{})};
    const url=query.trim()?discoveryUrl({...f,query}):premiumDiscover(f,ids,monetization);
    const decoded=decodePremiumPage(await request(url,controller.signal),k);
    nextLimits[k]=decoded.pages;totalPages=Math.max(totalPages,decoded.pages);lastPage=Math.max(lastPage,current);scanned+=decoded.items.length;
    if(!query.trim()){out.push(...decoded.items);continue;}
    const candidates=decoded.items.filter(p=>(!genre||p.item.genres.includes(Number(genre)))&&(!anime||(p.item.genres.includes(16)&&p.item.originalLanguage==="ja"))&&(!score||(p.item.score??0)>=score)&&(!year||p.item.year===year));
    for(let i=0;i<candidates.length;i+=4){
     if(controller.signal.aborted)throw Error("Ricerca annullata.");
     const batch=await Promise.all(candidates.slice(i,i+4).map(async p=>{try{const names=matchingOffers(await request(providersUrl(k,p.item.id),controller.signal),ids,monetization,p.item.id);return names.length?{...p,providers:names}:null;}catch{errors++;return null;}}));
     out.push(...batch.flatMap(p=>p?[p]:[]));
    }
    }
   }
   if(active.current!==controller||controller.signal.aborted)return;
   limits.current=nextLimits;setItems(old=>append?mergePremium(old,out):mergePremium([],out));setDisplayLimit(n=>Math.max(n,Math.min(200,target===1?out.length:n)));setPage(lastPage);setPages(totalPages);setChecked(Date.now());
   setStatus(covered.length?("Copertura: "+covered.join(", ")+". Pagine "+target+"–"+lastPage+" di "+totalPages+". "+(query.trim()?scanned+" candidati esaminati. ":"")+(errors?errors+" verifiche non riuscite: risultati parziali.":"")):"Nessuna delle piattaforme selezionate risulta nell'elenco della fonte per questo tipo.");
  }catch(e){if(active.current===controller)setError(controller.signal.aborted?"Tempo di attesa esaurito.":typeof e==="string"?e:e instanceof Error?e.message:"Errore TMDB.");}
  finally{window.clearTimeout(timeout);if(active.current===controller){if(controller.signal.aborted)setError("Tempo di attesa esaurito.");setBusy(false);active.current=null;}}
 }
 const visibleItems=useMemo(()=>filterPremiumCards(items,quickFilter,posterOnly),[items,quickFilter,posterOnly]);
 const selection=items.find(p=>premiumKey(p)===detail);
 const coverage=Object.values(providers).flat();
 return <section className="flex h-full min-h-0 flex-col gap-3 p-4" aria-label="On Demand Premium">
  <h1 className="text-[22px] font-semibold">On Demand Premium · Italia</h1>
  <div className="flex gap-2"><Button size="sm" variant={!watchMode?"primary":"default"} onClick={()=>setWatchMode(false)}>Cataloghi streaming</Button><Button size="sm" variant={watchMode?"primary":"default"} onClick={()=>setWatchMode(true)}>Lista personale ({watch.length})</Button></div>{watchMessage&&<p role="status">{watchMessage}</p>}
  {watchMode?<div className="min-h-0 flex-1 overflow-auto"><p className="text-text-muted">Titoli salvati per una futura visione. La piattaforma salvata non conferma disponibilità attuale.</p><label>Cerca nella lista <input className={field} value={watchQuery} onChange={e=>{setWatchQuery(e.target.value);setWatchLimit(60);}}/></label><div className="flex flex-wrap gap-2 my-2"><label>Ordina <select className={field} value={watchSort} onChange={e=>setWatchSort(e.target.value as typeof watchSort)}><option value="added">Ultimi aggiunti</option><option value="title">Titolo A–Z</option><option value="year">Anno decrescente</option></select></label><Button size="sm" disabled={!!watchInitial.error} onClick={exportWatch}>Esporta lista JSON</Button><label>Importa e unisci <input type="file" accept=".json,application/json" disabled={!!watchInitial.error} onChange={e=>{const f=e.currentTarget.files?.[0];e.currentTarget.value="";if(f)void importWatch(f);}}/></label><label>Tipo <select className={field} value={watchKind} onChange={e=>{setWatchKind(e.target.value as typeof watchKind);setWatchLimit(60);}}><option value="all">Tutti</option><option value="movie">Film</option><option value="tv">Serie TV</option></select></label><label>Anno <select className={field} value={watchYear} onChange={e=>{setWatchYear(e.target.value);setWatchLimit(60);}}><option value="">Tutti</option>{[...new Set(watch.map(p=>p.year).filter(Boolean))].sort().reverse().map(y=><option key={y}>{y}</option>)}</select></label><Button size="sm" onClick={()=>{setWatchQuery("");setWatchKind("all");setWatchYear("");setWatchLimit(60);}}>Azzera filtri lista</Button><span>{visibleWatch.length} / {watch.length} titoli</span></div><div className="grid gap-3 grid-cols-[repeat(auto-fill,minmax(180px,1fr))]">{visibleWatch.slice(0,watchLimit).map(p=><article key={watchKey(p)} className="rounded-lg border border-line-section p-2 flex flex-col gap-2"><CataloguePoster url={p.poster} title={p.title}/><strong className="select-text break-words">{p.title}</strong><span>{p.year} · {p.kind==="movie"?"Film":"Serie TV"}</span><a className="underline" href={"https://www.themoviedb.org/"+p.kind+"/"+p.id+"?language=it-IT"} target="_blank" rel="noopener noreferrer">Scheda TMDB</a><PremiumLocalMatch item={p}/><PremiumTitleActions item={p} request={request}/><PremiumTorrentChooser item={p}/><Button size="sm" onClick={()=>persistWatch(watch.filter(x=>watchKey(x)!==watchKey(p)))}>Rimuovi dalla lista</Button></article>)}</div>{visibleWatch.length>watchLimit&&<Button onClick={()=>setWatchLimit(n=>n+60)}>Carica altri titoli</Button>}{!watch.length&&<p>Nessun titolo salvato.</p>}{watch.length>0&&!visibleWatch.length&&<p>Nessun titolo corrisponde ai filtri.</p>}</div>:<>
  <div className="shrink-0 flex flex-col gap-2 max-h-[58%] overflow-y-auto"><p className="text-text-muted">Cataloghi indicizzati da TMDB / JustWatch. Le classifiche mostrano popolarità TMDB, non visualizzazioni ufficiali. Le novità indicano date di uscita, non ingresso sulla piattaforma.</p>
  {!native&&<label>Chiave TMDB <input type="password" autoComplete="off" className={field} value={token} onChange={e=>{reset();providerCache.current={};setToken(e.target.value);}}/></label>}
  {native&&<div><Button size="sm" onClick={()=>void navigate({to:"/settings",search:{section:"providers"}})}>Impostazioni TMDB</Button></div>}
  <div className="flex flex-wrap gap-2"><Button size="sm" variant={selected===null?"primary":"default"} onClick={()=>{reset();setSelected(null);}}>Tutte le piattaforme</Button><label className="self-center"><input type="checkbox" checked={onlyMine} onChange={e=>{reset();setOnlyMine(e.target.checked);}}/> Solo i miei abbonamenti</label></div>
  <div className="grid gap-2 grid-cols-[repeat(auto-fill,minmax(125px,1fr))]">{SERVICES.map(s=>{const matched=serviceProviders(coverage,[s.key]);return <div key={s.key} className="rounded-lg border border-line-section overflow-hidden"><button type="button" aria-pressed={selected===s.key} onClick={()=>{reset();setSelected(s.key);}} className="w-full flex items-center justify-center gap-1 min-h-10 p-1 text-white font-semibold" style={{background:s.color,outline:selected===s.key?"2px solid white":undefined,outlineOffset:-2}}>{matched[0]?.logo&&<img src={matched[0].logo} alt="" className="w-6 rounded" loading="lazy"/>}{s.name}</button><label className="flex gap-1 items-center px-1 text-[11px]"><input type="checkbox" checked={subscriptions.includes(s.key)} onChange={()=>changeSubscriptions(s.key)}/> Abbonato</label>{coverage.length>0&&<span className="block px-1 text-[10px] text-text-muted">{matched.length?"In fonte":"Copertura non rilevata"}</span>}</div>})}</div>
  <div className="flex flex-wrap gap-2 items-end">
  <label>Tipo <select className={field} value={kind} onChange={e=>{reset();setKind(e.target.value as typeof kind);setGenre("");}}><option value="movie">Film</option><option value="tv">Serie TV</option><option value="all">Film e serie</option></select></label>
  <label>Titolo <input className={field} value={query} onChange={e=>{reset();setQuery(e.target.value);}} placeholder="Cerca su tutte le fonti"/></label>
  <label>Genere <select className={field} disabled={anime} value={genre} onChange={e=>{reset();setGenre(e.target.value);}}><option value="">Tutti</option>{genres.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
  <label><input type="checkbox" checked={anime} onChange={e=>{reset();setAnime(e.target.checked);setGenre("");}}/> Anime (animazione giapponese)</label>
  <label>Anno <select className={field} disabled={!!windowFilter&&!query.trim()} value={year} onChange={e=>{reset();setYear(e.target.value);}}><option value="">Tutti</option>{Array.from({length:Math.max(1,new Date().getFullYear()-1870+1)},(_,i)=>new Date().getFullYear()-i).map(y=><option key={y}>{y}</option>)}</select></label>
  <label>Valutazione <select className={field} value={score} onChange={e=>{reset();setScore(Number(e.target.value));}}>{[0,5,6,7,8,9].map(n=><option key={n} value={n}>{n===0?"Qualsiasi":n+"+"}</option>)}</select></label>
  <label>Offerta <select className={field} value={monetization} onChange={e=>{reset();setMonetization(e.target.value as Monetization);}}><option value="">Tutte</option><option value="flatrate">Abbonamento</option><option value="rent">Noleggio</option><option value="buy">Acquisto</option><option value="free">Gratis</option><option value="ads">Con pubblicità</option></select></label>
  <label>Ordina <select className={field} disabled={!!query.trim()} value={sort} onChange={e=>{reset();setSort(e.target.value as BrowseSort);}}><option value="popular">Popolarità TMDB</option><option value="recent">Uscita più recente</option><option value="rated">Miglior voto TMDB</option></select></label>
  <label>Uscite <select className={field} disabled={!!query.trim()} value={windowFilter} onChange={e=>{reset();setWindowFilter(e.target.value as ReleaseWindow);}}><option value="">Tutte</option><option value="7">Ultimi 7 giorni</option><option value="30">Ultimi 30 giorni</option><option value="upcoming">Prossimi 90 giorni</option></select></label>
  <label><input type="checkbox" checked={autoPage} onChange={e=>setAutoPage(e.target.checked)}/> Caricamento automatico durante lo scorrimento</label><label>Titoli per blocco <select className={field} disabled={busy||!!query.trim()} value={batchSize} onChange={e=>setBatchSize(Number(e.target.value))}><option value={1}>20</option><option value={3}>60</option><option value={5}>100</option><option value={10}>200</option></select></label>
  <Button variant="primary" disabled={busy} onClick={()=>void load()}>{busy?"Caricamento…":query.trim()?"Cerca":"Esplora catalogo"}</Button>{busy&&<Button onClick={reset}>Annulla</Button>}
  </div></div>
  {page>0&&page<pages&&<div className="flex items-center gap-2"><Button size="sm" disabled={busy} onClick={()=>void load(page+1,true)}>Carica altri titoli</Button><span>Pagina {page} di {pages} · {items.length} titoli unici</span></div>}{error&&<p role="alert">{error}</p>}{status&&<p role="status">{status}</p>}{checked!==null&&<p className="text-text-muted">{items.length} titoli caricati · ultimo controllo {new Date(checked).toLocaleString("it-IT")}</p>}
  <div className="flex-1 min-h-0 overflow-auto" onScroll={e=>{const el=e.currentTarget;if(!autoPage||busy||error||active.current||el.scrollTop+el.clientHeight<el.scrollHeight-280)return;if(visibleItems.length>displayLimit){setDisplayLimit(n=>n+100);return;}if(page>0&&page<pages&&!query.trim()&&!quickFilter&&!posterOnly)void load(page+1,true);}}><div className="flex flex-wrap items-center gap-2 pb-3"><label>Filtra titoli caricati <input className={field} value={quickFilter} onChange={e=>{setQuickFilter(e.target.value);setDisplayLimit(100);}}/></label><label><input type="checkbox" checked={posterOnly} onChange={e=>{setPosterOnly(e.target.checked);setDisplayLimit(100);}}/> Solo con locandina</label><label>Dimensione schede <select className={field} value={cardSize} onChange={e=>setCardSize(e.target.value)}><option value="compact">Compatte</option><option value="normal">Normali</option><option value="large">Grandi</option></select></label><span>{visibleItems.length} risultati filtrati</span></div><div className="grid gap-3" style={{gridTemplateColumns:"repeat(auto-fill,minmax("+(cardSize==="compact"?135:cardSize==="large"?220:170)+"px,1fr))"}}>{visibleItems.slice(0,displayLimit).map((p,i)=><article key={premiumKey(p)} className="flex flex-col gap-2 rounded-lg border border-line-section p-2"><CataloguePoster url={p.item.poster} title={p.item.title}/>{!query.trim()&&sort==="popular"&&kind!=="all"&&i<10&&!quickFilter&&!posterOnly&&<span className="text-text-muted">#{i+1} · popolarità TMDB</span>}<strong className="select-text break-words">{p.item.title}</strong><span>{p.item.year||"Anno non disponibile"} · {p.kind==="movie"?"Film":"Serie TV"}{p.item.score===null?"":" · "+p.item.score.toFixed(1)+"/10"}</span><GenreBadges genres={p.item.genres.flatMap(id=>defaultGenres(p.kind).find(g=>g.id===id)?.name??[])}/>{p.providers&&<span>{p.providers.join(", ")}</span>}<PremiumTitleActions item={{...p.item,kind:p.kind}} request={request}/><Button size="sm" onClick={()=>setDetail(premiumKey(p))}>Scheda e disponibilità</Button><Button size="sm" disabled={watch.some(x=>watchKey(x)===premiumKey(p))} onClick={()=>addWatch(p)}>{watch.some(x=>watchKey(x)===premiumKey(p))?"Salvato":"Aggiungi alla lista"}</Button><PremiumLocalMatch item={{kind:p.kind,id:p.item.id,title:p.item.title,originalTitle:p.item.originalTitle,year:p.item.year}}/><PremiumTorrentChooser item={{...p.item,kind:p.kind}}/></article>)}</div>{selection&&<Dialog open onOpenChange={open=>{if(!open)setDetail(null);}} title={selection.item.title} description="Scheda e disponibilità" className="w-[780px]"><div className="max-h-[70vh] overflow-y-auto"><CatalogueTitleDetail key={premiumKey(selection)} item={selection.item} kind={selection.kind} request={request} onClose={()=>setDetail(null)}/></div></Dialog>}
  {visibleItems.length>displayLimit&&<Button onClick={()=>setDisplayLimit(n=>n+100)}>Mostra altri titoli già caricati</Button>}{visibleItems.length===0&&items.length>0&&<p>Nessun titolo corrisponde ai filtri locali.</p>}{page>0&&page<pages&&<Button disabled={busy} onClick={()=>{setDisplayLimit(n=>Math.max(n,visibleItems.length+batchSize*20));void load(page+1,true);}}>Carica altro blocco dal catalogo</Button>}{page>0&&!items.length&&!busy&&<p>Nessun titolo confermato in questa pagina. Prova la successiva o modifica i filtri.</p>}
  {!page&&!busy&&!error&&<p>Seleziona una piattaforma e avvia l'esplorazione.</p>}</div>
  </>}
  <p className="text-[11px] text-text-muted">Dati TMDB / JustWatch. Disponibilità e prezzi da verificare sul servizio. Nessun accesso agli account o riproduzione integrata. Non tutti i cataloghi sono coperti integralmente.</p>
 </section>;
}
