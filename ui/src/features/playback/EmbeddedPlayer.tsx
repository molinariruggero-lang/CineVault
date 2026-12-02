import {useEffect,useRef,useState} from "react";
import {convertFileSrc,invoke} from "@tauri-apps/api/core";
import {Button} from "../../components/Button";
import {useEmbeddedPlayer,resumeKey,validResume} from "./embeddedPlayerStore";
import {playTitle} from "./usePlay";
export function EmbeddedPlayer(){
 const current=useEmbeddedPlayer(s=>s.current),close=useEmbeddedPlayer(s=>s.close);
 return current?<Player key={current.id} id={current.id} title={current.title} close={close}/>:null;
}
function Player({id,title,close}:{id:string;title:string;close:()=>void}){
 const [paths,setPaths]=useState<string[]>([]),[part,setPart]=useState(0),[error,setError]=useState(""),[busy,setBusy]=useState(true);
 const video=useRef<HTMLVideoElement>(null),last=useRef(0);
 useEffect(()=>{let alive=true;invoke<string[]>("embedded_media",{id}).then(p=>{if(alive){setPaths(p);if(!p.length)setError("Nessun video disponibile.");}}).catch(e=>{if(alive)setError(typeof e==="string"?e:"Video non disponibile.");}).finally(()=>{if(alive)setBusy(false);});return()=>{alive=false;};},[id]);
 function save(force=false){const v=video.current;if(!v||!Number.isFinite(v.currentTime))return;if(!force&&Date.now()-last.current<5000)return;last.current=Date.now();try{localStorage.setItem(resumeKey(id,part),String(v.currentTime));}catch{/* optional */}}
 function exit(){save(true);close();}
 useEffect(()=>{function esc(e:KeyboardEvent){if(e.key==="Escape"&&!document.fullscreenElement){e.preventDefault();exit();}}window.addEventListener("keydown",esc);return()=>window.removeEventListener("keydown",esc);},[part]);
 const path=paths[part];
 return <div role="dialog" aria-modal="true" aria-label="Player integrato" className="fixed inset-0 z-[100] bg-black/95 flex flex-col gap-3 p-5 text-white"><header className="flex items-center justify-between gap-3"><h2 className="font-semibold text-xl">{title}</h2><div className="flex gap-2"><Button onClick={()=>{exit();void playTitle(id,title);}}>Player esterno</Button><Button onClick={exit}>Chiudi</Button></div></header>{busy&&<p role="status">Apertura video…</p>}{error&&<p role="alert">{error} Prova il player esterno per codec, audio multiplo o sottotitoli non supportati.</p>}{path&&<video key={path} ref={video} className="min-h-0 flex-1 w-full bg-black" src={convertFileSrc(path)} controls autoPlay playsInline onLoadedMetadata={()=>{const v=video.current;if(v){try{v.currentTime=validResume(localStorage.getItem(resumeKey(id,part)),v.duration);}catch{/* optional */}}}} onTimeUpdate={()=>save()} onPause={()=>save(true)} onError={()=>setError("Il codec non è riproducibile nel motore video di Windows.")} onEnded={()=>{try{localStorage.removeItem(resumeKey(id,part));}catch{/* optional */}if(part+1<paths.length){setPart(part+1);setError("");}}}/>}<footer className="flex gap-2 items-center">{paths.length>1&&paths.map((_,i)=><Button key={i} size="sm" disabled={i===part} onClick={()=>{save(true);setError("");setPart(i);}}>Parte {i+1}</Button>)}<span>Posizione salvata localmente · riproduzione HTML5</span></footer></div>;
}
