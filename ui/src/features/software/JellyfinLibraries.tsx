import {useEffect,useRef,useState} from "react";
import {Button} from "../../components/Button";
import {jellyfinAuth,readJellyfinUser,readJellyfinLibraries,jellyfinHttpError} from "./jellyfinModel";
import type {JellyfinLibrary} from "./jellyfinModel";
export function JellyfinLibraries({base}:{base:string}){
 const [token,setToken]=useState("");const [rows,setRows]=useState<JellyfinLibrary[]|null>(null);const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const active=useRef<AbortController|null>(null);
 useEffect(()=>()=>{active.current?.abort();active.current=null;},[]);
 async function connect(){
  active.current?.abort();const c=new AbortController();active.current=c;setBusy(true);setMessage("");setRows(null);
  const timeout=window.setTimeout(()=>c.abort(),15000);
  try{
   const auth=jellyfinAuth(base,token);
   async function get(path:string){const response=await fetch(auth.base+path,{headers:auth.headers,signal:c.signal,credentials:"omit",redirect:"error",cache:"no-store"});if(!response.ok)throw Error(jellyfinHttpError(response.status));return response.json();}
   const id=readJellyfinUser(await get("/Users/Me"));
   const result=readJellyfinLibraries(await get("/UserViews?userId="+encodeURIComponent(id)));
   if(active.current===c&&!c.signal.aborted){setRows(result);setMessage("Librerie lette senza modifiche al server.");}
  }catch(e){if(active.current===c)setMessage(c.signal.aborted?"Tempo di attesa esaurito.":e instanceof Error?e.message:"Connessione non riuscita.");}
  finally{window.clearTimeout(timeout);if(active.current===c){active.current=null;setBusy(false);setToken("");}}
 }
 function disconnect(){active.current?.abort();active.current=null;setBusy(false);setRows(null);setToken("");setMessage("Sessione locale chiusa.");}
 return <section className="flex max-w-[650px] flex-col gap-3 rounded-xl border border-line-section p-4"><h2 className="font-semibold text-[18px]">Librerie del server</h2><p className="text-text-muted">Usa un token utente Jellyfin. Il token è tenuto solo in memoria durante la richiesta; non viene salvato. Può essere necessario abilitare l'origine dell'app nelle impostazioni CORS del server.</p><form className="flex flex-wrap items-end gap-2" onSubmit={e=>{e.preventDefault();void connect();}}><label>Token utente <input className="rounded border border-line-section bg-surface-card px-2 py-1" type="password" autoComplete="off" maxLength={512} value={token} onChange={e=>setToken(e.target.value)}/></label><Button type="submit" disabled={busy||!token.trim()}>{busy?"Connessione…":"Leggi librerie"}</Button><Button onClick={disconnect}>Disconnetti</Button></form>{message&&<p role="status">{message}</p>}{rows&&<><strong>{rows.length} librerie</strong>{rows.map(r=><div key={r.id} className="flex justify-between gap-2 border-b border-line-section py-2"><span>{r.name}</span><span className="text-text-muted">{r.type||"Raccolta"}</span></div>)}</>}</section>;
}
