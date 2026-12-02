import {decodeDetail,detailUrl} from "../torrents/catalogueDetailsModel";
import type {MediaType} from "../torrents/tmdbCatalogueModel";

export interface PremiumSynopsisItem {
 kind:MediaType; id:number; title:string; originalTitle:string; year:string; overview?:string;
}
export type SynopsisRequest=(url:URL,signal:AbortSignal)=>Promise<unknown>;

export async function resolvePremiumSynopsis(item:PremiumSynopsisItem,request:SynopsisRequest,signal:AbortSignal):Promise<string>{
 if(signal.aborted)throw Error("Richiesta annullata.");
 const cached=item.overview?.trim();
 if(cached)return cached;
 const raw=await request(detailUrl(item.kind,item.id),signal);
 if(signal.aborted)throw Error("Richiesta annullata.");
 return decodeDetail(raw,item.kind,item.id).overview.trim();
}
