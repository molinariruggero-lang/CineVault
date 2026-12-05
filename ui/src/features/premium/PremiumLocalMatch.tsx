import {useState,useRef,useEffect} from "react";
import {useNavigate} from "@tanstack/react-router";
import {isTauri} from "@tauri-apps/api/core";
import {commands} from "../../bindings";
import {Button} from "../../components/Button";
import {currentLibraryBackend} from "../library/libraryBackend";
import {currentDetailBackend} from "../detail/detailBackend";
import {currentTvBackend} from "../tv/tvBackend";
import {localCandidateNames,localCandidateMatch} from "../control/controlModel";
import type {WatchTitle} from "./premiumWatchlist";
import {localIdentityFromIds,localMatchScope,orderLocalMatches,localAvailabilityLabel,scanLocalCandidates,withLocalLookupSlot,localPresence} from "./premiumLocalIdentity";
import type {LocalIdentity} from "./premiumLocalIdentity";
interface Match{id:string;title:string;year:number;identity:LocalIdentity;availability?:string;}
type Props={item:Pick<WatchTitle,"kind"|"id"|"title"|"originalTitle"|"year">};
export function PremiumLocalMatch(props:Props){return <ScopedLocalMatch key={localMatchScope(props.item)} {...props}/>;}
function ScopedLocalMatch({item}:Props){
 const [rows,setRows]=useState<Match[]|null>(null);const [busy,setBusy]=useState(false);const [status,setStatus]=useState("");const current=useRef(0);const navigate=useNavigate();const anchor=useRef<HTMLDivElement|null>(null);
 const native=isTauri();
 async function search(manual=false){
  const run=++current.current;setBusy(true);setRows(null);setStatus("");
  try{
   await withLocalLookupSlot(async()=>{
    if(run!==current.current)return;
    const candidates:Match[]=[];let partial=false;
    // Direct indexed lookup also works for renamed titles or different translations.
    const result=await commands.premiumLibraryIds(item.kind,item.id);
    if(run!==current.current)return;
    if(result.status==="error")throw Error(result.error.message);
    const ids=[...new Set(result.data)];
    if(ids.length>24)partial=true;
    for(const id of ids.slice(0,24)){
     if(run!==current.current)return;
     try{
      const detail=item.kind==="movie"?await currentDetailBackend().movie(id):await currentTvBackend().show(id);
      const identity=localIdentityFromIds(item.id,detail.ids);
      candidates.push({id,title:detail.title,year:detail.year,identity,availability:detail.availability});
     }catch{partial=true;}
    }
    if(manual){
     const kind=item.kind==="movie"?"movies":"shows";
     const scan=await scanLocalCandidates(localCandidateNames(item.title,item.originalTitle),(name,offset,limit)=>currentLibraryBackend().window({kind,sort:[],search:name,filters:[]},offset,limit),x=>localCandidateMatch(x,item),()=>run!==current.current);
     if(scan.cancelled||run!==current.current)return;
     partial=partial||scan.partial;
     const seen=new Set(candidates.map(x=>x.id));const pending=scan.rows.filter(x=>!seen.has(x.id));
     if(pending.length>12)partial=true;
     for(const row of pending.slice(0,12)){
      if(run!==current.current)return;
      try{const detail=item.kind==="movie"?await currentDetailBackend().movie(row.id):await currentTvBackend().show(row.id);
       candidates.push({id:row.id,title:row.title,year:row.year,identity:localIdentityFromIds(item.id,detail.ids),availability:detail.availability});
      }catch{partial=true;}
     }
    }
    if(run!==current.current)return;
    const valid=orderLocalMatches(candidates);setRows(valid);
    setStatus((partial?"Verifica parziale. ":"")+(valid.length?"Disponibilità secondo la videoteca.":manual?"Nessuna corrispondenza trovata.":"Nessun ID TMDB corrispondente; i file non identificati possono sfuggire."));
   });
  }catch{if(run===current.current)setStatus("Verifica archivio non riuscita. Riprova.");}
  finally{if(run===current.current)setBusy(false);}
 }
 useEffect(()=>{
  if(!native)return;
  let observer:IntersectionObserver|undefined;
  const start=()=>{observer?.disconnect();void search();};
  if(typeof IntersectionObserver!=="undefined"&&anchor.current){
   observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))start();},{rootMargin:"200px"});
   observer.observe(anchor.current);
  }else start();
  return ()=>{observer?.disconnect();current.current++;};
 },[native]);
 if(!native)return null;
 const presence=localPresence(rows??[]);
 return <div ref={anchor} className="flex flex-col gap-1">
  {presence==="online"&&<span className="rounded border border-green-600 bg-green-900/20 px-2 py-1 text-[12px] font-semibold text-ok">✓ {item.kind==="movie"?"Già nella tua videoteca":"Serie nella tua videoteca"}</span>}
  {presence==="offline"&&<span className="rounded border border-amber-600 px-2 py-1 text-[12px] font-semibold">In videoteca · disco scollegato</span>}
  {presence==="unknown"&&<span className="rounded border border-line-section px-2 py-1 text-[12px]">In archivio · disponibilità da verificare</span>}
  {presence==="possible"&&<span className="text-[12px] text-text-muted">Possibile corrispondenza nella videoteca</span>}
  <Button size="sm" disabled={busy} onClick={()=>void search(true)}>{busy?"Verifica locale…":presence==="none"?"Cerca anche per titolo":"Ricontrolla videoteca"}</Button>
  {busy&&<Button size="sm" onClick={()=>{current.current++;setBusy(false);setStatus("Verifica annullata.");}}>Annulla</Button>}
  {status&&<p className="text-[11px] text-text-muted" role="status">{status}</p>}
  {rows?.map(x=><Button key={x.id} size="sm" onClick={()=>{if(item.kind==="movie")void navigate({to:"/movies/$movieId",params:{movieId:x.id}});else void navigate({to:"/tv/$showId",params:{showId:x.id}});}}>{x.identity==="confirmed"?"Apri in videoteca":"Possibile corrispondenza"}: {x.title} {x.year||""} · {localAvailabilityLabel(x.availability,item.kind)}</Button>)}
 </div>;
}
