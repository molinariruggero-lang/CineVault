import {useState,useRef,useEffect} from "react";
import {useNavigate} from "@tanstack/react-router";
import {isTauri} from "@tauri-apps/api/core";
import {Button} from "../../components/Button";
import {currentLibraryBackend} from "../library/libraryBackend";
import {currentDetailBackend} from "../detail/detailBackend";
import {currentTvBackend} from "../tv/tvBackend";
import {localCandidateNames,localCandidateMatch} from "../control/controlModel";
import type {WatchTitle} from "./premiumWatchlist";
import {localIdentityFromIds,localMatchScope,orderLocalMatches,localAvailabilityLabel,scanLocalCandidates} from "./premiumLocalIdentity";
import type {LocalIdentity} from "./premiumLocalIdentity";
interface Match{id:string;title:string;year:number;identity:LocalIdentity;availability?:string;}
type Props={item:Pick<WatchTitle,"kind"|"id"|"title"|"originalTitle"|"year">};
export function PremiumLocalMatch(props:Props){return <ScopedLocalMatch key={localMatchScope(props.item)} {...props}/>;}
function ScopedLocalMatch({item}:Props){
 const [rows,setRows]=useState<Match[]|null>(null);const [busy,setBusy]=useState(false);const [status,setStatus]=useState("");const current=useRef(0);const navigate=useNavigate();
 useEffect(()=>()=>{current.current++;},[]);
 async function search(){const run=++current.current;setBusy(true);setRows(null);setStatus("");try{const kind=item.kind==="movie"?"movies":"shows";const names=localCandidateNames(item.title,item.originalTitle);const scan=await scanLocalCandidates(names,(name,offset,limit)=>currentLibraryBackend().window({kind,sort:[],search:name,filters:[]},offset,limit),x=>localCandidateMatch(x,item),()=>run!==current.current);
 if(scan.cancelled||run!==current.current)return;
 let partial=scan.partial;const candidates:Match[]=scan.rows.map(x=>({id:x.id,title:x.title,year:x.year,identity:"possible"}));if(candidates.length>12)partial=true;for(const match of candidates.slice(0,12)){try{const detail=item.kind==="movie"?await currentDetailBackend().movie(match.id):await currentTvBackend().show(match.id);match.identity=localIdentityFromIds(item.id,detail.ids);match.availability=detail.availability;}catch{partial=true;}if(run!==current.current)return;}
 if(run!==current.current)return;const valid=orderLocalMatches(candidates);setRows(valid);setStatus((partial?"Verifica parziale. ":"")+(valid.length?valid.filter(x=>x.identity==="confirmed").length+" opere confermate per ID TMDB; disponibilità secondo i dati della videoteca, non verifica del disco in tempo reale.":"Nessuna corrispondenza tra i candidati restituiti; non prova l'assenza del file.")+(candidates.length>valid.length?" "+(candidates.length-valid.length)+" candidati con ID incompatibili o non validi esclusi.":""));
 }catch{if(run===current.current)setStatus("Ricerca nella videoteca non riuscita.");}finally{if(run===current.current)setBusy(false);}}
 if(!isTauri())return null;
 return <div className="flex flex-col gap-1"><Button size="sm" disabled={busy} onClick={()=>void search()}>{busy?"Verifica locale…":"Cerca nella mia videoteca"}</Button>{busy&&<Button size="sm" onClick={()=>{current.current++;setBusy(false);setStatus("Verifica annullata.");}}>Annulla</Button>}{status&&<p className="text-[11px] text-text-muted" role="status">{status}</p>}{rows?.map(x=><Button key={x.id} size="sm" onClick={()=>{if(item.kind==="movie")void navigate({to:"/movies/$movieId",params:{movieId:x.id}});else void navigate({to:"/tv/$showId",params:{showId:x.id}});}}>{x.identity==="confirmed"?"ID TMDB confermato":"Possibile corrispondenza"}: {x.title} {x.year||""} · {localAvailabilityLabel(x.availability,item.kind)}</Button>)}</div>;
}
