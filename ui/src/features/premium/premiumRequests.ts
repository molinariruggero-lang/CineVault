import type {PremiumItem,Provider,ServiceKey,Monetization} from "./premiumModel";
import {verifyCatalogueService,premiumKey} from "./premiumModel";
import {providersUrl} from "../torrents/catalogueDetailsModel";
export function premiumNativeRequest(url:URL){
 if(url.origin!=="https://api.themoviedb.org"||!url.pathname.startsWith("/3/"))throw Error("Richiesta metadata non consentita.");
 const params:string[][]=[];url.searchParams.forEach((v,k)=>params.push([k,v]));
 return {endpoint:url.pathname.slice(3),params};
}
export async function verifyPremiumCandidates(candidates:readonly PremiumItem[],providers:readonly Provider[],keys:readonly ServiceKey[],mode:Monetization,request:(url:URL,signal:AbortSignal)=>Promise<unknown>,signal:AbortSignal){
 const unique=[...new Map(candidates.map(p=>[premiumKey(p),p])).values()];
 const items:PremiumItem[]=[];let excluded=0,errors=0;
 for(let i=0;i<unique.length;i+=4){
  if(signal.aborted)throw Error("Ricerca annullata.");
  const batch=await Promise.all(unique.slice(i,i+4).map(async p=>{
   try{
    const raw=await request(providersUrl(p.kind,p.item.id),signal);
    const verified=verifyCatalogueService(p,raw,providers,keys,mode);
    if(!verified)excluded++;
    return verified;
   }catch{errors++;return null;}
  }));
  if(signal.aborted)throw Error("Ricerca annullata.");
  for(const p of batch)if(p)items.push(p);
 }
 return {items,excluded,errors};
}
