import {useEffect,useMemo,useRef,useState} from "react";
import {Button} from "../../components/Button";
import {Dialog} from "../../components/Dialog";
import {captureDownloadRouting,routingEnabled} from "../control/downloadRouting";
import {planAuthorized,sendAuthorized,summarizeAuthorized,REVIEWED_RESOURCES,MAX_AUTHORIZED_BATCH} from "./authorizedDownloadModel";
import type {TransferResult} from "./authorizedDownloadModel";
import type {PremiumTorrentItem} from "./premiumTorrentSearch";
export function PremiumAuthorizedDownloads({titles,onClose}:{titles:readonly PremiumTorrentItem[];onClose:()=>void}){
 const [all,setAll]=useState(false),[busy,setBusy]=useState(false),[results,setResults]=useState<TransferResult[]|null>(null),[error,setError]=useState("");
 const [progress,setProgress]=useState(0),[stopping,setStopping]=useState(false);
 const lock=useRef(false),cancel=useRef(false),alive=useRef(true);
 useEffect(()=>{alive.current=true;cancel.current=false;return()=>{alive.current=false;cancel.current=true;};},[]);
 const plan=useMemo(()=>planAuthorized(titles,REVIEWED_RESOURCES,all),[titles,all]);
 async function confirm(){
  if(lock.current||results||!plan.rows.length)return;
  lock.current=true;cancel.current=false;setBusy(true);setError("");setProgress(0);setStopping(false);
  try{const routing=captureDownloadRouting();const existing=await routing.existingHashes();const output=await sendAuthorized(plan.rows,existing,routing.send,()=>cancel.current,(done)=>{if(alive.current)setProgress(done);});if(alive.current)setResults(output);}
  catch(e){if(alive.current)setError(e instanceof Error?e.message:String(e));}
  finally{lock.current=false;if(alive.current)setBusy(false);}
 }
 return <Dialog open onOpenChange={v=>{if(!v&&!lock.current)onClose();}} title="Download autorizzati" description="Solo risorse con diritti di distribuzione verificati nel registro. Un abbonamento non autorizza il download via torrent." footer={<><Button disabled={busy} onClick={onClose}>Chiudi</Button>{busy?<Button disabled={stopping} onClick={()=>{cancel.current=true;setStopping(true);}}>{stopping?"Annullamento richiesto":"Annulla invii successivi"}</Button>:<Button variant="primary" disabled={!plan.rows.length||!routingEnabled()||!!results} onClick={()=>void confirm()}>Conferma lotto ({plan.rows.length})</Button>}</>}>
 <div className="max-h-[55vh] overflow-auto flex flex-col gap-3">
 <label><input type="checkbox" checked={all} disabled={busy||!!results} onChange={e=>setAll(e.target.checked)}/> Tutte le risorse autorizzate uniche (max 100)</label>
 <p>{plan.rows.length} risorse pronte · {plan.missing.length} titoli senza corrispondenza autorizzata · {plan.duplicates.length} duplicati · {plan.limited.length} titoli con risorse escluse per limite lotto.</p>
 {titles.length>MAX_AUTHORIZED_BATCH&&<p role="status">Solo i primi {MAX_AUTHORIZED_BATCH} titoli sono inclusi in questa anteprima.</p>}
 {busy&&<div role="status"><progress className="w-full" max={plan.rows.length||1} value={progress} aria-label="Risorse elaborate"/><p>{progress}/{plan.rows.length} risorse elaborate. {stopping?"L'invio in corso potrebbe ancora essere accettato dal client.":"Verifica e invio controllato."}</p></div>}
 {!routingEnabled()&&<p>Configura qBittorrent e le cartelle Film/Serie TV nel Download Center.</p>}
 {plan.rows.map(r=><div key={r.hash} className="border-b border-line-section pb-2"><strong>{r.title.title}</strong><p>{r.resource.name} → {r.category} · {r.resource.rights}</p><a className="underline" href={r.resource.evidence} target="_blank" rel="noopener noreferrer">Prova dei diritti</a></div>)}
 {plan.duplicates.length>0&&<details><summary>Titoli esclusi ({plan.duplicates.length})</summary>{plan.duplicates.map(t=><p key={t.kind+"|"+t.id}>{t.title} · duplicato</p>)}</details>}
 {plan.limited.length>0&&<details><summary>Limite lotto raggiunto ({plan.limited.length} titoli)</summary>{plan.limited.map(t=><p key={t.kind+"|"+t.id}>{t.title} · una o più risorse non incluse</p>)}</details>}
 {plan.missing.map(t=><div key={t.kind+"|"+t.id}><strong>{t.title}</strong><p>Nessuna risorsa autorizzata verificata. <a className="underline" href={"https://www.themoviedb.org/"+t.kind+"/"+t.id+"/watch?locale=IT"} target="_blank" rel="noopener noreferrer">Disponibilità ufficiale tramite TMDB</a></p></div>)}
 {error&&<p role="alert">{error}</p>}
 {results&&<div role="status"><strong>{summarizeAuthorized(results).sent} accettati dal client, non necessariamente completati · {summarizeAuthorized(results).duplicate} duplicati · {summarizeAuthorized(results).failed} errori · {summarizeAuthorized(results).cancelled} annullati. In caso di timeout verifica il client prima di riprovare.</strong>{results.map(r=><p key={r.row.hash}>{r.row.title.title}: {r.state==="sent"?"Inviato":r.state==="duplicate"?"Già presente o già tentato nel lotto":r.state==="cancelled"?"Annullato":"Errore"} {r.error??""}</p>)}</div>}
 </div></Dialog>;
}
