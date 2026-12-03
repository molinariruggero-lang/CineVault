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
export type PlannedResource={title:PremiumTorrentItem;resource:ReviewedResource;hash:string;category:DownloadCategory};
export function planAuthorized(titles:readonly PremiumTorrentItem[],registry:readonly ReviewedResource[],all=false){
 const rows:PlannedResource[]=[];const missing:PremiumTorrentItem[]=[];const duplicates:PremiumTorrentItem[]=[];const seen=new Set<string>();const identities=new Set<string>();
 for(const title of titles.slice(0,MAX_AUTHORIZED_BATCH)){
  const key=title.kind+"|"+title.id;
  if(identities.has(key))continue;identities.add(key);
  const matches=registry.flatMap(r=>{
   if(r.kind!==title.kind||r.id!==title.id||!title.year||r.year!==title.year||!r.name.trim()||!["public-domain","CC0-1.0","CC-BY-4.0","CC-BY-SA-4.0","publisher-permission"].includes(r.rights))return [];
   try{if(new URL(r.evidence).protocol!=="https:")return [];}catch{return [];}
   const hash=resourceHash(r.magnet);return hash?[{resource:r,hash}]:[];
  });
  if(!matches.length){missing.push(title);continue;}
  let added=false;
  for(const m of matches){
   if(seen.has(m.hash))continue;
   if(rows.length>=MAX_AUTHORIZED_BATCH)break;
   seen.add(m.hash);rows.push({title,...m,category:title.kind==="movie"?"Film":"Serie TV"});added=true;
   if(!all)break;
  }
  if(!added)duplicates.push(title);
 }
 return {rows,missing,duplicates};
}
export type TransferResult={row:PlannedResource;state:"sent"|"duplicate"|"failed"|"cancelled";error?:string};
export async function sendAuthorized(rows:readonly PlannedResource[],existing:ReadonlySet<string>,send:(category:DownloadCategory,magnet:string)=>Promise<boolean>,cancelled:()=>boolean):Promise<TransferResult[]>{
 const results:TransferResult[]=[];const seen=new Set([...existing].map(h=>h.toLowerCase()));
 for(const row of rows.slice(0,MAX_AUTHORIZED_BATCH)){
  if(cancelled()){results.push({row,state:"cancelled"});continue;}
  if(seen.has(row.hash)){results.push({row,state:"duplicate"});continue;}
  try{if(resourceHash(row.resource.magnet)!==row.hash)throw Error("Identità risorsa non valida.");seen.add(row.hash);if(!await send(row.category,row.resource.magnet))throw Error("Destinazioni qBittorrent non configurate.");results.push({row,state:"sent"});}
  catch(e){results.push({row,state:"failed",error:e instanceof Error?e.message:String(e)});}
 }
 return results;
}
