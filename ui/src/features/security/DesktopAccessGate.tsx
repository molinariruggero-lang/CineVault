import { invoke,isTauri } from "@tauri-apps/api/core";
import {getCurrentWindow} from "@tauri-apps/api/window";
import {useEffect,useRef,useState} from "react";
import type {ReactNode} from "react";
import {LockKeyhole,Eye,EyeOff} from "lucide-react";
import {Button} from "../../components/Button";
const field="w-full rounded-lg border border-line-section bg-surface-card px-3 py-2 text-text";
type Status="loading"|"error"|"setup"|"locked"|"unlocked";
const messageOf=(e:unknown)=>typeof e==="string"?e:e instanceof Error?e.message:"Operazione non riuscita.";
export async function lockDesktop(){try{await invoke("desktop_access_lock");}finally{window.dispatchEvent(new Event("cinevault:locked"));}}
export function DesktopAccessGate({children}:{children:ReactNode}){
 if(!isTauri())return <>{children}</>;
 return <NativeGate>{children}</NativeGate>;
}
function NativeGate({children}:{children:ReactNode}){
 const [status,setStatus]=useState<Status>("loading");
 const [password,setPassword]=useState("");const [confirm,setConfirm]=useState("");
 const [visible,setVisible]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 const generation=useRef(0);const lastTouch=useRef(0);
 async function refresh(){const id=++generation.current;try{const next=await invoke<Status>("desktop_access_status");if(id===generation.current)setStatus(next);}catch(e){if(id===generation.current){setStatus("error");setError(messageOf(e));}}}
 useEffect(()=>{void refresh();const onLock=()=>{generation.current++;setStatus("locked");setPassword("");setConfirm("");setVisible(false);};window.addEventListener("cinevault:locked",onLock);const timer=window.setInterval(()=>void refresh(),10000);return()=>{generation.current++;window.removeEventListener("cinevault:locked",onLock);window.clearInterval(timer);};},[]);
 useEffect(()=>{if(status!=="unlocked")return;const touch=()=>{const now=Date.now();if(now-lastTouch.current<15000)return;lastTouch.current=now;void invoke("desktop_access_touch").catch(()=>void refresh());};window.addEventListener("pointerdown",touch);window.addEventListener("keydown",touch);window.addEventListener("wheel",touch,{passive:true});return()=>{window.removeEventListener("pointerdown",touch);window.removeEventListener("keydown",touch);window.removeEventListener("wheel",touch);};},[status]);
 async function submit(){setBusy(true);setError("");try{if(status==="setup")await invoke("desktop_access_setup",{password,confirm});else await invoke("desktop_access_unlock",{password});setPassword("");setConfirm("");setVisible(false);await refresh();}catch(e){setError(messageOf(e));setPassword("");setConfirm("");}finally{setBusy(false);}}
 if(status==="unlocked")return <>{children}</>;
 return <main className="flex h-screen flex-col bg-surface-window text-text"><div data-tauri-drag-region className="flex h-10 items-center justify-between px-4"><span>Dr.Lode Videoteca</span><Button variant="ghost" onClick={()=>void getCurrentWindow().close()}>Chiudi</Button></div><div className="flex min-h-0 flex-1 items-center justify-center overflow-auto p-6"><section className="w-full max-w-[420px] rounded-xl border border-line-section bg-surface-card p-6 shadow-lg">
 <LockKeyhole size={32}/><h1 className="my-3 text-[24px] font-semibold">{status==="setup"?"Proteggi Dr.Lode Videoteca":"Accedi a Dr.Lode Videoteca"}</h1>
 {status==="loading"?<p>Controllo protezione locale…</p>:status==="error"?<><p role="alert">{error||"La protezione locale non è leggibile. I dati non sono stati cancellati."}</p><Button onClick={()=>void refresh()}>Riprova</Button></>:<form className="flex flex-col gap-3" onSubmit={e=>{e.preventDefault();void submit();}}>
 <p className="text-text-muted">{status==="setup"?"Crea una password di almeno 12 caratteri. Conservala in un luogo sicuro: non è prevista una procedura automatica di recupero.":"Inserisci la password locale per aprire la videoteca."}</p>
 <label>Password<input autoFocus autoComplete={status==="setup"?"new-password":"current-password"} required maxLength={256} type={visible?"text":"password"} className={field} value={password} onChange={e=>setPassword(e.target.value)}/></label>
 {status==="setup"&&<><span className="text-text-muted">Lunghezza: {Array.from(password).length} / minimo 12</span><label>Conferma password<input autoComplete="new-password" required maxLength={256} type={visible?"text":"password"} className={field} value={confirm} onChange={e=>setConfirm(e.target.value)}/></label></>}
 <Button size="sm" variant="ghost" icon={visible?EyeOff:Eye} onClick={()=>setVisible(v=>!v)}>{visible?"Nascondi password":"Mostra password"}</Button>
 {error&&<p role="alert">{error}</p>}
 <Button variant="primary" type="submit" disabled={busy||!password||(status==="setup"&&(Array.from(password).length<12||password!==confirm))}>{busy?"Verifica…":status==="setup"?"Salva password e accedi":"Accedi"}</Button>
 </form>}<p className="mt-4 text-text-muted text-[11px]">La protezione riguarda l'app desktop, non cifra i file sul disco. L'accesso da browser ha una configurazione separata.</p>
 </section></div></main>;
}
