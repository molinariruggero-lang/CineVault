import {useState} from "react";
import {Button} from "../../components/Button";
import {Dialog} from "../../components/Dialog";
import {currentTorrentBackend} from "./torrentBackend";
import type {TorrentRelease} from "./torrentBackend";
import {seriesPacks,packLabel} from "./seriesPackModel";
import {bytesLabel} from "../control/controlModel";
export function SeriesPackPanel({tmdbId,releases,searching}:{tmdbId:number;releases:readonly TorrentRelease[];searching:boolean}){
 const [open,setOpen]=useState(false);const [selected,setSelected]=useState<string[]>([]);const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");
 const packs=seriesPacks(releases);const chosen=packs.filter(p=>selected.includes(p.id)&&(p.magnet||p.torrentUrl));
 function toggle(p:TorrentRelease){setSelected(old=>old.includes(p.id)?old.filter(id=>id!==p.id):p.pack==="complete"?[p.id]:[...old.filter(id=>packs.find(x=>x.id===id)?.pack!=="complete"),p.id]);}
 async function send(){if(busy||!chosen.length)return;setBusy(true);let ok=0;const done:string[]=[];for(const p of chosen){try{if(p.magnet)await currentTorrentBackend().openMagnet(p.magnet);else if(p.torrentUrl)await currentTorrentBackend().openTorrentFile(p.torrentUrl,p.name);ok++;done.push(p.id);}catch{/* keep failed selection for retry */}}setSelected(old=>old.filter(id=>!done.includes(id)));setMessage(ok+" di "+chosen.length+" pacchetti inviati al client; verifica il contenuto nel client.");setBusy(false);}
 return <Dialog open={open} onOpenChange={v=>{if(!busy)setOpen(v);}} trigger={<Button size="sm">Serie completa / stagioni ({packs.length})</Button>} title="Pacchetti serie TV" description={"Raccolte rilevate per TMDB "+tmdbId+"; nessuna verifica dei file interni."} className="w-[760px]" footer={<><Button disabled={busy} onClick={()=>setOpen(false)}>Chiudi</Button><Button variant="primary" disabled={busy||!chosen.length} onClick={()=>void send()}>{busy?"Invio…":"Invia "+chosen.length+" pacchetti selezionati"}</Button></>}>
 <p className="text-text-muted">Scegli una raccolta completa oppure i pacchetti delle stagioni desiderate. I nomi non garantiscono la completezza o i diritti di distribuzione. Nessun episodio singolo è incluso in questo elenco.</p>
 {searching&&<p role="status">Ricerca in corso…</p>}{!packs.length&&!searching&&<p>Nessun pacchetto riconosciuto nei risultati attuali. Cerca l’intera serie anziché un episodio.</p>}{message&&<p role="status">{message}</p>}
 <div className="max-h-[55vh] overflow-y-auto">{packs.map(p=><label key={p.id} className="flex gap-2 border-b border-line-section py-2"><input type="checkbox" checked={selected.includes(p.id)} disabled={busy||(!p.magnet&&!p.torrentUrl)} onChange={()=>toggle(p)}/><div className="min-w-0"><strong className="break-all">{p.name}</strong><p>{packLabel(p)} · {bytesLabel(p.size)} · Seed: {p.seeders??"?"}</p></div></label>)}</div>
 </Dialog>;
}
