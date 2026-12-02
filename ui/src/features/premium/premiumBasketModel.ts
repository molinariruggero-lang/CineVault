import type {DownloadCategory} from "../control/downloadRouting";
import type {TorrentRelease} from "../torrents/torrentBackend";
import type {Handoff} from "../torrents/torrentActions";
export type BasketEntry=Handoff&{id:string};
export const BASKET_LIMIT=100;
export function mergeBasket(previous:readonly BasketEntry[],incoming:readonly BasketEntry[]):BasketEntry[]{
 const map=new Map(previous.map(r=>[r.id,r]));
 for(const r of incoming){if(!r.id||(!r.magnet&&!r.torrentUrl))continue;if(!map.has(r.id)&&map.size>=BASKET_LIMIT)continue;map.set(r.id,{id:r.id,name:r.name,magnet:r.magnet,torrentUrl:r.torrentUrl,...(r.category?{category:r.category}:{})});}
 return [...map.values()];
}
let rows:BasketEntry[]=[];let busy=false;
const listeners=new Set<()=>void>();
function publish(){for(const listener of listeners)listener();}
export function basketSnapshot(){return rows;}
export function basketSubscribe(listener:()=>void){listeners.add(listener);return()=>{listeners.delete(listener);};}
export function basketBusy(){return busy;}
export function setBasketBusy(next:boolean){busy=next;publish();}
export function addBasket(entries:readonly TorrentRelease[],category?:DownloadCategory){if(!busy){rows=mergeBasket(rows,entries.map(r=>({...r,...(category?{category}:{})})));publish();}}
export function removeBasket(ids:readonly string[]){const chosen=new Set(ids);rows=rows.filter(r=>!chosen.has(r.id));publish();}
