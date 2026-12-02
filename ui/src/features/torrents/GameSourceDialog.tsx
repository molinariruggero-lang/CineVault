import {useState} from "react";
import {Button} from "../../components/Button";
import {Dialog} from "../../components/Dialog";
import {GAME_SOURCE_STORE,gameSourceBookmark,readGameSourceBookmarks} from "./gameSourceBookmarks";
import type {GameSourceBookmark} from "./gameSourceBookmarks";
const input="rounded border border-line-section bg-surface-card px-2 py-1 text-text";
function loadSources(){
 try{return {rows:readGameSourceBookmarks(JSON.parse(localStorage.getItem(GAME_SOURCE_STORE)??"[]")),error:""};}
 catch{return {rows:[] as GameSourceBookmark[],error:"Fonti non leggibili. I dati precedenti sono conservati."};}
}
export function GameSourceDialog(){
 const [initial]=useState(loadSources);
 const [rows,setRows]=useState(initial.rows);
 const [open,setOpen]=useState(false);
 const [name,setName]=useState("");
 const [url,setUrl]=useState("");
 const [message,setMessage]=useState(initial.error);
 function persist(next:GameSourceBookmark[]){
  if(initial.error)return false;
  try{localStorage.setItem(GAME_SOURCE_STORE,JSON.stringify(next));setRows(next);return true;}
  catch{setMessage("Salvataggio non riuscito.");return false;}
 }
 function add(){
  const source=gameSourceBookmark(name,url);
  if(!source){setMessage("Inserisci nome e indirizzo HTTPS di una pagina del progetto, senza credenziali o parametri.");return;}
  if(rows.some(r=>r.url===source.url)){setMessage("Fonte già presente.");return;}
  if(rows.length>=100){setMessage("Limite di 100 fonti raggiunto.");return;}
  if(persist([...rows,source])){setName("");setUrl("");setMessage("Fonte salvata come collegamento esterno.");}
 }
 return <Dialog open={open} onOpenChange={setOpen} trigger={<Button size="sm">Scegli / aggiungi sito</Button>}
  title="Fonti personalizzate giochi" description="Aggiungi pagine di progetti o distributori autorizzati. I siti sono aperti manualmente, non interrogati come motori."
  footer={<Button onClick={()=>setOpen(false)}>Chiudi</Button>}>
  <div className="flex flex-col gap-2">
   <label>Nome <input className={input+" w-full"} maxLength={80} value={name} onChange={e=>setName(e.target.value)}/></label>
   <label>Indirizzo HTTPS <input className={input+" w-full"} type="url" maxLength={2048} placeholder="https://…" value={url} onChange={e=>setUrl(e.target.value)}/></label>
   <Button variant="primary" disabled={!!initial.error||!name.trim()||!url.trim()} onClick={add}>Salva sito</Button>
   {message&&<p role="status">{message}</p>}
   <div className="max-h-60 overflow-y-auto flex flex-col gap-2">
    {rows.map(row=><div key={row.url} className="flex flex-wrap items-center gap-2 border-b border-line-section pb-2">
     <a className="underline flex-1 break-all" href={row.url} target="_blank" rel="noopener noreferrer">{row.name} · {new URL(row.url).hostname}</a>
     <Button size="sm" onClick={()=>{if(persist(rows.filter(r=>r.url!==row.url)))setMessage("Collegamento rimosso.");}}>Rimuovi</Button>
    </div>)}
    {!rows.length&&<p>Nessun sito personalizzato salvato.</p>}
   </div>
  </div>
 </Dialog>;
}
