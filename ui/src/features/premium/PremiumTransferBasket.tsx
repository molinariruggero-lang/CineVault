import {useState,useSyncExternalStore} from "react";
import {Button} from "../../components/Button";
import {Dialog} from "../../components/Dialog";
import {openRelease} from "../torrents/torrentActions";
import {basketSnapshot,basketSubscribe,basketBusy,setBasketBusy,removeBasket} from "./premiumBasketModel";
export function PremiumTransferBasket(){
 const entries=useSyncExternalStore(basketSubscribe,basketSnapshot,basketSnapshot);
 const busy=useSyncExternalStore(basketSubscribe,basketBusy,basketBusy);
 const [open,setOpen]=useState(false);const [message,setMessage]=useState("");
 async function send(){
  if(basketBusy()||!entries.length)return;setBasketBusy(true);setMessage("");
  const chosen=[...entries];const done:string[]=[];
  try{for(const r of chosen){try{if(await openRelease(r))done.push(r.id);}catch{/* failed items stay in basket */}}}
  finally{removeBasket(done);setBasketBusy(false);setMessage(done.length+" di "+chosen.length+" inviati al client; gli altri restano nel carrello.");setOpen(false);}
 }
 return <div className="flex flex-wrap gap-2 items-center"><Button size="sm" onClick={()=>setOpen(true)}>Carrello torrent ({entries.length})</Button>{message&&<span role="status">{message}</span>}<Dialog open={open} onOpenChange={v=>{if(!busy)setOpen(v);}} title="Carrello torrent" description="Elementi selezionati esplicitamente in questa sessione. Verifica di avere i diritti per ciascun trasferimento." footer={<><Button disabled={busy} onClick={()=>setOpen(false)}>Chiudi</Button><Button disabled={busy||!entries.length} onClick={()=>removeBasket(entries.map(r=>r.id))}>Svuota</Button><Button variant="primary" disabled={busy||!entries.length} onClick={()=>void send()}>{busy?"Invio…":"Conferma invio ("+entries.length+")"}</Button></>}><div className="max-h-[50vh] overflow-auto">{entries.length===0?<p>Seleziona i risultati nella ricerca Torrent e premi Aggiungi al carrello.</p>:entries.map(r=><div key={r.id} className="flex items-center justify-between gap-2 border-b border-line-section py-2"><span className="break-all">{r.name}</span><Button size="sm" disabled={busy} onClick={()=>removeBasket([r.id])}>Rimuovi</Button></div>)}</div></Dialog></div>;
}
