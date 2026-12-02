import {useEffect,useRef,useState} from "react";
import {Button} from "../../components/Button";
import {Dialog} from "../../components/Dialog";
import {resolvePremiumSynopsis} from "./premiumSynopsis";
import type {PremiumSynopsisItem,SynopsisRequest} from "./premiumSynopsis";

export function PremiumTitleActions({item,request}:{item:PremiumSynopsisItem;request:SynopsisRequest}){
 const [open,setOpen]=useState(false);
 const [plot,setPlot]=useState(item.overview?.trim()??"");
 const [loaded,setLoaded]=useState(Boolean(item.overview?.trim()));
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [copy,setCopy]=useState("");
 const [manual,setManual]=useState("");
 const active=useRef<AbortController|null>(null);
 const manualRef=useRef<HTMLInputElement|null>(null);

 useEffect(()=>()=>{active.current?.abort();active.current=null;},[]);
 useEffect(()=>{if(manual){manualRef.current?.focus();manualRef.current?.select();}},[manual]);

 async function load(){
  active.current?.abort();
  const controller=new AbortController();active.current=controller;
  setBusy(true);setError("");
  const timeout=window.setTimeout(()=>controller.abort(),30000);
  try{
   const value=await resolvePremiumSynopsis(item,request,controller.signal);
   if(active.current===controller&&!controller.signal.aborted){setPlot(value);setLoaded(true);}
  }catch{
   if(active.current===controller)setError(controller.signal.aborted?"Tempo di attesa esaurito.":"Impossibile recuperare la trama da TMDB.");
  }finally{
   window.clearTimeout(timeout);
   if(active.current===controller){if(controller.signal.aborted)setError("Tempo di attesa esaurito.");setBusy(false);active.current=null;}
  }
 }
 function toggle(next:boolean){
  setOpen(next);
  if(next&&!loaded&&!busy)void load();
  if(!next){active.current?.abort();active.current=null;setBusy(false);}
 }
 async function copyTitle(title:string){
  setManual("");setCopy("");
  try{
   await navigator.clipboard.writeText(title);setCopy("Titolo copiato.");
  }catch{
   setManual(title);setCopy("Copia manualmente il titolo selezionato con Ctrl+C.");
  }
 }
 return <div className="flex flex-col gap-1">
  <Button size="sm" onClick={()=>void copyTitle(item.title)}>Copia titolo</Button>
  {item.originalTitle&&item.originalTitle!==item.title&&<Button size="sm" variant="ghost" onClick={()=>void copyTitle(item.originalTitle)}>Copia titolo originale</Button>}
  {copy&&<span role="status" className="text-text-muted">{copy}</span>}
  {manual&&<input ref={manualRef} aria-label="Titolo da copiare" readOnly value={manual} className="w-full min-w-0 select-text rounded border border-line-section bg-surface-card p-1" onFocus={e=>e.currentTarget.select()}/>}
  <Dialog open={open} onOpenChange={toggle} trigger={<Button size="sm">Leggi trama</Button>} title={item.title} description={item.year?"Trama · "+item.year:"Trama"} className="w-[580px]" footer={<Button onClick={()=>toggle(false)}>Chiudi</Button>}>
   <div className="max-h-[55vh] overflow-y-auto select-text whitespace-pre-wrap break-words">
    {busy?<p role="status">Caricamento trama…</p>:error?<div role="alert">{error} <Button size="sm" onClick={()=>void load()}>Riprova</Button></div>:<p>{plot||"Trama in italiano non disponibile su TMDB."}</p>}
   </div>
  </Dialog>
 </div>;
}
