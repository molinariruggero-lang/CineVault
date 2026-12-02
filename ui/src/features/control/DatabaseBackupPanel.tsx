import {useState} from "react";
import {invoke,isTauri} from "@tauri-apps/api/core";
import {Button} from "../../components/Button";
export function DatabaseBackupPanel(){
 const [busy,setBusy]=useState(false),[path,setPath]=useState(""),[message,setMessage]=useState("");
 async function save(){if(busy)return;setBusy(true);setPath("");setMessage("");try{setPath(await invoke<string>("library_backup_now"));setMessage("Snapshot SQLite creato e verificato.");}catch(e){setMessage(typeof e==="string"?e:"Backup non riuscito.");}finally{setBusy(false);}}
 if(!isTauri())return null;
 return <section className="rounded-xl border border-line-section p-4 flex flex-col gap-2"><h2 className="font-semibold text-[18px]">Backup database videoteca</h2><p className="text-text-muted">Copia coerente e verificata di SQLite, separata dai sette backup giornalieri. Non include video, immagini esterne, password o credenziali protette. Nessuna sovrascrittura del database attivo.</p><Button disabled={busy} onClick={()=>void save()}>{busy?"Creazione backup…":"Crea backup database"}</Button>{message&&<p role="status">{message}</p>}{path&&<div className="select-text break-all">{path}<Button size="sm" onClick={()=>void navigator.clipboard.writeText(path).then(()=>setMessage("Percorso copiato.")).catch(()=>setMessage("Copia non riuscita."))}>Copia percorso</Button></div>}</section>;
}
