import {useEffect,useRef,useState} from "react";
import {useNavigate} from "@tanstack/react-router";
import {isTauri} from "@tauri-apps/api/core";
import {Button} from "../../components/Button";
import {currentLibraryBackend} from "./libraryBackend";
import {currentDetailBackend} from "../detail/detailBackend";
import {audioStatus,AUDIO_LABEL} from "./audioAuditModel";
import type {AudioStatus} from "./audioAuditModel";
type Row={id:string;title:string;status:AudioStatus;year:number};
export function AudioAuditPanel(){
 const navigate=useNavigate();const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[rows,setRows]=useState<Row[]>([]),[total,setTotal]=useState(0),[message,setMessage]=useState(""),[filter,setFilter]=useState<AudioStatus|"all">("missing");
 const generation=useRef(0),active=useRef(false);
 useEffect(()=>()=>{generation.current++;active.current=false;},[]);
 async function audit(){
  if(active.current)return;const run=++generation.current;active.current=true;setBusy(true);setRows([]);setTotal(0);setMessage("");
  const found:Row[]=[];let offset=0,errors=0;
  try{while(run===generation.current&&offset<10000){
   const page=await currentLibraryBackend().window({kind:"movies",sort:[{field:"title",descending:false}],search:"",filters:[]},offset,100);
   if(run!==generation.current)return;setTotal(page.total);if(!page.items.length)break;
   for(let i=0;i<page.items.length&&run===generation.current;i+=6){
    const batch=await Promise.all(page.items.slice(i,i+6).map(async p=>{let status:AudioStatus="unknown";try{const d=await currentDetailBackend().movie(p.id);if(d.availability==="online")status=audioStatus(d.videos);}catch{errors++;}return {id:p.id,title:p.title,year:p.year,status};}));
    if(run!==generation.current)return;found.push(...batch);setRows([...found]);
   }
   offset+=page.items.length;if(offset>=page.total)break;
  }if(run===generation.current)setMessage("Controllo completato: "+found.length+" film."+ (errors?" "+errors+" letture non riuscite, classificate da verificare.":"")+(offset>=10000?" Limite di 10.000 film raggiunto.":""));}
  catch{if(run===generation.current)setMessage("Controllo interrotto: risultati parziali.");}
  finally{if(run===generation.current){setBusy(false);active.current=false;}}
 }
 function cancel(){generation.current++;active.current=false;setBusy(false);setMessage("Controllo annullato: risultati parziali.");}
 if(!isTauri())return null;
 const counts={italian:rows.filter(r=>r.status==="italian").length,missing:rows.filter(r=>r.status==="missing").length,unknown:rows.filter(r=>r.status==="unknown").length};
 const shown=rows.filter(r=>filter==="all"||r.status===filter);
 return <section className="mx-6 mb-2 shrink-0 rounded-lg border border-line-section p-2"><div className="flex flex-wrap gap-2 items-center"><Button size="sm" onClick={()=>setOpen(!open)}>{open?"Nascondi controllo audio":"Film senza italiano"}{rows.length?" ("+counts.missing+")":""}</Button>{open&&<><Button size="sm" disabled={busy} onClick={()=>void audit()}>Controlla videoteca</Button>{busy&&<Button size="sm" onClick={cancel}>Annulla</Button>}<span>{rows.length}/{total||"?"} controllati</span></>}</div>{open&&<div className="mt-2"><p className="text-text-muted">Legge le tracce audio già analizzate da MediaInfo, non la lingua originale o i sottotitoli. Le tracce senza lingua e i file offline rimangono da verificare.</p><div className="flex flex-wrap gap-2 my-2">{(["missing","unknown","italian","all"] as const).map(s=><Button key={s} size="sm" variant={filter===s?"primary":"default"} onClick={()=>setFilter(s)}>{s==="all"?"Tutti":AUDIO_LABEL[s]} ({s==="all"?rows.length:counts[s]})</Button>)}</div>{message&&<p role="status">{message}</p>}<div className="max-h-56 overflow-auto">{shown.slice(0,500).map(r=><div key={r.id} className="flex gap-2 justify-between border-b border-line-section py-1"><span>{r.title} {r.year||""} · {AUDIO_LABEL[r.status]}</span><Button size="sm" onClick={()=>void navigate({to:"/movies/$movieId",params:{movieId:r.id}})}>Apri film</Button></div>)}{shown.length>500&&<p>Mostrati i primi 500 risultati.</p>}</div></div>}</section>;
}
