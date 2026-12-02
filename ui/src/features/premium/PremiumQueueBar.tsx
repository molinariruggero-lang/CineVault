import {useState} from "react";
import {useNavigate} from "@tanstack/react-router";
import {Button} from "../../components/Button";
import {getPremiumQueue,savePremiumQueue,queueKey} from "./premiumSelectionQueue";
import {premiumTorrentSearch} from "./premiumTorrentSearch";
export function PremiumQueueBar({title}:{title?:string|undefined}){
 const navigate=useNavigate();const [queue,setQueue]=useState(getPremiumQueue);
 if(!queue.length)return null;
 const index=queue.findIndex(q=>premiumTorrentSearch(q).title===title);
 const next=queue[index+1];const previous=index>0?queue[index-1]:undefined;
 const current=index>=0?queue[index]:undefined;
 function remove(){if(!current)return;const rows=queue.filter(q=>queueKey(q)!==queueKey(current));savePremiumQueue(rows);setQueue(rows);const target=rows[Math.min(index,rows.length-1)];if(target)void navigate({to:"/torrents",search:premiumTorrentSearch(target)});else void navigate({to:"/premium"});}
 return <div className="flex flex-wrap gap-2 items-center border border-line-section rounded p-2"><strong>Coda On Demand · {queue.length} titoli</strong>{current&&<span>{index+1}/{queue.length} · {current.title}</span>}<Button size="sm" disabled={!previous} onClick={()=>{if(previous)void navigate({to:"/torrents",search:premiumTorrentSearch(previous)});}}>Precedente</Button><Button size="sm" disabled={!next} onClick={()=>{if(next)void navigate({to:"/torrents",search:premiumTorrentSearch(next)});}}>Successivo</Button><Button size="sm" disabled={!current} onClick={remove}>Rimuovi dalla coda</Button><Button size="sm" onClick={()=>void navigate({to:"/premium"})}>Torna al catalogo</Button></div>;
}
