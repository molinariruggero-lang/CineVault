import {useEffect,useRef,useState} from "react";
import {useNavigate,useSearch} from "@tanstack/react-router";
import {invoke,isTauri} from "@tauri-apps/api/core";
import {Button} from "../../components/Button";
import {TorrentsViewSwitch} from "./TorrentsViewSwitch";
import {openRelease} from "./torrentActions";
import {findOfficialGames} from "./pcGamesModel";
import {bytesLabel} from "../control/controlModel";
import type {TorrentsSearch} from "./torrentsSearch";
interface Result {id:string;name:string;size:number|null;seeders:number|null;sources:string[];magnet:string|null;}
interface Report {id:string;name:string;status:string;count:number;}
export function GameTorrentSearch(){
 const route=useSearch({strict:false}) as TorrentsSearch;
 const navigate=useNavigate();const [query,setQuery]=useState(route.q??"");const [submitted,setSubmitted]=useState("");const [rows,setRows]=useState<Result[]>([]);const [reports,setReports]=useState<Report[]>([]);const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [sending,setSending]=useState(false);const generation=useRef(0);const active=useRef(false);
 useEffect(()=>()=>{generation.current++;},[]);
 async function search(q:string){
  const value=q.trim();if(value.length<2||active.current)return;
  const run=++generation.current;active.current=true;setBusy(true);setRows([]);setReports([]);setSubmitted(value);setMessage("");
  if(!isTauri()){setMessage("Ricerca nei motori disponibile nell’app desktop.");active.current=false;setBusy(false);return;}
  try{const response=await invoke<{Ok?:string;Err?:unknown}|string>("torrent_game_search",{query:value});if(run!==generation.current)return;
   const raw=typeof response==="string"?response:response.Ok;if(typeof raw!=="string")throw Error("Ricerca non disponibile.");
   const data=JSON.parse(raw) as {results:Result[];reports:Report[]};if(!Array.isArray(data.results)||!Array.isArray(data.reports))throw Error("Risposta non valida.");
   setRows(data.results);setReports(data.reports);setMessage(data.reports.length?data.results.length+" risultati dai motori compatibili.":"Nessun motore giochi attivo: configura Jackett o Torznab nelle impostazioni.");
  }catch{if(run===generation.current)setMessage("Ricerca giochi non riuscita. Controlla configurazione e connessione.");}finally{active.current=false;if(run===generation.current)setBusy(false);}
 }
 useEffect(()=>{const q=route.q??"";setQuery(q);if(q.trim().length>=2)void search(q);},[route.q]);
 async function send(row:Result){if(!row.magnet||sending)return;setSending(true);try{const ok=await openRelease({name:row.name,magnet:row.magnet,torrentUrl:null});setMessage(ok?"Collegamento inviato al client torrent.":"Invio non riuscito: controlla il client torrent.");}catch{setMessage("Invio non riuscito: controlla il client torrent.");}finally{setSending(false);}}
 const official=submitted?findOfficialGames(submitted,"",""):[];
 return <section className="flex h-full min-h-0 flex-col gap-3 p-4" aria-label="Ricerca torrent giochi"><TorrentsViewSwitch value="search"/><div className="flex gap-2"><Button onClick={()=>void navigate({to:"/torrents",search:{}})}>Film e serie</Button><Button variant="primary">Giochi PC</Button><Button onClick={()=>void navigate({to:"/torrents/engines"})}>Motori</Button></div>
 <form className="flex gap-2" onSubmit={e=>{e.preventDefault();void search(query);}}><input className="min-w-0 flex-1 rounded border border-line-section bg-surface-card p-2" aria-label="Titolo gioco" placeholder="Cerca gioco per nome" value={query} maxLength={200} onChange={e=>setQuery(e.target.value)}/><Button type="submit" disabled={busy||query.trim().length<2}>{busy?"Ricerca…":"Cerca"}</Button></form>
 <p className="text-text-muted">Ricerca testuale nella categoria PC Games dei motori Jackett/Torznab già configurati. I motori esclusivi di cinema non sono interrogati. Verifica licenze e contenuto prima di qualsiasi trasferimento.</p>
 {message&&<p role="status">{message}</p>}<div className="min-h-0 flex-1 overflow-auto">
 {reports.length>0&&<details><summary>Diagnostica: {reports.length} motori interrogati</summary>{reports.map(r=><p key={r.id}>{r.name} · {r.status} · {r.count}</p>)}</details>}
 {rows.map(r=><article key={r.id} className="flex flex-wrap gap-2 items-center border-b border-line-section p-2"><div className="flex-1 min-w-0"><strong className="break-all">{r.name}</strong><p>{bytesLabel(r.size)} · Seed: {r.seeders??"?"} · {r.sources.join(", ")}</p></div><Button disabled={sending||!r.magnet} onClick={()=>void send(r)}>Invia al client</Button></article>)}
 {official.length>0&&<div><h2 className="font-semibold">Progetti ufficiali</h2>{official.map(g=><p key={g.id}><a href={g.url} target="_blank" rel="noopener noreferrer" className="underline">{g.title}</a></p>)}</div>}</div></section>;
}
