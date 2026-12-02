import {useState} from "react";
import {Button} from "../../components/Button";
import {collectionBackup,readCollectionBackup} from "./collectionsBackup";
function download(file:string,content:string){const url=URL.createObjectURL(new Blob([content],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download=file;a.click();window.setTimeout(()=>URL.revokeObjectURL(url),30000);}
export function CollectionsBackup(){
 const [message,setMessage]=useState("");const [sections,setSections]=useState<ReturnType<typeof readCollectionBackup>>([]);
 function save(){try{download("DrLode-raccolte.json",JSON.stringify(collectionBackup(localStorage)));setMessage("Esportazione richiesta.");}catch{setMessage("Backup non riuscito: verifica che le raccolte siano leggibili.");}}
 async function read(file:File){try{setSections([]);if(file.size>32*1024*1024)throw Error("Massimo 32 MB.");setSections(readCollectionBackup(JSON.parse(await file.text())));setMessage("Backup leggibile. Estrai le sezioni da importare manualmente nelle rispettive raccolte.");}catch{setMessage("Backup non valido. Nessun dato modificato.");}}
 return <section className="rounded-xl border border-line-section p-4 flex flex-col gap-2"><h2 className="font-semibold text-[18px]">Backup raccolte</h2><p className="text-text-muted">Esporta giochi, software, lista Premium e catalogo locale insieme. Non include database multimediale, password, token o impostazioni del sistema. Il ripristino usa gli importatori già disponibili.</p><div className="flex flex-wrap gap-2"><Button onClick={save}>Esporta raccolte</Button><label>Verifica backup <input type="file" accept=".json,application/json" onChange={e=>{const file=e.currentTarget.files?.[0];e.currentTarget.value="";if(file)void read(file);}}/></label></div>{message&&<p role="status">{message}</p>}{sections.map(s=><Button key={s.file} size="sm" onClick={()=>download(s.file,s.content)}>Estrai {s.file}</Button>)}</section>;
}
