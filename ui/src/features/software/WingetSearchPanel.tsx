import {useEffect,useRef,useState} from "react";
import {isTauri} from "@tauri-apps/api/core";
import {PackageSearch} from "lucide-react";
import {commands} from "../../bindings";
import {Button} from "../../components/Button";
import {parseWingetSearch} from "./wingetSearchModel";
import type {WingetMatch} from "./wingetSearchModel";
export function WingetSearchPanel({query,onSave,savedIds}:{query:string;onSave:(name:string,category:string,id:string)=>void;savedIds:readonly string[]}){
 const [rows,setRows]=useState<WingetMatch[]>([]);const [message,setMessage]=useState("");const [searched,setSearched]=useState("");const [busy,setBusy]=useState(false);const epoch=useRef(0);const active=useRef(false);
 useEffect(()=>()=>{epoch.current++;active.current=false;},[]);
 async function search(){
  const q=query.trim();if(q.length<2||q.length>160||active.current)return;
  if(!isTauri()){setMessage("La ricerca estesa WinGet richiede l'app desktop Windows.");return;}
  active.current=true;const run=++epoch.current;setBusy(true);setSearched(q);setRows([]);setMessage("");
  try{const response=await commands.searchPcPrograms(q);if(response.status==="error")throw Error(response.error);const next=parseWingetSearch(response.data);if(run===epoch.current){setRows(next);setMessage(next.length?next.length+" risultati WinGet":"Nessun pacchetto trovato da WinGet.");}}
  catch(e){if(run===epoch.current)setMessage(e instanceof Error?e.message:"WinGet non disponibile.");}
  finally{if(run===epoch.current){active.current=false;setBusy(false);}}
 }
 return <section className="rounded-xl border border-line-section bg-surface-card p-4 flex flex-col gap-3"><h2 className="flex items-center gap-2 font-semibold text-[18px]"><PackageSearch size={22}/> Ricerca estesa programmi Windows</h2><p className="text-text-muted">Cerca nel catalogo WinGet di Microsoft utilizzando il testo del campo Cerca. Non scarica o installa programmi.</p><div className="flex flex-wrap gap-2 items-center"><Button variant="primary" disabled={busy||query.trim().length<2||query.trim().length>160} onClick={()=>void search()}>{busy?"Ricerca in corso…":"Cerca su WinGet"}</Button>{searched&&<span>Ricerca: {searched}</span>}<a className="underline" href="https://learn.microsoft.com/it-it/windows/package-manager/winget/search" target="_blank" rel="noopener noreferrer">Guida WinGet</a></div>{message&&<p role="status">{message}</p>}<div className="grid gap-2 grid-cols-[repeat(auto-fill,minmax(240px,1fr))]">{rows.map(p=><article key={p.id} className="flex flex-col gap-2 rounded-lg border border-line-section p-3"><strong>{p.name}</strong><span className="text-text-muted break-all">{p.id}</span><span>Versione catalogo: {p.version}</span><Button size="sm" disabled={savedIds.includes("winget:"+p.id.toLowerCase())} onClick={()=>onSave(p.name,"Altro","winget:"+p.id.toLowerCase())}>Aggiungi alla raccolta</Button><Button size="sm" onClick={()=>void navigator.clipboard.writeText(p.id).then(()=>setMessage("ID pacchetto copiato.")).catch(()=>setMessage("Copia non riuscita."))}>Copia ID pacchetto</Button></article>)}</div></section>;
}
