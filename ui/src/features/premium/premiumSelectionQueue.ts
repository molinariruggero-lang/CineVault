import type {PremiumTorrentItem} from "./premiumTorrentSearch";
export const MAX_PREMIUM_SELECTION=100;
export function queueKey(p:PremiumTorrentItem){return p.kind+"|"+p.id;}
export function togglePremiumSelection(rows:readonly PremiumTorrentItem[],item:PremiumTorrentItem):PremiumTorrentItem[]{
 const key=queueKey(item);if(rows.some(r=>queueKey(r)===key))return rows.filter(r=>queueKey(r)!==key);
 if(rows.length>=MAX_PREMIUM_SELECTION)return [...rows];
 return [...rows,{kind:item.kind,id:item.id,title:item.title,year:item.year}];
}
export function addPremiumSelection(rows:readonly PremiumTorrentItem[],items:readonly PremiumTorrentItem[]):PremiumTorrentItem[]{
 const next=[...rows],keys=new Set(rows.map(queueKey));
 for(const item of items){if(next.length>=MAX_PREMIUM_SELECTION)break;if(!keys.has(queueKey(item))){next.push({kind:item.kind,id:item.id,title:item.title,year:item.year});keys.add(queueKey(item));}}
 return next;
}
let queue:PremiumTorrentItem[]=[];
export function getPremiumQueue(){return queue;}
export function savePremiumQueue(next:PremiumTorrentItem[]){queue=next;}
