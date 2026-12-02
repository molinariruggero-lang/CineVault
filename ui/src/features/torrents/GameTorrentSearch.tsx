import {useEffect,useMemo,useRef,useState} from "react";
import {useNavigate,useSearch} from "@tanstack/react-router";
import {invoke,isTauri} from "@tauri-apps/api/core";
import {Gamepad2,Search,HardDrive,Users} from "lucide-react";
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
 const software=route.mode==="software";
 const navigate=useNavigate();const [query,setQuery]=useState(route.q??"");const [submitted,setSubmitted]=useState("");const [rows,setRows]=useState<Result[]>([]);const [reports,setReports]=useState<Report[]>([]);const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [sending,setSending]=useState(false);const [filter,setFilter]=useState("");const [sort,setSort]=useState("seed");const [sourceFilter,setSourceFilter]=useState("");const [limit,setLimit]=useState(100);const generation=useRef(0);const active=useRef(false);
 useEffect(()=>()=>{generation.current++;},[]);
 async function search(q:string){
  const value=q.trim();if(value.length<2||active.current)return;
  const run=++generation.current;active.current=true;setBusy(true);setRows([]);setReports([]);setFilter("");setSourceFilter("");setLimit(100);setSubmitted(value);setMessage("");
  if(!isTauri()){setMessage("Ricerca nei motori disponibile nell’app desktop.");active.current=false;setBusy(false);return;}
  try{const response=await invoke<{Ok?:string;Err?:unknown}|string>((software?"torrent_software_search":"torrent_game_search"),{query:value});if(run!==generation.current)return;
   const raw=typeof response==="string"?response:response.Ok;if(typeof raw!=="string")throw Error("Ricerca non disponibile.");
   const data=JSON.parse(raw) as {results:Result[];reports:Report[]};if(!Array.isArray(data.results)||!Array.isArray(data.reports))throw Error("Risposta non valida.");
   setRows(data.results);setReports(data.reports);setMessage(data.reports.length?data.results.length+" risultati dai motori compatibili.":"Nessun motore PC compatibile attivo: configura Jackett o Torznab nelle impostazioni.");
  }catch{if(run===generation.current)setMessage("Ricerca PC non riuscita. Controlla configurazione e connessione.");}finally{active.current=false;if(run===generation.current)setBusy(false);}
 }
 useEffect(()=>{const q=route.q??"";setQuery(q);if(q.trim().length>=2)void search(q);},[route.q]);
 async function send(row:Result){if(!row.magnet||sending)return;setSending(true);try{const ok=await openRelease({name:row.name,magnet:row.magnet,torrentUrl:null,category:software?"Programmi":"Giochi"});setMessage(ok?"Collegamento inviato al client torrent.":"Invio non riuscito: controlla il client torrent.");}catch{setMessage("Invio non riuscito: controlla il client torrent.");}finally{setSending(false);}}
 const sources=useMemo(()=>[...new Set(rows.flatMap(r=>r.sources))].sort(),[rows]);
 const shown=useMemo(()=>rows.filter(r=>(!sourceFilter||r.sources.includes(sourceFilter))&&filter.toLowerCase().trim().split(/\s+/).every(w=>r.name.toLowerCase().includes(w))).sort((a,b)=>sort==="az"?a.name.localeCompare(b.name,"it"):sort==="size"?(b.size??-1)-(a.size??-1):(b.seeders??-1)-(a.seeders??-1)),[rows,sourceFilter,filter,sort]);
 const official=!software&&submitted?findOfficialGames(submitted,"",""):[];
 return <section className="flex h-full min-h-0 flex-col gap-3 p-4" aria-label={software?"Ricerca programmi PC":"Ricerca torrent giochi"}><TorrentsViewSwitch value="search"/><header className="flex items-center gap-3 rounded-xl border border-line-section bg-surface-card p-4"><div className="rounded-lg bg-surface-active p-3"><Gamepad2 size={30}/></div><div><h1 className="font-semibold text-[24px]">{software?"Ricerca programmi PC":"Ricerca giochi PC"}</h1><p className="text-text-muted">Motori configurati · raccolta e fonti ufficiali</p></div></header><div className="flex flex-wrap gap-2"><Button onClick={()=>void navigate({to:"/torrents",search:{}})}>Film e serie</Button><Button variant="primary" onClick={()=>void navigate({to:"/torrents/games"})}>Raccolta giochi</Button><Button onClick={()=>void navigate({to:"/software"})}>Catalogo programmi</Button><Button onClick={()=>void navigate({to:"/torrents/engines"})}>Motori</Button></div>
 <form className="flex gap-2" onSubmit={e=>{e.preventDefault();void search(query);}}><input className="min-w-0 flex-1 rounded border border-line-section bg-surface-card p-2" aria-label={software?"Nome programma":"Titolo gioco"} placeholder={software?"Cerca software per nome":"Cerca gioco per nome"} value={query} maxLength={200} onChange={e=>setQuery(e.target.value)}/><Button icon={Search} variant="primary" type="submit" disabled={busy||query.trim().length<2}>{busy?"Ricerca…":"Cerca"}</Button></form>
 <p className="text-text-muted">{software?"Ricerca testuale nelle categorie software PC dei motori Jackett/Torznab configurati.":"Ricerca testuale nella categoria PC Games dei motori Jackett/Torznab già configurati."} I motori esclusivi di cinema non sono interrogati. Verifica licenze e contenuto prima di qualsiasi trasferimento.</p>
 {message&&<p role="status">{message}</p>}<div className="min-h-0 flex-1 overflow-auto">
 {reports.length>0&&<details><summary>Diagnostica: {reports.length} motori interrogati</summary>{reports.map(r=><p key={r.id}>{r.name} · {r.status} · {r.count}</p>)}</details>}
 {rows.length>0&&<div className="flex flex-wrap items-end gap-2 my-3"><strong>{shown.length} / {rows.length} risultati</strong><label>Filtra <input className="rounded border border-line-section bg-surface-card px-2 py-1" value={filter} onChange={e=>{setFilter(e.target.value);setLimit(100);}}/></label><label>Fonte <select value={sourceFilter} className="rounded border border-line-section bg-surface-card px-2 py-1" onChange={e=>setSourceFilter(e.target.value)}><option value="">Tutte</option>{sources.map(s=><option key={s}>{s}</option>)}</select></label><label>Ordina <select className="rounded border border-line-section bg-surface-card px-2 py-1" value={sort} onChange={e=>setSort(e.target.value)}><option value="seed">Seed</option><option value="az">Nome A–Z</option><option value="size">Dimensione</option></select></label></div>}
 <div className="grid gap-2 grid-cols-[repeat(auto-fill,minmax(300px,1fr))]">{shown.slice(0,limit).map(r=><article key={r.id} className="flex flex-col gap-2 rounded-xl border border-line-section bg-surface-card p-3"><div className="flex items-start gap-2"><Gamepad2 size={22} className="shrink-0"/><strong className="break-all">{r.name}</strong></div><div className="flex flex-wrap gap-3 text-text-muted"><span className="flex gap-1 items-center"><HardDrive size={14}/>{bytesLabel(r.size)}</span><span className="flex gap-1 items-center"><Users size={14}/>Seed: {r.seeders??"?"}</span></div><div className="flex flex-wrap gap-1">{r.sources.map(s=><span key={s} className="rounded border border-line-section px-2 py-1 text-[11px]">{s}</span>)}</div><Button disabled={sending||!r.magnet} onClick={()=>void send(r)}>Invia al client</Button></article>)}</div>{shown.length>limit&&<Button onClick={()=>setLimit(n=>n+100)}>Mostra altri risultati</Button>}{rows.length>0&&!shown.length&&<p>Nessun risultato per questi filtri.</p>}
 {official.length>0&&<div><h2 className="font-semibold">Progetti ufficiali</h2>{official.map(g=><p key={g.id}><a href={g.url} target="_blank" rel="noopener noreferrer" className="underline">{g.title}</a></p>)}</div>}</div></section>;
}
