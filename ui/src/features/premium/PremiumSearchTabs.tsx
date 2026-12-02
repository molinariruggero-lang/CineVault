import {useMemo,useState} from "react";
import {useNavigate} from "@tanstack/react-router";
import {Button} from "../../components/Button";
import {ReleaseTable} from "../torrents/ReleaseTable";
import {useReleaseSearch} from "../torrents/useReleaseSearch";
import {useRememberedSort} from "../torrents/releaseSort";
import {SeriesPackPanel} from "../torrents/SeriesPackPanel";
import {PremiumTransferBasket} from "./PremiumTransferBasket";
import {getPremiumQueue,queueKey,savePremiumQueue} from "./premiumSelectionQueue";
import type {PremiumTorrentItem} from "./premiumTorrentSearch";
import {premiumTorrentSearch} from "./premiumTorrentSearch";
function SearchTab({item,visible,enabled}:{item:PremiumTorrentItem;visible:boolean;enabled:boolean}){
 const target=useMemo(()=>enabled?{kind:item.kind==="tv"?"show" as const:"movie" as const,tmdbId:item.id}:null,[enabled,item.kind,item.id]);
 const releases=useReleaseSearch(target);const [sort,setSort]=useRememberedSort();const [filter,setFilter]=useState("");
 const matching=useMemo(()=>releases.releases.filter(r=>r.matching),[releases.releases]);
 const shown=useMemo(()=>matching.filter(r=>r.name.toLowerCase().includes(filter.toLowerCase().trim())),[matching,filter]);
 return <section hidden={!visible} className={visible?"flex min-h-0 flex-1 flex-col gap-2":"hidden"}><h2 className="font-semibold text-[18px]">{item.title} · {item.year}</h2><div className="flex flex-wrap gap-2 items-center"><span role="status">{releases.searching?"Ricerca in corso…":matching.length+" risultati"}</span><input aria-label="Filtra risultati" placeholder="Filtra risultati" className="rounded border border-line-section bg-surface-card px-2 py-1" value={filter} onChange={e=>setFilter(e.target.value)}/><Button size="sm" onClick={releases.restart}>Ripeti ricerca</Button>{item.kind==="tv"&&<SeriesPackPanel tmdbId={item.id} releases={matching} searching={releases.searching}/>}</div><ReleaseTable downloadCategory={item.kind==="tv"?"Serie TV":"Film"} releases={shown} sources={releases.sources} owned={null} sort={sort} onSort={setSort}/></section>;
}
export function PremiumSearchTabs({title}:{title:string|undefined}){
 const navigate=useNavigate();const [rows,setRows]=useState(getPremiumQueue);
 const [active,setActive]=useState(()=>queueKey(rows.find(q=>premiumTorrentSearch(q).title===title)??rows[0]!));
 const [opened,setOpened]=useState(()=>new Set([...rows.slice(0,3).map(queueKey),active]));
 function open(id:string){setActive(id);setOpened(old=>new Set([...old,id]));}
 function close(id:string){const next=rows.filter(q=>queueKey(q)!==id);savePremiumQueue(next);setRows(next);if(!next.length){void navigate({to:"/premium"});return;}if(active===id)open(queueKey(next[0]!));}
 return <section className="flex min-h-0 h-full flex-col gap-3 p-4"><div className="flex flex-wrap gap-2 items-center"><Button onClick={()=>void navigate({to:"/premium"})}>Torna a On Demand</Button><PremiumTransferBasket/><span>{rows.length} schede · prime tre ricerche avviate</span></div><div role="tablist" aria-label="Ricerche On Demand" className="flex flex-wrap gap-2">{rows.map(item=>{const key=queueKey(item);return <div key={key} className="flex rounded border border-line-section"><button type="button" role="tab" aria-selected={active===key} className={"px-3 py-2 "+(active===key?"bg-surface-active font-semibold":"")} onClick={()=>open(key)}>{item.title}</button><Button size="sm" onClick={()=>close(key)}>×</Button></div>;})}</div>{rows.filter(item=>opened.has(queueKey(item))).map(item=><SearchTab key={queueKey(item)} item={item} visible={active===queueKey(item)} enabled/>)}<p className="text-text-muted">Risultati indipendenti per ogni scheda. Nessun trasferimento automatico; verifica i diritti di distribuzione.</p></section>;
}
