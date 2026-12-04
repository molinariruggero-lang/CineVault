import {useEffect,useRef,useState} from "react";
import {readBackupPreview,canStageBackup,backupVerificationFresh,BACKUP_VERIFICATION_TTL} from "./backupPreviewModel";
import {bytesLabel} from "./controlModel";
import {invoke,isTauri} from "@tauri-apps/api/core";
import {Button} from "../../components/Button";
type Operation="status"|"save"|"list"|"verify"|"stage"|"cancel";
export function DatabaseBackupPanel(){
 const [candidates,setCandidates]=useState<string[]>([]),[chosen,setChosen]=useState(""),[operation,setOperation]=useState<Operation|null>(null),[path,setPath]=useState(""),[message,setMessage]=useState("");
 const [verified,setVerified]=useState(""),[preview,setPreview]=useState<ReturnType<typeof readBackupPreview>|null>(null);
 const [pending,setPending]=useState<boolean|null>(null),[checked,setChecked]=useState<number|null>(null);
 const lock=useRef(false),alive=useRef(true);
 const busy=operation!==null;
 function invalidate(){setVerified("");setPreview(null);setChecked(null);}
 useEffect(()=>{if(checked===null)return;const expire=()=>{if(!backupVerificationFresh(checked)){invalidate();setMessage("Verifica precedente scaduta. Verifica nuovamente il backup prima di procedere.");}};const timer=window.setTimeout(expire,Math.max(0,BACKUP_VERIFICATION_TTL-(Date.now()-checked)));window.addEventListener("focus",expire);expire();return()=>{window.clearTimeout(timer);window.removeEventListener("focus",expire);};},[checked]);
 async function readPending(){try{const value=await invoke<boolean>("library_restore_pending");if(alive.current)setPending(typeof value==="boolean"?value:null);}catch{if(alive.current)setPending(null);}}
 async function run(kind:Operation,action:()=>Promise<void>){
  if(lock.current)return;lock.current=true;setOperation(kind);setMessage("");
  try{await action();}catch(e){if(alive.current)setMessage(typeof e==="string"?e:e instanceof Error?e.message:"Operazione non riuscita.");}
  finally{lock.current=false;if(alive.current)setOperation(null);}
 }
 useEffect(()=>{alive.current=true;if(isTauri())void run("status",readPending);return()=>{alive.current=false;};},[]);
 async function cancelRestore(){if(busy||lock.current||pending!==true||!window.confirm("Annullare il ripristino programmato? Il database corrente e la copia originale resteranno intatti."))return;
  await run("cancel",async()=>{invalidate();try{const cancelled=await invoke<boolean>("library_restore_cancel");if(alive.current)setMessage(cancelled?"Ripristino annullato; richiesta conservata nell'archivio di sicurezza.":"Nessuna richiesta da annullare.");}finally{await readPending();}});
 }
 async function verify(){if(!chosen)return;await run("verify",async()=>{invalidate();const result=readBackupPreview(JSON.parse(await invoke<string>("library_backup_verify",{candidate:chosen})));if(alive.current){setPreview(result);setPending(result.restorePending);setVerified(chosen);setChecked(Date.now());setMessage("Integrità e compatibilità verificate. Nessun ripristino avviato.");}});}
 async function save(){await run("save",async()=>{invalidate();setPath("");const result=await invoke<string>("library_backup_now");if(alive.current){setPath(result);setMessage("Snapshot SQLite creato e verificato.");}});}
 async function list(){await run("list",async()=>{invalidate();const rows=await invoke<string[]>("library_backup_list");if(alive.current){setCandidates(rows);setChosen(rows[0]??"");setMessage(rows.length?"Seleziona un backup.":"Nessun backup trovato.");}});}
 async function restore(){if(lock.current||!backupVerificationFresh(checked)||!canStageBackup(chosen,verified,pending!==false||preview?.restorePending!==false,busy)||!window.confirm("Ripristinare il database selezionato al prossimo avvio? Le modifiche successive alla copia saranno sostituite. Verrà conservata una copia di sicurezza."))return;
  await run("stage",async()=>{invalidate();try{await invoke("library_restore_stage",{candidate:chosen});if(alive.current){setPending(true);setMessage("Richiesta salvata. Chiudi completamente e riapri Dr.Lode per applicarla.");}}finally{await readPending();}});
 }
 if(!isTauri())return null;
 const stages:Record<Operation,string>={status:"Lettura stato",save:"Creazione copia",list:"Elenco copie",verify:"Verifica integrità",stage:"Preparazione ripristino",cancel:"Annullamento ripristino"};
 return <section className="dl-cinema-shelf flex flex-col gap-2" aria-busy={busy}><h2 className="font-semibold text-[18px]">Backup database videoteca</h2><p className="text-text-muted">Copia coerente e verificata di SQLite, separata dai sette backup giornalieri. Non include video, immagini esterne, password o credenziali protette. Il ripristino avviene al prossimo avvio, con una copia di sicurezza preventiva.</p>
 {operation&&<p role="status">{stages[operation]} in corso…</p>}
 <div className="flex flex-wrap gap-2"><Button disabled={busy} onClick={()=>void save()}>Crea backup database</Button><Button disabled={busy} onClick={()=>void list()}>Elenca backup per ripristino</Button></div>
 <div className="flex flex-wrap gap-2 items-center"><span role="status">{pending===null?"Stato ripristino non verificato":pending?"Ripristino programmato al prossimo avvio":"Nessun ripristino programmato"}</span><Button size="sm" disabled={busy} onClick={()=>void run("status",readPending)}>Aggiorna stato</Button>{pending===true&&<Button size="sm" disabled={busy} onClick={()=>void cancelRestore()}>Annulla ripristino</Button>}</div>
 {candidates.length>0&&<div className="flex flex-wrap gap-2"><select aria-label="Backup da ripristinare" className="min-w-0 max-w-full border rounded p-1" value={chosen} disabled={busy} onChange={e=>{invalidate();setChosen(e.target.value);}}>{candidates.map(c=><option key={c} value={c}>{c}</option>)}</select><Button disabled={busy||!chosen} onClick={()=>void verify()}>Verifica integrità</Button><Button disabled={!backupVerificationFresh(checked)||!canStageBackup(chosen,verified,pending!==false||preview?.restorePending!==false,busy)} onClick={()=>void restore()}>Programma ripristino al riavvio</Button>{preview&&<p role="status">Dimensione: {bytesLabel(preview.sizeBytes)} · {preview.restorePending?"Ripristino già programmato":"Backup verificato"}</p>}</div>}
 {message&&<p role="status">{message}</p>}{path&&<div className="select-text break-all">{path}<Button size="sm" disabled={busy} onClick={()=>void navigator.clipboard.writeText(path).then(()=>setMessage("Percorso copiato.")).catch(()=>setMessage("Copia non riuscita."))}>Copia percorso</Button></div>}</section>;
}
