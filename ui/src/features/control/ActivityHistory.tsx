import {useEffect,useState} from "react";
import {Button} from "../../components/Button";
import {ACTIVITY_KEY,activitySnapshot} from "./activityHistory";
import type {ActivityEntry} from "./activityHistory";
export function ActivityHistory(){
 const [rows,setRows]=useState<ActivityEntry[]>([]);const [message,setMessage]=useState("");const [filter,setFilter]=useState("all");
 function refresh(){try{setRows(activitySnapshot(localStorage));setMessage("");}catch{setMessage("Cronologia non leggibile.");}}
 useEffect(()=>{refresh();window.addEventListener("drlode-activity",refresh);return()=>window.removeEventListener("drlode-activity",refresh);},[]);
 const visible=rows.filter(r=>filter==="all"||r.type===filter);
 return <section className="rounded-xl border border-line-section p-4 flex flex-col gap-2"><h2 className="font-semibold text-[18px]">Download Center e riproduzioni</h2><p className="text-text-muted">Registro locale degli invii e delle aperture. Il completamento, la velocità e la posizione di riproduzione non sono rilevati dal client esterno.</p><div className="flex flex-wrap gap-2"><label>Attività <select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Tutte</option><option value="transfer">Invii torrent</option><option value="playback">Riproduzioni</option></select></label><Button size="sm" onClick={refresh}>Aggiorna</Button><Button size="sm" onClick={()=>{if(window.confirm("Eliminare solo il registro locale?")){try{localStorage.removeItem(ACTIVITY_KEY);refresh();}catch{setMessage("Impossibile cancellare il registro.");}}}}>Cancella registro</Button></div>{message&&<p role="status">{message}</p>}<p>{visible.length} attività · massimo 250</p><div className="max-h-[320px] overflow-auto">{visible.map(r=><div key={r.id} className="flex flex-wrap gap-2 justify-between border-b border-line-section py-2"><strong className="break-all">{r.name}</strong><span>{r.status==="opened"?"Player aperto":r.status==="sent"?"Inviato al client":"Invio non riuscito"} · {new Date(r.at).toLocaleString("it-IT")}</span></div>)}</div></section>;
}
