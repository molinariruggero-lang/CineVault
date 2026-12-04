import type {PremiumTorrentItem} from "./premiumTorrentSearch";
import type {DownloadCategory} from "../control/downloadRouting";
export interface ReviewedResource {
 kind:PremiumTorrentItem["kind"];id:number;year:string;name:string;magnet:string;
 rights:"public-domain"|"CC0-1.0"|"CC-BY-4.0"|"CC-BY-SA-4.0"|"publisher-permission";
 evidence:string;
}
// Only maintainer-reviewed rights evidence and exact TMDB identity may enter this registry.
// Do not populate from generic search results or streaming subscriptions.
export const REVIEWED_RESOURCES:readonly ReviewedResource[]=[];
export const MAX_AUTHORIZED_BATCH=100;
export function resourceHash(magnet:string):string|null{
 try{
  if(magnet.length>16384||/[\u0000-\u001f\u007f]/.test(magnet))return null;
  const u=new URL(magnet);
  if(u.protocol!=="magnet:")return null;
  const xt=u.searchParams.getAll("xt");
  if(xt.length!==1)return null;
  const match=/^urn:btih:([a-f0-9]{40})$/i.exec(xt[0]??"");
  return match?match[1]!.toLowerCase():null;
 }catch{return null;}
}
/** Check exact identity and the shape of the evidence URL; rights still require human review. */
export function reviewedResourceHash(title:PremiumTorrentItem,r:ReviewedResource):string|null{
 if(r.kind!==title.kind||r.id!==title.id||!title.year||r.year!==title.year||!r.name.trim()||!["public-domain","CC0-1.0","CC-BY-4.0","CC-BY-SA-4.0","publisher-permission"].includes(r.rights))return null;
 try{const u=new URL(r.evidence);if(u.protocol!=="https:"||!u.hostname||u.username||u.password)return null;}catch{return null;}
 return resourceHash(r.magnet);
}
export type PlannedResource={title:PremiumTorrentItem;resource:ReviewedResource;hash:string;category:DownloadCategory};
export function planAuthorized(titles:readonly PremiumTorrentItem[],registry:readonly ReviewedResource[],all=false){
 const rows:PlannedResource[]=[];const missing:PremiumTorrentItem[]=[];const duplicates:PremiumTorrentItem[]=[];const limited:PremiumTorrentItem[]=[];const seen=new Set<string>();const identities=new Set<string>();
 for(const title of titles.slice(0,MAX_AUTHORIZED_BATCH)){
  const key=title.kind+"|"+title.id;
  if(identities.has(key))continue;identities.add(key);
  const matches=registry.flatMap(r=>{
   const hash=reviewedResourceHash(title,r);return hash?[{resource:r,hash}]:[];
  });
  if(!matches.length){missing.push(title);continue;}
  let added=false,limitReached=false;
  for(const m of matches){
   if(seen.has(m.hash))continue;
   if(rows.length>=MAX_AUTHORIZED_BATCH){limitReached=true;break;}
   seen.add(m.hash);rows.push({title,...m,category:title.kind==="movie"?"Film":"Serie TV"});added=true;
   if(!all)break;
  }
  if(limitReached)limited.push(title);else if(!added)duplicates.push(title);
 }
 return {rows,missing,duplicates,limited};
}
export type TransferResult={row:PlannedResource;state:"sent"|"duplicate"|"failed"|"cancelled";error?:string};
export function summarizeAuthorized(results:readonly TransferResult[]){
 const counts={sent:0,duplicate:0,failed:0,cancelled:0};
 for(const r of results)counts[r.state]++;
 return counts;
}
export async function sendAuthorized(rows:readonly PlannedResource[],existing:ReadonlySet<string>,send:(category:DownloadCategory,magnet:string)=>Promise<boolean>,cancelled:()=>boolean,onProgress?:(done:number,total:number)=>void):Promise<TransferResult[]>{
 const results:TransferResult[]=[];const seen=new Set([...existing].map(h=>h.toLowerCase()));
 const total=Math.min(rows.length,MAX_AUTHORIZED_BATCH);
 function record(result:TransferResult){results.push(result);onProgress?.(results.length,total);}
 for(const row of rows.slice(0,MAX_AUTHORIZED_BATCH)){
  if(cancelled()){record({row,state:"cancelled"});continue;}
  if(seen.has(row.hash)){record({row,state:"duplicate"});continue;}
  try{if(reviewedResourceHash(row.title,row.resource)!==row.hash||row.category!==(row.title.kind==="movie"?"Film":"Serie TV"))throw Error("Identità, autorizzazione o destinazione risorsa non valida.");seen.add(row.hash);if(!await send(row.category,row.resource.magnet))throw Error("Destinazioni qBittorrent non configurate.");}
  catch(e){record({row,state:"failed",error:e instanceof Error?e.message:String(e)});continue;}
  record({row,state:"sent"});
 }
 return results;
}
