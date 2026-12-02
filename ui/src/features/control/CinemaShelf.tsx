import {isTauri} from "@tauri-apps/api/core";
import {openEmbedded} from "../playback/embeddedPlayerStore";
import {Button} from "../../components/Button";
import {CachedImage} from "../images/CachedImage";
import {CataloguePoster} from "../torrents/CataloguePoster";
import type {LibraryCard} from "../library/libraryBackend";
export function CinemaShelf({title,items,total,onOpen,onPlay,description}:{title:string;description?:string;items:readonly LibraryCard[];total:number;onOpen:(id:string)=>void;onPlay?:(id:string,title:string)=>void}){
 return <section className="rounded-xl border border-line-section bg-surface-card p-4" aria-label={title}>
 <div className="flex items-center justify-between"><h2 className="text-[18px] font-semibold">{title}</h2><span className="text-text-muted">{total} titoli non visti</span></div>
 <p className="text-text-muted">{description??"Selezione locale per data di aggiunta, non generata da un modello AI."}</p>
 {items.length===0?<p>Nessun titolo da mostrare.</p>:<div className="flex gap-3 overflow-x-auto py-3">{items.map(p=><article key={p.id} className="w-[172px] shrink-0 flex flex-col gap-1"><button type="button" className="text-left dl-cinema-poster" onClick={()=>onOpen(p.id)}>{p.poster?<CachedImage imageKey={p.poster.key} size="grid" alt={p.title} thumbhash={p.poster.thumbhash} ambient={p.poster.ambient} className="aspect-[2/3] rounded"/>:<CataloguePoster url="" title={p.title}/>}<strong className="block break-words">{p.title}</strong></button><span className="text-text-muted">{p.year||"Anno non noto"}{p.resolution?" · "+p.resolution:""}</span>{onPlay&&<Button size="sm" onClick={()=>onPlay(p.id,p.title)}>Riproduci</Button>}{onPlay&&isTauri()&&<Button size="sm" onClick={()=>openEmbedded(p.id,p.title)}>Player integrato</Button>}<Button size="sm" onClick={()=>onOpen(p.id)}>Scheda</Button></article>)}</div>}
 </section>;
}
