import type {QbitRow} from "./qbitModel";
export type TransferFilter="all"|"active"|"paused"|"complete"|"problem";
export type TransferSort="name"|"progress"|"speed"|"size";
export const MAX_TRANSFER_SELECTION=100;
export function transferGroup(row:QbitRow):Exclude<TransferFilter,"all">{
 const s=row.state.toLowerCase();
 if(/error|missingfiles|unknown/.test(s)||!s)return "problem";
 if(/paused|stopped/.test(s))return "paused";
 if(row.progress>=1)return "complete";
 return "active";
}
export function visibleTransfers(rows:readonly QbitRow[],category:string,query:string,filter:TransferFilter,sort:TransferSort){
 const q=query.trim().toLocaleLowerCase("it-IT");
 return rows.filter(r=>(!category||r.category===category)&&r.name.toLocaleLowerCase("it-IT").includes(q)&&(filter==="all"||transferGroup(r)===filter)).sort((a,b)=>{
 const delta=sort==="progress"?b.progress-a.progress:sort==="speed"?(b.speed??-1)-(a.speed??-1):sort==="size"?(b.size??-1)-(a.size??-1):0;
 return delta||a.name.localeCompare(b.name,"it")||a.id.localeCompare(b.id);
 });
}
export function selectedVisibleTransfers(rows:readonly QbitRow[],ids:readonly string[]){const chosen=new Set(ids);return rows.filter(r=>chosen.has(r.id)).slice(0,MAX_TRANSFER_SELECTION).map(r=>r.id);}
export function toggleTransfer(ids:readonly string[],id:string){return ids.includes(id)?ids.filter(x=>x!==id):ids.length>=MAX_TRANSFER_SELECTION?[...ids]:[...ids,id];}
export function transferCounts(rows:readonly QbitRow[]){const counts={active:0,paused:0,complete:0,problem:0};for(const r of rows)counts[transferGroup(r)]++;return counts;}
