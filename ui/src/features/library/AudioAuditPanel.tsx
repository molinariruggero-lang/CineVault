import {useEffect,useMemo,useRef,useState} from "react";
import {useNavigate} from "@tanstack/react-router";
import {isTauri} from "@tauri-apps/api/core";
import {Button} from "../../components/Button";
import {currentLibraryBackend} from "./libraryBackend";
import {currentDetailBackend} from "../detail/detailBackend";
import {audioStatus,AUDIO_LABEL} from "./audioAuditModel";
import type {AudioStatus} from "./audioAuditModel";
import {auditCounts,auditPage,matchesAudit,sortAudit,auditCoverage,AUDIT_REASON_LABEL,auditCompletion} from "./smartAuditModel";
import type {AuditRow,AuditFilter,AuditSort,AuditReason} from "./smartAuditModel";
const labels:Record<AuditFilter,string>={...AUDIO_LABEL,...AUDIT_REASON_LABEL,all:"Tutti",duplicates:"Copie multiple","quality-unknown":"Qualità ignota",hdr:"HDR","4k":"4K"};
export function AudioAuditPanel(){
 const navigate=useNavigate();
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[rows,setRows]=useState<AuditRow[]>([]),[total,setTotal]=useState(0),[message,setMessage]=useState(""),[filter,setFilter]=useState<AuditFilter>("missing"),[search,setSearch]=useState(""),[page,setPage]=useState(0);
 const [sort,setSort]=useState<AuditSort>("title");
 const generation=useRef(0),active=useRef(false);
 useEffect(()=>()=>{generation.current++;active.current=false;},[]);
 async function audit(){
  if(active.current)return;const run=++generation.current;active.current=true;setBusy(true);setRows([]);setTotal(0);setMessage("");setPage(0);
  const found:AuditRow[]=[];const seen=new Set<string>();let offset=0,errors=0,lastTotal=0;
  try{while(run===generation.current&&offset<10000){
   const result=await currentLibraryBackend().window({kind:"movies",sort:[{field:"title",descending:false}],search:"",filters:[]},offset,100);
   if(run!==generation.current)return;lastTotal=result.total;setTotal(lastTotal);if(!result.items.length)break;
   const items=result.items.filter(p=>{if(seen.has(p.id))return false;seen.add(p.id);return true;});
   for(let i=0;i<items.length&&run===generation.current;i+=6){
    const batch=await Promise.all(items.slice(i,i+6).map(async p=>{let status:AudioStatus="unknown",reason:AuditReason|undefined;try{const d=await currentDetailBackend().movie(p.id);if(d.availability==="online"){status=audioStatus(d.videos);if(status==="unknown")reason="metadata-unknown";}else reason="offline";}catch{errors++;reason="read-error";}return {id:p.id,title:p.title,year:p.year,status,reason,resolution:p.resolution,hdr:p.hdr,copies:p.copies_total};}));
    if(run!==generation.current)return;found.push(...batch);setRows([...found]);
   }
   offset+=result.items.length;if(offset>=result.total)break;
  }if(run===generation.current)setMessage((auditCompletion(found.length,lastTotal,offset>=10000&&found.length!==lastTotal)?"Controllo terminato: ":"Controllo parziale: ")+found.length+" film."+(errors?" "+errors+" letture non riuscite, classificate da verificare.":"")+(offset>=10000?" Limite di 10.000 film raggiunto.":""));
  }catch{if(run===generation.current)setMessage("Controllo interrotto: risultati parziali.");}
  finally{if(run===generation.current){setBusy(false);active.current=false;}}
 }
 function cancel(){generation.current++;active.current=false;setBusy(false);setMessage("Controllo annullato: risultati parziali.");}
 const counts=useMemo(()=>auditCounts(rows),[rows]);
 const shown=useMemo(()=>sortAudit(rows.filter(r=>matchesAudit(r,filter,search)),sort),[rows,filter,search,sort]);
 const coverage=auditCoverage(rows.length,total);
 const paged=auditPage(shown,page);
 if(!isTauri())return null;
 return <section className="dl-cinema-shelf mx-6 mb-2 shrink-0 rounded-xl border border-line-section p-3"><div className="flex flex-wrap gap-2 items-center"><Button size="sm" onClick={()=>setOpen(!open)}>{open?"Nascondi analisi":"Analisi intelligente videoteca"}{rows.length?" ("+counts.missing+" senza italiano)":""}</Button>{open&&<><Button size="sm" disabled={busy} onClick={()=>void audit()}>Controlla videoteca</Button>{busy&&<Button size="sm" onClick={cancel}>Annulla</Button>}<span>{rows.length}/{total||"?"} controllati{coverage!==null?" · "+coverage+"%":""}</span>{coverage!==null&&<progress value={coverage} max={100} aria-label="Copertura analisi"/>}</>}</div>{open&&<div className="mt-2"><div className="grid gap-2 grid-cols-[repeat(auto-fit,minmax(130px,1fr))] mb-3">{(["italian","missing","unknown"] as const).map(s=><div key={s} className="rounded-lg border border-line-section bg-surface-card p-3"><strong className="block text-2xl tabular-nums">{counts[s]}</strong><span>{labels[s]}</span></div>)}</div><p className="text-text-muted">Analisi in sola lettura dei dati MediaInfo e del catalogo. File offline e tracce sconosciute restano da verificare. Copie multiple: gruppi già riconosciuti, nessuna cancellazione automatica.</p><div className="flex flex-wrap gap-2 my-2">{(Object.keys(labels) as AuditFilter[]).map(s=><Button key={s} size="sm" variant={filter===s?"primary":"default"} aria-pressed={filter===s} onClick={()=>{setFilter(s);setPage(0);}}>{labels[s]} ({counts[s]})</Button>)}</div><input aria-label="Cerca nei risultati" placeholder="Cerca parole del titolo e anno" value={search} onChange={e=>{setSearch(e.target.value);setPage(0);}} className="rounded border border-line-section bg-surface-card p-2 text-text w-full"/><label className="flex gap-2 items-center my-2">Ordina risultati <select className="rounded border border-line-section bg-surface-card p-1" value={sort} onChange={e=>{setSort(e.target.value as AuditSort);setPage(0);}}><option value="title">Titolo</option><option value="year">Anno più recente</option><option value="copies">Numero di copie</option></select></label>{message&&<p role="status">{message}</p>}<div className="max-h-56 overflow-auto">{paged.items.map(r=><div key={r.id} className="flex gap-2 justify-between border-b border-line-section py-1"><span>{r.title} {r.year||""} · {AUDIO_LABEL[r.status]}{r.reason?" · "+AUDIT_REASON_LABEL[r.reason]:""} · {r.resolution||"Qualità ignota"}{r.hdr?" · "+r.hdr:""}{r.copies>1?" · "+r.copies+" copie":""}</span><Button size="sm" onClick={()=>void navigate({to:"/movies/$movieId",params:{movieId:r.id}})}>Apri film</Button></div>)}{!shown.length&&rows.length>0&&<p>Nessun risultato per questi filtri.</p>}</div><div className="flex items-center gap-2 mt-2"><Button size="sm" disabled={paged.index===0} onClick={()=>setPage(paged.index-1)}>Precedente</Button><span>{shown.length} risultati · Pagina {paged.index+1}/{paged.pages}</span><Button size="sm" disabled={paged.index+1>=paged.pages} onClick={()=>setPage(paged.index+1)}>Successiva</Button></div></div>}</section>;
}
