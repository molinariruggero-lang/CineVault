import {useEffect,useRef,useState} from "react";
import {cinemaRailState,cinemaRailStep,cinemaRailKeyboard} from "./cinemaRail";
import {isTauri} from "@tauri-apps/api/core";
import {openEmbedded} from "../playback/embeddedPlayerStore";
import {Button} from "../../components/Button";
import {CachedImage} from "../images/CachedImage";
import {CataloguePoster} from "../torrents/CataloguePoster";
import type {LibraryCard} from "../library/libraryBackend";
export function CinemaShelf({title,items,total,onOpen,onPlay,description}:{title:string;description?:string;items:readonly LibraryCard[];total:number;onOpen:(id:string)=>void;onPlay?:(id:string,title:string)=>void}){
 const rail=useRef<HTMLDivElement>(null);
 const [edges,setEdges]=useState({previous:false,next:false});
 function update(){const el=rail.current;const next=el?cinemaRailState(el.scrollLeft,el.clientWidth,el.scrollWidth):{previous:false,next:false};setEdges(old=>old.previous===next.previous&&old.next===next.next?old:next);}
 useEffect(()=>{
  const el=rail.current;update();if(!el)return;
  const observer=typeof ResizeObserver==="undefined"?null:new ResizeObserver(update);
  observer?.observe(el);window.addEventListener("resize",update);
  return()=>{observer?.disconnect();window.removeEventListener("resize",update);};
 },[items.length]);
 function motion():ScrollBehavior{return typeof window.matchMedia==="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth";}
 function scroll(direction:number){const el=rail.current;if(el)el.scrollBy({left:direction*cinemaRailStep(el.clientWidth),behavior:motion()});}
 return <section className="dl-cinema-shelf" aria-label={title}>
 <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-[20px] font-semibold">{title}</h2><div className="flex flex-wrap gap-2 items-center"><span className="text-text-muted">{total} titoli non visti · {items.length} mostrati</span><Button size="sm" aria-label={title+": precedenti"} disabled={!edges.previous} onClick={()=>scroll(-1)}>‹ Precedenti</Button><Button size="sm" aria-label={title+": successivi"} disabled={!edges.next} onClick={()=>scroll(1)}>Successivi ›</Button></div></div>
 <p className="text-text-muted">{description??"Selezione locale per data di aggiunta, non generata da un modello AI."}</p>
 {items.length===0?<p>Nessun titolo da mostrare.</p>:<div ref={rail} onScroll={update} onKeyDown={e=>{if(e.target!==e.currentTarget||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;const el=e.currentTarget;const left=cinemaRailKeyboard(e.key,el.clientWidth,el.scrollWidth,el.scrollLeft);if(left!==null){e.preventDefault();el.scrollTo({left,behavior:motion()});}}} tabIndex={0} role="group" aria-label={title+": titoli, usa le frecce orizzontali, Home e Fine per scorrere"} className="dl-cinema-rail flex gap-4 overflow-x-auto py-3">{items.map(p=><article key={p.id} className="w-[clamp(145px,16vw,196px)] shrink-0 flex flex-col gap-1"><button type="button" className="text-left dl-cinema-poster" onClick={()=>onOpen(p.id)}>{p.poster?<CachedImage imageKey={p.poster.key} size="grid" alt={p.title} thumbhash={p.poster.thumbhash} ambient={p.poster.ambient} className="aspect-[2/3] rounded"/>:<CataloguePoster url="" title={p.title}/>}<strong className="block break-words">{p.title}</strong></button><span className="text-text-muted">{p.year||"Anno non noto"}{p.resolution?" · "+p.resolution:""}{p.hdr?" · "+p.hdr:""}</span>{onPlay&&<Button size="sm" onClick={()=>onPlay(p.id,p.title)}>Riproduci</Button>}{onPlay&&isTauri()&&<Button size="sm" onClick={()=>openEmbedded(p.id,p.title)}>Player integrato</Button>}<Button size="sm" onClick={()=>onOpen(p.id)}>Scheda</Button></article>)}</div>}
 </section>;
}
