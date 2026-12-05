import {useEffect,useMemo,useRef,useState} from "react";
import {Button} from "../../components/Button";
import {invoke} from "@tauri-apps/api/core";
import {jellyfinAuth,readJellyfinUser,readJellyfinLibraries,jellyfinHttpError,jellyfinItemsPath,readJellyfinPage,jellyfinPageResult,DEFAULT_JELLYFIN_FILTER,jellyfinBrowseCurrent,filterLoadedJellyfinTitles,jellyfinExplorerScope,expireJellyfinRequest} from "./jellyfinModel";
import type {JellyfinLibrary,JellyfinTitle,JellyfinBrowseFilter} from "./jellyfinModel";
import {jellyfinDetailLink} from "./jellyfinLocalModel";

type ExplorerProps={base:string;nativeSession?:{device:string;libraries:readonly JellyfinLibrary[]}};
export function JellyfinLibraries(props:ExplorerProps){
 return <ScopedJellyfinLibraries key={jellyfinExplorerScope(props.base,props.nativeSession?.device)} {...props}/>;
}
function ScopedJellyfinLibraries({base,nativeSession}:ExplorerProps){
 const [token,setToken]=useState(""),[selected,setSelected]=useState(""),[titles,setTitles]=useState<JellyfinTitle[]>([]);
 const [localQuery,setLocalQuery]=useState(""),[visibleLimit,setVisibleLimit]=useState(100);
 const visible=useMemo(()=>filterLoadedJellyfinTitles(titles,localQuery),[titles,localQuery]);
 const [offset,setOffset]=useState(0),[total,setTotal]=useState<number|null>(null),[more,setMore]=useState(false);
 const [draft,setDraft]=useState<JellyfinBrowseFilter>(DEFAULT_JELLYFIN_FILTER),[applied,setApplied]=useState<JellyfinBrowseFilter>(DEFAULT_JELLYFIN_FILTER);
 const session=useRef<{user:string;auth:ReturnType<typeof jellyfinAuth>}|null>(null);
 const [webRows,setRows]=useState<JellyfinLibrary[]|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const rows=nativeSession?.libraries??webRows;
 const active=useRef<AbortController|null>(null);
 const latestRows=useRef(rows);latestRows.current=rows;
 useEffect(()=>{if(selected&&!rows?.some(l=>l.id===selected)){active.current?.abort();active.current=null;setBusy(false);setSelected("");resetTitles();setMessage("La libreria non è più disponibile.");}},[rows,selected]);
 useEffect(()=>()=>{active.current?.abort();active.current=null;session.current=null;},[]);
 function resetTitles(){setLocalQuery("");setVisibleLimit(100);setTitles([]);setOffset(0);setTotal(null);setMore(false);}
 function cancel(){active.current?.abort();active.current=null;setBusy(false);setToken("");setMessage(nativeSession?"Risposta ignorata; il server potrebbe ancora elaborare la lettura.":"Richiesta annullata.");}
 async function get(auth:ReturnType<typeof jellyfinAuth>,path:string,c:AbortController){
  const response=await fetch(auth.base+path,{headers:auth.headers,signal:c.signal,credentials:"omit",redirect:"error",cache:"no-store"});
  if(!response.ok)throw Error(jellyfinHttpError(response.status));
  return response.json();
 }
 async function connect(){
  active.current?.abort();const c=new AbortController();active.current=c;setBusy(true);setMessage("");setRows(null);session.current=null;resetTitles();setSelected("");
  setDraft(DEFAULT_JELLYFIN_FILTER);setApplied(DEFAULT_JELLYFIN_FILTER);
  const timeout=window.setTimeout(()=>c.abort(),15000);
  try{
   const auth=jellyfinAuth(base,token);
   const id=readJellyfinUser(await get(auth,"/Users/Me",c));
   const result=readJellyfinLibraries(await get(auth,"/UserViews?userId="+encodeURIComponent(id),c));
   if(active.current===c&&!c.signal.aborted){session.current={user:id,auth};setRows(result);setMessage("Librerie lette senza modifiche al server.");}
  }catch(e){if(active.current===c)setMessage(c.signal.aborted?"Tempo di attesa esaurito.":e instanceof Error?e.message:"Connessione non riuscita.");}
  finally{window.clearTimeout(timeout);if(active.current===c){active.current=null;setBusy(false);setToken("");}}
 }
 async function browse(parent:string,start:number,filter:JellyfinBrowseFilter){
  const s=session.current;if((!s&&!nativeSession)||active.current||!rows?.some(l=>l.id===parent))return;
  const c=new AbortController();active.current=c;setBusy(true);setSelected(parent);setMessage("");
  if(start===0){resetTitles();setApplied({...filter});}
  const timeout=window.setTimeout(()=>{if(expireJellyfinRequest(active,c)){setBusy(false);setMessage("Tempo di attesa esaurito. Puoi riprovare.");}},nativeSession?40000:15000);
  try{
   const raw=nativeSession?JSON.parse(await invoke<string>("jellyfin_local_browse",{address:base,device:nativeSession.device,parent,start,query:filter.query,kind:filter.kind,sort:filter.sort})):s?await get(s.auth,jellyfinItemsPath(s.user,parent,start,filter),c):null;
   const result=readJellyfinPage(raw);
   if(!jellyfinBrowseCurrent(active.current,c,c.signal.aborted,parent,latestRows.current??[]))return;
   const page=jellyfinPageResult(titles,result,start);
   setTitles(page.rows);setOffset(page.offset);setTotal(page.total);setMore(page.more);
   setMessage(result.received===0?"Nessun altro titolo restituito dal server.":page.offset>=100000?"Limite di consultazione raggiunto. Restringi la ricerca.":"Catalogo letto in sola lettura.");
  }catch(e){if(active.current===c)setMessage(c.signal.aborted?"Tempo di attesa esaurito.":typeof e==="string"?e:e instanceof Error?e.message:"Errore libreria.");}
  finally{window.clearTimeout(timeout);if(active.current===c){active.current=null;setBusy(false);}}
 }
 function disconnect(){session.current=null;resetTitles();setSelected("");active.current?.abort();active.current=null;setBusy(false);setRows(null);setToken("");setMessage("Sessione locale chiusa.");}
 const field="rounded border border-line-section bg-surface-card px-2 py-1 text-text";
 const current=rows?.find(r=>r.id===selected);
 const dirty=draft.query!==applied.query||draft.kind!==applied.kind||draft.sort!==applied.sort;
 return <section className="dl-cinema-shelf flex flex-col gap-3">
 <header><h2 className="font-semibold text-[22px]">Esplora librerie Jellyfin</h2><p className="text-text-muted">Ricerca nel catalogo del server, in sola lettura. {nativeSession?"Sessione nativa autenticata, senza token nella pagina e senza dipendenza da CORS.":"Token utente conservato solo in memoria; può essere necessario configurare CORS."}</p></header>
 {!nativeSession&&<form className="flex flex-wrap items-end gap-2" onSubmit={e=>{e.preventDefault();void connect();}}>
 <label>Token utente <input className={field} type="password" autoComplete="off" maxLength={512} value={token} disabled={busy} onChange={e=>setToken(e.target.value)}/></label>
 <Button type="submit" disabled={busy||!token.trim()}>Leggi librerie</Button>
 <Button onClick={disconnect}>Disconnetti</Button>{busy&&<Button onClick={cancel}>Annulla richiesta</Button>}
 </form>}
 {nativeSession&&busy&&<Button onClick={cancel}>Ignora risposta in corso</Button>}
 {message&&<p role="status">{message}</p>}
 {rows&&<><h3 className="font-semibold">{rows.length} librerie</h3><div className="grid gap-2 grid-cols-[repeat(auto-fit,minmax(170px,1fr))]">{rows.map(r=><Button key={r.id} disabled={busy} variant={selected===r.id?"primary":"default"} aria-pressed={selected===r.id} onClick={()=>void browse(r.id,0,draft)}>{r.name} · {r.type||"Raccolta"}</Button>)}</div></>}
 {selected&&<>
 <h3 className="font-semibold text-lg">{current?.name??"Titoli"} · {titles.length}{total===null?" / totale non noto":" / "+total}</h3>
 <form className="flex flex-wrap gap-2 items-end" onSubmit={e=>{e.preventDefault();void browse(selected,0,draft);}}>
 <label>Cerca nel server <input className={field} maxLength={200} disabled={busy} value={draft.query} onChange={e=>setDraft(d=>({...d,query:e.target.value}))}/></label>
 <label>Tipo <select className={field} disabled={busy} value={draft.kind} onChange={e=>setDraft(d=>({...d,kind:e.target.value as JellyfinBrowseFilter["kind"]}))}><option value="all">Film e serie</option><option value="Movie">Film</option><option value="Series">Serie TV</option></select></label>
 <label>Ordina <select className={field} disabled={busy} value={draft.sort} onChange={e=>setDraft(d=>({...d,sort:e.target.value as JellyfinBrowseFilter["sort"]}))}><option value="name">Titolo</option><option value="recent">Ultimi aggiunti</option><option value="year">Anno</option></select></label>
 <Button type="submit" disabled={busy}>Applica filtri</Button><Button disabled={busy} onClick={()=>{setDraft(DEFAULT_JELLYFIN_FILTER);void browse(selected,0,DEFAULT_JELLYFIN_FILTER);}}>Azzera</Button>
 </form>
 {dirty&&<p>Filtri modificati: premi Applica. I risultati mostrati appartengono alla ricerca precedente.</p>}
 <label>Filtra titoli già caricati <input className={field} maxLength={200} value={localQuery} onChange={e=>{setLocalQuery(e.target.value);setVisibleLimit(100);}}/></label><p role="status">{visible.length} titoli corrispondenti tra {titles.length} caricati; non è una ricerca sull’intero server.</p>
 <div className="grid gap-2 grid-cols-[repeat(auto-fill,minmax(210px,1fr))]" aria-busy={busy}>{visible.slice(0,visibleLimit).map(t=><article key={t.id} className="rounded-xl border border-line-section bg-surface-card p-3 flex flex-col gap-2"><strong className="break-words">{t.name}</strong><span className="text-text-muted">{t.type==="Movie"?"Film":"Serie TV"} · {t.year??"Anno non noto"}</span><a className="underline" href={jellyfinDetailLink(base,t.id)} target="_blank" rel="noopener noreferrer">Apri nel client Jellyfin</a></article>)}</div>
 {visible.length>visibleLimit&&<Button onClick={()=>setVisibleLimit(n=>n+100)}>Mostra altri titoli caricati</Button>}
 {!busy&&titles.length>0&&!visible.length&&<p>Nessun titolo caricato corrisponde al filtro.</p>}
 {!busy&&!titles.length&&<p>Nessun titolo caricato per questa selezione.</p>}
 {more&&<Button disabled={busy||dirty} onClick={()=>void browse(selected,offset,applied)}>Carica altri titoli</Button>}
 </>}
 </section>;
}
